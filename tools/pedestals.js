// Ten variations of the rune stone, the pedestal the owner picked (the first ten designs are in the commit history, c6b5db4), drawn by `tools/draw.py pedestals`. The one the owner picks moves into the game; then this file can go.
// Each is drawn with the middle of its foot at 0,0 and returns how high its top is. u is the camera's squeeze of everything that lies flat.
(() => {
const u=.5,ink='#0d0908',rnd0=7;
const col=(b,v)=>`rgb(${b.map(q=>Math.max(0,Math.min(255,q*v))|0)})`,STONE=[176,160,146],PALE=[206,196,182],DARKST=[122,114,118],WOOD=[138,98,64],BRICK=[168,148,118],RED=[150,28,36],GOLD=['#e0ab45','#b98328','#f6cd6e'],GOLDS=[236,178,72];
const mix2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
let c,rnd;
const shape=(p,f,w=.9,s=ink)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const ln=(p,s=ink,w=.9)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const ring=(n,rot=0,jit=0)=>Array.from({length:n},(_,i)=>{const a=rot+i/n*Math.PI*2,k=1+(rnd()-.5)*jit;return[Math.cos(a)*k,Math.sin(a)*k]});
// a block or a drum: its sides, lit from the upper right, and its top. `face(at,i,nx,v)` may add to a side; at(s,t) is a point of it, s along and t up
function prism({x=0,y=0,p,r0,r1=r0,h,b=STONE,v=1,line=.9,face,split=0,top=1.16,round=0}){const n=p.length,B=p.map(q=>[x+q[0]*r0,y+q[1]*r0*u]),T=p.map(q=>[x+q[0]*r1,y-h+q[1]*r1*u]);
 const sides=[];for(let i=0;i<n;i++){const j=(i+1)%n,nx=(p[j][1]-p[i][1]),ny=-(p[j][0]-p[i][0]),L=Math.hypot(nx,ny);if(B[j][0]-B[i][0]<-.01)sides.push([i,j,nx/L,ny/L])}
 for(const[i,j,nx]of sides){const k=v*(.7+.27*nx),at=(s,t)=>mix2(mix2(B[j],B[i],s),mix2(T[j],T[i],s),t);shape([at(0,0),at(1,0),at(1,1),at(0,1)],col(b,k),round?.5:line,round?col(b,k):ink);
  if(split&&rnd()<split){const a=.25+rnd()*.5,d=.25+rnd()*.5,f=rnd()<.5?.86:1.13;shape([at(a,0),at(1,0),at(1,1),at(d,1)],col(b,k*f),0)}
  if(face)face(at,i,nx,k);if(!round)ln([at(0,0),at(0,1),at(1,1),at(1,0),at(0,0)],ink,line)}
 shape(T,col(b,v*top),line);
 return T}
const edge=(T,b,v)=>{const q=T.map((p,i)=>p),m=q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]);shape(q.map(p=>mix2(p,m,.16)),col(b,v),0)};
const crack=(x,y,dx,dy,n=4)=>{const p=[[x,y]];for(let i=0;i<n;i++){x+=dx*(.6+rnd()*.8)+(rnd()-.5)*3;y+=dy*(.6+rnd()*.8)+(rnd()-.5)*2;p.push([x,y])}ln(p,'#1a1210b0',.7)};
const rock=(x,y,r,b=STONE,v=.95)=>{prism({x,y,p:ring(6,rnd()*6,.35),r0:r,r1:r*.66,h:r*.8,b,v,line:.7,split:.5})};
// a rune cut into a side. `how`: the line round it, its width, its colour. Runes keep their proportions whatever the side is
const rune=(key,at,w,{dark='#1c0f06',fill=GOLD[0],wide=.24,tall=.25,mid=.5}={})=>{for(const[f,k]of[[dark,w*1.8],[fill,w]])if(f)for(const r of RUNES[key]){const p=[];for(let i=0;i<r.length;i+=2)p.push(at(.5+r[i]*wide,mid-r[i+1]*tall));ln(p,f,k)}};
const panel=(at,a,b,f='#0d090870',fill=0,w=.7)=>shape([at(a,b),at(1-a,b),at(1-a,1-b),at(a,1-b)],fill,w,f);
const KEYS=['ansuz','raidho','gebo','kenaz','berkano','fehu'],keyed=(draw,from=0)=>{let k=from;return(at,i,nx,v)=>{if(Math.abs(nx)<.86)draw(KEYS[k%KEYS.length],at,nx,v);k++}};
const OCT=()=>ring(8,Math.PI/8),HEX=()=>ring(6,0),SQ=(a=.42)=>ring(4,Math.PI/4+a);
const MOSS=[104,124,66];
// Ten variations of the design the owner picked, the rune stone: an eight-sided base, a shaft with gold runes, a wide top
const LIST=[
['Tall and slim',()=>{const o=OCT();prism({p:o,r0:48,h:8,v:.86});prism({y:-8,p:o,r0:41,r1:33,h:8,v:.95});prism({y:-16,p:o,r0:30,r1:28,h:52,v:.95,face:keyed((k,at)=>{panel(at,.1,.05);rune(k,at,1.8,{tall:.2,wide:.26})})});prism({y:-68,p:o,r0:29,r1:41,h:8,v:.95});const T=prism({y:-76,p:o,r0:43,h:7});edge(T,STONE,1.26);return 83}],
['Low and broad',()=>{const o=HEX();prism({p:o,r0:68,h:8,v:.86});prism({y:-8,p:o,r0:58,r1:52,h:6,v:.95});prism({y:-14,p:o,r0:49,r1:47,h:31,v:.95,face:keyed((k,at)=>{panel(at,.07,.09);rune(k,at,2.6,{tall:.26,wide:.15})},0)});prism({y:-45,p:o,r0:49,r1:59,h:6,v:.95});const T=prism({y:-51,p:o,r0:61,h:8});edge(T,STONE,1.26);return 59}],
['Black stone, gold edges',()=>{const o=OCT(),B=[84,78,88];prism({p:o,r0:58,h:9,b:B,v:.9});shape(prism({y:-9,p:o,r0:52,h:2.6,b:GOLDS,v:.95}).map(q=>mix2(q,[0,-11.6],.035)),col(B,1.12),.7);prism({y:-11.6,p:o,r0:48,r1:41,h:7,b:B});prism({y:-18,p:o,r0:38,r1:36,h:35,b:B,face:keyed((k,at)=>{panel(at,.11,.06,GOLD[1],0,.9);rune(k,at,2)})});prism({y:-53,p:o,r0:38,r1:48,h:6,b:B});prism({y:-59,p:o,r0:50,h:2.6,b:GOLDS});const T=prism({y:-61.6,p:o,r0:51,h:7,b:B,v:1.05});edge(T,B,1.5);return 69}],
['Runes round the top',()=>{const o=OCT();prism({p:o,r0:56,h:9,v:.86});prism({y:-9,p:o,r0:48,r1:37,h:8,v:.95});prism({y:-17,p:o,r0:31,r1:29,h:24,v:.9,split:.5});prism({y:-41,p:o,r0:31,r1:47,h:8,v:.92});const T=prism({y:-49,p:o,r0:53,h:20,face:keyed((k,at)=>{panel(at,.06,.1);rune(k,at,1.8,{tall:.24,wide:.15})})});edge(T,STONE,1.26);return 69}],
['Worn by the ages',()=>{const o=ring(8,Math.PI/8,.06);prism({p:o,r0:59,h:9,v:.82,split:.6});prism({y:-9,p:o,r0:50,r1:42,h:8,v:.92,split:.5});let n=0;prism({y:-17,p:o,r0:38,r1:36,h:36,v:.92,split:.4,face:keyed((k,at)=>{rune(k,at,1.9,n++==1?{fill:'#5a4c3c',dark:'#1c0f06'}:{fill:'#c08e3c'})})});prism({y:-53,p:o,r0:38,r1:49,h:7,v:.9,split:.4});const T=prism({y:-60,p:o,r0:51,h:7,split:.6});edge(T,STONE,1.2);
  shape([[17,-43.5],[32,-46],[29,-50],[24,-47.5],[21,-52]],col(STONE,.5),.8);shape([[-50,-57],[-45,-53],[-38,-54],[-40,-59],[-47,-62]],col(STONE,.46),.8);crack(-7,-44,-1.5,6,5);crack(27,-62,-5,3,4);crack(9,-9,3,3,3);
  for(const[x,y,a,b]of[[-37,-10,11,3.4],[-22,0,13,3.6],[30,-7,9,3],[44,3,8,3],[-31,-50,8,2.6]]){const m=[...Array(9)].map((_,i)=>{const q=i/9*6.283,k=.8+rnd()*.4;return[x+Math.cos(q)*a*k,y+Math.sin(q)*b*k]});shape(m,col(MOSS,.9),.7);shape(m.map(([X,Y])=>[x+(X-x)*.6+1.5,y+(Y-y)*.55-.6]),col(MOSS,1.25),0)}rock(53,13,8);rock(40,20,5);return 67}],
['Narrow waist',()=>{const o=OCT();prism({p:o,r0:57,h:9,v:.86});prism({y:-9,p:o,r0:49,r1:30,h:15,v:.95});prism({y:-24,p:o,r0:30,r1:28,h:5,b:GOLDS,v:.95});prism({y:-29,p:o,r0:28,r1:40,h:38,v:.98,face:keyed((k,at)=>{panel(at,.1,.05);rune(k,at,1.9,{tall:.18,wide:.22,mid:.42})})});const T=prism({y:-67,p:o,r0:46,h:8});edge(T,STONE,1.26);return 75}],
['Burgundy inlay',()=>{const o=OCT();prism({p:o,r0:58,h:9,v:.86});prism({y:-9,p:o,r0:50,r1:43,h:8,v:.95});prism({y:-17,p:o,r0:40,r1:38,h:36,v:.95,face:keyed((k,at,nx,v)=>{panel(at,.1,.06,'#0d0908',col(RED,.55+v*.55),.9);panel(at,.17,.1,GOLD[1],0,.9);rune(k,at,2,{dark:'#2a0a08'})})});prism({y:-53,p:o,r0:40,r1:50,h:7,v:.95});const T=prism({y:-60,p:o,r0:52,h:7});edge(T,STONE,1.26);return 67}],
['Little columns',()=>{const o=OCT();prism({p:o,r0:60,h:9,v:.86});prism({y:-9,p:o,r0:53,h:5,v:.95});prism({y:-14,p:o,r0:36,h:39,v:.78,face:keyed((k,at,nx)=>Math.abs(nx)<.3&&rune(k,at,2.1,{tall:.24}))});for(const[i,q]of o.entries())if(q[1]>.3){const x=q[0]*46,y=-14+q[1]*46*u,r=ring(12);prism({x,y,p:r,r0:7,h:4,b:PALE,v:.9,round:1});prism({x,y:y-4,p:r,r0:4.6,h:30,b:PALE,v:.92,round:1});ln([[x-4.6,y-4],[x-4.6,y-34]],ink,.9);ln([[x+4.6,y-4],[x+4.6,y-34]],ink,.9);prism({x,y:y-34,p:r,r0:4.8,r1:7.4,h:5,b:PALE,v:.95,round:1})}const T=prism({y:-53,p:o,r0:55,h:10});edge(T,STONE,1.26);return 63}],
['Square, on steps',()=>{const s=SQ(.36);prism({p:s,r0:73,h:7,v:.82});prism({y:-7,p:s,r0:62,h:7,v:.9});prism({y:-14,p:s,r0:51,h:7,v:.96});prism({y:-21,p:s,r0:42,r1:40,h:34,v:.95,face:keyed((k,at)=>{panel(at,.08,.08);rune(k,at,2.6,{tall:.25,wide:.17})},0)});prism({y:-55,p:s,r0:42,r1:53,h:6,v:.95});const T=prism({y:-61,p:s,r0:55,h:8});edge(T,STONE,1.26);return 69}],
['Golden ring',()=>{const o=OCT();prism({p:o,r0:57,h:9,v:.86});prism({y:-9,p:o,r0:49,r1:41,h:8,v:.95});prism({y:-17,p:o,r0:38,r1:36,h:36,v:.95,face:keyed((k,at)=>{panel(at,.12,.06);rune(k,at,2.2,{fill:'#ffe08a'})})});prism({y:-53,p:o,r0:37,r1:48,h:7,v:.95});const T=prism({y:-60,p:o,r0:52,h:8});edge(T,STONE,1.24);const e=(r,f,w)=>{c.beginPath();c.ellipse(0,-68,r,r*u,0,0,7);if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke()}else{c.fillStyle=f;c.fill()}};e(34,ink,7.2);e(34,GOLD[0],5.2);c.beginPath();c.ellipse(0,-68.8,34,34*u,0,3.5,5.6);c.strokeStyle=GOLD[2];c.lineWidth=1.8;c.stroke();e(30,col(STONE,.8),0);c.save();c.beginPath();c.ellipse(0,-68,30,30*u,0,0,7);c.clip();c.beginPath();c.ellipse(0,-65,30,30*u,0,0,7);c.fillStyle=col(STONE,1.05);c.fill();c.restore();return 67}],
];
// the picture of one, with the heavy line round the whole of it. k: pixels per unit
function picture(i,k){const X=110,Y=150,D=45,q=document.createElement('canvas');q.width=2*X*k;q.height=(Y+D)*k;c=q.getContext('2d');c.setTransform(k,0,0,k,X*k,Y*k);c.lineJoin=c.lineCap='round';let seed=i*31+rnd0;rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const top=LIST[i][1](),b=document.createElement('canvas');b.width=q.width;b.height=q.height;const o=b.getContext('2d'),sil=document.createElement('canvas');sil.width=q.width;sil.height=q.height;const s=sil.getContext('2d');s.drawImage(q,0,0);s.globalCompositeOperation='source-in';s.fillStyle=ink;s.fillRect(0,0,q.width,q.height);
 for(let a=0;a<32;a++)o.drawImage(sil,Math.cos(a/16*Math.PI)*2.3*k,Math.sin(a/16*Math.PI)*2.3*k);o.drawImage(q,0,0);return{pic:b,X,Y,D,top}}
// stands it on the game's canvas with its foot at x,y
function put(x,y,i,size=1,prize=-1){const p=picture(i,RES*size*1.3);oval(g,x-7*size,y+3,70*size,27*size,'#0006');g.drawImage(p.pic,x-p.X*size,y-p.Y*size,p.X*2*size,(p.Y+p.D)*size);
 if(prize>=0){g.save();g.translate(x,y-(p.top+38)*size);g.scale(1.25*size,1.25*size);loot(prize,0,0);g.restore()}}
return{LIST,put}})()
