/* Puente para las apps que viven en su propio repositorio (Gear, Guionista, EdiTsar, Luminaria, Visor, Cotizador).
   const P=await import('https://lopsar.github.io/LOPsarHub/kit/puente.js'); await P.rodajes() → [{id,nombre,...}] */
import {conectar,entrar,store,isReady,rodajeId,setRodaje,guardarFoto,ME} from './kit.js';
let R;const listo=()=>R=R||(async()=>{const c=await conectar();if(!c)throw Error('sin conexión');const u=await new Promise(ok=>{let f;f=c.B.onAuthStateChanged(c.auth,x=>{ok(x);setTimeout(()=>f&&f(),0)})});if(!u)throw Error('sin sesión');entrar(u);store.list('rodaje');for(let i=0;i<60&&!isReady('rodaje');i++)await new Promise(r=>setTimeout(r,100))})().catch(e=>{R=null;throw e});
export const rodajes=async()=>{await listo();return store.list('rodaje')};
export const activo=async()=>{await listo();return store.list('rodaje').find(r=>r.id===rodajeId())||null};
export const activar=id=>setRodaje(id);
/** Crea un rodaje (o devuelve el que ya se llama igual) y lo deja activo */
export const crear=async(nombre,extra={})=>{await listo();const n=nombre.trim(),y=store.list('rodaje').find(r=>r.nombre.trim().toLowerCase()===n.toLowerCase());const r=y||store.put('rodaje',{nombre:n,crew:[],dias:[],escenas:[],moneda:'CRC',rodaje:'',...extra},true);setRodaje(r.id);return r};
export const guardar=async(app,doc)=>{await listo();return store.put(app,doc,true)};
export const listar=async app=>{await listo();store.list(app);for(let i=0;i<60&&!isReady(app);i++)await new Promise(r=>setTimeout(r,100));return store.list(app)};
export const foto=async(src,rodaje)=>{await listo();return guardarFoto(src,rodaje)};
export const fechas=r=>(r.dias||[]).map(d=>d.fecha).filter(Boolean).sort().map(f=>new Date(f+'T12:00').toLocaleDateString('es-CR',{day:'numeric',month:'short'})).join(', ');
/** Inventario de Gear */
export const gear=async()=>{await listo();return (await import('./kit.js')).gear()};
/** Borra un documento propio */
export const quitar=async(app,id)=>{await listar(app);const d=store.get(app,id);if(d)store.del(app,d)};
