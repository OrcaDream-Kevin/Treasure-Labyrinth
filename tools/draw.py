"""Draw wizards from the game as a large PNG, to look at or to sketch over.

  python3 tools/draw.py random 60 out.png            60 wizards rolled exactly as the game rolls them
  python3 tools/draw.py poses out.png                one plain wizard: front, back, arms raised, sitting
  python3 tools/draw.py poses out.png "{hat:'hood',item:LANTERN}"    the same with other looks (JavaScript)

"poses" is the template to give the owner. It is drawn at 10 pixels per unit, with the feet of the
figures at x = 500, 1500, 2800 and 4100 and y = 1330; tools/measure.py needs those numbers.
  python3 tools/draw.py crown out.png                the crown close up, front and back, to sketch over

"crown" is drawn at 40 pixels per unit, with the feet of the two figures at x = 1000 and 3000 and y = 4440 (far
below the picture). These numbers are for tools/measure.py too.
  python3 tools/draw.py scene 75 on out.png          the opening cutscene's hallway: the doors' angle, and the torches on or off
  python3 tools/draw.py minotaur out.png              the Minotaur of the opening cutscene in every pose, lit and as a silhouette
  python3 tools/draw.py view out.png                 the view through its open doors, close up, to sketch over

  python3 tools/draw.py walk out.png                 a wizard in a light robe, rolled at random, three times from the front and three from the back, to sketch a walk over

  python3 tools/draw.py parts out.png                that Minotaur taken apart, to draw anew. 7 pixels per unit; the joint of each part lies where LIST in PARTS says

"walk" is drawn at 10 pixels per unit, with the feet at x = 700, 2000 and 3300 and y = 1550 (front) and 3350 (back).
"scene" is drawn at twice the scene's own 1600 x 900. "view" is 8 times as large, with x = 616 and y = 208 of the scene at its top left corner.
Needs Python with Playwright and Chromium, like the tests.
"""
import base64, pathlib, sys
from playwright.sync_api import sync_playwright
GAME = pathlib.Path(__file__).resolve().parent.parent / 'wizard-labyrinth.html'

RANDOM = """n=>{const W=330,H=460,C=10;cv.width=W*Math.min(n,C);cv.height=H*Math.ceil(n/C);const names=[];
for(let i=0;i<n;i++){const w=newWiz(names),x=i%C*W,y=(i/C|0)*H;names.push(w.name);
 g.save();g.beginPath();g.rect(x+3,y+3,W-6,H-6);g.clip();g.fillStyle='#4b4446';g.fillRect(x,y,W,H);wizard(g,w,x+W/2,y+H-52,3.1,true);
 g.fillStyle='#fff';g.textAlign='center';g.font='21px Cinzel';g.fillText(w.name,x+W/2,y+H-14,W-16);g.restore()}
return cv.toDataURL()}"""
POSES = """looks=>{cv.width=5000;cv.height=1700;g.fillStyle='#4b4446';g.fillRect(0,0,5000,1700);
const w={name:'A the B',hat:'none',eyes:0,nose:4,mouth:0,face:NO_BEARD,len:1,hair:'#6b4423',skin:'#dfbb93',robe:'hsl(225,38%,30%)',item:EMPTY,...eval('('+looks+')')};
[[true,false,{}],[false,false,{}],[true,true,{}],[true,false,{sit:true}]].forEach(([front,up,pose],i)=>wizard(g,w,[500,1500,2800,4100][i],1330,10,front,up,0,pose));
return cv.toDataURL()}"""

WALK="""()=>{cv.width=4000;cv.height=3600;g.fillStyle='#77757c';g.fillRect(0,0,4000,3600);
const light=w=>{const v=(w.robe.match(/[0-9.]+/g)||[]).map(Number);return w.robe.startsWith('hsl')&&v[1]>18&&v[2]>=62&&v[2]<90};let w;do w=newWiz([]);while(!light(w)||w.len>1||w.item!=EMPTY||w.hat=='none');w={...w,size:1};
[1550,3350].forEach((y,row)=>['Left step','Neutral','Right step'].forEach((name,i)=>{const x=700+i*1300;wizard(g,w,x,y,10,!row,false);g.fillStyle='#fff';g.textAlign='center';g.font='60px Cinzel';g.fillText(name+(row?', back':', front'),x,y+170)}));
return cv.toDataURL()}"""
CROWN="""()=>{cv.width=4000;cv.height=1900;g.fillStyle='#4b4446';g.fillRect(0,0,4000,1900);
const w={name:'A the B',hat:'crown',eyes:0,nose:4,mouth:0,face:NO_BEARD,len:1,hair:'#6b4423',skin:'#dfbb93',robe:'hsl(225,38%,30%)',item:EMPTY};
[true,false].forEach((front,i)=>{g.save();g.beginPath();g.rect(i*2000,0,2000,1900);g.clip();wizard(g,w,1000+i*2000,4440,40,front);g.restore()});return cv.toDataURL()}"""

SCENE="""([deg,lit])=>{const k=2,c=opening.paint(k,{deg:+deg,lit});if(lit){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const y=f.getContext('2d');y.scale(k,k);opening.flames(y,3.3);const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(f,0,0)}return c.toDataURL()}"""
BULL="""()=>{const c=document.createElement('canvas');c.width=5700;c.height=2000;const x=c.getContext('2d');x.fillStyle='#5b6480';x.fillRect(0,0,5700,2000);
 Object.values(bull.POSES).forEach((p,i)=>{for(const dark of[0,1]){x.save();x.translate(480+i*948,950+dark*980);x.scale(2.7,2.7);bull.draw(x,p,dark);bull.eyes(x,p);x.restore()}});return c.toDataURL()}"""
