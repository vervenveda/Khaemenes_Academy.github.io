import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../assets/khaemenes-learning-continuation.js',import.meta.url),'utf8');
class Storage{constructor(){this.m=new Map()}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,v)}removeItem(k){this.m.delete(k)}key(i){return [...this.m.keys()][i]}get length(){return this.m.size}}
test('Publisher preserves missing data, explicit zero and rejects malformed evidence',()=>{
 const window={localStorage:new Storage(),dispatchEvent(){}};new Function('window','Storage','CustomEvent',source)(window,Storage,class{});
 const p=window.KhaemenesLearningContinuation,pub=x=>p.publish({learnerId:'A',courseId:'test',...x});
 let r=pub({progress:{completed:null,total:10,percent:null},mastery:{best:null,threshold:null}});
 assert.equal(r.progress.completed,null);assert.equal(r.progress.percent,null);assert.equal(r.mastery.best,null);assert.equal(r.mastery.threshold,null);
 r=pub({progress:{completed:0,total:10},mastery:{best:0},assessments:[{id:'q',kind:'quiz',earned:0,possible:10}]});
 assert.equal(r.numericProvenance,'explicit-finite-v1');assert.equal(r.progress.percent,0);assert.equal(r.mastery.best,0);assert.equal(r.assessments[0].earned,0);
 r=pub({progress:{completed:'0',total:10,percent:false},mastery:{best:false,threshold:'80'},assessments:[{id:'q',kind:'quiz',earned:-1,possible:10}]});
 assert.equal(r.progress.completed,null);assert.equal(r.progress.percent,null);assert.equal(r.mastery.best,null);assert.equal(r.mastery.threshold,null);assert.equal(r.assessments.length,0);
 const key=p.storageKey,store=JSON.parse(window.localStorage.getItem(key));store.learners.A.courses.test.updatedAt='2099-01-01';window.localStorage.setItem(key,JSON.stringify(store));const before=window.localStorage.getItem(key);
 assert.equal(p.readLearner('A')[0].freshness,'unknown');assert.equal(p.readLearner('A')[0].stale,true);assert.equal(window.localStorage.getItem(key),before);
});
