# Emperor's Labyrinth: project notes

Read this first. It records what the code cannot tell you: what the game is for, what the owner
wants, and where the traps are. **Check it against every change before pushing, and update it when
it has gone out of date.**

## What this is

A small 2D browser game for training and testing ESP, built as a "right brain" experience: stories
and consequences instead of timers and dashboards. A wizard crosses a labyrinth of natural caves. Each
room has three tunnels marked with random runes (the code still calls them doors):

| Tunnel | Result |
|---|---|
| go | continue |
| gold | take a treasure, then continue |
| doom | a giant spider |

**The story**, from the owner, who is an author: the Emperor is looking for a royal fortune teller, and this maze is how he
weeds out the pretenders. The owner will write a brief paragraph of lore for the game, with the option to read a full
short story.

"Emperor's Labyrinth", with no "The", is the title everywhere on screen. The repository and the files keep their older names.

The game takes its premise at face value. The owner asked at the start not to have scepticism about
ESP's plausibility interjected.

**Invariant: every outcome is fixed before the player chooses.** `newRooms()` builds the whole run
while the title screen is up, before the player enters (single player) or when the match starts (multiplayer). Never
decide or re-roll an outcome at or after the moment of choice.

The owner writes the specifications; Claude writes all the code. The intent is to release it as open
source. A Steam version and online multiplayer are possible someday, but not current work.

## Working with the owner

- Don't remark that something is finished or ready to move on from; the owner feels it as pressure.
- Long, detailed specs arrive in one go, lately as lists of 14 numbered changes. Fill small gaps with sensible choices and say which ones
  you made, so they can be nitpicked.
- The owner directs by eye. Show every visual change as a large PNG, not just the updated game. When a
  choice is a matter of taste, draw the versions side by side, say which you would pick and why, and leave the
  game as it was until they choose.
- Roll a new wizard for every picture or video that shows one, rather than reusing the last.
- Look closely at your own renders before sending them. Most mistakes so far were caught that way: things drawn
  in the wrong order, detached from the hand, or cut off.
- A reference is only a reference. Even out wobbles and lopsidedness in sketches, unless told they matter.
- If a request rests on a wrong number or cannot work as worded, say so and offer the fix. The owner
  welcomes bluntness.
- When told "don't implement this yet", don't.
- No arbitrary restrictions in the software (for example, one player may start a multiplayer match).
- Level of art detail: the oak tree, the treasure chest, and the staff's gem and wood grain were all singled out
  as exactly right.
- All art is drawn in code (Canvas vector shapes), with all sound synthesised (Web Audio). No image
  or audio files.
- **Start every reply that follows coding work with the time elapsed while working** (note the time when you begin). The owner wants to develop a feel for how
  long different kinds of tasks take. A reply that is only text needs none.
- Publish each finished round: run the tests, commit, push to `main`, and give the owner the updated
  `wizard-labyrinth.html`. The commit history is how they browse old versions, so write commit
  messages that say what changed.
- The repository is public. Keep personal details out of it.

### From sketch to code

This has worked better than any description:

1. Send a large, plain render with room to draw on: `python3 tools/draw.py poses out.png`.
2. The owner draws over it in Inkscape and sends back a PNG, often with written notes on it.
3. Measure the shapes with `tools/measure.py` and turn them into code. Check the scale and origin first,
   because figures get moved and the export size changes.
4. Shade whatever was left flat, by the rules under "How wizards are drawn".

## Files

| File | What it is |
|---|---|
| `wizard-labyrinth.html` | The whole game: HTML, CSS and JavaScript in one file, no build step, no dependencies |
| `wizard-workshop.html` | Art workshop where wizard parts were designed. **Now behind the game** (see Traps) |
| `nyc-skyline.html` | The Lower Manhattan illustration on its own |
| `tests/smoke.py` | Headless browser check (see Testing) |
| `tools/draw.py` | Draws random wizards, one wizard in every pose, the crown close up, the opening cutscene's hallway, the view through its doors, or its Minotaur in every pose, as a large PNG |
| `tools/title-3d.html` | The entrance on the title screen as a solid 3-D model (Three.js, used only here), with the title screen's camera |
| `tools/measure.py` | Turns the shapes in a sketch into coordinates |
| `CLAUDE.md` | These notes |

## Map of the game code

The file is dense and lightly commented. A commenting and reorganising pass for human readers is
planned once features settle. Search by function name; line numbers move.

There are five `<script>` blocks sharing one global scope. The first holds shared art, sound, records
and single player. The second holds local multiplayer, the key setup, the keyboard handler for both
modes and the debug bots. The third is custom wizards (`creator`), the locked buttons and the check on names. The fourth is the opening cutscene: its set (`opening`),
its Minotaur (`bull`) and what happens there (`intro`). The fifth is the title screen's scene. These last three are wrapped up so that nothing else leaks out.

**The split is not clean.** All the hallway code (`buildHalls`, `runGroup`, `stepHalls`,
`drawHalls`, `drawHallScene`) is in the second block, and single player depends on it, so a change
made for multiplayer can break single player. The first block also uses `esc`, `toTitle`, `debug`
and `mloop` from the second. This works only because none of them is called before both blocks have
loaded.

