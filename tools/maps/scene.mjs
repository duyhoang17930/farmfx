// A small scene builder for overview maps: ground layers with rims, ponds, roads and rooms, sprites that stand in
// front of one another, night light, weather. A map is a function that lays a Scene out; see farm.mjs and the others.
import { createFrame, createFx, painterFor, composite, mix, noise2, ramp, stockActor, hex } from "../../src/core/index.js";
import { allIds, loadEffect } from "../lib/fxlib.mjs";
import { SEA_COLORS } from "../../src/fx/tiles/coastal-pond.js";
import { roundedDistance, terrainRim } from "../../src/fx/_kit/world-terrain.js";

export const T = 16, ALL = allIds(), HAVE = new Set(ALL);
export const ids = (prefix, not) => ALL.filter((id) => id.startsWith(prefix) && !not?.test(id));
const mods = new Map(), bounds = new Map(), sea = ramp(SEA_COLORS), SIDES = [[0, -1, "N"], [1, 0, "E"], [0, 1, "S"], [-1, 0, "W"]];
const DIAGONALS = [[1, -1, "NE"], [1, 1, "SE"], [-1, 1, "SW"], [-1, -1, "NW"]];
export const mod = async (id) => { if (!HAVE.has(id)) throw new Error(`no asset ${id}`); if (!mods.has(id)) mods.set(id, (await loadEffect(id)).mod); return mods.get(id); };
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

