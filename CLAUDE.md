# Emperor's Labyrinth: project notes

Read this first. It records what the code cannot tell you: what the game is for, what the owner wants, and where the
traps are. **Check it against every change before pushing. Update what has changed and delete what no longer matters.**

## What this is

A small 2D browser game for training and testing ESP, built as a "right brain" experience: stories and consequences
instead of timers and dashboards. A wizard crosses a labyrinth of natural caves. Each room has three tunnels marked with
random runes (the code calls them doors): `go` (continue), `gold` (take a treasure, then continue) and `doom` (a giant spider).

**The story**, from the owner, who is an author: the Emperor is looking for a royal fortune teller, and this maze is how he
weeds out the pretenders. The owner will write a paragraph of lore, with the option to read a full short story.

"Emperor's Labyrinth", with no "The", is the title everywhere on screen. The repository and files keep their older names.
The intent is to release it as open source. A pre-alpha on itch.io may come first; Steam and online multiplayer are
possible someday, not current work.

- **The game takes its premise at face value.** The owner asked not to have scepticism about ESP interjected.
- **Every outcome is fixed before the player chooses.** `newRooms()` builds the whole run while the title screen is up (single
  player) or when the match starts (multiplayer). Never decide or re-roll an outcome at or after the moment of choice, and never let
  anything visible give one away.

## Working with the owner

- The owner writes the specifications and directs by eye; Claude writes all the code.
- **Start every reply that follows coding work with the time elapsed while working** (note the time when you begin). A reply that is only text needs none.
- Don't remark that something is finished or ready to move on from; the owner feels it as pressure.
- Specs arrive in long lists. Fill small gaps with sensible choices and say which ones you made, so they can be nitpicked.
- Show every visual change as a large PNG, not just the updated game. When a choice is a matter of taste, draw the
  versions side by side, say which you would pick and why, and leave the game as it was until they choose.
- Look closely at your own renders before sending them: things drawn in the wrong order, detached from the hand, cut off.
- **End every reply with 10 ideas for new titles** (`Y`), none of them on the list already, until the owner says to stop. Their next message says which ones to add, and may bring others; skip any that are on the list, **without mentioning it**.
- Roll a new wizard for every picture or video that shows one.
- A reference is only a reference. Even out wobbles and lopsidedness in sketches, unless told they matter.
- If a request rests on a wrong number or cannot work as worded, say so and offer the fix. They welcome bluntness.
- When told "don't implement this yet", don't.
- No arbitrary restrictions in the software (for example, one player may start a multiplayer match).
- All art is drawn in code (Canvas vector shapes) and all sound is synthesised (Web Audio). No image or audio files.
- The level of detail to aim for: the title screen, the wizards, the oak tree, the treasure chest, the staff's gem and wood grain.
- Publish each round: run the tests, commit, push to `main`, and give the owner the updated `wizard-labyrinth.html`. The commit
  history is how they browse old versions, so say in the message what changed.
- The repository is public. Keep personal details out of it.
- Before a large change of structure (not for visual tweaks), write the plan down and offer the owner a review of it by a fresh agent that has
  seen only the plan and these notes. What it has to guess is what the plan left out. (The idea is Google's Elephant-Goldfish Model.)

**From sketch to code** has worked better than any description:

1. Send a large, plain render with room to draw on, from `tools/draw.py`.
2. The owner draws over it in Inkscape and sends back a PNG, often with notes on it.
3. Measure the shapes with `tools/measure.py`. Check the scale and origin first, because figures get moved and the export size changes.
4. Shade whatever was left flat, by the rules under "How wizards are drawn".

**Maquettes.** For anything with real depth: build a small 3-D model first, look at it through the game's camera, and draw the 2-D art from its measurements. Sculptors and animators call such a model a maquette. Done so far
for the title screen's building and the tunnels (`tools/*-3d.html`).

## Where things stand

**Now:** the owner is redrawing the opening cutscene's Minotaur in their own style, over `tools/draw.py parts`, and drawing new references for the treasures. When the Minotaur is done is a good stopping point, they say. Waiting for their eye: the room at the inn, the wooden mirror, the unlit torches, the bar on white robes. Settled: the pedestal, the mirror itself ("an excellent solution") and how far to the side it hangs, the fire going out in the opening cutscene ("GOATed"), crowding, undo, the falls, the splitting Minotaur, the live creation screen, the fade of the hallways, the floor lines, the rims of the tunnels, the runner and the archway in
the first room, the tunnels ("really solid now"), their light, the shapes and heights of the caves, the banners and how they hang, the unbroken floor, the vanishing pedestal. **The wizard is the star:** they
are 1.5 times their first size in play (2 was too large), the tunnels have followed, and the rest (spider, Minotaur, treasure, pedestal) is to be scaled to suit them.

**Coming from the owner, as sketches for Claude to add:**

- A walk cycle to replace the hop: left step, right step and neutral, from the front and the back, drawn over `tools/draw.py walk`.
- The treasures, still in their raw first form.
- The mountains of the opening cutscene, over `tools/draw.py view`, and its Minotaur, over `tools/draw.py parts`.
- The spider and the Minotaur of the rooms, to be rebuilt from the ground up.
- The lore paragraph and the short story.

**Everything else raised and not yet built:**

- Wizards: wand glints; styles of robe, lantern and crown; perhaps facets for the crown's small red jewels; hair for darker-skinned wizards (short
  natural hair, neat thin braids, dreadlocks, none big enough to interfere with hats); a pulsing orb of energy as the 1 in 20 held item; a fourth ordinary
  hat; many more titles.
