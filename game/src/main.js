// THE NINTH BELL — an escape room in the Meridian Archive.
// Puzzle chain (every step is clued inside the room):
//   1. Wren's note: the drawer code is the year the tower was raised,
//      carved where everyone looks — the brass plaque reads RAISED 1874.
//   2. Drawer (keypad 1874) holds a crank handle and torn page I: the
//      shelves keep the harbour bells' casting order — ASH, BIRCH,
//      CEDAR, DUNE. Pull the named books in that order.
//   3. The compartment behind the shelves holds a brass key; it opens
//      the glass cabinet, which holds a vial of oil.
//   4. The crank winds the grandfather clock; it strikes, settles at
//      9:41, and its little door opens on torn page II: the vault
//      remembers the hour the tide took the lower stair — nine
//      forty-one. Oil her wheel first; she bites.
//   5. Vault: oil the wheel, set the dials 9-4-1, turn the wheel.

import { draw, ROOM, DESK, BOOKS, SHELF_COMPARTMENT, CLOCKV, VAULTV, BAR_Y, W, H } from './art.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const PAGE1 = {
  title: 'Torn page I — in Wren’s hand',
  lines: [
    'The shelves keep the casting',
    'order of the harbour bells:',
    '',
    'ASH first, then BIRCH,',
    'then CEDAR, and DUNE last.',
    '',
    'Pull them so, one after another,',
    'and the wall will answer.',
  ],
};
const PAGE2 = {
  title: 'Torn page II — in Wren’s hand',
  lines: [
    'The vault remembers the hour',
    'the tide took the lower stair:',
    '',
    'nine forty-one.',
    '',
    'Oil her wheel first. She bites',
    'anyone who hurries her dry.',
    '',
    '— and mind the ninth bell.',
  ],
};
const NOTE = {
  title: 'Wren’s note',
  lines: [
    'If the tide has locked you in,',
    'do not panic. The room was',
    'built to let its keeper out.',
    '',
    'The drawer code is the year',
    'this tower was raised. It is',
    'carved where everyone looks',
    'and no one reads.',
    '',
    'Everything after that, the',
    'room will tell you itself.',
  ],
};

function freshState() {
  return {
    view: 'start',
    flags: {
      noteRead: false, plaqueRead: false, drawerOpen: false,
      hasCrank: false, hasPage1: false, shelfSolved: false,
      hasKey: false, cabinetOpen: false, hasOil: false,
      clockWound: false, hasPage2: false, oiled: false, vaultOpen: false,
    },
    inventory: [],
    selected: null,
    keypad: '',
    dials: [0, 0, 0],
    pulled: [],
    message: 'The tide has sealed the door. Somewhere, a bell is counting.',
    overlay: null,
    mouse: { x: 0, y: 0 },
    hoverLabel: '',
    hoverRect: null,
    hoverKey: null,
    hoverBtn: null,
    elapsed: 0,
    startedAt: 0,
    hints: 0,
    clicks: 0,
    muted: false,
    clockAnim: 0,
    vaultAnim: 0,
    wheelRot: 0,
    grade: '',
    lastTickSecond: -1,
    thunderAt: 26,
  };
}

let S = freshState();

function say(msg) {
  S.message = msg;
  statusEl.textContent = msg;
}

function give(id) {
  if (!S.inventory.includes(id)) S.inventory.push(id);
}

function take(id) {
  S.inventory = S.inventory.filter((i) => i !== id);
  if (S.selected === id) S.selected = null;
}

function has(id) {
  return S.inventory.includes(id);
}

// Forgiving item use: a selected wrong item explains itself; no
// selection but the right item in the bag uses it anyway.
function tryUse(needed, wrongMsg) {
  if (S.selected && S.selected !== needed) {
    say(wrongMsg);
    sfx.locked();
    return false;
  }
  if (!has(needed)) return false;
  S.selected = null;
  return true;
}

