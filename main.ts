// THE WORLD TODAY - Sunday 6 December 2026
// A single newspaper front page summing up the day's world news.
// Node 22 stdlib only. Writes one PNG, at most 1024x1024, deterministic.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- font: 5x7 bitmap
const FONT: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  c: [".....", ".....", ".####", "#....", "#....", "#....", ".####"],
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  f: ["..##.", ".#...", ".#...", "####.", ".#...", ".#...", ".#..."],
  g: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#", ".###."],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  j: ["...#.", ".....", "..##.", "...#.", "...#.", "...#.", "...#.", ".##.."],
  k: ["#....", "#....", "#..#.", "#.#..", "##...", "#.#..", "#..#."],
  l: [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  p: [".....", ".....", "####.", "#...#", "#...#", "####.", "#....", "#...."],
  q: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#", "....#"],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  t: [".#...", ".#...", "####.", ".#...", ".#...", ".#...", "..##."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#...#", ".###."],
  v: [".....", ".....", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: [".....", ".....", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: [".....", ".....", "#...#", "#...#", "#...#", ".####", "....#", ".###."],
  z: [".....", ".....", "#####", "...#.", "..#..", ".#...", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".#.#.", ".....", ".....", ".....", "....."],
  "&": [".###.", "#...#", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "%": ["##..#", "##.#.", "..#..", ".#...", "#.#..", "#..##", "#..##"],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  "*": [".....", ".#.#.", ".###.", "#####", ".###.", ".#.#.", "....."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".###."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
  "|": ["..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
};
// Glyphs with descenders carry 8 rows; normalise all to 8 rows tall.
for (const k of Object.keys(FONT)) {
  while (FONT[k].length < 8) FONT[k].push(".....");
}

// ---------------------------------------------------------------- canvas
type RGB = [number, number, number];
const PAPER: RGB = [248, 244, 232];
const INK: RGB = [24, 24, 22];
const RED: RGB = [178, 32, 44];
const NAVY: RGB = [31, 58, 95];
const GREY: RGB = [96, 94, 88];
const RULE: RGB = [24, 24, 22];

const px = new Uint8Array(W * H * 3);
function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}
function set(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) set(i, j, c);
}
function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, c: RGB, t = 1): void {
  rect(x, y, t, h, c);
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let j = cy - r; j <= cy + r; j++)
    for (let i = cx - r; i <= cx + r; i++) {
      const dx = i - cx;
      const dy = j - cy;
      if (dx * dx + dy * dy <= r * r) set(i, j, c);
    }
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  circle(cx, cy, r, c);
}
// line via Bresenham
function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    set(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}
function triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
      const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) set(x, y, c);
    }
}

