"""Plays the main paths of the game in a headless browser. Run: python3 tests/smoke.py"""
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parent.parent / 'wizard-labyrinth.html').as_uri()
errors = []


def fresh(browser):
    """A new page with empty records."""
    page = browser.new_context(viewport={'width': 720, 'height': 720}).new_page()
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
    check('Enter Labyrinth plays the opening cutscene, and no run has begun', g.evaluate("intro.on && !W && rec.plays==0"))
    g.wait_for_selector('#iskip', state='visible')
    g.keyboard.press('Space')
    g.wait_for_function("!intro.on", timeout=5000)
    check('Space skips it, into the first room of the labyrinth built beforehand',
          g.evaluate("W.state=='room' && W.n==0 && rec.plays==1 && JSON.stringify(W.rooms)==before"))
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
    check("the wizard's name appears as the doors open", g.evaluate("$('iname').textContent") == name)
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
    g.keyboard.press('Escape')
    check('Esc goes back to the title', g.evaluate("!intro.on && !W && !$('title').hidden && rec.plays==1"))
    g.click('#choose')
    g.click('#iskip')
    g.wait_for_function("!intro.on && W && W.state=='room'", timeout=5000)
    check('clicking Skip works', True)


def multiplayer_round(b):
    g = fresh(b)
    g.click('#multi')
    for key in ['a', 'k', 'ArrowRight', 'Numpad1', 'Enter']:
        g.keyboard.press(key)
    for key in ['a', 'a', 'j', 'j', 'ArrowLeft', 'ArrowLeft', 'Numpad2', 'Numpad2']:
        g.keyboard.press(key)
    g.wait_for_function("M && M.state=='room'")
    g.wait_for_timeout(1200)
    g.evaluate("M.rooms[0].doors.forEach((d,i)=>d.out=['gold','go','doom'][i])")
    for key in ['a', 'l', 'ArrowDown']:  # the fourth player never chooses
        g.keyboard.press(key)
    g.wait_for_function("M.state=='room' && M.n==1", timeout=30000)
    result = g.evaluate("roster.map(p=>[p.alive,p.n,p.k])")
    check('treasure, spider, safe door and Minotaur each do their job',
          result == [[True, 1, 1], [False, 0, 0], [True, 1, 0], [False, 0, 0]])
    check('a 4-player match adds 4 multiplayer runs and no single-player runs', g.evaluate("rec.multi==4 && rec.plays==0"))


def key_setup(b):
    g = fresh(b)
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
        rec.list=rec.list.slice(0,10);rec.plays=5;rec.multi=5;save()}""")
    g.set_viewport_size({'width': 1000, 'height': 500})
    g.click('#hsb')
    g.keyboard.press('Escape')
    check('Esc closes the high scores', g.evaluate("$('scores').hidden && !$('title').hidden"))
    g.click('#hsb')
    top = "$('reset').getBoundingClientRect().top>=0 && $('reset').getBoundingClientRect().bottom<200"
    check('the buttons are in view in a short window', g.evaluate(top))
    g.click('#reset')
    g.click('#reset')
    check('records can be reset', g.evaluate("rec.plays==0 && rec.multi==0 && rec.list.length==1"))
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


def every_shape(b):
    """Rooms and hallways on screens of different shapes, with every style of hallway."""
    g = fresh(b)
    for w, h in [(1440, 900), (1600, 900), (844, 390), (2560, 1080)]:
        g.set_viewport_size({'width': w, 'height': h})
        g.wait_for_timeout(50)
        ok = g.evaluate("""()=>newRooms().slice(0,12).every((rm,i)=>{rm.halls.forEach((h,j)=>h.kind=(i+j)%6);rm.sizes=rm.sizes.map(s=>i%2?s:2);rm.spots=[[2,0,1],[1,2,0],[0,2,0]][i%3];rm.decor=DECOR.map(kind=>({kind,seed:i*99}));caves.room(rm);caves.halls(rm);
            const e=caves.geo(rm).mouths.map(q=>{const x=q.shape.map(p=>p[0]);return[Math.min(...x),Math.max(...x)]});
            return e[0][0]>view.L&&e[2][1]<view.L+view.W&&e[0][1]+20<e[1][0]&&e[1][1]+20<e[2][0]})""")
        check(f'tunnels are on screen and apart at {w}x{h}', ok)


def bots(b):
    g = fresh(b)
    g.click('#dbg')
    g.wait_for_function("M && (M.n>=1 || M.state=='end')", timeout=40000)
    check('14 bots get through a room', g.evaluate("roster.length==14"))


with sync_playwright() as p:
    browser = p.chromium.launch()
    for test in [single_player, opening_cutscene, multiplayer_round, key_setup, meadow_and_initials, high_scores, reload_wizards, cutscene, every_shape, bots]:
        test(browser)
    browser.close()

if errors:
    raise SystemExit('\n'.join(errors))
print('all passed')
