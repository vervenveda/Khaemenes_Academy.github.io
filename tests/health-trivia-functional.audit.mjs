import assert from "node:assert/strict";
import fs from "node:fs";

const html=fs.readFileSync("Health_learning/Trivia_Health_index.html","utf8");

for(const required of [
  "vnv-333-ticker.js",
  "vnv-ticker-autopopulate.js",
  "vnv-header-autopopulate.js",
  "vnv-class-tools-toolbar.js",
  "vnv-ecosystem-toolbar.js",
  "vnv-support.js"
]) assert.equal((html.match(new RegExp(required.replace(/[.*+?^$()|[\]{}\\]/g,"\\$&"),"g"))||[]).length,1,"expected one "+required);

assert.match(html,/state\.i < QUESTIONS\.length-1/);
assert.match(html,/\$\{state\.i\+1\} \/ \$\{QUESTIONS\.length\}/);
assert.ok(!/state\.i < 19/.test(html),"hardcoded 20-question progression remains");
assert.match(html,/pct >= 80/);
assert.match(html,/attempts\.slice\(-25\)/);
assert.match(html,/write verification failed/);
assert.match(html,/Health_is_wealth_6weeks_index\.html/);
assert.match(html,/font:400 33px/);
assert.match(html,/66px/);
assert.match(html,/font-size:24px/);

const px=[...html.matchAll(/font-size\s*:\s*([0-9.]+)px/gi)].map(m=>Number(m[1]));
assert.equal(px.filter(n=>n<16).length,0,"sub-16px typography remains");
assert.equal([...html.matchAll(/font-size\s*:\s*(0\.\d+)rem/gi)].length,0,"sub-1rem typography remains");

console.log("HEALTH_TRIVIA_FUNCTIONAL_HARDENING=PASS");