| Area | Main names |
|---|---|
| Names and looks | `X` (first names), `Y` (titles), `newWiz`, `TSUUL` |
| Drawing basics | `path`, `poly`, `oval`, `line`, `glint`, on the game canvas's context `g` |
| Characters | `wizard(c,w,x,y,scale,front,up,bob,pose)` (x,y = feet; `up` = arms raised; `pose` may have `sit`, `shut` (eyes) and `still` (statues), `day` (no glow from the gem), `noShadow` and `light` (the opening cutscene); its parts are private to it), `minotaur`, `axe`, `spider` |
| Rooms and halls | `newRooms`, `caves` (`geo`, `paintRoom`, `hallGeo`, `paintHalls`, `wall`, `paintMouth`, `paintGlow`, `carve`, `scatter`, `cells`, `boulder`, `prepare`), `drawRoom`, `drawHalls`, `drawHallScene`, `loot`, `torch`, `rune` |
| Hallway logic (both modes) | `buildHalls`, `runGroup`, `stepHalls` |
| Sounds with an echo | `cave` (`step`: bare feet on stone or grass, `stomp`: the Minotaur), used by the rooms and the opening cutscene; the older ones are `tone`, `thud`, `fanfare`, `dadum` |
| Single player | `hud`, `bust`, `heap`, `menu`, `enterLabyrinth`, `start`, `enter`, `loop`, `walk`, `chase`, `finish` |
| Multiplayer | `openLobby`, `openSetup`, `openPick`, `startMulti`, `multiRoom`, `mloop`, `drawMulti`, `drawNames`, `endMulti` |
| Small pictures | `portrait` draws the wizards on the choosing screens and the statues at the screen's own sharpness |
| Opening cutscene | `opening` (`paint`, `build`, `scene`, `blaze`, `flames`), `bull` (`POSES`, `draw`, `eyes`), `intro` (`play`, `step`, `draw`, `speech`, `doorsAt`, `walkAt`, `beastAt`, `beast`, `smoke`, `score`); `#intro` in the HTML |
| Custom wizards | `creator` (`make`, `pick`, `draft`, `roll`, `dice`, `build`, `show`, `scene`), `nameAllowed`, `locks`, `bestScore`; `#create` and `#roster` in the HTML |
| Title screen | `entrance` (`paint`, `flames`, `gold`); the menu itself is HTML and CSS (`#title`, `#tmenu`) |
| Records | `rec` (localStorage key `wizlab`), `score`, `askInitials`, `showScores`, `statue` |
| Meadow ending | `startMeadow`, `meadow`, `paintMeadow`, `happyTune` |
| 33-treasure cutscene | `LINES`, `layout`, `say`, `startCut`, `cutscene`, `paintCity`, `paintEarth`, `waterColumn`, `treasureChest` |

**State.** `W` is the single-player run and `M` the multiplayer match; at most one is non-null. Each
has `.state` and `.t` (seconds in that state).

- `W.state`: `room` → `fade` → `halls` → `out` → `room`; or `mino` (caught) → `end`. After room 33:
  `meadow` or `cut`, then `end`.
- `M.state`: `room` → `leave` → `fade` → `halls` → `out`; `attack` when the Minotaur arrives; `end`.

## Rules of the game

**Rooms.** 33 of them. The number carved in the floor starts at 1, so the last room reads 33. (`newRooms`
makes 34 entries; the extra is a spare.)

**Score** is "1 in N": the odds of surviving `n` rooms with at least `k` treasures, `3^n` divided by
the number of such paths. 33 treasures is 3^33 (5,559,060,566,555,523). If the score is below the
number of runs played in that mode, the sentence ends with "." instead of "!", and it is omitted if also
below 10. Multiplayer results are one line each, always ending in ".": "River the Obnoxious: 5 rooms, 3
treasure, 1 in XX odds." The odds are omitted by the same test.

**Run counters** are separate: `rec.plays` for single player, `rec.multi` for multiplayer, where every
player in a match adds one. Records from before the split keep their whole old total as single player.

**Minotaur.** Kept as a distance ("gap") behind the players. Players move at 300 px/s and he at 240,
he reaches 95 px, and he is never more than 7 seconds behind. Footsteps grow louder over the last 5
seconds. In multiplayer he takes only those who have not yet chosen a door. He can only catch people in a room; in hallways he follows, then stands where he stopped
until the screen changes.

**Hallways.** All three are always shown. An unchosen treasure hall still has its pedestal, and an
unchosen spider hall gets falling dust and a spider that slides halfway down. Everyone freezes while
someone celebrates a treasure.

**The corner of the screen** (single player, `hud`; not in the endings): the wizard's name where the opening cutscene put it (its letters 8 pixels from the bottom), their bust above it (`bust`), with the middle of the face over
the middle of the name, and beside that their treasure in a heap (`heap`), which 33 pieces complete. The bust without its hat is a fifth of the screen tall, so every face is the same size and hats rise
above. They hold up their wand (30 degrees from vertical, away from the head, and light gray, since black would vanish) or staff; a lantern is not shown. The heap may cover part of the left hallway.

The name is on two lines, with "the" beside the shorter part (`stacked`). Over 400 wizards the bust is 188 pixels wide on average on the 1600-pixel stage (hat included), or 232 with what is held up.

**In play the wizards are twice their first size** (`PLAY`, `big`), in both modes. On the way into a tunnel they shrink just enough to fit its mouth (`shrink`),
by scaling the kept picture down (`pose.shrunk`): a new picture for every frame once made this a slideshow. The spider and the Minotaur are still
their old size, to be settled when they are redrawn.

