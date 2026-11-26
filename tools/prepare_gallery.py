#!/usr/bin/env python3
"""Prepara fotografías para la galería estática sin modificar los originales."""
from __future__ import annotations
import argparse, hashlib, json, re, shutil, sys
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any
from PIL import Image, ImageCms, ImageOps, UnidentifiedImageError

ROOT=Path(__file__).resolve().parents[1]; ORIGINALS=ROOT/'originals'; THUMBS=ROOT/'assets/photos/thumbnails'; WEB=ROOT/'assets/photos/web'; COVER=ROOT/'assets/cover'; DATA=ROOT/'data/gallery.json'; CACHE=ROOT/'.gallery-cache.json'
CATEGORIES={'preparativos':'Preparativos','ceremonia':'La ceremonia','pareja':'Nosotros','detalles':'Los detalles','familia-amigos':'Familia y amigos','celebracion':'La celebración'}
SUPPORTED={'.jpg','.jpeg','.png','.webp'}; HEIF={'.heic','.heif'}; LIMIT_WARN=800*1024**2; LIMIT_ERROR=1024**3

def natural(value:str): return [int(x) if x.isdigit() else x.casefold() for x in re.split(r'(\d+)',value)]
def safe_id(path:Path,category:str)->str:
    stem=re.sub(r'[^a-z0-9]+','-',path.stem.lower()).strip('-') or 'foto'; digest=hashlib.sha1(path.as_posix().encode()).hexdigest()[:8]; return f'{category}-{stem}-{digest}'
def signature(path:Path)->str:
    stat=path.stat(); return f'{stat.st_size}:{stat.st_mtime_ns}'
def load_cache()->dict[str,Any]:
    try:return json.loads(CACHE.read_text('utf-8'))
    except (OSError,json.JSONDecodeError):return {}
def save_json(path:Path,value:Any): path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n','utf-8')
def flatten_to_rgb(im:Image.Image)->Image.Image:
    if im.mode in ('RGBA','LA') or (im.mode=='P' and 'transparency' in im.info):
        base=Image.new('RGB',im.size,'white');alpha=im.getchannel('A') if 'A' in im.getbands() else None;base.paste(im.convert('RGB'),mask=alpha);return base
    return im.convert('RGB')
def to_srgb(im:Image.Image)->Image.Image:
    profile=im.info.get('icc_profile')
    if profile:
        try:
            import io
            src=ImageCms.ImageCmsProfile(io.BytesIO(profile));dst=ImageCms.createProfile('sRGB');return ImageCms.profileToProfile(im,src,dst,outputMode='RGB')
        except Exception: pass
    return flatten_to_rgb(im)
def resized(im:Image.Image,max_side:int)->Image.Image:
    copy=im.copy();copy.thumbnail((max_side,max_side),Image.Resampling.LANCZOS);return copy
def jpeg_with_target(im:Image.Image,path:Path,quality:int,target_max:int=600*1024):
    quality=max(55,min(95,quality));im.save(path,'JPEG',quality=quality,optimize=True,progressive=True,exif=b'')
    while path.stat().st_size>target_max and quality>70:
        quality-=3;im.save(path,'JPEG',quality=quality,optimize=True,progressive=True,exif=b'')
def capture_date(im:Image.Image)->str|None:
    try:
        value=im.getexif().get(36867);return datetime.strptime(value,'%Y:%m:%d %H:%M:%S').isoformat() if value else None
    except (ValueError,TypeError):return None

def process_photo(src:Path,category:str,args,cache:dict)->dict:
    rel=src.relative_to(ORIGINALS);pid=safe_id(rel,category);thumb=THUMBS/f'{pid}.webp';web=WEB/f'{pid}.jpg';sig=signature(src);cached=cache.get(rel.as_posix(),{})
    unchanged=cached.get('signature')==sig and thumb.exists() and web.exists() and cached.get('settings')==vars_for_cache(args)
    with Image.open(src) as opened:
        opened.load();date=capture_date(opened);im=to_srgb(ImageOps.exif_transpose(opened));original_size=im.size
        if not unchanged:
            resized(im,args.thumbnail_size).save(thumb,'WEBP',quality=args.webp_quality,method=6,exif=b'');web_im=resized(im,args.max_size);jpeg_with_target(web_im,web,args.jpeg_quality)
        else:web_im=resized(im,args.max_size)
    result={'id':pid,'category':category,'categoryLabel':CATEGORIES[category],'thumbnail':thumb.relative_to(ROOT).as_posix(),'image':web.relative_to(ROOT).as_posix(),'width':web_im.width,'height':web_im.height,'fileSize':web.stat().st_size,'alt':f'Fotografía de {CATEGORIES[category].lower()} de Pame y Freddy','downloadName':'','order':0}
    cache[rel.as_posix()]={'signature':sig,'settings':vars_for_cache(args),'id':pid,'originalSize':original_size,'captureDate':date};return result