// ---------------------------------------------------------------- text
function charW(scale: number): number {
  return 6 * scale;
}
function textW(s: string, scale: number): number {
  return s.length * charW(scale) - scale;
}
function drawChar(ch: string, x: number, y: number, scale: number, c: RGB): void {
  const g = FONT[ch] ?? FONT["?"];
  for (let r = 0; r < 8; r++) {
    const row = g[r];
    for (let col = 0; col < 5; col++) {
      if (row[col] === "#") rect(x + col * scale, y + r * scale, scale, scale, c);
    }
  }
}
function drawText(s: string, x: number, y: number, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    if (ch === "•") {
      const r = Math.max(2, Math.floor(scale * 0.9));
      disc(cx + 2 * scale, y + 3 * scale, r, c);
    } else {
      drawChar(ch, cx, y, scale, c);
    }
    cx += charW(scale);
  }
}
function drawCentred(s: string, y: number, scale: number, c: RGB): void {
  drawText(s, Math.round((W - textW(s, scale)) / 2), y, scale, c);
}
function wrap(s: string, scale: number, maxW: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (textW(trial, scale) <= maxW) cur = trial;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(s: string, x: number, y: number, scale: number, c: RGB, maxW: number, lh: number): number {
  const lines = wrap(s, scale, maxW);
  lines.forEach((ln, i) => drawText(ln, x, y + i * lh, scale, c));
  return y + lines.length * lh;
}

// ---------------------------------------------------------------- scenes
function sceneHormuz(x: number, y: number, w: number, h: number): void {
  // sky
  rect(x, y, w, Math.floor(h * 0.55), [214, 228, 238]);
  rect(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), [38, 84, 120]);
  // sun
  disc(x + w - 52, y + 34, 22, [240, 196, 90]);
  disc(x + w - 52, y + 34, 15, [246, 214, 120]);
  // clouds
  rect(x + 18, y + 26, 70, 10, [245, 245, 240]);
  rect(x + 34, y + 18, 46, 10, [245, 245, 240]);
  rect(x + w - 150, y + 64, 84, 10, [238, 240, 238]);
  // sea horizon + waves
  for (let i = 0; i < 5; i++) {
    const wy = y + Math.floor(h * 0.55) + 14 + i * 16;
    for (let wx = x + ((i * 37) % 60); wx < x + w - 20; wx += 60) {
      hline(wx, wy, 26, [150, 190, 215], 2);
    }
  }
  // tanker silhouette
  const hy = y + h - 78;
  rect(x + 26, hy, 190, 34, [28, 34, 40]);
  rect(x + 26, hy - 22, 190, 22, [52, 66, 80]);
  rect(x + 40, hy - 40, 26, 18, [178, 32, 44]);
  rect(x + 74, hy - 40, 26, 18, [178, 32, 44]);
  rect(x + 108, hy - 40, 26, 18, [52, 66, 80]);
  rect(x + 196, hy - 52, 14, 52, [28, 34, 40]);
  // jet + contrail
  line(x + 210, y + 30, x + 330, y + 78, [255, 255, 255]);
  triangle(x + 318, y + 70, x + 352, y + 82, x + 318, y + 94, [24, 24, 22]);
  triangle(x + 318, y + 82, x + 300, y + 76, x + 300, y + 88, [24, 24, 22]);
  // small patrol boat
  rect(x + 250, y + h - 46, 74, 12, [200, 60, 50]);
  triangle(x + 324, y + h - 46, x + 336, y + h - 46, x + 324, y + h - 60, [200, 60, 50]);
}

function sceneGambia(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [232, 196, 130]);
  // ballot drum (green) with red lid dot
  rect(x + 104, y + 6, 84, 30, [34, 96, 60]);
  rect(x + 104, y + 2, 84, 6, [52, 130, 84]);
  disc(x + 146, y + 5, 6, [178, 32, 44]);
  // marble falling into the drum
  disc(x + 146, y + 42, 5, [250, 250, 245]);
  disc(x + 158, y + 50, 4, [250, 250, 245]);
  // second drum (red)
  rect(x + 30, y + 16, 52, 22, [178, 32, 44]);
  rect(x + 30, y + 12, 52, 5, [150, 26, 36]);
  // voters along the bottom
  for (let i = 0; i < 5; i++) {
    const cx = x + 24 + i * 56;
    disc(cx, y + h - 12, 5, [31, 58, 95]);
    rect(cx - 6, y + h - 8, 12, 8, [31, 58, 95]);
  }
}

function sceneRiyadh(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, Math.floor(h * 0.6), [58, 48, 88]);
  rect(x, y + Math.floor(h * 0.6), w, h - Math.floor(h * 0.6), [24, 24, 30]);
  // stars
  for (const [sx, sy] of [[20, 10], [70, 22], [150, 8], [230, 18], [280, 12]]) {
    set(x + sx, y + sy, [255, 255, 255]);
    set(x + sx + 1, y + sy, [255, 255, 255]);
  }
  // skyline
  rect(x + 10, y + h - 34, 34, 34, [12, 12, 16]);
  rect(x + 52, y + h - 48, 26, 48, [12, 12, 16]);
  rect(x + 86, y + h - 28, 40, 28, [12, 12, 16]);
  rect(x + 134, y + h - 56, 22, 56, [12, 12, 16]);
  rect(x + 164, y + h - 38, 30, 38, [12, 12, 16]);
  rect(x + 202, y + h - 30, 44, 30, [12, 12, 16]);
  rect(x + 254, y + h - 44, 26, 44, [12, 12, 16]);
  // lit windows
  for (let i = 0; i < 10; i++) {
    set(x + 16 + (i * 29) % 260, y + h - 20 - ((i * 13) % 30), [240, 196, 90]);
  }
  // missile arc + intercept burst
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const mx = x + 30 + Math.round(t * 180);
    const my = y + 62 - Math.round(Math.sin(t * Math.PI) * 34);
    disc(mx, my, 2, [255, 210, 110]);
  }
  const bx = x + 210;
  const by = y + 28;
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    line(bx, by, bx + Math.round(Math.cos(ang) * 16), by + Math.round(Math.sin(ang) * 16), [255, 190, 60]);
  }
  disc(bx, by, 6, [255, 230, 140]);
}

