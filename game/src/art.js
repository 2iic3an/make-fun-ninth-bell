// THE NINTH BELL — all art is drawn with canvas paths at run time.
// One lamplit archive room at night: rain on the arched window, the tide
// climbing the harbour wall outside, a stopped clock, four named books,
// a glass cabinet and a round vault door. Close-up views (desk, shelves,
// clock, vault) redraw the same objects large enough to work on.

export const W = 1280;
export const H = 720;
export const BAR_Y = 632; // inventory bar starts here

export const ROOM = {
  window: { x: 64, y: 84, w: 236, h: 348, label: 'Arched window — the tide is climbing' },
  shelf: { x: 332, y: 104, w: 228, h: 424, label: 'Archive shelves' },
  painting: { x: 592, y: 92, w: 168, h: 128, label: 'Painting — four harbour bells' },
  cabinet: { x: 604, y: 262, w: 152, h: 272, label: 'Glass cabinet (locked)' },
  plaque: { x: 776, y: 52, w: 288, h: 46, label: 'Brass plaque above the vault' },
  vault: { x: 782, y: 146, w: 276, h: 392, label: 'The vault door' },
  clock: { x: 1084, y: 100, w: 132, h: 438, label: 'Grandfather clock — stopped' },
  desk: { x: 80, y: 448, w: 412, h: 180, label: "Archivist's desk" },
  rug: { x: 516, y: 536, w: 372, h: 80, label: 'Worn rug' },
};

export const DESK = {
  note: { x: 104, y: 132, w: 316, h: 396, label: "Wren's note" },
  drawer: { x: 472, y: 196, w: 436, h: 332, label: 'Locked drawer' },
  keypadX: 948,
  keypadY: 238,
  keyW: 64,
  keyH: 56,
  keyGap: 12,
};

export const BOOKS = [
  { name: 'ASH', color: '#7a3b2e', x: 238, y: 150, w: 54, h: 168 },
  { name: 'BIRCH', color: '#c8b083', x: 612, y: 150, w: 54, h: 168 },
  { name: 'CEDAR', color: '#3e5c4b', x: 420, y: 368, w: 54, h: 168 },
  { name: 'DUNE', color: '#8a6d3b', x: 966, y: 368, w: 54, h: 168 },
];
export const SHELF_COMPARTMENT = { x: 522, y: 352, w: 236, h: 184, label: 'Hidden compartment' };

export const CLOCKV = {
  faceX: 640, faceY: 252, faceR: 176,
  socket: { x: 838, y: 408, w: 92, h: 92, label: 'Winding socket — the crank is missing' },
  door: { x: 566, y: 452, w: 148, h: 140, label: 'Pendulum door' },
};

export const VAULTV = {
  cx: 640, cy: 358, r: 244,
  dialY: 196, dialR: 46, dialXs: [512, 640, 768],
  wheel: { x: 530, y: 292, w: 220, h: 220, label: 'Vault wheel' },
};

const SERIF = 'Georgia, "Times New Roman", serif';

// deterministic pseudo-random so wood grain / book spines never shimmer
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wood(ctx, x, y, w, h, base, dark, seed = 7, vertical = false) {
  const g = ctx.createLinearGradient(x, y, vertical ? x + w : x, vertical ? y : y + h);
  g.addColorStop(0, base);
  g.addColorStop(0.55, dark);
  g.addColorStop(1, base);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const rand = rng(seed);
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1;
  const lines = Math.floor((vertical ? w : h) / 9);
  for (let i = 0; i < lines; i++) {
    const p = rand() * (vertical ? w : h);
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(x + p, y);
      ctx.bezierCurveTo(x + p + 3, y + h * 0.3, x + p - 3, y + h * 0.6, x + p + 2, y + h);
    } else {
      ctx.moveTo(x, y + p);
      ctx.bezierCurveTo(x + w * 0.3, y + p + 3, x + w * 0.6, y + p - 3, x + w, y + p + 2);
    }
    ctx.stroke();
  }
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', String(alpha)));
  g.addColorStop(1, color.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${SERIF}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, '#2c3444');
  wall.addColorStop(0.7, '#232b3a');
  wall.addColorStop(1, '#1a212f');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 540);
  // panel mouldings
  ctx.strokeStyle = 'rgba(190,205,230,0.07)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) ctx.strokeRect(36 + i * 212, 40, 180, 452);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 512, W, 28); // skirting shadow line
  // floor boards in perspective
  const floor = ctx.createLinearGradient(0, 540, 0, BAR_Y);
  floor.addColorStop(0, '#4a3421');
  floor.addColorStop(1, '#2e1f13');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 540, W, BAR_Y - 540);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 540);
    ctx.lineTo(640 + i * 150, BAR_Y);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 552 + i * i * 6 + i * 12;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  void t;
}

