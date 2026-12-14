#!/usr/bin/env python3
"""Chapter III only: convert the approved 8-frame art to a crisp, consistent
pixel-art treatment. Do not redraw/morph identities or invent missing poses.
512px is the export canvas; the original 256px artwork is the working grid.
The source commit retains the unmodified WebP originals.
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
import hashlib, json, io, math, subprocess

ROOT = Path(__file__).resolve().parents[2]
POSES = ("idle1", "idle2", "idle3", "walk1", "walk2", "attack", "damage", "down")
GROUPS = (
    ("guardians681", "elvard", "filnea685"),
    ("guardians686", "nerevas", "riveria687"),
    ("granbel688", "gradios", "granbel688"),
    ("mercadia689", "velx", "mercadia689"),
    ("valdia690", "alzeon", "valdia690"),
)
ASSETS = ROOT / "assets/chapter-three"
REPORT = ROOT / "docs/build691/guardian-pixel512.json"
PREVIEW = ROOT / "artifacts/build691/guardian-pixel512.png"

def load(path):
    with Image.open(path) as im:
        assert im.format == "WEBP" and im.size == (256, 256), (path, im.size)
        rgba = im.convert("RGBA")
    assert rgba.getchannel("A").getextrema() == (0, 255), path
    return rgba

def toned(im, circle=False):
    # Sharpen only the local color edges, not the alpha silhouette.
    rgb = im.convert("RGB")
    rgb = ImageEnhance.Color(rgb).enhance(1.09 if circle else 1.14)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=.7, percent=70, threshold=4))
    return rgb

def shared_palette(images, colors, circle=False):
    # Sample visible colors from ALL poses, so the palette doesn't flicker.
    samples = []
    for im in images:
        rgb = toned(im, circle)
        samples.extend(c for c, a in zip(rgb.getdata(), im.getchannel("A").getdata()) if a >= 128)
    assert samples
    swatch = Image.new("RGB", (len(samples), 1))
    swatch.putdata(samples)
    return swatch.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)

def pixelize(im, palette, circle=False):
    rgb = toned(im, circle).quantize(palette=palette, dither=Image.Dither.NONE).convert("RGB")
    # Quantize alpha without growing the silhouette; suppress stray matte pixels.
    # Do not add a black background or any baked-in lighting layer.
    a = im.getchannel("A").point(lambda v: 0 if v < 24 else 255 if v >= 224 else max(32, min(224, ((v+16)//32)*32)))
    rgba = rgb.convert("RGBA")
    rgba.putalpha(a)
    # Clear RGB in transparent texels. Preserve feet/pivot and all original poses.
    clean = Image.new("RGBA", rgba.size, (0,0,0,0))
    clean.paste(rgba, (0,0), a.point(lambda v: 255 if v else 0))
    out = clean if circle else clean.resize((512,512), Image.Resampling.NEAREST)
    return out

def encode(out):
    buffer = io.BytesIO()
    out.save(buffer, format="WEBP", lossless=True, method=6, exact=True)
    raw = buffer.getvalue()
    with Image.open(io.BytesIO(raw)) as check:
        assert check.format == "WEBP" and check.size == out.size
        assert check.convert("RGBA").tobytes() == out.tobytes(), "lossless encode changed pixels"
    return raw

def bounds(im):
    return list(im.getchannel("A").getbbox())

def validate_geometry(before, after, circle):
    scale = 1 if circle else 2
    assert after.size == (256*scale, 256*scale)
    a = after.getchannel("A")
    assert a.getextrema() == (0,255)
    old = before.getchannel("A").point(lambda v: 255 if v >= 24 else 0)
    expected = old.resize(after.size, Image.Resampling.NEAREST)
    assert a.point(lambda v: 255 if v else 0).tobytes() == expected.tobytes(), "silhouette or pivot changed"
    if not circle:
        assert after.resize((256,256),Image.Resampling.NEAREST).resize((512,512),Image.Resampling.NEAREST).tobytes() == after.tobytes()
    else:
        # A rotation cannot crop opaque pixels. Use the center of the full canvas,
        # not a pose-dependent or painted center.
        cx = cy = 127.5
        pts = [(x,y) for y in range(256) for x in range(256) if a.getpixel((x,y)) >= 24]
        assert max(math.hypot(x-cx,y-cy) for x,y in pts) < 126, "circle exceeds rotation-safe radius"
        for angle in range(0,360,15):
            rot = a.rotate(angle,resample=Image.Resampling.NEAREST)
            assert all(v == 0 for v in list(rot.crop((0,0,256,1)).getdata()) + list(rot.crop((0,255,256,256)).getdata()) + list(rot.crop((0,0,1,256)).getdata()) + list(rot.crop((255,0,256,256)).getdata())), angle

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def main():
    results, outputs, previews = [], {}, []
    for folder, name, circle_folder in GROUPS:
        paths = [ASSETS/folder/(name+"-"+pose+".webp") for pose in POSES]
        images = [load(p) for p in paths]
        palette = shared_palette(images, 144)
        row = []
        for p, im in zip(paths,images):
            out = pixelize(im,palette)
            validate_geometry(im,out,False)
            raw = encode(out)
            outputs[p] = raw
            row.append(out)
            results.append({"path":str(p.relative_to(ROOT)), "before":len(p.read_bytes()), "after":len(raw), "sourceSha256":sha(p.read_bytes()), "sha256":sha(raw), "size":[512,512], "alphaBounds":bounds(out)})
        assert len({sha(outputs[p]) for p in paths}) == 8, name+" duplicated motion frame"
        p = ASSETS/circle_folder/"circle.webp"
        im = load(p)
        out = pixelize(im,shared_palette([im],128,True),True)
        validate_geometry(im,out,True)
        raw = encode(out)
        outputs[p] = raw
        results.append({"path":str(p.relative_to(ROOT)), "before":len(p.read_bytes()), "after":len(raw), "sourceSha256":sha(p.read_bytes()), "sha256":sha(raw), "size":[256,256], "alphaBounds":bounds(out)})
        previews.append((name,row,out))
    assert len(outputs)==45
    before=sum(r["before"] for r in results)
    after=sum(r["after"] for r in results)
    assert after <= 3_000_000, (before,after)
    # No files are changed until every asset passes the checks.
    for path,raw in outputs.items():
        path.write_bytes(raw)
    REPORT.parent.mkdir(parents=True,exist_ok=True)
    report={"method":"shared 144-color sprite palettes, 256px grid -> 512px nearest-neighbor; circles 256px 128-color palette; preserve approved artwork/poses", "sourceCommit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT,text=True).strip(), "spriteCount":40,"circleCount":5,"rotationPositions":120,"bytesBefore":before,"bytesAfter":after,"files":results}
    REPORT.write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n")
    PREVIEW.parent.mkdir(parents=True,exist_ok=True)
    board=Image.new("RGB",(9*160,5*176),(16,18,25))
    draw=ImageDraw.Draw(board)
    for y,(name,row,circle) in enumerate(previews):
        for x,im in enumerate(row+[circle]):
            view=im.resize((160,160),Image.Resampling.NEAREST)
            board.paste(view,(x*160,y*176),view)
        draw.text((4,y*176+160),name,fill=(225,219,205))
    board.save(PREVIEW)
    print(json.dumps({k:v for k,v in report.items() if k!="files"},ensure_ascii=False))
if __name__=="__main__":
    main()
