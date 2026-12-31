import {LESSONS,applyLessonAction} from "./src/lesson-engine.js";
import {validatePortableJourney} from "./src/journey.js";
import assert from "node:assert/strict";
import {academicPlan,academicBlocked,academicLocation} from "./src/academic-sectors.js";
import {academicStateFor} from "./src/academic-access.js";
import {astronomyStory,astronomyAccess,completeAstronomyFixture} from "./test-astronomy-fixture.mjs";
import {navigationActors,navigationAction,navigationChart,navigationNote,NAVIGATION_SECTOR,NAVIGATION_ROOM} from "./src/elective-navigation.js";
import {emptyNarrativeProgress,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView,narrativeFacts} from "./src/narrative-engine.js";
const plan=academicPlan(NAVIGATION_SECTOR,academicStateFor(astronomyAccess,astronomyStory)),actors=navigationActors(plan),blocked=(x,z)=>academicBlocked(NAVIGATION_SECTOR,x,z,plan);
assert.equal(actors.length,2);
const firstChart=navigationChart(plan,actors[0].id),secondChart=navigationChart(plan,actors[1].id);
assert(firstChart&&secondChart&&firstChart.stairs===null&&secondChart.stairs?.z>firstChart.room.maxZ);
assert(firstChart.room.maxX<0&&firstChart.corridor.maxX>0&&firstChart.door.x===firstChart.room.maxX);
assert.deepEqual(firstChart.player,{x:actors[0].x,z:actors[0].z});assert(navigationChart(plan,"unknown")===null);

for(const a of actors){assert.equal(academicLocation(NAVIGATION_SECTOR,a.x,a.z,plan).id,NAVIGATION_ROOM);assert(!blocked(a.x,a.z));assert(plan.actors.every(b=>Math.hypot(a.x-b.x,a.z-b.z)>a.radius+.3),a.id);}
const id="y1_astronomia_01",lesson=LESSONS.find(l=>l.id===id);
let lessonProgress={version:1,records:{}};
for(const [i,stage] of lesson.stages.entries()){
 if(i===7)lessonProgress=completeAstronomyFixture(lessonProgress,id);
 for(const choice of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(lessonProgress,id,{type:stage.type==="dialogue"?"continue":"select",id:choice});assert(r.ok,r.message);lessonProgress=r.progress;}
}
const story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress};delete story.prepared;
const wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]},facts=narrativeFacts(story,wallet);
assert(facts.registered&&facts.completedLessonIds.includes(id));
const at=(i,choice,extra={})=>({plan,actor:actors[i],position:actors[i],room:NAVIGATION_ROOM,choice,isBlocked:blocked,...extra});
assert(!navigationAction(undefined,{...facts,completedLessonIds:[]},at(0,"east")).changed);
assert(!navigationAction(undefined,facts,at(1,"stairs")).changed);
assert(!navigationAction(undefined,facts,at(0,"west")).changed);
assert(!navigationAction(undefined,facts,at(0,"east",{position:actors[1]})).changed);
assert(!navigationAction(undefined,facts,at(0,"east",{isBlocked:()=>true})).changed);
let r=navigationAction(undefined,facts,at(0,"east"));assert(r.changed);assert.equal(r.record.steps,1);assert(!navigationNote(r.record));
const p={...emptyNarrativeProgress(),navigationWorkshop:r.record};assert(narrativeProgressCoherent(p,facts));assert.deepEqual(normalizeNarrativeProgress(JSON.parse(JSON.stringify(p)),facts),p);
r=navigationAction(r.record,facts,at(1,"stairs"));assert(r.completed);assert(navigationNote(r.record));
const done={...p,navigationWorkshop:r.record};assert(narrativeProgressCoherent(done,facts));assert.equal(narrativeView(done,facts).fieldNotes.filter(n=>n.title.includes("Oficina de Navegação")).length,1);
assert(!navigationAction(r.record,facts,at(1,"stairs")).changed);
assert(!narrativeProgressCoherent(done,{...facts,completedLessonIds:[]}));
assert.equal(normalizeNarrativeProgress(done,{...facts,completedLessonIds:[]}).navigationWorkshop,undefined);
const portable={format:"Aurora.1",records:[{version:1,room:NAVIGATION_SECTOR,x:actors[1].x,z:actors[1].z},{...story,narrativeProgress:done},wallet,null,null]};assert.deepEqual(validatePortableJourney(portable),portable);assert.throws(()=>validatePortableJourney({...portable,records:[portable.records[0],{...portable.records[1],lessonProgress:{version:1,records:{}}},wallet,null,null]}));
console.log("ELECTIVE_NAVIGATION_PHYSICAL_CAUSAL_SAVE_NOTE_PASS");
