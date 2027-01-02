// Ten variations of the pedestal the owner picked, without runes and with gold (earlier sets are in the commit history: ten designs in c6b5db4, ten rune stones in 6aad31e), drawn by `tools/draw.py pedestals`. The one they pick moves into the game; then this file can go.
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
// ---- turned shapes: a profile swept round a plan, smoothly shaded, so that edges can be round. Gold takes a sharper light than stone
// plan: 'oct', an octagon with soft corners, or 'round'
const reach=(a,plan)=>plan=='round'?1:.965/[0,45,90,135].reduce((t,n)=>t+Math.abs(Math.cos(a-n*Math.PI/180))**16,0)**(1/16);
const spot=(a,r,h,plan='oct')=>{const q=a*Math.PI/180,k=r*reach(q,plan);return[Math.cos(q)*k,-h+Math.sin(q)*k*u]}; // a point of the surface: 90 is the front, 0 the right
const LIGHT=[.5,.74,.42],HALF=[.3,.6,.74],toneOf=(m,nx,up,ny)=>{const d=nx*LIGHT[0]+up*LIGHT[1]+ny*LIGHT[2];if(m==GOLDS){const p=Math.max(0,nx*HALF[0]+up*HALF[1]+ny*HALF[2]);return .5+.5*Math.max(-.2,d)+.62*p**9}return .62+.62*Math.max(-.22,d)};
function turned(pts,{m=STONE,plan='oct',v=1,top=true,front=false}={}){const N=96,ang=[...Array(N)].map((_,i)=>i*360/N).filter(a=>!front||a<180);
 for(let j=0;j<pts.length-1;j++){const[r0,h0]=pts[j],[r1,h1]=pts[j+1],L=Math.hypot(r1-r0,h1-h0)||1,out=(h1-h0)/L,up=(r0-r1)/L,quads=[];
  for(const a of ang){const b=a+360/N,p=spot(a,100,0,plan),q=spot(b,100,0,plan),ex=q[0]-p[0],ey=(q[1]-p[1])/u,l=Math.hypot(ex,ey),nx=ey/l,ny=-ex/l;if(ny*out*.866+up*.5<=0)continue;quads.push([ny*out,a,b,nx*out,ny*out])}
  quads.sort((a,b)=>a[0]-b[0]);for(const[,a,b,nx,ny]of quads){const f=col(m,v*toneOf(m,nx,up,ny));shape([spot(a,r0,h0,plan),spot(b,r0,h0,plan),spot(b,r1,h1,plan),spot(a,r1,h1,plan)],f,.7,f)}}
 if(top){const[r,h]=pts.at(-1);if(r>1)shape([...Array(N)].map((_,i)=>spot(i*360/N,r,h,plan)),col(m,v*(m==GOLDS?1.02:1.1)),0)}}
