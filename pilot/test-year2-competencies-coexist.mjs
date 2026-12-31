// Combine two independently earned test-engine records on the same
// legitimate enrollment and cumulative calendar; not a player playthrough.
import assert from 'node:assert/strict';
import {completedNebellaPacket} from './test-year2-nebella-runtime.mjs';
import {completedRootsPacket} from './test-year2-herbology-roots.mjs';
import {validatePortableJourney} from './src/journey.js';
import {narrativeFacts,narrativeProgressCoherent,normalizeNarrativeProgress,narrativeView} from './src/narrative-engine.js';
const n=completedNebellaPacket.records[1],r=completedRootsPacket.records[1];
assert.deepEqual(n.narrativeProgress.year2AcademicEntry,r.narrativeProgress.year2AcademicEntry);
assert.deepEqual(n.narrativeProgress.year1Departure,r.narrativeProgress.year1Departure);
assert.deepEqual(n.narrativeProgress.year2Opening,r.narrativeProgress.year2Opening);
const recent=n.actionDay*100+n.actionBlockIndex>=r.actionDay*100+r.actionBlockIndex?completedNebellaPacket:completedRootsPacket;
const packet=structuredClone(recent),story=packet.records[1],wallet=packet.records[2];
story.narrativeProgress={...story.narrativeProgress,year2Nebella:structuredClone(n.narrativeProgress.year2Nebella),year2Roots:structuredClone(r.narrativeProgress.year2Roots)};
assert.deepEqual(validatePortableJourney(structuredClone(packet)),packet);
const f=narrativeFacts(story,wallet),p=story.narrativeProgress,v=narrativeView(p,f);
assert(narrativeProgressCoherent(p,f));assert(v.year2Nebella.mastered);assert(v.year2Roots.done);
const normalized=normalizeNarrativeProgress(p,f);assert.deepEqual(normalized.year2Nebella,p.year2Nebella);assert.deepEqual(normalized.year2Roots,p.year2Roots);
const bad={...p,year2Roots:{version:1,events:[]}},fixed=normalizeNarrativeProgress(bad,f);assert(!fixed.year2Roots);assert.deepEqual(fixed.year2Nebella,p.year2Nebella);assert.deepEqual(fixed.year1Departure,p.year1Departure);
const wrong={...p,year2Nebella:{version:1,events:[{id:"fake",day:226,week:1}],mistakes:0}},fixed2=normalizeNarrativeProgress(wrong,f);assert(!fixed2.year2Nebella);assert.deepEqual(fixed2.year2Roots,p.year2Roots);assert.deepEqual(fixed2.year1Departure,p.year1Departure);
console.log('YEAR2_BOTH_COMPETENCIES_SAME_ENROLLMENT_AND_PORTABLE_COEXISTENCE_PASS');
