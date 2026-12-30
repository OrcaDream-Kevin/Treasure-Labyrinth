# Treasure Labyrinth: project notes

Read this first. It records what the code cannot tell you: what the game is for, what the owner
wants, and where the traps are. **Check it against every change before pushing, and update it when
it has gone out of date.**

## What this is

A small 2D browser game for training and testing ESP, built as a "right brain" experience: stories
and consequences instead of timers and dashboards. A wizard crosses a subterranean labyrinth of
octagonal rooms. Each room has three doors marked with random coloured symbols:

| Door | Result |
|---|---|
| go | continue |
| gold | take a treasure, then continue |
| doom | a giant spider |

The game takes its premise at face value. The owner asked at the start not to have scepticism about
ESP's plausibility interjected.

**Invariant: every outcome is fixed before the player chooses.** `newRooms()` builds the whole run
when the wizard-selection screen loads (single player) or when the match starts (multiplayer). Never
decide or re-roll an outcome at or after the moment of choice.

The owner writes the specifications; Claude writes all the code. The intent is to release it as open
source. A Steam version and online multiplayer are possible someday, but not current work.

## Working with the owner

- Don't remark that something is finished or ready to move on from; the owner feels it as pressure.
- Long, detailed specs arrive in one go. Fill small gaps with sensible choices and say which ones
  you made, so they can be nitpicked.
- If a request rests on a wrong number or cannot work as worded, say so and offer the fix.
- When told "don't implement this yet", don't.
- No arbitrary restrictions in the software (for example, one player may start a multiplayer match).
- Level of art detail: the oak tree and the treasure chest were both singled out as exactly right.
- All art is drawn in code (Canvas vector shapes), with all sound synthesised (Web Audio). No image
  or audio files.
- Publish each finished round: commit, push to `main`, and give the owner the updated
  `wizard-labyrinth.html`. The commit history is how they browse old versions, so write commit
  messages that say what changed.
- The repository is public. Keep personal details out of it.

## Files

| File | What it is |
|---|---|
| `wizard-labyrinth.html` | The whole game: HTML, CSS and JavaScript in one file, no build step, no dependencies |
| `wizard-workshop.html` | Art workshop where wizard parts were designed. **Now behind the game** (see Traps) |
| `nyc-skyline.html` | The Lower Manhattan illustration on its own |
| `tests/smoke.py` | Headless browser check (see Testing) |
| `CLAUDE.md` | These notes |

## Map of the game code

The file is dense and lightly commented. A commenting and reorganising pass for human readers is
planned once features settle. Search by function name; line numbers move.

There are two `<script>` blocks sharing one global scope. The first holds shared art, sound, records
and single player. The second holds local multiplayer, the key setup, the keyboard handler for both
modes and the debug bots.

**The split is not clean.** All the hallway code (`buildHalls`, `runGroup`, `stepHalls`, `swing`,
`drawHalls`, `drawHallScene`) is in the second block, and single player depends on it, so a change
made for multiplayer can break single player. The first block also uses `esc`, `toTitle`, `debug`
and `mloop` from the second. This works only because none of them is called before both blocks have
loaded.

| Area | Main names |
|---|---|
| Names and looks | `X` (first names), `Y` (titles), `newWiz`, `TSUUL` |
| Drawing basics | `path`, `poly`, `oval`, `line`, `glint`, on the 720x720 canvas context `g` |
| Characters | `wizard` (x,y = feet; `pose.sit`, `pose.shut`; its parts `head`, `crown`, `pointyHat`, `cast` and so on are private to it), `minotaur`, `axe`, `spider` |
| Rooms and halls | `newRooms`, `drawRoom`, `drawHalls`, `drawHallScene`, `loot`, `torch`, `symbol` |
| Hallway logic (both modes) | `buildHalls`, `runGroup`, `stepHalls`, `swing` |
| Single player | `menu`, `start`, `enter`, `loop`, `walk`, `chase`, `finish` |
| Multiplayer | `openLobby`, `openSetup`, `openPick`, `startMulti`, `multiRoom`, `mloop`, `drawMulti`, `drawNames`, `endMulti` |
| Small pictures | `portrait` draws the wizards on the choosing screens and the statues at the screen's own sharpness |
| Records | `rec` (localStorage key `wizlab`), `score`, `askInitials`, `showScores`, `statue` |
| Meadow ending | `startMeadow`, `meadow`, `paintMeadow`, `happyTune` |
| 33-treasure cutscene | `LINES`, `layout`, `say`, `startCut`, `cutscene`, `paintCity`, `paintEarth`, `waterColumn`, `treasureChest` |

