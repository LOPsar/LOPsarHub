/* Bluetooth Mesh (perfil 1.0.1) sobre GATT, lo justo para hablar con luces Sidus (Aputure y amaran).
   Referencias: especificación Bluetooth Mesh; wesbos/amaran-BLE-control (MIT) y nonlineartom/ESP-LIGHTING-DESK para el mensaje 0x26 de Telink. */
export const hx=s=>new Uint8Array((String(s).match(/[0-9a-f]{2}/gi)||[]).map(x=>parseInt(x,16)));
export const xh=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
const cat=(...a)=>{const r=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let o=0;for(const x of a){r.set(x,o);o+=x.length}return r},u8=(...a)=>new Uint8Array(a),tx=s=>new TextEncoder().encode(s),be=(n,l)=>{const r=new Uint8Array(l);for(let i=l-1;i>=0;i--){r[i]=n%256;n=Math.floor(n/256)}return r},rd=n=>crypto.getRandomValues(new Uint8Array(n)),eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
/* AES-128, un bloque, síncrono: el navegador no ofrece ECB ni CCM */
const SB=new Uint8Array(256);{let p=1,q=1;do{p=p^(p<<1)^(p&128?0x11b:0);p&=255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;const r=(x,s)=>((x<<s)|(x>>(8-s)))&255;SB[p]=q^r(q,1)^r(q,2)^r(q,3)^r(q,4)^0x63}while(p!==1);SB[0]=0x63}
const x2=a=>((a<<1)^(a&128?0x1b:0))&255,KC=new Map();
function claves(k){const id=xh(k);let w=KC.get(id);if(w)return w;w=new Uint8Array(176);w.set(k);let rc=1;for(let i=16;i<176;i+=4){let t=[w[i-4],w[i-3],w[i-2],w[i-1]];if(i%16===0){t=[SB[t[1]]^rc,SB[t[2]],SB[t[3]],SB[t[0]]];rc=x2(rc)}for(let j=0;j<4;j++)w[i+j]=w[i-16+j]^t[j]}if(KC.size>40)KC.clear();KC.set(id,w);return w}
export function aes(k,b){const w=claves(k),s=new Uint8Array(16);for(let i=0;i<16;i++)s[i]=b[i]^w[i];for(let r=1;r<=10;r++){const t=new Uint8Array(16);for(let c=0;c<4;c++)for(let f=0;f<4;f++)t[c*4+f]=SB[s[((c+f)%4)*4+f]];for(let c=0;c<4;c++){const[a,b,d,e]=t.subarray(c*4,c*4+4),x=a^b^d^e;if(r<10){s[c*4]=a^x^x2(a^b);s[c*4+1]=b^x^x2(b^d);s[c*4+2]=d^x^x2(d^e);s[c*4+3]=e^x^x2(e^a)}else s.set([a,b,d,e],c*4)}for(let i=0;i<16;i++)s[i]^=w[r*16+i]}return s}
export function cmac(k,m){const db=b=>{const r=new Uint8Array(16);for(let i=0;i<16;i++)r[i]=((b[i]<<1)|(i<15?b[i+1]>>7:0))&255;if(b[0]&128)r[15]^=0x87;return r},k1=db(aes(k,new Uint8Array(16))),n=Math.max(1,Math.ceil(m.length/16)),ent=m.length>0&&m.length%16===0,u=new Uint8Array(16),ul=m.subarray((n-1)*16);u.set(ul);if(!ent)u[ul.length]=0x80;const kk=ent?k1:db(k1);let x=new Uint8Array(16);for(let i=0;i<n;i++){const b=i===n-1?u.map((v,j)=>v^kk[j]):m.subarray(i*16,i*16+16);x=aes(k,x.map((v,j)=>v^b[j]))}return x}
function ccmTag(k,n,p,mic,aad){const bl=[u8((aad.length?64:0)|((mic-2)/2<<3)|1,...n,p.length>>8,p.length&255)];if(aad.length){const a=cat(be(aad.length,2),aad);for(let i=0;i<a.length;i+=16){const b=new Uint8Array(16);b.set(a.subarray(i,i+16));bl.push(b)}}for(let i=0;i<p.length;i+=16){const b=new Uint8Array(16);b.set(p.subarray(i,i+16));bl.push(b)}let x=new Uint8Array(16);for(const b of bl)x=aes(k,x.map((v,j)=>v^b[j]));return x.subarray(0,mic)}
const ctr=(k,n,d,i0)=>{const r=new Uint8Array(d.length);for(let i=0;i<d.length;i+=16){const s=aes(k,u8(1,...n,0,i0+i/16));for(let j=0;j<16&&i+j<d.length;j++)r[i+j]=d[i+j]^s[j]}return r},NA=new Uint8Array(0);
export const ccm=(k,n,p,mic,aad=NA)=>cat(ctr(k,n,p,1),ctr(k,n,ccmTag(k,n,p,mic,aad),0));
export function abreCcm(k,n,c,mic,aad=NA){if(c.length<mic)return null;const p=ctr(k,n,c.subarray(0,c.length-mic),1),t=ctr(k,n,c.subarray(c.length-mic),0);return eq(t,ccmTag(k,n,p,mic,aad))?p:null}
/* derivación de claves */
export const s1=m=>cmac(new Uint8Array(16),m),k1=(n,s,p)=>cmac(cmac(s,n),p);
export function k2(n,p=u8(0)){const t=cmac(s1(tx('smk2')),n),t1=cmac(t,cat(p,u8(1))),t2=cmac(t,cat(t1,p,u8(2))),t3=cmac(t,cat(t2,p,u8(3)));return{nid:t1[15]&127,enc:t2,priv:t3}}
export const k3=n=>cmac(cmac(s1(tx('smk3')),n),cat(tx('id64'),u8(1))).subarray(8),k4=n=>cmac(cmac(s1(tx('smk4')),n),cat(tx('id6'),u8(1)))[15]&63;
const non=(t,b1,seq,src,dst,iv)=>cat(u8(t,b1),be(seq,3),be(src,2),be(dst,2),be(iv,4));
/* red: cifra y ofusca; descifra */
export class Red{constructor({net,app,src=1,iv=0,seq=1}){Object.assign(this,k2(net),{net,app,src,iv,seq,aid:k4(app),id:k3(net),dev:{},seg:new Map(),visto:new Map()})}
 sig(){const s=this.seq++;this.alSubir&&this.alSubir(this.seq);return s}
 pecb(r){return aes(this.priv,cat(new Uint8Array(5),be(this.iv,4),r))}
 pdu(ctl,ttl,seq,src,dst,tp,proxy){const n=proxy?cat(u8(3,0),be(seq,3),be(src,2),u8(0,0),be(this.iv,4)):non(0,ctl<<7|ttl,seq,src,0,this.iv),c=ccm(this.enc,n,cat(be(dst,2),tp),ctl?8:4),h=cat(u8(ctl<<7|ttl),be(seq,3),be(src,2)),q=this.pecb(c.subarray(0,7));return cat(u8((this.iv&1)<<7|this.nid),h.map((v,i)=>v^q[i]),c)}
 lee(d,proxy){if(d.length<14||(d[0]&127)!==this.nid)return null;const iv0=this.iv;if((d[0]>>7)!==(this.iv&1))this.iv=Math.max(0,iv0-1);const q=this.pecb(d.subarray(7,14)),h=d.slice(1,7).map((v,i)=>v^q[i]),ctl=h[0]>>7,ttl=h[0]&127,seq=h[1]<<16|h[2]<<8|h[3],src=h[4]<<8|h[5],n=proxy?cat(u8(3,0),h.subarray(1,4),h.subarray(4,6),u8(0,0),be(this.iv,4)):non(0,h[0],seq,src,0,this.iv),p=abreCcm(this.enc,n,d.subarray(7),ctl?8:4),iv=this.iv;this.iv=iv0;return p&&{ctl,ttl,seq,src,dst:p[0]<<8|p[1],tp:p.subarray(2),iv}}
 /* mensaje de acceso: devuelve los PDU de red que hay que mandar */
 acceso(dst,ac,dev){const key=dev||this.app,ak=dev?0:0x40|this.aid;if(ac.length<=11){const s=this.sig(),up=ccm(key,non(dev?2:1,0,s,this.src,dst,this.iv),ac,4);return[this.pdu(0,7,s,this.src,dst,cat(u8(ak),up))]}
  const s0=this.sig(),up=ccm(key,non(dev?2:1,0,s0,this.src,dst,this.iv),ac,4),nS=Math.ceil(up.length/12)-1,z=s0&0x1fff,o=[];for(let i=0;i<=nS;i++){const s=i?this.sig():s0;o.push(this.pdu(0,7,s,this.src,dst,cat(u8(0x80|ak,z>>6,(z&63)<<2|i>>3,(i&7)<<5|nS),up.subarray(i*12,i*12+12))))}return o}
 /* recibe un PDU de red; devuelve {src, ac} cuando hay mensaje completo, y deja en .ack lo que haya que confirmar */
 recibe(d){const m=this.lee(d);if(!m||m.src===this.src)return null;if((this.visto.get(m.src)||-1)>=m.seq)return null;this.visto.set(m.src,m.seq);if(m.ctl)return null;const t=m.tp,akf=t[0]>>6&1,abre=(up,seq,mic)=>{const ks=akf?[this.app]:[this.dev[m.src]].filter(Boolean);for(const k of ks){const p=abreCcm(k,non(akf?1:2,mic===8?128:0,seq,m.src,m.dst,m.iv),up,mic);if(p)return{src:m.src,ac:p}}return null};
  if(!(t[0]>>7))return abre(t.subarray(1),m.seq,4);
  const z=(t[1]&127)<<6|t[2]>>2,sO=(t[2]&3)<<3|t[3]>>5,sN=t[3]&31,szm=t[1]>>7,id=m.src+':'+z;let g=this.seg.get(id);if(!g){g={p:[],n:sN};this.seg.set(id,g);if(this.seg.size>8)this.seg.delete(this.seg.keys().next().value)}g.p[sO]=t.slice(4);let bits=0;g.p.forEach((_,i)=>bits|=1<<i);const s=this.sig(),ack=this.pdu(1,7,s,this.src,m.src,cat(u8(0,z>>6,(z&63)<<2),be(bits>>>0,4)));
  if(g.hecho||g.p.filter(Boolean).length<=sN)return{ack};g.hecho=1;const s0=(m.seq&~0x1fff)|z,r=abre(cat(...g.p),s0>m.seq?s0-0x2000:s0,szm?8:4);return{...(r||{}),ack}}
 filtro(dirs){const s=()=>this.sig();return[this.pdu(1,0,s(),this.src,0,u8(0,0),true),this.pdu(1,0,s(),this.src,0,cat(u8(1),...dirs.map(a=>be(a,2))),true)]}
}
/* troceado del proxy: 2 bits de tipo de trozo + 6 de tipo de mensaje */
export const trocea=(tipo,d,max)=>{if(d.length+1<=max)return[cat(u8(tipo),d)];const o=[];for(let i=0;i<d.length;i+=max-1){const f=i===0?1:i+max-1>=d.length?3:2;o.push(cat(u8(f<<6|tipo),d.subarray(i,i+max-1)))}return o};
export class Junta{constructor(f){this.f=f;this.b=null}mete(d){const s=d[0]>>6,t=d[0]&63,p=d.slice(1);if(s===0)this.f(t,p);else if(s===1)this.b=[p];else if(this.b){this.b.push(p);if(s===3){const j=cat(...this.b);this.b=null;this.f(t,j)}}}}
/* enlazar una luz nueva (sin código), PB-GATT */
export async function enlaza({manda,espera,net,iv,dir}){const inp=[u8(0)];manda(u8(0,0));const cap=await espera(1);if(!(cap[2]&1))throw Error('La luz no acepta este tipo de enlace.');inp.push(cap,u8(0,0,0,0,0));manda(cat(u8(2),inp[2]));
 const kp=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']),pub=new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)).slice(1);inp.push(pub);const pe=espera(3);manda(cat(u8(3),pub));const pd=await pe;inp.push(pd);const ot=await crypto.subtle.importKey('raw',cat(u8(4),pd),{name:'ECDH',namedCurve:'P-256'},false,[]),sec=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:ot},kp.privateKey,256));
 const cs=s1(cat(...inp)),ck=k1(sec,cs,tx('prck')),ra=rd(16),z=new Uint8Array(16),pc=espera(5);manda(cat(u8(5),cmac(ck,cat(ra,z))));const cd=await pc,pr=espera(6);manda(cat(u8(6),ra));const rb=await pr;if(!eq(cmac(ck,cat(rb,z)),cd))throw Error('La luz no pasó la verificación.');
 const ps=s1(cat(cs,ra,rb)),sk=k1(sec,ps,tx('prsk')),sn=k1(sec,ps,tx('prsn')).subarray(3),dev=k1(sec,ps,tx('prdk')),pf=espera(8);manda(cat(u8(7),ccm(sk,sn,cat(net,u8(0,0,0),be(iv,4),be(dir,2)),8)));await pf;return{dev,elem:cap[0]}}