const HINTS = [
  () => !S.flags.noteRead && 'Hint: start at the desk. Wren left a note, and she built this room to be escaped.',
  () => !S.flags.drawerOpen && 'Hint: the drawer wants the year the tower was raised. Read the brass plaque above the vault — it is in plain sight.',
  () => !S.flags.hasPage1 && 'Hint: the open drawer holds two things. Take both, and read the torn page.',
  () => !S.flags.shelfSolved && 'Hint: page I names the bells’ casting order. Pull ASH, BIRCH, CEDAR, DUNE on the shelves, in that order.',
  () => !S.flags.hasKey && 'Hint: the compartment behind the shelves is open. Take the brass key.',
  () => !S.flags.cabinetOpen && 'Hint: the brass key fits the glass cabinet’s padlock.',
  () => !S.flags.hasOil && 'Hint: take the oil vial from the cabinet.',
  () => !S.flags.clockWound && 'Hint: the crank handle from the drawer winds the grandfather clock.',
  () => !S.flags.hasPage2 && 'Hint: the clock’s little door opened when it struck. Take the second page and read it.',
  () => !S.flags.oiled && 'Hint: page II says to oil the vault wheel before turning it. Select the oil, then click the vault.',
  () => 'Hint: set the vault dials to nine, four, one — the hour on page II — then turn the wheel.',
];

function giveHint() {
  for (const h of HINTS) {
    const msg = h();
    if (msg) {
      S.hints += 1;
      say(msg);
      sfx.paper();
      return;
    }
  }
}

function grade() {
  const score = S.elapsed + S.hints * 90;
  if (score < 300) return 'S — Wren would be proud';
  if (score < 540) return 'A — a keeper’s escape';
  if (score < 900) return 'B — out before the ninth bell';
  return 'C — wet shoes, but out';
}

function openVault() {
  S.flags.vaultOpen = true;
  sfx.vaultOpen();
  say('Bolts draw back like a held breath let go. Dawn is on the other side.');
  setTimeout(() => {
    S.grade = grade();
    S.view = 'end';
    sfx.bell(3);
  }, 2600);
}

function turnWheel() {
  if (!S.flags.oiled) {
    sfx.wheelScreech();
    say('The wheel screeches a quarter-turn and jams. Dry iron. It wants oil first — page II warned you.');
    return;
  }
  if (S.dials.join('') !== '941') {
    sfx.wheelCreak();
    setTimeout(() => sfx.clunk(), 500);
    say(`The wheel turns, something deep inside refuses, and it clunks back. The dials read ${S.dials.join('-')} — the vault remembers a different hour.`);
    return;
  }
  S.wheelRot += Math.PI * 2;
  openVault();
}

function windClock() {
  if (S.flags.clockWound) {
    say('The clock ticks steadily now, hands resting at 9:41. It has told you its secret.');
    return;
  }
  if (!tryUse('crank', 'That does not fit the winding socket. It wants a crank handle.')) {
    if (!has('crank')) say('The winding socket is empty. The crank handle is missing — where would Wren keep it?');
    return;
  }
  S.flags.clockWound = true;
  sfx.ratchet();
  say('The crank turns, the pendulum wakes, and the clock strikes — then settles, hands at 9:41. A little door above the face clicks open.');
  setTimeout(() => sfx.bell(2), 1100);
}

function unlockCabinet() {
  if (S.flags.cabinetOpen) {
    if (!S.flags.hasOil) {
      S.flags.hasOil = true;
      give('oil');
      sfx.pickup();
      say('You take the oil vial. “For the wheel,” the label says, in Wren’s hand.');
    } else {
      say('Jars of lampblack, tide tables, a tin of biscuits from 1874. Nothing else you need.');
    }
    return;
  }
  if (!tryUse('key', 'The padlock does not care about that. It wants a key.')) {
    sfx.locked();
    say(has('key')
      ? 'The padlock rattles.'
      : 'Locked. Through the glass: jars, ledgers, and a vial labelled OIL. The padlock wants a brass key.');
    return;
  }
  S.flags.cabinetOpen = true;
  sfx.keyJingle();
  setTimeout(() => sfx.unlock(), 260);
  say('The brass key turns sweetly. The cabinet door swings open — the oil vial is yours to take.');
}

function oilWheel() {
  if (S.flags.oiled) return false;
  if (!tryUse('oil', 'That will not help the wheel. It wants oil.')) return false;
  S.flags.oiled = true;
  take('oil');
  sfx.oil();
  say('Oil runs into the wheel’s axle and the iron sighs. Now she will turn — if the dials remember right.');
  return true;
}