**State.** `W` is the single-player run and `M` the multiplayer match; at most one is non-null. Each
has `.state` and `.t` (seconds in that state).

- `W.state`: `room` → `fade` → `halls` → `out` → `room`; or `mino` (caught) → `end`. After room 33:
  `meadow` or `cut`, then `end`.
- `M.state`: `room` → `leave` → `fade` → `halls` → `out`; `attack` when the Minotaur arrives; `end`.

## Rules of the game

**Rooms.** 33 of them. The number on the rug starts at 0, so the last room reads 32. (`newRooms`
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

**Multiplayer.** Up to 14 players on one machine, each with three keys. Choosing a wizard takes two
presses. Desktop only: the owner said to disregard local multiplayer on mobile. Single player must
work on desktop and mobile.

- Default schemes: A S D, J K L, the arrows, Num 1 2 3. All four also work in single player.
- Key setup: conflicting keys pulse red and block starting. Clicking a square only highlights it.
  Backspace erases at once: the highlighted key, or the one before if that square is empty.
- Banned keys: function keys, modifiers, Enter, Tab, Escape, lock keys, system and media keys.
  Backspace is the eraser.

**Wizards.** "X the Y", with no first name or title repeated on screen or on the high score list.
1 in 3 is white, otherwise a random shade, with black hair for darker shades; and 1 in 20 is
green, red, blue or purple instead (`ODD_SKINS`). 1 in 1000 is Tsuul the
Observer. Robe colours come from `robeColour`: nine muted hues with equal shares, dark more often than
bright, black and white 1 in 25 each, pastels 1 in 20. Tsuul is flat black with no bar. The pointed hat and the crown's middle gem match the robe. The
front of the robe has a lighter bar with a black line in it and a pointed collar in the same colour. `robe`
draws it all; its shading rules (left side, undersides of sleeves, right-hand glow) follow the owner's spec.
A hooded robe has no collar: the bar runs up around the face instead. From the front the hood is layered:
`hoodSides` (with a dark opening that splits under the chin), head and short hair, long hair, face and beard,
`hoodBrow`. Its shapes are measured from sketches the owner drew over a render in Inkscape, which works well:
offer a large render with room to draw, and measure the lines that come back. **Hats, eyes, noses, mouths and hair each have four equal options and a 1 in 20 rare roll.** (For hair the rare
roll is a colour.) Hats: pointy, hood, none, and a fourth ordinary one that the owner is still thinking of; rare: the crown.
Retired: the cap, the horns (in the commit history up to 0aee6cc if they are ever wanted), sad eyes (2), upturned nose (3).
Their numbers are left as gaps and never reused; a saved wizard with one (`drawable`) gets the word
"error" in place of its statue. Eyes (`w.eyes`), measured from the owner's sketch: 0 neutral, 1 surprised,
3 angry, 4 sleepy, and 5 yellow reptile eyes (rare), which have no eyebrows. The others each have matching `brows`.
Upper lids are thick black lines. There is no shading around eyes, apart from the fold between angry brows and the heavy
lids of sleepy eyes, both from the sketch. The old glowing red eyes (`w.red`) are retired.
Noses (`drawNose`): 0 rounded, 1 pointy, 2 wide, 4 ordinary, and 5 the reptile nose (rare), slits with folds in
the skin around them. Call it that and nothing else. No
clown noses. They sit in front of facial hair, except the reptile nose, which lies under it, always in the same place.
Mouths (`drawMouth`, `w.mouth`), measured from the owner's sketch: 0 smile, 1 frown (with a little shade under the
lip), 2 straight line, 5 smirk (higher on the viewer's right), and 4 an open grin with fangs, 1 wizard in 20. The smirk replaced
an open oval (3, retired) because too many wizards looked unhappy. All but the grin
are thin black lines, never thinner than about a pixel. `mouthLine` swaps the black for the
skin's own colour on a dark beard, and for a lighter one on dark skin.
Hair (`w.len`): 0 bald, 1 ear-length, 2 shoulder-length, 3 back-length. The outline is built from `tube` locks (`FRINGE`,
`BEHIND`, `OVER_HOOD`, `BACK`); the flat pieces of shade and light inside it (`FRINGE_PAINT` and so on) are measured from the
owner's sketch and clipped to it by `paintHair`. The hair over a hood has no sketch and follows the same style.
Rare hair (1 in 20) is a colour from `RARE_HAIR`: red, green, light blue, dark blue or purple, on whatever length is rolled
next. If that is bald the wizard just looks ordinary, so about 1 in 27 shows a rare colour. Eyebrows
and facial hair then keep the ordinary hair colour that was rolled (`w.brow`). The metallic silver hair and beard
are retired.
A bald skull (`bald`, in `headPath`) is taller and flatter on top, level with the top of a head of hair. With a hood, long hair
falls down the chest and is hidden from behind; without one it goes down the back. The owner likes both: keep them.
A pointed hat pinches the hair at the brim to the width of the cone (`pinch`), and it spreads out below.
Hat shadows on hair use `tone`, a solid shaded hair colour, so they
merge with the locks' own shading instead of stacking.
Facial hair (`w.face`), measured from the owner's sketch: a coin flip decides whether there is any (`NO_BEARD`, 3),
then one of four is picked: `STRAIGHT` 5, `CURLY` 6, `COWBOY` 7 (a mustache with stubble) or `PENCIL` 8 (a thin
mustache and a soul patch). There is no rare roll. The curly beard has
the same outline on both sides, with sideburns that shrink to a point, so it does not rely on blending into hair
of its own colour. Both mustaches tilt 10 degrees with a smirk
and move up a little so its corner shows (`SMIRK_SHIFT`). The pencil mustache moves up to clear the fangs. Mustaches are drawn over the mouth; the owner wants to see how much
of the mouth the cowboy one hides before adjusting it. 0, 1, 2 and 4 are retired numbers.
Held items (`w.item`), from the owner's sketch, four equal options: `EMPTY` 0, `WAND` 1, `STAFF` 2, `LANTERN` 3; a rare orb is to
come. Wand and staff are in the hand on the viewer's left from the front, the lantern in the other;
1 wizard in 10 is left-handed (`w.left`) and has everything the other way round, lit from the same side. The wand is a flat black cylinder:
no taper, highlight, outline or white tip (the owner saw a version with one). It stays in the raised hand
during a treasure celebration; staff and lantern are simply on the floor, with no animation (`putDown`). In the meadow
all three lie in the grass, and treasure lands clear of them (`covers`). The staff's gem (`jewel`) takes the robe's colour; the owner
loves the gems and the wood grain. The lantern stays dim: a stronger glare was tried and drew too much attention. It flickers by the clock, so the choosing screens redraw any portrait that has one; statues get it unlit
(`pose.still`). Wizards saved before this have no `item` and are empty-handed. Merlin has a staff, Tsuul nothing (both Claude's choice).
Half-moon spectacles (`w.specs`, 1 wizard in 8, the odds being Claude's choice) began as an experiment of the owner's.
`w.specs` is the colour of the frame: a third each black, gold and a random gray (`frameColour`); `true`, from older saves, is black.
Feet (`feet`) are also from the sketch, seen only when sitting; the robe's front then ends in a point over the dark `lap`, and
`SINK` is how far the body sinks (less means a longer torso).
**Every feature is rolled separately.** The owner never wants one facial feature to correspond with another (a
sad mouth for sad eyes, say). The brows go with the eyes because the owner asked for that pairing.
The owner curates the name and title lists; don't prune them. Text calls a wizard "they".

**Esc during play** asks "Are you sure you want to quit?" while the game carries on underneath. The
cutscene's skip prompt, by contrast, pauses.

**Saved records.** Players already have records in their browsers. If the `wizlab` format or a saved
name changes, migrate the old data, as was done for Merlin.

## The figures behind the cutscene

Check these before rewording any caption.

- 3^33 is about 19 million times the Powerball jackpot odds (1 in 292,201,338).
- 8 billion people x 700,000 tries is about 3^33.
- 3^33 drops of 0.05 mL is about 278 million cubic metres: a square column about 1,360 ft wide and one
  mile high, which the caption rounds to a quarter mile wide. The Freedom Tower is 1,776 ft tall on a 200 ft base, so that is about 3 times its height
  and 6 to 7 times its width.

## Debug buttons (title screen)

| Button | Effect |
|---|---|
| Debug: 14 bots | Full multiplayer match played by bots |
| Debug: floor 33 | Last room with 15 treasures, to reach the meadow (the spider can still win) |
| Debug: 33 treasure scene | Jumps into the cutscene |

All three record real runs and scores, on the owner's wishes for the bots and the floor-33 button.
"Reset all records" clears them. Remove or hide these before a public release. The same goes for the "Reload" button on the
single-player choosing screen, which re-rolls the three wizards but not the labyrinth (`rollPicks`): it is temporary.

## Traps

- **Global names collide silently.** Everything is global. A missing `const` once overwrote the
  function `hush` and broke the main menu.
- **The skyline exists twice.** `paintCity()` is a copy of the building code in `nyc-skyline.html`.
  Change both, or merge them in the clean-up pass.
- **The skyline was drawn from another photographer's watermarked photo** (by Andrew Prokos). It is
  original code, but compare the two for closeness before any commercial release.
- **The workshop is on hold.** Its head, pointed hat and crown are in the game, and new wizard art now
  goes straight into the game, shown to the owner as enlarged PNGs. When the wizards are nearly done, the
  owner wants the workshop updated from the game to play with. It also lacks the game's names, titles,
  skin odds and poses.
- **Fonts are embedded** as base64 at the very end of the game file, with the licence text they must
  travel with: EB Garamond for the cutscene (`CUT_FONT`), Cinzel for everything else. Georgia is only
  the fallback, also used for the arrow symbols. Long lines there are the font data; don't print them.
- **Sound has never been checked by ear** by Claude. Ask the owner.
- A `git push` notice saying the repository moved is only a capitalisation difference and harmless.
- Leftovers safe to delete in the clean-up: `drawHall` (singular), the global `parts`, `W.took`, and
  the `from=='hall'` branch of the chase.

## Testing

```
python3 tests/smoke.py
```

Needs Python with Playwright and Chromium. It plays through the main paths and fails on any page
error. It does not judge looks or sound: for visual changes, take screenshots and look at them.
Set `W.t`, `W.cut`, door outcomes and so on from the test to jump to a moment.

For a syntax check alone, extract the two script blocks and run `node --check`.

## Open items

**Next: designing the title screen.**

Wizards, a to-do list from the owner, who is stepping away from character design for a while:

- Wand glint effects.
- Robe styles.
- Lantern styles.
- Crown styles.
- Facets for the crown's jewels (the staff's `jewel` is the standard to match).
- Afro hairstyles for darker-skinned wizards: short natural hair, neat thin braids, dreadlocks, none big enough to interfere with hats.
- A pulsing orb of energy in the hand, as the 1 in 20 held item.
- Many more titles (`Y`). The owner curates the list.
- A fourth ordinary hat, which the owner is still thinking of.

Everything else raised by the owner and not yet built:

- Bring the rest of the wizard up to the detail of the pointed hat and crown (lit from the
  upper right, with cast shadows). **Shadows never stack:** no shadow falls on another shadow or on an
  area already drawn as shaded, and none spills off what it lands on. The robe and
  hood are in, with the owner still refining. `hand` (three ovals, from another
  sketch) serves every pose; the sitting arms are spread wide on purpose.
- The owner will probably scale the wizards up during play, to read their faces better.
- More kinds of trap, such as a falling floor.
- Multiplayer victory screen (currently a placeholder).
- Changes to the oak tree.
- Devlogs or video of progress.
- Commenting and organising the code for open-source readers; adding a licence.
- Cinzel is on trial as the game's font; the owner likes it on the title screen but has not settled it.