/* configuración después de enlazar */
export const cfg={compGet:()=>u8(0x80,0x08,0),appAdd:k=>cat(u8(0,0,0,0),k),bind:(el,id,ven)=>ven?u8(0x80,0x3d,el&255,el>>8,0,0,id[0],id[1],id[2],id[3]):u8(0x80,0x3d,el&255,el>>8,0,0,id[0],id[1]),reset:()=>u8(0x80,0x49),
 comp(ac){if(ac[0]!==2||ac[1]!==0)return null;const o=[];let p=12,e=0;while(p+4<=ac.length){const ns=ac[p+2],nv=ac[p+3];p+=4;for(let i=0;i<ns;i++,p+=2){const m=ac[p]|ac[p+1]<<8;if(m>1)o.push([e,ac.slice(p,p+2),false])}for(let i=0;i<nv;i++,p+=4)o.push([e,ac.slice(p,p+4),true]);e++}return{pid:ac[4]|ac[5]<<8,mod:o}}};
/* mensaje de luz de Telink/Sidus: 10 bytes, empaquetado a nivel de bits */
const sella=p=>{let s=0;for(let i=1;i<10;i++)s+=p[i];p[0]=s&255;return p},pon=(p,bit,n,v)=>{for(let i=0;i<n;i++)if(Math.floor(v/2**i)%2)p[(bit+i)>>3]|=1<<((bit+i)&7)};
const en=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
export const sidus={on:o=>{const p=new Uint8Array(10);p[8]=o?1:0;p[9]=0x8c;return sella(p)},
 cct(b,k,gm=0){const p=new Uint8Array(10);let t=en(Math.trunc((k+5)/10),80,2000);if(t>1000){pon(p,42,1,1);t=(t+0x18)&1023}pon(p,52,10,t);pon(p,45,7,en(gm,-10,10)+10);pon(p,62,10,en(b*10,0,1000));p[9]=0x82;return sella(p)},
 hsi(b,h,s){const p=new Uint8Array(10);pon(p,46,7,en(s,0,100));pon(p,53,9,en(h,0,360));pon(p,62,10,en(b*10,0,1000));p[9]=0x81;return sella(p)}};
export const sidusMsg=p=>cat(u8(0x26),p);
