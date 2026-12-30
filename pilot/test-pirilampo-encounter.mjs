import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode} from '@babylonjs/core';
import {gardenBlocked,gardenActors} from './src/greenhouse-garden.js';
import {pirilampoFixture} from './pirilampo-fixture.mjs';
import {PIRILAMPO_MARKS,PIRILAMPO_GROUPS,pirilampoAction,pirilampoStage,pirilampoEligible,creatureEncounterNotes,salvageCreatureEncounters} from './src/creature-encounter.js';
import {mountPirilampoEncounter} from './src/creature-encounter-world.js';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress} from './src/narrative-engine.js';
import {validatePortableJourney} from './src/journey.js';
const f=pirilampoFixture(),facts=narrativeFacts(f.story,f.wallet);assert(pirilampoEligible(facts));assert(!pirilampoEligible({...facts,pirilampoStudy:false}));
assert([...PIRILAMPO_MARKS,...PIRILAMPO_GROUPS].every(q=>!gardenBlocked(q.x,q.z)));
assert(PIRILAMPO_MARKS.every(q=>gardenActors.every(a=>Math.hypot(q.x-a.x,q.z-a.z)>q.radius+a.radius)));
const engine=new NullEngine(),scene=new Scene(engine),root=new TransformNode('garden',scene),w=mountPirilampoEncounter(scene,root,gardenBlocked,0,true,true);assert(w);assert.equal(scene.meshes.length,3);assert.equal(scene.lights.length,0);
let record={version:1,lumifelis:['observed-a']};const act=(actor,choice=null,pos=actor)=>pirilampoAction(record,facts,{actor:actor.id,room:'garden',position:{x:pos.x,y:0,z:pos.z},type:choice?'answer':'observe',choice},{blocked:gardenBlocked,observation:w.status()});
assert(!act(PIRILAMPO_MARKS[0],'three').changed);for(let i=0;i<3;i++){const a=PIRILAMPO_MARKS[i];w.update(a,10000);assert.equal(w.actors[0].id,a.id);assert.equal(w.status().count,[3,2,0][i]);assert(!act(a,'total').changed);assert(!act(a,['three','two','limits'][i],{x:40,z:40}).changed);assert(act(a).choices);const r=act(a,['three','two','limits'][i]);assert(r.changed);record=r.record;w.refresh(i+1,true);}
assert.equal(pirilampoStage(record),3);assert.deepEqual(record.lumifelis,['observed-a']);assert.equal(creatureEncounterNotes(record)[0].id,'pirilampo-real');assert.deepEqual(salvageCreatureEncounters({...record,pirilampo:['recorded']},facts),{version:1,lumifelis:['observed-a']});const p={...f.story.narrativeProgress,creatureEncounters:record};assert(narrativeProgressCoherent(p,facts));assert.deepEqual(normalizeNarrativeProgress(p,facts),p);assert(validatePortableJourney({format:'Aurora.1',records:[f.position,{...f.story,narrativeProgress:p},f.wallet,null,null]}));w.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);engine.dispose();console.log('PIRILAMPO_REAL_LOCAL_COUNT_GATES_REDUCED_MOTION_NO_LIGHT_PORTABLE_PASS');
