// The listening page: pick an asset, press a cue, and see and hear it start on the same frame.
import { effects } from "../src/fx/index.js";
import { createFrame, clearFrame, createFx, composite, backdrop } from "../src/core/index.js";

const $ = (s) => document.querySelector(s), SFX = "../audio/sfx/";
const el = (tag, props = {}, kids = []) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const res = await fetch(SFX + "index.json").catch(() => null);
if (!res?.ok) { $("#sub").textContent = "No sounds here yet. Run node tools/sfx/build.mjs, then npm run gallery."; throw new Error("no sound index"); }
const { sounds, assets } = await res.json();
const ids = Object.keys(assets), cats = [...new Set(ids.map((i) => i.split("/")[0]))];
$("#sub").textContent = `${ids.length} assets, ${Object.keys(sounds).length} sounds. Pick one, then press what happens to it.`;

// ---- sound
let ac, master, playing = [], timers = [];
const buffers = new Map();
const audio = () => { if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = +$("#vol").value; master.connect(ac.destination); } ac.resume(); return ac; };
const load = (f) => { if (!buffers.has(f)) buffers.set(f, fetch(SFX + f).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.arrayBuffer(); }).then((b) => audio().decodeAudioData(b)).catch((e) => { buffers.delete(f); throw e; })); return buffers.get(f); };
const pick = (id) => { const f = sounds[id].files; return f[Math.floor(Math.random() * f.length)]; };
function stop() {
  for (const t of timers) clearTimeout(t); timers = [];
  for (const { src, g } of playing) { g.gain.setTargetAtTime(0, ac.currentTime, 0.02); src.stop(ac.currentTime + 0.12); } playing = [];
}
function start(buffer, loop, when) {
  const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buffer; src.loop = loop; src.connect(g).connect(master); src.start(when);
  const p = { src, g }; playing.push(p); src.onended = () => { playing = playing.filter((x) => x !== p); };
}
function drawWave(buffer) {
  const cv = $("#wave"), c = cv.getContext("2d"), d = buffer.getChannelData(0), n = d.length / cv.width; c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = "#8bd450";
  for (let x = 0; x < cv.width; x++) { let m = 0; for (let i = Math.floor(x * n); i < (x + 1) * n; i++) m = Math.max(m, Math.abs(d[i] ?? 0)); const h = Math.max(1, m * cv.height); c.fillRect(x, (cv.height - h) / 2, 1, h); }
}

