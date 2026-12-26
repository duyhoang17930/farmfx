// Render the sound library to audio/sfx/ and write its index.
//   node tools/sfx/build.mjs                  everything (needs ffmpeg with libvorbis on the PATH)
//   node tools/sfx/build.mjs combat ui/click  only ids starting with these; the index keeps the rest
//   --wav DIR   16-bit WAV masters into DIR instead of OGG, index untouched     --jobs N   workers
//   --index     only rewrite which asset plays what, from the sounds already rendered
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { availableParallelism } from "node:os";
import { SR, loudness, truePeak } from "./dsp.mjs";
import { render, master } from "./mix.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../.."), FX = join(ROOT, "src/fx"), OUT = join(ROOT, "audio/sfx");
const round = (v, n = 3) => +v.toFixed(n);

function wav(x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2);
  return b;
}
const CRC = Uint32Array.from({ length: 256 }, (_, i) => { let c = i << 24; for (let k = 0; k < 8; k++) c = c & 0x80000000 ? (c << 1) ^ 0x04c11db7 : c << 1; return c; });
/** Where the last page of an Ogg stream says the sound ends, in samples; with `n`, make it say n. */
function end(b, n) {
  let at = b.lastIndexOf("OggS"); while (at > 0 && b[at + 4] !== 0) at = b.lastIndexOf("OggS", at - 1);
  if (n === undefined) return Number(b.readBigInt64LE(at + 6));
  b.writeBigInt64LE(BigInt(n), at + 6); b.writeUInt32LE(0, at + 22);
  let c = 0; for (let i = at; i < b.length; i++) c = (c << 8) ^ CRC[((c >>> 24) ^ b[i]) & 255];
  b.writeUInt32LE(c >>> 0, at + 22); return n;
}
/** ffmpeg ends a Vorbis file on a block edge, some milliseconds off, which a loop cannot have. So encode a little past
 *  the end (a loop runs on into its own start) and write the true length into the last page, where decoders look.
 *  Short pages, since ffmpeg (and so Chrome) misreads the length of a stream that has only one. */
function ogg(x, loop) {
  for (let pad = 0; pad <= 2048; pad += 128) {
    const y = new Float32Array(x.length + pad); y.set(x); if (loop) for (let i = 0; i < pad; i++) y[x.length + i] = x[i % x.length];
    const r = spawnSync("ffmpeg", ["-v", "error", "-f", "wav", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libvorbis", "-q:a", "2", "-ac", "1", "-flags", "+bitexact", "-fflags", "+bitexact", "-page_duration", "100000", "-f", "ogg", "pipe:1"], { input: wav(y), maxBuffer: 1 << 27 });
    if (r.error || r.status) throw new Error(`ffmpeg: ${r.error?.message ?? r.stderr}`);
    if (end(r.stdout) >= x.length) { end(r.stdout, x.length); return r.stdout; }
  }
  throw new Error("cannot reach its length in Vorbis");
}
function write(path, x, asWav, loop) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, asWav ? wav(x) : ogg(x, loop));
}
/** Render every take of a sound. Takes share one level, so none jumps out. */
function make(s, dir, ext) {
  const files = [], q = { seconds: 0, lufs: -99, peak: 0 };
  for (let v = 0; v < s.takes; v++) {
    const { samples } = render(s.recipe, { ...s, variant: v }), x = master(samples, { lufs: s.lufs, loop: s.loop });
    if (x.some((n) => !Number.isFinite(n))) throw new Error("not a number");
    const file = `${s.id}${s.takes > 1 ? `-${v + 1}` : ""}.${ext}`;
    write(join(dir, file), x, ext === "wav", s.loop); files.push(file);
    q.seconds = Math.max(q.seconds, x.length / SR); q.lufs = Math.max(q.lufs, loudness(x)); q.peak = Math.max(q.peak, truePeak(x));
  }
  return { files, loop: s.loop, seconds: round(q.seconds), lufs: round(q.lufs, 1), peak: round(20 * Math.log10(q.peak || 1e-9), 1), ...(s.contact !== undefined && !s.loop ? { contact: round(s.contact) } : {}) };
}

async function assets() {
  const out = {};
  for (const f of readdirSync(FX, { recursive: true })) {
    const id = f.replaceAll("\\", "/"); if (!id.endsWith(".js") || id.split("/").some((p) => p.startsWith("_"))) continue;
    const { meta } = await import(pathToFileURL(join(FX, id)));
    if (meta) out[id.slice(0, -3)] = { d: meta.duration, loop: !!meta.loop, ev: meta.events ?? {}, opt: Object.keys(meta.options ?? {}) };
  }
  return out;
}

async function main() {
  const { sounds, cuesFor, SCENES } = await import("./catalog.mjs");
  const args = process.argv.slice(2), take = (k) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
  const wavDir = take("--wav"), jobs = +(take("--jobs") ?? availableParallelism()), only = args.includes("--index"), want = args.filter((a) => !a.startsWith("--"));
  const A = await assets(), all = sounds(A), index = join(OUT, "index.json");
  const list = only ? [] : all.filter((s) => !want.length || want.some((w) => s.id.startsWith(w)));
  const old = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")).sounds : {}, made = {}, bad = [];
  let next = 0, done = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, () => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { dir: wavDir ?? OUT, ext: wavDir ? "wav" : "ogg" } });
    const feed = () => { if (next < list.length) w.postMessage(list[next++]); else w.terminate().then(ok); };
    w.on("message", ({ id, info, error }) => { if (error) bad.push(`${id}: ${error}`); else made[id] = info; if (++done % 200 === 0) console.log(`${done}/${list.length}`); feed(); });
    w.on("error", no); feed();
  })));
  for (const b of bad) console.error(b);
  if (bad.length) process.exitCode = 1;
  if (wavDir) return console.log(`${Object.keys(made).length} sounds in ${wavDir}`);

  const S = {}; for (const { id } of all) { const s = made[id] ?? old[id]; if (s) S[id] = s; }
  const keep = new Set(Object.values(S).flatMap((s) => s.files));
  if (existsSync(OUT)) for (const f of readdirSync(OUT, { recursive: true })) { const p = f.replaceAll("\\", "/"); if (p.endsWith(".ogg") && !keep.has(p)) rmSync(join(OUT, p)); }
  const known = { has: (id) => id in S, isLoop: (id) => !!S[id]?.loop }, map = {}, holes = [];
  for (const id of Object.keys(A).sort()) {
    const cues = cuesFor(id, A[id], known); map[id] = cues;
    if (!cues.silent) for (const x of cues) if (x.sound !== "steps/*" && !S[x.sound]) holes.push(`${id} ${x.on} -> ${x.sound}`);
  }
  for (const h of holes) console.error("no sound:", h);
  if (holes.length) process.exitCode = 1;
  const row = (o) => "{\n" + Object.entries(o).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n  }";
  mkdirSync(OUT, { recursive: true });
  writeFileSync(index, `{\n  "sampleRate": ${SR},\n  "channels": 1,\n  "scenes": ${JSON.stringify(SCENES)},\n  "sounds": ${row(S)},\n  "assets": ${row(map)}\n}\n`);
  console.log(`${Object.keys(made).length} rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s; index: ${Object.keys(S).length} sounds, ${keep.size} files, ${Object.keys(map).length} assets`);
}

if (isMainThread) await main();
else parentPort.on("message", (s) => { let m; try { m = { id: s.id, info: make(s, workerData.dir, workerData.ext) }; } catch (e) { m = { id: s.id, error: e.message }; } parentPort.postMessage(m); });
