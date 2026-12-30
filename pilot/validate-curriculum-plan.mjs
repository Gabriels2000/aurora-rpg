import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = rel => JSON.parse(readFileSync(new URL(rel, import.meta.url),'utf8'));
const canon = read('./data/curriculum.json');
const catalog = read('./data/year1/lessons.json');
const glossary = read('./data/year1/glossary.json');
const plan = read('../docs/planning/curriculum-eight-years.json');
const ids = new Set(), spells = new Set(), refs = new Set();
const seen = id => { assert(!ids.has(id),'duplicate id '+id); ids.add(id); };
const forbidden = new Set(canon.restrictedMagicModule.spells.flatMap(s=>[s.name,s.defense.name]).concat(canon.supremeTemporalMagic.name).map(s=>s.toLocaleLowerCase('pt-BR')));
let competencies=0, lessons=0, potionNames=new Set();
assert.equal(plan.years.length,8);
for (const [i,y] of plan.years.entries()) {
 assert.equal(y.year,i+1);
 const canonical = [...canon.coreSubjects,...canon.yearlyElectives.filter(s=>s.year===y.year)];
 assert.equal(canonical.length,10);
 assert.equal(y.subjects.length,10);
 assert.equal(y.subjects.filter(s=>s.category==='obrigatória').length,6);
 assert.equal(y.subjects.filter(s=>s.category==='eletiva').length,4);
 assert.equal(new Set(y.subjects.map(s=>s.subjectId)).size,10);
 for (const s of y.subjects) {
   const orig=canonical.find(q=>q.id===s.subjectId);
   assert(orig,'unknown subject '+s.subjectId);
   assert.equal(s.officialName,orig.name); assert.equal(s.teacher,orig.teacher);
   assert.equal(s.competencies.length,10); assert.equal(s.lessonPlan.length,28);
   const own=new Set(s.competencies.map(c=>c.id));
   for (const q of s.competencies) {
     competencies++; seen(q.id); assert(q.title.length>3); assert(!forbidden.has(q.title.toLocaleLowerCase('pt-BR')));
     if(s.subjectId==='magia') {
       assert(q.environmentApplication?.length>4);
       assert(!spells.has(q.spellName)); spells.add(q.spellName);
     }
     if(s.subjectId==='pocoes') {assert(!potionNames.has(q.title)); potionNames.add(q.title);}
     if(y.year===1) for(const id of q.year1LessonRefs) assert(catalog.lessons.some(l=>l.id===id&&l.subjectId===s.subjectId));
   }
   for (const [j,l] of s.lessonPlan.entries()) {
     lessons++; assert.equal(l.semester,1+Math.floor(j/14)); assert.equal(l.week,1+j%14);
     if(y.year===1) {
       const exact=catalog.lessons.find(q=>q.id===l.canonicalLessonRef);
       assert(exact); assert.equal(exact.activity.topic,l.title); assert.equal(exact.subjectId,s.subjectId);
       assert(!refs.has(l.canonicalLessonRef)); refs.add(l.canonicalLessonRef);
     } else {
       seen(l.id); assert(l.competencyRefs.every(id=>own.has(id)));
     }
   }
 }
}
assert.equal(competencies,800); assert.equal(lessons,2240); assert.equal(refs.size,280); assert.equal(catalog.lessonCount,280);
assert.equal(spells.size,80); assert.equal(potionNames.size,80);
for(const s of glossary.spells.filter(s=>!s.discipline||s.discipline==='Magia')) assert(spells.has(s.name));
assert(spells.has('Refectio Minor')); assert(!spells.has('Dissipatio Minor'));
const defense10=plan.years[0].subjects.find(s=>s.subjectId==='defesa_mistica').competencies.find(c=>c.spellName==='Dissipatio Minor');
assert(defense10?.year1LessonRefs.includes('y1_defesa_mistica_10'));
assert.equal(glossary.spells.find(s=>s.name==='Dissipatio Minor').status,'PLANNED_NOT_IMPLEMENTED');
for(const s of glossary.potions) assert(potionNames.has(s));
const cap=plan.year8ElectiveCapstoneProposal;
assert.equal(cap.visitingFaculty.length,4); assert.equal(cap.competencies.length,10); assert.equal(cap.lessonPlan.length,28); assert.equal(cap.assessments.length,1); assert.equal(cap.assessments[0].semester,2); assert.equal(cap.assessments[0].type,'duelo_final_supervisionado'); assert.equal(cap.assessments[0].phases.length,5); assert.equal(cap.intermediateChallenges.courses.length,4);
for(const v of cap.visitingFaculty) assert.equal(cap.lessonPlan.filter(l=>l.visitingTeacherId===v.id).length,7);
for(const c of cap.competencies) seen(c.id); for(const l of cap.lessonPlan) {seen(l.id); assert(l.competencyRefs.every(id=>cap.competencies.some(c=>c.id===id)));}
assert.equal(plan.restrictedMagic.minimumYear,6); assert.equal(plan.restrictedMagic.noAutoLearning,true); assert.equal(plan.restrictedMagic.notRequiredForGraduation,true);
assert.deepEqual(plan.restrictedMagic.canonicalSpellsAndDefenses,canon.restrictedMagicModule.spells);
console.log('CURRICULUM_PLAN_PASS', {years:8, baselineSubjects:80, competencies, lessons, canonicalYear1:refs.size, commonSpells:spells.size, potions:potionNames.size, capstoneAlternativeLessons:28, visitorFaculty:4});
