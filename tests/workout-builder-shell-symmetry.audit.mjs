import assert from "node:assert/strict";
import fs from "node:fs";

const html=fs.readFileSync("Health_learning/workout_builder_index.html","utf8");

assert.ok(!html.includes("../assets/vnv-language.js"),"legacy local language loader remains");
assert.equal((html.match(/https:\/\/vervenveda\.com\/assets\/vnv-language\.js/g)||[]).length,1);
assert.equal((html.match(/vnv-333-ticker\.js/g)||[]).length,1);
assert.equal((html.match(/vnv-ticker-autopopulate\.js/g)||[]).length,1);
assert.equal((html.match(/vnv-header-autopopulate\.js/g)||[]).length,1);

const p333=html.indexOf("vnv-333-ticker.js");
const pAuto=html.indexOf("vnv-ticker-autopopulate.js");
const pHeader=html.indexOf("vnv-header-autopopulate.js");
const pLang=html.indexOf("https://vervenveda.com/assets/vnv-language.js");
assert.ok(p333<pAuto && pAuto<pHeader && pHeader<pLang,"canonical shell order regressed");

assert.match(html,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(html,/routine-actions\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(html,/workout-data-tools\{display:grid!important;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
assert.match(html,/grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.6fr\) minmax\(0,1fr\)/);

console.log("WORKOUT_BUILDER_SHELL_SYMMETRY=PASS");
