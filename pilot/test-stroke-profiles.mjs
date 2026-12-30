import assert from "node:assert/strict";
import {castPose,strokes} from "./src/spell-motion.js";
import {LOTE8_MAGIC_IDS} from "./src/lote8-magic-intent.js";
const poses=new Set();
for(const id of LOTE8_MAGIC_IDS){
 const sample=(phase,p)=>{
  const q=[];
  castPose((name,...v)=>q.push(...v),id,phase,p);
  assert(q.length===18&&q.every(Number.isFinite));return q;
 };
 poses.add(JSON.stringify(sample("release",.33)));
 assert(sample("gather",0).every(v=>Math.abs(v)<1e-6));
 assert(sample("response",1).every(v=>Math.abs(v)<1e-6));
 assert.deepEqual(sample("gather",1),sample("release",0));
 assert(strokes[id][4]>0);
}
assert.equal(poses.size,10);console.log("TEN_DISTINCT_STROKES_PASS");
