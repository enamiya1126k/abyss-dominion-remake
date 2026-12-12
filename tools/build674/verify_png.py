#!/usr/bin/env python3
"""Independently compare the optimized PNGs with their fixed, pre-optimization baseline."""
import argparse
import hashlib
import io
import json
import sys
from pathlib import Path
from PIL import Image
from optimize_png import parse_png, raw_scanlines, ROOTS

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def collect(root):
    return {p.relative_to(root).as_posix():p
            for folder in ROOTS
            for p in (root/folder).rglob("*")
            if p.is_file() and not p.is_symlink()}

def verify(original_root, candidate_root):
    report=json.loads((candidate_root/"docs/build674/asset-optimization.json").read_text(encoding="utf-8"))
    expected={row["path"]:row for row in report["changes"]}
    assert report["applied"] is True and report["build"]==674
    assert len(expected)==len(report["changes"])==report["changed_count"]
    source,target=collect(original_root),collect(candidate_root)
    assert source.keys()==target.keys(), "asset names were added or removed"
    changed=set()
    saved=0
    for name in sorted(source):
        a,b=source[name],target[name]
        original,candidate=a.read_bytes(),b.read_bytes()
        if original==candidate:
            continue
        changed.add(name)
        assert name in expected and name.endswith(".png"),name
        row=expected[name]
        assert len(original)==row["before"] and len(candidate)==row["after"]<len(original),name
        ac,bc=parse_png(original),parse_png(candidate)
        assert [(k,v) for k,v in ac if k!=b"IDAT"]==[(k,v) for k,v in bc if k!=b"IDAT"],name
        assert ac[0][0]==bc[0][0]==b"IHDR",name
        if ac[0][1][8]>8:
            assert raw_scanlines(ac)==raw_scanlines(bc),name
        with Image.open(io.BytesIO(original)) as x,Image.open(io.BytesIO(candidate)) as y:
            x.load();y.load()
            assert x.format==y.format=="PNG" and x.size==y.size and x.mode==y.mode,name
            assert x.tobytes()==y.tobytes(),name
            assert x.convert("RGBA").tobytes()==y.convert("RGBA").tobytes(),name
        saved+=len(original)-len(candidate)
    assert changed==expected.keys(),(len(changed),len(expected))
    assert saved==report["saved_bytes"]
    print(json.dumps({"status":"pass","verified_files":len(source),"changed_png":len(changed),"saved_bytes":saved,"all_asset_paths_preserved":True,"decoded_pixels_and_metadata_identical":True},ensure_ascii=False))
    
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("original",type=Path)
    parser.add_argument("candidate",type=Path)
    args=parser.parse_args()
    verify(args.original,args.candidate)
