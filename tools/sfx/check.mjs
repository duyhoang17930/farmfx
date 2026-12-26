// Listen with instruments: decode every file in audio/sfx/ the way a game would and measure it.
//   node tools/sfx/check.mjs [prefix...] [--all]     --all prints every sound, not only the ones at fault
// Faults: a peak over -1 dBTP, a loudness over 1.5 LU above plan, near silence, a late start, a click at the end, a
// loop that jumps or does not decode to its length. Notes, to look at but often meant (a cast that lands later, a
// contact that only begins something): a blow with no sharp rise, or little sound, at the picture's contact.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { availableParallelism } from "node:os";
import { SR, loudness, truePeak } from "./dsp.mjs";
import { LEVEL } from "./catalog.mjs";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../../audio/sfx"), { sounds } = JSON.parse(readFileSync(join(DIR, "index.json"), "utf8"));
const args = process.argv.slice(2), all = args.includes("--all"), want = args.filter((a) => a !== "--all");
/** These follow a picture, and may well wait for it. */
const TIMED = /^(fx|player|farming|transitions|weather|exploration|dungeon|combat|enemies|bosses|trees|creatures)\//;
const db = (v) => 20 * Math.log10(v || 1e-9);
const decode = (f) => new Promise((ok, no) => {
  const p = spawn("ffmpeg", ["-v", "error", "-i", join(DIR, f), "-f", "f32le", "-"]), out = []; let err = "";
  p.stdout.on("data", (d) => out.push(d)); p.stderr.on("data", (d) => { err += d; }); p.on("error", no);
  p.on("close", () => { const b = Buffer.concat(out); err ? no(new Error(err)) : ok(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)))); });
});
/** Level every 5 ms. */
const env = (x, ms = 5) => { const h = Math.round(SR * ms / 1000), o = []; for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let k = 0; k < h; k++) s += x[i + k] ** 2; o.push(Math.sqrt(s / h)); } return o; };

export function examine(id, s, x) {
  const faults = [], notes = [], tp = db(truePeak(x)), l = loudness(x), e = env(x), top = Math.max(...e);
  if (tp > -1) faults.push(`peak ${tp.toFixed(1)} dBTP`);
  if (l > (s.lufs ?? 0) + 1.5) faults.push(`loud: ${l.toFixed(1)} LUFS`);
  if (tp < -30) faults.push(`too quiet: peak ${tp.toFixed(1)}`);
  if (Math.abs(x.length / SR - s.seconds) > (s.files.length > 1 && !s.loop ? 9 : s.loop ? 0.0006 : 0.025)) faults.push(`length ${(x.length / SR).toFixed(3)} not ${s.seconds}`);
  let step = 0; for (let i = 1; i < x.length; i++) step = Math.max(step, Math.abs(x[i] - x[i - 1]));
  if (s.loop) { // the step over the seam against the steps around it, and the level each side of it
    const n = Math.min(1000, x.length >> 1), near = []; for (let i = 1; i < n; i++) near.push(Math.abs(x[i] - x[i - 1]), Math.abs(x[x.length - i] - x[x.length - i - 1]));
    const j = Math.abs(x[0] - x[x.length - 1]), m = Math.max(...near); if (j > m * 2 + 0.002) faults.push(`seam jumps ${j.toFixed(3)}, ${m.toFixed(3)} around it`);
  } else {
    const first = e.findIndex((v) => v > top * 0.03) * 5; if (!TIMED.test(id) && first > 120) faults.push(`starts after ${first} ms`);
    if (Math.abs(x[x.length - 1]) > 0.01) faults.push(`ends on ${x[x.length - 1].toFixed(3)}`);
  }
  let hit = null;
  if (s.contact !== undefined && !s.loop) { // the sharp rise nearest the contact, among those near the sharpest
    const k = Math.round(s.contact * 200), rise = (i) => e[i] - (e[i - 1] + e[i - 2]) / 2, span = []; for (let i = Math.max(2, k - 40); i < Math.min(e.length, k + 50); i++) span.push(i);
    const best = Math.max(...span.map(rise)), at = span.filter((i) => rise(i) > best * 0.45).sort((a, b) => Math.abs(a - k) - Math.abs(b - k))[0];
    hit = (at - k) * 5; if (Math.abs(hit) > 40) notes.push(`sharpest rise  ${hit} ms from contact`);
    // and the blow has to be heard over what leads up to it
    const near = Math.max(...e.slice(Math.max(0, k - 4), k + 20)); if (near < top * 0.35) notes.push(`contact at ${Math.round(100 * near / top)}% of the loudest`);
  }
  return { faults, notes, tp, l, hit };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = Object.entries(sounds).filter(([id]) => !want.length || want.some((w) => id.startsWith(w))).flatMap(([id, s]) => s.files.map((f) => [id, s, f])), groups = {}; let next = 0, bad = 0, odd = 0;
  await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    while (next < list.length) {
      const [id, s, f] = list[next++], r = examine(id, s, await decode(f)), g = groups[id.split("/")[0]] ??= { n: 0, l: [], tp: -99, hits: [] };
      g.n++; g.l.push(r.l); g.tp = Math.max(g.tp, r.tp); if (r.hit !== null) g.hits.push(Math.abs(r.hit));
      if (r.faults.length) bad++; if (r.notes.length) odd++;
      if (r.faults.length || r.notes.length || all) console.log(`${r.faults.length ? "FAULT" : r.notes.length ? "note " : "ok   "} ${f}: ${[...r.faults, ...r.notes].join("; ")}${all ? `  ${r.l.toFixed(1)} LUFS, ${r.tp.toFixed(1)} dBTP${r.hit === null ? "" : `, hit ${r.hit} ms`}` : ""}`);
    }
  }));
  const mid = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  console.log("\ngroup          files  plan  median  loudest  peak   |hit - contact|");
  for (const [g, v] of Object.entries(groups)) console.log(`${g.padEnd(14)} ${String(v.n).padStart(5)} ${String(LEVEL[g]).padStart(5)} ${mid(v.l).toFixed(1).padStart(7)} ${Math.max(...v.l).toFixed(1).padStart(8)} ${v.tp.toFixed(1).padStart(5)}   ${v.hits.length ? `${mid(v.hits)} ms median, ${Math.max(...v.hits)} most` : ""}`);
  console.log(`${list.length} files, ${bad} with faults, ${odd} with notes`); if (bad) process.exitCode = 1;
}
