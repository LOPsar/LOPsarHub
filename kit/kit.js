/* LOPsar · base común: cuenta, nube (Firestore), rodajes compartidos, interfaz y exportación. */
import {h,html,render,useState,useEffect,useLayoutEffect,useRef,useMemo,useCallback} from './preact.js';
import {APPS,DATA,icon,urlOf,busca} from './apps.js';
import {INFO,CINTA,deRoles} from './info.js';
export {h,html,render,useState,useEffect,useLayoutEffect,useRef,useMemo,useCallback,APPS,icon};
const CFG={apiKey:"AIzaSyArE42nx13HuxiIbBYJRf-Mwu_8jxnlnl4",authDomain:"inventario-tai.firebaseapp.com",projectId:"inventario-tai",storageBucket:"inventario-tai.firebasestorage.app",messagingSenderId:"304149994706",appId:"1:304149994706:web:85e6535d499cf1c038e10b"};
const SDK='https://www.gstatic.com/firebasejs/10.12.0/firebase-',HUB=new URL('../',import.meta.url).href;
/* ---------- utilidades ---------- */
/* proyecto de ejemplo: ?ejemplo en cualquier app. Todo vive en memoria y no toca ninguna cuenta. */
export const EJ=new URLSearchParams(location.search).has('ejemplo');let EX=null;const OV={};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
export const fix=(n,d=1)=>isFinite(n)?(+n).toFixed(d).replace(/\.0+$|(\.\d*[1-9])0+$/,'$1'):'∞';
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const SYM={CRC:'₡',USD:'$',EUR:'€',MXN:'MX$'};
export const money=(n,c='CRC')=>{const d=c==='CRC'?0:2,v=Math.abs(+n||0).toFixed(d).split('.');return(n<0?'−':'')+(SYM[c]||'')+v[0].replace(/\B(?=(\d{3})+$)/g,' ')+(v[1]?'.'+v[1]:'')};
export const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
export const fecha=(s,o={weekday:'short',day:'numeric',month:'short'})=>s?new Date(s+'T12:00').toLocaleDateString('es-CR',o):'';
export const fechaL=s=>fecha(s,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
export const dias=(s,b=today())=>s?Math.round((new Date(s+'T12:00')-new Date(b+'T12:00'))/864e5):null;
export const mins=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
export const hhmm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
export const dur=s=>{s=Math.max(0,Math.round(s));const H=s/3600|0,M=(s%3600)/60|0,S=s%60;return(H?H+':'+String(M).padStart(2,'0'):M)+':'+String(S).padStart(2,'0')};
/** Cuadro que se está viendo en ese segundo (no el más cercano). */
export const cuadro=(s,f)=>Math.floor(s*f+.05);
export const tc=(sec,fps=24)=>{const nom=Math.round(fps);let f=cuadro(sec,fps);const ff=f%nom;f=(f-ff)/nom;return[f/3600|0,(f%3600)/60|0,f%60,ff].map(x=>String(x).padStart(2,'0')).join(':')};
export const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const local=(k,d)=>{if(EJ&&k in OV)return OV[k];try{const v=localStorage.getItem('lop_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
export const setLocal=(k,v)=>{if(EJ){OV[k]=v;return}try{localStorage.setItem('lop_'+k,JSON.stringify(v))}catch(e){}};
export function useLocal(k,d){const[v,s]=useState(()=>local(k,d));return[v,x=>s(o=>{const n=typeof x==='function'?x(o):x;setLocal(k,n);return n})]}
/* ---------- nube ---------- */
let F=null,db=null,auth=null;export const ME={user:null,status:'Conectando'};
const subs=new Set(),ping=()=>subs.forEach(f=>f());let pend=0,bad=false;
const state=()=>{ME.status=EJ?'Ejemplo':bad?'Sin guardar':!navigator.onLine?'Sin conexión':pend?'Guardando':'Guardado';ping()};
addEventListener('online',state);addEventListener('offline',state);
const clean=v=>JSON.parse(JSON.stringify(v,(k,x)=>x===undefined?null:x));
const ST={};
const P=app=>F.collection(db,'users',ME.user.uid,'h_'+app),SH=()=>F.collection(db,'hub_shared');
const live=app=>{
 if(ST[app])return ST[app];
 if(EJ){const s=ST[app]={a:Object.fromEntries((EX.DATOS[app]||[]).map(d=>[d.id,d])),b:{},dirty:{},orig:{},gone:{},list:[],ready:true,timers:{}};s.merge=()=>{const m={...s.a,...s.dirty};for(const k in s.gone)delete m[k];s.list=Object.values(m).sort((x,y)=>(x.created||0)-(y.created||0));ping()};s.merge();return s}
 const s=ST[app]={a:{},b:{},dirty:{},orig:{},gone:{},list:[],ready:false,ra:false,rb:false,timers:{}};
 const merge=()=>{const m={...s.a,...s.b,...s.dirty};for(const k in s.gone)delete m[k];s.list=Object.values(m).filter(d=>!d.borrado).sort((x,y)=>(x.created||0)-(y.created||0));s.ready=s.ra&&s.rb;ping();if(s.ready){if(app!=='rodaje')heal(app);else if(navigator.onLine)setTimeout(sana,1200)}};s.merge=merge;
 const rd=q=>{const o={};q.forEach(d=>{o[d.id]={...d.data(),id:d.id}});return o};
 F.onSnapshot(P(app),q=>{s.a=rd(q);s.ra=true;merge()},e=>{s.ra=true;bad=true;state();merge()});
 F.onSnapshot(F.query(SH(),F.where('members','array-contains',ME.user.email),F.where('app','==',app)),q=>{s.b=rd(q);s.rb=true;merge()},e=>{console.warn('compartidos',e.code||e);s.rb=true;merge()});
 return s};
const membersOf=d=>{if(d.app==='cobros')return null; /* lo que te deben nunca se comparte */ const r=d.app==='rodaje'?d:(ST.rodaje?ST.rodaje.list:[]).find(x=>x.id===d.rodaje);return r&&r.members&&r.members.length?r.members:null};
const refOf=(app,d)=>membersOf({...d,app})||d.owner?F.doc(db,'hub_shared',d.id):F.doc(db,'users',ME.user.uid,'h_'+app,d.id);
/* si el dueño invita a alguien más, cada quien actualiza los documentos que creó */
const heal=app=>{for(const d of Object.values(ST[app].b)){if(d.owner!==ME.user.uid)continue;const m=membersOf(d);if(m&&m.join()!==(d.members||[]).join()){d.members=m;F.updateDoc(F.doc(db,'hub_shared',d.id),{members:m}).catch(()=>{})}}};
/* Mezcla de tres versiones: o = la que tenía al empezar a editar, c = la que hay en la nube, n = la mía. Listas con id y mapas se mezclan elemento por elemento. */
const suelto=x=>Array.isArray(x)&&x.every(y=>typeof y==='string'||typeof y==='number');
/* y si cambió la lista de personas desde la última vez, se actualizan de una vez los de todas las apps */
const sana=async()=>{for(const r of ST.rodaje?.list||[]){if(!r.members||!r.members.length)continue;const k='lop_hm_'+r.id,v=r.members.join();try{if(localStorage.getItem(k)===v)continue;const q=await F.getDocs(F.query(SH(),F.where('members','array-contains',ME.user.email),F.where('rodaje','==',r.id)));for(const x of q.docs){const d=x.data();if(d.owner===ME.user.uid&&(d.members||[]).join()!==v)await F.updateDoc(x.ref,{members:r.members})}localStorage.setItem(k,v)}catch(e){console.warn('miembros',e.code||e);return}}};
const J=JSON.stringify,esObj=x=>x&&typeof x==='object'&&!Array.isArray(x),conId=x=>Array.isArray(x)&&x.every(y=>esObj(y)&&y.id);
export const mezcla=(o,c,n)=>{if(J(o)===J(n))return c;if(J(o)===J(c)||c==null||n==null)return n;
 if(suelto(n)&&suelto(c)&&suelto(o||[])){const O=new Set(o||[]),Q=new Set(c),N=new Set(n);return[...n.filter(x=>!O.has(x)||Q.has(x)),...c.filter(x=>!O.has(x)&&!N.has(x))]}
 if(conId(n)&&conId(c)&&(o==null||conId(o))){const O=new Map((o||[]).map(x=>[x.id,x])),Q=new Map(c.map(x=>[x.id,x])),N=new Set(n.map(x=>x.id));return[...n.flatMap(x=>{const a=O.get(x.id),b=Q.get(x.id);if(!b)return a&&J(a)===J(x)?[]:[x];return[mezcla(a,b,x)]}),...c.filter(x=>!N.has(x.id)&&!O.has(x.id))]}
 if(esObj(n)&&esObj(c)&&(o==null||esObj(o))){const r={...c};for(const k of new Set([...Object.keys(n),...Object.keys(o||{})])){if(!(k in n)){if(o&&k in o&&J(o[k])===J(c[k]))delete r[k];continue}const v=mezcla(o?.[k],c[k],n[k]);if(v===undefined)delete r[k];else r[k]=v}return r}return n};
async function write(app,d){if(EJ){const s=live(app);s.a[d.id]=d;delete s.dirty[d.id];s.merge();return true}const s=ST[app]||{dirty:{},a:{},b:{},orig:{},merge(){}},m=membersOf({...d,app});const x={...d,app};
 if(m||d.owner){x.owner=d.owner||ME.user.uid;x.members=m||d.members}
 const {id,...body}=clean(x),ajeno=x.owner&&x.owner!==ME.user.uid,o=s.orig[id];if(ajeno){delete body.members;delete body.owner}
 const cambia=o?Object.keys(body).filter(k=>J(body[k])!==J(clean(o)[k])):null;let bien=true,fin=null;pend++;state();
 try{const ref=refOf(app,x);let go;
  if(o&&cambia){const parte=(c)=>Object.fromEntries(cambia.map(k=>[k,k==='updated'?body[k]:mezcla(clean(o)[k],c[k],body[k])]).filter(([,v])=>v!==undefined));
   if(x.owner&&navigator.onLine&&F.runTransaction)go=F.runTransaction(db,async t=>{const q=await t.get(ref);if(!q.exists()){t.set(ref,{...body,...(ajeno?{}:{owner:x.owner,members:x.members})});fin=x;return}const p=parte(q.data());t.update(ref,p);fin={...q.data(),...p,id}}).catch(e=>{if(e.code!=='unavailable'&&e.code!=='failed-precondition')throw e;return F.updateDoc(ref,parte(clean(s.b[id]||o)))});
   else{const c=s.b[id]||s.a[id]||o,p=parte(clean(c));fin={...c,...p,id};go=F.updateDoc(ref,p)}}
  else go=ajeno?F.updateDoc(ref,body):F.setDoc(ref,body,{merge:true});
  if(navigator.onLine)await go;else go.catch(()=>{});bad=false;if(s.dirty[id]===d){delete s.dirty[id];delete s.orig[id];(x.owner?s.b:s.a)[id]={...(fin||x)}}else if(s.dirty[id])s.orig[id]=x}
 catch(e){bad=true;bien=false;console.error(e);if(e.code==='not-found'){delete s.dirty[id];delete s.orig[id];toast('Otra persona eliminó esto.')}else toast(e.code==='permission-denied'?'No se pudo guardar: tu cuenta no tiene permiso.':'No se pudo guardar. Se reintenta al editar de nuevo.')}
 pend--;state();s.merge();return bien}
export const store={
 list:app=>live(app).list,
 get:(app,id)=>live(app).list.find(d=>d.id===id),
 put(app,d,now){const s=live(app);const n={created:Date.now(),rodaje:rodajeId()||'',...d,id:d.id||uid(),updated:Date.now()};if(!d.id){delete n.owner;delete n.members;n.created=Date.now()}const pv=s.b[n.id]||s.a[n.id];if(pv&&!s.dirty[n.id])s.orig[n.id]=pv;s.dirty[n.id]=n;s.merge();clearTimeout(s.timers[n.id]);if(now)write(app,n);else if(EJ)write(app,n);else{s.timers[n.id]=setTimeout(()=>{delete s.timers[n.id];write(app,s.dirty[n.id]||n)},700);ME.status='Guardando';ping()}return n},
 set(app,id,patch){const d=store.get(app,id);if(d)return store.put(app,{...d,...(typeof patch==='function'?patch(d):patch)})},
 async del(app,d,label='Eliminado'){const s=live(app);clearTimeout(s.timers[d.id]);delete s.dirty[d.id];s.gone[d.id]=1;s.merge();let undo=false;
  toast(label,'Deshacer',()=>{undo=true;delete s.gone[d.id];s.merge()});
  const fin=async()=>{if(undo)return;removeEventListener('pagehide',fin);undo=true;if(EJ){delete s.a[d.id];delete s.gone[d.id];return s.merge()}try{if(d.owner&&d.owner!==ME.user.uid)await F.updateDoc(refOf(app,d),{borrado:true});else await F.deleteDoc(refOf(app,d));delete s.a[d.id];delete s.b[d.id]}catch(e){toast('No se pudo eliminar.')}delete s.gone[d.id];s.merge()};setTimeout(fin,6000);addEventListener('pagehide',fin)}};
addEventListener('pagehide',()=>{for(const a in ST)for(const id in ST[a].timers){clearTimeout(ST[a].timers[id]);if(ST[a].dirty[id])write(a,ST[a].dirty[id])}});
export function useTick(){const[,s]=useState(0);useEffect(()=>{const f=()=>s(x=>x+1);subs.add(f);f();return()=>subs.delete(f)},[])}
/** Documentos de una colección, filtrados por el rodaje activo (all=true: todos). */
export function useDocs(app,all){useTick();const s=live(app),r=rodajeId();return all?s.list:s.list.filter(d=>(d.rodaje||'')===r)}
export const isReady=app=>live(app).ready;
/* ---------- rodaje activo ---------- */
let RID=local('rodaje','');export const rodajeId=()=>RID;export const setRodaje=id=>{RID=id||'';setLocal('rodaje',RID);ping()};
/* fuera de Rodajes los días siempre van en orden de fecha */
export const useRodaje=()=>{useTick();const r=live('rodaje').list.find(r=>r.id===RID)||null;return r&&APP!=='rodajes'&&(r.dias||[]).some((d,i,a)=>i&&(a[i-1].fecha||'')>(d.fecha||''))?{...r,dias:[...r.dias].sort((a,b)=>(a.fecha||'9').localeCompare(b.fecha||'9'))}:r};
export const useRodajes=()=>{useTick();return live('rodaje').list};
export const saveRodaje=(patch)=>{const r=store.get('rodaje',RID);if(r)store.put('rodaje',{...r,...patch})};
export async function nuevoRodaje(){const n=await prompt2('Nuevo rodaje','Nombre del proyecto','');if(!n)return null;const r=store.put('rodaje',{nombre:n,estado:'prep',crew:[],dias:[],escenas:[],moneda:'CRC',rodaje:''},true);setRodaje(r.id);return r}
/** Invita correos: el rodaje y todo lo que le pertenece pasa a la colección compartida. */
export async function compartir(r,emails){if(EJ)return toast('Esto es un ejemplo: aquí no se invita a nadie.');const me=ME.user.email.toLowerCase();const members=[...new Set([ME.user.email,me,...emails.map(e=>e.trim().toLowerCase()).filter(Boolean)])];
 const first=!r.owner,rod={...r,owner:r.owner||ME.user.uid,members,app:'rodaje'};const put=async(app,d)=>{const {id,...b}=clean(d);await F.setDoc(F.doc(db,'hub_shared',id),b)};
 await put('rodaje',rod);
 if(first){for(const app of DATA){const q=await F.getDocs(F.query(P(app),F.where('rodaje','==',r.id)));for(const x of q.docs){await put(app,{...x.data(),id:x.id,owner:ME.user.uid,members,app});await F.deleteDoc(x.ref)}}await F.deleteDoc(F.doc(db,'users',ME.user.uid,'h_rodaje',r.id))}
 else for(const app of DATA){const q=await F.getDocs(F.query(SH(),F.where('members','array-contains',ME.user.email),F.where('app','==',app)));for(const x of q.docs)if(x.data().rodaje===r.id&&x.data().owner===ME.user.uid)await F.updateDoc(x.ref,{members})}
 delete ST.rodaje.dirty[r.id];ST.rodaje.b[r.id]=rod;delete ST.rodaje.a[r.id];ST.rodaje.merge()}
/* ---------- fotos (un documento por foto, se cargan al verlas) ---------- */
const PH={};
export const comprimir=async(file,max=1280)=>{const im=await createImageBitmap(file,{imageOrientation:'from-image'}).catch(()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(file)}));let q=.72,m=max,out;do{const k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);q-=.1;m*=.85}while(out.length>650000&&q>.2);return out};
export async function guardarFoto(src,rodaje=rodajeId()){const id='f'+uid();PH[id]=src;if(await Promise.race([write('foto',{id,rodaje,src,created:Date.now()}),new Promise(o=>setTimeout(o,8000))])===false)throw new Error('foto');return id}
export async function leerFoto(id){if(PH[id])return PH[id];if(EJ)return'';for(const ref of[F.doc(db,'users',ME.user.uid,'h_foto',id),F.doc(db,'hub_shared',id)]){try{const s=await F.getDoc(ref);if(s.exists())return PH[id]=s.data().src}catch(e){}}return''}
export function Foto({id,...p}){const[s,set]=useState(PH[id]||'');useEffect(()=>{let v=1;leerFoto(id).then(x=>v&&set(x));return()=>{v=0}},[id]);return html`<img ...${p} src=${s||'data:image/gif;base64,R0lGODlhAQABAAAAACw='} alt=${p.alt||'Foto'} loading="lazy" onClick=${p.onClick||(()=>s&&zoom(s))}/>`}
export function Fotos({ids=[],on,max=12}){const[b,setB]=useState(false);const add=async e=>{const fs=[...e.target.files].slice(0,max-ids.length);e.target.value='';if(!fs.length)return;setB(true);const n=[];for(const f of fs){try{n.push(await guardarFoto(await comprimir(f)))}catch(x){toast('Esa imagen no se pudo leer.')}}setB(false);on([...ids,...n])};
 return html`<div class="ph">${ids.map(id=>html`<div key=${id}><${Foto} id=${id}/><button class="ib" type="button" aria-label="Quitar foto" onClick=${()=>{const p=ids;on(ids.filter(x=>x!==id));toast('Foto quitada','Deshacer',()=>on(p))}}>×</button></div>`)}${ids.length<max&&html`<label class="btn sm" style="min-height:69px;cursor:pointer">${b?'Subiendo…':'Agregar foto'}<input type="file" accept="image/*" multiple hidden onChange=${add}/></label>`}</div>`}
export const zoom=src=>{const d=document.createElement('div');d.className='zoom';d.innerHTML='<img alt="">';d.firstChild.src=src;d.onclick=()=>d.remove();document.body.append(d)};
/* ---------- interfaz ---------- */
let TT;export function toast(t,act,fn){document.querySelector('.toast')?.remove();clearTimeout(TT);const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{fn();d.remove()};d.append(b)}document.body.append(d);TT=setTimeout(()=>d.remove(),act?5800:3200)}
export function Modal({title,onClose,children,foot,wide}){const r=useRef(),toc=useRef(false),fuera=()=>{const m=r.current,ed=toc.current&&m&&(m.querySelector('canvas')||[...m.querySelectorAll('footer .btn.pri')].some(b=>!/^(Listo|Cerrar)$/.test(b.textContent.trim())));if(ed){toast('Tienes cambios sin guardar','Descartar',onClose);avi.current=document.querySelector('.toast');return true}onClose()},avi=useRef(),cie=useRef();cie.current=fuera;useAtras(true,()=>cie.current());useEffect(()=>{const de=document.activeElement;const k=e=>{if(e.key!=='Escape'&&e.key!=='Tab')return;const t=[...document.querySelectorAll('.md')].pop();if(t!==r.current)return;if(e.key==='Escape')return cie.current();const q=[...t.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.offsetParent);if(!q.length)return;const a=document.activeElement,i=q.indexOf(a);if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===q.length-1){e.preventDefault();q[e.shiftKey?(i<=0?q.length-1:i-1):(i===q.length-1?0:i+1)].focus()}};addEventListener('keydown',k);const o=document.body.style.overflow;document.body.style.overflow='hidden';r.current?.querySelector('input,select,textarea,.btn.pri')?.focus({preventScroll:true});return()=>{removeEventListener('keydown',k);document.body.style.overflow=o;avi.current?.remove();if(de?.isConnected)de.focus?.({preventScroll:true})}},[]);
 return html`<div class="ov" onMouseDown=${e=>e.target===e.currentTarget&&fuera()}><div onInput=${()=>{toc.current=true}} onPointerDown=${e=>{if(e.target.tagName==='CANVAS'||e.target.closest('.seg,.ph,.row .btn'))toc.current=true}} class=${'md'+(wide?' w':'')} role="dialog" aria-modal="true" aria-label=${title} ref=${r}><header><h2>${title}</h2><button class="ib" aria-label="Cerrar" onClick=${fuera}>×</button></header><div>${children}</div>${foot&&html`<footer>${foot}</footer>`}</div></div>`}