// ---- picture
const stage = $("#stage"), ctx = stage.getContext("2d");
let view = null;
/** Options that put an asset in the state a cue is about, as far as it has one. */
function stateFor(meta, on) {
  const has = meta.options ?? {}, o = {};
  if ("state" in has && meta.clips?.includes?.(on)) o.state = on;
  if ("anim" in has && (on === "talk" || on === "walk")) o.anim = on;
  if ("open" in has) o.open = on === "open" ? (typeof has.open === "number" ? 1 : true) : typeof has.open === "number" ? 0 : false;
  if ("active" in has) o.active = !/^(stop|jam|locked)$/.test(on);
  return o;
}
function show(id, on = "") {
  const mod = effects[id]; if (!mod) { view = null; return; }
  const m = mod.meta, [w, h] = m.size, H = Math.max(54, Math.ceil(h * 1.15), Math.ceil((w * 1.15 * 9) / 16)), W = Math.ceil((H * 16) / 9);
  stage.width = W; stage.height = H;
  const x = Math.floor((W - w) / 2) + m.origin[0], y = Math.floor((H - h) / 2) + m.origin[1];
  view = { m, frame: createFrame(W, H), img: ctx.createImageData(W, H), bg: m.bg && m.bg !== "none" ? backdrop(m.bg, W, H, y, x) : null, inst: createFx(mod, { x, y, ...stateFor(m, on) }), t: null, at: 0 };
}
function tick(now) {
  if (view) {
    const v = view, dt = v.t === null ? 0 : Math.min(0.1, (now - v.t) / 1000), step = 1 / v.m.fps; v.t = now; v.at += dt;
    while (v.at >= step) { v.at -= step; if (v.m.loop || v.inst.t < v.m.duration) v.inst.update(step); }
    const f = clearFrame(v.frame); v.inst.draw(f, "back"); v.inst.draw(f, "front"); composite(f, v.img.data, v.bg); ctx.putImageData(v.img, 0, 0);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---- choosing
let current = null, last = null;
const surfaces = Object.keys(sounds).filter((s) => s.startsWith("steps/"));
$("#ground").append(...surfaces.map((s) => el("option", { value: s, textContent: s.slice(6) })));
async function play(on, only) {
  if (!current) return; audio(); stop(); last = [on, only];
  for (const b of $("#cues").children) b.classList.toggle("on", b.dataset.on === on);
  const list = assets[current].filter((c) => c.on === on), id = current, got = await Promise.all(list.map(async (c) => { const s = c.sound === "steps/*" ? $("#ground").value : c.sound; return { c, s, b: await load(pick(s)) }; }));
  if (current !== id) return;
  show(id, on); drawWave(got[0].b);
  const t = ac.currentTime + 0.02;
  for (const { c, s, b } of got) start(b, sounds[s].loop, t + (c.at ?? 0));
  const again = on === "talk" ? [14, 95] : on === "type" ? [12, 60] : on === "surface" || on === "step" ? [4, 380] : null; // these are said many times over
  if (again) for (let i = 1; i < again[0]; i++) timers.push(setTimeout(async () => start(await load(pick(got[0].s)), false, 0), i * again[1]));
}
function choose(id, sound = true) {
  current = id; if (ac) stop(); show(id); history.replaceState(null, "", "#" + id);
  for (const b of $("#list").querySelectorAll("button")) { const on = b.dataset.id === id; b.setAttribute("aria-current", on); if (on) b.scrollIntoView({ block: "nearest" }); }
  $("#name").textContent = id; const cues = assets[id];
  if (cues.silent) return $("#cues").replaceChildren(el("p", { className: "sub", textContent: `Silent: ${cues.silent}.` }));
  $("#cues").replaceChildren(...[...new Set(cues.map((c) => c.on))].map((on) => { const b = el("button", { onclick: () => play(on) }, [on, el("small", { textContent: cues.filter((c) => c.on === on).map((c) => c.sound + (c.at ? ` +${c.at}s` : "")).join(", ") })]); b.dataset.on = on; return b; }));
  if (sound) play(cues[0].on).catch((e) => { $("#cues").append(el("p", { textContent: e.message })); });
}
function fill() {
  const q = $("#q").value.trim().toLowerCase(), cat = $("#cat").value;
  const list = ids.filter((i) => (!cat || i.startsWith(cat + "/")) && (!q || q.split(/\s+/).every((w) => i.includes(w))));
  $("#list").replaceChildren(...list.map((id) => { const b = el("button", { textContent: cat ? id.slice(cat.length + 1) : id, className: assets[id].silent ? "mute" : "", onclick: () => choose(id) }); b.dataset.id = id; b.setAttribute("aria-current", id === current); return el("li", {}, [b]); }));
  if (!list.length) $("#list").append(el("li", { className: "sub", textContent: "Nothing by that name." }));
}
$("#cat").append(el("option", { value: "", textContent: "all assets" }), ...cats.map((c) => el("option", { value: c, textContent: c })));
$("#cat").onchange = $("#q").oninput = fill;
$("#vol").oninput = (e) => { if (master) master.gain.value = +e.target.value; };
$("#ground").onchange = () => { if (last?.[0] === "surface") play("surface"); };
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ac) return stop();
  if (e.target.matches("select, input")) return;
  if (e.key === " " && last && !e.target.matches("button")) { e.preventDefault(); play(...last); }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { const all = [...$("#list").querySelectorAll("button")], i = all.findIndex((b) => b.dataset.id === current), n = all[i + (e.key === "ArrowDown" ? 1 : -1)]; if (n) { e.preventDefault(); n.focus(); choose(n.dataset.id); } }
});
const wanted = location.hash.slice(1); $("#cat").value = wanted && assets[wanted] ? wanted.split("/")[0] : "player"; fill();
choose(wanted && assets[wanted] ? wanted : "player/axe-swing", false);
