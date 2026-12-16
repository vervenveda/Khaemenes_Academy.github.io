import assert from "node:assert/strict";
import fs from "node:fs";

const html=fs.readFileSync("Health_learning/workout_builder_index.html","utf8");
const hardening=fs.readFileSync("Health_learning/workout-builder-hardening.js","utf8");

for(const required of [
  "vnv-333-ticker.js",
  "vnv-ticker-autopopulate.js",
  "vnv-header-autopopulate.js",
  "vnv-class-tools-toolbar.js",
  "vnv-ecosystem-toolbar.js",
  "workout-builder-hardening.js"
]) assert.ok(html.includes(required),"missing "+required);

assert.match(html,/font-size:33px/);
assert.match(html,/66px/);
assert.match(html,/font-size:24px/);
assert.match(html,/Cinzel/);
assert.match(html,/Nunito/);

const px=[...html.matchAll(/font-size\s*:\s*([0-9.]+)px/gi)].map(m=>Number(m[1]));
assert.equal(px.filter(n=>n<16).length,0,"sub-16px typography remains");
assert.equal([...html.matchAll(/font-size\s*:\s*(0\.\d+)rem/gi)].length,0,"sub-1rem typography remains");

for(const feature of [
  "khaemenes-workout-backup-v1",
  "sovereign_workout_draft_v1",
  "Export",
  "Import",
  "Clear History",
  "Load",
  "Delete",
  "readback",
  "aria-label"
]) assert.ok(hardening.includes(feature),"missing functional feature "+feature);

console.log("WORKOUT_BUILDER_FUNCTIONAL_BLUEPRINT=PASS");
