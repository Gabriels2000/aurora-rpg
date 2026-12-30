import assert from 'node:assert/strict';
import {reflectionFixture} from './reflection-fixture.mjs';
import {REFLECTION_ACTORS,reflectionAction,reflectionDone,reflectionNote} from './src/journey-reflection.js';
import {narrativeProgressCoherent,normalizeNarrativeProgress} from './src/narrative-engine.js';
import {validatePortableJourney} from './src/journey.js';
import {campaignView} from './src/lote8-campaign.js';
const f=reflectionFixture();let p=f.story.narrativeProgress;const initial=structuredClone(p),act=(actor,type='interact',choice=null,position={x:actor.x,y:0,z:actor.z})=>reflectionAction(p.foundationAssessment,p.castleReview,f.facts,{type,choice,actor:actor.id,room:f.plan.id,position},f.layout,f.blocked);
assert(!act(f.layout.actors[4],'record','magic').handled);
for(const [i,id] of REFLECTION_ACTORS.entries()){const a=f.layout.actors.find(a=>a.id===id);assert(!act(a,'record','wrong').changed);assert(!act(a,'interact',null,{x:99,z:99,y:0}).handled);const prompt=act(a);assert(prompt.choices.length>=2);const r=act(a,'record',prompt.choices.at(-1).id);assert(r.changed);p={...p,foundationAssessment:r.record};assert(narrativeProgressCoherent(p,f.facts));assert.deepEqual(normalizeNarrativeProgress(p,f.facts),p);const story={...f.story,narrativeProgress:p};assert(validatePortableJourney({format:'Aurora.1',records:[f.position,story,f.wallet,null,null]}));const c=campaignView(story,f.wallet);assert.equal(c.chapters[11].side[0].status,i===2?'complete':'in_progress');assert.equal(c.completedChapters,11);}
assert(reflectionDone(p.foundationAssessment));assert(reflectionNote(p.foundationAssessment).detail.includes('pendentes'));assert.deepEqual(p.research,initial.research);assert.deepEqual(normalizeNarrativeProgress({...p,foundationAssessment:{...p.foundationAssessment,reflection:['wrong']}},f.facts).foundationAssessment,initial.foundationAssessment);console.log('JOURNEY_REFLECTION_PERSONAL_CHOICE_PHYSICAL_PAGES_PARTIAL_NO_YEAR_ADVANCE_PASS');