function pullBook(name) {
  if (S.flags.shelfSolved) {
    say('The named books rest where the mechanism left them.');
    return;
  }
  const order = ['ASH', 'BIRCH', 'CEDAR', 'DUNE'];
  const expected = order[S.pulled.length];
  if (name === expected) {
    S.pulled.push(name);
    sfx.book();
    if (S.pulled.length === 4) {
      S.flags.shelfSolved = true;
      setTimeout(() => sfx.compartment(), 250);
      say('ASH, BIRCH, CEDAR, DUNE — somewhere inside the wall, a counterweight drops. A compartment slides open between the shelves.');
    } else {
      say(`${name} tilts forward and stays, held by something inside the shelf. ${S.pulled.length} of 4.`);
    }
  } else {
    S.pulled = [];
    sfx.bookWrong();
    say(`${name} tilts — and every named book thumps back flush. Wrong order. The mechanism resets.`);
  }
}

function keypadPress(k) {
  if (S.flags.drawerOpen) {
    say('The drawer is already open. The keypad has done its work.');
    return;
  }
  if (k === 'C') {
    S.keypad = '';
    sfx.click();
    return;
  }
  if (k === '⌫') {
    S.keypad = S.keypad.slice(0, -1);
    sfx.click();
    return;
  }
  if (S.keypad.length >= 4) return;
  S.keypad += k;
  sfx.keypad();
  if (S.keypad.length === 4) {
    if (S.keypad === '1874') {
      S.flags.drawerOpen = true;
      setTimeout(() => sfx.drawer(), 200);
      say('1874 — the year on the plaque. The drawer slides open: a crank handle and a torn page.');
    } else {
      sfx.keypadBad();
      say(`${S.keypad} — a flat buzz. Not the year this tower was raised.`);
      S.keypad = '';
    }
  }
}

function readItem(id) {
  if (id === 'page1') { S.overlay = PAGE1; sfx.paper(); return true; }
  if (id === 'page2') { S.overlay = PAGE2; sfx.paper(); return true; }
  return false;
}

// ---------- hotspots ----------

function inRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function roomHotspots() {
  return [
    { ...ROOM.plaque, id: 'plaque' },
    { ...ROOM.vault, id: 'vault' },
    { ...ROOM.clock, id: 'clock' },
    { ...ROOM.cabinet, id: 'cabinet' },
    { ...ROOM.painting, id: 'painting' },
    { ...ROOM.shelf, id: 'shelf' },
    { ...ROOM.window, id: 'window' },
    { ...ROOM.desk, id: 'desk' },
    { ...ROOM.rug, id: 'rug' },
  ];
}

function deskHotspots() {
  const list = [{ ...DESK.note, id: 'note' }];
  if (S.flags.drawerOpen && !S.flags.hasCrank) {
    list.push({ x: DESK.drawer.x + 52, y: DESK.drawer.y + 96, w: 152, h: 150, id: 'take-crank', label: 'Take the crank handle' });
  }
  if (S.flags.drawerOpen && !S.flags.hasPage1) {
    list.push({ x: DESK.drawer.x + 232, y: DESK.drawer.y + 96, w: 152, h: 150, id: 'take-page1', label: 'Take the torn page' });
  }
  list.push({ ...DESK.drawer, id: 'drawer' });
  return list;
}

function shelfHotspots() {
  const list = BOOKS.map((b) => ({
    x: b.x - 6, y: b.y - 8, w: b.w + 12, h: b.h + 46,
    id: `book-${b.name}`, label: `Pull ${b.name}`,
  }));
  if (S.flags.shelfSolved && !S.flags.hasKey) {
    list.unshift({ ...SHELF_COMPARTMENT, id: 'take-key', label: 'Take the brass key' });
  }
  return list;
}

function clockHotspots() {
  const list = [
    { ...CLOCKV.socket, id: 'socket' },
    { ...CLOCKV.door, id: 'pendulum' },
    { x: CLOCKV.faceX - CLOCKV.faceR, y: CLOCKV.faceY - CLOCKV.faceR, w: CLOCKV.faceR * 2, h: CLOCKV.faceR * 2, id: 'face', label: 'Clock face' },
  ];
  if (S.flags.clockWound && !S.flags.hasPage2) {
    list.unshift({ x: 578, y: 74, w: 124, h: 104, id: 'take-page2', label: 'Take the second page' });
  }
  return list;
}

