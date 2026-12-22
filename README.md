# THE NINTH BELL — an escape room in the Meridian Archive

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/2iic3an/make-fun-ninth-bell/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/2iic3an/make-fun-ninth-bell/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**THE NINTH BELL** is a complete, original escape-room game for the
browser. The tide has sealed the Meridian Archive and you are its night
keeper. Rain on the arched window, a lighthouse beam turning outside,
the water climbing the harbour wall — and inside, a room that was built
to let its keeper out, if the keeper reads carefully.

## The chain

Every step is clued inside the room; nothing needs guessing:

1. **Wren's note** on the desk: the drawer code is the year the tower
   was raised, *"carved where everyone looks and no one reads."* The
   brass plaque above the vault says **RAISED 1874** — in plain sight
   the whole time.
2. **The keypad drawer** (1874) holds a crank handle and **torn page
   I**: the shelves keep the harbour bells' casting order — **ASH,
   BIRCH, CEDAR, DUNE**. Pull the four named books in that order and
   the wall answers with a hidden compartment.
3. **The brass key** from the compartment opens the **glass cabinet**,
   which holds a vial of oil.
4. **The crank** winds the **grandfather clock**. It strikes, settles
   at **9:41**, and its little door opens on **torn page II**: *the
   vault remembers the hour the tide took the lower stair — nine
   forty-one. Oil her wheel first; she bites.*
5. **The vault**: oil the great wheel, set the three brass dials to
   **9-4-1**, and turn. Dawn is on the other side.

Wrong book order resets the mechanism; a dry wheel screeches and
jams; wrong dials clunk back. A progressive **Hint** button always
points at the next honest step (and costs you grade), the timer and
click count run throughout, and the ending grades your escape S–C.

## Playing

- Mouse explores: hover names everything, click to examine, open
  close-ups (desk, shelves, clock, vault) and work the locks.
- Click an inventory item to select it, then click where it belongs;
  pages open to read. Forgiving by design — if the right item is in
  your bag, the room lets you use it.
- Keyboard: digits and Backspace on the keypad, `Esc` back to the
  room, `H` hint, `M` mute, `R` restart the escape.

Presentation is all hand-built with no assets and no dependencies:
a lamplit room drawn in canvas paths — flickering oil lamp, dust
motes, rain and a rising tide outside the window, a swinging
pendulum, gilt book spines — and a fully synthesized WebAudio bank:
rain, paper, keypad beeps, book-thuds, a key jingle, clock ticks,
the harbour bell, a screeching dry wheel and the vault letting go.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. The entry program hands
the game in for judging:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to the output and writes
`dossier.json` with the vendored make.fun library in
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page shell; everything else is canvas
- `game/src/art.js` — the room and its close-ups, drawn in paths
- `game/src/main.js` — the puzzle chain, hotspots, inventory, hints
- `game/src/audio.js` — synthesized rain, bells and iron (WebAudio)
- `screenshots/` — the room, the keypad desk, the named books and
  the vault, rendered by the game itself (`?shot=room|desk|shelf|vault`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=9bwdhkc7&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
