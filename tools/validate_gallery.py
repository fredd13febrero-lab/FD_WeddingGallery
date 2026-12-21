#!/usr/bin/env python3
"""Valida el manifiesto y todas las imágenes de la galería general."""
from __future__ import annotations
import json,re
from pathlib import Path
from PIL import Image,UnidentifiedImageError
ROOT=Path(__file__).resolve().parents[1];DATA=ROOT/'data/gallery.json';SAFE=re.compile(r'^(?![a-z]+:|/|.*\.\.)(?:[\w.-]+/)*[\w.-]+$',re.I)
def main()->int:
    errors=[];warnings=[]
    try:data=json.loads(DATA.read_text('utf-8'))
    except (OSError,json.JSONDecodeError) as exc:print(f'ERROR: gallery.json no es válido: {exc}');return 1
    photos=data.get('photos')
    if not isinstance(photos,list):print('ERROR: photos debe ser una lista.');return 1
    if 'categories' in data:errors.append('gallery.json todavía contiene categorías')
    ids=set();manifest_paths=set()
    for i,p in enumerate(photos):
        label=f'photos[{i}]';pid=p.get('id')
        if not pid or pid in ids:errors.append(f'{label}: identificador ausente o duplicado: {pid}')
        ids.add(pid)
        if 'category' in p or 'categoryLabel' in p:errors.append(f'{label}: contiene datos de categoría')
        for key in ('thumbnail','image'):
            value=p.get(key,'')
            expected_root='assets/photos/thumbnails/' if key=='thumbnail' else 'assets/photos/web/'
            if not SAFE.match(value) or not value.startswith(expected_root):errors.append(f'{label}: ruta {key} insegura o fuera de {expected_root}: {value}');continue
            path=ROOT/value;manifest_paths.add(value)
            if not path.is_file():errors.append(f'{label}: no existe {value}');continue
            try:
                with Image.open(path) as im:
                    if key=='image' and (im.width!=p.get('width') or im.height!=p.get('height')):errors.append(f'{label}: dimensiones JSON no coinciden con {im.width}x{im.height}')
            except (UnidentifiedImageError,OSError) as exc:errors.append(f'{label}: imagen ilegible {value}: {exc}')
        if int(p.get('width',0))<=0 or int(p.get('height',0))<=0:errors.append(f'{label}: dimensiones inválidas')
    disk_paths={p.relative_to(ROOT).as_posix() for p in (ROOT/'assets/photos/web').rglob('*') if p.is_file() and p.suffix.lower() in {'.jpg','.jpeg','.png','.webp'}}
    missing=disk_paths-manifest_paths
    if missing:errors.append(f'{len(missing)} fotografía(s) de assets/photos/web no están en el manifiesto')
    if data.get('totalPhotos')!=len(photos):errors.append('totalPhotos no coincide con la lista')
    excluded={'.git','.idea','.venv','venv','__pycache__','originals'}
    published=sum(p.stat().st_size for p in ROOT.rglob('*') if p.is_file() and not excluded.intersection(p.relative_to(ROOT).parts) and p.name not in {'.gallery-cache.json','.DS_Store','Thumbs.db'} and p.suffix.lower()!='.zip')
    if published>1024**3:errors.append(f'El sitio publicable supera 1 GB ({published/1024**2:.1f} MB)')
    elif published>800*1024**2:warnings.append(f'El sitio publicable supera 800 MB ({published/1024**2:.1f} MB)')
    for message in warnings:print('ADVERTENCIA:',message)
    for message in errors:print('ERROR:',message)
    if errors:return 1
    print(f'Validación correcta: {len(photos)} fotografías, {published/1024**2:.1f} MB publicables.');return 0
if __name__=='__main__':raise SystemExit(main())