def vars_for_cache(args):return {'max_size':args.max_size,'thumbnail_size':args.thumbnail_size,'jpeg_quality':args.jpeg_quality,'webp_quality':args.webp_quality}
def process_cover(args)->str:
    folder=ORIGINALS/'portada';items=sorted((p for p in folder.rglob('*') if p.suffix.lower() in SUPPORTED),key=lambda p:natural(p.name))
    if not items:return ''
    with Image.open(items[0]) as opened: opened.load();im=to_srgb(ImageOps.exif_transpose(opened));jpeg_with_target(resized(im,args.cover_size),COVER/'cover.jpg',args.jpeg_quality,900*1024)
    shutil.copy2(COVER/'cover.jpg',COVER/'og-cover.jpg');return 'assets/cover/cover.jpg'
def dir_size(path:Path,extensions:set[str]|None=None)->int:return sum(p.stat().st_size for p in path.rglob('*') if p.is_file() and (not extensions or p.suffix.lower() in extensions)) if path.exists() else 0
def publishable(path:Path)->bool:
    excluded={'.git','.idea','.venv','venv','__pycache__','originals'}
    return path.is_file() and not excluded.intersection(path.relative_to(ROOT).parts) and path.name not in {CACHE.name,'.DS_Store','Thumbs.db'} and path.suffix.lower()!='.zip'
def human(n:int)->str:
    for unit in ('B','KB','MB','GB'):
        if n<1024:return f'{n:.1f} {unit}'
        n/=1024
    return f'{n:.1f} TB'
def main()->int:
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--max-size',type=int,default=2400);ap.add_argument('--cover-size',type=int,default=2560);ap.add_argument('--thumbnail-size',type=int,default=480);ap.add_argument('--jpeg-quality',type=int,default=85);ap.add_argument('--webp-quality',type=int,default=78);args=ap.parse_args()
    THUMBS.mkdir(parents=True,exist_ok=True);WEB.mkdir(parents=True,exist_ok=True);COVER.mkdir(parents=True,exist_ok=True);cache=load_cache();photos=[];errors=[];heif=[]
    for category in CATEGORIES:
        folder=ORIGINALS/category
        for src in sorted((p for p in folder.rglob('*') if p.is_file()),key=lambda p:natural(p.relative_to(folder).as_posix())):
            if src.suffix.lower() in HEIF:heif.append(src);continue
            if src.suffix.lower() not in SUPPORTED:continue
            try:photos.append(process_photo(src,category,args,cache))
            except (OSError,ValueError,UnidentifiedImageError) as exc:errors.append(f'{src.relative_to(ROOT)}: {exc}')
    for i,p in enumerate(photos,1):p['order']=i;p['downloadName']=f'Pame-Freddy-2026-{i:04d}.jpg'
    counts={c:sum(1 for p in photos if p['category']==c) for c in CATEGORIES};categories=[{'id':c,'label':CATEGORIES[c],'count':counts[c]} for c in CATEGORIES if counts[c]]
    gallery={'couple':'Pame & Freddy','eventDate':'2026-08-08','location':'Atuntaqui, Ecuador','cover':process_cover(args),'coverPosition':'50% 50%','totalPhotos':len(photos),'categories':categories,'photos':photos};save_json(DATA,gallery);save_json(CACHE,cache)
    original_bytes=dir_size(ORIGINALS,SUPPORTED|HEIF);thumb_bytes=dir_size(THUMBS);web_bytes=dir_size(WEB);site_bytes=sum(p.stat().st_size for p in ROOT.rglob('*') if publishable(p));reduction=(1-(thumb_bytes+web_bytes)/original_bytes)*100 if original_bytes else 0
    print(f'Fotografías: {len(photos)}\nOriginales: {human(original_bytes)}\nMiniaturas: {human(thumb_bytes)}\nVersiones web: {human(web_bytes)}\nSitio publicable estimado: {human(site_bytes)}\nReducción: {reduction:.1f}%')
    if heif:print(f'AVISO: {len(heif)} archivo(s) HEIC/HEIF omitidos. Convierte a JPEG o instala pillow-heif y adapta el registro.',file=sys.stderr)
    if errors:print('\nErrores (el resto se procesó):\n'+'\n'.join(errors),file=sys.stderr)
    if site_bytes>LIMIT_ERROR:print('ERROR: el sitio supera 1 GB.',file=sys.stderr);return 2
    if site_bytes>LIMIT_WARN:print('ADVERTENCIA: el sitio supera 800 MB.',file=sys.stderr)
    return 1 if errors else 0
if __name__=='__main__':raise SystemExit(main())