const rim=(r,h,plan='oct',w=.8,f=ink,a=0,b=180)=>ln([...Array(49)].map((_,i)=>spot(a+(b-a)*i/48,r,h,plan)),f,w);
const arc=(r0,h0,r1,h1,out)=>[...Array(7)].map((_,i)=>{const t=i/6*Math.PI/2;return out?[r0+(r1-r0)*(1-Math.cos(t)),h0+(h1-h0)*Math.sin(t)]:[r0+(r1-r0)*Math.sin(t),h0+(h1-h0)*(1-Math.cos(t))]}); // a quarter turn, outwards or inwards
// a round gold moulding
const hoop=(r,h,t,plan='oct')=>{turned([...Array(11)].map((_,i)=>{const q=-Math.PI/2+i/10*Math.PI;return[r+Math.cos(q)*t,h+Math.sin(q)*t]}),{m:GOLDS,plan,top:false,front:true});rim(r+t*.35,h-t*.95,plan,.8);rim(r+t*.2,h+t,plan,.8)};
const ball=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);const q=c.createRadialGradient(x+r*.35,y-r*.4,r*.1,x,y,r*1.05);q.addColorStop(0,'#fff0bd');q.addColorStop(.35,GOLD[2]);q.addColorStop(.7,GOLD[0]);q.addColorStop(1,'#86561a');c.fillStyle=q;c.fill();c.strokeStyle=ink;c.lineWidth=.8;c.stroke()};
// ---- the stone itself: a soft octagon. Its foot, its slender shaft and its plate run into each other in hollows. R(h): how wide the shaft is at some height
const R=h=>31-3*(h-18)/48;
function foot(plan='oct',v=1){turned([[46,0],[48,1.6],[48.4,4],[48,6.2],[46,7.8],[43,8.2],...arc(40,8.6,31,18,false)],{plan,v:.95*v,top:false});rim(43.4,8.2,plan,.7)}
const shaft=(plan='oct')=>turned([[31,18],[28,66]],{plan,top:false});
function plate({plan='oct',m=STONE,bare=false}={}){turned([...arc(28,66,40,75,false).map(([r,h],i,a)=>{const t=i/6*Math.PI/2;return[28+12*(1-Math.cos(t)),66+9*Math.sin(t)]})],{plan,v:.92,top:false});rim(40,75,plan,.7);turned([[41,75],[43.6,76.2],[44.8,78.6],[44.8,80.4],[43.6,82.4],[41,83.4]],{plan,m});if(!bare)shape([...Array(96)].map((_,i)=>spot(i*3.75,38.5,83.4,plan)),col(m,m==GOLDS?1.12:1.17),0)}
const goldLine=(p,w)=>{ln(p,ink,w+1.5);ln(p,GOLD[0],w);ln(p.map(([x,y])=>[x+w*.14,y-w*.18]),GOLD[2],w*.35)};
const goldShape=(p,f=GOLD[0])=>shape(p,f,.9);
const on=(list,dr=.3)=>list.map(([a,h])=>spot(a,R(h)+dr,h)); // points on the shaft: where round it, and how high
// Ten variations of `Tall and slim`, the rune stone the owner picked: no runes, rounder edges, and gold worked into it somehow
const LIST=[
['Gold mouldings',()=>{foot();hoop(31.5,18.5,2.3);shaft();hoop(28.6,65.5,2.1);plate();hoop(44.2,79.6,1.9);return 83}],
['Mended with gold',()=>{foot();shaft();plate();for(const[p,w]of[[[[38,66],[52,57],[47,49],[66,41],[74,30],[69,23],[78,18]],1.7],[[[66,41],[88,44],[97,38],[112,41]],1.3],[[[112,66],[104,59],[112,52],[107,46]],1.3],[[[74,30],[90,27],[96,20]],1.1],[[[97,38],[104,30],[118,27],[126,18]],1.3]])goldLine(on(p),w);
  goldLine([spot(78,31,18),spot(80,35,11),spot(74,41,8.6),spot(77,48,6),spot(75,47.6,1)],1.6);goldLine([spot(126,31,18),spot(122,38,9.5),spot(128,48,6)],1.2);goldLine([spot(38,44.8,79),spot(40,42,83),[17,-88],[6,-84],[-5,-90],[-15,-87]],1.5);goldLine([[6,-84],[2,-75],spot(97,43,83),spot(99,45,79)],1.2);return 83}],
['Gilded plate',()=>{foot();shaft();hoop(28.8,65,1.7);plate({m:GOLDS});rim(38.5,83.4,'oct',.7,'#a8731d',0,360);return 83}],
['Poured gold',()=>{foot();shaft();plate();const N=64,e=i=>{const a=i/N*180;return spot(a,44.9,80.5)},drop=[[10,5],[24,15],[37,7],[52,25],[66,10],[80,33],[95,13],[109,21],[124,8],[139,17],[156,6],[170,9]],low=a=>{let d=1.5;for(const[q,l]of drop){const k=Math.abs(a-q)/5.2;if(k<1)d=Math.max(d,l*Math.sqrt(1-k**4))}return d};
  const back=[...Array(33)].map((_,i)=>spot(180+i/32*180,39+1.4*Math.sin(i*.55+1),83.2)),front=[...Array(181)].map((_,a)=>{const[x,y]=spot(a,44.9,80.5),l=low(a);return[x-(l>12?(l-12)*.0:0),y+l]});
  goldShape([...back,...front],GOLD[0]);const g2=[...Array(64)].map((_,i)=>spot(i/64*360,37+1.3*Math.sin(i*.45),83.6));shape(g2,'#f0bd57',0);c.beginPath();c.ellipse(9,-90,15,4.6,-.12,0,7);c.fillStyle='#ffe6a4';c.fill();
  for(const[a,l]of drop)if(l>6){const[x,y]=spot(a,44.9,80.5);ln([[x+1.1,y+1],[x+1.1,y+l-3.2]],'#ffe6a4',1.1);ln([[x-1.6,y+2],[x-1.5,y+l-2.6]],'#a8731d',1)}return 83}],
['Gold ribbon',()=>{foot();shaft();for(const s of[-1,0,1]){const at=q=>27+s*22+q/180*17,lo=[],hi=[];for(let q=0;q<=180;q+=5){const h=at(180-q);lo.push([q,Math.max(18.4,Math.min(65.6,h-3.4))]);hi.push([q,Math.max(18.4,Math.min(65.6,h+3.4))])}if(hi.every((p,i)=>p[1]-lo[i][1]<.1))continue;
   for(let i=0;i<lo.length-1;i++){const q=lo[i][0]*Math.PI/180,f=col(GOLDS,toneOf(GOLDS,Math.cos(q),0,Math.sin(q)));shape(on([lo[i],lo[i+1],hi[i+1],hi[i]],1),f,.5,f)}ln(on(lo,1),ink,.9);ln(on(hi,1),ink,.9)}hoop(31.4,18.3,1.6);hoop(28.5,66,1.6);plate();return 83}],
['Golden flutes',()=>{const P='round';foot(P);shaft(P);for(const a of[12,34,56,78,102,124,146,168]){const w=6.2,p=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI;p.push([a+w*Math.cos(t),60+3.2*Math.sin(t)])}for(let i=0;i<=12;i++){const t=Math.PI+i/12*Math.PI;p.push([a+w*Math.cos(t),25+3.2*Math.sin(t)])}const q=Math.cos(a*Math.PI/180),sh=p.map(([b,h])=>spot(b,R(h)+.2,h,P));shape(sh,col(GOLDS,.74+.3*q),.9);ln([spot(a-w*.45,R(60),60,P),spot(a-w*.45,R(25),25,P)],'#ffe6a4c0',1.1);ln([spot(a+w*.55,R(61),61,P),spot(a+w*.55,R(25),25,P)],'#8a5a18',1.1)}hoop(28.6,66,1.7,P);plate({plan:P});return 83}],
['On golden feet',()=>{for(const a of[200,340])ball(...spot(a,38,5),7);c.save();c.translate(0,-9);foot();shaft();hoop(30,31,1.8);hoop(29.6,36,1.8);plate();c.restore();for(const a of[18,162,64,116])ball(...spot(a,40,4.5),7.4);return 92}],
['Golden vine',()=>{foot();shaft();const leaf=([x,y],[X,Y],d,L)=>{const t=Math.atan2(Y-y,X-x)+d*1.05,pt=(a,b)=>[x+Math.cos(t)*a*L/10-Math.sin(t)*b*L/10,y+Math.sin(t)*a*L/10+Math.cos(t)*b*L/10];goldShape([pt(0,0),pt(2.2,3.2),pt(5,4),pt(8,2.3),pt(10.4,0),pt(8,-2.3),pt(5,-4),pt(2.2,-3.2)]);shape([pt(1,0),pt(3,-2.6),pt(5.4,-3.1),pt(9.6,0)],GOLD[2],0);ln([pt(0,0),pt(8.5,0)],'#8a5a18',.8)};
  for(const h0 of[12,37]){const path=[];for(let i=0;i<=40;i++){const t=i/40;path.push([176-172*t,Math.max(19,Math.min(66,h0+t*25+Math.sin(t*12)*2.6))])}const p=on(path,1);goldLine(p,2.2);[4,10,16,22,28,34].forEach((i,n)=>leaf(p[i],p[i+2],n%2?-1:1,11.5-Math.abs(i-19)*.17))}
  hoop(31.3,18.2,1.6);plate();return 83}],
