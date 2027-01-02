// Ten designs for the pedestal, drawn by `tools/draw.py pedestals`. The one the owner picks moves into the game; then this file can go.
// Each is drawn with the middle of its foot at 0,0 and returns how high its top is. u is the camera's squeeze of everything that lies flat.
(() => {
const u=.5,ink='#0d0908',rnd0=7;
const col=(b,v)=>`rgb(${b.map(q=>Math.max(0,Math.min(255,q*v))|0)})`,STONE=[176,160,146],PALE=[206,196,182],DARKST=[122,114,118],WOOD=[138,98,64],BRICK=[168,148,118],RED=[150,28,36],GOLD=['#e0ab45','#b98328','#f6cd6e'];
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
// a thick tapering limb along a curve, with a lit and a shaded side
function limb(pts,w,b,v=1){const q=[];for(let i=0;i<=22;i++){const t=i/22,k=1-t;q.push([0,1].map(d=>k*k*k*pts[0][d]+3*k*k*t*pts[1][d]+3*k*t*t*pts[2][d]+t*t*t*pts[3][d]))}
 const nrm=q.map((_,i)=>{const a=q[Math.max(0,i-1)],e=q[Math.min(22,i+1)],L=Math.hypot(e[0]-a[0],e[1]-a[1])||1;return[-(e[1]-a[1])/L,(e[0]-a[0])/L]}),W=i=>w(i/22),off=k=>q.map((p,i)=>[p[0]+nrm[i][0]*W(i)*k,p[1]+nrm[i][1]*W(i)*k]),L=off(1),R=off(-1);
 const right=L.reduce((a,p)=>a+p[0],0)-L.reduce((a,p)=>a+p[1]*.6,0)>R.reduce((a,p)=>a+p[0],0)-R.reduce((a,p)=>a+p[1]*.6,0)?1:-1;
 const out=[...L,...R.slice().reverse()];shape(out,col(b,v*.86),0);shape([...off(right),...off(right*.25).reverse()],col(b,v*1.08),0);shape([...off(-right),...off(-right*.5).reverse()],col(b,v*.6),0);shape(out,0,.9);return{off,q}}
const rune=(key,at,w)=>{for(const[f,k]of[['#1c0f06',w*1.7],[GOLD[0],w]])for(const r of RUNES[key]){const p=[];for(let i=0;i<r.length;i+=2)p.push(at(.5+r[i]*.26,.5-r[i+1]*-.24*-1));ln(p,f,k)}};

const LIST=[
['Living rock',()=>{prism({p:ring(8,.3,.22),r0:60,r1:49,h:15,v:.84,split:.6});const q=ring(7,.5,.2);prism({y:-15,p:q,r0:46,r1:36,h:24,v:.94,split:.9});const T=prism({y:-39,p:q,r0:36,r1:43,h:20,v:1,split:.9});edge(T,STONE,1.24);crack(-14,-34,2,7);rock(-54,8,12);rock(-38,18,8);rock(56,10,10);return 59}],
['Stacked slabs',()=>{let y=0;[[57,14,-2,.8],[47,12,5,.95],[52,13,-4,.88],[41,11,3,1],[48,12,0,.95]].forEach(([r,h,x,v],i)=>{const T=prism({x,y,p:ring(8,i*1.3,.18),r0:r,r1:r*.96,h,v,b:i%2?STONE:[166,150,142],split:.5});y-=h;if(i==4)edge(T,STONE,1.2)});return 62}],
['Rune stone',()=>{const o=ring(8,Math.PI/8);prism({p:o,r0:58,h:9,v:.86});prism({y:-9,p:o,r0:50,r1:42,h:8,v:.95});const keys=['ansuz','raidho','gebo','kenaz'];let k=0;prism({y:-17,p:o,r0:38,r1:36,h:36,v:.95,face:(at,i,nx)=>{const key=keys[k++%4];shape([at(.12,.06),at(.88,.06),at(.88,.94),at(.12,.94)],0,.7,'#0d090870');if(Math.abs(nx)<.8)rune(key,at,1.9)}});prism({y:-53,p:o,r0:38,r1:49,h:7,v:.95});const T=prism({y:-60,p:o,r0:51,h:7,v:1});edge(T,STONE,1.26);return 67}],
['Broken column',()=>{const s=ring(4,Math.PI/4+.32);prism({p:s,r0:68,h:9,b:PALE,v:.84});const o=ring(36);prism({y:-9,p:o,r0:46,r1:46,h:7,b:PALE,v:.9,round:1});prism({y:-16,p:o,r0:42,r1:38,h:5,b:PALE,v:.98,round:1});
  const f=ring(40);prism({y:-21,p:f,r0:35,r1:33,h:39,b:PALE,v:.95,round:1,face:(at,i,nx,k)=>{if(i%2)shape([at(0,.05),at(1,.05),at(1,.97),at(0,.97)],col(PALE,k*.8),0)}});
  const T=prism({y:-60,p:ring(13,.2,.1),r0:34,r1:33,h:2,b:PALE,v:1,top:1.12});edge(T,PALE,1.18);shape([[-34,-62],[-33,-46],[-27,-41],[-22,-47],[-17,-42],[-13,-47.5],[-22,-50],[-30,-56]],col(PALE,.5),.9);crack(10,-46,2,8);
  prism({x:55,y:17,p:ring(9,.4,.16),r0:17,r1:15,h:12,b:PALE,v:.9,split:.3});rock(-58,18,7,PALE);rock(34,27,5,PALE);return 62}],
['Brick pillar',()=>{const s=ring(4,Math.PI/4+.42);prism({p:s,r0:62,h:10,b:BRICK,v:.84});let y=-10;for(let r=0;r<4;r++){const w=[.5,.28,.55,.33][r];prism({y,p:s,r0:49,h:11,b:BRICK,v:.92,face:(at,i,nx,k)=>{const cut=[0,w,Math.min(1,w+.5),1];for(let j=0;j<3;j++)if(cut[j+1]>cut[j])shape([at(cut[j],0),at(cut[j+1],0),at(cut[j+1],1),at(cut[j],1)],col(BRICK,k*(.84+rnd()*.3)),.9)}});y-=11}
  prism({y,p:s,r0:54,r1:61,h:5,b:BRICK,v:.95});const T=prism({y:y-5,p:s,r0:62,h:8,b:BRICK,v:1.02});edge(T,BRICK,1.28);return 67}],
['Draped altar',()=>{const b=[[1,.62],[-1,.62],[-1,-.62],[1,-.62]].map(q=>q);prism({p:b,r0:60,h:9,v:.84});prism({y:-9,p:b,r0:51,h:40,v:.92,face:at=>{shape([at(.04,.08),at(.96,.08),at(.96,.94),at(.04,.94)],0,.7,'#0d090880')}});const T=prism({y:-49,p:b,r0:58,h:9,v:1});edge(T,STONE,1.24);
  const F=.62*58*u,w=31,top=-58;shape([[-w,top-F],[w,top-F],[w,top+F],[-w,top+F]],col(RED,1.15),.9);
  const hem=[[w,top+F],[w+1,-12],[w*.5,-10],[0,-12.5],[-w*.5,-10],[-w-1,-12],[-w,top+F]];shape(hem,col(RED,.88),.9);for(const[a,d]of[[-24,.62],[-4,.68],[13,.66]])shape([[a,top+F+1],[a+5,top+F+1],[a+7,-12],[a-1,-12]],col(RED,d),0);
  for(let i=-15;i<=15;i++){const x=i*2.1;ln([[x,-11.5],[x+(rnd()-.5),-5-rnd()*1.5]],'#1c1206',2.2);ln([[x,-11.5],[x+(rnd()-.5),-5.5]],GOLD[rnd()*3|0],1.2)}
  for(const d of[-1,1]){ln([[d*(w-4),top-F+1],[d*(w-4),top+F],[d*(w-3.5),-12]],GOLD[0],2.2);ln([[d*(w-7.5),top-F+1],[d*(w-7.5),top+F],[d*(w-7),-12]],GOLD[1],.8)}ln([[-w,-15],[-w*.5,-13],[0,-15.5],[w*.5,-13],[w,-15]],GOLD[0],2.4);
  const E=(s,t)=>[(s-.5)*26,-41+(t)*24];for(const r of RUNES.mannaz||RUNES.uruz){const p=[];for(let i=0;i<r.length;i+=2)p.push([r[i]*8.5,-29+r[i+1]*6.6]);ln(p,'#2a0a08',4.2);ln(p,GOLD[0],2.5)}ln([[-w,top+F],[w,top+F]],'#0d0908',.9);return 58}],
['Bull of the maze',()=>{const o=ring(8,Math.PI/8);const BONE=[214,198,166];
  for(const d of[-1,1])limb([[d*34,-46],[d*74,-46],[d*78,-84],[d*52,-112]],t=>9.5*(1-t)**.8+.6,BONE,.95);
  prism({p:o,r0:56,h:9,b:DARKST,v:.9});prism({y:-9,p:o,r0:46,r1:42,h:40,b:DARKST,v:1});for(const d of[-1,1])shape([[d*34,-54],[d*44,-51],[d*44,-38],[d*34,-36]],GOLD[1],.9);
  const T=prism({y:-49,p:o,r0:44,r1:50,h:10,b:DARKST,v:1.06});edge(T,DARKST,1.34);
  // the skull on the front
  const sk=[[0,-44],[12,-43],[17,-35],[13,-28],[9,-21],[9,-11],[5,-6],[-5,-6],[-9,-11],[-9,-21],[-13,-28],[-17,-35],[-12,-43]].map(([x,y])=>[x*1.05,y+4]);shape(sk,col(BONE,.92),1.1);shape([...sk.slice(7,13),sk[0]],col(BONE,.72),0);shape(sk,0,1.1);
  for(const d of[-1,1]){shape([[d*5,-29],[d*13,-32],[d*11,-25],[d*7,-23.5]],'#1a100c',.6);shape([[d*1.5,-9],[d*5,-11],[d*4.5,-6.5]],'#1a100c',.4)}crack(1,-39,.4,4,3);return 59}],
['Ancient roots',()=>{const r=[[-62,6,-20],[-40,22,-12],[64,8,20],[38,24,12],[2,28,0]];for(const[x,y,s]of[[-52,-12,-16],[54,-10,16]])limb([[s,-50],[s*.9,-20],[x*.6,-8],[x,y]],t=>12*(1-t)+1.4,WOOD,.72);
  shape([[-30,-54],[-24,-30],[-27,6],[0,16],[27,6],[24,-30],[30,-54]],col(WOOD,.72),0);for(const[x,y,s]of r){const l=limb([[s,-55],[s*.6,-22],[x*.62,y-14],[x,y]],t=>14*(1-t)**.9+1.3,WOOD,1);ln(l.off(.2).slice(2,15),'#2a180c90',.7);ln(l.off(-.35).slice(4,18),'#2a180c70',.6)}
  const q=ring(14,.1,.13),T=prism({y:-52,p:q,r0:39,r1:43,h:10,b:WOOD,v:.9,split:.4});shape(T.map(p=>mix2(p,[0,-62],.1)),col([206,164,112],1),.7);for(const k of[.3,.5,.68,.84])shape(T.map(p=>mix2(p,[-3,-61],k)),0,.6,'#6a431f');return 62}],
["Giant's hand",()=>{const p=ring(8,.2,.2);prism({p,r0:50,r1:40,h:9,v:.8,split:.6});
  // fingers stand up behind the treasure, the thumb beside it
  for(const[x,tx,ty,w]of[[-33,-53,-112,9.6],[-13,-20,-136,10.8],[9,15,-138,11],[30,49,-120,10]]){const l=limb([[x*.8,-44],[x*1.5,-70],[tx*1.22,ty+34],[tx,ty]],t=>w*(1-.2*t)*(t>.93?Math.sqrt(Math.max(0,1-((t-.93)/.075)**2)):1)*(1+.07*Math.cos(t*17)),STONE,.9);for(const j of[8,14])ln([l.off(.8)[j],l.off(-.8)[j]],'#1a121090',.8)}
  {const l=limb([[26,-42],[62,-40],[76,-58],[68,-88]],t=>11.5*(1-.22*t)*(t>.9?Math.sqrt(Math.max(0,1-((t-.9)/.105)**2)):1),STONE,1);ln([l.off(.8)[13],l.off(-.8)[13]],'#1a121090',.8)}
  shape([[-22,-8],[-20,-22],[-36,-42],[-41,-54],[0,-40],[42,-54],[35,-40],[20,-22],[23,-8],[0,0]],col(STONE,.82),.9);shape([[-22,-8],[-20,-22],[-36,-42],[-41,-54],[-22,-46],[-9,-24],[-10,-4]],col(STONE,.56),0);shape([[42,-54],[35,-40],[20,-22],[23,-8],[13,-5],[12,-24],[26,-45]],col(STONE,1.02),0);shape([[-22,-8],[-20,-22],[-36,-42],[-41,-54],[0,-40],[42,-54],[35,-40],[20,-22],[23,-8],[0,0]],0,.9);
  const T=ring(18,0,.05).map(q=>[q[0]*42,-54+q[1]*42*u*.9]);shape(T,col(STONE,1.1),.9);shape(T.map(q=>mix2(q,[4,-55],.3)),col(STONE,1),0);ln([[-30,-50],[-10,-45],[14,-48]],'#1a121080',.8);ln([[-22,-60],[0,-56],[26,-60]],'#1a121080',.8);
  crack(-6,-32,2,6);rock(-50,10,8);rock(46,13,7);return 55}],
['Crystal bed',()=>{const V=[146,92,190];const gem=(x,y,a,L,r,v=1)=>{c.save();c.translate(x,y);c.rotate(a);const X=[-r,-r*.25,r*.55,r],hy=[0,2,2,0];[[0,1,.55],[1,2,.95],[2,3,1.3]].forEach(([i,j,k])=>{shape([[X[i],hy[i]],[X[j],hy[j]],[X[j],-L],[X[i],-L]],col(V,k*v),.7);shape([[X[i],-L],[X[j],-L],[r*.12,-L-r*1.5]],col(V,k*v*1.18),.7)});ln([[r*.72,-3],[r*.72,-L*.8]],'#f0d8ffb0',1.1);c.restore()};
  for(const[x,y,a,L,r]of[[-40,-14,-.42,52,8],[42,-14,.46,50,8],[-26,-18,-.2,58,7],[28,-18,.2,54,7]])gem(x,y,a,L,r,.8);
  prism({p:ring(9,.2,.18),r0:54,r1:47,h:16,b:DARKST,v:.92,split:.7});const q=ring(8,.5,.14);prism({y:-16,p:q,r0:38,r1:33,h:24,b:DARKST,v:1,split:.8});const T=prism({y:-40,p:q,r0:35,r1:42,h:15,b:DARKST,v:1.08,split:.6});edge(T,DARKST,1.36);
  for(const[x,y,a,L,r]of[[-46,2,-.62,30,8],[-32,10,-.26,26,7.5],[-15,15,-.1,14,5],[49,2,.66,28,8],[35,11,.3,30,8],[18,16,.12,13,5]])gem(x,y,a,L,r);return 55}],
];
// the picture of one, with the heavy line round the whole of it. k: pixels per unit
function picture(i,k){const X=110,Y=150,D=45,q=document.createElement('canvas');q.width=2*X*k;q.height=(Y+D)*k;c=q.getContext('2d');c.setTransform(k,0,0,k,X*k,Y*k);c.lineJoin=c.lineCap='round';let seed=i*31+rnd0;rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const top=LIST[i][1](),b=document.createElement('canvas');b.width=q.width;b.height=q.height;const o=b.getContext('2d'),sil=document.createElement('canvas');sil.width=q.width;sil.height=q.height;const s=sil.getContext('2d');s.drawImage(q,0,0);s.globalCompositeOperation='source-in';s.fillStyle=ink;s.fillRect(0,0,q.width,q.height);
 for(let a=0;a<32;a++)o.drawImage(sil,Math.cos(a/16*Math.PI)*2.3*k,Math.sin(a/16*Math.PI)*2.3*k);o.drawImage(q,0,0);return{pic:b,X,Y,D,top}}
// stands it on the game's canvas with its foot at x,y
function put(x,y,i,size=1,prize=-1){const p=picture(i,RES*size*1.3);oval(g,x-7*size,y+3,70*size,27*size,'#0006');g.drawImage(p.pic,x-p.X*size,y-p.Y*size,p.X*2*size,(p.Y+p.D)*size);
 if(prize>=0){g.save();g.translate(x,y-(p.top+38)*size);g.scale(1.25*size,1.25*size);loot(prize,0,0);g.restore()}}
return{LIST,put}})()
