#!/usr/bin/env python3
"""Valida datos, rutas y límites de la galería antes de publicar."""
from __future__ import annotations
import json,re,sys
from pathlib import Path
from PIL import Image,UnidentifiedImageError
ROOT=Path(__file__).resolve().parents[1];DATA=ROOT/'data/gallery.json';VALID={'preparativos','ceremonia','pareja','detalles','familia-amigos','celebracion'};SAFE=re.compile(r'^(?![a-z]+:|/|.*\.\.)(?:[\w.-]+/)*[\w.-]+$',re.I)
def main()->int:
    errors=[];warnings=[]
    try:data=json.loads(DATA.read_text('utf-8'))
    except (OSError,json.JSONDecodeError) as exc:print(f'ERROR: gallery.json no es válido: {exc}');return 1
    photos=data.get('photos');
    if not isinstance(photos,list):print('ERROR: photos debe ser una lista.');return 1
    ids=set()
    for i,p in enumerate(photos):
        label=f'photos[{i}]';pid=p.get('id')
        if not pid or pid in ids:errors.append(f'{label}: identificador ausente o duplicado: {pid}')
        ids.add(pid)
        if p.get('category') not in VALID:errors.append(f'{label}: categoría inválida')
        for key in ('thumbnail','image'):
            value=p.get(key,'')
            if not SAFE.match(value) or value.startswith('originals/'):errors.append(f'{label}: ruta {key} insegura: {value}');continue
            path=ROOT/value
            if not path.is_file():errors.append(f'{label}: no existe {value}');continue
            try:
                with Image.open(path) as im:
                    if key=='image' and (im.width!=p.get('width') or im.height!=p.get('height')):errors.append(f'{label}: dimensiones JSON {p.get("width")}x{p.get("height")} no coinciden con {im.width}x{im.height}')
            except (UnidentifiedImageError,OSError) as exc:errors.append(f'{label}: imagen ilegible {value}: {exc}')
        if int(p.get('width',0))<=0 or int(p.get('height',0))<=0:errors.append(f'{label}: dimensiones inválidas')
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
