#!/usr/bin/env python3
"""Read-only measurement of exact RGBA WebP savings. Never rewrite a runtime asset."""
import argparse
import concurrent.futures
import io
import json
import re
import time
from collections import defaultdict
from pathlib import Path
from PIL import Image, features

RUNTIME_LITERAL=re.compile(r"assets/[A-Za-z0-9_./%+\-]+\.png",re.IGNORECASE)
META_FLAGS=("gamma","srgb","chromaticity","icc_profile","exif","xmp","dpi","transparency")

def measure(path,deadline):
    size=path.stat().st_size
    result={"path":path.as_posix(),"png_bytes":size,"webp_bytes":None,"status":"budget"}
    if time.monotonic()>=deadline:
        return result
    try:
        with path.open("rb") as f:
            head=f.read(29)
        if len(head)!=29 or head[:8]!=b"\x89PNG\r\n\x1a\n" or head[12:16]!=b"IHDR":
            result["status"]="not-png";return result
        if head[24]>8:
            result["status"]="high-bit-depth";return result
        with Image.open(path) as source:
            if getattr(source,"n_frames",1)!=1:
                result["status"]="animated";return result
            if source.width>16383 or source.height>16383 or source.width*source.height>24_000_000:
                result["status"]="dimension-limit";return result
            rgba=source.convert("RGBA")
            result["width"],result["height"]=rgba.size
            result["metadata_flags"]=[key for key in META_FLAGS if key in source.info]
            options={"lossless":True,"exact":True,"method":4}
            for key in ("icc_profile","exif","xmp"):
                if source.info.get(key):
                    options[key]=source.info[key]
            out=io.BytesIO();rgba.save(out,"WEBP",**options)
            compressed=out.getvalue()
            with Image.open(io.BytesIO(compressed)) as decoded:
                decoded.load()
                identical=decoded.size==rgba.size and decoded.convert("RGBA").tobytes()==rgba.tobytes()
                icc_equal=decoded.info.get("icc_profile")==source.info.get("icc_profile")
            if not identical or not icc_equal:
                result["status"]="pixel-or-profile-mismatch";return result
            result["webp_bytes"]=len(compressed)
            result["status"]="exact-smaller" if len(compressed)<size else "exact-not-smaller"
            # Gamma/chromaticity/DPI semantics may differ by browser even if
            # exact RGBA decodes match. Keep these flagged for migration review.
            result["metadata_review"]=any(key in source.info for key in ("gamma","srgb","chromaticity","dpi","exif","xmp"))
            return result
    except Exception as exc:
        result["status"]="skipped";result["reason"]=type(exc).__name__;return result

def refs():
    found=defaultdict(set)
    paths=[p for p in Path("src").rglob("*") if p.is_file() and p.suffix.lower() in (".js",".mjs",".css",".json",".html")]
    paths += [p for p in Path(".").glob("*.html") if p.is_file()]
    for path in paths:
        data=path.read_text(encoding="utf-8",errors="replace")
        for match in RUNTIME_LITERAL.finditer(data):
            found[match.group()].add(path.as_posix())
    return found

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--seconds",type=int,default=1800)
    ap.add_argument("--workers",type=int,default=4)
    args=ap.parse_args()
    if not features.check("webp"):raise SystemExit("WebP support unavailable")
    paths=sorted((p for p in Path("assets").rglob("*.png") if p.is_file() and not p.is_symlink()),key=lambda p:(-p.stat().st_size,p.as_posix()))
    if not paths:raise SystemExit("No PNG assets checked out")
    before={p.as_posix():p.stat().st_size for p in paths}
    direct=refs()
    manifest=set()
    manifests=sorted(Path(".").glob("world-raid-offline*-assets.json"),key=lambda p:int(re.search(r"offline(\d+)",p.name).group(1)),reverse=True)
    if manifests:
        manifest={s.removeprefix("./") for s in json.loads(manifests[0].read_text()) if isinstance(s,str)}
    deadline=time.monotonic()+max(60,args.seconds)
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(4,args.workers))) as pool:
        rows=list(pool.map(lambda p:measure(p,deadline),paths))
    groups=defaultdict(lambda:{"png_count":0,"png_bytes":0,"measured_count":0,"measured_bytes":0,"exact_count":0,"potential_saved_bytes":0,"metadata_review_saved_bytes":0,"direct_literal_saved_bytes":0,"sheet_saved_bytes":0})
    statuses=defaultdict(int)
    for row in rows:
        name=row["path"]
        row["direct_runtime_literal_sources"]=sorted(direct.get(name,()))
        row["in_latest_offline_manifest"]=name in manifest
        # Absence of a literal is NOT proof of unused art; paths may be composed.
        row["reference_review_required"]=True
        group=groups[name.split("/")[1]]
        group["png_count"]+=1;group["png_bytes"]+=row["png_bytes"];statuses[row["status"]]+=1
        if row["status"]!="budget":
            group["measured_count"]+=1;group["measured_bytes"]+=row["png_bytes"]
        if row["status"].startswith("exact-"):
            group["exact_count"]+=1
        if row["status"]=="exact-smaller":
            saved=row["png_bytes"]-row["webp_bytes"]
            row["potential_saved_bytes"]=saved
            group["potential_saved_bytes"]+=saved
            if row.get("metadata_review"):group["metadata_review_saved_bytes"]+=saved
            if row["direct_runtime_literal_sources"]:group["direct_literal_saved_bytes"]+=saved
            if name.endswith("/sheet.png"):group["sheet_saved_bytes"]+=saved
    assert all(Path(p).stat().st_size==n for p,n in before.items()),"source assets changed"
    report={"build":676,"mode":"read-only candidate audit","applied":False,"png_count":len(paths),"png_bytes":sum(before.values()),"statuses":dict(statuses),"groups":dict(groups),"measured_count":sum(g["measured_count"] for g in groups.values()),"measured_bytes":sum(g["measured_bytes"] for g in groups.values()),"potential_saved_bytes":sum(g["potential_saved_bytes"] for g in groups.values()),"sheet_saved_bytes":sum(g["sheet_saved_bytes"] for g in groups.values()),"notes":["No file format or URL changes applied.","Exact RGBA and ICC verification is not proof of browser equivalence for all metadata.","Direct literal reference scan is incomplete for generated URLs and previous cached app versions.","Never remove original PNG solely because no direct reference was found."],"rows":rows}
    p=Path("docs/build676/webp-audit.json");p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="rows"},ensure_ascii=False))

if __name__=="__main__":
    main()