function sceneFujian(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [26, 26, 30]);
  // tunnel mouth: two soft arcs
  for (const r of [64, 48]) {
    for (let a = 0; a <= 180; a += 2) {
      const rad = (a * Math.PI) / 180;
      const px2 = x + Math.round(w / 2 + Math.cos(rad) * r * 2.0);
      const py2 = y + h - 6 - Math.round(Math.sin(rad) * r);
      set(px2, py2, [110, 112, 118]);
    }
  }
  // lorry silhouette inside the tunnel
  rect(x + Math.round(w / 2) - 34, y + h - 34, 68, 18, [16, 16, 18]);
  rect(x + Math.round(w / 2) + 20, y + h - 28, 16, 12, [16, 16, 18]);
  // fire glow
  disc(x + Math.round(w / 2), y + h - 20, 22, [230, 110, 30]);
  disc(x + Math.round(w / 2), y + h - 20, 13, [250, 180, 60]);
  disc(x + Math.round(w / 2), y + h - 20, 6, [255, 230, 130]);
  // road
  rect(x, y + h - 8, w, 3, [90, 90, 96]);
  hline(x + 16, y + h - 4, 34, [240, 200, 60], 2);
  hline(x + w - 50, y + h - 4, 34, [240, 200, 60], 2);
}

function sceneChess(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [238, 228, 200]);
  const bs = 6;
  const ox = x + Math.round((w - bs * 8) / 2);
  const oy = y + 4;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 === 0) rect(ox + c * bs, oy + r * bs, bs, bs, [31, 58, 95]);
    }
  // two kings
  disc(ox + 3 * bs + 3, oy + 1 * bs + 3, 3, [24, 24, 22]);
  disc(ox + 4 * bs + 3, oy + 6 * bs + 3, 3, [250, 250, 245]);
  // flanking pieces: a black king left, a white queen right
  disc(x + 34, y + 18, 8, [24, 24, 22]);
  rect(x + 26, y + 26, 16, 6, [24, 24, 22]);
  rect(x + 22, y + 32, 24, 8, [24, 24, 22]);
  disc(x + w - 34, y + 18, 8, [250, 250, 245]);
  rect(x + w - 42, y + 26, 16, 6, [250, 250, 245]);
  rect(x + w - 46, y + 32, 24, 8, [250, 250, 245]);
}

function sceneIndonesia(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, Math.floor(h * 0.62), [150, 205, 220]);
  rect(x, y + Math.floor(h * 0.62), w, h - Math.floor(h * 0.62), [28, 110, 90]);
  disc(x + w - 46, y + 20, 14, [250, 210, 90]);
  // sea waves
  for (let i = 0; i < 3; i++) {
    const wy = y + Math.floor(h * 0.62) + 8 + i * 12;
    for (let wx = x + ((i * 29) % 50); wx < x + w - 16; wx += 50) hline(wx, wy, 22, [190, 225, 230], 2);
  }
  // rising bars
  const bars = [14, 22, 30, 42, 56];
  bars.forEach((bh, i) => {
    rect(x + 22 + i * 34, y + h - 12 - bh, 20, bh, [178, 32, 44]);
  });
  // palm
  line(x + 30, y + 30, x + 30, y + 58, [34, 96, 60]);
  line(x + 30, y + 30, x + 12, y + 22, [34, 96, 60]);
  line(x + 30, y + 30, x + 48, y + 22, [34, 96, 60]);
  line(x + 30, y + 30, x + 16, y + 34, [34, 96, 60]);
  line(x + 30, y + 30, x + 44, y + 34, [34, 96, 60]);
}