function drawWindow(ctx, S, t) {
  const { x, y, w, h } = ROOM.window;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1626');
  sky.addColorStop(0.6, '#12304a');
  sky.addColorStop(1, '#1a4258');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 50, w, h + 50);
  // moon + halo
  glow(ctx, x + 168, y + 74, 90, 'rgba(210,228,255,A)', 0.35);
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath(); ctx.arc(x + 168, y + 74, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(160,175,200,0.5)';
  ctx.beginPath(); ctx.arc(x + 158, y + 66, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 178, y + 84, 4, 0, Math.PI * 2); ctx.fill();
  // distant headland + lighthouse beam sweeping
  ctx.fillStyle = '#0d1d2c';
  ctx.beginPath();
  ctx.moveTo(x, y + 268);
  ctx.quadraticCurveTo(x + 90, y + 228, x + 150, y + 262);
  ctx.lineTo(x + w, y + 250);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  const beamA = Math.sin(t * 0.35) * 0.5;
  ctx.save();
  ctx.translate(x + 196, y + 238);
  ctx.rotate(beamA);
  const beam = ctx.createLinearGradient(0, 0, -190, 0);
  beam.addColorStop(0, 'rgba(255,240,190,0.5)');
  beam.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-190, -26); ctx.lineTo(-190, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#16283c';
  ctx.fillRect(x + 188, y + 238, 16, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 191, y + 232, 10, 9);
  // tide water climbing with elapsed time
  const tide = Math.min(1, S.elapsed / 900);
  const waterY = y + h - 34 - tide * 92 + Math.sin(t * 1.4) * 3;
  const water = ctx.createLinearGradient(0, waterY, 0, y + h);
  water.addColorStop(0, 'rgba(46,110,140,0.85)');
  water.addColorStop(1, 'rgba(14,44,66,0.95)');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(x, waterY);
  for (let i = 0; i <= 12; i++) {
    ctx.lineTo(x + (w / 12) * i, waterY + Math.sin(t * 2.2 + i * 1.3) * 3.5);
  }
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const px = x + (w / 12) * i;
    const py = waterY + Math.sin(t * 2.2 + i * 1.3) * 3.5;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // rain streaks on the glass
  ctx.strokeStyle = 'rgba(190,220,250,0.4)';
  ctx.lineWidth = 1.4;
  const rand = rng(99);
  for (let i = 0; i < 70; i++) {
    const rx = x + rand() * w;
    const speed = 260 + rand() * 220;
    const ry = y + ((rand() * h + t * speed) % (h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 15);
    ctx.stroke();
  }
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#3d2c1c';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 90);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 90);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 18); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 176); ctx.lineTo(x + w - 4, y + 176);
  ctx.stroke();
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(x - 12, y + h, w + 24, 14);
}

function bookRow(ctx, x, y, w, h, seed, skip = []) {
  const rand = rng(seed);
  const palette = ['#6e3a2f', '#33506b', '#4a5d3a', '#7a5a2e', '#51384f', '#2f4f4a', '#845c3c', '#5d2f35'];
  let cx = x;
  while (cx < x + w - 16) {
    const bw = 15 + rand() * 17;
    if (skip.some(([sx, sw]) => cx + bw > sx && cx < sx + sw)) { cx += 4; continue; }
    const bh = h * (0.82 + rand() * 0.18);
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.fillRect(cx, y + h - bh, bw - 2, bh);
    ctx.fillStyle = 'rgba(232,205,150,0.75)';
    ctx.fillRect(cx + 2, y + h - bh + 9, bw - 6, 2.4);
    ctx.fillRect(cx + 2, y + h - 16, bw - 6, 2.4);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(cx + bw - 5, y + h - bh, 3, bh);
    cx += bw;
  }
}

function drawShelfUnit(ctx, S) {
  const { x, y, w, h } = ROOM.shelf;
  wood(ctx, x - 8, y - 10, w + 16, h + 18, '#503722', '#38250f', 21, true);
  ctx.fillStyle = '#241708';
  ctx.fillRect(x, y, w, h);
  const rows = 4;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    bookRow(ctx, x + 8, y + r * rowH + 8, w - 16, rowH - 18, 40 + r * 13);
    wood(ctx, x, y + (r + 1) * rowH - 8, w, 9, '#5d4126', '#3c2812', 30 + r);
  }
  // the four named books stand proud with gilt labels
  const spots = [
    { name: 'ASH', color: '#7a3b2e', bx: x + 34, by: y + 14 },
    { name: 'BIRCH', color: '#c8b083', bx: x + 150, by: y + 14 },
    { name: 'CEDAR', color: '#3e5c4b', bx: x + 74, by: y + rowH * 2 + 14 },
    { name: 'DUNE', color: '#8a6d3b', bx: x + 168, by: y + rowH * 3 + 14 },
  ];
  for (const b of spots) {
    const pulled = S.pulled.includes(b.name);
    const off = pulled ? 13 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(b.bx + 3, b.by + off + 4, 30, rowH - 26);
    ctx.fillStyle = b.color;
    ctx.fillRect(b.bx, b.by + off, 30, rowH - 26);
    ctx.strokeStyle = 'rgba(240,214,150,0.9)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(b.bx + 4, b.by + off + 8, 22, rowH - 42);
    ctx.save();
    ctx.translate(b.bx + 15, b.by + off + (rowH - 26) / 2);
    ctx.rotate(-Math.PI / 2);
    text(ctx, b.name, 0, 0, 12.5, '#f3e2b0', 'center', 'bold');
    ctx.restore();
  }
  if (S.flags.shelfSolved) {
    glow(ctx, x + w / 2, y + rowH * 2.5, 110, 'rgba(255,205,110,A)', 0.22);
  }
}

function drawPainting(ctx) {
  const { x, y, w, h } = ROOM.painting;
  wood(ctx, x - 9, y - 9, w + 18, h + 18, '#6b4e26', '#4a3414', 55);
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#d9a05b');
  sky.addColorStop(0.62, '#a8623c');
  sky.addColorStop(1, '#5d4a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#f7e3ae';
  ctx.beginPath(); ctx.arc(x + w - 36, y + 30, 15, 0, Math.PI * 2); ctx.fill();
  // four harbour bells on posts, smallest to largest — a quiet clue
  const bells = [0.55, 0.75, 0.92, 1.12];
  bells.forEach((s, i) => {
    const bx = x + 26 + i * 40;
    const by = y + h - 22;
    ctx.fillStyle = '#33241a';
    ctx.fillRect(bx - 2, by - 46 * s, 4, 46 * s);
    ctx.fillStyle = i % 2 ? '#c9a24d' : '#b78f3e';
    ctx.beginPath();
    ctx.moveTo(bx - 13 * s, by - 30 * s);
    ctx.quadraticCurveTo(bx - 11 * s, by - 52 * s, bx, by - 54 * s);
    ctx.quadraticCurveTo(bx + 11 * s, by - 52 * s, bx + 13 * s, by - 30 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a2a';
    ctx.fillRect(bx - 14 * s, by - 31 * s, 28 * s, 4);
  });
  ctx.fillStyle = 'rgba(40,60,80,0.85)';
  ctx.fillRect(x, y + h - 20, w, 20);
  ctx.strokeStyle = 'rgba(240,230,210,0.5)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + i * 27, y + h - 12);
    ctx.lineTo(x + 24 + i * 27, y + h - 12);
    ctx.stroke();
  }
}

function drawCabinet(ctx, S) {
  const { x, y, w, h } = ROOM.cabinet;
  wood(ctx, x - 7, y - 8, w + 14, h + 14, '#4e3520', '#33200d', 61, true);
  ctx.fillStyle = '#1d150c';
  ctx.fillRect(x, y, w, h);
  // shelves with jars, ledgers and the oil vial
  for (let r = 0; r < 3; r++) {
    const sy = y + 26 + r * 84;
    wood(ctx, x + 6, sy + 52, w - 12, 7, '#5d4126', '#3c2812', 70 + r);
    const rand = rng(80 + r);
    for (let i = 0; i < 4; i++) {
      const jx = x + 16 + i * 34 + rand() * 5;
      if (r === 1 && i === 2) continue; // the vial's place
      ctx.fillStyle = ['#33506b', '#4a5d3a', '#6e3a2f', '#7a5a2e'][Math.floor(rand() * 4)];
      rr(ctx, jx, sy + 16, 22, 36, 5); ctx.fill();
      ctx.fillStyle = 'rgba(240,230,200,0.8)';
      ctx.fillRect(jx + 4, sy + 28, 14, 12);
    }
  }
  if (!S.flags.hasOil) {
    const vx = x + 16 + 2 * 34 + 4;
    const vy = y + 26 + 84;
    glow(ctx, vx + 11, vy + 32, 44, 'rgba(255,190,90,A)', 0.3);
    ctx.fillStyle = '#d9962e';
    rr(ctx, vx, vy + 18, 22, 34, 6); ctx.fill();
    ctx.fillStyle = '#8a5a1a';
    ctx.fillRect(vx + 7, vy + 8, 8, 12);
    ctx.fillStyle = 'rgba(255,244,214,0.9)';
    ctx.fillRect(vx + 4, vy + 30, 14, 13);
    text(ctx, 'OIL', vx + 11, vy + 37, 8.5, '#5d3c10', 'center', 'bold');
  }
  // glass door
  if (!S.flags.cabinetOpen) {
    const glass = ctx.createLinearGradient(x, y, x + w, y + h);
    glass.addColorStop(0, 'rgba(180,215,240,0.16)');
    glass.addColorStop(0.45, 'rgba(180,215,240,0.04)');
    glass.addColorStop(1, 'rgba(180,215,240,0.13)');
    ctx.fillStyle = glass;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#5d4126';
    ctx.lineWidth = 7;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.stroke();
    // padlock
    ctx.fillStyle = '#8f9299';
    rr(ctx, x + w / 2 - 15, y + h / 2 - 6, 30, 34, 5); ctx.fill();
    ctx.strokeStyle = '#c7ccd4';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2 - 8, 11, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#2c2f36';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2 + 8, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + h / 2 + 8, 4, 9);
  } else {
    // the glass door stands open, angled toward the viewer
    ctx.fillStyle = 'rgba(180,215,240,0.13)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 52, y + 34);
    ctx.lineTo(x - 52, y + h - 34);
    ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4126';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 52, y + 34);
    ctx.lineTo(x - 52, y + h - 34);
    ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 17);
    ctx.lineTo(x - 26, y + h - 17);
    ctx.stroke();
  }
}

