import json, csv, hashlib, math, io, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
import cairosvg
root=Path('.')
out=Path('art-audit-output')
data=json.loads((out/'catalog.json').read_text())
native=data['native']; rows=data['rows']; circles=data['circles']
font_path='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def font(size):
    try:return ImageFont.truetype(font_path,size)
    except OSError:return ImageFont.load_default()
small=font(13); bold=font(14); title=font(22)
def load(path):
    p=Path(path)
    if p.suffix.lower()=='.svg':
        return Image.open(io.BytesIO(cairosvg.svg2png(url=str(p),output_width=384,output_height=384))).convert('RGBA')
    with Image.open(p) as im:return im.convert('RGBA')
def preview(row):
    a=row.get('art') or {}; p=a.get('asset')
    if not p or not Path(p).is_file():return None
    im=load(p)
    if a.get('kind')=='atlas':
        region=a['atlas']['frames']['idle1']; l,t,r,b=region['box']
        im=im.crop((l,t,r,b))
        paths=region.get('paths') or [region['clip']]
        mask=Image.new('L',im.size,0); d=ImageDraw.Draw(mask)
        for poly in paths:
            pts=[tuple(map(float,v.split(','))) for v in poly.split(' ')]
            d.polygon([(x-l,y-t) for x,y in pts],fill=255)
        from PIL import ImageChops
        im.putalpha(ImageChops.multiply(im.getchannel('A'),mask))
    return im
