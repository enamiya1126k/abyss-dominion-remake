#!/usr/bin/env python3
"""Build674: lossless same-path PNG optimization. Never delete or rename assets."""
import argparse
import concurrent.futures
import io
import json
import os
import shutil
import struct
import subprocess
import tempfile
import time
import zlib
from pathlib import Path
from PIL import Image

ROOTS = ("assets/monsters", "assets/ui", "assets/online")
SIGNATURE = b"\x89PNG\r\n\x1a\n"
MAX_RAW = 96 * 1024 * 1024

def parse_png(data):
    if not data.startswith(SIGNATURE):
        raise ValueError("not PNG")
    chunks, offset = [], len(SIGNATURE)
    while offset < len(data):
        if len(data)-offset < 12:
            raise ValueError("truncated chunk")
        size = struct.unpack_from(">I",data,offset)[0]
        end=offset+size+12
        if end > len(data):
            raise ValueError("truncated data")
        kind, value = data[offset+4:offset+8], data[offset+8:end-4]
        if zlib.crc32(kind+value)&0xffffffff != struct.unpack_from(">I",data,end-4)[0]:
            raise ValueError("bad CRC")
        chunks.append((kind,value))
        offset=end
        if kind==b"IEND":
            break
    if offset!=len(data) or not chunks or chunks[0][0]!=b"IHDR" or chunks[-1][0]!=b"IEND":
        raise ValueError("invalid boundaries")
    if len(chunks[0][1])!=13 or any(k in (b"acTL",b"fcTL",b"fdAT") for k,v in chunks):
        raise ValueError("animation or unsupported PNG")
    indices=[i for i,(k,v) in enumerate(chunks) if k==b"IDAT"]
    if not indices or indices!=list(range(indices[0],indices[-1]+1)):
        raise ValueError("non-contiguous IDAT")
    return chunks

def raw_scanlines(chunks):
    d=zlib.decompressobj()
    raw=d.decompress(b"".join(v for k,v in chunks if k==b"IDAT"),MAX_RAW+1)
    if len(raw)>MAX_RAW or not d.eof or d.unused_data or d.unconsumed_tail:
        raise ValueError("unsupported compressed stream")
    return raw

def encode_chunk(kind,value):
    return struct.pack(">I",len(value))+kind+value+struct.pack(">I",zlib.crc32(kind+value)&0xffffffff)

def replace_idat(chunks,stream):
    out=bytearray(SIGNATURE); inserted=False
    for kind,value in chunks:
        if kind!=b"IDAT":
            out.extend(encode_chunk(kind,value))
        elif not inserted:
            for i in range(0,len(stream),256*1024):
                out.extend(encode_chunk(b"IDAT",stream[i:i+256*1024]))
            inserted=True
    return bytes(out)

def equivalent(original,candidate,original_chunks=None,original_raw=None):
    a=original_chunks if original_chunks is not None else parse_png(original)
    b=parse_png(candidate)
    if [(k,v) for k,v in a if k!=b"IDAT"] != [(k,v) for k,v in b if k!=b"IDAT"]:
        return False
    ra=original_raw if original_raw is not None else raw_scanlines(a)
    if ra==raw_scanlines(b):
        return True
    # IHDR and all color/alpha/ancillary chunks are identical; for <=8-bit
    # images compare the decoded pixels, even the RGB under transparent pixels.
    if a[0][1][8]>8:
        return False
    with Image.open(io.BytesIO(original)) as x, Image.open(io.BytesIO(candidate)) as y:
        x.load(); y.load()
        return x.mode==y.mode and x.size==y.size and x.tobytes()==y.tobytes() and x.convert("RGBA").tobytes()==y.convert("RGBA").tobytes()