function drawVaultDoor(ctx, cx, cy, r, S, t, detail = false) {
  // stone arch
  ctx.fillStyle = '#39424f';
  ctx.beginPath(); ctx.arc(cx, cy, r + 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b333f';
  ctx.beginPath(); ctx.arc(cx, cy, r + 13, 0, Math.PI * 2); ctx.fill();
  const rand = rng(123);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rand() * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 13), cy + Math.sin(a) * (r + 13));
    ctx.lineTo(cx + Math.cos(a) * (r + 26), cy + Math.sin(a) * (r + 26));
    ctx.stroke();
  }
  const open = S.flags.vaultOpen;
  const swing = open ? Math.min(1, S.vaultAnim) : 0;
  if (open) {
    // dawn light spilling from the open vault
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
    g.addColorStop(0, '#fff3cf');
    g.addColorStop(0.6, '#f2c979');
    g.addColorStop(1, '#c98d45');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    glow(ctx, cx, cy, r * 1.7, 'rgba(255,214,130,A)', 0.5 * swing);
  }
  ctx.save();
  // hinge on the left edge: squash horizontally as the door swings open
  ctx.translate(cx - r, cy);
  ctx.scale(1 - swing * 0.82, 1);
  ctx.translate(-(cx - r), -cy);
  const steel = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
  steel.addColorStop(0, '#5d6a78');
  steel.addColorStop(0.55, '#414c59');
  steel.addColorStop(1, '#2b333e');
  ctx.fillStyle = steel;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200,215,235,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.stroke();
  // rivets
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rx = cx + Math.cos(a) * (r - 20);
    const ry = cy + Math.sin(a) * (r - 20);
    ctx.fillStyle = '#77848f';
    ctx.beginPath(); ctx.arc(rx, ry, detail ? 7 : 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(rx - 2, ry - 2, 2, 0, Math.PI * 2); ctx.fill();
  }
  // three dials across the top
  const dialR = detail ? VAULTV.dialR : 25;
  const dialY = detail ? VAULTV.dialY : cy - r * 0.52;
  const dialXs = detail ? VAULTV.dialXs : [cx - r * 0.42, cx, cx + r * 0.42];
  dialXs.forEach((dx, i) => {
    ctx.fillStyle = '#222a34';
    ctx.beginPath(); ctx.arc(dx, dialY, dialR + 7, 0, Math.PI * 2); ctx.fill();
    const dg = ctx.createRadialGradient(dx - 10, dialY - 12, 4, dx, dialY, dialR);
    dg.addColorStop(0, '#c9a24d');
    dg.addColorStop(1, '#7d5f24');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(dx, dialY, dialR, 0, Math.PI * 2); ctx.fill();
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = 'rgba(40,28,8,0.8)';
      ctx.beginPath();
      ctx.arc(dx + Math.cos(a) * (dialR - 8), dialY + Math.sin(a) * (dialR - 8), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, String(S.dials[i]), dx, dialY + 2, detail ? 44 : 30, '#2e2008', 'center', 'bold');
    if (detail) {
      text(ctx, '▲', dx, dialY - dialR - 18, 17, '#e8d9ae');
      text(ctx, '▼', dx, dialY + dialR + 18, 17, '#e8d9ae');
    }
  });
  // the great wheel
  const wheelR = detail ? 100 : r * 0.42;
  const wheelY = detail ? 402 : cy + r * 0.22;
  const rot = S.wheelRot + (S.flags.oiled ? Math.sin(t * 0.6) * 0.01 : 0);
  ctx.save();
  ctx.translate(cx, wheelY);
  ctx.rotate(rot);
  ctx.strokeStyle = S.flags.oiled ? '#a8873f' : '#6d5a33';
  ctx.lineWidth = detail ? 15 : 11;
  ctx.beginPath(); ctx.arc(0, 0, wheelR, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = detail ? 11 : 8;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * wheelR, Math.sin(a) * wheelR);
    ctx.stroke();
    ctx.fillStyle = '#8a6d33';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * wheelR, Math.sin(a) * wheelR, detail ? 13 : 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#39434e';
  ctx.beginPath(); ctx.arc(cx, wheelY, detail ? 30 : 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(cx, wheelY, detail ? 13 : 9, 0, Math.PI * 2); ctx.fill();
  if (S.flags.oiled) {
    ctx.fillStyle = 'rgba(255,200,90,0.75)';
    ctx.beginPath(); ctx.ellipse(cx + wheelR * 0.5, wheelY + wheelR * 0.82, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'MERIDIAN ARCHIVE', cx, cy + r * 0.86, detail ? 21 : 15, 'rgba(232,217,174,0.85)', 'center', 'bold');
  ctx.restore();
}

function drawPlaque(ctx) {
  const { x, y, w, h } = ROOM.plaque;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#a8873f');
  g.addColorStop(0.5, '#c9a24d');
  g.addColorStop(1, '#7d5f24');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(46,32,8,0.7)';
  ctx.lineWidth = 2;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 4); ctx.stroke();
  text(ctx, 'MERIDIAN ARCHIVE · RAISED 1874', x + w / 2, y + h / 2 + 1, 15, '#33240a', 'center', 'bold');
}

function clockHands(ctx, cx, cy, r, S, t) {
  let hourA;
  let minA;
  if (S.flags.clockWound) {
    const k = Math.min(1, S.clockAnim);
    const ease = 1 - Math.pow(1 - k, 3);
    // hands sweep from 12:00 and settle at 9:41
    hourA = ((9 + 41 / 60) / 12) * Math.PI * 2 * ease;
    minA = (41 / 60) * Math.PI * 2 * (1 + ease * 2) % (Math.PI * 2);
    if (k >= 1) minA = (41 / 60) * Math.PI * 2;
  } else {
    hourA = ((11 + 58 / 60) / 12) * Math.PI * 2; // stopped two minutes to midnight
    minA = (58 / 60) * Math.PI * 2;
  }
  const hand = (a, len, width, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.sin(a) * len * 0.18, cy + Math.cos(a) * len * 0.18);
    ctx.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len);
    ctx.stroke();
  };
  hand(hourA, r * 0.52, Math.max(4, r * 0.055), '#26303c');
  hand(minA, r * 0.78, Math.max(3, r * 0.038), '#26303c');
  if (S.flags.clockWound && S.clockAnim >= 1) {
    const secA = ((t % 60) / 60) * Math.PI * 2;
    hand(secA, r * 0.84, 2, '#a83c2e');
  }
  ctx.fillStyle = '#8a6d33';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.07, 0, Math.PI * 2); ctx.fill();
}