function vaultHotspots() {
  const list = [{ ...VAULTV.wheel, id: 'wheel' }];
  VAULTV.dialXs.forEach((dx, i) => {
    list.push({
      x: dx - VAULTV.dialR - 8, y: VAULTV.dialY - VAULTV.dialR - 34,
      w: (VAULTV.dialR + 8) * 2, h: (VAULTV.dialR + 8) * 2 + 40,
      id: `dial-${i}`, label: `Dial ${i + 1} — click top/bottom to turn`,
    });
  });
  return list;
}

function hotspots() {
  if (S.view === 'room') return roomHotspots();
  if (S.view === 'desk') return deskHotspots();
  if (S.view === 'shelf') return shelfHotspots();
  if (S.view === 'clock') return clockHotspots();
  if (S.view === 'vault') return vaultHotspots();
  return [];
}

function keypadKeyAt(x, y) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  for (let i = 0; i < keys.length; i++) {
    const bx = DESK.keypadX + (i % 3) * (DESK.keyW + DESK.keyGap);
    const by = DESK.keypadY + Math.floor(i / 3) * (DESK.keyH + DESK.keyGap);
    if (x >= bx && x <= bx + DESK.keyW && y >= by && y <= by + DESK.keyH) return keys[i];
  }
  return null;
}

function inventoryAt(x, y) {
  const slot = 62;
  for (let i = 0; i < S.inventory.length; i++) {
    const sx = 150 + i * (slot + 10);
    const sy = BAR_Y + 38;
    if (x >= sx && x <= sx + slot && y >= sy && y <= sy + slot - 16) return S.inventory[i];
  }
  return null;
}

function buttonAt(x, y) {
  if (S.view === 'start') {
    return inRect({ x: W / 2 - 150, y: 470, w: 300, h: 62 }, x, y) ? 'begin' : null;
  }
  if (S.view === 'end') {
    return inRect({ x: W / 2 - 140, y: 560, w: 280, h: 54 }, x, y) ? 'again' : null;
  }
  if (inRect({ x: 1126, y: BAR_Y + 10, w: 76, h: 30 }, x, y)) return 'hint';
  if (inRect({ x: 1196, y: BAR_Y + 10, w: 76, h: 30 }, x, y)) return 'sound';
  if (S.view !== 'room' && inRect({ x: 22, y: 22, w: 132, h: 40 }, x, y)) return 'back';
  return null;
}

// ---------- actions ----------