function sceneHenna(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [250, 232, 210]);
  // paisley teardrop: disc + tapering tail
  disc(x + 145, y + 30, 13, [150, 70, 25]);
  triangle(x + 132, y + 30, x + 158, y + 30, x + 145, y + 52, [150, 70, 25]);
  disc(x + 145, y + 30, 6, [250, 232, 210]);
  disc(x + 145, y + 30, 2, [150, 70, 25]);
  // ring of henna dots
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    disc(x + 145 + Math.round(Math.cos(ang) * 34), y + 28 + Math.round(Math.sin(ang) * 20), 2, [150, 70, 25]);
  }
  // small paisleys at the sides
  disc(x + 52, y + 24, 7, [150, 70, 25]);
  triangle(x + 45, y + 24, x + 59, y + 24, x + 52, y + 40, [150, 70, 25]);
  disc(x + 238, y + 24, 7, [150, 70, 25]);
  triangle(x + 231, y + 24, x + 245, y + 24, x + 238, y + 40, [150, 70, 25]);
}

// ---------------------------------------------------------------- page
interface Story {
  kicker: string;
  headline: string;
  body: string;
  source: string;
  scene: (x: number, y: number, w: number, h: number) => void;
}

const SMALL: Story[] = [
  {
    kicker: "GAMBIA • 6 DEC 2026",
    headline: "GAMBIA AWAITS ITS VERDICT",
    body: "Gambians voted on Saturday with marbles in drums. Results are due tonight; Adama Barrow seeks a third term.",
    source: "Source: Reuters",
    scene: sceneGambia,
  },
  {
    kicker: "THE GULF • 6 DEC 2026",
    headline: "MISSILE AIMED AT RIYADH SHOT DOWN",
    body: "The Saudi-led coalition said it destroyed a Houthi ballistic missile aimed at the Riyadh region.",
    source: "Source: Straits Times",
    scene: sceneRiyadh,
  },
  {
    kicker: "CHINA • 6 DEC 2026",
    headline: "TUNNEL FIRE KILLS 22 IN FUJIAN",
    body: "A fire that began on a lorry in the Jikeng tunnel in Fujian killed 22 people trapped inside, state media said.",
    source: "Source: SCMP",
    scene: sceneFujian,
  },
  {
    kicker: "SPORT • 6 DEC 2026",
    headline: "GUKESH DRAWS GAME EIGHT",
    body: "World champion D. Gukesh drew game eight of his title match against Javokhir Sindarov, keeping it finely balanced.",
    source: "Source: Daily Jagran",
    scene: sceneChess,
  },
  {
    kicker: "BUSINESS • 6 DEC 2026",
    headline: "INDONESIA UNVEILS $194BN PITCH",
    body: "Indonesia showcased a $194-billion investment pipeline at the New Asia Forum in Bali, courting global investors.",
    source: "Source: Daily Jagran",
    scene: sceneIndonesia,
  },
  {
    kicker: "CULTURE • 6 DEC 2026",
    headline: "HENNA JOINS UNESCO HERITAGE LIST",
    body: "Henna was recognised by UNESCO as Intangible Cultural Heritage, taking India's total on the list to 17.",
    source: "Source: Daily Jagran",
    scene: sceneHenna,
  },
];