PARTS="""()=>{const K=7,C=document.createElement('canvas');C.width=5800;C.height=4500;const x=C.getContext('2d');x.fillStyle='#77757c';x.fillRect(0,0,C.width,C.height);
// every limb hangs straight down, and nothing blows about
const p={...bull.POSES.stand,nod:.35,fly:0,elbow:[[-58,-146],[58,-146]],hand:[[-58,-78],[58,-78]],knee:[[-21,-58],[21,-58]],foot:[[-21,0],[21,0]]},S=[58,-214],H=p.head;
const text=(t,X,Y,size=54,col='#fff',align='center')=>{x.fillStyle=col;x.textAlign=align;x.font=`600 ${size}px Cinzel`;x.fillText(t,X,Y)},dot=(X,Y,to)=>{x.lineCap='round';for(const[c,w]of[['#000',12],['#3df0ff',6]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(X-22,Y);x.lineTo(X+22,Y);x.moveTo(X,Y-22);x.lineTo(X,Y+22);x.stroke()}};
// name, note, where its joint lies in the game's units, where that joint goes on the sheet, how far below it the label stands; then other joints that hang from it
const LIST=[['head','',H,[2250,1080],470],['mane','',[0,-188],[3700,1000],330,[[0,-234]]],['torso','',[0,-120],[5000,1260],220,[S,[-58,-214],[0,-234],[21,-116],[-21,-116]]],
['upper arm','x2, mirrored',S,[1900,2000],800],['forearm','x2, mirrored',[58,-146],[2430,2130],670],['fist','x2, mirrored',[58,-78],[2930,2330],470],['thigh','x2, mirrored',[21,-116],[3430,2000],800],['shin','x2, mirrored',[21,-58],[3960,2130],670],['hoof','x2, mirrored',[21,-15],[4470,2330],470],['belt','',[0,-116],[5230,2050],220],['rag','',[0,-120],[5230,2480],430],
['axe','',[0,-200],[2300,3550],800],['strap','',[0,-160],[3900,3620],560],['tail','',[16,-126],[4950,3330],800]];
text('The Minotaur of the opening cutscene, in parts',2900,130,84,'#f6cd6e');text('The crosses are the joints: each part turns about its own.  10 parts make up the body; the axe, strap, belt and rag are laid over and under it.',2900,215,46);
LIST.forEach(([name,note,o,[X,Y],down,more=[]])=>{x.save();x.translate(X-o[0]*K,Y-o[1]*K);x.scale(K,K);bull.draw(x,p,false,name);if(name=='head')bull.eyes(x,p);x.restore();
 if(!['belt','rag','axe','strap'].includes(name))dot(X,Y);for(const q of more)dot(X+(q[0]-o[0])*K,Y+(q[1]-o[1])*K);text(name[0].toUpperCase()+name.slice(1),X,Y+down);if(note)text(note,X,Y+down+56,40,'#dcdce2')});
// all of it together, standing, with the same joints
const k=5.2,A=[760,2200],q=bull.POSES.stand;x.save();x.translate(...A);x.scale(k,k);bull.draw(x,q);bull.eyes(x,q);x.restore();for(const v of[q.head,[-58,-214],[58,-214],...q.elbow,...q.hand,[-21,-116],[21,-116],...q.knee,...q.foot.map(f=>[f[0],f[1]-15])])dot(A[0]+v[0]*k,A[1]+v[1]*k);text('Put together',A[0],A[1]+110);
['fall','reach','squat'].forEach((n,i)=>{x.save();x.translate(260+i*480,3900-i%2*0);x.scale(1.9,1.9);bull.draw(x,bull.POSES[n]);bull.eyes(x,bull.POSES[n]);x.restore();text(['Falling','Landing','Squatting'][i],260+i*480,4000,42)});
return C.toDataURL()}"""
VIEW="""()=>{opening.paint(1);return opening.paint(8,{layer:'beyond'}).toDataURL()}"""

def draw(script, argument, out):
    with sync_playwright() as p:
        browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1600, 'height': 900}, device_scale_factor=2)
        page.on('pageerror', lambda e: print('page error:', e))
        page.goto(GAME.as_uri()); page.wait_for_timeout(500)
        page.evaluate("()=>{window.requestAnimationFrame=()=>0}")  # stop the game drawing over the picture
        data = page.evaluate(script, argument); browser.close()
    pathlib.Path(out).write_bytes(base64.b64decode(data.split(',')[1])); print('wrote', out)

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 3 and a[0] == 'random': draw(RANDOM, int(a[1]), a[2])
    elif len(a) in (2, 3) and a[0] == 'poses': draw(POSES, a[2] if len(a) == 3 else '{}', a[1])
    elif len(a) == 2 and a[0] == 'crown': draw(CROWN, None, a[1])
    elif len(a) == 4 and a[0] == 'scene': draw(SCENE, [a[1], a[2] == 'on'], a[3])
    elif len(a) == 2 and a[0] == 'minotaur': draw(BULL, None, a[1])
    elif len(a) == 2 and a[0] == 'walk': draw(WALK, None, a[1])
    elif len(a) == 2 and a[0] == 'view': draw(VIEW, None, a[1])
    elif len(a) == 2 and a[0] == 'parts': draw(PARTS, None, a[1])
    else: sys.exit(__doc__)