function clockFace(ctx, cx, cy, r, S, t) {
  ctx.fillStyle = '#5d4126';
  ctx.beginPath(); ctx.arc(cx, cy, r + 12, 0, Math.PI * 2); ctx.fill();
  const face = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  face.addColorStop(0, '#f4ead2');
  face.addColorStop(1, '#d9c9a3');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d33';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, cy, r - 8, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2;
    text(ctx, n, cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8, r * 0.17, '#33404e', 'center', 'bold');
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(51,64,78,0.65)';
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r * 0.93, cy - Math.cos(a) * r * 0.93);
    ctx.lineTo(cx + Math.sin(a) * r * 0.97, cy - Math.cos(a) * r * 0.97);
    ctx.stroke();
  }
  clockHands(ctx, cx, cy, r, S, t);
}

function drawClockUnit(ctx, S, t) {
  const { x, y, w, h } = ROOM.clock;
  wood(ctx, x, y + 26, w, h - 26, '#4e3520', '#2e1c0b', 91, true);
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 44);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w + 6, y + 44);
  ctx.lineTo(x + w + 6, y + 60);
  ctx.lineTo(x - 6, y + 60);
  ctx.closePath();
  ctx.fillStyle = '#5d4126';
  ctx.fill();
  clockFace(ctx, x + w / 2, y + 108, 52, S, t);
  // glass pendulum door
  ctx.fillStyle = 'rgba(16,12,8,0.92)';
  rr(ctx, x + 18, y + 190, w - 36, 196, 8); ctx.fill();
  const swing = S.flags.clockWound ? Math.sin(t * 2.4) * 0.42 : 0.12;
  const px = x + w / 2 + Math.sin(swing) * 62;
  const py = y + 196 + Math.cos(swing) * 128;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 196);
  ctx.lineTo(px, py);
  ctx.stroke();
  const bob = ctx.createRadialGradient(px - 6, py - 6, 2, px, py, 24);
  bob.addColorStop(0, '#ecd28a');
  bob.addColorStop(1, '#8a6d33');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(px, py, 23, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,215,240,0.28)';
  ctx.lineWidth = 2;
  rr(ctx, x + 18, y + 190, w - 36, 196, 8); ctx.stroke();
  wood(ctx, x + 8, y + h - 42, w - 16, 42, '#5d4126', '#3c2812', 93);
}

