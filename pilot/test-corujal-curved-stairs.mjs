import assert from 'node:assert/strict';
import {NullEngine,Scene,Vector3} from '@babylonjs/core';
import {validatePortableJourney} from './src/journey.js';
import {academicStateFromSave,grantAcademicAccess,emptyAcademicAccess} from './src/academic-access.js';
import {CORUJAL_ID,CORUJAL_CURVES,CORUJAL_CURVE_STEPS,corujalCurvePoint,corujalPlan,corujalBlocked,corujalHeight,canRestoreCorujalPosition,makeCorujal,OWL_FLIGHT_MS} from './src/corujal.js';
const story={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3']},wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...story,prepared:true},{sectorId:'academic-floor-2',actorId:'academic-info-orientacao_academica'});
const validStory={...story,academicAccess:grant.progress},authorized=academicStateFromSave(validStory,wallet),notAuthorized=academicStateFromSave(story,wallet);
const [south,east]=CORUJAL_CURVES,arc=c=>Array.from({length:181},(_,i)=>corujalCurvePoint(c,i*Math.PI/180));
const path=[{x:-7,z:7},{x:-7,z:9.65},...arc(south),{x:7,z:7},{x:7,z:3.6},{x:10.65,z:3.6},...arc(east),{x:7,z:-8.4},{x:7,z:-9}];
let lastHeight=0;const check=p=>{assert(!corujalBlocked(p.x,p.z),JSON.stringify(p));const h=corujalHeight(p.x,p.z);assert(h>=lastHeight-1e-5&&h-lastHeight<.05,JSON.stringify({p,h,lastHeight}));lastHeight=h;};
for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.03)||1;for(let j=1;j<=steps;j++)check({x:a.x+(b.x-a.x)*j/steps,z:a.z+(b.z-a.z)*j/steps});}
assert.equal(lastHeight,6);
for(let i=path.length-1;i>0;i--){const a=path[i],b=path[i-1],steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.03)||1;for(let j=1;j<=steps;j++){const p={x:a.x+(b.x-a.x)*j/steps,z:a.z+(b.z-a.z)*j/steps};assert(!corujalBlocked(p.x,p.z));const h=corujalHeight(p.x,p.z);assert(h<=lastHeight+1e-5&&lastHeight-h<.05);lastHeight=h;}}
assert.equal(lastHeight,0);
for(const c of CORUJAL_CURVES){
 const mid=corujalCurvePoint(c,Math.PI/2),lost=corujalCurvePoint(c,Math.PI/2,c.radius+c.halfWidth+.15);
 assert(corujalBlocked(lost.x,lost.z)&&corujalBlocked(c.cx,c.cz+.1));assert(!corujalBlocked(mid.x,mid.z));
 assert.equal(corujalHeight(mid.x,mid.z),c.startY+1.5);assert(canRestoreCorujalPosition(authorized,mid.x,mid.z));assert(!canRestoreCorujalPosition(notAuthorized,mid.x,mid.z));
 assert(validatePortableJourney({format:'Aurora.1',records:[{version:1,room:CORUJAL_ID,x:mid.x,z:mid.z},validStory,wallet,null,null]}));
 assert.throws(()=>validatePortableJourney({format:'Aurora.1',records:[{version:1,room:CORUJAL_ID,x:lost.x,z:lost.z},validStory,wallet,null,null]}));
}
const engine=new NullEngine(),scene=new Scene(engine),c=makeCorujal(scene);const stats=c.stats();
assert.equal(stats.curvedTreads,2*CORUJAL_CURVE_STEPS);assert(stats.triangles<=25000&&stats.batches<=16);
const upper=new Vector3(7,6,-9);c.updateView(upper,1000);const first=c.stats().flightOwl;assert(Number.isInteger(first));c.updateView(upper,1000+OWL_FLIGHT_MS+10);assert.equal(c.stats().completedFlights,1);
c.updateView(upper,1000+OWL_FLIGHT_MS+25001);assert.equal(c.stats().flyingOwls,1);assert.notEqual(c.stats().flightOwl,first);c.updateView(upper,1000+2*OWL_FLIGHT_MS+25011);assert.equal(c.stats().completedFlights,2);
c.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);engine.dispose();
console.log('CORUJAL_CURVED_PHYSICAL_TWO_HALF_TURNS_SAVE_RESTORE_REPEATING_OWL_FLIGHT_PASS',JSON.stringify(stats));
