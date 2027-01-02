import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode} from '@babylonjs/core';
import {gardenBlocked,gardenActors} from './src/greenhouse-garden.js';
import {raposaFixture} from './raposa-fixture.mjs';
import {RAPOSA_MARKS,RAPOSA_ROUTE,raposaAction,raposaStage,raposaEligible,creatureEncounterNotes,salvageCreatureEncounters,createRaposaMotion} from './src/creature-encounter.js';
import {mountRaposaEncounter} from './src/creature-encounter-world.js';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress} from './src/narrative-engine.js';
import {validatePortableJourney} from './src/journey.js';
const f=raposaFixture(),facts=narrativeFacts(f.story,f.wallet);assert(raposaEligible(facts));assert(!raposaEligible({...facts,raposaStudy:false}));
assert([...RAPOSA_MARKS,...RAPOSA_ROUTE].every(q=>!gardenBlocked(q.x,q.z)));assert(RAPOSA_MARKS.every(q=>gardenActors.every(a=>Math.hypot(q.x-a.x,q.z-a.z)>q.radius+a.radius)));
const m=createRaposaMotion({blocked:gardenBlocked,eligible:true});assert(m);let t=1;const tick=(p,n)=>{let q;for(let i=0;i<n;i++)q=m.update(p,t+=80);return q;};assert(!tick(RAPOSA_MARKS[1],20).completed);assert(tick(RAPOSA_MARKS[0],5).moving);assert(!tick(RAPOSA_MARKS[1],5).moving);assert.deepEqual(m.snapshot().traces,[false,false]);assert(tick(RAPOSA_MARKS[0],50).completed);assert.deepEqual(m.snapshot().traces,[true,true]);
let record={version:1,lumifelis:['observed-a']};const act=(i,choice=null,pos=RAPOSA_MARKS[i],motion=m.snapshot())=>{const a=RAPOSA_MARKS[i];return raposaAction(record,facts,{actor:a.id,room:'garden',position:{x:pos.x,y:0,z:pos.z},type:choice?'answer':'observe',choice},{blocked:gardenBlocked,motion});};
assert(!act(1).changed);assert(!act(0,null,RAPOSA_MARKS[0],{completed:false,traces:[true,true]}).changed);
for(let i=0;i<4;i++){assert(!act(i,null,{x:40,z:40}).changed);if(i===3){assert(!act(i,'chase').changed);assert(act(i).choices);}const r=act(i,i===3?'observed':null);assert(r.changed);record=r.record;m.refresh(i+1,true);}
assert.equal(raposaStage(record),4);assert.deepEqual(record.lumifelis,['observed-a']);assert(creatureEncounterNotes(record).some(e=>e.id==='raposa-de-bruma'));assert.deepEqual(salvageCreatureEncounters({...record,raposa:['recorded']},facts),{version:1,lumifelis:['observed-a']});const p={...f.story.narrativeProgress,creatureEncounters:record};assert(narrativeProgressCoherent(p,facts));assert.deepEqual(normalizeNarrativeProgress(p,facts),p);assert(validatePortableJourney({format:'Aurora.1',records:[f.position,{...f.story,narrativeProgress:p},f.wallet,null,null]}));
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('garden',scene),w=mountRaposaEncounter(scene,root,gardenBlocked,0,true,true);assert(w);w.update(RAPOSA_MARKS[0],100);assert.equal(w.actors.length,1);assert.equal(scene.meshes.length,4);assert.equal(scene.lights.length,0);w.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);engine.dispose();console.log('RAPOSA_TRACKS_FROM_ACTUAL_CROSSING_RESET_RANGE_PORTABLE_DISPOSAL_PASS');
