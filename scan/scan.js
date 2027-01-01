/* Reads a photo of an InBody sheet on the person's own device. Nothing is sent anywhere.
   scan.js   finds the lines of text on the photo (JScan.read) and turns them into numbers (JSheet.parse)
   worker.js runs the two reading models in the background
   ort.js, ort.wasm.gz   ONNX Runtime Web 1.31.1 (MIT)
   det.onnx, rec.onnx, letters.txt   PaddleOCR PP-OCRv6 tiny models (Apache-2.0). See LICENSES.txt */
(()=>{
const BASE=document.currentScript.src.replace(/[^/]*$/,'');
let w=null,up=null,n=0,onp=null;const wait=new Map();
const ask=(c,x={},tr=[])=>new Promise((ok,no)=>{if(!w)return no(new Error('stopped'));const id=++n;wait.set(id,[ok,no]);w.postMessage({id,c,...x},tr)});
const OWN={det:'det.onnx',ds:1780590,rec:'rec.onnx',rs:4462639,dict:'letters.txt'};
function load(m,p){onp=p;if(up)return up;const me=w=new Worker(BASE+'worker.js',{type:'module'});w.onerror=e=>{const x=new Error('worker '+(e&&e.message||''));wait.forEach(q=>q[1](x));wait.clear()};
 w.onmessage=({data:d})=>{if(d.p!=null&&!d.id){onp&&onp(d.p,d.had);return}const q=wait.get(d.id);if(!q)return;wait.delete(d.id);d.err?q[1](new Error(d.err)):q[0](d)};
 return up=ask('load',{m:m||OWN}).catch(e=>{me.terminate();if(w===me)w=up=null;throw e})}
const cv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
/* smallest turned box around a blob, from its outline */
function hull(p){p.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const X=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=[];for(const r of[p,p.slice().reverse()]){const k=h.length;for(const q of r){while(h.length>=k+2&&X(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop()}return h}
const span=(h,a)=>{const c=Math.cos(a),s=Math.sin(a);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of h){const u=x*c+y*s,v=y*c-x*s;if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v}const u=(x0+x1)/2,v=(y0+y1)/2;return{x:u*c-v*s,y:u*s+v*c,w:x1-x0,h:y1-y0,a}};
function tight(h){let b=null;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length];let a=Math.atan2(q[1]-p[1],q[0]-p[0]);const r=span(h,a);if(!b||r.w*r.h<b.w*b.h)b=r}if(!b)return null;if(b.w<b.h){const t=b.w;b.w=b.h;b.h=t;b.a+=Math.PI/2}while(b.a>Math.PI/2)b.a-=Math.PI;while(b.a<=-Math.PI/2)b.a+=Math.PI;return b}
function blobs(m,W,H,thr){const seen=new Uint8Array(W*H),st=new Int32Array(W*H),out=[];
 for(let i=0;i<W*H;i++){if(seen[i]||m[i]<thr)continue;let k=0,cnt=0,sum=0;st[k++]=i;seen[i]=1;const L=new Map();
  while(k){const p=st[--k],y=p/W|0,x=p-y*W;cnt++;sum+=m[p];const r=L.get(y);if(!r)L.set(y,[x,x]);else{if(x<r[0])r[0]=x;if(x>r[1])r[1]=x}
   for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(!seen[q]&&m[q]>=thr){seen[q]=1;st[k++]=q}}}
  if(cnt<8)continue;const P=[];L.forEach((r,y)=>{P.push([r[0],y],[r[1]+1,y],[r[0],y+1],[r[1]+1,y+1])});out.push({h:hull(P),s:sum/cnt,c:cnt})}
 return out}
/* the page leans a little differently in each corner: angle = a + b·x + c·y, from the long lines */
function lean(b){let q=b.filter(r=>r.w>r.h*3.5).map(r=>[r.x,r.y,r.a,r.w]);if(q.length<3){const z=b.slice().sort((x,y)=>y.w-x.w)[0];const f=()=>z?z.a:0;f.k=[z?z.a:0,0,0,1,1];return f}
 const s=q.map(r=>r[2]).sort((x,y)=>x-y),md=s[s.length>>1];q=q.filter(r=>Math.abs(r[2]-md)<.26);let k=[md,0,0];const W=Math.max(...q.map(r=>r[0]))||1,H=Math.max(...q.map(r=>r[1]))||1;
 if(q.length>7)for(let it=0;it<5;it++){const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const[x,y,a,w]of q){const v=[1,x/W,y/H],e=Math.abs(a-k[0]-k[1]*v[1]-k[2]*v[2]),g=Math.min(w,400)/(1+(it?(e/.01)**2:0));for(let i=0;i<3;i++){for(let j=0;j<3;j++)A[i][j]+=g*v[i]*v[j];A[i][3]+=g*v[i]*a}}
  for(let i=1;i<3;i++)A[i][i]+=1e-3*A[0][0];for(let i=0;i<3;i++){const p=A[i][i]||1e-9;for(let j=i;j<4;j++)A[i][j]/=p;for(let r=0;r<3;r++)if(r!==i){const f=A[r][i];for(let j=i;j<4;j++)A[r][j]-=f*A[i][j]}}k=[A[0][3],A[1][3],A[2][3]]}
 const f=(x,y)=>k[0]+k[1]*x/W+k[2]*y/H;f.k=[...k,W,H];return f}
