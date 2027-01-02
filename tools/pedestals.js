// The pedestal the owner picked, with gold mouldings and a burgundy velvet mat: ten variations of the mat, drawn by `tools/draw.py pedestals`. Earlier sets are in the commit history: ten designs in c6b5db4, ten rune stones in 6aad31e, ten ways to use gold in 411da9f. The one they pick moves into the game; then this file can go.
// Each is drawn with the middle of its foot at 0,0 and returns how high its top is. u is the camera's squeeze of everything that lies flat.
(() => {
const u=.5,ink='#0d0908',rnd0=7;
const col=(b,v)=>`rgb(${b.map(q=>Math.max(0,Math.min(255,q*v))|0)})`,STONE=[176,160,146],PALE=[206,196,182],DARKST=[122,114,118],WOOD=[138,98,64],BRICK=[168,148,118],RED=[150,28,36],GOLD=['#e0ab45','#b98328','#f6cd6e'],GOLDS=[236,178,72];
const mix2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
let c,rnd;
const shape=(p,f,w=.9,s=ink)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const ln=(p,s=ink,w=.9)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=s;c.lineWidth=w;c.stroke()};
const ring=(n,rot=0,jit=0)=>Array.from({length:n},(_,i)=>{const a=rot+i/n*Math.PI*2,k=1+(rnd()-.5)*jit;return[Math.cos(a)*k,Math.sin(a)*k]});
// ---- turned shapes: a profile swept round a plan, smoothly shaded, so that edges can be round. Gold takes a sharper light than stone
// plan: 'oct', an octagon with soft corners, or 'round'
const reach=(a,plan)=>plan=='round'?1:plan=='mat'?.94/[0,45,90,135].reduce((t,n)=>t+Math.abs(Math.cos(a-n*Math.PI/180))**60,0)**(1/60):.965/[0,45,90,135].reduce((t,n)=>t+Math.abs(Math.cos(a-n*Math.PI/180))**16,0)**(1/16);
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
const goldLine=(p,w)=>{ln(p,'#2a0a0c',w+1.1);ln(p,GOLD[0],w);ln(p.map(([x,y])=>[x+w*.14,y-w*.18]),GOLD[2],w*.35)};
const goldShape=(p,f=GOLD[0])=>shape(p,f,.8);
// ---- the mat: burgundy velvet, an octagon three quarters as wide as the plate. TOP: how high it lies, MR: how far its corners are from the middle
const WIDE=44.8*.75,TOP=83.4,loop=(r,h=TOP+1.8,n=96)=>[...Array(n+1)].map((_,i)=>spot(i*360/n,r,h,'mat')),corner=i=>22.5+i*45;
function mat({r=WIDE,thick=1.8,puff=0}={}){const h=TOP+thick,low=loop(r,TOP),hi=loop(r,h);shape(low.map(([x,y])=>[x-1.6,y+1.6]),'#00000050',0);
 if(puff)turned([[r*.96,TOP],[r*1.02,TOP+thick*.35],[r,TOP+thick*.7],[r*.9,h]],{m:[150,30,46],plan:'mat',v:.9,top:false});else{shape(low,'#4a0c17',.9);}
 const k=puff?.9:1,top=loop(r*k,h);shape(top,'#8d1a2e',puff?0:.9);c.save();shape(top,0,0);c.clip();const m=-h;
 // velvet is dark where one looks straight into it and light where it turns away, and its nap is brushed in patches
 const g1=c.createRadialGradient(-4,m+3,4,0,m,r*1.05);g1.addColorStop(0,'#64101f');g1.addColorStop(.55,'#84172b');g1.addColorStop(.85,'#a92b42');g1.addColorStop(1,'#bb4055');c.fillStyle=g1;c.save();c.translate(0,m);c.scale(1,u);c.translate(0,-m);c.fillRect(-60,m-60,120,120);c.restore();
 for(let i=0;i<9;i++){const a=rnd()*6.3,d=Math.sqrt(rnd())*r*.8;c.save();c.translate(Math.cos(a)*d,m+Math.sin(a)*d*u);c.rotate((rnd()-.5)*.7);c.beginPath();c.ellipse(0,0,5+rnd()*8,1.6+rnd()*2.2,0,0,7);c.fillStyle=rnd()<.5?'#4c0b182e':'#d0566a26';c.fill();c.restore()}
 for(let i=0;i<150;i++){const a=rnd()*6.3,d=Math.sqrt(rnd())*r,x=Math.cos(a)*d,y=m+Math.sin(a)*d*u;ln([[x,y],[x+.9,y-.5]],rnd()<.5?'#4c0b1855':'#d0607048',.5)}
 const g2=c.createLinearGradient(-r,m+r*u,r,m-r*u);g2.addColorStop(0,'#2a040c66');g2.addColorStop(.5,'#2a040c00');g2.addColorStop(1,'#ff9aa020');c.fillStyle=g2;c.fillRect(-60,m-40,120,80);c.restore()}
const piping=(w=1.9,r=WIDE,h=TOP+1.7)=>goldLine(loop(r,h),w);
// a little fringe or a tassel hanging over the edge of the mat onto the stone
const threads=(a,n,len,r=WIDE)=>{for(let i=0;i<n;i++){const q=a+(i/(n-1)-.5)*41.5,p=spot(q,r+.3,TOP+1,'mat'),e=spot(q+(rnd()-.5)*1.4,r+len*(.9+rnd()*.2),TOP-.2,'mat');ln([p,e],'#3a1c08',2);ln([p,e],GOLD[rnd()*3|0],1.05)}};
const tassel=(a,len=9)=>{const p=spot(a,WIDE,TOP+1.2,'mat'),q=spot(a,WIDE+3.6,TOP,'mat'),dx=(q[0]-p[0])/3.6,dy=(q[1]-p[1])/3.6;goldLine([p,q],1.4);for(let i=-2;i<=2;i++){const e=[q[0]+dx*len*.75-dy*i*1.35,q[1]+dy*len*.75+dx*i*.85+Math.max(0,dy)*1.5];ln([q,e],'#3a1c08',2.3);ln([q,e],GOLD[(i+5)%3],1.3)}ball(q[0],q[1],1.9)};
const base=()=>{foot();hoop(31.5,18.5,2.3);shaft();hoop(28.6,65.5,2.1);plate();hoop(44.2,79.6,1.9)};
const flatAt=(x,y)=>[x,-(TOP+1.8)+y*u]; // a point lying on the mat
const LIST=[
['Piped edge',()=>{base();mat();piping(2.1);return 85}],
['Inner line',()=>{base();mat();goldLine(loop(WIDE*.84),1.5);goldLine(loop(WIDE*.75),.7);return 85}],
['Fringe',()=>{base();mat();for(let i=0;i<8;i++)threads(i*45,15,5.2);piping(1.5);return 85}],
['Eight tassels',()=>{base();mat();for(const i of[5,4,6,3,7,2,0,1])tassel(corner(i));piping(1.6);return 85}],
['Labyrinth border',()=>{base();mat();const a=.93,b=.68;goldLine(loop(WIDE*a),.9);goldLine(loop(WIDE*b),.9);for(let i=0;i<8;i++)for(const d of[-11.2,0,11.2]){const q=i*45+d,w=4.6,P=(t,r)=>spot(q+t*w,WIDE*r,TOP+1.8,'mat');ln([P(-1,.72),P(-1,.89),P(.9,.89),P(.9,.76),P(-.15,.76),P(-.15,.825),P(.35,.825)],GOLD[2],.95)}return 85}],
['Gold corners',()=>{base();mat();for(let i=0;i<8;i++){const q=corner(i),P=(t,r)=>spot(q+t,WIDE*r,TOP+1.8,'mat');goldShape([P(-11,.99),P(-5.5,.99),P(0,1),P(5.5,.99),P(11,.99),P(5,.86),P(0,.66),P(-5,.86)]);const[x,y]=P(0,.86);c.beginPath();c.ellipse(x,y,1.5,.95,0,0,7);c.fillStyle='#7c1528';c.fill()}goldLine(loop(WIDE),1);return 85}],
['Eight-pointed star',()=>{base();mat();piping(1.3);const P=(a,r)=>spot(a,WIDE*r,TOP+1.8,'round');for(let i=0;i<8;i++){const a=corner(i);shape([P(a,.84),P(a+22.5,.4),P(a,0)],GOLD[1],.5,'#3a1408');shape([P(a,.84),P(a-22.5,.4),P(a,0)],GOLD[2],.5,'#3a1408')}return 85}],
['Quilted, with studs',()=>{base();mat({thick:2.6});c.save();shape(loop(WIDE*.95,TOP+2.6),0,0);c.clip();for(let i=-6;i<=6;i++)for(const d of[-1,1])for(const[o,f,w]of[[0,'#3f0814',1.5],[-.8,'#c04a5e80',.7]])ln([flatAt(i*11-60*d,-60+o),flatAt(i*11+60*d,60+o)],f,w);c.restore();for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if((i+j)%2==0){const X=i*5.5,Y=j*5.5;if(Math.hypot(X,Y)<WIDE*.82){const[x,y]=flatAt(X,Y);c.beginPath();c.ellipse(x,y-.5,1.5,1.1,0,0,7);c.fillStyle=GOLD[0];c.fill();c.strokeStyle='#2a0a0c';c.lineWidth=.6;c.stroke();c.beginPath();c.arc(x+.4,y-.9,.5,0,7);c.fillStyle='#fff0bd';c.fill()}}goldLine(loop(WIDE,TOP+2.4),1.7);return 86}],
['Seal of the bull',()=>{base();mat();piping(1.5);goldLine([...Array(61)].map((_,i)=>spot(i*6,WIDE*.7,TOP+1.8,'round')),1);const H=[[0,7.6],[2.5,6.6],[3.2,3],[4.6,-.6],[6.1,-1.6],[4.9,-2.9],[3.4,-2.5],[3.9,-3.7],[7.4,-4.4],[8.4,-7.4],[5.6,-6],[2.7,-5.2]];goldShape([...H,...H.slice(1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>flatAt(x*2.15,y*2.5+1)));return 85}],
['Plump cushion',()=>{base();mat({thick:7,puff:1});goldLine(loop(WIDE*1.01,TOP+3.2).slice(0,49),1.9);for(const i of[3,0,2,1])tassel(corner(i),8);const[x,y]=[0,-(TOP+6.4)];for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;ln([[x+Math.cos(a)*2.4,y+Math.sin(a)*1.3],[x+Math.cos(a)*9,y+Math.sin(a)*4.6]],'#4c0b18a0',1)}ball(x,y,2.3);return 91}],
];
// the picture of one, with the heavy line round the whole of it. k: pixels per unit
function picture(i,k){const X=110,Y=150,D=45,q=document.createElement('canvas');q.width=2*X*k;q.height=(Y+D)*k;c=q.getContext('2d');c.setTransform(k,0,0,k,X*k,Y*k);c.lineJoin=c.lineCap='round';let seed=i*31+rnd0;rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const top=LIST[i][1](),b=document.createElement('canvas');b.width=q.width;b.height=q.height;const o=b.getContext('2d'),sil=document.createElement('canvas');sil.width=q.width;sil.height=q.height;const s=sil.getContext('2d');s.drawImage(q,0,0);s.globalCompositeOperation='source-in';s.fillStyle=ink;s.fillRect(0,0,q.width,q.height);
 for(let a=0;a<32;a++)o.drawImage(sil,Math.cos(a/16*Math.PI)*2.3*k,Math.sin(a/16*Math.PI)*2.3*k);o.drawImage(q,0,0);return{pic:b,X,Y,D,top}}
// stands it on the game's canvas with its foot at x,y
function put(x,y,i,size=1,prize=-1){const p=picture(i,RES*size*1.3);oval(g,x-7*size,y+3,70*size,27*size,'#0006');g.drawImage(p.pic,x-p.X*size,y-p.Y*size,p.X*2*size,(p.Y+p.D)*size);
 if(prize>=0){g.save();g.translate(x,y-(p.top+38)*size);g.scale(1.25*size,1.25*size);loot(prize,0,0);g.restore()}}
return{LIST,put}})()