function drawDeskUnit(ctx, S, t) {
  const { x, y, w, h } = ROOM.desk;
  // desktop
  wood(ctx, x, y + 34, w, 26, '#6b4a2a', '#4a3016', 101);
  wood(ctx, x + 14, y + 60, w - 28, h - 60, '#503722', '#38250f', 103, true);
  // drawer front with keypad glow
  ctx.fillStyle = '#402c17';
  rr(ctx, x + 150, y + 78, 190, 74, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(232,205,150,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, x + 158, y + 86, 174, 58, 5); ctx.stroke();
  ctx.fillStyle = S.flags.drawerOpen ? '#7fd08a' : '#e05a4a';
  ctx.beginPath(); ctx.arc(x + 322, y + 96, 5, 0, Math.PI * 2); ctx.fill();
  glow(ctx, x + 322, y + 96, 22, S.flags.drawerOpen ? 'rgba(120,230,140,A)' : 'rgba(255,110,90,A)', 0.5);
  text(ctx, S.flags.drawerOpen ? 'OPEN' : '· · · ·', x + 245, y + 118, 17, '#e8d9ae', 'center', 'bold');
  // papers, inkwell, spectacles
  ctx.save();
  ctx.translate(x + 96, y + 30);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#e9dfc6';
  ctx.fillRect(-52, -8, 104, 30);
  ctx.strokeStyle = 'rgba(70,60,40,0.6)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-42, 0 + i * 6);
    ctx.lineTo(38 - (i % 2) * 16, 0 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = '#22303e';
  rr(ctx, x + 356, y + 12, 26, 22, 4); ctx.fill();
  // oil lamp with flickering flame — the room's warm heart
  const lx = x + 46;
  const ly = y + 34;
  const flicker = 1 + Math.sin(t * 11) * 0.05 + Math.sin(t * 23 + 1.7) * 0.04;
  glow(ctx, lx, ly - 46, 360 * flicker, 'rgba(255,186,92,A)', 0.42);
  glow(ctx, lx + 190, ly - 30, 300, 'rgba(255,176,84,A)', 0.13);
  ctx.fillStyle = '#8a6d33';
  ctx.beginPath(); ctx.ellipse(lx, ly, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(lx - 5, ly - 34, 10, 34);
  ctx.fillStyle = 'rgba(255,226,170,0.32)';
  ctx.beginPath();
  ctx.moveTo(lx - 17, ly - 30);
  ctx.quadraticCurveTo(lx - 21, ly - 78, lx - 8, ly - 96);
  ctx.lineTo(lx + 8, ly - 96);
  ctx.quadraticCurveTo(lx + 21, ly - 78, lx + 17, ly - 30);
  ctx.closePath(); ctx.fill();
  const flame = ctx.createRadialGradient(lx, ly - 58, 1, lx, ly - 58, 26 * flicker);
  flame.addColorStop(0, 'rgba(255,250,220,0.98)');
  flame.addColorStop(0.45, 'rgba(255,196,92,0.9)');
  flame.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(lx, ly - 58, 11 * flicker, 24 * flicker, Math.sin(t * 7) * 0.06, 0, Math.PI * 2);
  ctx.fill();
}

function drawRug(ctx) {
  const { x, y, w, h } = ROOM.rug;
  ctx.fillStyle = '#5d2f35';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 14, h / 2 - 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,77,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 42, h / 2 - 22, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const dx = x + 52 + i * 34;
    ctx.save();
    ctx.translate(dx, y + h / 2);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(232,205,150,0.6)';
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();
  }
}

function dustAndVignette(ctx, t) {
  const rand = rng(777);
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  for (let i = 0; i < 46; i++) {
    const dx = (rand() * W + Math.sin(t * 0.24 + i) * 14 + W) % W;
    const dy = (rand() * 560 + t * (4 + rand() * 7)) % 580;
    ctx.globalAlpha = 0.1 + rand() * 0.22;
    ctx.beginPath(); ctx.arc(dx, dy, 1.3 + rand() * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(W / 2, H / 2 - 40, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,4,10,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

function drawRoom(ctx, S, t) {
  wallAndFloor(ctx, t);
  drawWindow(ctx, S, t);
  drawShelfUnit(ctx, S);
  drawPainting(ctx);
  drawCabinet(ctx, S);
  drawPlaque(ctx);
  drawVaultDoor(ctx, 920, 342, 138, S, t);
  drawClockUnit(ctx, S, t);
  drawRug(ctx);
  drawDeskUnit(ctx, S, t);
  // plant between desk and rug, clear of the drawer front
  ctx.fillStyle = '#7a4632';
  ctx.beginPath();
  ctx.moveTo(498, 566); ctx.lineTo(538, 566); ctx.lineTo(531, 614); ctx.lineTo(505, 614);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#93593c';
  ctx.fillRect(494, 556, 48, 12);
  ctx.strokeStyle = '#3e5c4b';
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + Math.sin(t * 1.3 + i) * 0.02;
    ctx.beginPath();
    ctx.moveTo(518, 558);
    ctx.quadraticCurveTo(518 + Math.cos(a) * 30, 558 + Math.sin(a) * 40, 518 + Math.cos(a) * 52, 558 + Math.sin(a) * 70);
    ctx.stroke();
  }
  dustAndVignette(ctx, t);
}

function closeupBackdrop(ctx, title, sub) {
  const g = ctx.createLinearGradient(0, 0, 0, BAR_Y);
  g.addColorStop(0, '#2a3140');
  g.addColorStop(1, '#171e2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, BAR_Y);
  ctx.strokeStyle = 'rgba(190,205,230,0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) ctx.strokeRect(36 + i * 212, 30, 180, 560);
  text(ctx, title, W / 2, 46, 30, '#e8d9ae', 'center', 'bold');
  if (sub) text(ctx, sub, W / 2, 78, 16.5, 'rgba(220,228,242,0.75)');
}

function drawDeskView(ctx, S, t) {
  closeupBackdrop(ctx, "THE ARCHIVIST'S DESK", 'A note, a locked drawer, and a keypad that wants four digits.');
  wood(ctx, 60, 540, 1160, 92, '#5d4126', '#3c2812', 201);
  // Wren's note
  const n = DESK.note;
  ctx.save();
  ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
  ctx.rotate(-0.022);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(-n.w / 2 + 8, -n.h / 2 + 10, n.w, n.h);
  const paper = ctx.createLinearGradient(0, -n.h / 2, 0, n.h / 2);
  paper.addColorStop(0, '#f2e7cb');
  paper.addColorStop(1, '#e0d0ab');
  ctx.fillStyle = paper;
  ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
  ctx.strokeStyle = 'rgba(120,95,55,0.5)';
  ctx.strokeRect(-n.w / 2 + 12, -n.h / 2 + 12, n.w - 24, n.h - 24);
  text(ctx, '— Wren, night archivist —', 0, -n.h / 2 + 44, 17, '#6b5433', 'center', 'italic');
  const lines = [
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
  ];
  lines.forEach((line, i) => text(ctx, line, 0, -n.h / 2 + 92 + i * 27, 18.5, '#3d3222'));
  ctx.restore();
  // drawer
  const d = DESK.drawer;
  wood(ctx, d.x - 14, d.y - 14, d.w + 28, d.h + 28, '#503722', '#33200d', 203, true);
  if (!S.flags.drawerOpen) {
    ctx.fillStyle = '#402c17';
    rr(ctx, d.x, d.y, d.w, d.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,205,150,0.4)';
    ctx.lineWidth = 3;
    rr(ctx, d.x + 22, d.y + 22, d.w - 44, d.h - 44, 8); ctx.stroke();
    // brass handle
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(d.x + d.w / 2 - 70, d.y + 92);
    ctx.quadraticCurveTo(d.x + d.w / 2, d.y + 138, d.x + d.w / 2 + 70, d.y + 92);
    ctx.stroke();
    text(ctx, 'MERIDIAN ARCHIVE · KEEPER ONLY', d.x + d.w / 2, d.y + 196, 19, '#e8d9ae', 'center', 'bold');
    text(ctx, 'Four digits. The year the tower was raised.', d.x + d.w / 2, d.y + 234, 17, 'rgba(232,217,174,0.8)');
    ctx.fillStyle = '#e05a4a';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 282, 8, 0, Math.PI * 2); ctx.fill();
    glow(ctx, d.x + d.w / 2, d.y + 282, 36, 'rgba(255,110,90,A)', 0.55);
  } else {
    ctx.fillStyle = '#1d130a';
    rr(ctx, d.x, d.y, d.w, d.h, 10); ctx.fill();
    wood(ctx, d.x + 10, d.y + d.h - 92, d.w - 20, 82, '#5d4126', '#3c2812', 205);
    text(ctx, 'The drawer stands open.', d.x + d.w / 2, d.y + 48, 20, '#e8d9ae', 'center', 'bold');
    if (!S.flags.hasCrank) {
      glow(ctx, d.x + 128, d.y + 168, 92, 'rgba(255,205,110,A)', 0.35);
      drawItemIcon(ctx, 'crank', d.x + 128, d.y + 168, 118);
      text(ctx, 'crank handle', d.x + 128, d.y + 248, 16.5, '#f3e2b0');
    }
    if (!S.flags.hasPage1) {
      glow(ctx, d.x + 308, d.y + 168, 92, 'rgba(255,205,110,A)', 0.35);
      drawItemIcon(ctx, 'page1', d.x + 308, d.y + 168, 118);
      text(ctx, 'torn page', d.x + 308, d.y + 248, 16.5, '#f3e2b0');
    }
    if (S.flags.hasCrank && S.flags.hasPage1) {
      text(ctx, 'Empty now, but for dust and a smell of cedar.', d.x + d.w / 2, d.y + 168, 18, 'rgba(232,217,174,0.75)');
    }
  }
  // keypad
  const kx = DESK.keypadX;
  const ky = DESK.keypadY;
  ctx.fillStyle = '#232a34';
  rr(ctx, kx - 18, ky - 92, DESK.keyW * 3 + DESK.keyGap * 2 + 36, 92 + (DESK.keyH + DESK.keyGap) * 4 + 26, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,215,235,0.25)';
  ctx.lineWidth = 2;
  rr(ctx, kx - 18, ky - 92, DESK.keyW * 3 + DESK.keyGap * 2 + 36, 92 + (DESK.keyH + DESK.keyGap) * 4 + 26, 14);
  ctx.stroke();
  ctx.fillStyle = '#0d1a14';
  rr(ctx, kx, ky - 76, DESK.keyW * 3 + DESK.keyGap * 2, 56, 8); ctx.fill();
  const shown = S.flags.drawerOpen ? 'OPEN' : (S.keypad.padEnd(4, '·').split('').join(' '));
  text(ctx, shown, kx + (DESK.keyW * 3 + DESK.keyGap * 2) / 2, ky - 47, 32, '#8fe6a8', 'center', 'bold');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const bx = kx + (i % 3) * (DESK.keyW + DESK.keyGap);
    const by = ky + Math.floor(i / 3) * (DESK.keyH + DESK.keyGap);
    const hot = S.hoverKey === k;
    ctx.fillStyle = hot ? '#46536a' : '#333e4e';
    rr(ctx, bx, by, DESK.keyW, DESK.keyH, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(210,225,245,0.35)';
    ctx.lineWidth = 1.6;
    rr(ctx, bx, by, DESK.keyW, DESK.keyH, 9); ctx.stroke();
    text(ctx, k, bx + DESK.keyW / 2, by + DESK.keyH / 2 + 1, 24, '#eef3fb', 'center', 'bold');
  });
  glow(ctx, 180, 150, 260, 'rgba(255,186,92,A)', 0.16 + Math.sin(t * 9) * 0.015);
  dustAndVignette(ctx, t);
}

function drawShelfView(ctx, S, t) {
  closeupBackdrop(ctx, 'THE ARCHIVE SHELVES', 'Four books are named for the harbour bells. The rest are ledgers and tide tables.');
  wood(ctx, 70, 108, 1140, 500, '#503722', '#33200d', 301, true);
  ctx.fillStyle = '#20140a';
  ctx.fillRect(92, 128, 1096, 462);
  const skipTop = BOOKS.filter((b) => b.y < 300).map((b) => [b.x - 92, b.w + 8]);
  const skipBot = BOOKS.filter((b) => b.y >= 300).map((b) => [b.x - 92, b.w + 8]);
  bookRow(ctx, 100, 142, 1080, 176, 311, skipTop);
  wood(ctx, 92, 318, 1096, 14, '#5d4126', '#3c2812', 313);
  bookRow(ctx, 100, 360, 1080, 176, 317, skipBot);
  wood(ctx, 92, 536, 1096, 14, '#5d4126', '#3c2812', 319);
  for (const b of BOOKS) {
    const pulled = S.pulled.includes(b.name);
    const off = pulled ? 30 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(b.x + 5, b.y + off + 6, b.w, b.h);
    const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y);
    g.addColorStop(0, b.color);
    g.addColorStop(0.5, '#00000022');
    g.addColorStop(1, b.color);
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y + off, b.w, b.h);
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    ctx.fillRect(b.x + 5, b.y + off, 7, b.h);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(b.x + b.w - 8, b.y + off, 8, b.h);
    ctx.strokeStyle = 'rgba(240,214,150,0.95)';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x + 8, b.y + off + 14, b.w - 16, b.h - 28);
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + off + b.h / 2);
    ctx.rotate(-Math.PI / 2);
    text(ctx, b.name, 0, 0, 21, '#f3e2b0', 'center', 'bold');
    ctx.restore();
    if (pulled) {
      ctx.fillStyle = '#8fe6a8';
      ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + off - 14, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (S.flags.shelfSolved) {
    const c = SHELF_COMPARTMENT;
    ctx.fillStyle = '#120b05';
    rr(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 3;
    rr(ctx, c.x, c.y, c.w, c.h, 10); ctx.stroke();
    glow(ctx, c.x + c.w / 2, c.y + c.h / 2, 150, 'rgba(255,205,110,A)', 0.3);
    if (!S.flags.hasKey) {
      drawItemIcon(ctx, 'key', c.x + c.w / 2, c.y + 78, 104);
      text(ctx, 'a brass key', c.x + c.w / 2, c.y + 148, 18, '#f3e2b0');
    } else {
      text(ctx, 'The compartment is empty.', c.x + c.w / 2, c.y + c.h / 2, 18, 'rgba(232,217,174,0.8)');
    }
  } else if (S.pulled.length > 0) {
    text(ctx, `${S.pulled.length} of 4 bells rung in order…`, W / 2, 604, 18, '#e8d9ae');
  }
  dustAndVignette(ctx, t);
}

function drawClockView(ctx, S, t) {
  closeupBackdrop(ctx, 'THE GRANDFATHER CLOCK', S.flags.clockWound
    ? 'Wound at last. It remembers 9:41 — and it is ticking again.'
    : 'Stopped two minutes to midnight. Its winding crank is missing.');
  wood(ctx, 430, 96, 420, 522, '#4e3520', '#2e1c0b', 401, true);
  ctx.beginPath();
  ctx.moveTo(414, 150);
  ctx.quadraticCurveTo(640, 58, 866, 150);
  ctx.lineTo(866, 176);
  ctx.lineTo(414, 176);
  ctx.closePath();
  ctx.fillStyle = '#5d4126';
  ctx.fill();
  clockFace(ctx, CLOCKV.faceX, CLOCKV.faceY, CLOCKV.faceR, S, t);
  // pendulum door
  const door = CLOCKV.door;
  ctx.fillStyle = 'rgba(14,10,6,0.95)';
  rr(ctx, door.x, door.y, door.w, door.h, 10); ctx.fill();
  const swing = S.flags.clockWound ? Math.sin(t * 2.4) * 0.4 : 0.1;
  const px = 640 + Math.sin(swing) * 96;
  const py = door.y + 14 + Math.cos(swing) * 96;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, door.y + 8); ctx.lineTo(px, py); ctx.stroke();
  const bob = ctx.createRadialGradient(px - 8, py - 8, 2, px, py, 34);
  bob.addColorStop(0, '#ecd28a');
  bob.addColorStop(1, '#8a6d33');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(px, py, 33, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(180,215,240,0.3)';
  ctx.lineWidth = 2;
  rr(ctx, door.x, door.y, door.w, door.h, 10); ctx.stroke();
  // winding socket
  const s = CLOCKV.socket;
  ctx.fillStyle = '#241708';
  ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#0d0906';
  ctx.fillRect(s.x + s.w / 2 - 9, s.y + s.h / 2 - 9, 18, 18);
  text(ctx, S.flags.clockWound ? 'wound' : 'crank socket', s.x + s.w / 2, s.y + s.h + 22, 16, '#e8d9ae');
  if (S.flags.clockWound && !S.flags.hasPage2) {
    // the little door above the face stands open with the second page
    glow(ctx, 640, 118, 110, 'rgba(255,205,110,A)', 0.35);
    ctx.fillStyle = '#1d130a';
    rr(ctx, 588, 84, 104, 72, 8); ctx.fill();
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 2.4;
    rr(ctx, 588, 84, 104, 72, 8); ctx.stroke();
    drawItemIcon(ctx, 'page2', 640, 120, 62);
    text(ctx, 'a second page', 640, 176, 16.5, '#f3e2b0');
  }
  dustAndVignette(ctx, t);
}

function drawVaultView(ctx, S, t) {
  closeupBackdrop(ctx, 'THE VAULT DOOR', S.flags.oiled
    ? 'Oiled and ready. Three dials, then the wheel.'
    : 'Three dials and a great wheel. The wheel looks dry as bone.');
  // stone wall
  const rand = rng(501);
  ctx.strokeStyle = 'rgba(190,205,230,0.09)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 7; r++) {
    const y = 110 + r * 76;
    ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(1240, y); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 200 + (r % 2) * 90 + rand() * 8;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 76); ctx.stroke();
    }
  }
  drawVaultDoor(ctx, VAULTV.cx, VAULTV.cy, VAULTV.r, S, t, true);
  if (!S.flags.oiled) {
    text(ctx, 'The wheel will screech and refuse until it is oiled.', W / 2, 612, 17.5, 'rgba(232,217,174,0.85)');
  }
  dustAndVignette(ctx, t);
}

