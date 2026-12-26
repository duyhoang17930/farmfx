// The maps view: the scenes drawn by tools/maps.mjs, each zoomable, with the assets on it and what it sounds like.
import { MAPS, lib, cuesOf, play, stop, dock, getJSON } from "./audio.js";

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...[].concat(kids)); return e; };
const EN = { farm: "farm, town and sea", rooms: "indoors", wilds: "wilds", depths: "dungeons and bosses", arenas: "battlefields", halls: "skill library" };
const sections = [], byId = new Map();
let shown = [], at = null, zoom = 2, has;

export const mapOf = (id) => byId.get(id);
export async function buildMaps(root, inGallery) {
  const index = await getJSON(MAPS + "index.json");
  if (!index) return null;
  has = inGallery;
  for (const g of index.groups) {
    if (!g.maps.length) continue;
    const grid = el("div", { className: "grid maps" }), sec = el("section", {}, [el("div", { className: "section-head" }, [el("h2", { textContent: (EN[g.id] ?? g.id) + "." }), el("p", { textContent: g.name })]), grid]), list = [];
    for (const m of g.maps) {
      const a = el("a", { className: "tile", href: `#maps/${m.id}` }, [el("div", { className: "stage" }, el("img", { src: `${MAPS}${m.id}.png`, alt: "", loading: "lazy", width: m.size[0], height: m.size[1] })), el("div", { className: "cap" }, [el("b", { textContent: m.name }), el("small", { textContent: `${m.used.length} assets` })])]);
      const t = { ...m, group: g.id, a, text: `${m.id} ${m.name}`.toLowerCase() }; list.push(t); byId.set(m.id, t); grid.append(a);
    }
    sections.push({ id: g.id, sec, list }); root.append(sec);
  }
  return sections.map((s) => ({ id: s.id, name: EN[s.id] ?? s.id, n: s.list.length }));
}
export const mapsWith = (asset) => [...byId.values()].filter((m) => m.used.includes(asset));
export const isGroup = (id) => sections.some((s) => s.id === id);
export function filterMaps(group, q) {
  let all = 0; shown = [];
  for (const s of sections) {
    let any = false;
    for (const m of s.list) { const hit = q.key === "asset" ? m.used.includes(q.value) : q.words.every((w) => m.text.includes(w)); all += hit; const see = hit && (group === "all" || group === s.id); m.a.hidden = !see; any ||= see; if (see) shown.push(m); }
    s.sec.hidden = !any;
  }
  return { all, shown: shown.length };
}

// ---- what a place sounds like: its background, then the loops of what stands on it, quieter the more there are
function heard(m) {
  const list = [], add = (sound, gain) => { if (lib?.sounds[sound]?.loop && list.length < 7 && !list.some((x) => x.sound === sound)) list.push({ sound, gain }); };
  const biome = Object.entries(m.used.reduce((n, u) => { const [a, b] = u.split("/"); if (a === "biomes") n[b] = (n[b] ?? 0) + 1; return n; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0];
  const scene = m.group === "rooms" || m.group === "halls" ? null : m.used.some((u) => u.startsWith("dungeons/")) ? "dungeon" : biome ?? "grassland";
  if (scene) add(lib?.scenes[scene], 1);
  for (const kind of ["weather", "machines", "objects", "buildings", "dungeons", "exploration", "tiles"]) for (const u of m.used) if (u.startsWith(kind + "/")) for (const c of cuesOf(u)) if (c.on === "loop") add(c.sound, 0.6);
  return list;
}

// ---- the viewer
const size = () => { $("#m-img").style.width = at.size[0] * zoom + "px"; $("#m-zoom").textContent = zoom + "×"; };
const fit = () => Math.max(1, Math.min(8, Math.floor(Math.min($("#m-view").clientWidth / at.size[0], $("#m-view").clientHeight / at.size[1]))));
/** Zoom by whole steps, so pixels stay square, about the point (x, y) of the view. */
function zoomBy(d, x, y) {
  const v = $("#m-view"), z = Math.max(1, Math.min(8, zoom + d)), k = z / zoom; if (k === 1) return;
  x ??= v.clientWidth / 2; y ??= v.clientHeight / 2; const sx = (v.scrollLeft + x) * k - x, sy = (v.scrollTop + y) * k - y;
  zoom = z; size(); v.scrollTo(sx, sy);
}
export function openMap(m) {
  const d = $("#map"); at = m; stop();
  if (!d.open) d.showModal();
  dock(d);
  const img = $("#m-img"); img.src = `${MAPS}${m.id}.png`; img.alt = m.name; img.width = m.size[0]; img.height = m.size[1];
  $("#m-name").textContent = m.name; $("#m-id").textContent = `${m.id}, ${m.size[0]} × ${m.size[1]} px`;
  zoom = fit(); size(); $("#m-view").scrollTo(0, 0);
  const list = heard(m), b = $("#m-hear"); b.hidden = !list.length; b.onclick = () => play(m.name, list);
  $("#m-shot").href = `${MAPS}${m.id}.png`; $("#m-shot").download = `${m.id}.png`;
  const by = {}; for (const u of m.used) if (has(u)) (by[u.split("/")[0]] ??= []).push(u);
  $("#m-used").replaceChildren(...Object.entries(by).map(([k, ids]) => el("div", {}, [el("h3", { textContent: k }), ...ids.map((u) => el("a", { href: `#asset/${u}`, textContent: u.slice(k.length + 1) }))])));
  $("#m-used").scrollTop = 0;
}
/** `close()` leaves the viewer, `to(id)` moves to another map. */
export function wireMaps({ close, to }) {
  const d = $("#map"), v = $("#m-view"), step = (k) => { const l = shown.includes(at) ? shown : [...byId.values()]; to(l[(l.indexOf(at) + k + l.length) % l.length].id); };
  $("#m-close").addEventListener("click", close);
  d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  $("#m-prev").addEventListener("click", () => step(-1)); $("#m-next").addEventListener("click", () => step(1));
  $("#m-in").addEventListener("click", () => zoomBy(1)); $("#m-out").addEventListener("click", () => zoomBy(-1));
  d.addEventListener("keydown", (e) => {
    if (e.target.matches("input") || e.ctrlKey || e.metaKey || e.altKey) return;
    const f = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), "+": () => zoomBy(1), "=": () => zoomBy(1), "-": () => zoomBy(-1) }[e.key]; if (f) { e.preventDefault(); f(); }
  });
  let wheel = 0;
  v.addEventListener("wheel", (e) => { e.preventDefault(); const now = performance.now(); if (now - wheel < 90 || !e.deltaY) return; wheel = now; const r = v.getBoundingClientRect(); zoomBy(e.deltaY < 0 ? 1 : -1, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  let drag = null; // touch scrolls by itself
  v.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch" || e.button) return; drag = [e.clientX + v.scrollLeft, e.clientY + v.scrollTop]; v.setPointerCapture(e.pointerId); });
  v.addEventListener("pointermove", (e) => { if (drag) v.scrollTo(drag[0] - e.clientX, drag[1] - e.clientY); });
  for (const k of ["pointerup", "pointercancel"]) v.addEventListener(k, () => (drag = null));
}