**Endings** (single player):
- Fewer than 33 treasures: the meadow. The wizard sits under the oak, treasure scatters, sleep, fade.
- All 33: the cutscene, then "Press any key to advance". Esc asks to skip and goes to high scores.
  Its bottom line says "go to the main menu" because the owner asked for that wording.
  Each sentence appears whole, fading in over 0.2 seconds (`FADE_IN`), then stands for a second per
  four words (`WORDS_PER_SECOND`) before the next one or the fade-out; `layout` works this out from
  the text. The last screen, words and chest together, fades in over 3 seconds (`END_FADE`), and its
  glints stay on the coins: the heap in the chest and those on the floor.
  Where a screen has two separate blocks of words, the first one ends without punctuation,
  except "Congratulations!".
- Multiplayer has only a placeholder victory message.

**High scores.** Top 10, with a podium of stone statues for the top three. A newer score goes above an
equal older one. Initials are up to 3 characters; multiplayer asks everyone on one screen, showing
each player's keys. Back and "Reset all records" stay pinned to the top (for now), since the list is taller than most
windows; Esc also closes the screen. Merlin the Top Dog (MER, 3^15) is there from the start.

**Multiplayer.** Up to 14 players on one machine, each with three keys. Each has a list to choose from (`openPick`): "Random Wizard" at the top, then all the custom wizards.
Their keys go up, roll the dice and go down, clicks work too, and Enter begins at once. Desktop only: the owner said to disregard local multiplayer on mobile. Single player must
work on desktop and mobile. The app will run in landscape, so always assume that; the upright phone layout (`tall`) needs no more work.

- Default schemes: A S D, J K L, the arrows, Num 1 2 3. All four also work in single player.
- Key setup: conflicting keys pulse red and block starting. Clicking a square only highlights it.
  Backspace erases at once: the highlighted key, or the one before if that square is empty.
- Banned keys: function keys, modifiers, Enter, Tab, Escape, lock keys, system and media keys.
  Backspace is the eraser.

**Wizards** have a section of their own, below. The owner curates the name and title lists; don't prune them.
Text calls a wizard "they".

**Esc during play** asks "Are you sure you want to quit?" while the game carries on underneath. The
cutscene's skip prompt, by contrast, pauses.

**Saved records.** Players already have records in their browsers. If the `wizlab` format or a saved
name changes, migrate the old data, as was done for Merlin.

## Custom wizards

The menu: Enter Labyrinth, High Scores, then three buttons that are locked (dark, and "50 Points to Unlock" over them when pointed at): Multiplayer (50), Use Custom Wizard (100) and
Create Custom Wizard (50), in that order. They open when the high score list has a run of that many points, Merlin's not counting, so resetting the records locks them again. The wizards themselves are kept
separately (localStorage key `wizlab-custom`) and survive that.

**Create** is laid out after a sketch by the owner, who wanted nothing but the layout taken from it. `D` is the wizard being made. It keeps every colour, even of what cannot be seen just now, as asked:
the hair colour of a bald wizard is there when they get hair. `build` turns it into an ordinary wizard, with two more fields: `custom`, and `beard`, a colour of its own for all facial hair (rolled
wizards have no `beard`). Each change makes a new object, because pictures are kept by object.

- The owner's rules: names at most 20 characters a field, in Arial or the nearest free font; everything is editable, rare features included; dark skin does not turn hair black; the skin tone slider and the
  wheel both work, and the last one touched decides; hair and beard change together or separately (the link between them); the dice leave a name that was typed, and roll one that was rolled or emptied.
- **Names:** no swear words "spelled plainly and singly", and no n-word in any form, even nested. Longer names that contain a swear word are fine, so are "A55hole", bastard and crap. The owner calls it a
  soft-edged rule and will test it. The words are from two public lists (MIT), less the mild ones, in base64 (`SWEARS`). To see them: `atob(SWEARS)`.
- Names can hold any character, so **put `esc` round every name that goes into HTML**.
- Claude's own choices: the question before unsaved changes are lost, the counter for each feature including the rare ones, "Enter again" sending in the same custom wizard, eyebrows taking a chosen hair colour,
  the cave behind both screens (`HALL`, a room with `plain`: no tunnels, number or decorations), and a long name being made smaller in the corner of the screen (`fitName`).
- Height goes from 15% smaller to 15% larger, more than the 5% that is rolled. Anything drawn round a wizard has to leave room for that (`BOX` in the cutscene, for one).
- The button above the wizard turns them round. Its two bent arrows are the owner's sketch: plain circular arrows might have meant "undo". The wizard just pops from one side to the other, which
  is on trial: the version before (41f94dc) squashed them flat and out again, like a turning card.
- Colours and height change the wizard only when the mouse is let go, as asked. The circles beside the colour names are radio buttons.
- The list shows seven whole buttons at a time and stops at whole ones, because the owner wants each to have a hard bottom edge. The + under it does not scroll. The trash cans always show.
- Both screens are laid out at 1600 by 900 and scaled to the stage, on phones too (`layout`).

## The caves

The owner's design: not a building but a natural or semi-natural cave system. They have many more ideas for random variety, so expect to add to it. `caves` draws it, for both modes.

- **One floor, larger than any screen** (`paintFloor`), painted once in gray. Each room takes a random part of it, turned either way, in the colour of its own stone. The walls are painted over it, so any shape of wall can stand on it.
- **The room** fills the width of the screen. The far wall is an arc in three parts, and in each the tunnel lies in one of three places (`rm.spots`), so the distances between tunnels vary. There
  are no doors. Dark rock fills the two near corners.
