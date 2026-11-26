import {CONFIG} from './config.js';
export class Downloads{
  constructor({toast}){this.toast=toast;this.cancelled=false;this.modal=document.querySelector('#download-progress');this.progress=this.modal.querySelector('progress');this.message=this.modal.querySelector('p');this.modal.querySelector('[data-cancel-download]').addEventListener('click',()=>{this.cancelled=true})}
  individual(photo,event){if(!photo.image){event?.preventDefault();this.toast('La fotografía no está disponible para descargar.')}}
  split(photos){const groups=[];let current=[],bytes=0;for(const p of photos){const size=Number(p.fileSize)||0;if(current.length>=CONFIG.zipMaxPhotos||(current.length&&bytes+size>CONFIG.zipMaxBytes)){groups.push(current);current=[];bytes=0}current.push(p);bytes+=size}if(current.length)groups.push(current);return groups}
  async zip(photos,prefix='Pame-Freddy-2026'){
    if(!photos.length)return this.toast('No hay fotografías para descargar.');if(!window.JSZip)return this.toast('No se pudo cargar el generador ZIP.');
    const groups=this.split(photos);for(let g=0;g<groups.length;g++){this.cancelled=false;this.modal.hidden=false;const zip=new JSZip();const list=groups[g];for(let i=0;i<list.length;i++){if(this.cancelled)break;const p=list[i];try{const r=await fetch(p.image);if(!r.ok)throw new Error(String(r.status));zip.file(p.downloadName||`${p.id}.jpg`,await r.blob())}catch(e){console.error(e);this.toast(`No se pudo incluir ${p.downloadName||p.id}.`)}this.progress.value=Math.round((i+1)/list.length*70);this.message.textContent=`Preparando ${i+1} de ${list.length}…`}
      if(this.cancelled){this.modal.hidden=true;return}this.message.textContent='Comprimiendo archivo…';const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}},m=>this.progress.value=70+Math.round(m.percent*.3));this.save(blob,`${prefix}${groups.length>1?`-parte-${g+1}`:''}.zip`);this.modal.hidden=true}
  }
  save(blob,name){const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
}