/** Tools held in a hand are drawn as large as an item icon: beside people they go at half size. */
const HAND = /^tools\/(?!.*(sprinkler|scarecrow|pipe))|^weapons\//;
/** Ground without edges of its own: where it ends inside a map, its rim is worn away. */
const SOFT = /deep-snow|crystal-water|ground|\/sand$|mud|\/grass|cracked-sand/;
/** The options a still wants: idle, grown, switched on, one facing. */
function still(m, id, extra = {}) {
  const o = { ...m.meta.options };
  if (["down", "all", "left", "right", "up"].includes(o.facing)) o.facing = "down";
  if ("anim" in o) o.anim = "idle"; if (typeof o.state === "string") o.state = "idle"; if ("stage" in o) o.stage = id.startsWith("crops/coastal") ? 2 : 4;
  if (/^animals\/fish$|mangrove|fishing-hut/.test(id)) o.water = false; // the maps have water of their own
  if ("active" in o) o.active = true; if ("unlocked" in o) o.unlocked = true; if (HAND.test(id) && o.drawScale === undefined) o.drawScale = 0.5; return { ...o, ...extra };
}
const when = (m, key, at) => { const { loop, duration: d } = m.meta; return at !== undefined ? (loop ? at % d : Math.min(at, d)) : loop ? (0.35 + hash(key) * 2.3) % d : d * 0.55; };
function paint(frame, m, t, x, y, o, part) {
  if (!m.draw) { if (part === "back") return; const i = createFx(m, { ...o, x: Math.round(x), y: Math.round(y) }); for (let s = 0; s < t; s += 1 / 30) i.update(1 / 30); i.draw(frame); return; }
  const p = painterFor(frame); p.place(Math.round(x), Math.round(y), !!o.flip, 0, o.drawScale ?? 1); p.fade = o.fade ?? 1; p.lightK = o.light ?? 1; if (part !== "front") m.drawBack?.(p, t, o); if (part !== "back") m.draw(p, t, o);
}
/** The moment a one-shot effect fills the most of its picture, passing over the white flash of the hit itself. */
const peaks = new Map();
/** A frame's colour between its pixels, spread a little so that dither turns into an even veil. */
function smooth(f, x, y) {
  let a = 0, r = 0, g = 0, b = 0, n = 0; const X = Math.floor(x), Y = Math.floor(y);
  for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) { const u = Math.max(0, Math.min(f.w - 1, X + i)), v = Math.max(0, Math.min(f.h - 1, Y + j)), c = f.color[v * f.w + u], k = Math.max(0, 1 - Math.abs(X + i + 0.5 - x) / 2) * Math.max(0, 1 - Math.abs(Y + j + 0.5 - y) / 2), q = (c >>> 24) * k; n += k; a += q; r += (c & 255) * q; g += ((c >>> 8) & 255) * q; b += ((c >>> 16) & 255) * q; }
  return a ? ((Math.round(a / n) << 24) | (Math.round(b / a) << 16) | (Math.round(g / a) << 8) | Math.round(r / a)) >>> 0 : 0;
}
export async function peak(id) {
  if (peaks.has(id)) return peaks.get(id); const m = await mod(id), { duration: d, loop, size: [w, h], origin: [ox, oy], events } = m.meta; if (loop) return hash(id) * d;
  let best = d * 0.5, most = -1; const from = Math.max(0.12 * d, events?.contact ?? 0); for (let i = 0; i <= 9; i++) { const t = from + (d * 0.85 - from) * (i / 9), f = createFrame(w, h); paint(f, m, t, ox, oy, { ...still(m, id), actor: stockActor(m.meta.actor === 2 ? 2 : 1) }); let n = 0; for (let k = 0; k < f.color.length; k++) { const c = f.color[k], l = f.light[k]; if (c >>> 24) n += Math.min(c & 255, (c >>> 8) & 255, (c >>> 16) & 255) > 215 || Math.min(l & 255, (l >>> 8) & 255, (l >>> 16) & 255) > 150 ? -1.5 : (c >>> 24) / 255; } if (n > most) { most = n; best = t; } } peaks.set(id, best); return best;
}
/** Opaque bounds of one still round the point it is placed at. */
async function boundsOf(id, o, t) {
  const key = id + JSON.stringify(o) + t; if (bounds.has(key)) return bounds.get(key);
  const m = await mod(id), [w, h] = m.meta.size, [ox, oy] = m.meta.origin, pad = 24, f = createFrame(w + pad * 2, h + pad * 2); paint(f, m, t, ox + pad, oy + pad, o);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, shade = false; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const a = f.color[y * f.w + x] >>> 24, r = y - oy - pad; if (a > 0 && a < 128 && r >= -4 && r <= 7) shade = true; if (a < 60) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const b = x1 < 0 ? null : { x0: x0 - ox - pad, y0: y0 - oy - pad, x1: x1 - ox - pad + 1, y1: y1 - oy - pad + 1, shade }; bounds.set(key, b); return b;
}
const SHADOW = [[/^trees/, "lighting/tree-shadow"], [/^(buildings|machines)/, "lighting/building-shadow"], [/^(characters|enemies|animals|player)/, "lighting/character-shadow"], [/^(objects|resources|dungeons|exploration)/, "lighting/soft-shadow"]];
const BROAD = /sun-rays|moonlight|aurora|sunset|sunrise/, MIRROR = /mist|fog|smoke|cloud|sandstorm/;
const THICK = /fog|mist|sandstorm|blizzard|cloud|smoke|thunder/;
const FLAT = /rug|carpet|painting|window|wall-clock|track|door|marker|waypoint|fog|border|highlight|spot|floor|button|plate|fish|jelly|octopus|puffer|salmon|tuna|lobster|koi|butterfly|bee$|dragonfly|firefly|eagle|owl|crow|parrot|bat$|ghost|spirit|swimming|lily|boat|raft|sailing|dock|cobweb|circle|regrowth|falling|grave$|songbird/;
const UNDER = /objects\/(rug|carpet|minecart-track)|summoning-circle|floor-button|pressure-plate|rune-floor|collapsing-floor|lily-pad|ground-telegraph|fishing-spot|cobweb|items\//;
export const GLOW = { "objects/campfire": "campfire-light", "objects/street-lamp": "street-light", "objects/torch": "torch-light", "objects/lamp": "lantern-light", "objects/brazier": "torch-light", "machines/blast-furnace": "furnace-light", "objects/furnace": "furnace-light",
  "machines/forge": "furnace-light", "objects/fireplace": "furnace-light", "biomes/volcanic/lava-waterfall": "lava-light", "trees/crystal-tree": "crystal-light", "biomes/crystal/crystal-cluster": "crystal-light", "exploration/magical-portal": "magic-light", "objects/mist-beacon": "light-pulse",
  "dungeons/dungeon-torch": "torch-light", "dungeons/dungeon-brazier": "torch-light", "dungeons/magic-crystal": "magic-light", "buildings/tavern": "lantern-light", "buildings/farmhouse": "lantern-light", "buildings/church": "lantern-light", "buildings/magic-tower": "magic-light" };