async function find(c,o){const k=Math.min(o.up,o.side/Math.max(c.width,c.height)),W=Math.max(32,Math.round(c.width*k/32)*32),H=Math.max(32,Math.round(c.height*k/32)*32),t=cv(W,H),g=t.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);
 const p=g.getImageData(0,0,W,H).data,N=W*H,d=new Float32Array(3*N);for(let i=0;i<N;i++){d[i]=(p[4*i+2]/255-.485)/.229;d[N+i]=(p[4*i+1]/255-.456)/.224;d[2*N+i]=(p[4*i]/255-.406)/.225}
 const r=await ask('det',{d,s:[1,3,H,W]},[d.buffer]),sx=c.width/W,sy=c.height/H,B=blobs(r.d,W,H,o.thr).filter(b=>b.s>o.box);
 for(const b of B)for(const q of b.h){q[0]*=sx;q[1]*=sy}
 const T=B.map(b=>tight(b.h)).filter(Boolean);return{B,T}}
const turn=(c,q)=>{const o=cv(q%2?c.height:c.width,q%2?c.width:c.height),g=o.getContext('2d');g.translate(o.width/2,o.height/2);g.rotate(q*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return o};
const rects=(B,A,o)=>{const L=[];for(const b of B){const m=span(b.h,0),a=A(m.x,m.y),r=span(b.h,a);if(r.h<3||r.w<3)continue;const g=r.w*r.h*o.grow/(2*(r.w+r.h));r.w+=2*g;r.h+=2*g;r.a=a;L.push(r)}return L};
async function lines(c,L,o){const H=48,q=L.map(r=>({r,W:Math.max(24,Math.min(1600,Math.ceil(r.w*H/r.h)))})).sort((a,b)=>a.W-b.W),t=cv(1600,H),g=t.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
 for(let i=0;i<q.length;){let j=i,W=0;while(j<q.length&&j-i<o.batch){const w=Math.ceil(q[j].W/16)*16;if(j>i&&w*(j-i+1)>o.area)break;W=w;j++}
  const K=j-i,d=new Float32Array(K*3*H*W);for(let b=0;b<K;b++){const{r,W:w}=q[i+b],s=H/r.h,sx=w/r.w,c0=Math.cos(r.a),s0=Math.sin(r.a),R=Math.hypot(r.w,r.h)/2+4;
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#808080';g.fillRect(0,0,w,H);g.setTransform(sx*c0,-s*s0,sx*s0,s*c0,w/2-sx*(r.x*c0+r.y*s0),H/2-s*(r.y*c0-r.x*s0));
    const x0=Math.max(0,Math.floor(r.x-R)),y0=Math.max(0,Math.floor(r.y-R)),x1=Math.min(c.width,Math.ceil(r.x+R)),y1=Math.min(c.height,Math.ceil(r.y+R));if(x1>x0&&y1>y0)g.drawImage(c,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0);
    const p=g.getImageData(0,0,w,H).data,O=b*3*H*W;for(let y=0;y<H;y++)for(let x=0;x<w;x++){const k=4*(y*w+x),z=O+y*W+x;d[z]=p[k+2]/127.5-1;d[z+H*W]=p[k+1]/127.5-1;d[z+2*H*W]=p[k]/127.5-1}}
  const r=await ask('rec',{d,s:[K,3,H,W]},[d.buffer]);r.r.forEach((x,b)=>{const z=q[i+b].r;z.t=x[0].trim();z.s=x[1];z.n=x[2].trim();z.ns=x[3]});i=j;o.on&&o.on(i/q.length)}
 return q.map(x=>x.r)}
const KNOWN=/weight|muscle|mass|body|control|basal|metabolic|segmental|analysis|trunk|height|gender|normal|inbody|visceral|percent|fat|water|protein|mineral/i;
async function read(src,o){o={side:1600,up:1,keep:2600,thr:.3,box:.5,grow:1.5,batch:8,area:2400,zoom:1,on:null,...o};const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height,k=Math.min(1,o.keep/Math.max(W,H));let c=cv(Math.round(W*k),Math.round(H*k));{const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height)}
 const tm={},t0=performance.now();let f=await find(c,o);const up=f.T.filter(r=>r.w>r.h*2.5),side=up.filter(r=>Math.abs(r.a)>.9).length>up.length*.6;if(side){c=turn(c,1);f=await find(c,o)}
 tm.det=performance.now()-t0;if(!f.B.length)return{L:[],A:()=>0,W:c.width,H:c.height,c,tm};
 let A=lean(f.T),L=null;
 /* upside down? read the longest lines first and see whether they make words */
 const big=f.B.slice().sort((a,b)=>b.c-a.c).slice(0,10),q=await lines(c,rects(big,A,o),{...o,on:null}),hit=q.filter(r=>KNOWN.test(r.t)).length;
 if(!hit){const c2=turn(c,2),f2=await find(c2,o),A2=lean(f2.T),q2=await lines(c2,rects(f2.B.slice().sort((a,b)=>b.c-a.c).slice(0,10),A2,o),{...o,on:null});if(q2.filter(r=>KNOWN.test(r.t)).length){c=c2;f=f2;A=A2}}
 const t1=performance.now();L=await lines(c,rects(f.B,A,o),o);
 /* two numbers printed tightly one under the other come out as one tall box: read its two halves */
 {const hs=L.map(r=>r.h).sort((a,b)=>a-b),md=hs[hs.length>>1],tall=L.filter(r=>r.h>md*1.7&&r.h<md*3.2&&r.w<r.h*1.9&&r.s<.9);if(tall.length&&tall.length<24){const H=[];for(const r of tall)for(const k of[-1,1]){const d=k*r.h*.235,h=r.h*.56;H.push({x:r.x-Math.sin(r.a)*d,y:r.y+Math.cos(r.a)*d,w:r.w,h,a:r.a,of:r})}
   await lines(c,H,{...o,on:null});for(const r of tall){const p=H.filter(h=>h.of===r);if(p.every(h=>/\d/.test(h.t)&&h.s>.6)&&(p[0].s+p[1].s)/2>r.s){L=L.filter(x=>x!==r);p.forEach(h=>{delete h.of;L.push(h)})}}}}
 L=L.filter(r=>r.t&&r.s>.4);
 /* the small line at the top (height, age, sex): if it was not read, look at that strip again, enlarged */
 if(o.zoom&&L.length>20&&!L.some(r=>/\d\s*cm\b/i.test(r.t))){const xs=L.map(r=>r.x).sort((a,b)=>a-b),ys=L.map(r=>r.y).sort((a,b)=>a-b),q=(a,p)=>a[Math.min(a.length-1,a.length*p|0)],y0=ys[0],H=q(ys,.98)-y0,bx={x:Math.max(0,q(xs,.01)-c.width*.06),y:Math.max(0,y0-H*.03),w:0,h:H*.17};bx.w=Math.min(c.width,q(xs,.99)+c.width*.06)-bx.x;
   const k=Math.min(3,o.side/bx.w),z=cv(Math.round(bx.w*k),Math.round(bx.h*k)),g=z.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,bx.x,bx.y,bx.w,bx.h,0,0,z.width,z.height);
   const fz=await find(z,{...o,side:Math.max(z.width,z.height)}),N=(await lines(z,rects(fz.B,(x,y)=>A(x/k+bx.x,y/k+bx.y),o),{...o,on:null})).filter(r=>r.t&&r.s>.4);
   if(N.length>3){L=L.filter(r=>r.y<bx.y||r.y>bx.y+bx.h*.96||r.x<bx.x||r.x>bx.x+bx.w);for(const r of N){if(r.y/k>bx.h*.97)continue;L.push({...r,x:r.x/k+bx.x,y:r.y/k+bx.y,w:r.w/k,h:r.h/k})}}}tm.rec=performance.now()-t1;tm.n=L.length;return{L,A,W:c.width,H:c.height,c,tm}}
