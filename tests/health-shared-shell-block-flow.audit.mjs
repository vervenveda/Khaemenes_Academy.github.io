import assert from "node:assert/strict";
import fs from "node:fs";

const pages=[
  "Health_learning/workout_builder_index.html",
  "Health_learning/wellness_workshop_index.html",
  "Health_learning/Health_is_wealth_6weeks_index.html",
  "Health_learning/Trivia_Health_index.html"
];

for(const path of pages){
  const html=fs.readFileSync(path,"utf8");
  assert.match(html,/id="health-shell-block-flow-fix"/);
  assert.match(html,/body\{display:block!important/);
  assert.match(html,/margin-left:auto!important/);
  assert.match(html,/margin-right:auto!important/);

  for(const shell of [
    "vnv-333-ticker.js",
    "vnv-ticker-autopopulate.js",
    "vnv-header-autopopulate.js",
    "vnv-class-tools-toolbar.js",
    "vnv-ecosystem-toolbar.js"
  ]) assert.ok(html.includes(shell),path+" missing "+shell);
}

console.log("HEALTH_SHARED_SHELL_BLOCK_FLOW=PASS");