const imp=make=>new Promise(ok=>{const d=document.createElement('div');document.body.append(d);const end=v=>{render(null,d);d.remove();ok(v)};render(make(end),d)});
export const ask=(title,text,yes='Eliminar')=>imp(end=>html`<${Modal} title=${title} onClose=${()=>end(false)} foot=${html`<button class="btn" onClick=${()=>end(false)}>Cancelar</button><button class="btn pri" onClick=${()=>end(true)}>${yes}</button>`}><p>${text}</p><//>`);
export const prompt2=(title,label,val='')=>imp(end=>{let v=val;const go=()=>v.trim()&&end(v.trim());return html`<${Modal} title=${title} onClose=${()=>end(null)} foot=${html`<button class="btn" onClick=${()=>end(null)}>Cancelar</button><button class="btn pri" onClick=${go}>Guardar</button>`}><label class="f"><span>${label}</span><input value=${val} onInput=${e=>{v=e.target.value}} onKeyDown=${e=>e.key==='Enter'&&go()}/></label><//>`});
/** El botón o gesto Atrás cierra lo que está abierto en vez de sacar de la app. */
const PILA=[];let salta=0,prof=history.state?.lop||0,tSin=0,yendo=0;
/* El historial se iguala a lo que está abierto un momento después: así cerrar una ventana y abrir otra no deja pasos de más, ni estorba si se está cambiando de página. */
const sinc=()=>{clearTimeout(tSin);tSin=setTimeout(()=>{if(yendo||salta)return;while(prof<PILA.length)history.pushState({lop:++prof},'');if(prof>PILA.length){salta=1;history.go(PILA.length-prof)}},60)};
addEventListener('beforeunload',()=>{yendo=1;setTimeout(()=>{yendo=0},1500)});addEventListener('pageshow',()=>{yendo=0});if(prof)sinc();
addEventListener('popstate',e=>{prof=e.state?.lop||0;if(salta){salta=0;return sinc()}while(PILA.length>prof){const t=PILA.pop();if(t.f()===true){PILA.push(t);break}}sinc()});
/** fn puede devolver true para quedarse (hay algo sin guardar). */
export function useAtras(on,fn){const f=useRef();f.current=fn;useEffect(()=>{if(!on)return;const t={f:()=>f.current()};PILA.push(t);sinc();return()=>{const i=PILA.indexOf(t);if(i<0)return;PILA.splice(i,1);sinc()}},[!!on])}
/** Escenas de un día, en el orden en que se van a rodar. */
export const delDia=(r,id)=>(r?.escenas||[]).filter(e=>e.dia===id).map((e,i)=>[e.ord??1e3+i,i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
/** Campo genérico. t: text|number|date|time|area|sel|check|range */
/** Número que se puede escribir con coma o punto sin que el campo se reescriba. lazy: avisa al salir. */
const DIN=/monto|costo|tarifa|presupuesto|precio|cobr|descuento|gasto|adelanto|valor|pag[oa]|watts|lux|\bMB\b|\bGB\b|\(K\)|kelvin|\(W\)/i;
/** Lee un número escrito como lo escribe la gente: 1.500.000, 75.000 (si es dinero), 12,5 */
export const leeNum=(x,din)=>{x=String(x).replace(/[^\d.,-]/g,'');const p=x.match(/[.,]/g)||[];if(p.length>1){const u=Math.max(x.lastIndexOf('.'),x.lastIndexOf(',')),mix=x.includes('.')&&x.includes(',');x=mix?x.slice(0,u).replace(/[.,]/g,'')+'.'+x.slice(u+1):x.replace(/[.,]/g,'')}else if(p.length&&din&&/^-?[1-9]\d{0,2}[.,]\d{3}$/.test(x))x=x.replace(/[.,]/,'');else x=x.replace(',','.');return x===''||isNaN(+x)?'':+x};
const miles=v=>{const[a,b]=String(v).split('.');return a.replace(/\B(?=(\d{3})+$)/g,' ')+(b?'.'+b:'')};
export function Num({v,on,lazy,din,neg,...p}){if(!neg&&p.min==null)p.min=0;const D=din??DIN.test(p['aria-label']||''),[tx,setT]=useState(null),lee=x=>leeNum(x,D);
 return html`<input type="text" inputmode="decimal" autocomplete="off" ...${p} value=${tx??(D&&v!==''&&v!=null&&Math.abs(v)>=1000?miles(v):v??'')} onFocus=${e=>{setT(e.target.value);if(e.target.value==='0')e.target.select()}} onInput=${e=>{const x=e.target.value.replace(neg?/[^\d.,\s-]/g:/[^\d.,\s]/g,'').slice(0,15);if(x!==e.target.value)e.target.value=x;setT(x);if(!lazy)on(lee(x))}} onKeyDown=${e=>{const s=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;if(!s&&e.key!=='Enter')return;if(!s){if(lazy)e.target.blur();return}e.preventDefault();const n=+((+lee(e.target.value)||0)+s*(+p.step||1)).toFixed(4);if(p.min!=null&&n<+p.min||p.max!=null&&n>+p.max)return;setT(String(n));if(!lazy)on(n)}} onBlur=${e=>{if(lazy&&lee(e.target.value)!==v)on(lee(e.target.value));setT(null)}}/>`}
export function C({l,v,on,t='text',o,ph,hint,list,...p}){const w=e=>on(t==='check'?e.target.checked:t==='number'?(e.target.value===''?'':+e.target.value):e.target.value);
 if(t==='check')return html`<label class="ck"><input type="checkbox" checked=${!!v} onChange=${w} ...${p}/><span>${l}</span></label>`;
 const lid=list&&('dl'+(l||p['aria-label']||'').replace(/\W/g,''));
 const i=t==='area'?html`<textarea value=${v||''} placeholder=${ph} onInput=${w} ...${p}></textarea>`:t==='sel'?html`<select value=${v??''} onChange=${w} ...${p}>${(o||[]).map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return html`<option value=${a} selected=${String(a)===String(v??'')}>${b}</option>`})}</select>`:t==='number'?html`<${Num} v=${v} on=${on} placeholder=${ph} din=${DIN.test(l||p['aria-label']||'')||undefined} ...${p}/>`:html`<input type=${t} value=${v??''} placeholder=${ph} inputmode=${t==='number'?'decimal':undefined} step=${t==='number'?'any':undefined} list=${lid} onInput=${w} ...${p}/>`;
 const x=html`${i}${list&&html`<datalist id=${lid}>${list.map(q=>html`<option value=${q}/>`)}</datalist>`}`;
 return l?html`<label class="f"><span>${l}</span>${x}${hint&&html`<small>${hint}</small>`}</label>`:x}
/** Tabla editable. cols:{k,l,t,o,w,ph,list} */
export function Ed({rows=[],cols,on,add='Agregar fila',mk=()=>({}),move,extra}){const set=(i,k,v)=>on(rows.map((r,j)=>j===i?{...r,[k]:v}:r));const mv=(i,d)=>{const a=[...rows],[x]=a.splice(i,1);a.splice(i+d,0,x);on(a)};
 return html`<div class="stack" style="gap:8px">${rows.length>0&&html`<div class="tw"><table class="t ed c"><thead><tr>${cols.map(c=>html`<th style=${c.w?'width:'+c.w:''}>${c.l}</th>`)}${extra&&html`<th></th>`}<th></th></tr></thead><tbody>${rows.map((r,i)=>html`<tr key=${r.id||i}>${cols.map(c=>html`<td data-l=${c.l}><${C} aria-label=${c.l} l=${c.t==='check'?'':undefined} t=${c.t} o=${typeof c.o==='function'?c.o(r):c.o} ph=${c.ph} list=${c.list} v=${r[c.k]} on=${v=>set(i,c.k,v)} rows=${c.t==='area'?1:undefined}/></td>`)}${extra&&html`<td>${extra(r,i)}</td>`}<td style="white-space:nowrap;text-align:right">${move&&html`<button class="ib" aria-label="Subir" disabled=${!i} onClick=${()=>mv(i,-1)}>↑</button><button class="ib" aria-label="Bajar" disabled=${i===rows.length-1} onClick=${()=>mv(i,1)}>↓</button>`}<button class="ib" aria-label="Quitar" onClick=${()=>{const p=rows;on(rows.filter((_,j)=>j!==i));toast('Fila quitada','Deshacer',()=>on(p))}}>×</button></td></tr>`)}</tbody></table></div>`}<div><button class="btn sm" onClick=${()=>on([...rows,{id:uid(),...mk(rows)}])}>${add}</button></div></div>`}
export const Tabs=({v,on,o})=>html`<div class="tabs" role="tablist">${o.map(([k,l])=>html`<button role="tab" aria-selected=${v===k} class=${v===k?'on':''} onClick=${()=>on(k)}>${l}</button>`)}</div>`;
export const Empty=({t,p,children,ej=true})=>{const v=ej&&!EJ&&conEj(APP);return html`<div class=${'empty'+(v?' ve':'')}><div><h2>${t}</h2>${p&&html`<p>${p}</p>`}${children}${v&&html`<a class="btn txt sm" href="?ejemplo">Ver un proyecto de ejemplo</a>`}</div>${v&&html`<a class="emp-v" href="?ejemplo" tabindex="-1" aria-hidden="true"><img src=${HUB+'demo/v/'+APP+'.webp'} alt="" loading="lazy" onError=${e=>e.target.parentNode.remove()}/><span>Así se ve con un proyecto</span></a>`}</div>`};
export const Stats=({o})=>html`<div class="stats">${o.filter(Boolean).map(([l,v,c])=>html`<div><span>${l}</span><b class=${c||''}>${v}</b></div>`)}</div>`;
export const Head=({t,p,children})=>html`<div class="head"><div><h1>${t}</h1>${p&&html`<p>${p}</p>`}</div>${children&&html`<div class="acts">${children}</div>`}</div>`;
/** Exige un rodaje activo; si no hay, ofrece crearlo. */
export function Necesita({children,para}){const r=useRodaje(),l=useRodajes();if(r)return children;return html`<${Empty} t="Elige un rodaje" p=${para||'Esta app trabaja con los datos de un rodaje. Elige uno o crea el primero.'}><div class="row" style="justify-content:center">${l.slice(-4).map(x=>html`<button class="btn" onClick=${()=>setRodaje(x.id)}>${x.nombre}</button>`)}<button class="btn pri" onClick=${nuevoRodaje}>Nuevo rodaje</button></div><//>`}
/* ---------- salida ---------- */
export const baja=(name,data,type='text/plain')=>{const b=data instanceof Blob?data:new Blob([data],{type:type+';charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name.replace(/[\\/:*?"<>|]+/g,'-');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
export const csv=(name,rows)=>baja(name+'.csv','\ufeffsep=;\n'+rows.map(r=>r.map(c=>{c=typeof c==='number'?String(c).replace('.',','):String(c??'');if(/^[=+@]/.test(c))c="'"+c;return /[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(';')).join('\n'),'text/csv');
export const comparte=async(text,title)=>{try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({text,title});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(text);toast('Texto copiado')}catch(e){imp(end=>html`<${Modal} title="Copia el texto" onClose=${()=>end()}><textarea rows="10" readonly>${text}</textarea><//>`)}};
export function imprime(title,body,{land,css=''}={}){const w=window.open('','_blank');if(!w){toast('Permite las ventanas emergentes para ver el PDF.');return}
 w.document.write(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap"><style>@page{size:letter ${land?'landscape':'portrait'};margin:12mm}*{box-sizing:border-box}body{font:12px/1.4 'IBM Plex Sans',Arial,sans-serif;color:#111;margin:0;padding:24px;max-width:${land?1100:820}px;margin-inline:auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font:700 30px/1 'Barlow Condensed',Arial;margin:0}h2{font:600 17px/1.1 'Barlow Condensed',Arial;margin:16px 0 6px;border-bottom:2px solid #111;padding-bottom:3px}table{border-collapse:collapse;width:100%}th{text-align:left;font-weight:600;font-size:11px;border-bottom:1px solid #111;padding:4px 6px}td{border-bottom:1px solid #ccc;padding:5px 6px;vertical-align:top}tr,figure{break-inside:avoid}.r{text-align:right}.top{display:flex;justify-content:space-between;gap:20px;align-items:flex-end;margin-bottom:12px}.m{color:#555}.cols{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}img{max-width:100%}#bar{position:sticky;top:0;background:#fff;padding:0 0 14px;display:flex;gap:8px}#bar button{font:600 14px 'IBM Plex Sans',Arial;padding:10px 16px;border:1px solid #111;background:#111;color:#fff;border-radius:4px}#bar button+button{background:#fff;color:#111}@media print{#bar{display:none}body{padding:0;max-width:none}}${css}</style><div id="bar"><button onclick="print()">Imprimir o guardar PDF</button><button onclick="close()">Cerrar</button></div>${body}</html>`);w.document.close()}
/* ---------- aparatos ---------- */
let AC;export const audio=()=>{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
export const beep=(f=1000,ms=100,v=.5)=>{const a=audio(),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=v;o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+ms/1000)};
export function useWake(on=true){useEffect(()=>{if(!on||!navigator.wakeLock)return;let l,v=1;const r=()=>document.visibilityState==='visible'&&navigator.wakeLock.request('screen').then(x=>v?l=x:x.release()).catch(()=>{});r();document.addEventListener('visibilitychange',r);return()=>{v=0;document.removeEventListener('visibilitychange',r);l?.release()}},[on])}
export function useClock(ms=1000,on=true){const[,s]=useState(0);useEffect(()=>{if(!on)return;const t=setInterval(()=>s(x=>x+1),ms);return()=>clearInterval(t)},[ms,on]);return Date.now()}
/** Barras verticales. o:[[etiqueta,valor,clase?]] */
export const Barras=({o,f=v=>v,h=130,l})=>{const m=Math.max(1e-9,...o.map(x=>x[1]));return html`<div class="bars" role="img" aria-label=${(l||'Gráfico')+': '+o.map(x=>x[0]+' '+f(x[1])).join(', ')} style=${`height:${h}px`}>${o.map(([n,v,c])=>html`<div title=${n+': '+f(v)}><small>${v?f(v):''}</small><i class=${c||''} style=${`height:${Math.max(v?3:1,Math.round(v/m*(h-46)))}px`}></i><span>${n}</span></div>`)}</div>`};
/** Reproductor de tiempo sencillo: bloques sobre una regla de horas. o:[{a,b,t,c}] en minutos */
export const Franja=({o,ini,fin,ahora})=>{const T=Math.max(60,fin-ini),x=v=>100*(v-ini)/T,hs=[];for(let i=Math.ceil(ini/60);i<=fin/60;i++)hs.push(i);return html`<div class="franja" style=${`min-width:${Math.max(280,hs.length*34)}px`}><div class="fr-h">${hs.map(q=>html`<span style=${`left:${x(q*60)}%`}>${q%24}</span>`)}</div>${o.map(b=>html`<div class="fr-f"><i class=${b.c||''} title=${b.t+', '+hhmm(b.a)+' a '+hhmm(b.b)} style=${`left:${x(b.a)}%;width:${Math.max(.8,x(b.b)-x(b.a))}%`}></i><span style=${x(b.a)>55?`right:${100-x(b.a)}%;padding-right:6px`:`left:${x(b.b)}%;padding-left:6px`}>${b.t}</span></div>`)}${ahora!=null&&ahora>ini&&ahora<fin&&html`<b class="fr-n" style=${`left:${x(ahora)}%`}></b>`}</div>`};
/* ---------- marco ---------- */
const Dib=({id,s=24})=>html`<span style="line-height:0;flex:none" dangerouslySetInnerHTML=${{__html:icon(id,s)}}></span>`,dame=id=>APPS.find(a=>a.id===id);
function Cambiar({id,onClose}){const[q,setQ]=useState(''),mia=[...new Set([...INFO[id].c,...local('recientes',[]),...local('fav',[]),...deRoles(local('roles',[]))])].filter(x=>x!==id),l=q.trim()?busca(q,norm,INFO):mia.map(dame).filter(Boolean).slice(0,14);
 return html`<${Modal} title="Ir a otra herramienta" onClose=${onClose}><input type="search" aria-label="Buscar herramienta" placeholder="Buscar en todas" value=${q} onInput=${e=>setQ(e.target.value)} onKeyDown=${e=>{if(e.key==='Enter'&&l[0]){const u=new URL(urlOf(l[0]),location.href);if(EJ&&conEj(l[0].id))u.search='?ejemplo';location.href=u.href}}}/><div class="camb">${l.map(a=>html`<a href=${urlOf(a)}><${Dib} id=${a.id}/>${a.n}</a>`)}</div>${!l.length&&html`<p class="mut" style="margin-top:12px">Nada con ese nombre.</p>`}<//>`}
const Pasos=({id})=>html`<ol class="pasos">${INFO[id].u.map(x=>html`<li>${x}</li>`)}</ol>`;
function Guia({id,onClose}){const a=dame(id),c=INFO[id].c.map(dame);return html`<${Modal} title=${'Cómo se usa '+a.n} onClose=${onClose}><p>${a.t}</p><${Pasos} id=${id}/>${c.length>0&&html`<p class="mut" style="margin:18px 0 0">Trabaja junto a</p><div class="camb" style="margin-top:8px">${c.map(x=>html`<a href=${urlOf(x)}><${Dib} id=${x.id}/>${x.n}</a>`)}</div>`}${conEj(id)&&!EJ&&html`<p style="margin-top:16px"><a class="btn sm" href="?ejemplo">Ver un proyecto de ejemplo</a></p>`}<p class="mut" style="margin-top:16px">Todo se guarda solo en tu cuenta. ${id==='cobros'?'Los cobros nunca se comparten.':'Si compartes el rodaje, tu equipo ve lo mismo.'}</p><//>`}
/** Primera visita: los pasos arriba, hasta que la persona los cierre. */
function Intro({id}){const[v,setV]=useLocal('guias',[]);return v.includes(id)?null:html`<div class="intro"><div><b>Cómo se usa ${dame(id).n}</b><${Pasos} id=${id}/></div><div class="row" style="flex:none">${conEj(id)&&html`<a class="btn sm" href="?ejemplo">Ver un ejemplo</a>`}<button class="btn sm" onClick=${()=>setV([...v,id])}>Entendido</button></div></div>`}
const Sigue=({id})=>INFO[id].c.length>0&&html`<nav class="sigue" aria-label="Apps relacionadas"><span>Sigue con</span>${INFO[id].c.map(dame).map(x=>html`<a href=${urlOf(x)}><${Dib} id=${x.id} s=${22}/>${x.n}</a>`)}</nav>`;
function Top({id,noRod}){useTick();const[m,setM]=useState('');const a=APPS.find(x=>x.id===id),l=live('rodaje').list;const st=ME.status;
 return html`<header class="k-top" style=${'--c:'+CINTA[a.d]}><a class="k-back" href=${HUB} aria-label="Volver al Hub">‹<span>Hub</span></a><button class="k-name" aria-haspopup="dialog" title="Ir a otra herramienta" onClick=${()=>setM('ir')}><span style="line-height:0" dangerouslySetInnerHTML=${{__html:icon(id,26)}}></span>${a.n}<i></i></button><button class="k-guia" onClick=${()=>setM('guia')} aria-label=${'Cómo se usa '+a.n}><span>Guía</span></button><div class="k-rod">${!noRod&&html`<select aria-label="Rodaje activo" key=${l.length+RID} onChange=${async e=>{if(e.target.value==='+'){e.target.value=RID;await nuevoRodaje();ping()}else setRodaje(e.target.value)}}><option value="" selected=${!RID}>Sin rodaje</option>${l.map(r=>html`<option value=${r.id} selected=${r.id===RID}>${r.nombre}</option>`)}<option value="+">Nuevo rodaje…</option></select>`}</div><button class=${'k-sync '+(st==='Guardando'||st==='Sin conexión'?'w':st==='Sin guardar'?'x':'')} title=${st+' · '+ME.user.email} aria-label=${st} onClick=${()=>toast(st+' · '+ME.user.email)}>${st}</button></header>${m==='ir'?html`<${Cambiar} id=${id} onClose=${()=>setM('')}/>`:m==='guia'?html`<${Guia} id=${id} onClose=${()=>setM('')}/>`:''}`}
export async function conectar(){let A,B;try{[A,B,F]=await Promise.all([import(SDK+'app.js'),import(SDK+'auth.js'),import(SDK+'firestore.js')])}catch(e){return null}
 const app=A.initializeApp(CFG);auth=B.getAuth(app);try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}return{B,auth}}
export const entrar=u=>{ME.user={uid:u.uid,email:u.email||'',name:u.displayName||u.email};live('rodaje');state()};
export const planDe=async()=>{try{const s=await F.getDoc(F.doc(db,'hub_profiles',ME.user.uid));return s.exists()&&s.data().plan==='pro'?'pro':'free'}catch(e){return'free'}};
/** Portada del Hub con el proyecto de ejemplo, sin cuenta. */
export async function ejemploHub(){EX=await import('./demo.js');Object.assign(PH,EX.FOTOS);RID=EX.RODAJE;OV.roles=null;OV.recientes=['llamado','planos','continuidad','gastos'];ME.user={uid:'ejemplo',email:'ejemplo',name:'Tú'};ME.status='Ejemplo';live('rodaje')}
let APP='';
/* enlaces entre apps del Hub: el ejemplo sigue abierto */
if(EJ)document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||a.target==='_blank'||a.closest('.ejem'))return;const u=new URL(a.href);if(u.href.startsWith(HUB)&&u.pathname!==new URL(HUB).pathname&&!/\/cotizador\//.test(u.pathname)&&!u.searchParams.has('ejemplo')){u.searchParams.set('ejemplo','');a.href=u.href.replace('ejemplo=','ejemplo')}},true);
const salirEj=()=>{const u=new URL(location.href);u.searchParams.delete('ejemplo');return u.href};
const CintaEj=()=>EJ&&html`<div class="ejem"><p><b>Esto es un ejemplo.</b> Toca y cambia lo que quieras: nada se guarda.</p><a class="btn sm" href=${salirEj()}>Usar mis datos</a></div>`;
export const conEj=id=>!!INFO[id]&&!['cotizador','visor','luces','optica','color','formatos','script','gear','luminaria','editsar','claqueta','claqueta2'].includes(id);
export async function start(id,View,{full,noRod}={}){APP=id;const a=APPS.find(x=>x.id===id);document.title=a.n+' · LOPsar';const root=document.getElementById('app')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'app'}));root.innerHTML='<div class="k-load">Abriendo '+a.n+'…</div>';
 const ic=document.createElement('link');ic.rel='icon';ic.href='data:image/svg+xml,'+encodeURIComponent(icon(id,64).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));document.head.append(ic);{const v=[id,...local('recientes',[]).filter(x=>x!==id)].slice(0,8);setLocal('recientes',v)}
 try{navigator.serviceWorker?.register(HUB+'sw.js')}catch(e){}
 if(EJ){EX=await import('./demo.js');Object.assign(PH,EX.FOTOS);RID=EX.RODAJE;OV['slate_'+RID]=EX.SLATE;OV.dit_t='bit';ME.user={uid:'ejemplo',email:'ejemplo',name:'Tú'};ME.status='Ejemplo';live('rodaje');root.innerHTML='';return render(html`<${Top} id=${id} noRod=${noRod}/><${CintaEj}/><main class=${'k-main'+(full?' full':'')}><${View}/>${!full&&html`<${Sigue} id=${id}/>`}</main>`,root)}
 const c=await conectar();if(!c){root.innerHTML='<div class="k-load">No hay conexión y esta app no se ha abierto antes en este aparato.<br><br><button class="btn" onclick="location.reload()">Reintentar</button></div>';return}const{B}=c;
 let on=false;B.onAuthStateChanged(auth,u=>{if(!u){location.replace(HUB+'?next='+encodeURIComponent(location.href));return}if(on)return;on=true;entrar(u);root.innerHTML='';
  render(html`<${Top} id=${id} noRod=${noRod}/><main class=${'k-main'+(full?' full':'')}>${!full&&html`<${Intro} id=${id}/>`}<${View}/>${!full&&html`<${Sigue} id=${id}/>`}</main>`,root)})}
/* ---------- puentes con las otras apps del Hub ---------- */
const plano=x=>{const d=document.createElement('div');d.innerHTML=x||'';return d.textContent.replace(/\s+/g,' ').trim()};
/** Guiones de Guionista → [{pid,did,nombre,blocks:[{t,x}]}] */
export async function guiones(){if(EJ)return[{pid:'ej',did:'g',nombre:'El último café · Guion'}];const q=[];for(const c of[F.query(F.collection(db,'celtx_projects'),F.where('owner','==',ME.user.uid)),F.collection(db,'users',ME.user.uid,'h_guion')])try{(await F.getDocs(c)).forEach(d=>q.push(d))}catch(e){}const o=[];q.forEach(p=>(p.data().docs||[]).filter(d=>['script','stage'].includes(d.type||d.t)).forEach(d=>o.push({pid:p.id,did:d.id,nombre:(p.data().name||p.data().title||'Guion')+' · '+(d.name||d.title||'')})));return o}
export async function guion(pid,did){if(EJ)return EX.GUION;let s=null;for(const r of[F.doc(db,'celtx_projects',pid,'docs',did),F.doc(db,'users',ME.user.uid,'h_guiondoc',pid+'_'+did)])try{s=await F.getDoc(r);if(s.exists())break}catch(e){}if(!s||!s.exists())return[];const j=JSON.parse(s.data().json),o=(j.blocks||[]).map(b=>({t:b.t,x:plano(b.h),id:b.id})).filter(b=>b.x);o.sm=j.sm||{};return o}
const RE=/^(INT\.?\s*\/\s*EXT|I\s*\/\s*E|INT|EXT)[.\s]+(.*)$/i;
/** Une las escenas del guion con las que ya había: misma escena, mismo id, día, y todo lo que otras apps le colgaron. */
export const unirEscenas=(v,n)=>{const q=[...v],lug=e=>norm([e.ie,e.lugar].join('|')).replace(/\s+/g,' ').trim(),saca=f=>{const i=q.findIndex(f);return i<0?null:q.splice(i,1)[0]},r=n.map(()=>null);
 n.forEach((e,i)=>{r[i]=saca(x=>lug(x)===lug(e)&&norm(x.momento)===norm(e.momento)&&x.num===e.num)});n.forEach((e,i)=>{r[i]=r[i]||saca(x=>lug(x)===lug(e)&&norm(x.momento)===norm(e.momento))});n.forEach((e,i)=>{r[i]=r[i]||saca(x=>lug(x)===lug(e))});n.forEach((e,i)=>{r[i]=r[i]||saca(x=>x.num===e.num&&!!x.desc&&x.desc===e.desc)});
 return{escenas:n.map((e,i)=>r[i]?{...r[i],num:e.num,ie:e.ie,lugar:e.lugar,momento:e.momento,pers:e.pers,pags:e.pags,desc:r[i].desc||e.desc}:e),nuevas:r.filter(x=>!x).length,siguen:r.filter(Boolean).length,quitadas:q}};
export const escenasDe=bl=>{const o=[];let c=null;for(const b of bl){if(b.t==='scene'){const m=RE.exec(b.x)||[0,'',b.x],q=m[2].split(/\s+[-–—]\s+/),mo=q.length>1?q.pop():'';c={id:uid(),num:String(o.length+1),ie:(m[1]||'').toUpperCase().replace(/\s|\./g,'').replace('I/E','INT/EXT'),lugar:q.join(' - '),momento:mo,desc:'',pers:'',_p:new Set(),_n:0,_a:'',_id:b.id};o.push(c)}else if(c){c._n+=b.x.length;if(b.t==='char')c._p.add(b.x.replace(/\s*\(.*?\)/g,'').trim().toUpperCase());if(b.t==='action'){if(!c.desc)c.desc=b.x.slice(0,140);c._a+=' '+b.x}}}
 /* también quien está sin hablar: el que sale nombrado en la acción y el que se agregó a mano en Guionista */
 const N=[...new Set(o.flatMap(c=>[...c._p]))].filter(n=>n.length>2),sm=bl.sm||{};for(const c of o){const m=sm[c._id]||{};for(const n of N)if(!c._p.has(n)&&!(m.aus||[]).includes(n)&&new RegExp('(?<![\\p{L}\\p{N}])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','iu').test(c._a)&&(c._a.match(new RegExp('(?<![\\p{L}\\p{N}])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','giu'))||[]).some(x=>x[0]!==x[0].toLowerCase()))c._p.add(n);for(const n of m.pres||[])c._p.add(n)}return o.map(({_p,_n,_a,_id,...x})=>({...x,pers:[..._p].join(', '),pags:Math.max(1,Math.round(_n/3000*8))}))};
/** Lee una colección propia que no es del kit (datos de versiones anteriores) */
export async function coleccion(c){const q=await F.getDocs(F.collection(db,'users',ME.user.uid,c)),o=[];q.forEach(d=>o.push({...d.data(),id:d.id}));return o}
/** Todo lo de Gear: {inventory,projects,kits} */
export async function gearTodo(){if(EJ)return{inventory:await gear(),projects:[],kits:[]};const s=await F.getDoc(F.doc(db,'users',ME.user.uid));const d=s.exists()?s.data():{};return{inventory:d.inventory||[],projects:d.projects||[],kits:d.kits||[]}}
export async function gear(){if(EJ)return[{categoria:'Iluminación',nombre:'Aputure LS 300d II',cantidad:1},{categoria:'Iluminación',nombre:'Nanlite Forza 60',cantidad:2}];const s=await F.getDoc(F.doc(db,'users',ME.user.uid));return s.exists()?(s.data().inventory||[]):[]}
export const octavos=n=>{n=num(n);const e=n/8|0,r=n%8;return(e?e+(r?' ':''):'')+(r?r+'/8':'')||'0'};
export const ROLES=['Dirección','Producción','Asistencia de dirección','Dirección de fotografía','Cámara','Foquista','Segundo de cámara','DIT','Gaffer','Eléctrico','Grip','Sonido','Microfonista','Script','Arte','Utilería','Vestuario','Maquillaje y peinado','Edición','Foto fija','Transporte','Catering','Asistente de producción'];
export const Seg=({v,on,o,l})=>html`<div class="seg" role="group" aria-label=${l}>${o.map(([k,n])=>html`<button type="button" class=${v===k?'on':''} aria-pressed=${v===k} onClick=${()=>on(k)}>${n}</button>`)}</div>`;
export const escena=(r,id)=>(r?.escenas||[]).find(e=>e.id===id);
export const escTxt=e=>e?e.num+'. '+[e.ie,e.lugar,e.momento].filter(Boolean).join(' '):'Sin escena';
export const opEsc=r=>[['','Sin escena'],...(r?.escenas||[]).map(e=>[e.id,escTxt(e)])];
/** Claqueta compartida entre Pizarra y Continuidad (en este aparato) */
export const slate=()=>({esc:'',plano:'1',toma:1,rollo:'A001',cam:'A',mos:false,...local('slate_'+rodajeId(),{})});
export const setSlate=p=>{setLocal('slate_'+rodajeId(),{...slate(),...p});ping()};
