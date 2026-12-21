#!/usr/bin/env python3
"""Genera el manifiesto desde todas las imágenes de assets/photos/web."""
from __future__ import annotations
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image, UnidentifiedImageError

ROOT=Path(__file__).resolve().parents[1];WEB=ROOT/'assets/photos/web';THUMBNAILS=ROOT/'assets/photos/thumbnails';DATA=ROOT/'data/gallery.json'
SUPPORTED={'.jpg','.jpeg','.png','.webp'};LIMIT_WARN=800*1024**2;LIMIT_ERROR=1024**3
def natural(value:str):return [int(x) if x.isdigit() else x.casefold() for x in re.split(r'(\d+)',value)]
def photo_id(path:Path)->str:
    stem=re.sub(r'[^a-z0-9]+','-',path.stem.lower()).strip('-') or 'foto';digest=hashlib.sha1(path.as_posix().encode()).hexdigest()[:8];return f'{stem}-{digest}'
def publishable(path:Path)->bool:
    excluded={'.git','.idea','.venv','venv','__pycache__','originals'}
    return path.is_file() and not excluded.intersection(path.relative_to(ROOT).parts) and path.name not in {'.gallery-cache.json','.DS_Store','Thumbs.db'} and path.suffix.lower()!='.zip'
def human(n:int)->str:
    value=float(n)
    for unit in ('B','KB','MB','GB'):
        if value<1024:return f'{value:.1f} {unit}'
        value/=1024
    return f'{value:.1f} TB'
def main()->int:
    photos=[];errors=[]
    sources=sorted((p for p in WEB.rglob('*') if p.is_file() and p.suffix.lower() in SUPPORTED),key=lambda p:natural(p.relative_to(WEB).as_posix()))
    for source in sources:
        relative=source.relative_to(WEB);public_path=source.relative_to(ROOT).as_posix()
        try:
            with Image.open(source) as image:width,height=image.size;image.verify()
        except (OSError,UnidentifiedImageError) as exc:errors.append(f'{public_path}: {exc}');continue
        order=len(photos)+1
        thumbnail=THUMBNAILS/relative
        thumbnail_path=thumbnail.relative_to(ROOT).as_posix() if thumbnail.is_file() else public_path
        photos.append({'id':photo_id(relative),'thumbnail':thumbnail_path,'image':public_path,'width':width,'height':height,'fileSize':source.stat().st_size,'alt':f'Fotografía de la boda de Pame y Freddy, recuerdo {order}','downloadName':f'Pame-Freddy-2026-{order:04d}{source.suffix.lower()}','order':order})
    gallery={'couple':'Pame & Freddy','eventDate':'2026-08-08','location':'Atuntaqui, Ecuador','cover':'assets/cover/cover.jpg' if (ROOT/'assets/cover/cover.jpg').is_file() else '','coverPosition':'50% 50%','totalPhotos':len(photos),'photos':photos}
    DATA.parent.mkdir(parents=True,exist_ok=True);DATA.write_text(json.dumps(gallery,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    published=sum(p.stat().st_size for p in ROOT.rglob('*') if publishable(p));print(f'Fotografías detectadas: {len(photos)}\nSitio publicable estimado: {human(published)}')
    if errors:print('\nImágenes omitidas por errores:\n'+'\n'.join(errors),file=sys.stderr)
    if published>LIMIT_ERROR:print('ERROR: el sitio supera 1 GB.',file=sys.stderr);return 2
    if published>LIMIT_WARN:print('ADVERTENCIA: el sitio supera 800 MB.',file=sys.stderr)
    return 1 if errors else 0
if __name__=='__main__':raise SystemExit(main())
