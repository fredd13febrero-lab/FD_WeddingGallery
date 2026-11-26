import PhotoSwipeLightbox from '../assets/vendor/photoswipe/photoswipe-lightbox.esm.min.js';
import PhotoSwipe from '../assets/vendor/photoswipe/photoswipe.esm.min.js';

export class Lightbox {
  constructor({favorites,onFavorite,onShare,onDownload}){Object.assign(this,{favorites,onFavorite,onShare,onDownload});this.photos=[];this.instance=null}
  setPhotos(photos){this.photos=photos}
  open(photo){
    const index=this.photos.findIndex(p=>p.id===photo.id);if(index<0)return;
    this.instance?.destroy();
    const dataSource=this.photos.map(p=>({src:p.image,msrc:p.thumbnail,width:p.width,height:p.height,alt:p.alt,id:p.id,downloadName:p.downloadName}));
    const lightbox=new PhotoSwipeLightbox({dataSource,pswpModule:PhotoSwipe,index,bgOpacity:.96,preload:[1,2],wheelToZoom:true,showHideAnimationType:'fade'});
    lightbox.on('uiRegister',()=>{
      lightbox.pswp.ui.registerElement({name:'favorite',order:8,isButton:true,tagName:'button',html:'♡',ariaLabel:'Agregar a favoritos',onClick:(e,el,pswp)=>{const item=pswp.currSlide.data;this.onFavorite(item.id);this.syncButton(el,item.id)}});
      lightbox.pswp.ui.registerElement({name:'share',order:9,isButton:true,tagName:'button',html:'↗',ariaLabel:'Compartir fotografía',onClick:(e,el,pswp)=>this.onShare(pswp.currSlide.data.id)});
      lightbox.pswp.ui.registerElement({name:'download',order:10,isButton:true,tagName:'a',html:'↓',ariaLabel:'Descargar fotografía',onInit:(el,pswp)=>{el.setAttribute('download','');el.rel='noopener';pswp.on('change',()=>{el.href=pswp.currSlide.data.src;el.download=pswp.currSlide.data.downloadName||`${pswp.currSlide.data.id}.jpg`})}});
    });
    lightbox.on('change',()=>{const p=lightbox.pswp.currSlide.data;history.replaceState(null,'',`#foto=${encodeURIComponent(p.id)}`);const b=lightbox.pswp.element?.querySelector('.pswp__button--favorite');if(b)this.syncButton(b,p.id)});
    lightbox.on('close',()=>{if(location.hash.startsWith('#foto='))history.replaceState(null,'',location.pathname+location.search+'#galeria')});
    lightbox.init();lightbox.loadAndOpen(index);this.instance=lightbox;
  }
  syncButton(button,id){const active=this.favorites.has(id);button.textContent=active?'♥':'♡';button.classList.toggle('active',active);button.setAttribute('aria-label',active?'Quitar de favoritos':'Agregar a favoritos')}
}

