#!/usr/bin/env node
// Overview maps: many game-like scenes filled from the library, with a page to browse them.
//
//   node tools/maps.mjs                    every map, records/maps/<id>.png and index.html
//   node tools/maps.mjs home-farm crypt    just these
//   node tools/maps.mjs --index            only the pages: index.json (for the gallery) and index.html
//   node tools/maps.mjs --list | --out DIR | --jobs 4
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, save } from "./lib/fxlib.mjs";
import { encodePNG } from "./lib/png.mjs";
import { ALL } from "./maps/scene.mjs";
import { FARM, ROOMS } from "./maps/farm.mjs";
import { DEPTHS, WILDS } from "./maps/wild.mjs";
import { ARENAS, HALLS } from "./maps/spells.mjs";

const GROUPS = [["Nông trại, thị trấn và biển", FARM], ["Trong nhà", ROOMS], ["Vùng hoang dã", WILDS], ["Hầm ngục và trùm", DEPTHS], ["Chiến trường phép thuật", ARENAS], ["Thư viện kỹ năng", HALLS]], MAPS = Object.assign({}, ...GROUPS.map((g) => g[1]));
const args = process.argv.slice(2), flags = {}, picked = []; for (let i = 0; i < args.length; i++) if (args[i] === "--list" || args[i] === "--child" || args[i] === "--index") flags[args[i].slice(2)] = true; else if (args[i].startsWith("--")) flags[args[i].slice(2)] = args[++i]; else picked.push(args[i]);
const OUT = flags.out ?? join(ROOT, "records", "maps"), list = picked.length ? picked : Object.keys(MAPS), bad = list.filter((id) => !MAPS[id]);
if (bad.length) { console.error(`no map ${bad.join(", ")}`); process.exit(1); } mkdirSync(OUT, { recursive: true });
if (flags.list) for (const [t, g] of GROUPS) console.log(`${t}: ${Object.keys(g).join(" ")}`);
else if (flags.child) for (const id of list) {
  const s = await MAPS[id][1](); if (s.after) { const place = s.place.bind(s); s.place = async () => { await place(); s.after(s); }; }
  const { W, H, rgba } = await s.render(); save(join(OUT, id + ".png"), encodePNG(W, H, rgba)); writeFileSync(join(OUT, id + ".json"), JSON.stringify({ id, size: [W, H], sprites: s.sprites.length, used: [...s.used].sort(), missed: s.missed }));
  console.log(`${id}  ${W}x${H}  ${s.sprites.length} sprites, ${s.used.size} assets${s.missed.length ? "  | " + s.missed.join("; ").slice(0, 400) : ""}`);
} else {
  const queue = flags.index ? [] : [...list], run = async () => { for (let id; (id = queue.shift()); ) await new Promise((done) => execFile(process.execPath, [fileURLToPath(import.meta.url), id, "--child", "--out", OUT], { maxBuffer: 1e8 }, (e, out, err) => { process.stdout.write(out); if (e) { process.exitCode = 1; console.error(`${id} FAILED\n${err.slice(0, 900)}`); } done(); })); };
  await Promise.all(Array.from({ length: +(flags.jobs ?? Math.min(6, availableParallelism())) }, run)); const used = new Set(), info = {}; for (const id of Object.keys(MAPS)) { const f = join(OUT, id + ".json"); if (existsSync(f) && existsSync(join(OUT, id + ".png"))) { info[id] = JSON.parse(readFileSync(f, "utf8")); info[id].used.forEach((u) => used.add(u)); } }
  const world = ALL.filter((id) => !/^(ui|portraits|transitions)\//.test(id)), left = world.filter((id) => !used.has(id)), n = Object.keys(info).length;
  const IDS = ["farm", "rooms", "wilds", "depths", "arenas", "halls"];
  writeFileSync(join(OUT, "index.json"), JSON.stringify({ groups: GROUPS.map(([name, g], i) => ({ id: IDS[i], name, maps: Object.keys(g).filter((id) => info[id]).map((id) => ({ id, name: g[id][0], size: info[id].size, used: info[id].used })) })) }));
  writeFileSync(join(OUT, "index.html"), page(info, `${n} bản đồ · ${used.size}/${world.length} asset có mặt (không tính giao diện, chân dung, chuyển cảnh)`)); console.log(`${n} maps, ${used.size}/${world.length} world assets -> ${join(OUT, "index.html")}`); if (left.length && !picked.length) { const by = {}; for (const id of left) (by[id.split("/")[0]] ??= []).push(id.split("/").slice(1).join("/")); console.log("not on any map:\n" + Object.entries(by).map(([k, v]) => `  ${k} (${v.length}): ${v.slice(0, 40).join(" ")}`).join("\n")); }
}
function page(info, line) {
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>farmfx maps</title>
<style>
  body { margin: 0; background: #14161d; color: #e9e3d2; font: 15px/1.45 system-ui, sans-serif; } header, section { padding: 16px 20px; } h1 { margin: 0; font-size: 22px; } h2 { font-size: 18px; margin: 8px 0 12px; color: #f2c650; } header p { margin: 4px 0 0; color: #9a96a8; }
  .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(420px, 100%), 1fr)); gap: 16px; } figure { margin: 0; background: #1d2029; border-radius: 6px; overflow: hidden; } button { all: unset; display: block; width: 100%; cursor: zoom-in; } button:focus-visible { outline: 2px solid #f2c650; } .g img { width: 100%; aspect-ratio: 8 / 5; object-fit: cover; display: block; } figcaption { padding: 8px 12px; } small { color: #9a96a8; display: block; }
  dialog { border: 0; padding: 0; width: 100vw; height: 100vh; max-width: none; max-height: none; background: #0d0f16; color: #e9e3d2; } dialog div.v { position: absolute; inset: 44px 0 0; overflow: auto; cursor: grab; } dialog img { image-rendering: pixelated; display: block; margin: auto; } .bar { height: 44px; display: flex; align-items: center; gap: 8px; padding: 0 12px; } .bar b { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; } .bar button { width: auto; background: #2a2e3a; padding: 5px 12px; border-radius: 4px; cursor: pointer; }
</style></head><body><header><h1>Bản đồ tổng quan</h1><p>${line}</p><p>Bấm vào một bản đồ để xem lớn. Phím ← → đổi bản đồ, + − phóng to thu nhỏ, kéo chuột để di chuyển.</p></header>
${GROUPS.map(([t, g]) => { const L = Object.keys(g).filter((id) => info[id]); return L.length ? `<section><h2>${t}</h2><div class="g">${L.map((id) => `<figure><button data-id="${id}" data-w="${info[id].size[0]}" data-name="${g[id][0]}"><img src="${id}.png" alt="${g[id][0]}" loading="lazy"></button><figcaption>${g[id][0]}<small>${info[id].sprites} vật thể · ${info[id].used.length} asset · ${info[id].size.join("×")}</small></figcaption></figure>`).join("")}</div></section>` : ""; }).join("\n")}
<dialog><div class="bar"><b></b><button data-a="prev">←</button><button data-a="next">→</button><button data-a="out">−</button><button data-a="in">+</button><button data-a="shut">Đóng</button></div><div class="v"><img alt=""></div></dialog>
<script>
const B = [...document.querySelectorAll("button[data-id]")], D = document.querySelector("dialog"), V = D.querySelector(".v"), I = V.querySelector("img"), N = D.querySelector("b"); let i = 0, z = 2;
const size = () => { I.style.width = B[i].dataset.w * z + "px"; }, show = (k) => { i = (k + B.length) % B.length; I.src = B[i].dataset.id + ".png"; N.textContent = B[i].dataset.name; size(); V.scrollTo(0, 0); if (!D.open) D.showModal(); }, zoom = (d) => { const u = (V.scrollLeft + V.clientWidth / 2) / (z || 1), v = (V.scrollTop + V.clientHeight / 2) / z; z = Math.max(1, Math.min(6, z + d)); size(); V.scrollTo(u * z - V.clientWidth / 2, v * z - V.clientHeight / 2); };
const act = { prev: () => show(i - 1), next: () => show(i + 1), in: () => zoom(1), out: () => zoom(-1), shut: () => D.close() }; B.forEach((b, k) => (b.onclick = () => show(k))); D.querySelectorAll("[data-a]").forEach((b) => (b.onclick = act[b.dataset.a])); addEventListener("keydown", (e) => { if (!D.open) return; const a = { ArrowLeft: "prev", ArrowRight: "next", "+": "in", "=": "in", "-": "out" }[e.key]; if (a) { e.preventDefault(); act[a](); } });
let m = null; V.onpointerdown = (e) => { m = [e.clientX, e.clientY, V.scrollLeft, V.scrollTop]; V.setPointerCapture(e.pointerId); }; V.onpointermove = (e) => { if (m) V.scrollTo(m[2] - e.clientX + m[0], m[3] - e.clientY + m[1]); }; V.onpointerup = V.onpointercancel = () => (m = null); I.ondragstart = () => false;
</script></body></html>
`;
}