// ---- masks: functions of a tile (x, y)
export const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
export const blob = (cx, cy, rx, ry, s = 1) => (x, y) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1 + 0.1 * Math.sin(a * 3 + s) + 0.07 * Math.sin(a * 5 + s * 2.3); };
export const any = (...M) => (x, y) => M.some((m) => m(x, y));
export const but = (m, ...N) => (x, y) => m(x, y) && !N.some((n) => n(x, y));
/** A road through tiles, going along one axis and then the other; w tiles wide. */
export const road = (pts, w = 1) => { const S = new Set(), add = (x, y) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) S.add(`${x + i},${y + j}`); }; for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [X, Y] = pts[i]; add(x, y); while (x !== X) add((x += Math.sign(X - x)), y); while (y !== Y) add(x, (y += Math.sign(Y - y))); } return (x, y) => S.has(`${x},${y}`); };
/** A winding stream from top to bottom (or left to right with across). */
export const stream = (at, w, amp = 3, f = 0.22, s = 0, across = false) => (x, y) => { const [u, v] = across ? [y, x] : [x, y], c = at + amp * Math.sin(v * f + s) + amp * 0.4 * Math.sin(v * f * 2.3 + s * 2); return u >= Math.round(c - w / 2) && u < Math.round(c + w / 2); };

