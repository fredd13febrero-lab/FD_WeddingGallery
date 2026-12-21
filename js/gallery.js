import {CONFIG,STORAGE} from './config.js';
const safePath=/^(?![a-z]+:|\/|.*\.\.)(?:[\w.-]+\/)*[\w.-]+$/i;
export function validateData(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.photos)) throw new Error('El archivo gallery.json no tiene un formato válido.');
  const ids=new Set(); const photos=raw.photos.filter(p=>{
    const valid=p&&typeof p.id==='string'&&!ids.has(p.id)&&safePath.test(p.thumbnail||'')&&safePath.test(p.image||'')&&Number(p.width)>0&&Number(p.height)>0;
    if(valid) ids.add(p.id); else console.warn('Fotografía omitida por datos inválidos:',p?.id||p); return valid;
  });
  return {...raw,photos};
}
export async function loadGallery(){const r=await fetch(CONFIG.galleryUrl,{cache:'no-cache'});if(!r.ok)throw new Error(`No se pudo cargar la galería (${r.status}).`);return validateData(await r.json())}
export class GalleryView{
  constructor({grid,counter,empty,loadMore,onOpen,onFavorite,onDownload}){Object.assign(this,{grid,counter,empty,loadMore,onOpen,onFavorite,onDownload});this.all=[];this.filtered=[];this.mode='all';this.visible=0;this.view=localStorage.getItem(STORAGE.view)||'masonry'}
  setPhotos(photos){this.all=photos;this.showAll()}
  showAll(){this.mode='all';this.filtered=this.all;this.visible=0;this.renderNext(true)}
  setFiltered(photos){this.mode='favorites';this.filtered=photos;this.visible=0;this.renderNext(true)}
  renderNext(reset=false){if(reset)this.grid.replaceChildren();const next=this.filtered.slice(this.visible,this.visible+CONFIG.batchSize);for(const photo of next)this.grid.append(this.card(photo));this.visible+=next.length;this.empty.hidden=this.filtered.length!==0;this.counter.textContent=`Mostrando ${this.visible} de ${this.filtered.length} fotografías`;this.loadMore.hidden=this.visible>=this.filtered.length;this.grid.className=`photo-grid ${this.view}`}
  card(photo){const figure=document.createElement('figure');figure.className='photo-card';figure.dataset.id=photo.id;const open=document.createElement('button');open.type='button';open.className='photo-open';open.setAttribute('aria-label',`Ampliar: ${photo.alt}`);const img=document.createElement('img');img.src=photo.thumbnail;img.alt=photo.alt;img.width=photo.width;img.height=photo.height;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{figure.classList.add('image-error');img.alt='No se pudo cargar esta fotografía'});open.append(img);open.addEventListener('click',()=>this.onOpen(photo));const actions=document.createElement('div');actions.className='photo-actions';
    const expand=this.action('expand','Ampliar fotografía');expand.addEventListener('click',()=>this.onOpen(photo));const fav=this.action('heart','Agregar a favoritos');fav.dataset.favorite=photo.id;fav.addEventListener('click',()=>this.onFavorite(photo));const down=this.action('download','Descargar fotografía','a');down.href=photo.image;down.download=photo.downloadName||`${photo.id}.jpg`;down.addEventListener('click',e=>this.onDownload?.(photo,e));actions.append(expand,fav,down);figure.append(open,actions);return figure}
  action(icon,label,tag='button'){const el=document.createElement(tag);if(tag==='button')el.type='button';el.setAttribute('aria-label',label);const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href',`#icon-${icon}`);svg.append(use);el.append(svg);return el}
  updateFavorites(isFavorite){document.querySelectorAll('[data-favorite]').forEach(b=>{const active=isFavorite(b.dataset.favorite);b.classList.toggle('active',active);b.setAttribute('aria-label',active?'Quitar de favoritos':'Agregar a favoritos')})}
  setView(view){this.view=view==='grid'?'grid':'masonry';localStorage.setItem(STORAGE.view,this.view);this.grid.className=`photo-grid ${this.view}`;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===this.view)))}
}