def optimize(path,apply,deadline,try_optipng):
    before=path.stat().st_size
    item={"path":path.as_posix(),"before":before,"after":before,"status":"unchanged"}
    if time.monotonic()>deadline:
        item["status"]="budget"; return item
    try:
        original=path.read_bytes()
        chunks=parse_png(original); raw=raw_scanlines(chunks)
        best=original; method="none"
        # Recompression of the exact filtered scanlines preserves every
        # non-IDAT chunk and avoids any re-rendering or palette conversion.
        for strategy in (zlib.Z_DEFAULT_STRATEGY,zlib.Z_FILTERED):
            comp=zlib.compressobj(9,zlib.DEFLATED,15,9,strategy)
            candidate=replace_idat(chunks,comp.compress(raw)+comp.flush())
            if len(candidate)<len(best):
                best=candidate; method="zlib-exact"
        if try_optipng and time.monotonic()<deadline and shutil.which("optipng"):
            try:
                with tempfile.TemporaryDirectory() as tmp:
                    out=Path(tmp)/"candidate.png"
                    subprocess.run(["optipng","-o2","-nb","-nc","-np","-quiet","-out",str(out),str(path)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=18)
                    candidate=out.read_bytes()
                    if len(candidate)<len(best) and equivalent(original,candidate,chunks,raw):
                        best=candidate; method="optipng-verified"
            except (OSError,ValueError,subprocess.SubprocessError):
                pass
        if len(original)-len(best)<max(256,len(original)//200):
            return item
        if not equivalent(original,best,chunks,raw):
            item["status"]="verification-rejected"; return item
        if apply:
            tmp=path.with_name(path.name+".build674.tmp")
            try:
                tmp.write_bytes(best)
                os.chmod(tmp,path.stat().st_mode & 0o777)
                os.replace(tmp,path)
            finally:
                tmp.unlink(missing_ok=True)
        item.update(after=len(best),status="optimized" if apply else "candidate",method=method)
        return item
    except Exception as error:
        item.update(status="skipped",reason=type(error).__name__)
        return item

def webp_sample(paths):
    # This is a measurement only. No WebP is published, no asset URL changes.
    result=[]
    for path in paths:
        try:
            with Image.open(path) as source:
                if getattr(source,"n_frames",1)!=1: continue
                rgba=source.convert("RGBA")
                target=io.BytesIO()
                opts={"lossless":True,"exact":True,"method":4}
                if source.info.get("icc_profile"):
                    opts["icc_profile"]=source.info["icc_profile"]
                rgba.save(target,format="WEBP",**opts)
                with Image.open(io.BytesIO(target.getvalue())) as check:
                    identical=rgba.size==check.size and rgba.tobytes()==check.convert("RGBA").tobytes()
                if identical:
                    result.append({"path":path.as_posix(),"png":path.stat().st_size,"webp":len(target.getvalue()),"rgba_equal":True})
        except Exception:
            continue
    return result

def self_test():
    data=bytes([0])+b"\xff\x00\x00\xff"*64
    chunks=[(b"IHDR",struct.pack(">IIBBBBB",64,1,8,6,0,0,0)),(b"tEXt",b"test\x00preserve"),(b"IDAT",zlib.compress(data,0)),(b"IEND",b"")]
    original=SIGNATURE+b"".join(encode_chunk(k,v) for k,v in chunks)
    candidate=replace_idat(chunks,zlib.compress(data,9))
    assert len(candidate)<len(original)
    assert equivalent(original,candidate)
    assert not equivalent(original,replace_idat(chunks,zlib.compress(bytes([0])+b"\x00\x00\x00\xff"*64,9)))
    altered=[(k,b"test\x00changed" if k==b"tEXt" else v) for k,v in chunks]
    assert not equivalent(original,replace_idat(altered,zlib.compress(data,9)))
    try:
        parse_png(original[:-1])
    except ValueError:
        pass
    else:
        raise AssertionError("bad CRC/truncation accepted")
    print("PNG equality guard self-tests passed")

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--apply",action="store_true")
    ap.add_argument("--self-test",action="store_true")
    ap.add_argument("--seconds",type=int,default=1500)
    ap.add_argument("--workers",type=int,default=4)
    args=ap.parse_args()
    self_test()
    if args.self_test:
        return
    roots=[Path(p) for p in ROOTS]
    if not all(p.is_dir() for p in roots):
        raise SystemExit("missing sparse checkout roots")
    paths=sorted((p for r in roots for p in r.rglob("*.png") if p.is_file() and not p.is_symlink()),key=lambda p:(-p.stat().st_size,p.as_posix()))
    sizes={p:p.stat().st_size for p in paths}
    eligible=[p for p in paths if sizes[p]>=16384]
    optipng_set=set(eligible[:220])
    samples=[]
    for root in roots:
        group=[p for p in eligible if p.is_relative_to(root)]
        if group:
            samples.extend(group[i] for i in sorted(set([0,len(group)//8,len(group)//4,len(group)//2,3*len(group)//4,len(group)-1])))
    deadline=time.monotonic()+max(60,args.seconds)
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(4,args.workers))) as pool:
        results=list(pool.map(lambda p:optimize(p,args.apply,deadline,p in optipng_set),eligible))
    sample=webp_sample(samples)
    changes=[v for v in results if v["status"] in ("optimized","candidate")]
    before=sum(sizes.values()); saved=sum(v["before"]-v["after"] for v in changes)
    by_status={}
    for row in results: by_status[row["status"]]=by_status.get(row["status"],0)+1
    report={"build":674,"applied":args.apply,"roots":ROOTS,"png_count":len(paths),"eligible":len(eligible),"before_bytes":before,"after_bytes":before-saved,"saved_bytes":saved,"changed_count":len(changes),"statuses":by_status,"below_threshold":len(paths)-len(eligible),"changes":changes,"webp_sample":sample,"note":"Same PNG paths; identical non-IDAT chunks and filtered scanlines or verified decoded pixels. WebP measurement only."}
    out=Path("docs/build674/asset-optimization.json");out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k not in ("changes","webp_sample")},ensure_ascii=False))
    print("WebP exact-RGBA sample (not applied):",sum(x["png"] for x in sample),"=>",sum(x["webp"] for x in sample),"bytes",len(sample),"images")
    if args.apply:
        assert sum(p.stat().st_size for p in paths)==before-saved

if __name__=="__main__":
    main()