export class Scene {
  constructor(id, w, h, { ground, options = {}, shore, land, back = "#0d0f16" } = {}) { Object.assign(this, { id, w, h, ground, options, shore, back, layers: [], over: [], sprites: [], fx: [], sky: [], used: new Set(), missed: [], jobs: [], tint: null }); this.land = land ?? (() => true); this.blocked = new Uint8Array(w * h); this.wet = new Uint8Array(w * h); let s = (hash(id) * 4294967296) >>> 0; this.rnd = () => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296); }
  each(m, fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (m(x, y)) fn(x, y, y * this.w + x); }
  /** A layer of tiles. mode: rim (border faces out), links, joins, banks, or none. block: nothing stands on it. */
  lay(id, mask, { mode = "", tile = {}, block = false, wet = false, over = false, ...o } = {}) { const inside = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? mask(Math.max(0, Math.min(this.w - 1, x)), Math.max(0, Math.min(this.h - 1, y))) : mask(x, y)); (over ? this.over : this.layers).push({ id, mask: inside, mode, o: { ...o, ...tile } }); this.each(mask, (x, y, i) => { if (block || wet) this.blocked[i] = 1; if (wet) this.wet[i] = 1; if (over && !block) this.blocked[i] = 0; }); return this; }
  /** A room: floor with walls along its top; everything outside the rooms is dark. */
  room(x0, y0, x1, y1, floor, wall, o = {}) { this.lay(floor, box(x0, y0, x1, y1), { mode: "rim", ...o }); if (wall) this.lay(wall, box(x0, y0, x1, y0), { mode: /^tiles/.test(wall) ? "rim" : "links", block: true }); return this; }
  /** Raised ground: a block of cliff tiles with a lit rim and a face towards the camera. */
  plateau(id, x0, y0, x1, y1) { const k = Math.round((x1 - x0) / 3), m = any(box(x0, y0 + 1, x1, y1), box(x0 + 1, y0, x1 - k, y0), box(x0 + k, y1, x1 - 1, y1 + 1)); this.lay(id, m, { mode: "rim" }); this.each((x, y) => m(x, y) && !(m(x, y + 1) && m(x, y - 1) && m(x - 1, y) && m(x + 1, y)), (x, y, i) => (this.blocked[i] = 1)); return this; }
  /** One sprite with its feet at tile (x, y); fractions are fine. */
  put(id, x, y, o = {}, at) { this.jobs.push({ kind: "put", id, x: x * T, y: y * T, o, at }); return this; }
  /** Sprites side by side on one line, spread from x0 to x1. */
  row(list, x0, x1, y, o = {}) { this.jobs.push({ kind: "row", list, x0: x0 * T, x1: x1 * T, y: y * T, o }); return this; }
  /** n sprites from the list thrown over the mask, none standing on another. each may be "id" or [id, options, count]. */
  fill(list, mask, { n, gap = 1, on = "land", cover = 0.22 } = {}) { this.jobs.push({ kind: "fill", list, mask, n, gap, on, cover }); return this; }
  /** Rows and columns: crops in a field, trees in an orchard. */
  grid(list, x0, y0, dx, dy, cols, o = {}) { list.forEach((e, i) => { const [id, q = {}] = Array.isArray(e) ? e : [e]; this.put(id, x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy, { ...o, ...q }); }); return this; }
  /** A belt of trees round the edge of the map. sides: any of NESW. */
  hedge(list, sides = "NESW", step = 2.1, depth = 1.6) { for (const s of sides) { const L = "NS".includes(s) ? this.w : this.h; for (let r = 0; r < 2; r++) for (let i = -0.5 + r; i < L + 1; i += step) { const j = (this.rnd() - 0.5) * 0.9, d = r * depth + (this.rnd() - 0.5) * 0.7, id = list[Math.floor(this.rnd() * list.length)]; const [x, y] = s === "N" ? [i + j, 1.6 + d] : s === "S" ? [i + j, this.h + 1.2 - d] : s === "W" ? [0.3 + d, i + j] : [this.w - 0.3 - d, i + j]; this.jobs.push({ kind: "put", id, x: x * T, y: y * T, o: {}, soft: true }); } } return this; }
  /** A spell in the fight: people stand between its back half and its front half. actors: [id, dx, dy, options] in px. */
  cast(id, x, y, actors = [], o = {}) { this.jobs.push({ kind: "cast", id, x: x * T, y: y * T, actors, o }); return this; }
  /** An effect played on the spot, over everything. */
  play(id, x, y, o = {}, at) { this.fx.push({ id, x: x * T, y: y * T, o, at }); return this; }
  /** An effect by the first sprite of that id. */
  by(anchor, id, dx = 0, dy = 0, o = {}) { this.fx.push({ anchor, id, dx, dy, o }); return this; }
  weather(...L) { this.sky.push(...L); return this; }
  /** Multiply the picture by a colour: night, dusk, a cave. Light is added after it. */
  dark(c) { this.tint = c; return this; }

  ok(x, y, on) { const c = Math.floor(x / T), r = Math.floor(y / T); if (c < 0 || r < 0 || c >= this.w || r >= this.h) return false; const i = r * this.w + c, L = this.land(c, r); return on === "water" ? !L || !!this.wet[i] : on === "any" ? true : L && !this.blocked[i]; }
  async stand(id, x, y, o, at, extra = {}) { const m = await mod(id), O = still(m, id, o), t = when(m, id + x + y, at), b = await boundsOf(id, O, t); if (!b) { this.missed.push(id + " (empty)"); return null; } this.used.add(id); const e = { id, m, o: O, t, x, y, b, ...extra }; this.sprites.push(e); return e; }
  clash(b, x, y, gap, cover) {
    const F = (b, x, y) => { const h = b.y1 - b.y0, k = Math.min(h, Math.max(9, h * 0.42)); return [x + b.x0 + (b.x1 - b.x0) * 0.08 - gap, y + b.y1 - k - gap, x + b.x1 - (b.x1 - b.x0) * 0.08 + gap, y + b.y1 + gap]; }, A = F(b, x, y), a = [x + b.x0, y + b.y0, x + b.x1, y + b.y1], sa = (a[2] - a[0]) * (a[3] - a[1]);
    return this.sprites.some((e) => { if (UNDER.test(e.id)) return false; const B = F(e.b, e.x, e.y); if (A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]) return true; const c = [e.x + e.b.x0, e.y + e.b.y0, e.x + e.b.x1, e.y + e.b.y1], w = Math.min(a[2], c[2]) - Math.max(a[0], c[0]), h = Math.min(a[3], c[3]) - Math.max(a[1], c[1]); return w > 0 && h > 0 && w * h > cover * Math.min(sa, (c[2] - c[0]) * (c[3] - c[1])); });
  }
  async place() {
    const order = [...this.jobs.filter((j) => j.kind !== "fill" && !j.soft), ...this.jobs.filter((j) => j.kind === "fill"), ...this.jobs.filter((j) => j.soft)];
    for (const j of order) {
      if (j.kind === "put") { if (j.soft) { const m = await mod(j.id), o = still(m, j.id), b = await boundsOf(j.id, o, when(m, j.id + j.x + j.y)); if (!b || this.clash(b, j.x, j.y, -3, 0.5) || (this.ok(j.x, Math.min(j.y, this.h * T - 1), "land") === false && j.x > 0 && j.y > 0 && j.x < this.w * T && j.y < this.h * T)) continue; } await this.stand(j.id, j.x, j.y, j.o, j.at); }
      else if (j.kind === "cast") { const m = await mod(j.id), O = still(m, j.id, { ...(m.meta.actor === 2 ? { actor: stockActor(2), drawScale: 0.5 } : { actor: stockActor() }), light: 0.8, ...j.o }), actors = []; for (const [id, dx, dy, q = {}] of j.actors) { const am = await mod(id), ao = still(am, id, q); this.used.add(id); actors.push({ id, m: am, o: ao, t: when(am, id + dx), x: j.x + dx, y: j.y + dy }); } this.used.add(j.id); this.sprites.push({ id: j.id, m, o: O, t: await peak(j.id), x: j.x, y: j.y, actors: actors.sort((a, b) => a.y - b.y), b: { x0: -60, y0: -40, x1: 60, y1: 14, shade: true } }); }
      else if (j.kind === "row") { const L = []; for (const e of j.list) { const [id, q = {}] = Array.isArray(e) ? e : [e], m = await mod(id), o = still(m, id, { ...j.o, ...q }), b = await boundsOf(id, o, when(m, id, 0.4)); if (b) L.push([id, { ...j.o, ...q }, b]); } const sum = L.reduce((a, [, , b]) => a + b.x1 - b.x0, 0), g = (j.x1 - j.x0 - sum) / Math.max(1, L.length - 1); if (g < 0) this.missed.push(`row at ${j.y / T}: ${Math.round(-g)} px too tight`); let x = L.length > 1 ? j.x0 : (j.x0 + j.x1 - sum) / 2; for (const [id, q, b] of L) { await this.stand(id, x - b.x0, j.y - Math.max(0, b.y1 - 4), q, 0.4); x += b.x1 - b.x0 + g; } }
      else {
        const list = j.list.flatMap((e) => { const [id, o = {}, n = 1] = Array.isArray(e) ? e : [e]; return Array.from({ length: n }, () => [id, o]); }), cells = []; this.each(j.mask, (x, y) => cells.push([x, y])); if (!cells.length) continue; const N = j.n ?? list.length;
        for (let i = 0; i < N; i++) { const [id, q] = list[j.n ? Math.floor(this.rnd() * list.length) : i], m = await mod(id), o = still(m, id, q); if (/^(animals|characters|enemies)/.test(id) && !q.facing && o.facing === "down") o.facing = ["down", "left", "right"][Math.floor(this.rnd() * 3)]; if (j.on === "water" && o.facing === "down") o.facing = i % 2 ? "left" : "right"; const t = when(m, id + i), b = await boundsOf(id, o, t); if (!b) { this.missed.push(id + " (empty)"); continue; }
          let done = false; for (let k = 0; k < 260 && !done; k++) { const [cx, cy] = cells[Math.floor(this.rnd() * cells.length)], x = Math.round((cx + this.rnd()) * T), y = Math.round((cy + this.rnd()) * T), l = x + b.x0, r = x + b.x1, d = y + b.y1; if (l < 0 || r > this.w * T || y + b.y0 < 0 || d > this.h * T) continue; if (![[l + 1, d - 2], [x, d - 2], [r - 2, d - 2], [x, y - 1], [l + 1, d - Math.min(9, b.y1 - b.y0)], [r - 2, d - Math.min(9, b.y1 - b.y0)]].every(([u, v]) => this.ok(u, v, j.on))) continue; if (this.clash(b, x, y, j.gap, j.cover)) continue; await this.stand(id, x, y, o, t); done = true; }
          if (!done && !j.n) this.missed.push(id + " (no room)"); }
      }
    }
  }
  async tiles(frame, L) { for (const { id, mask, mode: asked, o } of L) { let rimOf; const mode = asked; const m = await mod(id); this.used.add(id); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (!mask(x, y)) continue; const links = SIDES.filter(([a, b]) => mask(x + a, y + b)).map((s) => s[2]).join(""), r = mode === "rim" || mode === "banks" ? terrainRim(mask, x, y) : null; const q = mode === "rim" ? r : mode === "banks" ? { banks: r.edges, corners: r.corners } : mode === "links" ? { edges: links, ...("corners" in (m.meta.options ?? {}) ? { corners: DIAGONALS.filter(([a, b]) => !mask(x + a, y + b)).map((s) => s[2]) } : {}) } : mode === "joins" ? { joins: links } : "edges" in (m.meta.options ?? {}) ? { edges: "", corners: [] } : {}; const facing = o.facing ?? m.meta.options?.facing; const O = { ...m.meta.options, tileX: x, tileY: y, tileOffset: facing === "east-west" ? x : y, ...q, ...o };
      if (!mode && SOFT.test(id) && (rimOf = terrainRim(mask, x, y)) && (rimOf.edges || rimOf.corners.length)) {
        const f = createFrame(T, T); paint(f, m, when(m, id, 0.3), 8, 12, O);
        for (let v = 0; v < T; v++) for (let u = 0; u < T; u++) { const X = x * T + u, Y = y * T + v, d = roundedDistance(u, v, rimOf.edges, rimOf.corners) - 2.5 - noise2(X / 13, Y / 11, 31) * 3, c = f.color[v * T + u], k = Y * frame.w + X; if (d >= 0 && c >>> 24) frame.color[k] = d < 1.3 ? mix(c, frame.color[k], 0.5) : d < 2.6 ? mix(c, 0xff2a2230, 0.12) : c; }
        continue;
      }
      paint(frame, m, when(m, id, 0.3), x * T + 8, y * T + 12, O); } } }
  ocean(f) {
    const { w, h, color } = f, d = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) d[i] = color[i] >>> 24 ? 0 : 60; const see = (i, j, k) => { if (d[j] + k < d[i]) d[i] = d[j] + k; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) see(i, i - 1, 3); if (y) { see(i, i - w, 3); if (x) see(i, i - w - 1, 4); if (x < w - 1) see(i, i - w + 1, 4); } }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) see(i, i + 1, 3); if (y < h - 1) { see(i, i + w, 3); if (x) see(i, i + w - 1, 4); if (x < w - 1) see(i, i + w + 1, 4); } if (!d[i]) continue; const r = Math.sin(x * 0.19 + y * 0.15) * 2, z = d[i] + r; color[i] = sea[z < 4 && (x + y * 2) % 19 < 8 ? 4 : z < 11 + r ? 3 : z < 26 ? 2 : 1]; }
    const p = painterFor(f); for (let i = 0; i < (w * h) / 900; i++) { const x = (i * 83) % w, y = (i * 59 + Math.floor(i / 7) * 13) % h; if (d[y * w + x] > 24 && d[y * w + Math.min(w - 1, x + 6)] > 24) p.line(x, y, x + 2 + (i % 5), y, sea[i % 8 === 0 ? 4 : 3], 0.66); }
  }
  async effect(frame, id, x, y, o = {}, at) { const m = await mod(id), k = id.startsWith("lighting/"); if (m.meta.size[0] >= 340) return; try { const a = m.meta.actor === 2 ? { actor: stockActor(2), drawScale: 0.5 } : { actor: stockActor() }; paint(frame, m, at ?? (m.meta.loop ? when(m, id) : await peak(id)), x, y, still(m, id, { ...a, light: k ? (this.tint ? 1 : 0.45) : 0.7, ...o })); this.used.add(id); } catch (e) { this.missed.push(`${id} (${e.message})`); } }
  async render() {
    const W = this.w * T, H = this.h * T, f = createFrame(W, H); 
    if (this.ground) { const land = (x, y) => this.land(Math.max(0, Math.min(this.w - 1, x)), Math.max(0, Math.min(this.h - 1, y))), rim = (x, y) => terrainRim(land, x, y), out = (x, y) => { const r = rim(x, y); return r.edges || r.corners.length; }; await this.tiles(f, [{ id: this.ground, mask: (x, y) => land(x, y), mode: "", o: { edges: "", corners: [], ...this.options } }]); if (this.shore) { const m = await mod(this.shore); this.used.add(this.shore); this.each(land, (x, y) => { if (!out(x, y)) return; for (let j = 0; j < T; j++) f.color.fill(0, (y * T + j) * W + x * T, (y * T + j) * W + x * T + T); paint(f, m, when(m, this.shore, 0.3), x * T + 8, y * T + 12, { ...m.meta.options, tileX: x, tileY: y, ...this.options, ...rim(x, y) }); }); } }
    await this.tiles(f, this.layers); if (this.shore) this.ocean(f); await this.tiles(f, this.over); await this.place();
    const S = [...this.sprites].sort((a, b) => UNDER.test(b.id) - UNDER.test(a.id) || a.y + (a.z ?? 0) - b.y - (b.z ?? 0));
    for (const e of S) { const s = SHADOW.find(([r]) => r.test(e.id)); if (s && !e.b.shade && !FLAT.test(e.id) && !this.ok(e.x, e.y, "water")) await this.effect(f, s[1], e.x, e.y, { radius: Math.max(5, (e.b.x1 - e.b.x0) * 0.4), light: 1 }); }
    for (const e of S) { if (e.actors) { paint(f, e.m, e.t, e.x, e.y, e.o, "back"); for (const a of e.actors) paint(f, a.m, a.t, a.x, a.y, a.o); paint(f, e.m, e.t, e.x, e.y, e.o, "front"); } else paint(f, e.m, e.t, e.x, e.y, e.o); }
    for (const q of this.fx) { if (!q.anchor) { await this.effect(f, q.id, q.x, q.y, q.o, q.at); continue; } const e = this.sprites.find((s) => s.id === q.anchor); if (e) await this.effect(f, q.id, e.x + q.dx, e.y + q.dy, q.o); }
    for (const id of this.sky) { const m = await mod(id), [w, h] = m.meta.size, [ox, oy] = m.meta.origin; this.used.add(id); const sub = createFrame(w, h); paint(sub, m, when(m, id), ox, oy, { ...still(m, id), fade: THICK.test(id) ? 0.42 : 0.85 }); const big = BROAD.test(id) ? Math.ceil(Math.max(W / w, H / h)) : 1, turn = MIRROR.test(id), ow = Math.round((w * big - W) / 2), oh = Math.round((h * big - H) / 2);
      // light from the sky is one picture over the whole map; mist and smoke meet their mirror image, so no seam shows
      for (let y = 0; y < H; y += h) for (let x = 0; x < W; x += w) { for (let j = 0; j < h && y + j < H; j++) for (let i = 0; i < w && x + i < W; i++) { const at = big > 1 ? Math.floor((y + j + oh) / big) * w + Math.floor((x + i + ow) / big) : (turn && (y / h) & 1 ? h - 1 - j : j) * w + (turn && (x / w) & 1 ? w - 1 - i : i), c = big > 1 ? smooth(sub, (x + i + ow) / big, (y + j + oh) / big) : sub.color[at], l = sub.light[at], k = (y + j) * W + x + i, a = c >>> 24; if (a) { const d = f.color[k], u = a / 255, q = (s) => Math.round(((c >>> s) & 255) * u + ((d >>> s) & 255) * (1 - u)) << s; f.color[k] = (0xff000000 | q(0) | q(8) | q(16)) >>> 0; } if (l & 0xffffff) { const d = f.light[k], q = (s) => Math.min(255, ((l >>> s) & 255) * 0.6 + ((d >>> s) & 255)) << s; f.light[k] = (0xff000000 | q(0) | q(8) | q(16)) >>> 0; } } } }
    if (this.tint) { const [r, g, b] = this.tint; for (let i = 0; i < f.color.length; i++) { const c = f.color[i]; f.color[i] = ((c & 0xff000000) | (((c >>> 16) & 255) * b << 16) | (((c >>> 8) & 255) * g << 8) | ((c & 255) * r)) >>> 0; } }
    for (const e of this.sprites) if (GLOW[e.id] && (this.tint || /camp|lava|brazier|torch|furnace|forge|fireplace/.test(e.id))) await this.effect(f, "lighting/" + GLOW[e.id], e.x, e.y, { light: (this.tint ? 1 : 0.4) * (/crystal/.test(e.id) ? 0.45 : /tavern|farmhouse|church/.test(e.id) ? 0.55 : 1) });
    const rgba = composite(f, new Uint8ClampedArray(W * H * 4), null), v = hex(this.back); for (let i = 0; i < W * H; i++) if (rgba[i * 4 + 3] < 255) { const a = rgba[i * 4 + 3] / 255; for (let k = 0; k < 3; k++) rgba[i * 4 + k] = rgba[i * 4 + k] * a + ((v >>> (k * 8)) & 255) * (1 - a); rgba[i * 4 + 3] = 255; } return { W, H, rgba };
  }
}