function act(id, x, y) {
  if (id.startsWith('book-')) { pullBook(id.slice(5)); return; }
  if (id.startsWith('dial-')) {
    const i = Number(id.slice(5));
    const up = y < VAULTV.dialY;
    S.dials[i] = (S.dials[i] + (up ? 1 : 9)) % 10;
    sfx.dial();
    say(`The dials read ${S.dials.join(' · ')}.`);
    return;
  }
  switch (id) {
    case 'plaque':
      S.flags.plaqueRead = true;
      sfx.click();
      say('The brass plaque, polished by a century of glances: “MERIDIAN ARCHIVE · RAISED 1874.”');
      break;
    case 'window': {
      sfx.click();
      const tide = Math.min(1, S.elapsed / 900);
      say(tide < 0.4
        ? 'Rain, a turning lighthouse beam, and the tide already over the harbour steps. It will not wait for you.'
        : 'The tide is halfway up the window now. The ninth bell cannot be far.');
      break;
    }
    case 'painting':
      sfx.click();
      say('Four harbour bells on their posts, smallest to largest, painted at dusk. Someone loved them enough to hang them indoors.');
      break;
    case 'rug':
      sfx.paper();
      say('Under the rug: floorboards, a chalk arrow pointing at the shelves, and Wren’s initials. She was here before you.');
      break;
    case 'desk':
      S.view = 'desk';
      sfx.click();
      say(S.flags.drawerOpen
        ? 'The desk drawer stands open.'
        : 'Wren’s note, and a drawer with a four-digit keypad.');
      break;
    case 'shelf':
      S.view = 'shelf';
      sfx.click();
      say(S.flags.shelfSolved
        ? 'The compartment behind the shelves stands open.'
        : 'Ledgers, tide tables — and four books named ASH, BIRCH, CEDAR and DUNE.');
      break;
    case 'clock':
      S.view = 'clock';
      sfx.click();
      say(S.flags.clockWound
        ? 'Tick. Tock. The clock is alive again, resting at 9:41.'
        : 'Stopped at two minutes to midnight. The winding socket is empty.');
      break;
    case 'vault':
      if (S.selected === 'oil' && oilWheel()) break;
      S.view = 'vault';
      sfx.click();
      say(S.flags.oiled
        ? 'The oiled wheel waits. Three dials above it.'
        : 'A round steel door, three brass dials, and a wheel dry as bone.');
      break;
    case 'cabinet':
      unlockCabinet();
      break;
    case 'note':
      S.flags.noteRead = true;
      S.overlay = NOTE;
      sfx.paper();
      break;
    case 'drawer':
      say(S.flags.drawerOpen
        ? 'Cedar dust and an empty drawer.'
        : 'Locked. The keypad beside it wants four digits — the year this tower was raised.');
      sfx.locked();
      break;
    case 'take-crank':
      S.flags.hasCrank = true;
      give('crank');
      sfx.pickup();
      say('You take the crank handle. Heavy brass, worn smooth by Wren’s hand.');
      break;
    case 'take-page1':
      S.flags.hasPage1 = true;
      give('page1');
      sfx.paper();
      say('You take the torn page. Click it in your inventory to read it.');
      break;
    case 'take-key':
      S.flags.hasKey = true;
      give('key');
      sfx.keyJingle();
      say('You take the brass key. Somewhere in this room, a padlock is waiting for it.');
      break;
    case 'take-page2':
      S.flags.hasPage2 = true;
      give('page2');
      sfx.paper();
      say('You take the second page from the clock’s little door. Click it to read.');
      break;
    case 'socket':
      windClock();
      break;
    case 'face':
      sfx.click();
      say(S.flags.clockWound
        ? 'The hands rest at 9:41 — the hour the tide took the lower stair, if page II is to be believed.'
        : 'Two minutes to midnight, and has been for years. It needs winding before it will tell you anything.');
      break;
    case 'pendulum':
      sfx.click();
      say(S.flags.clockWound
        ? 'The pendulum swings with a soft, certain tick.'
        : 'The pendulum hangs still behind the glass, waiting for its crank.');
      break;
    case 'wheel':
      if (S.selected === 'oil' && oilWheel()) break;
      turnWheel();
      break;
    default:
      break;
  }
}

function begin() {
  S = freshState();
  S.view = 'room';
  S.startedAt = performance.now();
  say('The tide has sealed the door. Somewhere, a bell is counting. Start with the desk.');
  sfx.bell(1);
}

function onClick(x, y) {
  ensureAudio();
  if (S.overlay) {
    S.overlay = null;
    sfx.paper();
    return;
  }
  const btn = buttonAt(x, y);
  if (btn === 'begin' || btn === 'again') { begin(); return; }
  if (S.view === 'start' || S.view === 'end') return;
  if (btn === 'hint') { giveHint(); return; }
  if (btn === 'sound') {
    S.muted = toggleMute();
    say(S.muted ? 'Sound off. The rain keeps its own counsel.' : 'Sound on.');
    return;
  }
  if (btn === 'back') {
    S.view = 'room';
    sfx.click();
    say('Back in the archive room. Window, shelves, desk, cabinet, clock, vault.');
    return;
  }
  S.clicks += 1;
  if (y >= BAR_Y) {
    const item = inventoryAt(x, y);
    if (item) {
      if (readItem(item)) return;
      S.selected = S.selected === item ? null : item;
      sfx.click();
      if (S.selected) say('Selected. Now click where it belongs.');
    }
    return;
  }
  if (S.view === 'desk') {
    const k = keypadKeyAt(x, y);
    if (k) { keypadPress(k); return; }
  }
  const spot = hotspots().find((h) => inRect(h, x, y));
  if (spot) act(spot.id, x, y);
  else sfx.click();
}

function onMove(x, y) {
  S.mouse = { x, y };
  S.hoverBtn = buttonAt(x, y);
  S.hoverKey = S.view === 'desk' ? keypadKeyAt(x, y) : null;
  const spot = y < BAR_Y ? hotspots().find((h) => inRect(h, x, y)) : null;
  S.hoverLabel = spot ? spot.label : '';
  S.hoverRect = spot && S.view === 'room' ? spot : null;
  canvas.style.cursor = (spot || S.hoverBtn || S.hoverKey || inventoryAt(x, y)) ? 'pointer' : 'default';
}