def tile(im, w, h):
    base=Image.new('RGB',(w,h),'#272522')
    if im is None:
        ImageDraw.Draw(base).text((5,5),'MISSING',font=small,fill='#eea3a3');return base
    alpha=im.getchannel('A'); bbox=alpha.getbbox()
    if bbox:im=im.crop(bbox)
    im.thumbnail((w-12,h-10),Image.Resampling.LANCZOS)
    base.paste(im,((w-im.width)//2,(h-im.height)//2),im)
    return base
def sheet(items,path,heading,cols=8,w=148,h=158):
    n=math.ceil(len(items)/cols); bg=Image.new('RGB',(cols*w,42+n*h),'#141618'); d=ImageDraw.Draw(bg);d.text((10,7),heading,font=title,fill='#e5d6af')
    for i,(label,im) in enumerate(items):
        x=(i%cols)*w;y=42+(i//cols)*h
        bg.paste(tile(im,w-4,h-32),(x+2,y+1));d.text((x+5,y+h-31),label[:23],font=small,fill='#f4efe5')
    bg.save(path,quality=91,subsampling=0)
by_folder={}
by_asset={}
for row in rows:
    a=row.get('art') or {}; p=a.get('asset')
    if p:by_asset.setdefault(p,[]).append(row)
    if a.get('folder'):by_folder.setdefault(a['folder'],[]).append(row)
    elif p and p.startswith('assets/monsters/'):by_folder.setdefault(Path(p).parent.name,[]).append(row)
mon=Path('assets/monsters'); folders=sorted(p for p in mon.iterdir() if p.is_dir())
inventory=[]; preview_items=[]; decode_errors=[]; duplicate=[]
for folder in folders:
    records=by_folder.get(folder.name,[])
    label=records[0]['name'] if records else folder.name
    imgs=[]; hashes=[]
    paths=[folder/(f+'.png') for f in native] if not (folder/'sheet.png').exists() else [folder/'sheet.png']
    for p in paths:
        try:
            with Image.open(p) as im:
                im.load();a=im.convert('RGBA').getchannel('A');imgs.append({'file':p.name,'size':im.size,'alphaBounds':a.getbbox(),'alphaExtrema':a.getextrema()})
            hashes.append(hashlib.sha256(p.read_bytes()).hexdigest())
        except Exception as e:decode_errors.append({'path':str(p),'error':str(e)})
    if len(hashes)==8 and len(set(hashes))<8:duplicate.append(folder.name)
    rep=next((r for r in records if r.get('art')),None)
    try: im=preview(rep) if rep else load(paths[0])
    except Exception as e: im=None;decode_errors.append({'path':str(paths[0]),'error':str(e)})
    number=len(inventory)+1
    inventory.append({'number':number,'folder':folder.name,'names':[r['name'] for r in records],'ids':[r['id'] for r in records],'kind':'atlas' if (folder/'sheet.png').exists() else 'eight','frameInfo':imgs})
    preview_items.append((f'{number:03d} {label}',im))
for start in range(0,len(preview_items),48):
    sheet(preview_items[start:start+48],out/f'characters-{start//48+1:02d}.jpg',f'Existing roster {start+1:03d}-{min(start+48,len(preview_items)):03d}')
# Special visual assets outside the regular 423-folder roster.
special=[]
for row in rows:
    a=row.get('art') or {}; p=a.get('asset')
    if p and not p.startswith('assets/monsters/'):
        try: special.append((row['name'],preview(row)))
        except Exception as e:decode_errors.append({'path':p,'error':str(e)})
for i in range(0,len(special),40):sheet(special[i:i+40],out/f'special-{i//40+1:02d}.jpg','Special and Chapter III GM battle assets')
guardian=['elvard','gradios','nerevas','velx','alzeon']
for id in guardian:
    row=next(r for r in rows if r['group']=='city-trial' and r['id']==id)
    a=row['art'];new=[];old=[]
    for f in native:
        p=a['frames'][f]
        try:new.append((f,load(p)))
        except Exception as e:new.append((f,None));decode_errors.append({'path':p,'error':str(e)})
        oldp=Path('public-baseline')/p
        if not oldp.exists():oldp=oldp.with_suffix('.svg')
        try:old.append((f,load(oldp)))
        except Exception as e:old.append((f,None));decode_errors.append({'path':str(oldp),'error':str(e)})
    sheet(old+new,out/f'guardian-{id}.jpg',row['name']+' | top: Build690 main; bottom: Build691 PR',cols=8,w=150,h=170)
circle_items=[];circle_info=[]
for c in circles:
    for i,p in enumerate(c['frames']):
        try:
            im=load(p);a=im.getchannel('A'); b=a.getbbox();sm=a.resize((256,256),Image.Resampling.LANCZOS)
            radii=[math.hypot(x-127.5,y-127.5) for y in range(256) for x in range(256) if sm.getpixel((x,y))>=24]
            radius=max(radii,default=0)/128
            info={'id':c['id'],'name':c['name'],'frame':i+1,'path':p,'size':im.size,'alphaBounds':b,'alphaExtrema':a.getextrema(),'cornerAlpha':[a.getpixel(q) for q in [(0,0),(im.width-1,0),(0,im.height-1),(im.width-1,im.height-1)]],'radiusOverHalfSideAtAlpha24':round(radius,4)}
            circle_info.append(info);circle_items.append((c['name']+f' #{i+1}',im))
        except Exception as e:decode_errors.append({'path':p,'error':str(e)})
for start in range(0,len(circle_items),40):
    sheet(circle_items[start:start+40],out/f'circles-{start//40+1:02d}.jpg','Existing magic circle art, all registered frames',cols=8,w=146,h=156)
with (out/'characters.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['group','id','display name','attribute','role','rarity','art','skills'])
    for r in rows:w.writerow([r['group'],r['id'],r['name'],r.get('element'),r.get('role'),r.get('rarity'),(r.get('art')or{}).get('asset'),' / '.join(s.get('name') or '' for s in r['skills'])])
report={'folders':len(folders),'eightFolders':sum(x['kind']=='eight' for x in inventory),'atlasFolders':sum(x['kind']=='atlas' for x in inventory),'unmappedFolders':[x['folder'] for x in inventory if not x['names']],'duplicateNativeFrames':duplicate,'decodeErrors':decode_errors,'circleRegistered':len(circles),'circleFrameCount':len(circle_info),'inventory':inventory,'circleInfo':circle_info}
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
summary={k:v for k,v in report.items() if k not in ['inventory','circleInfo']}
summary['circleDimensions']={c['id']:[x['size'] for x in circle_info if x['id']==c['id']] for c in circles}
summary['circleRotationOutliers']=[{k:x[k] for k in ['id','frame','radiusOverHalfSideAtAlpha24','cornerAlpha']} for x in circle_info if x['radiusOverHalfSideAtAlpha24']>1.02 or max(x['cornerAlpha'])>16]
print(json.dumps(summary,ensure_ascii=False))
