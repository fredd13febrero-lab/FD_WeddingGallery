import {STORAGE} from './config.js';
export class Favorites{
  constructor(){try{this.ids=new Set(JSON.parse(localStorage.getItem(STORAGE.favorites)||'[]'))}catch{this.ids=new Set()}}
  has(id){return this.ids.has(id)}
  toggle(id){this.has(id)?this.ids.delete(id):this.ids.add(id);this.save();return this.has(id)}
  save(){localStorage.setItem(STORAGE.favorites,JSON.stringify([...this.ids]));this.updateCount()}
  updateCount(){document.querySelectorAll('.favorite-count').forEach(el=>{el.textContent=this.ids.size;el.setAttribute('aria-label',`${this.ids.size} favoritos`)})}
  photos(all){return all.filter(p=>this.ids.has(p.id))}
}

