type Renderer=typeof import('maplibre-gl');
declare global {interface Window {qstrideRenderer?:Renderer}}
let pending:Promise<Renderer>|undefined;
export function loadRenderer():Promise<Renderer>{
 if(window.qstrideRenderer)return Promise.resolve(window.qstrideRenderer);
 if(!pending)pending=new Promise<Renderer>((resolve,reject)=>{
   const tag=document.createElement('script');
   tag.type='module';tag.src='/qstride-map.js';
   tag.onload=()=>window.qstrideRenderer ? resolve(window.qstrideRenderer) : reject(Error('Map renderer unavailable'));
   tag.onerror=()=>reject(Error('Cannot load the map renderer'));
   document.head.appendChild(tag);
 }).catch(error=>{pending=undefined;throw error});
 return pending;
}
