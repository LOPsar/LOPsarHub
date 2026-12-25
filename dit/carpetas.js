/* Estructura de carpetas del proyecto: se crea directo en el disco (Chrome y Edge) o se descarga como script. */
import {html,useState,useLocal,useRodaje,C,today,toast,baja,num} from '../kit/kit.js';
const P={'Video o cortometraje':`01_Proyecto
  Premiere
  After Effects
02_Material
  Dia 1
    Cam A
    Cam B
    Sonido
  Dia 2
    Cam A
    Cam B
    Sonido
03_Audio
  Musica
  Efectos
  Voz
04_Graficos
05_Documentos
  Guion
  Cesiones
06_Exportes
  Revision
  Final`,'Evento o fotografía':`01_Proyecto
02_Fotos
  RAW
  Seleccion
  Editadas
03_Video
  Cam A
  Cam B
  Sonido
04_Exportes
  Redes
  Cliente`,'Redes':`01_Proyecto
02_Clips
03_Musica y efectos
04_Portadas
05_Exportes`};
const lim=x=>x.replace(/[<>:"/\\|?*\x00-\x1f]/g,'').replace(/[. ]+$/,'').trim();
export const arbol=t=>{const o=[],p=[];for(const l of t.split('\n')){const n=lim(l);if(!n)continue;const s=/^\s*/.exec(l.replace(/\t/g,'  '))[0].length;while(p.length&&p[p.length-1][0]>=s)p.pop();const r=[...p.map(x=>x[1]),n];p.push([s,n]);o.push(r)}return o};
export function Carpetas(){const r=useRodaje(),[t,setT]=useLocal('carp',P['Video o cortometraje']),[n,setN]=useState(''),nom=lim(n||(((r?.dias||[])[0]?.fecha||today()).replace(/-/g,'')+' '+(r?.nombre||'Proyecto'))),a=arbol(t),dd=(r?.dias||[]).length,puede='showDirectoryPicker' in window;
 const crear=async()=>{let d;try{d=await showDirectoryPicker({mode:'readwrite',id:'proyectos'})}catch(e){return}try{const b=await d.getDirectoryHandle(nom,{create:true});for(const x of a){let h=b;for(const k of x)h=await h.getDirectoryHandle(k,{create:true})}toast('«'+nom+'» creada en '+d.name)}catch(e){toast('No se pudo escribir en esa carpeta.')}};
 const bat=()=>baja('Crear carpetas.bat','@echo off\r\nchcp 65001 >nul\r\ncd /d "%~dp0"\r\n'+a.map(x=>'mkdir "'+[nom,...x].join('\\').replace(/%/g,'%%')+'" 2>nul').join('\r\n')+'\r\n'),sh=()=>baja('crear_carpetas.command','#!/bin/bash\ncd "$(dirname "$0")"\n'+a.map(x=>"mkdir -p '"+[nom,...x].join('/').replace(/'/g,"'\\''")+"'").join('\n')+'\n');
 const deDias=()=>setT(t.replace(/(^|\n)( *)Dia \d+(?:\n\2 +[^\n]*)*/g,'').replace(/(^|\n)02_Material(?=\n|$)/,m=>m+Array.from({length:dd},(_,i)=>`\n  Dia ${i+1}\n    Cam A\n    Cam B\n    Sonido`).join('')).replace(/^\n+/,''));
 return html`<div class="split h"><div class="stack"><div class="row">${Object.keys(P).map(k=>html`<button class="btn sm" onClick=${()=>setT(P[k])}>${k}</button>`)}</div><${C} l="Nombre de la carpeta principal" v=${n} ph=${nom} on=${setN}/><label class="f"><span>Carpetas. Dos espacios al inicio meten una dentro de la anterior.</span><textarea class="mono" style="min-height:380px;font-size:14px" spellcheck="false" value=${t} onInput=${e=>setT(e.target.value)}></textarea></label>${dd>0&&/02_Material/.test(t)&&html`<div><button class="btn sm" onClick=${deDias}>Ajustar a los ${dd} días del rodaje</button></div>`}</div>
 <div class="stack"><div class="panel"><h2 style="overflow-wrap:anywhere">${nom}</h2>${a.map(x=>html`<div style=${`padding:4px 0 4px ${x.length*20-14}px;border-top:1px solid var(--line);font-size:14.5px`}>${x[x.length-1]}</div>`)}</div><div class="row">${puede&&html`<button class="btn pri" onClick=${crear}>Crear en mi disco</button>`}<button class="btn" onClick=${bat}>Script para Windows</button><button class="btn" onClick=${sh}>Script para Mac</button></div><p class="mut">${puede?'Eliges dónde y las carpetas aparecen ahí. Si alguna ya existe, no se toca. ':'En Chrome o Edge de computadora se crean directo en el disco. '}El script se pone en el lugar donde quieres el proyecto y se abre con doble clic.</p></div></div>`}
