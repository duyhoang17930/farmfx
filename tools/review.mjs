#!/usr/bin/env node
// One page to review the whole library: a labelled still sheet per category (tools/triage-sheet.mjs), the README
// composites (tools/pack-previews.mjs) and the showcase (tools/showcase.mjs), with an index.html that lays them out
// one under the other. Screen-sized assets (UI overlays, transitions) are left off the sheets.
//
//   node tools/review.mjs                      records/review/index.html
//   node tools/review.mjs bosses buildings     just these categories
//   node tools/review.mjs --out DIR --scale 3

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./lib/fxlib.mjs";
import { categories } from "../src/fx/categories.js";

const args = process.argv.slice(2), flags = {}, picked = [];
for (let i = 0; i < args.length; i++) args[i].startsWith("--") ? (flags[args[i].slice(2)] = args[++i]) : picked.push(args[i]);
const OUT = flags.out ?? join(ROOT, "records", "review"), SCALE = flags.scale ?? "2";
const list = picked.length ? categories.filter((c) => picked.includes(c.id)) : categories;
mkdirSync(OUT, { recursive: true });

const run = (tool, ...a) => execFileSync(process.execPath, [join(ROOT, "tools", tool), ...a], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] }).toString();
const sections = [];
for (const c of list) {
  process.stdout.write(run("triage-sheet.mjs", c.id, "--out", join(OUT, "sheets"), "--scale", SCALE, "--cols", "10"));
  if (existsSync(join(OUT, "sheets", c.id + ".png"))) sections.push({ title: c.name, blurb: c.blurb, img: `sheets/${c.id}.png` });
}
if (!picked.length) {
  process.stdout.write(run("pack-previews.mjs", "--out", join(OUT, "scenes"), "--scale", SCALE));
  process.stdout.write(run("showcase.mjs", "--out", join(OUT, "scenes"), "--scale", SCALE));
  for (const [title, f] of [["tree pack", "tree-pack.png"], ["island exploration", "island-exploration.png"],
    ["cast", `cast@${SCALE}x.png`], ["boss fight mock-up", `mockup-dungeon@${SCALE}x.png`], ["farm mock-up", `mockup-farm@${SCALE}x.png`]])
    sections.push({ title, blurb: "", img: `scenes/${f}` });
}

const esc = (s) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>farmfx review</title>
<style>
  body { margin: 0; background: #14161d; color: #e9e3d2; font: 14px/1.4 system-ui, sans-serif; }
  nav { position: sticky; top: 0; background: #1d2029ee; padding: 8px 16px; display: flex; flex-wrap: wrap; gap: 4px 12px; z-index: 1; }
  nav a { color: #f2c650; text-decoration: none; }
  section { padding: 16px; border-bottom: 1px solid #2a2e3a; }
  h2 { margin: 0 0 2px; font-size: 18px; text-transform: capitalize; }
  p { margin: 0 0 10px; color: #9a96a8; }
  img { image-rendering: pixelated; max-width: 100%; display: block; }
</style></head><body>
<nav>${sections.map((s, i) => `<a href="#s${i}">${esc(s.title)}</a>`).join("")}</nav>
${sections.map((s, i) => `<section id="s${i}"><h2>${esc(s.title)}</h2>${s.blurb ? `<p>${esc(s.blurb)}</p>` : ""}<img src="${s.img}" alt="${esc(s.title)}" loading="lazy"></section>`).join("\n")}
</body></html>
`;
writeFileSync(join(OUT, "index.html"), html);
console.log(`review -> ${join(OUT, "index.html")}  (${sections.length} sections)`);