export function drawItemIcon(ctx, id, cx, cy, size) {
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (id === 'crank') {
    ctx.strokeStyle = '#c9a24d';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, 30); ctx.lineTo(6, 30); ctx.lineTo(6, -16); ctx.lineTo(38, -16);
    ctx.stroke();
    ctx.fillStyle = '#6b4a2a';
    rr(ctx, 24, -30, 30, 28, 9); ctx.fill();
    ctx.fillStyle = '#8a6d33';
    ctx.beginPath(); ctx.arc(-34, 30, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e2008';
    ctx.fillRect(-41, 23, 14, 14);
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9ae4d';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(-26, 0, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(44, 0); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(28, 0); ctx.lineTo(28, 18);
    ctx.moveTo(43, 0); ctx.lineTo(43, 24);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.85)';
    ctx.beginPath(); ctx.arc(-33, -8, 4, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#d9962e';
    rr(ctx, -21, -16, 42, 58, 10); ctx.fill();
    ctx.fillStyle = '#8a5a1a';
    ctx.fillRect(-8, -38, 16, 24);
    ctx.fillStyle = '#5d3c10';
    rr(ctx, -11, -48, 22, 13, 4); ctx.fill();
    ctx.fillStyle = '#f7ead0';
    rr(ctx, -16, 2, 32, 28, 4); ctx.fill();
    text(ctx, 'OIL', 0, 17, 15, '#5d3c10', 'center', 'bold');
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-16, -10, 7, 44);
  } else if (id === 'page1' || id === 'page2') {
    ctx.rotate(id === 'page1' ? -0.07 : 0.06);
    ctx.fillStyle = '#f2e7cb';
    ctx.beginPath();
    ctx.moveTo(-30, -42);
    ctx.lineTo(16, -42);
    ctx.lineTo(32, -26);
    ctx.lineTo(32, 42);
    ctx.lineTo(-30, 42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0d0ab';
    ctx.beginPath();
    ctx.moveTo(16, -42); ctx.lineTo(16, -26); ctx.lineTo(32, -26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,60,40,0.65)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-20, -24 + i * 12);
      ctx.lineTo(20 - (i % 3) * 7, -24 + i * 12);
      ctx.stroke();
    }
    text(ctx, id === 'page1' ? 'I' : 'II', 0, 34, 15, '#8a6d33', 'center', 'bold');
  }
  ctx.restore();
}