- More random variety in the caves, rarer floor decorations, and more kinds of trap, such as a falling floor.
- Portraits instead of the statues on the high score screen. Disregard any flaws in the statues.
- The meadow and the 33-treasure cutscene in the 16:9 shape; changes to the oak tree.
- A victory screen for multiplayer (now a placeholder).
- Toward the end, all sound and music rebuilt (except the voice in the opening cutscene). Claude is to build a tool first, with which
  the owner can try out sounds quickly. The sound of the cutscene's doors is known to be wrong and waits for this.
- Commenting and organising the code for open-source readers; a licence; devlogs or video of progress.
- In the final debugging: look for the garbled frame (see Traps). Before a public release: hide the debug buttons, and compare the skyline with its reference (see Traps).
- Cinzel is on trial as the game's font, but settled for the title.

## Files

| File | What it is |
|---|---|
| `wizard-labyrinth.html` | The whole game: HTML, CSS and JavaScript in one file, no build step, no dependencies |
| `nyc-skyline.html` | The Lower Manhattan illustration on its own |
| `tests/smoke.py` | Headless browser check |
| `tools/draw.py` | Large PNGs to look at or sketch over: random wizards, poses, the walk, the crown, the opening cutscene's hallway, view and Minotaur (whole, or in parts with their joints). Its first lines explain them |
| `tools/measure.py` | Turns the shapes in a sketch into coordinates |
| `tools/title-3d.html` | The title screen's building as a 3-D model (Three.js, used only in `tools`) |
| `tools/tunnels-3d.html` | A room and its three tunnels as a 3-D model, through the game's camera, to see how torchlight falls |

## Testing

`python3 tests/smoke.py` (Python with Playwright and Chromium) plays through the main paths and fails on any page error. Run it with nothing else
running: it has time limits. Every test's pages are closed after it, because a game left running slows the others down. A time limit that runs out is a finding, not noise (see the slowdown under Traps).

