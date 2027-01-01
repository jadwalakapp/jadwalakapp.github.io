/* Runs the two small reading models. Everything happens on this device: the only thing fetched is the models themselves. */
import * as ort from './ort.js';
const S={};let D,A,N,had=true;
const KEEP='jadwalak-scan-1';
async function get(f,size,on){const u=new URL(f,import.meta.url).href;let c=null;try{c=await caches.open(KEEP);const h=await c.match(u);if(h){const b=await h.arrayBuffer();on(b.byteLength);return b}}catch(e){c=null}
 had=false;const r=await fetch(u);if(!r.ok)throw new Error('net '+r.status);if(!r.body||!r.body.getReader){const b=await r.arrayBuffer();on(b.byteLength);return b}
 const q=r.body.getReader(),p=[];let n=0;for(;;){const{done,value}=await q.read();if(done)break;p.push(value);n+=value.length;on(value.length)}
 const o=new Uint8Array(n);let k=0;for(const x of p){o.set(x,k);k+=x.length}
 if(c)try{await c.put(u,new Response(o.slice(0)))}catch(e){}
 return o.buffer}
async function unzip(b){const h=new Uint8Array(b,0,2);if(h[0]!==31||h[1]!==139)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
async function load(m){const F=[['ort.wasm.gz',3799585],[m.det,m.ds],[m.rec,m.rs],[m.dict,2e4]],T=F.reduce((a,f)=>a+f[1],0);let n=0,last=0;const on=k=>{n+=k;const p=Math.min(1,n/T);if(p-last>.01||p===1){last=p;postMessage({p,had})}};
 const[w,d,r,t]=await Promise.all(F.map(f=>get(f[0],f[1],on)));
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=await unzip(w);ort.env.logLevel='error';
 const o={executionProviders:['wasm'],graphOptimizationLevel:'all'};S.det=await ort.InferenceSession.create(d,o);S.rec=await ort.InferenceSession.create(r,o);
 D=new TextDecoder().decode(t).replace(/\r/g,'').split('\n');D[D.length-1]=' ';/* first line: no letter, last line: space */
 A=[];N=[];D.forEach((c,i)=>{if(!i||c===' '||/^[!-~]$/.test(c)||c==='²')A.push(i);if(!i||/^[0-9.\-+%()~/]$/.test(c))N.push(i)})}
/* reads one line; `a` is the set of letters that may appear */
function dec(d,off,T,C,a){let s='',p=0,n=0,last=0;for(let t=0;t<T;t++){const o=off+t*C;let b=0,v=-1;for(const i of a)if(d[o+i]>v){v=d[o+i];b=i}if(b&&b!==last){s+=D[b];p+=v;n++}last=b}return[s,n?p/n:0]}
onmessage=async e=>{const{id,c,d,s,m}=e.data;try{
 if(c==='load'){await load(m);return postMessage({id})}
 const k=S[c],o=(await k.run({[k.inputNames[0]]:new ort.Tensor('float32',d,s)}))[k.outputNames[0]];
 if(c==='det')return postMessage({id,d:o.data,s:o.dims},[o.data.buffer]);
 const[B,T,C]=o.dims,r=[];for(let b=0;b<B;b++){const g=dec(o.data,b*T*C,T,C,A);r.push([...g,.../\d/.test(g[0])||g[0].length<7?dec(o.data,b*T*C,T,C,N):['',0]])}
 postMessage({id,r})
}catch(x){postMessage({id,err:String(x&&x.message||x)})}};
