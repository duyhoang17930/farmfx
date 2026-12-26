// The sounds view: every sound as a tile with its wave; press one to hear it, or go to the assets that use it.
import { lib, load, play, stop, onPlaying } from "./audio.js";

const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...[].concat(kids)); return e; };
const tiles = [], sections = [];
export const users = new Map(); // sound -> the assets that play it

function wave(cv, buffer) {
  const c = cv.getContext("2d"), d = buffer.getChannelData(0), n = d.length / cv.width, bars = [];
  for (let x = 0; x < cv.width; x += 3) { let m = 0; for (let i = Math.floor(x * n); i < (x + 3) * n; i += 2) m = Math.max(m, Math.abs(d[i] ?? 0)); bars.push(m); }
  const top = Math.max(...bars, 1e-4); // each to its own height: the shape matters here, not the level
  c.fillStyle = "#8bd450";
  bars.forEach((m, i) => { const h = Math.max(2, Math.round((m / top) * cv.height / 2) * 2); c.fillRect(i * 3, (cv.height - h) / 2, 2, h); });
}

/** Build the view. `has(id)`: is this asset in the gallery. */
export function buildSounds(root, has) {
  for (const [id, cues] of Object.entries(lib.assets)) if (!cues.silent && has(id)) for (const s of new Set(cues.map((c) => c.sound))) {
    for (const k of s === "steps/*" ? Object.keys(lib.sounds).filter((x) => x.startsWith("steps/")) : [s]) { if (!users.has(k)) users.set(k, []); users.get(k).push(id); }
  }
  const io = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); const t = e.target.tile; load(lib.sounds[t.id].files[0]).then((b) => wave(t.cv, b)).catch(() => t.box.classList.add("broken")); }
  }, { rootMargin: "150px" });
  const groups = {};
  for (const id of Object.keys(lib.sounds)) (groups[id.split("/")[0]] ??= []).push(id);
  for (const [group, ids] of Object.entries(groups)) {
    const grid = el("div", { className: "grid waves" }), sec = el("section", {}, [el("div", { className: "section-head" }, [el("h2", { textContent: group + "." })]), grid]);
    for (const id of ids) {
      const s = lib.sounds[id], cv = el("canvas", { width: 240, height: 48 }), used = users.get(id) ?? [], name = id.slice(group.length + 1);
      const btn = el("button", { type: "button", className: "wave" }, [cv, el("b", { textContent: name }), el("small", { textContent: [`${s.seconds.toFixed(2)}s`, s.loop ? "loop" : "", s.files.length > 1 ? `${s.files.length} takes` : ""].filter(Boolean).join(" · ") })]);
      const link = used.length ? el("a", { href: used.length === 1 ? `#asset/${used[0]}` : `#all?sound:${id}`, textContent: used.length === 1 ? used[0] : `${used.length} assets` }) : el("span", { textContent: "for scenes" });
      const box = el("div", { className: "sound" }, [btn, link]), t = { id, box, cv };
      btn.addEventListener("click", () => (box.classList.contains("on") && s.loop ? stop() : play(id, [{ sound: id }])));
      box.tile = t; io.observe(box); tiles.push(t); grid.append(box);
    }
    sections.push({ id: group, sec, tiles: tiles.slice(-ids.length) }); root.append(sec);
  }
  onPlaying((label) => { for (const t of tiles) t.box.classList.toggle("on", t.id === label); });
  return sections.map((s) => ({ id: s.id, name: s.id, n: s.tiles.length }));
}
/** Show one group and what matches; returns how many match in all groups. */
export function filterSounds(group, q) {
  let all = 0, shown = 0;
  for (const s of sections) {
    let any = false;
    for (const t of s.tiles) { const hit = q.words.every((w) => t.id.includes(w)); all += hit; const see = hit && (group === "all" || group === s.id); t.box.hidden = !see; any ||= see; shown += see; }
    s.sec.hidden = !any;
  }
  return { all, shown };
}
