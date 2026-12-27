/* Un rostro 3D convertido en relieve y color, para calcular la luz punto por punto sin cargar un motor 3D. */
const G={};
export async function rostro(id,N=400){const k=id+N;if(G[k])return G[k];const lee=async f=>{const i=new Image();i.src=new URL('../demo/'+id+f+'.webp',import.meta.url).href;await i.decode();const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,400,400).data};
 const[a,b]=await Promise.all([lee('_z'),lee('_c')]),Z=new Float32Array(N*N).fill(NaN),n=new Float32Array(N*N*3),A=new Float32Array(N*N*3),px=2/N,e=400/N;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,o=((j*e|0)*400+(i*e|0))*4,q=a[o]*256+a[o+1];if(q)Z[k]=(q-1)/65534*2.6;for(let c=0;c<3;c++)A[k*3+c]=Math.pow(b[o+c]/255,2.2)}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,z=Z[k];if(z!==z)continue;const q=(a,b)=>{const X=i+a,Y=j+b,w=X<0||Y<0||X>=N||Y>=N?NaN:Z[Y*N+X];return w===w&&Math.abs(w-z)<.12?w:z},gx=(q(2,0)-q(-2,0))/(4*px),gy=(q(0,-2)-q(0,2))/(4*px),l=Math.hypot(gx,gy,1);n[k*3]=-gx/l;n[k*3+1]=-gy/l;n[k*3+2]=1/l}
 return G[k]={N,Z,n,A}}
const R=Math.PI/180;export const dir=(a,h)=>[Math.sin(a*R)*Math.cos(h*R),Math.sin(h*R),Math.cos(a*R)*Math.cos(h*R)];
/** Cuánta luz recibe cada punto desde una dirección, con la sombra que proyectan nariz, cejas y pelo. s: suavidad 0 a 1 */
export function recibe({N,Z,n},L,s=.5){const o=new Float32Array(N*N),px=2/N,w=.02+s*.34,env=.01+s*.26,F=N/400,H=[L[0],L[1],L[2]+1],hl=Math.hypot(...H);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,z=Z[k];if(z!==z)continue;const nl=n[k*3]*L[0]+n[k*3+1]*L[1]+n[k*3+2]*L[2];if(nl<=-env)continue;let t=1;if(L[2]>-.2)for(let q=1;q<54;q++){const a=q*(1.1+q*.055)*F,u=Math.round(i+L[0]*a),y=Math.round(j-L[1]*a);if(u<0||y<0||u>=N||y>=N)break;const S=Z[y*N+u];if(S!==S)continue;const dz=S-(z+L[2]*a*px);if(dz>.008&&dz<.7){const m=1-(dz-.008)/(.006+w*a*px+.004);if(m<t)t=m;if(t<=0){t=0;break}}}o[k]=(nl+env)/(1+env)*t}return o}
export const cierra=y=>255*Math.pow(y<=.6?y:.6+.4*(1-Math.exp(-(y-.6)/.4)),1/2.2);
