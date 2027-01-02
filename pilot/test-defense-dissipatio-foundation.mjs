import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene} from "@babylonjs/core";
import {DEFENSE_DISSIPATIO_LESSON,DEFENSE_DISSIPATIO_GESTURE,createDissipatioSelection,verifiedDissipatioSelection,createDissipatioDisplay} from "./src/defense-dissipatio-foundation.js";
const canon=JSON.parse(readFileSync("./data/year1/lessons.json","utf8")).lessons.find(l=>l.id===DEFENSE_DISSIPATIO_LESSON.id);
assert.equal(DEFENSE_DISSIPATIO_LESSON.teacher,canon.teacher);assert.equal(DEFENSE_DISSIPATIO_LESSON.title,canon.activity.topic);assert.deepEqual(DEFENSE_DISSIPATIO_LESSON.prerequisites,canon.prerequisites);assert.deepEqual(DEFENSE_DISSIPATIO_LESSON.stages.map(s=>s.phase),canon.activity.steps);assert.equal(DEFENSE_DISSIPATIO_GESTURE.length,6);
const c=createDissipatioSelection();let s=c.snapshot();assert(!c.select(s.definition.nodes.find(n=>n.glyph!==s.definition.reference).id).ok);assert.deepEqual(c.snapshot().cleared,[]);
assert(!verifiedDissipatioSelection({exercise:"defense-dissipatio"}));let result;
for(let round=0;round<2;round++){s=c.snapshot();for(const n of s.definition.nodes.filter(n=>n.glyph===s.definition.reference)){result=c.select(n.id);assert(result.ok);}if(round===0)assert(!result.receipt);}
assert(verifiedDissipatioSelection(result.receipt));assert(!c.select("n0").ok);
const engine=new NullEngine(),scene=new Scene(engine),display=createDissipatioDisplay(scene);
assert(!display.begin({},0));assert.equal(display.status().remaining,3);assert(display.begin(result.receipt,0));display.update(550);assert(display.status().remaining>0&&display.status().remaining<3);display.update(1100);assert.deepEqual(display.status(),{finished:true,remaining:0,protectedMarkers:2});display.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.lights.length,0);scene.dispose();engine.dispose();
console.log("DEFENSE_DISSIPATIO_DORMANT_CANONICAL_LESSON_10_SELECTION_PROTECTED_MARKERS_VISUAL_CLEANUP_PASS");