['Seal of the bull',()=>{foot();shaft();plate();const X=0,Y=-43+R(43)*.5*.965,r=12.5;c.beginPath();c.arc(X,Y,r,0,7);const q=c.createLinearGradient(X-r,Y+r,X+r,Y-r);q.addColorStop(0,'#94611b');q.addColorStop(.5,GOLD[0]);q.addColorStop(.72,'#ffe09a');q.addColorStop(1,GOLD[0]);c.fillStyle=q;c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();c.beginPath();c.arc(X,Y,r-2.3,0,7);c.strokeStyle='#8a5a18';c.lineWidth=.9;c.stroke();
  const H=[[0,7.6],[2.5,6.6],[3.2,3],[4.6,-.6],[6.1,-1.6],[4.9,-2.9],[3.4,-2.5],[3.9,-3.7],[7.4,-4.4],[8.4,-7.4],[5.6,-6],[2.7,-5.2]],bull=[...H,...H.slice(1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>[X+x,Y+y+.6]);shape(bull,'#3a2410',0);
  hoop(31.4,18.4,1.7);hoop(28.6,65.6,1.7);return 83}],
['Golden leaves',()=>{foot();hoop(31.4,18.4,1.9);shaft();plate();for(const[row,list]of[[0,[0,26,52,78,102,128,154,180]],[1,[13,39,65,90,115,141,167]]])for(const a of list){const b=row?39:33,t=row?66:59,w=row?12:13,out=row?4:6,side=Math.cos(a*Math.PI/180),base=d=>spot(a+d,R(b)+.5,b),mid=d=>spot(a+d,R(b+12)+2.5,b+12),tip=spot(a,R(t)+out,t);
   const leaf=[base(-w*.62),mid(-w),tip,mid(w),base(w*.62)];c.beginPath();c.moveTo(...leaf[0]);c.quadraticCurveTo(...leaf[1],...leaf[2]);c.quadraticCurveTo(...leaf[3],...leaf[4]);c.closePath();c.fillStyle=col(GOLDS,(row?.98:.78)+.22*side);c.fill();c.strokeStyle=ink;c.lineWidth=.9;c.stroke();ln([base(0),mid(0),[tip[0],tip[1]+3]],'#8a5a18',.9);ln([base(w*.25),mid(w*.34)],'#ffe6a4',1)}
  for(let a=0;a<180;a+=6){const q=(a+3)*Math.PI/180,f=col(GOLDS,toneOf(GOLDS,Math.cos(q),0,Math.sin(q)));shape([spot(a,R(31)+1.6,29.5),spot(a+6,R(31)+1.6,29.5),spot(a+6,R(31)+1.6,33.5),spot(a,R(31)+1.6,33.5)],f,.5,f)}rim(R(31)+1.6,29.5);rim(R(31)+1.6,33.5);
  turned([[41,75],[43.6,76.2],[44.8,78.6],[44.8,80.4],[43.6,82.4],[41,83.4]]);rim(41,75.2,'oct',.8);shape([...Array(96)].map((_,i)=>spot(i*3.75,38.5,83.4)),col(STONE,1.17),0);return 83}],
];
// the picture of one, with the heavy line round the whole of it. k: pixels per unit
function picture(i,k){const X=110,Y=150,D=45,q=document.createElement('canvas');q.width=2*X*k;q.height=(Y+D)*k;c=q.getContext('2d');c.setTransform(k,0,0,k,X*k,Y*k);c.lineJoin=c.lineCap='round';let seed=i*31+rnd0;rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const top=LIST[i][1](),b=document.createElement('canvas');b.width=q.width;b.height=q.height;const o=b.getContext('2d'),sil=document.createElement('canvas');sil.width=q.width;sil.height=q.height;const s=sil.getContext('2d');s.drawImage(q,0,0);s.globalCompositeOperation='source-in';s.fillStyle=ink;s.fillRect(0,0,q.width,q.height);
 for(let a=0;a<32;a++)o.drawImage(sil,Math.cos(a/16*Math.PI)*2.3*k,Math.sin(a/16*Math.PI)*2.3*k);o.drawImage(q,0,0);return{pic:b,X,Y,D,top}}
// stands it on the game's canvas with its foot at x,y
function put(x,y,i,size=1,prize=-1){const p=picture(i,RES*size*1.3);oval(g,x-7*size,y+3,70*size,27*size,'#0006');g.drawImage(p.pic,x-p.X*size,y-p.Y*size,p.X*2*size,(p.Y+p.D)*size);
 if(prize>=0){g.save();g.translate(x,y-(p.top+38)*size);g.scale(1.25*size,1.25*size);loot(prize,0,0);g.restore()}}
return{LIST,put}})()
