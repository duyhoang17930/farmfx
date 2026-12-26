// Where the sounds and maps live, and the one player every view shares.
const BUILT = typeof FARMFX_BUILT !== "undefined"; // set by tools/build-gallery.mjs, which copies both next to the page
export const SFX = BUILT ? "sfx/" : "../audio/sfx/", MAPS = BUILT ? "maps/" : "../records/maps/", built = BUILT;
export const getJSON = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);

const $ = (s) => document.querySelector(s);
/** The sound index once loaded: { sounds, assets, scenes }, or null. */
export let lib = null;
export const loadSounds = async () => (lib = await getJSON(SFX + "index.json"));
export const cuesOf = (id) => { const c = lib?.assets[id]; return !c || c.silent ? [] : c; };

let ac = null, master, playing = [], timers = [], turn = 0, volume = 0.8;
try { volume = +(localStorage.getItem("farmfx-volume") ?? 0.8); } catch { /* storage is off */ }
const context = () => {
  if (!ac) { ac = new AudioContext(); master = ac.createGain(); master.gain.value = volume; master.connect(ac.destination); }
  ac.resume();
  return ac;
};
const buffers = new Map(); // decoded sound is big: keep the last few dozen
const decoder = new OfflineAudioContext(1, 1, 44100);
export function load(file) {
  let b = buffers.get(file);
  if (b) buffers.delete(file);
  else b = fetch(SFX + file).then((r) => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r.arrayBuffer(); }).then((x) => decoder.decodeAudioData(x));
  buffers.set(file, b);
  b.catch(() => buffers.delete(file));
  if (buffers.size > 60) buffers.delete(buffers.keys().next().value);
  return b;
}
const pick = (id) => { const f = lib.sounds[id].files; return f[Math.floor(Math.random() * f.length)]; };

function halt() {
  for (const t of timers) clearTimeout(t);
  timers = [];
  for (const { src, g } of playing) { g.gain.setTargetAtTime(0, ac.currentTime, 0.03); src.stop(ac.currentTime + 0.2); }
  playing = [];
}
export function stop() { turn++; halt(); show(null); }
function start(buffer, { loop = false, at = 0, gain = 1, rate = 1 }) {
  const src = ac.createBufferSource(), g = ac.createGain(), p = { src, g };
  src.buffer = buffer; src.loop = loop; src.playbackRate.value = rate; g.gain.value = gain;
  src.connect(g).connect(master); src.start(at); playing.push(p);
  src.onended = () => { playing = playing.filter((x) => x !== p); if (!playing.length && !timers.length) show(null); };
}
/** Play sounds together: list of { sound, at, gain }. `begin(delay => ...)` runs when they are loaded, just before the
 *  first is heard, and may return seconds to wait (a wind-up). `again`: [times, ms] repeats the first, as speech does. */
export async function play(label, list, { begin, rate = 1, again } = {}) {
  context();
  const mine = ++turn;
  halt();
  show("loading " + label);
  try {
    const got = await Promise.all(list.map(async (x) => ({ ...x, buffer: await load(pick(x.sound)) })));
    if (mine !== turn) return false;
    const wait = begin?.() ?? 0, now = ac.currentTime + 0.02;
    show(label);
    for (const x of got) { const loop = lib.sounds[x.sound].loop; start(x.buffer, { loop, at: now + wait + (x.at ?? 0) / rate, gain: x.gain, rate: loop ? 1 : rate }); }
    for (let i = 1; again && i < again[0]; i++) { const t = setTimeout(async () => { const b = await load(pick(list[0].sound)); timers = timers.filter((x) => x !== t); if (mine === turn) start(b, {}); }, i * again[1]); timers.push(t); }
    return true;
  } catch (e) {
    if (mine === turn) show(`could not play ${label}: ${e.message}`);
    return false;
  }
}

// ---- the strip at the bottom: what is sounding, how loud, and stop
const strip = () => $("#strip");
const listeners = new Set();
/** Called with the label of what plays, or null. */
export const onPlaying = (fn) => listeners.add(fn);
function show(label) {
  strip().hidden = !label;
  $("#s-name").textContent = label ?? "";
  for (const fn of listeners) fn(label);
}
/** A modal dialog makes the rest of the page inert, so the strip has to sit inside the one that is open. */
export const dock = (parent) => parent.append(strip());
export function wireAudio() {
  $("#s-stop").addEventListener("click", stop);
  $("#s-vol").value = volume;
  $("#s-vol").addEventListener("input", (e) => {
    volume = +e.target.value;
    if (master) master.gain.value = volume;
    try { localStorage.setItem("farmfx-volume", volume); } catch { /* storage is off */ }
  });
}