window.JScan={load,read,stop(){wait.forEach(q=>q[1](new Error('stopped')));wait.clear();w&&w.terminate();w=up=null}};
})();
/* Turns the words of a body composition sheet into numbers. The numbers on a sheet hang together (fat = weight × fat %, and so on),
   so they are used to check each other: what fits is marked "ok", what was only read is "read", what had to be worked out is "calc". */
(()=>{
const LAB={w:['weight'],smm:['smm','skeletalmusclemass'],bfm:['bodyfatmass'],bmi:['bmi','bodymassindex'],pbf:['pbf','percentbodyfat'],bmr:['basalmetabolicrate','bmr'],ffm:['fatfreemass','leanbodymass'],slm:['softleanmass'],tbw:['totalbodywater'],pro:['protein','proteins'],min:['minerals','mineral'],
 vfl:['visceralfatlevel'],vfa:['visceralfatarea','vfa','vfacm'],score:['inbodyscore','fitnessscore'],tw:['targetweight'],wc:['weightcontrol'],fc:['fatcontrol','bodyfatmasscontrol'],mc:['musclecontrol'],whr:['waisthipratio'],ecw:['ecwratio','ecwtbw'],h:['height'],age:['age'],sex:['gender','sex'],smi:['smi'],
 ra:['rightarm'],la:['leftarm'],tr:['trunk'],rl:['rightleg'],ll:['leftleg'],L:['left'],R:['right'],
 SL:['segmentalleananalysis'],SF:['segmentalfatanalysis'],HI:['bodycompositionhistory'],MF:['musclefatanalysis'],OB:['obesityanalysis'],BC:['bodycompositionanalysis'],IM:['impedance'],CE:['calorieexpenditureofexercise'],OE:['obesityevaluation'],RP:['researchparameters'],EA:['ecwratioanalysis','ecwtbwanalysis'],NE:['nutritionevaluation'],BB:['bodybalanceevaluation'],PA:['wholebodyphaseangle']};
const ALL=Object.entries(LAB).flatMap(([k,a])=>a.map(t=>[k,t]));
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return m+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
function label(t){const k=t.replace(/\((kg|l|lbs?|cm|%|kg\/m.?|cm.?)\)?/gi,'').replace(/[0O](?=[a-z])/g,'o').replace(/[^A-Za-z]/g,'').toLowerCase().replace(/(kg|kcal|lbs|cm)+$/,'');if(!k)return null;let b=null;
 for(const[id,s]of ALL){if(k===s)return{id,q:1};const m=s.length>12?3:s.length>8?2:s.length>5?1:0;if(m){const d=lev(k,s,m);if(d<=m&&(!b||1-d/s.length>b.q))b={id,q:1-d/s.length}}if(s.length>6&&k.length>s.length&&(k.startsWith(s)||k.endsWith(s))&&(!b||.8+s.length/200>b.q))b={id,q:.8+s.length/200}}
 return b}
const fix=s=>s.replace(/[，,·•]/g,'.').replace(/[～〜∼]/g,'~').replace(/[−–—]/g,'-').replace(/％/g,'%').replace(/(?<=\d)\.{2,}(?=\d)/g,'.').replace(/(?<=\d)\s*\.\s*(?=\d)/g,'.').replace(/(?<=[\d.])[oO](?=\b|\d|\.)/g,'0').replace(/(?<=\d\.?)[lIi|](?=\d|\s*cm|\s*kg|\s*%|\b)/g,'1').replace(/(?<=\b\d*)[oO](?=\d*\s*cm\b)/g,'0');
function parse(r){const A=r.A||(()=>0),N=[],B=[];
 for(const l of r.L){let t=fix(l.t);const pure=!/[A-Za-z]/.test(t);if(pure&&l.ns>l.s+.1&&/\d/.test(l.n))t=fix(l.n);const c=Math.cos(l.a),s=Math.sin(l.a),b=label(t);if(b)B.push({...b,x:l.x,y:l.y,w:l.w,h:l.h,a:l.a,t,x0:l.x-l.w/2*c,y0:l.y-l.w/2*s});
  const n0=t.length,re=/[+-]?\s?\d+(?:\.\d+)?/g;let m;const date=/\d{2,4}\.\d{1,2}\.\d{1,2}/.test(t);while(m=re.exec(t)){const at=(m.index+m[0].length/2)/n0-.5,raw=m[0].replace(/\s/g,''),v=+raw;if(!isFinite(v))continue;const d=(raw.split('.')[1]||'').length,bef=t.slice(0,m.index),aft=t.slice(m.index+m[0].length);
   N.push({v,d,raw,x:l.x+at*l.w*c,y:l.y+at*l.w*s,h:l.h,lw:l.w,s:l.s,t,date,u:(/^\s*(kg|kcal|cm|lbs?|%|L\b|points?|\/\s*100)/i.exec(aft)||[])[1]||'',lvl:/level\s*$/i.test(bef),rng:/~/.test(t)&&/\([^)]*$/.test(bef),par:/\($/.test(bef.trim()),box:/\[|inbody/i.test(t),sign:/-\s*$/.test(bef)?-1:/^-/.test(raw)?-1:/^\+/.test(raw)||/\+\s*$/.test(bef)?1:0,solo:/^[\s(]*[+-]?\s*[\d.]+\s*(kg|%|L|cm|kcal)?[\s)]*$/i.test(t)})}}
 const rel=(a,b)=>{const g=A((a.x+b.x)/2,(a.y+b.y)/2),c=Math.cos(g),s=Math.sin(g),dx=b.x-a.x,dy=b.y-a.y;return[dx*c+dy*s,dy*c-dx*s]};
 /* rows of scale marks: many small numbers, evenly spread, always growing */
 const free=N.filter(n=>!n.rng&&!n.date&&!n.box).sort((a,b)=>a.x-b.x);
 for(const n of free){if(n.tick)continue;const row=free.filter(m=>Math.abs(rel(n,m)[1])<.45*Math.min(n.h,m.h)&&m.h<n.h*1.5&&n.h<m.h*1.5);if(row.length<5)continue;let up=[row[0]];for(const m of row.slice(1))if(m.v>up[up.length-1].v)up.push(m);if(up.length<5)continue;{const g=up.slice(1).map((m,i)=>m.x-up[i].x).sort((a,b)=>a-b),md=g[g.length>>1];let run=[up[0]],bst=run;for(let i=1;i<up.length;i++){if(up[i].x-up[i-1].x>md*2.6)run=[];run.push(up[i]);if(run.length>bst.length)bst=run}up=bst}if(up.length<5)continue;
  const g=up.slice(1).map((m,i)=>m.x-up[i].x).sort((a,b)=>a-b),md=g[g.length>>1];if(g.filter(x=>Math.abs(x/md-Math.max(1,Math.round(x/md)))<.16).length<g.length*.75)continue;
  const known=up.filter(m=>m.v%5===0||m.v%5===3||m.v===18.5||m.v===22||(m.v<1&&m.v>.3&&Math.round(m.v*1000)%10===0)).length;if(known>=up.length*.7)up.forEach(m=>m.tick=1)}
 const vals=free.filter(n=>!n.tick).flatMap(n=>n.d===1&&n.v>=102&&n.v<200&&/^1/.test(n.raw)&&!n.u?[n,{...n,v:Math.round((n.v-100)*10)/10,alt:1}]:[n]),L=k=>B.filter(b=>b.id===k).sort((a,b)=>b.q-a.q),T=k=>L(k)[0];
 const hist=T('HI'),imp=T('IM'),cal=T('CE'),under=(t,n)=>t&&rel(t,n)[1]>0&&n.x>t.x0-t.h*3;
 const inH=n=>hist&&rel(hist,n)[1]>hist.h*.4&&n.x>hist.x0-hist.h*2&&(!T('SL')||n.x<Math.max(hist.x+hist.w*2,hist.x0+r.W*.55)),bad=n=>(imp&&under(imp,n))||(cal&&under(cal,n)&&rel(cal,n)[1]<cal.h*12);
 const V=vals.filter(n=>!bad(n));
 const row=(l,f=()=>1,up=1.15,dn=1.3)=>V.filter(n=>{const[x,y]=rel(l,n);return x>-l.w*.1&&y>-l.h*up&&y<l.h*dn&&f(n)}).sort((a,b)=>rel(l,a)[0]-rel(l,b)[0]);
 const col=(l,f=()=>1,deep=2.4)=>V.filter(n=>{const[x,y]=rel(l,n);return y>l.h*.35&&y<l.h*deep&&Math.abs(x)<Math.max(l.w*.9,l.h*2)&&f(n)}).sort((a,b)=>rel(l,a)[1]-rel(l,b)[1]);
 const f={},st={},set=(k,v,s)=>{if(v!=null&&isFinite(v)){f[k]=v;st[k]=s}};
 const one=n=>n.d===1||(n.d===0&&n.solo&&0);
 /* height, age, sex: top line, value under its label or right after it */
 const Hh=T('h');let hs=V.concat(N.filter(n=>n.date===false&&n.u==='cm')).filter(n=>n.v>=120&&n.v<=225&&/cm/i.test(n.u)).map(n=>[n,2+(Hh&&Math.abs(rel(Hh,n)[1])<Hh.h*3&&Math.abs(rel(Hh,n)[0])<Hh.w*2.5?3:0)]);if(!hs.length&&Hh)hs=[...col(Hh,n=>n.v>=120&&n.v<=225),...row(Hh,n=>n.v>=120&&n.v<=225)].map(n=>[n,1]);hs.sort((a,b)=>b[1]-a[1]);const hC=[...new Set(hs.map(x=>x[0].v))];
 const Ah=L('age').sort((a,b)=>a.y-b.y)[0];if(Ah){const c=[...col(Ah,n=>n.d===0&&n.v>=5&&n.v<=99&&!n.u),...row(Ah,n=>n.d===0&&n.v>=5&&n.v<=99&&!n.u&&Math.abs(rel(Ah,n)[0])<Ah.w*4,.7,.7)][0];if(c)set('age',c.v,'read')}
 if(f.age==null&&hs.length){const t=hs[0][0],c=N.filter(n=>{const[x,y]=rel(t,n);return n.d===0&&n.v>=10&&n.v<=99&&n.raw.length===2&&!n.u&&!n.date&&n.solo&&x>t.h*1.5&&x<r.W*.3&&Math.abs(y)<t.h*.6}).sort((a,b)=>rel(t,a)[0]-rel(t,b)[0])[0];if(c)set('age',c.v,'read')}
 const sx=r.L.map(l=>/^\W*(fe\W?male|male)\W*$/i.exec(l.t)||/\b(female|male)\b/i.exec(l.t)).find(Boolean);if(sx){f.sex=/^f/i.test(sx[1])?'f':'m';st.sex='read'}else{const G=T('sex');if(G){const m=r.L.find(l=>/^[MF]$/.test(l.t.trim())&&Math.abs(rel(G,l)[1])<G.h*2.6&&Math.abs(rel(G,l)[0])<G.w*2);if(m){f.sex=m.t.trim()==='F'?'f':'m';st.sex='read'}}}
 /* the five linked numbers: every possible weight with every possible fat mass, scored by how much of the sheet agrees */
 const near=(k,n)=>L(k).some(l=>{const[x,y]=rel(l,n);return(x>0&&Math.abs(y)<l.h*1.25)||(y>0&&y<l.h*9&&Math.abs(x)<l.w*.75)});
 const inRow=(k,n)=>L(k).some(l=>{const[x,y]=rel(l,n);return x>0&&y>-l.h*1.1&&y<l.h*1.25});
 const grp=(a,b,g)=>{const m=new Map();for(const n of V){if(n.d!==1||n.v<a||n.v>b||n.par)continue;const e=m.get(n.v)||{v:n.v,c:0,l:0,old:1};if(!inH(n)&&!n.alt)e.old=0;e.c+=n.alt?.2:inH(n)?.4:1;e.l=Math.max(e.l,g(n));m.set(n.v,e)}return[...m.values()]};
 const lb=N.filter(n=>/^lb/i.test(n.u)).length>2||r.L.filter(l=>/\blbs?\b/i.test(l.t)).length>3,q=lb?.45359237:1;
 const ws=grp(lb?55:25,lb?660:300,n=>inRow('w',n)?2:near('w',n)?1:0),fs=grp(1,lb?330:150,n=>inRow('bfm',n)?2:0),ps=grp(2,70,n=>inRow('pbf',n)?2:0),is=grp(9,70,n=>inRow('bmi',n)?2:0),ls=grp(lb?33:15,lb?300:140,n=>near('ffm',n)?2:0);
 const bm=V.filter(n=>n.d===0&&n.v>=600&&n.v<=4500),bL=n=>inRow('bmr',n)||/kcal/i.test(n.u);
 let best=null;for(const w of ws){const noF={v:null,c:0,l:0};for(const x of[...fs,noF]){if(x.v!=null&&x.v>w.v*.72)continue;const o={w:w.v,old:w.old,sc:Math.min(w.c,4)*.5+w.l*.8,hit:0};
   const lean=x.v!=null?w.v-x.v:null;if(x.v!=null){o.bfm=x.v;o.sc+=Math.min(x.c,3)*.4+x.l*1.2;const p=x.v/w.v*100,a=ps.filter(z=>Math.abs(z.v-p)<.16).sort((a,b)=>b.l-a.l||Math.abs(a.v-p)-Math.abs(b.v-p))[0];if(a){o.pbf=a.v;o.hit++;o.sc+=3+a.l*.8}
     const e=ls.filter(z=>Math.abs(z.v-lean)<.16).sort((a,b)=>Math.abs(a.v-lean)-Math.abs(b.v-lean))[0];if(e){o.ffm=e.v;o.hit++;o.sc+=2+e.l*.5}
     const g=bm.filter(z=>Math.abs(z.v-(370+21.6*lean*q))<2.8).sort((a,b)=>bL(b)-bL(a)||Math.abs(a.v-(370+21.6*lean*q))-Math.abs(b.v-(370+21.6*lean*q)))[0];if(g){o.bmr=g.v;o.hit++;o.sc+=3+(bL(g)?1.5:0)}}
   for(const h of hC){const b=w.v*q/(h/100)**2,z=is.filter(z=>Math.abs(z.v-b)<.16).sort((a,c)=>c.l-a.l)[0];if(z){o.h=h;o.bmi=z.v;o.hit++;o.sc+=2+z.l*.6;break}}
   if(!best||o.sc>best.sc)best=o}}
 if(best){const S=best.hit>=2&&!best.old?'ok':'read',K=best.old?'read':'ok';set('w',best.w,best.hit?S:'read');if(best.bfm!=null)set('bfm',best.bfm,best.pbf||best.ffm||best.bmr?S:'read');if(best.pbf)set('pbf',best.pbf,K);if(best.ffm)set('ffm',best.ffm,K);if(best.bmr)set('bmr',best.bmr,K);if(best.h){set('h',best.h,K);set('bmi',best.bmi,K)}}
 const pick=(k,a,b,d,o={})=>{const m=new Map();for(const l of L(k)){let c=row(l,n=>(d==null||n.d===d||(o.d2&&n.d===o.d2))&&n.v>=a&&n.v<=b&&!n.par&&!n.alt);if(!c.length&&o.col)c=col(l,n=>(d==null||n.d===d)&&n.v>=a&&n.v<=b&&!n.alt,o.deep);if(!c.length)continue;const H=c.every(inH)&&c.length>1,z=H?c[c.length-1]:c[0],e=m.get(z.v)||{n:z,s:0};e.s+=H?.8:1.5;m.set(z.v,e)}const z=[...m.values()].sort((a,b)=>b.s-a.s)[0];return z?z.n:null};
 const get=(k,...a)=>{if(f[k]!=null)return;const n=pick(k,...a);if(n)set(k,n.v,'read')};
 get('pbf',2,70,1);get('bmi',9,70,1);get('bfm',1,lb?330:150,1);get('ffm',lb?33:15,lb?300:140,1,{col:1,deep:6});if(f.bmr==null){const n=pick('bmr',600,4500,0)||bm.filter(n=>/kcal/i.test(n.u))[0];if(n)set('bmr',n.v,'read')}
 if(f.h==null&&hC.length)set('h',hC[0],'read');
 /* fill what is missing from the others */
 const r1=x=>Math.round(x*10)/10;
 if(f.w&&f.bfm==null&&f.pbf!=null)set('bfm',r1(f.w*f.pbf/100),'calc');if(f.w&&f.bfm!=null){const p=r1(f.bfm/f.w*100);if(f.pbf==null)set('pbf',p,'calc');else if(Math.abs(f.pbf-p)>.3&&st.pbf!=='ok'&&st.bfm!=='ok'){st.pbf=st.bfm='ask'}}
 if(f.ffm==null&&f.w&&f.bfm!=null)set('ffm',r1(f.w-f.bfm),'calc');
 if(f.ffm!=null){const b=Math.round(370+21.6*f.ffm*q);if(f.bmr==null)set('bmr',b,'calc');else if(Math.abs(f.bmr-b)>4&&st.bmr!=='ok')st.bmr='ask'}
 if(f.w&&f.h){const b=r1(f.w*q/(f.h/100)**2);if(f.bmi==null)set('bmi',b,'calc');else if(Math.abs(f.bmi-b)>.2&&st.bmi!=='ok')st.h=st.bmi='ask'}else if(f.w&&f.bmi)set('h',Math.round(Math.sqrt(f.w*q/f.bmi)*100),'calc');
 /* muscle: always about 50–62 % of the lean mass */
 {const lo=(f.ffm||0)*.47,hi=(f.ffm||999)*.64;const c=new Map();for(const l of L('smm')){const a=row(l,n=>n.d===1&&n.v>=(lb?15:7)&&n.v<=(lb?160:75)&&n.v>lo&&n.v<hi);if(!a.length)continue;const z=a.every(inH)?a[a.length-1]:a[0];c.set(z.v,(c.get(z.v)||0)+1)}const z=[...c].sort((a,b)=>b[1]-a[1])[0];if(z)set('smm',z[0],z[1]>1?'ok':'read');
  if(f.smm==null&&f.ffm){const g=new Map();for(const n of V)if(n.d===1&&n.v>f.ffm*.52&&n.v<f.ffm*.6)g.set(n.v,(g.get(n.v)||0)+1);const e=[...g].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1])[0];if(e)set('smm',e[0],'read')}}
 /* score, belly fat, water, control */
 {const l=T('score'),n=V.find(n=>/^\/\s*100/.test(n.u)&&n.d===0&&n.v>=20&&n.v<=125);if(n)set('score',n.v,'read');else if(l){const c=r.L.filter(z=>{const[x,y]=rel(l,z);return y>l.h*.4&&y<l.h*5&&x>-l.w*.4&&x<l.w*3.5&&z.h>l.h*1.15&&/^\W?\d\d/.test(z.t)}).sort((a,b)=>b.h-a.h)[0];if(c){const m=/(1[01]\d(?=\s*\/)|\d\d)/.exec(c.t),v=+m[1];if(v>=20)set('score',v,'read')}}}
 {const l=T('vfl'),n=V.find(n=>n.lvl&&n.d===0&&n.v>=1&&n.v<=30)||(l&&[...row(l,n=>n.d===0&&n.v>=1&&n.v<=30,.8,.8),...col(l,n=>n.d===0&&n.v>=1&&n.v<=30,3.2)][0]);if(n)set('vfl',n.v,'read')}
 if(f.vfl==null){const l=T('vfa');if(l){const n=V.filter(n=>{const[x,y]=rel(l,n);return(n.d===1&&n.v>=5&&n.v<=400||n.d===0&&n.v>300&&n.v<3000&&n.v%50&&n.solo)&&y>0&&y<l.h*9&&x>-l.w&&x<l.w*2}).sort((a,b)=>b.d-a.d||b.h-a.h)[0];if(n)set('vfa',n.d?n.v:n.v/10,'read')}}
 {const n=pick('ecw',.3,.5,3)||V.find(n=>n.d===3&&n.v>.33&&n.v<.45);if(n)set('ecw',n.v,'read')}
 {const n=pick('whr',.6,1.3,2,{col:1,deep:3});if(n)set('whr',n.v,'read')}
 get('tbw',10,100,1);if(f.tbw&&f.ffm&&Math.abs(f.tbw/f.ffm/(lb?1/2.20462:1)-.735)<.02&&!lb)st.tbw='ok';
 {const c=k=>{const l=T(k);if(!l)return null;const all=L(k).map(l=>row(l,n=>n.d===1&&n.v>-150&&n.v<300,.75,.75)[0]).filter(Boolean);return all[0]||null},t=c('tw'),w=c('wc'),a=c('fc'),m=c('mc'),R=f.w;
  if(t&&R){const d=r1(t.v-R);let F=a?Math.abs(a.v):null,M=m?Math.abs(m.v):null;if(F!=null&&M!=null){const o=[-1,1].map(s=>[s*F,Math.abs(s*F+M-d)]).sort((x,y)=>x[1]-y[1])[0];if(o[1]<.25){set('tw',t.v,'ok');set('fc',o[0],'ok');set('mc',M,'ok')}else if(Math.abs(d)<R*.5)set('tw',t.v,'read')}else if(w&&Math.abs(Math.abs(w.v)-Math.abs(d))<.25){set('tw',t.v,'ok');if(M!=null){set('mc',M,'read');set('fc',r1(d-M),'calc')}else if(F!=null){}}}}
 /* the four control numbers stand one under the other: target = weight + change, change = fat + muscle. They can be found without their names */
 if(f.tw==null&&f.w){let b=null;for(const t of V){if(t.d!==1||t.v<25||t.v>250||inH(t))continue;const u=V.filter(n=>{const[x,y]=rel(t,n);return n!==t&&n.d===1&&n.v<120&&y>t.h*.3&&y<t.h*5.5&&Math.abs(x)<t.h*3.2}).sort((a,b)=>rel(t,a)[1]-rel(t,b)[1]);const d=r1(t.v-f.w);for(let i=0;i+2<u.length;i++){const[a,p,m]=u.slice(i,i+3).map(n=>Math.abs(n.v));if(Math.abs(a-Math.abs(d))>.11)continue;for(const s of[-1,1])if(Math.abs(s*p+m-d)<.16){b={t:t.v,f:s*p,m};break}if(b)break}if(b)break}if(b){set('tw',b.t,'ok');set('fc',b.f,'ok');set('mc',b.m,'ok')}}
 /* arms, trunk, legs: either five rows with two numbers each, or numbers around a figure */
 {const SL=T('SL'),SF=T('SF'),seg={},K=['ra','la','tr','rl','ll'];
  /* five rows: which row a number belongs to follows from the distance between the names */
  const nm=K.map(k=>{const c=L(k).filter(l=>SL?rel(SL,l)[1]>0&&Math.abs(l.x0-SL.x0)<r.W*.13:!SF||l.x0<SF.x0-SF.h);return c.length?[k,c.sort((a,b)=>a.x0-b.x0)[0]]:null}).filter(Boolean);
  if(nm.length>=3){const gp=nm.slice(1).map(([k,l],i)=>Math.abs(rel(nm[i][1],l)[1])/(K.indexOf(k)-K.indexOf(nm[i][0]))).sort((a,b)=>a-b),pt=gp[gp.length>>1]||0;
   for(const[k,l]of nm){const c=V.filter(n=>{const[x,y]=rel(l,n);return x>l.w*.3&&y>-pt*.42&&y<pt*.62&&!n.par&&!n.alt&&!inH(n)&&(!SF||n.x<SF.x0-SF.h||rel(SF,n)[1]<-SF.h*2||SF.x0<SL?.x0+r.W*.3)}),yy=n=>rel(l,n)[1],u=lb?2.2:1,lim=k==='tr'?[6*u,70*u]:k[1]==='a'?[.5*u,9*u]:[2*u,26*u];
    const pc=c.filter(n=>n.d===1&&n.v>=35&&n.v<=260&&yy(n)>pt*.04).sort((a,b)=>yy(b)-yy(a))[0],kg=c.filter(n=>n!==pc&&n.d>=1&&n.v>=lim[0]&&n.v<=lim[1]&&(!pc||yy(n)<yy(pc)-pt*.08)).sort((a,b)=>Math.abs(pc?a.x-pc.x:0)-Math.abs(pc?b.x-pc.x:0))[0];
    if(kg||pc)seg[k]={kg:kg&&kg.v,pc:pc&&pc.v}}}
  if(nm.length<3&&SL){const stop=hist?hist.y:1e9,rt=SF&&Math.abs(rel(SL,SF)[1])<SL.h*2?SF.x0-SL.h*.6:SL.x0+r.W*.5,Z=V.filter(n=>{const y=rel(SL,n)[1];return!n.alt&&y>SL.h*.6&&(!hist||rel(hist,n)[1]<-hist.h*.4)&&n.x<rt&&n.x>SL.x0-SL.h*2.5&&!n.par});
   const kg=Z.filter(n=>/kg|lb/i.test(n.u)||(n.d>=1&&n.v<35&&!/%/.test(n.u))),pc=Z.filter(n=>n.v>=35&&n.v<=260&&(/%/.test(n.u)||n.d===1));
   if(kg.length>=4){const mid=kg.reduce((a,n)=>a+n.x,0)/kg.length,big=kg.slice().sort((a,b)=>b.v-a.v)[0],o=kg.filter(n=>n!==big),up=o.filter(n=>rel(big,n)[1]<-big.h*.5).sort((a,b)=>a.x-b.x),dn=o.filter(n=>rel(big,n)[1]>big.h*.5).sort((a,b)=>a.x-b.x),R=L('R').find(l=>rel(SL,l)[1]>0&&l.x<rt),Lf=L('L').find(l=>rel(SL,l)[1]>0&&l.x<rt),flip=R&&Lf?R.x<Lf.x:false,pp=n=>{const c=pc.filter(p=>{const[x,y]=rel(n,p);return Math.abs(x)<n.h*3&&y>n.h*.3&&y<n.h*2.2}).sort((a,b)=>rel(n,a)[1]-rel(n,b)[1])[0];return{kg:n.v,pc:c&&c.v}};
    for(const k of K)delete seg[k];if(up.length>=2){seg[flip?'ra':'la']=pp(up[0]);seg[flip?'la':'ra']=pp(up[up.length-1])}seg.tr=pp(big);if(dn.length>=2){seg[flip?'rl':'ll']=pp(dn[0]);seg[flip?'ll':'rl']=pp(dn[dn.length-1])}}}
  /* the two sides never differ much: a big gap is a misread digit */
  for(const[a,b]of[['ra','la'],['rl','ll']]){const x=seg[a],y=seg[b];if(x&&y&&x.kg&&y.kg&&(x.kg/y.kg>1.45||y.kg/x.kg>1.45))x.q=y.q=1;if(x&&y&&x.pc&&y.pc&&Math.abs(x.pc-y.pc)>35)x.q=y.q=1}
  if(K.filter(k=>seg[k]&&seg[k].pc).length>=3){f.seg=seg;st.seg=K.every(k=>seg[k]&&seg[k].pc&&!seg[k].q)?'ok':'read'}}
 /* earlier tests printed at the bottom */
 if(hist){const R=k=>{const l=L(k).find(l=>rel(hist,l)[1]>0);return l?row(l,n=>n.d===1&&inH(n)&&!n.alt,.9,.9):[]},a=R('w'),b=R('smm'),c=R('pbf');if(a.length>1&&a.length===b.length&&b.length===c.length){const ds=r.L.map(l=>({l,m:/(\d{2})\.(\d{2})\.(\d{2})/.exec(fix(l.t))})).filter(d=>d.m&&rel(hist,d.l)[1]>0);f.hist=a.map((n,i)=>{const g=ds.filter(d=>Math.abs(rel(n,d.l)[0])<n.h*1.6)[0];return{w:r1(n.v*q),smm:r1(b[i].v*q),pbf:c[i].v,d:g?`20${g.m[1]}-${g.m[2]}-${g.m[3]}`:null}})}}
 {const d=r.L.map(l=>/(20\d\d)[.\-/]\s?(\d{1,2})[.\-/]\s?(\d{1,2})/.exec(fix(l.t))).find(Boolean);if(d){const m=+d[2],y=+d[3];if(m<13&&y<32)f.date=`${d[1]}-${String(m).padStart(2,'0')}-${String(y).padStart(2,'0')}`}}
 /* where each number stands on the photo, so that the person can compare */
 const at={};for(const k of['w','h','age','pbf','bfm','smm','bmr','vfl','vfa','ffm'])if(f[k]!=null&&st[k]!=='calc'){const c=V.concat(N.filter(n=>n.u==='cm')).filter(n=>Math.abs(n.v-f[k])<.001||k==='vfa'&&!n.d&&Math.abs(n.v/10-f[k])<.001).map(n=>[n,(L(k).some(l=>{const[x,y]=rel(l,n);return x>-l.w*.3&&Math.abs(y)<l.h*1.3})?3:0)+(near(k,n)?1:0)-(inH(n)?2:0)+n.h/1e4]).sort((a,b)=>b[1]-a[1])[0];if(c){const n=c[0];at[k]={x:n.x,y:n.y,h:n.h,w:Math.min(n.h*6.5,Math.max(n.h*2.8,n.lw)),a:A(n.x,n.y)}}}
 if(sx){const l=r.L.find(l=>l.t===sx.input);if(l)at.sex={x:l.x,y:l.y,w:l.w,h:l.h,a:l.a}}
 if(lb){for(const k of['w','smm','bfm','ffm','tw','fc','mc'])if(f[k]!=null)f[k]=r1(f[k]*q);if(f.seg)for(const s of Object.values(f.seg))if(s.kg)s.kg=Math.round(s.kg*q*100)/100}
 return{f,st,at,hit:best?best.hit:0}}
window.JSheet={parse,label};
})();