**Check things like alignment on about 100 random rolls, not thousands** (the owner's wish), unless there is a reason for more, such as a fault rarer than that. Then say so.

It does not judge looks or sound. For visual changes take screenshots and look at them, in rooms, hallways, the meadow, the choosing screen and the
statues. Set `W.t`, `W.cut`, door outcomes and so on from a test to jump to a moment, or replace `requestAnimationFrame` and step by hand.
For a syntax check alone, extract the script blocks and run `node --check`.

## Traps

- **New pictures of wizards are slow; pasting a kept one is fast.** `picture` keeps one per wizard, pose and scale. When wizards once shrank on
  their way into a tunnel, every frame had a new scale, so all 14 were drawn and outlined again every frame: 94 ms a frame instead of under 1. Anything that changes size
  smoothly must scale the kept picture (`pose.shrunk`). `warm` makes the celebrating picture ahead of time.
- **Everything is global, and names collide silently.** A missing `const` once overwrote the function `hush` and broke the main menu.
- **The game file's first two script blocks depend on each other** (see the map), so a change for multiplayer can break single player.
- **Put `esc` round every name that goes into HTML.** Custom names can hold any character.
- **Saved records exist in players' browsers.** If the format of `wizlab` or `wizlab-custom` or a saved name changes, migrate the old data.
- **The skyline exists twice:** `paintCity()` is a copy of the code in `nyc-skyline.html`. It was drawn from a watermarked photo by Andrew
  Prokos; it is original code, but compare the two for closeness before any commercial release.
- **Fonts are embedded** as base64 at the end of the game file, with the licence text they must travel with: EB Garamond for the 33-treasure cutscene
  (`CUT_FONT`), `Numerals` (the digits of Texturina) for the floor numbers, Cinzel for everything else. Don't print those lines.
- **The garbled frame** (`tests/garbled-frame.jpg`). The owner wants it looked for in the final debugging. For some frames the game's canvas loses its scale (`RES`) and its offset, so everything is drawn smaller and up to the
  left, over the last good frame, and whatever moves leaves a trail; then it rights itself. Seen twice, both times in a script that drew hundreds of 14-player frames in one go, never at real speed, and never again when looked
  for (over 50 tries). `g.getTransform()` reported nothing wrong in those. Suspicion: the browser drops or replays the canvas when it is short of memory. `contextrestored` puts the scale back and has the caves painted again.
- **Claude cannot check sound by ear.** Ask the owner.
- A `git push` notice that the repository moved is only a difference in capitals, and harmless.

## Map of the code

Dense and lightly commented. Search by function name. There are five main `<script>` blocks sharing one global scope:

1. Shared art, sound, records and single player.
2. Local multiplayer, key setup, the keyboard handler for both modes, the debug bots, and **all the hallway code, which single player uses too**. Block 1
   also uses `esc`, `toTitle`, `debug` and `mloop` from here.
3. Custom wizards (`creator`), the locked buttons, the check on names.
4. The opening cutscene: its set (`opening`), its Minotaur (`bull`), what happens (`intro`).
5. The title screen's scene (`entrance`).

| Area | Main names |
|---|---|
| Names and looks | `X` (first names), `Y` (titles), `newWiz`, `TSUUL` |
| Drawing basics | `path`, `poly`, `oval`, `line`, `glint`, on the game canvas's context `g` |
| Characters | `wizard(c,w,x,y,scale,front,up,bob,pose)`, `minotaur`, `axe`, `spider` |
| Rooms and halls | `newRooms`, `caves`, `drawRoom`, `drawHalls`, `drawHallScene`, `loot`, `pedestal`, `torch` |
| Hallway logic (both modes) | `buildHalls`, `runGroup`, `stepHalls` |
| Sounds | `cave` (`step`: bare feet, `stomp`: the Minotaur, which the owner likes); the older ones are `tone`, `thud`, `fanfare`, `dadum` |
| Single player | `hud`, `bust`, `heap`, `menu`, `enterLabyrinth`, `start`, `enter`, `loop`, `walk`, `chase`, `finish` |
| Multiplayer | `openLobby`, `openSetup`, `openPick`, `startMulti`, `multiRoom`, `mloop`, `drawMulti`, `drawNames`, `endMulti` |
| Records | `rec` (localStorage key `wizlab`), `score`, `askInitials`, `showScores`, `statue`; `portrait` draws wizards on HTML screens |
| Endings | `startMeadow`, `meadow`, `paintMeadow`; `LINES`, `layout`, `startCut`, `cutscene`, `paintCity`, `paintEarth`, `waterColumn`, `treasureChest` |

`wizard`: x,y are the feet; `up` is arms raised; `pose` may have `sit`, `shut` (eyes), `still` (statues), `hold`, `day` (no glow from the gem), `noShadow`, `shrunk`,
`drop` (only what they carried), and `light`, `fine` and `outer` (the opening cutscene).

**State.** `W` is the single-player run and `M` the multiplayer match; at most one is non-null. Each has `.state` and `.t` (seconds in that state).

- `W.state`: `room` → `fade` → `halls` → `out` → `room`; or `mino` (caught) → `end`. After room 33: `meadow` or `cut`, then `end`.
- `M.state`: `room` → `leave` → `fade` → `halls` → `out`; `attack` when the Minotaur arrives; `end`.

**Size.** The picture is always 16:9, in every window and on every screen (the owner's rule). `fitStage` lays everything out on `#stage`, 1600 by 900, and scales it as one
piece, with black bars where the window has another shape. So lay things out for 1600 by 900 and they stay put. Phones have the same shape at the screen's own size;
always assume landscape (the upright layout, `tall`, needs no more work).

- In the CSS use `calc(N*var(--vw))` and `--vh`, never real `vw`, `vh` or media queries. In code use `STAGE.W` and `STAGE.H`, and listen for `stagefit`, not `resize`.
- The game canvas is 720 units high and `view.W` (1280) wide, with 360 in the middle, so its left edge is `view.L` (-280). It has up to twice as many pixels
  (`RES`); `isPointInPath` needs real pixels.

## Rules of the game

**Rooms.** 33. The number in the floor starts at 1. (`newRooms` makes 34; the extra is a spare.)

**Score** is "1 in N": `3^n` divided by the number of paths that survive `n` rooms with at least `k` treasures. All 33 treasures is 3^33 (5,559,060,566,555,523). It is
left out if it is below 10. Multiplayer results are one line each, without a full stop at the end, and with 14 players they fill the screen from top to bottom. The end of a single-player run has the same sizes of text (`.results`). The number of runs is no longer counted or shown, as the owner asked;
older saved records may still contain it, and it is dropped.

**Minotaur.** Kept as a distance ("gap") behind the players, never more than 7 seconds. They move at 300 px/s, he at 240, and he reaches 95 px. Footsteps
grow louder over the last 5 seconds. He can only catch people in a room, and in multiplayer only those who have not yet chosen.
When the wizards part ways for different tunnels he splits into one Minotaur for each, overlapping at first (`minotaurs`). It doesn't need to make sense, says the owner. While they walk
from the front row to their tunnels (`leave`) his clock stands still: he comes no nearer and is not heard.

**Taken down.** Struck by the Minotaur or caught by the spider, a wizard falls over, 90 degrees, and lies there, to the left when struck and to either side (a coin flip) when caught (`topple`; the middle of the hem stays where it was when the Minotaur strikes); what they carried drops (`lying`). The spider pulls them up lying down.

**Hallways.** All three are always shown. An unchosen treasure still stands on its pedestal, and an unchosen spider slides halfway down in falling dust. Everyone freezes while
someone celebrates a treasure.

**Size in play** (`PLAY`, `big`): both modes. The places where people stand and stop
(`START_Y`, `STAND_Y`, `BACK_Y`, `FRONT_Y`, `GRAB_Y`, `PRIZE_Y`), the spacing in multiplayer and the staff's fall (`lying`) were set by eye for this size, so check them all
if it changes.

**The corner of the screen** (single player, `hud`): the name on two lines with "the" beside the shorter part (`stacked`), where the opening cutscene put it (letters 8 pixels from
the bottom); their bust above it (`bust`), the face over the middle of the name; and beside that their treasure in a heap that 33 pieces complete (`heap`). Without the hat the
bust is a fifth of the screen tall, so every face is the same size. They hold up their wand (light gray here, or it would vanish) or staff, not a lantern. It may cover part of the left
hallway. Busts average 188 pixels wide on the 1600-pixel stage, or 232 with what is held up. (The owner asked how many would fit along the bottom at 70%: 12, or 9.)

**After a run.** "Enter Again" plays the same wizard if they are on the roster, and a new random one if not. "New Wizard" leads to the choosing screen (until that is unlocked, to a new random wizard). "Add to Roster?", at the bottom right, is offered for a
random wizard (`creator.join`).

**Endings.** Fewer than 33 treasures: the meadow, where the wizard sits under the oak, treasure scatters, sleep, fade. All 33: the cutscene, whose timing follows from its text
(`FADE_IN`, `WORDS_PER_SECOND`, `END_FADE`, `layout`). Its bottom line says "go to the main menu", though Esc goes to high scores, because the owner asked for that wording. Where a
screen has two blocks of words, the first ends without punctuation, except "Congratulations!".

The figures behind its captions, to check before rewording any: 3^33 is about 19 million times the Powerball odds (1 in 292,201,338), or 8 billion people x 700,000 tries. 3^33 drops
of 0.05 mL is a square column a mile high and about 1,360 ft wide (the caption says a quarter mile), about 3 times the height of the Freedom Tower (1,776 ft on a 200 ft base) and 6 to 7 times its width.

**High scores.** Top 10, with a podium of statues for the top three. A newer score goes above an equal older one. Initials are up to 3 characters. Merlin the Top Dog (MER, 3^15) is
there from the start.

**Multiplayer.** Where wizards stand in a row and overlap, who is in front is shuffled in every room (`z`). As soon as somebody has chosen and stepped forward, the rest crowd together in the middle (`crowd`), where the Minotaur strikes. Up to 14 players on one machine, desktop only (single player must also work on mobile). Each has three keys and a list (`openPick`): "Random Wizard", then all the custom
wizards. The keys go up, roll the dice and go down; clicks work too; Enter begins at once. Default keys: A S D, J K L, the arrows, Num 1 2 3, which also work in single player. In the key
setup, conflicting keys pulse red and block starting, and Backspace erases. Function keys, modifiers, Enter, Tab, Escape, lock, system and media keys are banned.

**Esc during play** asks whether to quit while the game carries on underneath; in the 33-treasure cutscene it asks whether to skip, and pauses.

**Title menu.** Enter Labyrinth, High Scores, then three buttons that are locked until the high score list has a run of that many points, Merlin's not counting: Multiplayer (50), Use Custom Wizard
and Create Custom Wizard (100 each, and "Add to Roster?" with them).

**Debug buttons** (bottom right): a match of 14 bots; floor 33 with 15 treasures; the old choice of 4 wizards, each with its view from behind (Reload re-rolls them, not the
labyrinth); the 33-treasure scene. They record real runs and scores, as the owner wishes.

## Custom wizards

Kept in `wizlab-custom`, apart from the records, so resetting those does not delete them. `D` is the wizard being made. It keeps every colour, even of what cannot be seen just now. `build` turns it
into an ordinary wizard with two more fields: `custom`, and `beard`, a colour of its own for all facial hair. Each change makes a new object, because pictures are kept by object.

- **Everything is live; there is no saving and no "are you sure"** except for deleting. The + rolls a wizard and puts them in the list at once, every change goes straight into the list and its button (`commit`), a click on a button
  switches to that wizard, and Duplicate puts a copy right below and switches to it. While a name will not do, the last good one is kept, and red words say so in place of Duplicate. **Undo** (a button, Ctrl+Z; redo is the one beside it, Ctrl+Y or Ctrl+Shift+Z) takes back every step,
  deleting included, without a limit, until the page is closed (`past`, `future`). Letters typed one after another in a field are one step.
- The owner's rules: names at most 20 characters a field, in Arial; everything is editable, rare features included; dark skin does not turn hair black; the last one touched of the skin
  slider and the wheel decides; hair and beard change together or separately (the link); the dice leave a name that was typed, and roll one that was rolled or emptied.
- **Names:** no swear words "spelled plainly and singly", and no n-word in any form, even nested. Longer names that contain a swear word are fine, so are "A55hole", bastard and crap. The words
  are from two public lists (MIT), less the mild ones, in base64 (`SWEARS`).
- Colours and height change the wizard only when the mouse is let go.
- **The mirror turns them round** (the owner's idea, and they are proud of it): a round mirror behind them (`MIRROR`, `mirror`) in a plain wooden frame between two posts on a vanity (`paintStand`), which always shows the side we don't see. A mirror doesn't swap left and right, so the reflection is the other view turned over, and what
  they hold stays on the same side; the wizard themselves does swap. Blue-white haze, a diagonal glint like that on spectacles, a yellow outline when pointed at. A click is an instant cut behind a fade to black and back, a fifth of a second in all. Before it there was a button
  of two arrows bent round a hexagon (up to 5ec26f3, with its maquette). The owner tried a turn like a playing card and found it "too paper-mario".
- "Send to the Labyrinth!" starts a run with the wizard on the screen.
- Height goes from 15% smaller to 15% larger. Anything drawn round a wizard has to leave room for that.
- The list shows seven whole buttons at a time and stops at whole ones; the + under it does not scroll; the trash cans always show.
- The choosing screen ends with "Random Wizard", a black shape with a question mark (`stranger`), and has a "Create New Wizard" box.
- **Both screens are in a room at an inn** (`inn`), because the wizard has not yet entered the labyrinth (the owner's reason). It need only read as the inside of a wooden building. It is painted once; only the candle's flame is live.
  The mountains are in the window. Before it there was a cave, and an oval mirror in a gold stand, whose contrast the owner disliked (up to 06d8561).

## The caves

Not a building but a natural or semi-natural cave system, drawn by `caves` for both modes. The owner likes the style, how the walls join, and the light in the hallways.

- **One floor, larger than any screen** (`paintFloor`), painted once in gray. Each room takes a random part of it in the colour of its own stone, and the walls are painted over it.
- **The room's** far wall is an arc. **Three permanent tunnels** (`TUNNEL`, `paintTunnels`) lie behind it, always in the same places and of the same size: the same three pictures in the colour of the room's stone. They are worked
  out from the 3-D model, through its camera, which reproduces the game's own (floors at .6, walls at .8, 1000 units away). Seen from so high up a tunnel has no visible end: its floor runs out of sight behind the top of the mouth.
  The side ones turn off by 25 degrees. Both walls of each must show, for they tell which way it goes. Change a measurement in both places.
- **The mouths, which vary, are stamped over them** (`geo`, `paintMouth`): six outlines after sketches by the owner (`ARCHES`), 1 to 2 times `BIG` times that size (`rm.sizes`), leaning to one side or the other (`rm.spots`). Inside, a
  tunnel is narrower than any mouth, and towards the room it flares out wider than any, so no light can leak past its walls. Corners of a mouth are moved until both walls show (`SHOWS`), it is on screen and clear of its neighbours, a
  wizard fits without shrinking (`ROOMY`: **no wizard ever shrinks to fit a tunnel**) and the banner hangs in the middle (`off`). Sharp folds and long straight sides are removed. What still does not fit becomes the round one.
  After a change, roll about 100 rooms and look at the worst of them, not at a few random ones.
- **The floor of the room goes on through the mouth, level and without a seam.** It darkens from its own brightness, never with an edge, and no line may be drawn across it, only along the walls and under the feet of the rim of a mouth. Those feet slant up towards the opening (`FOOT`): a sharp corner outside, a blunt one inside. The light of a torch
  out of sight (`paintGlow`) is added on top when the tunnel is pointed at, and fades to nothing before the threshold: none spills into the room. Keep it from clipping, or gray stone turns olive.
- **Banners** (`paintBanner`, `WEAR`), burgundy and gold, hang in every mouth, each with a different rune. All are one size (`BANNER`) and end just above the floor; the cord is as long as it has to be. They lie in the plane of the wall, so they slant with it (the middle one less than 4 degrees), hang in the middle of the opening, and sway a
  little, which the owner calls a great touch. Five kinds of wear, no two
  alike in a room, each of which may be flipped; the rune is never flipped. **The rune shines gently by itself: no bloom, no shine.** It keeps its colour while the cloth takes the light of the room.
- **Stones have an outline only where they differ enough in brightness** (`contrast`, `PLAIN`), and a heavier one the more they differ. The dark edge of a stone follows the same rule. The floor is not part of this.
- **Where a wall meets the floor** there is a line, and the floor darkens towards it in three soft steps (`EDGES`): in rooms, hallways and tunnels alike.
- **Runes** (`RUNES`) are Elder Futhark. Left out on purpose: othala, sowilo, algiz, tiwaz and eihwaz, which hate groups have taken up, and jera, which looks like
  one of them. Don't add them back.
- **The number is carved into the floor** (`carve`) with see-through light and dark shapes.
- **Floor decorations** (`DECOR`, `DRAW`, `scatter`): 3 to 7 to a room. To add one, give it a name in `DECOR` and a drawing in `DRAW`. The present ones all count as common.
- **Hallways** come in six styles (`KINDS`), all nearly straight. **The wizard must never have to change course to get round anything.** `hallX` is the middle.
- **Light belongs on the floor and walls, never on top of the pedestal** or anything else that stands in a hallway, so what stands there is drawn after the light (`stand`).
- **Only a hallway that someone walks through has burning torches.** In the others they hang unlit, and it is dim (`DARK`), but a missed spider and a missed treasure can be made out. The spider's eyes shine hard and clear
  over the dark, without bloom (`spiderEyes`).
- **In single player the dark hallways fade in from black** over one full second (`FADE`), and nothing moves. They used to turn or slide into place, to say that they don't all lead to the same next room, but any motion was
  slightly nauseating. In multiplayer all three can be seen from the start.
- **The pedestal** (`pedestal`): slender, pale stone with soft edges, gold mouldings, and an octagonal mat of burgundy velvet with a gold line in it. The owner picked it from forty designs (`tools/pedestals.js` in 069e230 and before). Wizards celebrate
  with their toes against it (`PRIZE_Y`). Treasures are 1.25 times their first size there and overhead (`LOOT`).
- **The pedestal vanishes in the very frame in which the treasure is held up**: the pickpocket's trick, as the owner calls it.
- **The first room shows the end of the brick hallway of the opening cutscene** at the bottom of the screen (`paintVault`), not too prominent, 6 times as wide as the hem of an average robe (`HEMLINE`),
  with the red runner 2 hems wide lying out into the room (`paintRug`), as in the cutscene. The red and gold of the runner, the banners and the game over screen belong together. The wizard comes out from under it, so it is drawn over everybody. Not in multiplayer.
- Walls are the cells of a Voronoi diagram with half of the points left out (`cells`), or they look like cobblestones. Each stone is lit by the nearest torch (`lightAt`).
- Looks are rolled with the rooms, before the run, separately from the outcomes.
- Rooms and hallways are painted once each, in small slices ahead of time (`prepare`), and kept. Flames, runes, props and characters are drawn live.

## Wizards

`newWiz` rolls them. **Every feature is rolled separately:** the owner never wants one to go with another. The only pairing is brows with eyes. Text calls a wizard "they". The owner
curates the name and title lists; don't prune them.

| Feature | Ordinary, equal shares | Rare, 1 in 20 |
|---|---|---|
| Hat `w.hat` | pointy, hood, none | crown |
| Eyes `w.eyes` | 0 neutral, 1 surprised, 3 angry, 4 sleepy | 5 yellow reptile eyes, no eyebrows |
| Nose `w.nose` | 0 rounded, 1 pointy, 2 wide, 4 ordinary | 5 reptile nose |
| Mouth `w.mouth` | 0 smile, 1 frown, 2 straight line, 5 smirk | 4 open grin with fangs |
| Hair length `w.len` | 0 bald, 1 ears, 2 shoulders, 3 back | a colour from `RARE_HAIR`, on any length |
| Held item `w.item` | 0 empty, 1 wand, 2 staff, 3 lantern | an orb, still to come |

- Facial hair (`w.face`): a coin flip for any at all (3 is none), then 5 straight, 6 curly, 7 cowboy (mustache with stubble) or 8 pencil (thin mustache and soul patch).
- Skin: 1 in 3 white, otherwise a random shade, with black hair for darker shades; 1 in 20 is green, red, blue or purple.
- The two long beards match rare hair; brows, mustaches, stubble and soul patch keep the ordinary colour that was rolled (`w.brow`).
- Robe (`robeColour`): nine muted hues, dark more often than bright; black and white 1 in 25 each, pastels 1 in 20. On a white or nearly white robe the bar down the middle is darker than the robe, not lighter (`barOf`): it must never look like a Klan robe. The pointed hat, the crown's middle gem and the staff's gem match it.
- Spectacles (`w.specs`, the frame's colour) 1 in 8; left-handed (`w.left`) 1 in 10; size (`w.size`) within 5%.
- No first name or title is repeated on screen or on the high score list.
- 1 in 1000 is Tsuul the Observer, a fixed character: flat black robe with no bar, empty-handed. Merlin is fixed too.

**Saved wizards** keep their features by number, so the gaps in the numbering are retired styles: never reuse one. One with a retired feature fails `drawable` and gets the word "error" for a
statue, as the owner asked. Newer fields may be missing, and `specs` of `true` is a black frame. Add any new option to `drawable`. Retired art is in the commit history (horns up to 0aee6cc).

### Outlines

Black lines, a heavy one round the whole figure (`OUTER`) and light ones between its parts (`INNER`). The owner loves this, and everything that is rebuilt should be drawn this way.

- `figure` draws the wizard, `picture` adds the outlines and keeps the result, and `wizard` pastes it. Whatever changes a wizard's look must make a new object, or the old picture stays. The
  lantern flickers, so it is drawn live, and `portrait` keeps redrawing anyone who has one. Do the same for the orb.
- **Any new part must be wrapped in `inked`**, or given `edging` if it is a simple shape. Leave cast shadows out of the silhouette by checking `masking`, or they get a line of their own.
- **An outline keeps one thickness along its whole length.** Where one has to stop, it ends round; it never tapers.
- No line between front and back hair, or between a beard and hair of the same colour (`joined`). Sleeve lines stop short of the armpit, and from behind a hood has no line below the neck, so that
  it all reads as one robe.
- The wand gets no outer line: both are black, and it looked like a ruler. On a dark robe (`DARK_ROBE`) it is light gray with a thin line.
- In the close-up of the opening cutscene the outer line is thin (`pose.outer`), which the owner likes, and heavy again once the picture pops out.
- Statues have no outlines.

### How wizards are drawn

- **Light comes from the upper right.** Left sides and undersides are in shade (`SHADE`), even on something mirrored.
- **Shadows never stack.** None falls on another shadow or on an area already shaded, and none spills off what it lands on. So shade is painted as a solid colour: `skinShade`, `relief`, and `tone`
  for shadows on hair.
- **Two sets of units.** Inside `wizard()` the head is squeezed to `HEAD_W` of its width. The robe, hood, eyes, mouth, beard and held items use the robe's own width; between the head's
  `c.scale` and its `restore`, wrap them in `flat()`.
- **Order matters** from the front: robe, arms and held item, `hoodSides`, the wand, head, short hair, long hair, face, beard, nose, spectacles, then the hat or `hoodBrow`. Each hat casts its shadow on
  every layer as it is drawn (`cast`).

Settled by looking, and to stay as they are:

- Long hair falls down the chest with a hood (and is hidden from behind), and down the back without one. A pointed hat pinches it at the brim.
- No shading around the eyes, except the fold between angry brows and the lids of sleepy eyes. No clown noses. No metallic hair. The curly beard is symmetrical.
- Reptile eyes have level corners, upright pupils, a black outline and no glow, but keep their colour in the dark. The rare nose is only ever called the reptile nose; it lies under facial hair, the other noses over it.
- Mouths are thin lines, black except where that would not show. Mustaches tilt with a smirk, and make room for the fangs.
- The wand is a flat black cylinder: no taper, highlight or white tip. The lantern itself stays dim, because a stronger glare drew too much attention.
- The lantern and the staff's gem both give off light. Only the lantern casts any: a circle on the floor (`floorLight`) that stops at the walls and has the wizard's shadow in it. Neither happens in the
  meadow, which is in daylight.
- Whatever is carried goes in the favoured hand (`mirrored`). In a celebration the wand stays in the raised hand; a staff or lantern stands on the floor on the side where it is held as seen from behind.
- When the spider or the Minotaur takes someone, what they carried falls and stays on the floor (`lying`), without a sound: the owner had the noises removed.

**Shadows from the wizard's own lantern** (opening cutscene): they keep their normal colours in the dark, except where their own body blocks the lantern, which is as dark as a wizard without one. This is worked
out from the parts' silhouettes (`shadeOn`, `FORM`), so new hats, hair and robes get it from `inked`. Noses, brows and the pointed hat have their own rules (`shadeNose`, `shadeHat`).

## The title screen

The entrance to the labyrinth: stone blocks jutting from a mountainside at night, in the style of old NES cartridge art. The owner calls it very beautiful.

- `paint(k)` draws it once, on a stage of 1672x941, as two pictures: the colour of each surface and the light falling on it (`light(shape, moon, fire)`), multiplied together. To relight something, change its last
  two numbers. `flames` redraws only the fire. The random numbers are seeded; adding something shifts every random detail painted after it.
- **The building is drawn from measurements in space**, because by eye its two sides did not match. Every corner goes through `spot(x,y,z)` (1 unit is about a wizard's height), and `pier` draws both piers. To change
  it, change the measurement here and in `tools/title-3d.html`. Never place its corners on the picture by eye. The cliffs, plants, boulders and ground are flat drawings.
- `gold` draws the title: chiselled gold letters in Cinzel at 700 (the owner disliked 900), lit by the torch and the sky.
- The emblem over the door is the sign of the Minotaur, designed by the owner (`EMBLEM`): three runes joined into a triangle. Claude reads them as mannaz (man), uruz (the aurochs) and thurisaz
  (giant, thorn); the owner has confirmed that there are three, but not yet which.
- The page stays black until the fonts are ready (`fontsin`), because the lettering used to jump.

## The opening cutscene

It plays in single player on "Enter Labyrinth" and on "Enter again"; the debug buttons skip it. The run begins only when it ends (`start`), so the Minotaur's clock is not running. The owner calls it phenomenal and
shippable, and likes its timing. About 27 seconds:

1. Black, with a Skip button (Space, Enter or a click; Esc goes back to the title). The game's canvas still holds the last run, so it must stay covered until the first room.
2. The Emperor's words appear one at a time, with a rumble for each syllable. **The sound of this voice is "absolutely perfect": never change `rumble`.**
3. The doors open outward in seven lurches over one constant low rumble. **The first 1.9 seconds are a close-up** (`closeUp`, `ZOOM`), the showcase of the wizard's face, lit more strongly than at any other time.
   They have too little detail to be seen any larger than this. The name appears in the corner, and stays for the whole run.
4. The picture pops out to the hallway. The wizard climbs the stairs, lit by the torches outside (a deliberate fudge), and passes through the shadow of the doorway, a moment of darkness the owner is glad of.
5. At the threshold the torches blaze up. They walk on under the camera, and their footsteps go on more quietly until the end.
6. The Minotaur falls from the hole in the ceiling, and the wind of his fall puts out the torches, after a sketch by the owner: the flame is laid flat, a small ball of fire curls off it (seven drawings, `torn`), and the smoke
   splashes against the side walls and rolls away up and down (`smoke`; pasted as one picture, so that no overlaps show).
7. He rises from a squat, a silhouette with glowing red eyes, grips his axe, snorts (he does not roar) and stomps forward until he has blacked out the screen.

To work on it:

- `intro.step(seconds)` moves it by hand, to film it frame by frame. `opening.paint(k,{deg,lit})` paints the set and `opening.at(x,y,z)` says where a point falls (1 unit = a wizard's height). The
  light is worked out with real shadows (`seen`) as the doors open.
- It is kept fast by blending finished paintings; see the comments above `gapAt`. The wizard is drawn at two sizes that melt into each other, and once more for the close-up (`portraitOf`).
- The Minotaur is a set of joints in `POSES`, blended from one to the next, so new movements only need new poses. No point of the axe or the rag may show between his legs in any pose. His joints move at 5 frames a second while he travels smoothly, to suit the simpler game.
- **The mountains are the main dish and the trees are the mashed potatoes:** bare stone peaks with a shape each (`mountain`), and one low band of forest. No road, moon or mist. Many bright stars, scattered, not real constellations.
- Settled: the torches flank the door, the camera (`EYE`, `TILT`, placed by the joints of the end wall, `ROWS`), the level of light with the torches on and off, the red runner, dark outlines on the inner edges of the doors.