function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  onMove(p.x, p.y);
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  onClick(p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  ensureAudio();
  if (S.overlay) { S.overlay = null; return; }
  if (S.view === 'start' && (e.key === 'Enter' || e.key === ' ')) { begin(); return; }
  if (e.key === 'Escape' && S.view !== 'room' && S.view !== 'start' && S.view !== 'end') {
    S.view = 'room';
    say('Back in the archive room.');
    return;
  }
  if (e.key === 'h' || e.key === 'H') giveHint();
  if ((e.key === 'r' || e.key === 'R') && S.view !== 'start') begin();
  if (e.key === 'm' || e.key === 'M') {
    S.muted = toggleMute();
    say(S.muted ? 'Sound off.' : 'Sound on.');
  }
  if (S.view === 'desk' && /^[0-9]$/.test(e.key)) keypadPress(e.key);
  if (S.view === 'desk' && e.key === 'Backspace') keypadPress('⌫');
});

// ---------- screenshot poses (real renders of preset states) ----------

function applyShot(name) {
  begin();
  S.elapsed = 214;
  S.startedAt = performance.now() - S.elapsed * 1000;
  if (name === 'start') {
    S.view = 'start';
    S.inventory = [];
    S.message = '';
  } else if (name === 'room') {
    S.flags.noteRead = true;
    S.flags.plaqueRead = true;
    S.flags.drawerOpen = true;
    S.flags.hasCrank = true;
    S.flags.hasPage1 = true;
    S.flags.shelfSolved = true;
    S.pulled = ['ASH', 'BIRCH', 'CEDAR', 'DUNE'];
    S.flags.hasKey = true;
    S.flags.cabinetOpen = true;
    S.flags.hasOil = true;
    S.flags.clockWound = true;
    S.clockAnim = 1;
    S.flags.hasPage2 = true;
    S.inventory = ['crank', 'page1', 'key', 'oil', 'page2'];
    S.selected = 'oil';
    S.dials = [9, 4, 1];
    S.view = 'room';
    say('Oil in hand, dials remembered: nine, four, one. The vault is waiting.');
  } else if (name === 'desk') {
    S.flags.noteRead = true;
    S.keypad = '187';
    S.view = 'desk';
    say('The plaque said RAISED 1874. Three digits in — one to go.');
  } else if (name === 'shelf') {
    S.flags.drawerOpen = true;
    S.flags.hasCrank = true;
    S.flags.hasPage1 = true;
    S.inventory = ['crank', 'page1'];
    S.pulled = ['ASH', 'BIRCH'];
    S.view = 'shelf';
    say('ASH, then BIRCH — held by the mechanism. CEDAR next, if page I is honest.');
  } else if (name === 'vault') {
    S.flags.drawerOpen = true;
    S.flags.hasCrank = true;
    S.flags.hasPage1 = true;
    S.flags.shelfSolved = true;
    S.pulled = ['ASH', 'BIRCH', 'CEDAR', 'DUNE'];
    S.flags.hasKey = true;
    S.flags.cabinetOpen = true;
    S.flags.hasOil = true;
    S.flags.clockWound = true;
    S.clockAnim = 1;
    S.flags.hasPage2 = true;
    S.flags.oiled = true;
    S.inventory = ['crank', 'page1', 'key', 'page2'];
    S.dials = [9, 4, 1];
    S.view = 'vault';
    say('Oiled, and the dials read 9 · 4 · 1. Turn the wheel, keeper.');
  }
  S.muted = isMuted();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);

// ---------- main loop ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (S.view !== 'start' && S.view !== 'end' && !shot) {
    S.elapsed = (now - S.startedAt) / 1000;
  }
  if (S.flags.clockWound && S.clockAnim < 1) S.clockAnim = Math.min(1, S.clockAnim + dt / 2.4);
  if (S.flags.vaultOpen && S.vaultAnim < 1) S.vaultAnim = Math.min(1, S.vaultAnim + dt / 2.2);
  if (S.flags.clockWound && S.view !== 'start' && S.view !== 'end') {
    const sec = Math.floor(t);
    if (sec !== S.lastTickSecond) {
      S.lastTickSecond = sec;
      sfx.tick(sec % 2 === 0);
    }
  }
  if (!shot && S.view !== 'start' && S.view !== 'end' && S.elapsed > S.thunderAt) {
    S.thunderAt = S.elapsed + 34 + Math.random() * 40;
    sfx.thunder();
  }
  draw(ctx, S, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
