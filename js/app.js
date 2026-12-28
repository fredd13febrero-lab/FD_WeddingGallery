import {CONFIG,STORAGE,VIDEOS} from './config.js';
import {loadGallery,GalleryView} from './gallery.js';
import {Favorites} from './favorites.js';
import {Downloads} from './downloads.js';
import {Slideshow} from './slideshow.js';
import {Lightbox} from './lightbox.js';

const $=s=>document.querySelector(s);let data={photos:[]};
const toast=message=>{const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3000)};
const favorites=new Favorites();const downloads=new Downloads({toast});const slideshow=new Slideshow();
const gallery=new GalleryView({grid:$('#photo-grid'),counter:$('#photo-counter'),empty:$('#empty-state'),loadMore:$('#load-more'),onOpen:p=>lightbox.open(p),onFavorite:p=>toggleFavorite(p.id),onDownload:(p,e)=>downloads.individual(p,e)});
const lightbox=new Lightbox({favorites,onFavorite:toggleFavorite,onShare:id=>openShare(id),onDownload:p=>downloads.individual(p)});

function toggleFavorite(id){const active=favorites.toggle(id);gallery.updateFavorites(x=>favorites.has(x));toast(active?'Agregada a tus favoritos.':'Eliminada de tus favoritos.');if(gallery.mode==='favorites')showFavorites()}
function showFavorites(){gallery.setFiltered(favorites.photos(data.photos));gallery.updateFavorites(id=>favorites.has(id));$('#favoritos').hidden=false;$('#galeria').scrollIntoView();history.replaceState(null,'','#favoritos')}
function parseHash(){const hash=decodeURIComponent(location.hash.slice(1));if(hash.startsWith('foto=')){const id=hash.slice(5);const photo=data.photos.find(p=>p.id===id);if(photo)setTimeout(()=>lightbox.open(photo),100);else toast('La fotografía solicitada no está disponible.');return}if(hash==='favoritos'){showFavorites();return}gallery.showAll();gallery.updateFavorites(id=>favorites.has(id))}
function shareUrl(id=''){return id?`${location.origin}${location.pathname}#foto=${encodeURIComponent(id)}`:CONFIG.siteUrl}
function openShare(id=''){const dialog=$('#share-dialog');dialog.dataset.photo=id;const url=shareUrl(id);dialog.querySelector('[data-share-whatsapp]').href=`https://wa.me/?text=${encodeURIComponent(`Pame & Freddy — ${url}`)}`;dialog.showModal()}
async function share(id=''){const url=shareUrl(id);if(navigator.share){try{await navigator.share({title:'Pame & Freddy | Nuestra boda',text:'Un día. Una historia. Recuerdos para siempre.',url});return}catch(e){if(e.name==='AbortError')return}}openShare(id)}
async function copyLink(){try{await navigator.clipboard.writeText(shareUrl($('#share-dialog').dataset.photo));toast('Enlace copiado.');$('#share-dialog').close()}catch{toast('No se pudo copiar el enlace.')}}
function setupUI(){
  const savedTheme=localStorage.getItem(STORAGE.theme);if(savedTheme==='dark')document.body.classList.add('dark');$('[data-theme-toggle]').onclick=()=>{const dark=document.body.classList.toggle('dark');localStorage.setItem(STORAGE.theme,dark?'dark':'light');$('[data-theme-toggle]').setAttribute('aria-label',dark?'Activar modo claro':'Activar modo oscuro')};
  addEventListener('scroll',()=>$('.site-header').classList.toggle('scrolled',scrollY>30),{passive:true});
  $('.menu-toggle').onclick=e=>{const open=$('#main-menu').classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',open)};document.querySelectorAll('.nav-menu a').forEach(a=>a.onclick=()=>$('#main-menu').classList.remove('open'));
  $('#load-more').onclick=()=>{gallery.renderNext();gallery.updateFavorites(id=>favorites.has(id))};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>gallery.setView(b.dataset.view));gallery.setView(gallery.view);
  document.querySelectorAll('[data-show-favorites]').forEach(b=>b.onclick=showFavorites);document.querySelectorAll('[data-share-page]').forEach(b=>b.onclick=()=>share());document.querySelectorAll('[data-slideshow-open]').forEach(b=>b.onclick=()=>slideshow.open(gallery.filtered.length?gallery.filtered:data.photos));
  $('[data-download-favorites]').onclick=()=>downloads.zip(favorites.photos(data.photos),'Pame-Freddy-Favoritos');$('[data-download-gallery]').onclick=()=>downloads.zip(data.photos,'Pame-Freddy-Galeria');
  $('#share-dialog .dialog-close').onclick=()=>$('#share-dialog').close();$('[data-share-native]').onclick=()=>share($('#share-dialog').dataset.photo);$('[data-copy-link]').onclick=copyLink;
  addEventListener('hashchange',parseHash);
}
function setupVideos(){
  const container=$('#video-gallery');
  VIDEOS.forEach(item=>{
    const article=document.createElement('article');article.className='video-card';
    const frame=document.createElement('div');frame.className='video-frame';
    const video=document.createElement('video');video.controls=true;video.preload='metadata';video.playsInline=true;video.poster=item.poster;video.setAttribute('aria-label',item.title);
    const source=document.createElement('source');source.src=item.src;source.type='video/mp4';video.append(source);
    const fallback=document.createElement('p');fallback.className='video-fallback';fallback.append('Tu navegador no puede reproducir este video. ');const link=document.createElement('a');link.href=item.src;link.textContent='Descargar video';fallback.append(link);video.append(fallback);
    const play=document.createElement('button');play.className='video-play';play.type='button';play.setAttribute('aria-label',`Reproducir ${item.title}`);play.innerHTML='<svg aria-hidden="true"><use href="#icon-play"/></svg>';
    play.onclick=()=>video.play();video.addEventListener('play',()=>{play.hidden=true;document.querySelectorAll('#video-gallery video').forEach(other=>{if(other!==video)other.pause()})});video.addEventListener('ended',()=>{play.hidden=false});
    frame.append(video,play);const copy=document.createElement('div');copy.className='video-copy';const text=document.createElement('div');const eyebrow=document.createElement('p');eyebrow.className='eyebrow';eyebrow.textContent=item.caption;const title=document.createElement('h3');title.textContent=item.title;text.append(eyebrow,title);const duration=document.createElement('span');duration.textContent=item.duration;duration.setAttribute('aria-label',`Duración ${item.duration}`);copy.append(text,duration);article.append(frame,copy);container.append(article);
  });
  if(!VIDEOS.length)$('#videos').hidden=true;
}
async function init(){setupUI();setupVideos();favorites.updateCount();try{data=await loadGallery();gallery.setPhotos(data.photos);lightbox.setPhotos(data.photos);$('[data-download-gallery]').hidden=!data.photos.length;const cover=$('#cover-image');cover.style.setProperty('--cover-position',data.coverPosition||CONFIG.coverPosition);if(data.cover){cover.src=data.cover;const preload=document.querySelector('link[rel=preload][as=image]');if(preload)preload.href=data.cover}if(CONFIG.photographer){const credit=$('#photographer-credit');credit.textContent=`Fotografía: ${CONFIG.photographer}`;credit.hidden=false}parseHash()}catch(error){console.error(error);$('#empty-state').hidden=false;toast('No se pudo cargar la galería. Abre el sitio mediante un servidor local.')}}
init();
