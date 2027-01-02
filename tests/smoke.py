"""Plays the main paths of the game in a headless browser. Run: python3 tests/smoke.py"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright



class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# from a web address, because the test browser sometimes forgets what a local file has stored when the page is reloaded
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=Path(__file__).resolve().parent.parent))
Thread(target=server.serve_forever, daemon=True).start()
GAME = f'http://127.0.0.1:{server.server_port}/wizard-labyrinth.html'
errors = []


def fresh(browser, best=0, size=(720, 720)):
    """A new page with empty records, or with one run that scored `best`, to unlock things."""
    page = browser.new_context(viewport={'width': size[0], 'height': size[1]}).new_page()
    if best:
        page.add_init_script("if(!localStorage.getItem('wizlab'))localStorage.setItem('wizlab',JSON.stringify("
                             f"{{list:[{{name:'Test the Seer',ini:'TST',score:{best},w:{{}}}}]}}))")
    page.on('pageerror', lambda x: errors.append(str(x)))
    page.goto(GAME)
    return page


def check(name, condition):
    print(('ok   ' if condition else 'FAIL ') + name)
    if not condition:
        errors.append(name)


def single_player(b):
    g = fresh(b)
    g.evaluate("window.before=JSON.stringify(pending)")
    g.click('#choose')
    check('Enter Labyrinth plays the opening cutscene, and no run has begun', g.evaluate("intro.on && !W"))
    g.wait_for_selector('#iskip', state='visible')
    g.keyboard.press('Space')
    g.wait_for_function("!intro.on", timeout=5000)
    check('Space skips it, into the first room of the labyrinth built beforehand',
          g.evaluate("W.state=='room' && W.n==0 && JSON.stringify(W.rooms)==before"))
    g.evaluate("W.rooms[0].doors[1].out='gold'")
    g.keyboard.press('ArrowDown')  # middle door
    g.wait_for_function("W.state=='room'&&W.n==1", timeout=20000)
    check('single player takes a treasure and reaches room 1', g.evaluate("W.k==1"))
    g.keyboard.press('Escape')
    g.keyboard.press('Enter')
    check('Esc then Enter quits to the title', g.evaluate("!W && !$('title').hidden"))


def opening_cutscene(b):
    g = fresh(b)
    g.click('#choose')
    g.wait_for_function("intro.now && intro.now.done", timeout=30000)
    name = g.evaluate("intro.now.w.name")
    g.evaluate("intro.now.t=intro.now.open-.1")
    g.wait_for_function("$('iname').style.opacity==1", timeout=20000)
    check("the wizard's name appears as the doors open", g.evaluate("$('iname').textContent.replace('\\n',' ')") == name)
    for later in [3, 5.2, 9, 12.4, 12.7, 13.2, 15, 16.5, 19]:
        g.evaluate(f"intro.now.t=intro.now.open+{later}")
        g.wait_for_timeout(300)
    g.wait_for_function("!intro.on", timeout=20000)
    check('the opening cutscene plays through to the first room, with the same wizard',
          g.evaluate("W.state=='room' && W.n==0 && W.w.name") == name)
    g.evaluate("W.gap=REACH")  # the Minotaur catches them
    g.wait_for_selector('#dead', state='visible')
    g.evaluate("$('initials').hidden=true")
    g.click('#again')
    g.wait_for_selector('#iskip', state='visible')
    check('starting over plays it again', g.evaluate("intro.on && !W && $('dead').hidden"))
    check('with another wizard, if the last one was random', g.evaluate("intro.now.w.name") != name)
    g.keyboard.press('Escape')
    check('Esc goes back to the title', g.evaluate("!intro.on && !W && !$('title').hidden"))
    g.click('#choose')
    g.click('#iskip')
    g.wait_for_function("!intro.on && W && W.state=='room'", timeout=5000)
    check('clicking Skip works', True)


def multiplayer_round(b):
    g = fresh(b, 50)
    g.click('#multi')
    for key in ['a', 'k', 'ArrowRight', 'Numpad1', 'Enter']:
        g.keyboard.press(key)
    first = g.evaluate("picking.map(p=>p.w.name)")
    g.keyboard.press('s')
    again = g.evaluate("picking.map(p=>p.w.name)")
    check('the middle key rolls another wizard, for that player alone', first[0] != again[0] and first[1:] == again[1:])
    g.keyboard.press('Enter')
    check('and that is who they play', g.evaluate("roster.map(p=>p.w.name)") == again)
    g.wait_for_function("M && M.state=='room'")
    g.wait_for_timeout(1200)
    g.evaluate("M.rooms[0].doors.forEach((d,i)=>d.out=['gold','go','doom'][i])")
    for key in ['a', 'l', 'ArrowDown']:  # the fourth player never chooses
        g.keyboard.press(key)
    g.wait_for_function("M.state=='room' && M.n==1", timeout=30000)
    result = g.evaluate("roster.map(p=>[p.alive,p.n,p.k])")
    check('treasure, spider, safe door and Minotaur each do their job',
          result == [[True, 1, 1], [False, 0, 0], [True, 1, 0], [False, 0, 0]])
    check('the end of a match lists everybody', g.evaluate("endMulti(),document.querySelectorAll('.result').length==4 && !/Runs? Total/.test($('dead').textContent) && !('multi' in rec)"))


def choosing_custom_wizards(b):
    g = fresh(b, 100, (1600, 900))
    g.click('#makew')
    g.click('#cfirstplus')
    for _ in range(7):
        g.click('.cplus')
    names = g.evaluate("creator.list.map(e=>e.w.name)")
    g.click('#cmenu')
    g.click('#multi')
    for key in ['a', 'k', 'Enter']:
        g.keyboard.press(key)
    check('each list has a random wizard and every custom one', g.locator('.plist').nth(0).locator('button').count() == 9)
    g.keyboard.press('a')  # up from the top goes round to the last
    check('the list scrolls to whoever is lit', g.evaluate("(()=>{const l=document.querySelector('.plist'),r=l.getBoundingClientRect(),b=l.querySelector('.sel').getBoundingClientRect();return b.top>=r.top-1&&b.bottom<=r.bottom+1})()"))
    g.keyboard.press('l')
    g.keyboard.press('Enter')
    check('custom wizards can play multiplayer', g.evaluate("roster.map(p=>p.w.name)") == [names[-1], names[0]])


def small_things(b):
    g = fresh(b)
    check('"the" stands beside the shorter part of a name', g.evaluate("[stacked('Jo the Obnoxious'),stacked('Rutherford the Bold'),stacked('Merlin')]") == ['Jo the\nObnoxious', 'Rutherford\nthe Bold', 'Merlin'])


def key_setup(b):
    g = fresh(b, 50)
    g.click('#multi')
    g.click('#add')
    for key in ['F2', 'u', 'i', 'o', 'Enter']:
        g.keyboard.press(key)
    check('a new control scheme can be added', g.evaluate("SCHEMES.length==5 && SCHEMES[4].labels.join('')=='UIO'"))


def meadow_and_initials(b):
    g = fresh(b)
    g.click('#dbg33')
    g.evaluate("W.rooms[32].doors.forEach(d=>d.out='go')")
    g.wait_for_timeout(300)
    # a click on the middle tunnel
    g.mouse.click(*g.evaluate("(()=>{const r=cv.getBoundingClientRect(),[x,y]=caves.geo(W.rooms[32]).mouths[1].sign;return[r.left+(x-view.L)*r.width/view.W,r.top+y*r.height/720]})()"))
    check('a click on a tunnel chooses it', g.evaluate("W.door==1"))
    g.wait_for_function("W.state=='end'", timeout=40000)
    g.wait_for_timeout(300)
    g.keyboard.type('abcd')
    g.keyboard.press('Enter')
    check('meadow ends the run and 3 initials are saved', g.evaluate("rec.list.some(e=>e.ini=='ABC')"))


def high_scores(b):
    g = fresh(b)
    g.evaluate("""()=>{const t=[];for(let i=0;i<10;i++){const w=newWiz(t);t.push(w.name);rec.list.unshift({name:w.name,ini:'ABC',score:3**(26-i),w})}
        rec.list=rec.list.slice(0,10);save()}""")
    g.set_viewport_size({'width': 1000, 'height': 500})
    g.click('#hsb')
    g.keyboard.press('Escape')
    check('Esc closes the high scores', g.evaluate("$('scores').hidden && !$('title').hidden"))
    g.click('#hsb')
    top = "$('reset').getBoundingClientRect().top>=0 && $('reset').getBoundingClientRect().bottom<200"
    check('the buttons are in view in a short window', g.evaluate(top))
    g.click('#reset')
    g.click('#reset')
    check('records can be reset', g.evaluate("rec.list.length==1"))
    g.click('#back')
    check('Back closes the high scores', g.evaluate("$('scores').hidden"))


def reload_wizards(b):
    g = fresh(b)
    g.click('#dbgpick')
    names = "[...document.querySelectorAll('.pick')].map(b=>b.textContent).join()"
    before, rooms = g.evaluate(names), g.evaluate("JSON.stringify(pending)")
    g.click('#reload')
    check('Reload brings four new wizards and keeps the labyrinth', g.evaluate(names) != before and
          g.evaluate("document.querySelectorAll('.pick').length") == 4 and g.evaluate("JSON.stringify(pending)") == rooms)
    g.click('.pick')
    check('a reloaded wizard can be chosen', g.evaluate("W.state=='room'"))


def cutscene(b):
    g = fresh(b)
    g.click('#dbgcut')
    for scene in ['serious', 'powerball', 'earth', 'city']:
        g.evaluate(f"W.t=W.cut.{scene}.to-.2")
        g.wait_for_timeout(500)
    g.evaluate("W.t=W.cut.end.ready+.1")
    g.keyboard.press('x')
    check('cutscene plays through and advances on a key', g.evaluate("W.state=='end'"))


def unlocking(b):
    shut = "[...document.querySelectorAll('#title nav .locked')].map(e=>e.id).join()"
    check('Merlin unlocks nothing', fresh(b).evaluate(shut) == 'multi,usew,makew')
    check('49 points unlock nothing', fresh(b, 49).evaluate(shut) == 'multi,usew,makew')
    check('50 points unlock multiplayer and creating a wizard', fresh(b, 50).evaluate(shut) == 'usew')
    g = fresh(b, 100)
    check('100 points unlock everything', g.evaluate(shut) == '')
    g.click('#hsb')
    g.click('#reset')
    g.click('#reset')
    check('resetting the records locks them again', g.evaluate(shut) == 'multi,usew,makew')
    g = fresh(b)
    g.evaluate("$('multi').click();$('makew').click();$('usew').click()")
    check('locked buttons do nothing', g.evaluate("!$('title').hidden && $('lobby').hidden && $('create').hidden && $('roster').hidden"))


def names(b):
    g = fresh(b)
    fine = ['Cassidy', 'Mishita', 'Bastard', 'Crap', 'A55hole', 'Nigel', 'Nigerian', 'Finnegan', 'Hancock', 'Dickens', 'Monique', '']
    check('ordinary and borderline names pass', g.evaluate("a=>a.every(nameAllowed)", fine))
    check('every name and title that can be rolled passes, and fits', g.evaluate("[...X,...Y].every(n=>nameAllowed(n)&&n.length<=20)"))
    check('plain swear words do not', g.evaluate("a=>!a.some(nameAllowed)", ['Shit', 'the Asshole', 'FUCK-face']))
    # the n-word, plain, nested and disguised, built from pieces so that it is not written here
    n = 'n' + 'ig' + 'g'
    check('nor does the n-word in any form', g.evaluate("a=>!a.some(nameAllowed)",
          [n + 'er', 'S' + n + 'er', 'xx' + n.upper() + 'Axx', 'n1' + 'gg3r', ' '.join(n + 'er'), 'n!' + '99@', '.'.join(n + 'a')]))


def custom_wizards(b):
    g = fresh(b, 100, (1600, 900))
    g.click('#makew')
    check('without wizards there is only the + sign', g.is_visible('#cfirstplus') and not g.is_visible('#cmid'))
    g.click('#cfirstplus')
    check('it rolls a wizard with a name', g.input_value('#cfirst') != '' and g.input_value('#ctitle') != '')
    g.click('.copt:nth-child(1) button:last-child')
    g.fill('#cfirst', 'A name that is far too long')
    check('names are at most 20 characters', len(g.input_value('#cfirst')) == 20)
    g.fill('#cfirst', 'John')
    g.click('#cdice')
    check('the dice leave a typed name alone', g.input_value('#cfirst') == 'John')
    g.fill('#ctitle', '')
    g.click('#cdice')
    check('and fill an empty field', g.input_value('#ctitle') != '')
    g.fill('#ctitle', 'Shit')
    check('a swear word is not kept', g.is_visible('#cbad') and not g.is_visible('#cdup') and 'Shit' not in g.evaluate("localStorage['wizlab-custom']") and 'Shit' not in g.inner_text('.cw'))
    g.fill('#ctitle', '<b>Mechanic')
    check('the button in the list takes the name as it is typed', '<b>Mechanic' in g.inner_text('.cw') and 'Mechanic' in g.evaluate("localStorage['wizlab-custom']"))
    if g.evaluate("creator.now.link"):
        g.click('#clink')
    g.click('[data-k=hair]')
    g.mouse.click(*g.evaluate("(()=>{const r=$('cwheel').getBoundingClientRect();return[r.left+r.width/2+20,r.top+r.height/2-20]})()"))
    hair = g.evaluate("creator.now.c.hair")
    g.click('[data-k=skin]')
    g.locator('#ctone').click(position={'x': 250, 'y': 15})
    check('dark skin leaves the hair and the beard as they were', g.evaluate("creator.now.c.hair") == hair)
    g.click('#clink')
    check('the link gives hair and beard one colour', g.evaluate("creator.now.c.hair==creator.now.c.beard"))
    g.fill('#cheight', '115')
    g.click('#cturn', position={'x': 215, 'y': 60})  # the part of the mirror beside the wizard
    check('the height is saved at once', g.evaluate("JSON.parse(localStorage['wizlab-custom'])[0].w.size") == 1.15)
    g.click('.cplus')
    check('the + adds a wizard to the list at once', g.evaluate("creator.list.length") == 2 and g.locator('.cw').count() == 2 and g.locator('.cw.on').count() == 1)
    g.click('#cdup')
    check('a copy is a wizard of its own', g.evaluate("(()=>{const[,a,b]=creator.list;return a.w!=b.w&&JSON.stringify(a)==JSON.stringify(b)&&creator.now.at==2})()"))
    g.fill('#cfirst', 'Copy')
    check('changing it leaves the first one alone', g.evaluate("creator.list[1].first!='Copy'&&creator.list[2].first=='Copy'"))
    g.click('#cundo')
    check('undo takes back a whole word', g.evaluate("creator.list[2].first==creator.list[1].first") and g.input_value('#cfirst') != 'Copy')
    g.click('#credo')
    check('and redo brings it back', g.input_value('#cfirst') == 'Copy')
    g.click('.cw:nth-child(3) .cdel')
    g.click('#qyes')
    g.keyboard.press('Control+z')
    check('a deleted wizard can be brought back', g.evaluate("creator.list.length==3&&creator.list[2].first=='Copy'&&JSON.parse(localStorage['wizlab-custom']).length==3"))
    g.click('.cw:nth-child(3) .cdel')
    g.click('#qyes')
    g.click('.cw:nth-child(1) .cgo')
    check('a click opens one for editing', g.input_value('#cfirst') == 'John')
    g.hover('.cw:nth-child(2)')
    g.click('.cw:nth-child(2) .cdel')
    check('deleting asks first', g.is_visible('#confirmq') and g.evaluate("creator.list.length") == 2)
    g.click('#qyes')
    check('and then deletes', g.evaluate("creator.list.length") == 1)
    g.click('#cmenu')
    g.reload()
    g.click('#usew')
    g.click('.rw')
    g.wait_for_selector('#iskip', state='visible')
    g.keyboard.press('Space')
    g.wait_for_function("!intro.on && W && W.state=='room'", timeout=8000)
    check('a saved wizard survives a reload and enters the labyrinth', g.evaluate("W.w.name") == 'John the <b>Mechanic')
    g.evaluate("W.door=W.rooms[0].doors.findIndex(d=>d.out=='doom')")
    g.wait_for_function("W.state=='end'", timeout=20000)
    check('their name is shown as typed', 'John the <b>Mechanic' in g.text_content('#dead h1'))
    check('somebody from the roster is not offered for it again', g.locator('#keepw').count() == 0)
    g.evaluate("$('initials').hidden=true")
    g.click('#fresh')
    check('New Wizard leads to the choice, which ends with a random wizard', g.locator('.rw').count() == 2 and g.locator('.rw').last.inner_text() == 'Random Wizard')
    g.locator('.rw').last.click()
    g.wait_for_selector('#iskip', state='visible')
    rolled = g.evaluate("intro.now.w.name")
    g.keyboard.press('Space')
    g.wait_for_function("!intro.on && W && W.state=='room'", timeout=8000)
    g.evaluate("finish('dead');$('initials').hidden=true")
    g.click('#keepw')
    check('a random wizard can join the roster after a run', g.evaluate("creator.list.at(-1).w.name") == rolled)
    g.click('#again')
    g.wait_for_selector('#iskip', state='visible')
    check('and then goes in again', g.evaluate("intro.now.w.name") == rolled)
    g.keyboard.press('Escape')
    g.click('#usew')
    g.click('#rmake')
    check('Create New Wizard starts a new one', g.is_visible('#create') and g.evaluate("creator.list.length==3&&creator.now.at==2"))
    name = g.evaluate("creator.look.name")
    g.click('#csend')
    g.wait_for_selector('#iskip', state='visible')
    g.keyboard.press('Space')
    g.wait_for_function("!intro.on && W && W.state=='room'", timeout=8000)
    check('a wizard goes into the labyrinth straight from the creation screen', g.evaluate("W.w.name") == name and not g.is_visible('#create'))


def one_ratio(b):
    """The game is 16:9 in any window, with black bars round it."""
    g = fresh(b)
    for w, h in [(1600, 900), (1100, 900), (700, 1000), (2560, 1080), (844, 390)]:
        g.set_viewport_size({'width': w, 'height': h})
        g.wait_for_timeout(300)
        ok = g.evaluate("()=>{const r=$('stage').getBoundingClientRect();return Math.abs(r.width/r.height-16/9)<.01&&view.W==1280&&r.width<=innerWidth+1&&r.height<=innerHeight+1&&(Math.abs(r.width-innerWidth)<2||Math.abs(r.height-innerHeight)<2)}")
        check(f'the picture is 16:9 in a window of {w}x{h}', ok)
    phone = b.new_context(viewport={'width': 844, 'height': 390}, screen={'width': 844, 'height': 390}, has_touch=True, is_mobile=True).new_page()
    phone.goto(GAME)
    check('and on a phone', phone.evaluate("STAGE.phone&&Math.abs(STAGE.W/STAGE.H-16/9)<.01&&view.W==1280"))


def every_shape(b):
    """Rooms and hallways on screens of different shapes, with every style of hallway."""
    g = fresh(b)
    for w, h in [(1600, 900), (844, 390)]:
        g.set_viewport_size({'width': w, 'height': h})
        g.wait_for_timeout(50)
        ok = g.evaluate("""()=>newRooms().slice(0,12).every((rm,i)=>{rm.halls.forEach((h,j)=>h.kind=(i+j)%6);rm.sizes=rm.sizes.map(s=>i%2?s:2);rm.doors.forEach((d,j)=>d.wear=(i+j)%5);rm.spots=[[2,0,1],[1,2,0],[0,2,0]][i%3];rm.decor=DECOR.map(kind=>({kind,seed:i*99}));caves.room(rm);caves.halls(rm);
            const e=caves.geo(rm).mouths.map(q=>{const x=q.shape.map(p=>p[0]);return[Math.min(...x),Math.max(...x)]});
            return e[0][0]>view.L&&e[2][1]<view.L+view.W&&e[0][1]+20<e[1][0]&&e[1][1]+20<e[2][0]})""")
        check(f'tunnels are on screen and apart at {w}x{h}', ok)


def hallways(b):
    """The dark hallways fade in over a second, and nothing in them moves."""
    g = fresh(b)
    light = g.evaluate("""()=>{const rm=newRooms()[1],sum=T=>{drawHalls(rm,0,[0],T,()=>0,()=>0);const d=g.getImageData(cv.width*.72,cv.height*.3,cv.width*.2,cv.height*.4).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]+d[i+1]+d[i+2];return s};return[0,.5,1,2].map(sum)}""")
    check('dark hallways fade in over one second', light[0] < light[1] * .1 and light[1] < light[2] * .7 and light[2] == light[3])
    g.evaluate("$('title').hidden=true;start(newWiz([]));W.rooms[0].doors[0].out='go'")
    g.keyboard.press('ArrowLeft')
    g.wait_for_function("W.state=='halls'", timeout=20000)
    check('tunnels are high enough, show both their walls, and have a banner in the middle', g.evaluate("""()=>{for(let i=0;i<3;i++)for(const rm of newRooms())for(const[j,m]of caves.geo(rm).mouths.entries())
        if(m.high<185||m.peg[1]<0||Math.min(...m.shows)<5||Math.abs(m.off)>10||j==1&&Math.abs(m.lean)>.06||m.edges[0]<m.tunnel[0]-262||m.edges[1]>m.tunnel[0]+262)return false;return true}"""))
    g.evaluate("W.H=null;W.rooms[0].doors[0].out='gold';W.n=0;enter()")
    g.keyboard.press('ArrowLeft')
    g.wait_for_function("W.H && W.H.groups[0].took && W.H.groups[0].t>.55", timeout=20000)
    check('the pedestal is gone once the treasure is raised', g.evaluate("""()=>{let n=0;const f=g.fillRect;g.fillRect=function(...a){if(a[2]==60&&a[3]==45)n++;return f.apply(this,a)};drawHallScene(W.H,W.rooms[0],1,0,[0],9);g.fillRect=f;return n==0}"""))


def bots(b):
    g = fresh(b)
    g.click('#dbg')
    g.wait_for_function("M && (M.n>=1 || M.state=='end')", timeout=40000)
    check('14 bots get through a room', g.evaluate("roster.length==14"))


with sync_playwright() as p:
    browser = p.chromium.launch()
    for test in [single_player, opening_cutscene, multiplayer_round, choosing_custom_wizards, small_things, key_setup, meadow_and_initials, high_scores, reload_wizards, cutscene, unlocking, names, custom_wizards, one_ratio, every_shape, hallways, bots]:
        test(browser)
        for context in browser.contexts:
            context.close()  # or its game goes on behind the next tests and slows them down
    browser.close()

if errors:
    raise SystemExit('\n'.join(errors))
print('all passed')