- **The mouth of a tunnel is a separate piece laid on top of the finished wall** (`paintMouth`), so any size can stand anywhere. Each is between 1 and 2 times the size of the first version (`rm.sizes`).
- **Hovering lights the tunnel from within, as if a light had been turned on out of sight** (`paintGlow`): the passage bends, and the light is round the bend. It never fills the mouth and has no outline.
- **Runes** (`RUNES`, `rune`) float in the mouths: half transparent, muted colours, and half the bloom of the old symbols. They are Elder Futhark. Left out on purpose: othala, sowilo, algiz, tiwaz and
  eihwaz, which hate groups have taken up, and jera, which looked like one of them. Don't add them back.
- **The number is carved into the floor** (`carve`) with see-through light and dark shapes, as the owner described. It is somewhat deeper than the inch they asked for, so that it can be read.
  Its font, `Numerals`, is the ten digits of Texturina, which the owner chose from sixteen.
- **Floor decorations** (`DECOR`, `DRAW`, `scatter`): 3 to 7 to a room, each with a seed for its size, turn and variety. The owner calls the present ones "common", so rarer ones may follow: skull (three
  orientations), long bones (the same), stain, stone (four versions), pile of small stones, scrape, mushrooms (four varieties). To add one, give it a name in `DECOR` and a drawing in `DRAW`.
- The owner is going to draw some mouths, and the glow as they want it. To send them something to draw on: a room or hallways with a plain stone colour and no decorations, at twice the size.
- **The hallways** are the same stone, in six styles (`KINDS`) that are all nearly straight: at most a narrow point or something that juts in a little, enough to tell them apart. Each may be flipped, and
  `at` says how far along the feature is. **The wizard must never have to change course to get round anything.** `hallX` is the middle.
- **Light belongs on the floor and walls, never on top of the pedestal** or anything else that stands in a hallway, so what stands there is drawn after the light (`stand`).
- **Only a hallway that someone walks through has torches.** The others are dim (`DARK`) but visible, so that a missed spider looms in the darkness (its eyes shine) and a missed treasure can be made out.
- A wall is a line along its foot covered in stones, which are the cells of a Voronoi diagram (`cells`). Half of the points are left out, so the stones vary in size; before that it looked like cobblestones.
  Each stone has its own shade and a side lit by the nearest torch (`lightAt`), with ink between the stones, some of it thick, some thin, some missing.
- Everything is rolled with the rooms, before the run begins, and looks give nothing away: `newRooms` rolls them separately from the outcomes.
- Rooms and hallways are painted once each, in small slices ahead of time (`prepare`), and kept. The flames, symbols, props and characters are drawn live.
- Claude's own choices, not singled out by the owner: the cobweb was kept, torches stand between the tunnels, and the old effect of three dark strips swinging from the doors to the hallways was dropped.

## Wizards

`newWiz` rolls them. **Every feature is rolled separately:** the owner never wants one to go with another (a sad
mouth for sad eyes, say). The only pairing is brows with eyes, at the owner's request.

### What can be rolled

| Feature | Ordinary, equal shares | Rare, 1 in 20 |
|---|---|---|
| Hat `w.hat` | pointy, hood, none (a fourth is still to come) | crown |
| Eyes `w.eyes` | 0 neutral, 1 surprised, 3 angry, 4 sleepy | 5 yellow reptile eyes, no eyebrows |
| Nose `w.nose` | 0 rounded, 1 pointy, 2 wide, 4 ordinary | 5 reptile nose |
| Mouth `w.mouth` | 0 smile, 1 frown, 2 straight line, 5 smirk | 4 open grin with fangs |
| Hair length `w.len` | 0 bald, 1 ears, 2 shoulders, 3 back | a colour from `RARE_HAIR`, on any length |
| Held item `w.item` | 0 empty, 1 wand, 2 staff, 3 lantern | an orb, still to come |

- Facial hair (`w.face`): a coin flip for any at all (3 is none), then 5 straight, 6 curly, 7 cowboy (mustache with stubble)
  or 8 pencil (thin mustache and soul patch). No rare roll.
- Skin: 1 in 3 white, otherwise a random shade, with black hair for darker shades; 1 in 20 is green, red, blue or purple.
- Rare hair is rolled before length, so a bald wizard just looks ordinary. The two long beards (straight and curly) match it; brows,
  mustaches, stubble and the soul patch keep the ordinary colour that was rolled (`w.brow`).