function card(x: number, y: number, w: number, h: number, s: Story): void {
  rect(x, y, w, h, [255, 253, 246]);
  rect(x, y, w, h, [255, 253, 246]);
  // border
  hline(x, y, w, RULE, 2);
  hline(x, y + h - 2, w, RULE, 2);
  vline(x, y, h, RULE, 2);
  vline(x + w - 2, y, h, RULE, 2);
  const pad = 10;
  const inner = w - pad * 2;
  s.scene(x + pad, y + pad, inner, 56);
  let cy = y + pad + 56 + 6;
  drawText(s.kicker, x + pad, cy, 2, RED);
  cy += 20;
  const hl = wrap(s.headline, 3, inner);
  hl.slice(0, 2).forEach((ln) => {
    drawText(ln, x + pad, cy, 3, INK);
    cy += 25;
  });
  cy += 2;
  const srcY = y + h - 22;
  const maxBody = Math.max(1, Math.floor((srcY - 4 - cy) / 16));
  const bl = wrap(s.body, 2, inner).slice(0, maxBody);
  bl.forEach((ln, i) => drawText(ln, x + pad, cy + i * 16, 2, INK));
  drawText(s.source, x + pad, srcY, 2, GREY);
}

function build(): void {
  fill(PAPER);
  // outer frame
  rect(8, 8, W - 16, H - 16, PAPER);
  hline(8, 8, W - 16, RULE, 3);
  hline(8, H - 11, W - 16, RULE, 3);
  vline(8, 8, H - 16, RULE, 3);
  vline(W - 11, 8, H - 16, RULE, 3);
  hline(16, 16, W - 32, RULE, 1);
  hline(16, H - 17, W - 32, RULE, 1);
  vline(16, 16, H - 32, RULE, 1);
  vline(W - 17, 16, H - 32, RULE, 1);

  // masthead
  drawCentred("THE WORLD TODAY", 34, 7, INK);
  drawCentred("SUNDAY 6 DECEMBER 2026  |  ONE DAY, ONE PAGE, SEVEN STORIES", 98, 2, RED);
  hline(32, 126, W - 64, RULE, 4);
  hline(32, 134, W - 64, RULE, 1);

  // lead story
  const lx = 32;
  const ly = 148;
  const lw = 960;
  const lh = 252;
  rect(lx, ly, lw, lh, [255, 253, 246]);
  hline(lx, ly, lw, RULE, 2);
  hline(lx, ly + lh - 2, lw, RULE, 2);
  vline(lx, ly, lh, RULE, 2);
  vline(lx + lw - 2, ly, lh, RULE, 2);
  sceneHormuz(lx + 16, ly + 16, 360, lh - 32);
  const tx = lx + 392;
  const tw = lw - 392 - 20;
  drawText("LEAD STORY  •  THE GULF  •  6 DEC 2026", tx, ly + 20, 2, RED);
  let cy = ly + 52;
  const hl = wrap("TENSIONS FLARE AT THE STRAIT OF HORMUZ", 3, tw);
  hl.forEach((ln) => {
    drawText(ln, tx, cy, 3, INK);
    cy += 28;
  });
  cy += 6;
  cy = drawPara(
    "A US F-16 went down near the Strait of Hormuz and its pilot was rescued in good condition, the Wall Street Journal reported. Iran's Revolutionary Guards said they seized an unmanned American vessel in the same waters.",
    tx,
    cy,
    2,
    INK,
    tw,
    18,
  );
  cy += 8;
  drawText("Sources: Wall Street Journal; Malay Mail", tx, ly + lh - 28, 2, GREY);

  // row 1: three cards
  const r1y = 416;
  const r1h = 252;
  const cw3 = 309;
  card(32, r1y, cw3, r1h, SMALL[0]);
  card(357, r1y, cw3, r1h, SMALL[1]);
  card(682, r1y, 310, r1h, SMALL[2]);

  // row 2: three cards
  const r2y = 684;
  const r2h = 252;
  card(32, r2y, cw3, r2h, SMALL[3]);
  card(357, r2y, cw3, r2h, SMALL[4]);
  card(682, r2y, 310, r2h, SMALL[5]);

  // footer
  drawCentred("All seven stories reported Sunday 6 December 2026 (UTC) - sources on every card.", 952, 2, GREY);
}

// ---------------------------------------------------------------- PNG encode
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function outPath(): string {
  try {
    mkdirSync("/output", { recursive: true });
    return "/output/entry.png";
  } catch {
    return join(ROOT, "entry.png");
  }
}

build();
const png = encodePNG();
const target = outPath();
writeFileSync(target, png);
console.log(`wrote ${target} ${png.length} bytes ${W}x${H}`);
