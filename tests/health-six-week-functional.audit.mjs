import assert from "node:assert/strict";
import fs from "node:fs";

const html=fs.readFileSync("Health_learning/Health_is_wealth_6weeks_index.html","utf8");

for(const required of [
  "vnv-333-ticker.js",
  "vnv-ticker-autopopulate.js",
  "vnv-header-autopopulate.js",
  "vnv-class-tools-toolbar.js",
  "vnv-ecosystem-toolbar.js",
  "vnv-support.js"
]) assert.equal((html.match(new RegExp(required.replace(/[.*+?^$()|[\]{}\\]/g,"\\$&"),"g"))||[]).length,1,"expected one "+required);

assert.match(html,/pct\s*>=\s*80/);
assert.ok(!html.includes("Mark week as completed (manual)"),"manual completion bypass remains");
assert.ok(!/state\.weekDone\[i\]\s*=\s*true/.test(html),"lesson checklist can still auto-complete week");
assert.match(html,/write verification failed/);
assert.match(html,/Backup imported and verified/);
assert.match(html,/pre-reset/);
assert.match(html,/font:400 33px/);
assert.match(html,/66px/);
assert.match(html,/font-size:24px/);

const px=[...html.matchAll(/font-size\s*:\s*([0-9.]+)px/gi)].map(m=>Number(m[1]));
assert.equal(px.filter(n=>n<16).length,0,"sub-16px typography remains");
assert.equal([...html.matchAll(/font-size\s*:\s*(0\.\d+)rem/gi)].length,0,"sub-1rem typography remains");

console.log("HEALTH_SIX_WEEK_FUNCTIONAL_HARDENING=PASS");