- Robe (`robeColour`): nine muted hues with equal shares, dark more often than bright; black and white 1 in 25 each, pastels
  1 in 20. The pointed hat, the crown's middle gem and the staff's gem match it.
  (The crown's gem sits low, with as much gold below it as beside it. It and the two red ovals have dark settings.)
- Spectacles 1 in 8; `w.specs` is the frame's colour, a third each black, dark gold and a random dark gray (pale frames vanished against the face).
- Left-handed (`w.left`) 1 in 10.
- Size (`w.size`): anywhere from 5% smaller to 5% larger.
- No first name or title is repeated on screen or on the high score list.
- 1 in 1000 is Tsuul the Observer, a fixed character: flat black robe with no bar, empty-handed. Merlin is fixed too.

**Saved wizards.** The high score list keeps each wizard's features by number, so the gaps in the numbering are retired
styles: never reuse one. A saved wizard with a retired feature fails `drawable` and gets the word "error" for a
statue, as the owner asked. Newer fields may be missing: no `item` is empty-handed, no `left` is right-handed, no `size` is the standard size, and `specs` of
`true` is a black frame. Add any new option to `drawable`. Retired art is in the commit history (the horns up to 0aee6cc).

### Outlines

Black lines, a heavy one round the whole figure (`OUTER`, 1.75) and light ones between its parts (`INNER`, .8). The owner chose this
over one weight throughout, loves it, and calls the game's style cartoony. The spider and the Minotaur should be drawn this way when
they are rebuilt.

- `figure` draws the wizard, `picture` adds the outlines and keeps the result, and `wizard` pastes it. Each wizard is drawn once per pose and
  scale, so the lines cost nothing while playing. Whatever changes a wizard's look must make a new object, or the old picture stays.
  The lantern is the exception: it flickers, so it is drawn live.
- A line is made by spreading a part's silhouette. **Any new part must be wrapped in `inked`**, or given `edging` if it is a simple
  shape. Leave cast shadows out of the silhouette by checking `masking`, or they get a line of their own.
- No line between front and back hair, or between a beard and hair of the same colour (`joined`). The beard's line follows the nose
  where the nose hangs over it. A joined beard has no line at its top corners, but where long hair hangs beside it, out of a hood,
  its line starts at the jaw (`JAW`, `lineFrom`).
- From behind, a hood has no line below the neck, and the sleeves' lines (with or without a hood) start partway down, so that it
  all reads as one robe.
- **An outline keeps one thickness along its whole length.** Where one has to stop, it ends round; it never tapers.
- From the front, a sleeve's line runs from the cuff .8 of the way to the armpit. The open mouth with fangs has a thin line of its own.
- In the close-up of the opening cutscene the outer line is thin too (`pose.outer`, .8), on trial, and heavy again once the picture pops out.
- A thin line runs all round each eye (`eyeLine`), but not round the lids of sleepy eyes.
- Statues have no outlines (`pose.still`).

### How wizards are drawn

- **Light comes from the upper right.** Left sides and undersides are in shade (`SHADE`), even on something mirrored.
- **Shadows never stack.** None falls on another shadow or on an area already drawn as shaded, and none spills off what it
  lands on. So shade is painted as a solid colour, not laid over in layers: `skinShade`, `relief` (any outline), and
  `tone` for shadows on hair.
- **Two sets of units.** Inside `wizard()` the head is drawn squeezed to `HEAD_W` (.85) of its width. The robe, hood, eyes, mouth,
  beard and held items use the robe's own width; between the head's `c.scale` and its `restore`, wrap them in `flat()`.
- **Order matters** from the front: robe, arms and held item, `hoodSides`, the wand, head, short hair, long hair, face, beard,
  nose, spectacles, then the hat or `hoodBrow`. Each hat casts its shadow on every layer as it is drawn (`cast`).

Things the owner settled by looking, which should stay as they are:

- Long hair falls down the chest with a hood (and is hidden from behind), and down the back without one. A pointed hat
  pinches it at the brim (`pinch`). A bald skull is as tall as a head of hair, and its curve is halfway
  between the squarer first version and a perfect half circle (`SCALP`).
- No shading around the eyes, except the fold between angry brows and the lids of sleepy eyes. No clown noses.
- The two corners of a reptile eye are level (`REPTILE`), and its pupil is upright. They have a black outline and no glow round them, but keep their colour in the dark (`eyeGlow`). The brim of a hat stays dark.
- The rare nose is only ever called the reptile nose. It lies under facial hair; the other noses lie over it.
- Mouths are thin lines, black except where that would not show (`mouthLine`). Mustaches tilt with a smirk.
  The soul patch is a sharp triangle. With the fangs, it and the pencil mustache move apart: the mustache clears the teeth, and skin shows between the mouth and the patch.
  The reptile nose moves up then too, so that the mustache does not touch it.
- The curly beard is symmetrical. No metallic hair.
- The wand is a flat black cylinder: no taper, highlight or white tip. On a dark robe (`DARK_ROBE`) it is light gray. The lantern itself stays dim, because a stronger glare
  drew too much attention.
- The lantern and the staff's gem both give off light (`gemGlow`). Only the lantern casts any: a circle on the floor (`lanternLight`, `floorLight`, `pool`) in rooms and
  hallways, also when it is set down for a treasure. It stops at the walls (`onFloor`), and the wizard casts a shadow in it, so that it is dark under and behind the robe (`lampShadow`, also
  used in the opening cutscene). Neither happens in the meadow, which is in daylight.
- When the spider takes someone, what they carried falls from their hand and stays on the floor (`lying`), without a sound: the owner had the noises removed. A lantern stays upright and lit.
- Whatever is carried goes in the favoured hand: the right, or the left for the left-handed (`mirrored`; the lantern used to be in the other hand). In a treasure
  celebration the wand stays in the raised hand, and a staff or lantern is simply on the floor, on the side where it is held as seen from behind, since they put it down before turning round. In the
  meadow, where they sit facing us, they lie in the grass on the side where they are held from the front (`putDown`), and treasure lands clear of them (`covers`).
- Feet are seen only when sitting. `SINK` is how far the body sinks: less means a longer torso.

The lantern flickers by the clock, so `portrait` keeps redrawing any wizard who has one. Do the same for the orb.

### Shadows from the wizard's own lantern (opening cutscene)

A wizard with a lantern keeps their normal colours in the dark, except where their own body blocks the lantern. There they are exactly as dark as a wizard
without one: the owner wants those shadows at the deepest level of darkness. The usual shading stays underneath. The owner first thought of
drawing an overlay for every part, in both directions, and chose this instead: the shadows are worked out from the parts' silhouettes and the place of the flame
(`shadeOn`, with the shape of each kind of part in `FORM`), so they suit either hand, and new hats, hair and robes get theirs from `inked`. Noses, brows and the pointed hat have
their own rules (`shadeNose`, `shadeHat`). Edges are crisp. The mouth, the feet and views from behind have none. Once the torches burn, a quarter of the effect is left.

## The title screen

The entrance to the labyrinth: stone blocks jutting from a rocky mountainside at night. Its angle and structure were first measured
from a picture the owner had made with another AI. The style they asked for is old NES cartridge art: less
detailed than that picture, more detailed than the wizards. They called the result very beautiful.

- `paint(k)` draws the scene once, on a stage of 1672x941, as two pictures: the colour of each surface and the light falling on it
  (`light(shape, moon, fire)`), multiplied together at the end. To relight something, change its last two numbers.
- `flames` redraws only the fire, every frame. The random numbers are seeded, so the painting is always the same; adding or
  removing something shifts every random detail painted after it.
- The scene fills the window, except on an upright phone, where it is zoomed out to show both torches, with black above and below.
- The layout of the title and buttons follows the owner's sketch at 1920x1080. The moon hangs between the two pines so that it
  is clear of the title.
- **The building is drawn from measurements in space.** The owner noticed that the bricks right of the door were wider than those on the left, though the pier
  should partly hide them. So it was built as a symmetrical model in Three.js (`tools/title-3d.html`), seen through a camera fitted to the old drawing, and redrawn from that. In
  `paint` every corner goes through `spot(x,y,z)` (1 unit is about a wizard's height; `EYE` and the numbers after it are the camera), and one function, `pier`, draws both piers.
  To change the building, change the measurement in both files. Never place its corners by eye on the picture. The torches (`TORCH`) are placed the same way.
- The cliffs, plants, boulders and ground are still flat drawings. `seed` is set by hand after the building, so that changing it does not disturb them.
- The camera is low, so level surfaces above the steps cannot be seen. The bright ledges on the piers are sloping stones.
- **Enter Labyrinth** plays the opening cutscene and then goes into the first room, with a random wizard. The owner dropped the wizard-selection screen; it
  survives as a debug button. (Multiplayer still has its own.)
- The buttons' amber (#fab229) is sampled from a flame in the owner's picture, and lightens on hover.
- `gold` draws the title: chiselled gold letters in Cinzel at 700 (the owner tried 900 and disliked its wide strokes, the E above all), lit by the torch from the lower right and the sky
  from the upper left. It flickers, and firelight runs across it every seven seconds. The owner likes both the gold and the letters.
- The emblem over the door is the sign of the Minotaur, a rune-like symbol the owner designed (`EMBLEM`, in the pixels of their drawing; also in `tools/title-3d.html`). It has the raised golden look
  of the circle and bar it replaced. It is three runes joined into a triangle. Claude reads them as
  mannaz (man) on the left, uruz (the aurochs, a wild bull) on the right and thurisaz (giant, thorn) at the foot; the owner has confirmed the three runes, but not yet which.
- The page stays black until the fonts are ready (the event `fontsin`, the class `ready` on `#stage`) and then fades in, because the lettering used to jump from one font to another.

## The opening cutscene

It plays in single player on "Enter Labyrinth" and again on "Enter again" after a run (`enterLabyrinth` calls `intro.play`). The debug buttons
go straight to their rooms. The run begins only when the cutscene ends (`start`), so the Minotaur's clock is not running. About 27 seconds:

1. Fade to black (.5 s), then 2 seconds of black, with the Skip button from the first moment of it. Space, either Enter or a click on it skips: half a
   second to black, half a second into the first room. The game's canvas still holds the last run, so it must stay covered until then. Esc goes back to the title.
2. The words appear one at a time, in quotation marks, with a rumble for each syllable (`rumble`), shaped by its vowel but not understandable.
3. A crack, and the doors open outward: 20 degrees in half a second, then on in seven lurches to 75 over four seconds, with one low, constant rumble (`grind`;
   creaks that followed the lurches sounded like laughter). The words fade in .2 s, and the wizard's name appears in the bottom left corner, where it stays for the whole run.
   **The first 1.9 seconds are a close-up** (`closeUp`, `CUT`): the very same view of the doors as the hallway's, `ZOOM` (3.61) times larger. **It is the showcase of the wizard**, so that all the work on their faces gets a good look:
   they are lit more strongly than at any other time (`FULL`, `shine`), which fades into torchlight in the second after it (`EASE_OUT`). They take their first
   step, and the picture pops out to the whole hallway. They chose this distance from a cropped
   screenshot, after two versions that were much closer, and later asked for 10% more: **the wizards have too little detail to be seen any larger than this**. The landing hides their legs below the knees (`DOWN`).
4. Seen from the hallway, which lightens with the doors, the wizard climbs the stairs into view: `LEGS` has the speeds of the walk (stairs, landing, hallway).
   The torches outside light them from the start, whether or not they realistically could: the owner asked to fudge it (`lightOn`). Then they walk through the shadow of the doorway, a
   moment of darkness that the owner is glad of, above all for the staff's glowing gem, and into the hallway where the torches light up.
5. As they step over the threshold (1/3 the height of the doors) the torches blaze up, the left one just before the right. They do not stop there: the owner tried a pause and dropped it for
   the close-up. They walk under the camera with the same bare footsteps as in the game, which go on more quietly, out of sight, until the cutscene ends.
6. The Minotaur falls from the hole in the ceiling. The wind of his fall lays the flames flat, stretches them thin and puts them out, so he is seen in full light only for a moment. The
   smoke, light gray circles the size of golf balls (1.68 inches) at 70% opacity, is carried off by the same wind and then rises, for two seconds.
7. He lands in a squat, now only a silhouette with glowing red eyes before the open door, rises to his feet in two seconds, reaching back to grip the axe towards the end, snorts (he does not
   roar), and stomps forward until he has blacked out the screen. Then the first room.

The owner calls the whole of it phenomenal, close to what they had pictured, and fully shippable as it is. They mean to make small changes to the particles and the like, and to
redraw the Minotaur in their own style, over the picture from `tools/draw.py minotaur`.

The owner likes the timing as it is and the seven lurches. **The sound of the voice is "absolutely perfect": never change `rumble`**, even when the other sounds are
rebuilt. The doors' sound is still not right, but is left for that rebuilding. Claude's own choices, not singled out by the owner: how dark a wizard without a lantern gets in the doorway and the two shadows from the torches.

How it is kept fast: see the comments above `gapAt` in `opening`. In short, three finished paintings are blended, only the doorway is put together for each frame, and the
light is worked out a little at a time while the title screen is up. The rest is painted during the black, which lasts longer if a slow machine needs it.
The wizard is drawn at two sizes and scaled (one melts into the other, and the thinnest lines of the face are the same in both (`fine`), because the eyes used to grow suddenly), and once more in full light for the close-up (`portraitOf`), which has finished paintings of its own (`set.near`).
`intro.step(seconds)` moves it by hand, which is how to film it frame by frame.

The Minotaur is a set of joints in `POSES`, blended from one pose to the next, so new movements only need new poses. He is only drawn from the front. The one in the rooms
(`minotaur`, `axe`) is still the old drawing.
His joints move at 5 frames a second (`held`, `KEYS`) while he travels smoothly: his smooth movement clashed with the simpler game, as if he came from another film. Every key pose keeps its own moment.
The owner kept all his joints, because the articulation makes him especially threatening. They call the cutscene done for now. To look at him: `python3 tools/draw.py minotaur out.png`.

The set is laid out in three dimensions (1 unit = a wizard's height) and projected. `opening.paint(k,{deg,lit})`
paints it with the doors open to any angle and the hallway's torches on or off, and works out the light for every point;
`opening.at(x,y,z)` says where a point falls on the screen. To look at it: `python3 tools/draw.py scene 75 on out.png`.
The owner means to sketch over the mountains, on the output of `python3 tools/draw.py view out.png`.

- Settled by the owner: the torches flank the door; the wizard's scale; flames plainer than the title screen's (three flat shapes).
- The camera is high and tilted down (`EYE`, `TILT`). The tilt is worked out so that the top of the frame touches the same spot of the
  ceiling as in the first version, which was level with the middle of the doors. The hole is there, 2/3 as wide as the doorway and partly out of frame.
- The owner placed the view by the joints of the end wall (`ROWS`), counting from the top of the arch: peaks halfway between the 4th and the 5th,
  set by lowering the camera, because the forest took up too much of the picture. The far edge of the stone was at the 2nd from the bottom, then half as far again above the landing. No road, moon or
  mist: single pines merge into dense forest. No tree grows on the mountains, which are bare stone. **The mountains are the main dish and the
  trees are the mashed potatoes:** each mountain has its own hand-drawn shape and height (`mountain`), with wide feet and low broken stone before the
  first tree, and the forest is a low band with a ragged top (`meet`).
- The stone ground is gray, to set it apart from the landing, and has no lines across it; only its pebbles are outlined. A boulder sunk in the ground
  shows its end from behind the left door, and two stones lie near the right one. The stars are scattered, not real constellations, and so many that the
  sky looks textured, as the owner remembers it from Mount Shasta (about half that density). Many are bright: they asked not to lean on faint ones.
- Light on the landing and doors is worked out with real shadows (`seen`). The doors shade it from the torches outside (`OUTSIDE`, out
  of sight on the title screen's piers). Each inside torch lights the nearer half of the opposite door, and where the two beams cross there is a
  slightly brighter triangle at the near side of the landing. All of it moves as the doors open.
- The hallway's floor by the door matches the bright triangle, so that they run together. With the torches off, the night throws a subtle cone of
  light with a very soft edge down the hallway floor; the torches drown it. The owner likes the level of light with the torches on and off.
- A deep red runner with a gold fringe (`runner`) starts a few inches from the doorway and runs out of the picture. It has two creases across it: a
  short one 2 inches tall on the right, a foot from the end, and a longer, subtler one near the camera. 1 inch is 1/66 of a unit.
- The inner edges of the doors have dark outlines.

## The figures behind the cutscene

Check these before rewording any caption.

- 3^33 is about 19 million times the Powerball jackpot odds (1 in 292,201,338).
- 8 billion people x 700,000 tries is about 3^33.
- 3^33 drops of 0.05 mL is about 278 million cubic metres: a square column about 1,360 ft wide and one
  mile high, which the caption rounds to a quarter mile wide. The Freedom Tower is 1,776 ft tall on a 200 ft base, so that is about 3 times its height
  and 6 to 7 times its width.

## Size and sharpness

**The picture is always 16:9, in every window and on every screen** (the owner's rule, after buttons slid under each other in a narrow window). `fitStage` lays everything out on `#stage`, 1600 by 900, and
scales it as one piece, with black bars where the window has another shape. So nothing has to adapt to a width: lay things out for 1600 by 900 and they stay put.
On phones the stage has the same shape at the screen's own size. The one exception is a phone held upright, which still gets the old class `tall`; the game is meant for landscape.

- In the CSS use `calc(N*var(--vw))` and `--vh`, never real `vw`, `vh` or media queries on the window. In code use `STAGE.W` and `STAGE.H`,
  and listen for `stagefit` instead of `resize`.
- The game canvas fills the screen: 720 units high and `view.W` wide (1280), with 360 in the middle, so its left edge is `view.L` (-280).
  It has up to twice as many pixels (`RES`). `isPointInPath` needs real pixels.
- The meadow and the 33-treasure cutscene are still drawn in the square from 0 to 720, with black on both sides.

## Debug buttons (title screen)

| Button | Effect |
|---|---|
| Debug: 14 bots | Full multiplayer match played by bots |
| Debug: floor 33 | Last room with 15 treasures, to reach the meadow (the spider can still win) |
| Debug: choose from 4 wizards | The old selection screen: a row of four, each with the view from behind below. Its Reload button re-rolls the wizards but not the labyrinth (`rollPicks`) |
| Debug: 33 treasure scene | Jumps into the cutscene |

All of them record real runs and scores, on the owner's wishes for the bots and the floor-33 button.
"Reset all records" clears them. Remove or hide these before a public release.

## Traps

- **Global names collide silently.** Everything is global. A missing `const` once overwrote the
  function `hush` and broke the main menu.
- **The skyline exists twice.** `paintCity()` is a copy of the building code in `nyc-skyline.html`.
  Change both, or merge them in the clean-up pass.
- **The skyline was drawn from another photographer's watermarked photo** (by Andrew Prokos). It is
  original code, but compare the two for closeness before any commercial release.
- **The workshop is on hold** and far behind the game: wizard art now goes straight into the game. When the
  wizards are nearly done, the owner wants the workshop updated from the game to play with.
- **Fonts are embedded** as base64 at the very end of the game file, with the licence text they must
  travel with: EB Garamond for the cutscene (`CUT_FONT`), `Numerals` for the numbers in the floor (digits only), Cinzel for everything else. Georgia is only
  the fallback, also used for the arrow symbols. Long lines there are the font data; don't print them.
- **Sound has never been checked by ear** by Claude. Ask the owner. They like the Minotaur's steps (`cave.stomp`), now used in the rooms too.
- A `git push` notice saying the repository moved is only a capitalisation difference and harmless.
- Leftovers safe to delete in the clean-up: `drawHall` (singular), the global `parts`, `W.took`, and
  the `from=='hall'` branch of the chase.

## Testing

```
python3 tests/smoke.py
```

Needs Python with Playwright and Chromium. It plays through the main paths and fails on any page
error. It does not judge looks or sound: for visual changes, use `tools/draw.py` or
take screenshots, and look at them, including in the hall, the meadow, the choosing screen and the statues.
Set `W.t`, `W.cut`, door outcomes and so on from the test to jump to a moment.

For a syntax check alone, extract the two script blocks and run `node --check`.

## Open items

**The statues will be replaced by portraits**, so disregard any flaws in them. The spider and the Minotaur will be rebuilt from the ground up.
The treasure and the pedestal are also still in their raw first form. The title screen and the wizards are close to final, and set the standard.

**Next, says the owner:** the treasures and the pedestal; their drawings of cave entrances, and of the glow inside them.

The owner expects most of what is left to be their own redrawings, for Claude to add, and small adjustments. They may put a pre-alpha build on itch.io.

**Now:** the caves, in their second version (the owner likes the style, how the walls join, and the light in the hallways) and still being adjusted by eye, with more random variety to come. Also open: the meadow and the 33-treasure cutscene do not have the title screen's
proportions yet, the owner's sketch of the opening cutscene's mountains, and the lore paragraph, with the short story behind it.

Wizards, a to-do list from the owner, who is stepping away from character design for a while:

- Wand glint effects.
- Robe styles.
- Lantern styles.
- Crown styles.
- Facets for the crown's small red jewels, perhaps (the middle one, `bigGem`, now uses the staff's `jewel`).
- Afro hairstyles for darker-skinned wizards: short natural hair, neat thin braids, dreadlocks, none big enough to interfere with hats.
- A pulsing orb of energy in the hand, as the 1 in 20 held item.
- Many more titles (`Y`). The owner curates the list.
- A fourth ordinary hat, which the owner is still thinking of.

Everything else raised by the owner and not yet built:

- Toward the end of the project, all sound effects and music are rebuilt from the ground up (except the voice in the opening cutscene). Claude is to build a tool
  first, with which the owner can try out sounds quickly.
- More kinds of trap, such as a falling floor.
- Multiplayer victory screen (currently a placeholder).
- Changes to the oak tree.
- Devlogs or video of progress.
- Commenting and organising the code for open-source readers; adding a licence.
- Cinzel is on trial as the game's font, but settled for the title.