const ITEM_NAMES = {
  crank: 'crank handle',
  page1: 'torn page I',
  key: 'brass key',
  oil: 'oil vial',
  page2: 'torn page II',
};

function drawBar(ctx, S) {
  ctx.fillStyle = '#141a24';
  ctx.fillRect(0, BAR_Y, W, H - BAR_Y);
  ctx.fillStyle = '#c9a24d';
  ctx.fillRect(0, BAR_Y, W, 2);
  // message line
  text(ctx, S.message, 26, BAR_Y + 24, 17.5, '#eef3fb', 'left');
  // timer + hints + buttons
  const mm = String(Math.floor(S.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(S.elapsed % 60)).padStart(2, '0');
  text(ctx, `⏱ ${mm}:${ss}`, 1078, BAR_Y + 24, 17, 'rgba(220,228,242,0.85)', 'center', 'bold');
  const btn = (x, label, hot) => {
    ctx.fillStyle = hot ? '#46536a' : '#26303e';
    rr(ctx, x, BAR_Y + 10, 76, 30, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(210,225,245,0.35)';
    ctx.lineWidth = 1.4;
    rr(ctx, x, BAR_Y + 10, 76, 30, 8); ctx.stroke();
    text(ctx, label, x + 38, BAR_Y + 26, 15.5, '#eef3fb', 'center', 'bold');
  };
  btn(1126, 'Hint', S.hoverBtn === 'hint');
  btn(1210 - 14, S.muted ? 'Muted' : 'Sound', S.hoverBtn === 'sound');
  // inventory slots
  text(ctx, 'INVENTORY', 26, BAR_Y + 62, 13, 'rgba(232,217,174,0.7)', 'left', 'bold');
  const slot = 62;
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * (slot + 10);
    const y = BAR_Y + 38;
    const id = S.inventory[i];
    ctx.fillStyle = id && S.selected === id ? '#3d4a2e' : '#1f2733';
    rr(ctx, x, y, slot, slot - 16, 9); ctx.fill();
    ctx.strokeStyle = id && S.selected === id ? '#a8d878' : 'rgba(210,225,245,0.28)';
    ctx.lineWidth = id && S.selected === id ? 2.6 : 1.4;
    rr(ctx, x, y, slot, slot - 16, 9); ctx.stroke();
    if (id) drawItemIcon(ctx, id, x + slot / 2, y + (slot - 16) / 2, 52);
  }
  if (S.selected) {
    text(ctx, `Using: ${ITEM_NAMES[S.selected]} — click where it belongs (click again to put away)`,
      150 + 6 * (slot + 10) + 14, BAR_Y + 62, 15.5, '#cfe8b8', 'left');
  } else if (S.inventory.length) {
    text(ctx, 'Click an item to use it. Pages can be read.', 150 + 6 * (slot + 10) + 14, BAR_Y + 62, 15.5, 'rgba(220,228,242,0.7)', 'left');
  }
  if (S.view !== 'room' && S.view !== 'start' && S.view !== 'end') {
    ctx.fillStyle = S.hoverBtn === 'back' ? '#46536a' : '#26303e';
    rr(ctx, 22, 22, 132, 40, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(210,225,245,0.4)';
    ctx.lineWidth = 1.6;
    rr(ctx, 22, 22, 132, 40, 10); ctx.stroke();
    text(ctx, '← The room', 88, 43, 17, '#eef3fb', 'center', 'bold');
  }
  if (S.hoverLabel && !S.overlay) {
    const label = S.hoverLabel;
    ctx.font = `600 16px ${SERIF}`;
    const tw = ctx.measureText(label).width + 26;
    const lx = Math.min(W - tw - 12, Math.max(12, S.mouse.x + 18));
    const ly = Math.max(12, S.mouse.y - 46);
    ctx.fillStyle = 'rgba(10,14,22,0.88)';
    rr(ctx, lx, ly, tw, 32, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,77,0.7)';
    ctx.lineWidth = 1.4;
    rr(ctx, lx, ly, tw, 32, 9); ctx.stroke();
    text(ctx, label, lx + tw / 2, ly + 17, 16, '#f3e2b0');
  }
}

function drawOverlay(ctx, S) {
  if (!S.overlay) return;
  ctx.fillStyle = 'rgba(4,7,13,0.72)';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 420;
  const x = (W - w) / 2;
  const y = (H - h) / 2 - 30;
  ctx.save();
  ctx.translate(W / 2, y + h / 2);
  ctx.rotate(-0.012);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(-w / 2 + 10, -h / 2 + 12, w, h);
  const paper = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  paper.addColorStop(0, '#f6ecd2');
  paper.addColorStop(1, '#e4d4ae');
  ctx.fillStyle = paper;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(120,95,55,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32);
  text(ctx, S.overlay.title, 0, -h / 2 + 52, 21, '#6b5433', 'center', 'bold');
  S.overlay.lines.forEach((line, i) => {
    text(ctx, line, 0, -h / 2 + 108 + i * 33, 21, '#3d3222');
  });
  text(ctx, 'click anywhere to put it down', 0, h / 2 - 40, 15, 'rgba(107,84,51,0.8)', 'center', 'italic');
  ctx.restore();
  void x;
}

function drawStart(ctx, S, t) {
  drawRoom(ctx, { ...S, elapsed: 240, pulled: [], inventory: [], selected: null, message: '', overlay: null, hoverLabel: '' }, t);
  ctx.fillStyle = 'rgba(5,9,17,0.62)';
  ctx.fillRect(0, 0, W, BAR_Y);
  glow(ctx, W / 2, 238, 430, 'rgba(255,196,92,A)', 0.2);
  text(ctx, 'T H E   N I N T H   B E L L', W / 2, 196, 64, '#f3e2b0', 'center', 'bold');
  text(ctx, 'an escape room in the Meridian Archive', W / 2, 248, 22, 'rgba(232,238,250,0.92)', 'center', 'italic');
  const lines = [
    'The tide has sealed the archive door and the harbour bell is counting.',
    'You are the night keeper. The room was built to let its keeper out —',
    'a note, four named books, a stopped clock and a vault that remembers.',
    'Read everything. The clue you need is usually in plain sight.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 312 + i * 31, 19.5, '#e6ecf6'));
  const hot = S.hoverBtn === 'begin';
  ctx.fillStyle = hot ? '#a8873f' : '#8a6d33';
  rr(ctx, W / 2 - 150, 470, 300, 62, 14); ctx.fill();
  ctx.strokeStyle = '#ecd28a';
  ctx.lineWidth = 2.4;
  rr(ctx, W / 2 - 150, 470, 300, 62, 14); ctx.stroke();
  text(ctx, '🔔  Begin the escape', W / 2, 502, 24, '#fff8e2', 'center', 'bold');
  text(ctx, 'Mouse to explore · click items to use them · H for a hint · M to mute', W / 2, 572, 16, 'rgba(220,228,242,0.8)');
}

function drawEnd(ctx, S, t) {
  const g = ctx.createLinearGradient(0, 0, 0, BAR_Y);
  g.addColorStop(0, '#2a3a5c');
  g.addColorStop(0.55, '#7a5a6b');
  g.addColorStop(0.82, '#e09a5a');
  g.addColorStop(1, '#f2c979');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, BAR_Y);
  glow(ctx, W / 2, 470, 420, 'rgba(255,220,150,A)', 0.55);
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath(); ctx.arc(W / 2, 478, 62, 0, Math.PI * 2); ctx.fill();
  // harbour silhouette: rooftops, masts, the four bells
  ctx.fillStyle = '#1c2636';
  ctx.beginPath();
  ctx.moveTo(0, BAR_Y);
  ctx.lineTo(0, 520); ctx.lineTo(150, 520); ctx.lineTo(210, 472); ctx.lineTo(300, 520);
  ctx.lineTo(470, 520); ctx.lineTo(530, 486); ctx.lineTo(640, 520);
  ctx.lineTo(790, 520); ctx.lineTo(860, 478); ctx.lineTo(960, 520);
  ctx.lineTo(1130, 520); ctx.lineTo(1190, 488); ctx.lineTo(1280, 520);
  ctx.lineTo(1280, BAR_Y);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    const bx = 452 + i * 126;
    ctx.fillRect(bx - 3, 392 - i * 12, 6, 128 + i * 12);
    ctx.fillStyle = '#c9a24d';
    ctx.beginPath();
    ctx.moveTo(bx - 24, 428 - i * 12);
    ctx.quadraticCurveTo(bx - 20, 388 - i * 12, bx, 384 - i * 12);
    ctx.quadraticCurveTo(bx + 20, 388 - i * 12, bx + 24, 428 - i * 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c2636';
  }
  // gulls
  ctx.strokeStyle = 'rgba(30,40,58,0.9)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const gx = 180 + i * 150 + Math.sin(t * 0.7 + i * 2) * 16;
    const gy = 150 + (i % 3) * 44 + Math.cos(t * 0.9 + i) * 8;
    const flap = Math.sin(t * 6 + i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(gx - 16, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 16, gy + flap);
    ctx.stroke();
  }
  text(ctx, 'YOU ARE OUT', W / 2, 128, 62, '#fff3d6', 'center', 'bold');
  text(ctx, 'The ninth bell rings over the harbour, and the tide lets go of the door.', W / 2, 182, 21, 'rgba(255,244,220,0.95)', 'center', 'italic');
  const mm = String(Math.floor(S.elapsed / 60)).padStart(2, '0');
  const ss = String(Math.floor(S.elapsed % 60)).padStart(2, '0');
  const panel = { x: W / 2 - 260, y: 222, w: 520, h: 118 };
  ctx.fillStyle = 'rgba(10,16,28,0.72)';
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(236,210,138,0.7)';
  ctx.lineWidth = 2;
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.stroke();
  text(ctx, `Time ${mm}:${ss}    ·    Hints ${S.hints}    ·    Clicks ${S.clicks}`, W / 2, panel.y + 40, 21, '#eef3fb', 'center', 'bold');
  text(ctx, `Keeper's grade: ${S.grade}`, W / 2, panel.y + 82, 26, '#f3e2b0', 'center', 'bold');
  const hot = S.hoverBtn === 'again';
  ctx.fillStyle = hot ? '#a8873f' : '#8a6d33';
  rr(ctx, W / 2 - 140, 560, 280, 54, 13); ctx.fill();
  ctx.strokeStyle = '#ecd28a';
  ctx.lineWidth = 2.2;
  rr(ctx, W / 2 - 140, 560, 280, 54, 13); ctx.stroke();
  text(ctx, 'Escape again', W / 2, 588, 22, '#fff8e2', 'center', 'bold');
}

export function draw(ctx, S, t) {
  ctx.clearRect(0, 0, W, H);
  if (S.view === 'start') drawStart(ctx, S, t);
  else if (S.view === 'room') drawRoom(ctx, S, t);
  else if (S.view === 'desk') drawDeskView(ctx, S, t);
  else if (S.view === 'shelf') drawShelfView(ctx, S, t);
  else if (S.view === 'clock') drawClockView(ctx, S, t);
  else if (S.view === 'vault') drawVaultView(ctx, S, t);
  else if (S.view === 'end') drawEnd(ctx, S, t);
  if (S.view !== 'start') drawBar(ctx, S);
  drawOverlay(ctx, S);
  // hover outline for the active hotspot
  if (S.hoverRect && !S.overlay && S.view !== 'start' && S.view !== 'end') {
    const r = S.hoverRect;
    ctx.strokeStyle = `rgba(236,210,138,${0.55 + Math.sin(t * 5) * 0.25})`;
    ctx.lineWidth = 2.6;
    rr(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.stroke();
  }
}
