(()=>{"use strict";
const K_LOG="sovereign_workout_log_v2";
const K_DRAFT="sovereign_workout_draft_v1";
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
let storageAvailable=true;
let restoring=false;
let draftTimer=null;

function status(message,warn=false){
  const el=$("#workoutStorageStatus");
  if(!el)return;
  el.textContent=message;
  el.dataset.state=warn?"warn":"ok";
}
function testStorage(){
  try{
    const key="__workout_storage_test__";
    localStorage.setItem(key,"1");
    if(localStorage.getItem(key)!=="1")throw new Error("readback");
    localStorage.removeItem(key);
    storageAvailable=true;
    status("Local saving is available on this device.");
  }catch{
    storageAvailable=false;
    status("Local saving is unavailable. Export your work before leaving this page.",true);
  }
}
function readLog(){
  if(!storageAvailable)return [];
  try{
    const value=JSON.parse(localStorage.getItem(K_LOG)||"[]");
    return Array.isArray(value)?value:[];
  }catch{return []}
}
function writeLog(log){
  if(!storageAvailable)return false;
  try{
    localStorage.setItem(K_LOG,JSON.stringify(log));
    const verified=JSON.parse(localStorage.getItem(K_LOG)||"null");
    if(!Array.isArray(verified))throw new Error("verify");
    return true;
  }catch{
    storageAvailable=false;
    status("Saving failed. Export your workout data before leaving this page.",true);
    return false;
  }
}
function selectedFocus(){
  return $('input[name="focus"]:checked')?.value||"balanced";
}
function currentDraft(){
  return {
    schema:"khaemenes-workout-draft-v1",
    intensity:Number($("#intensity")?.value||3),
    focus:selectedFocus(),
    note:String($("#dayNote")?.value||"").slice(0,2000),
    detail:$$(".routine-item").map(row=>{
      const inputs=row.querySelectorAll('input[type="number"]');
      return {
        name:row.querySelector(".routine-name")?.textContent?.trim()||"",
        sets:Math.max(1,Math.min(20,Number(inputs[0]?.value)||1)),
        reps:Math.max(1,Math.min(50,Number(inputs[1]?.value)||1))
      };
    }).filter(x=>x.name)
  };
}
function saveDraft(){
  if(restoring||!storageAvailable)return;
  clearTimeout(draftTimer);
  draftTimer=setTimeout(()=>{
    try{localStorage.setItem(K_DRAFT,JSON.stringify(currentDraft()))}catch{}
  },120);
}
function updatePreview(){
  const rows=$$(".routine-item");
  if(!rows.length)return;
  let total=0,count=0;
  rows.forEach(row=>{
    const inputs=row.querySelectorAll('input[type="number"]');
    const sets=Number(inputs[0]?.value)||0,reps=Number(inputs[1]?.value)||0;
    if(sets>0&&reps>0){total+=sets*reps;count++}
  });
  const el=$("#sessionSummary");
  if(el&&count){
    const band=total<70?"Spark":total<160?"Build":total<260?"Surge":"Beast Mode";
    el.innerHTML='Preview: <strong>'+total+'</strong> total reps across <strong>'+count+'</strong> exercise'+(count===1?"":"s")+'. <span class="band-label">'+band+'</span>';
  }
}
function findExerciseButton(name){
  return $$(".exercise-card").find(card=>card.querySelector(".exercise-name")?.textContent?.trim()===name)||null;
}
function restoreDraft(){
  if(!storageAvailable)return;
  let draft=null;
  try{draft=JSON.parse(localStorage.getItem(K_DRAFT)||"null")}catch{}
  if(!draft||!Array.isArray(draft.detail)||!draft.detail.length)return;
  restoring=true;
  try{
    $("#clearBtn")?.click();
    if($("#intensity")){
      $("#intensity").value=String(Math.max(1,Math.min(5,Number(draft.intensity)||3)));
      $("#intensity").dispatchEvent(new Event("input",{bubbles:true}));
    }
    const focus=$('input[name="focus"][value="'+String(draft.focus||"balanced")+'"]');
    focus?.closest(".chip")?.click();
    draft.detail.slice(0,30).forEach(item=>{
      const card=findExerciseButton(String(item.name||""));
      if(!card)return;
      card.click();
      const row=$$(".routine-item").at(-1);
      const inputs=row?.querySelectorAll('input[type="number"]');
      if(inputs?.[0])inputs[0].value=String(Math.max(1,Math.min(20,Number(item.sets)||1)));
      if(inputs?.[1])inputs[1].value=String(Math.max(1,Math.min(50,Number(item.reps)||1)));
    });
    if($("#dayNote"))$("#dayNote").value=String(draft.note||"").slice(0,2000);
    updatePreview();
    status("Your unfinished routine was restored.");
  }finally{restoring=false}
}
function exportData(){
  const payload={schema:"khaemenes-workout-backup-v1",exportedAt:new Date().toISOString(),sessions:readLog(),draft:currentDraft()};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="khaemenes-workout-backup.json";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
  status("Workout backup exported.");
}
function validateSessions(value){
  if(!Array.isArray(value))throw new Error("Backup session list is invalid.");
  return value.slice(-500).map(entry=>{
    if(!entry||typeof entry!=="object"||!Array.isArray(entry.detail))throw new Error("Backup contains an invalid session.");
    const intensity=Number(entry.intensity),total=Number(entry.total);
    if(!Number.isFinite(intensity)||intensity<1||intensity>5||!Number.isFinite(total)||total<0)throw new Error("Backup contains invalid workout values.");
    return {
      ...entry,
      ts:new Date(entry.ts||Date.now()).toISOString(),
      total,
      intensity,
      note:String(entry.note||"").slice(0,2000),
      detail:entry.detail.slice(0,30).map(item=>({
        name:String(item.name||"Exercise").slice(0,80),
        sets:Math.max(1,Math.min(20,Number(item.sets)||1)),
        reps:Math.max(1,Math.min(50,Number(item.reps)||1)),
        volume:Math.max(0,Number(item.volume)||0)
      }))
    };
  });
}
async function importData(file){
  if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    if(parsed?.schema!=="khaemenes-workout-backup-v1")throw new Error("This is not a Workout Builder backup.");
    const sessions=validateSessions(parsed.sessions||[]);
    if(!writeLog(sessions))throw new Error("Imported sessions could not be saved.");
    if(parsed.draft&&typeof parsed.draft==="object")localStorage.setItem(K_DRAFT,JSON.stringify(parsed.draft));
    status("Backup imported. Reloading saved sessions.");
    location.reload();
  }catch(error){status(error.message||"Workout backup could not be imported.",true)}
}
function loadSession(index){
  const entry=readLog()[index];
  if(!entry||!Array.isArray(entry.detail))return;
  const draft={schema:"khaemenes-workout-draft-v1",intensity:entry.intensity,focus:entry.focus,note:entry.note||"",detail:entry.detail};
  try{localStorage.setItem(K_DRAFT,JSON.stringify(draft));location.reload()}catch{status("The saved session could not be loaded.",true)}
}
function deleteSession(index){
  const log=readLog();
  if(index<0||index>=log.length)return;
  log.splice(index,1);
  if(writeLog(log)){status("Saved session deleted.");location.reload()}
}
function enhanceLog(){
  const log=readLog();
  const items=$$("#sessionLog .log-item");
  const indices=log.map((_,i)=>i).slice(-5).reverse();
  items.forEach((item,pos)=>{
    if(item.querySelector(".workout-log-tools"))return;
    const index=indices[pos];
    if(index===undefined)return;
    const tools=document.createElement("div");tools.className="workout-log-tools";
    const load=document.createElement("button");load.type="button";load.className="ghost";load.textContent="Load";load.addEventListener("click",()=>loadSession(index));
    const del=document.createElement("button");del.type="button";del.className="ghost";del.textContent="Delete";del.addEventListener("click",()=>deleteSession(index));
    tools.append(load,del);item.appendChild(tools);
  });
}
function enhanceExerciseAccessibility(){
  $$(".exercise-card").forEach(card=>{
    if(card.hasAttribute("tabindex"))return;
    card.setAttribute("role","button");card.setAttribute("tabindex","0");
    card.setAttribute("aria-label","Add "+(card.querySelector(".exercise-name")?.textContent||"exercise")+" to routine");
    card.addEventListener("keydown",event=>{
      if(event.key==="Enter"||event.key===" "){event.preventDefault();card.click()}
    });
  });
}
function updateChartLabel(){
  const canvas=$("#chart"),log=readLog();if(!canvas)return;
  if(!log.length){canvas.setAttribute("aria-label","Workout progress chart. No saved sessions yet.");return}
  const last=log.at(-1),best=Math.max(...log.map(x=>Number(x.total)||0));
  canvas.setAttribute("aria-label","Workout progress chart with "+log.length+" saved sessions. Latest total "+(Number(last.total)||0)+" reps. Best total "+best+" reps.");
}
function mountTools(){
  const actions=$(".routine-actions");if(!actions||$("#workoutDataTools"))return;
  const wrap=document.createElement("div");wrap.id="workoutDataTools";wrap.className="workout-data-tools";
  const exp=document.createElement("button");exp.type="button";exp.className="ghost";exp.textContent="Export";exp.addEventListener("click",exportData);
  const imp=document.createElement("button");imp.type="button";imp.className="ghost";imp.textContent="Import";
  const file=document.createElement("input");file.type="file";file.accept="application/json,.json";file.hidden=true;imp.addEventListener("click",()=>file.click());file.addEventListener("change",()=>{importData(file.files?.[0]);file.value=""});
  const clear=document.createElement("button");clear.type="button";clear.className="ghost";clear.textContent="Clear History";clear.addEventListener("click",()=>{
    if(!readLog().length){status("There is no saved history to clear.");return}
    if(confirm("Clear all saved workout history from this device?")&&writeLog([])){status("Workout history cleared.");location.reload()}
  });
  const stat=document.createElement("div");stat.id="workoutStorageStatus";stat.className="workout-storage-status";stat.setAttribute("role","status");stat.setAttribute("aria-live","polite");
  wrap.append(exp,imp,file,clear);actions.after(wrap,stat);
}
function wireLiveUpdates(){
  document.addEventListener("input",event=>{
    if(event.target.matches('#routine input[type="number"],#intensity,#dayNote')){updatePreview();saveDraft()}
  });
  document.addEventListener("change",event=>{
    if(event.target.matches('input[name="focus"]'))saveDraft()
  });
  const routine=$("#routine");
  if(routine)new MutationObserver(()=>{enhanceExerciseAccessibility();updatePreview();saveDraft()}).observe(routine,{childList:true,subtree:true});
  const log=$("#sessionLog");
  if(log)new MutationObserver(()=>{enhanceLog();updateChartLabel()}).observe(log,{childList:true,subtree:true});
  window.addEventListener("pagehide",saveDraft);
}
function init(){
  mountTools();testStorage();enhanceExerciseAccessibility();enhanceLog();updateChartLabel();wireLiveUpdates();
  restoreDraft();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();