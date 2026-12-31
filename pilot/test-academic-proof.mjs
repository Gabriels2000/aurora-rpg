// Structural checks only. No creation of a save, attendance or progress.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {LESSONS} from "./src/lesson-engine.js";
import {verifiedLessonSite} from "./src/lesson-presence.js";
import {YEAR1_TEACHING_SITES,schoolClock} from "./src/school-population.js";
const read=name=>JSON.parse(readFileSync(new URL("./data/year1/"+name+".json",import.meta.url)));
const schedule=[];
for(let day=8;day<=14;day++)for(let block=0;block<=12;block++){
 const slot=schoolClock({actionDay:day,actionBlockIndex:block});
 if(slot.subject)schedule.push(slot);
}
const {lessons}=read("lessons"),{semesterExams}=read("exams");
assert.equal(new Set(lessons.map(l=>l.id)).size,280);
assert.equal(new Set(semesterExams.map(e=>e.id)).size,20);
const evidence=name=>readFileSync(new URL("../docs/lote8-colaboracao/prova-academica/"+name,import.meta.url),"utf8");
const log=evidence("execucao.log"),runs=JSON.parse(evidence("musica.json"));
const rows=["ID\tTítulo\tProfessor\tSetor\tSala\tGrade semanal\tRoteiro\tProva no navegador\tPendência"];
for(const canon of lessons){
 const l=LESSONS.find(x=>x.id===canon.id);
 assert(l&&l.stages.length===8,canon.id);
 assert.equal(l.teacher,canon.teacher,canon.id);
 assert.equal(l.discipline,canon.discipline,canon.id);
 const site=YEAR1_TEACHING_SITES.find(s=>s.subject===l.discipline);
 const slots=schedule.filter(c=>c.subject===l.discipline);
 assert(site&&slots.length,l.id);
 const actor={teaching:true,kind:"teacher",subject:l.discipline,label:l.teacher,roomId:site.room,personId:"faculty-"+l.teacher.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-")};
 const valid={actor,sector:site.sector,clock:slots[0],ready:true,authorized:true};
 for(const clock of slots)assert.equal(verifiedLessonSite(l,{...valid,clock}),site,l.id);
 for(const bad of [{actor:null},{sector:"hall"},{actor:{...actor,roomId:"hall"}},{actor:{...actor,personId:"student"}},{clock:schoolClock({actionDay:8,actionBlockIndex:11})},{ready:false},{authorized:false}]){
  assert.equal(verifiedLessonSite(l,{...valid,...bad}),null,l.id);
 }
 const seats=Object.values(runs).flatMap(r=>r.attendance).filter(a=>a.id===l.id);
 const workshop=log.includes('_PASS {"lesson":"'+l.id+'"');
 const played=seats.length===2||workshop;
 rows.push([l.id,l.title,l.teacher,site.sector,site.room,slots.map(c=>["seg","ter","qua","qui","sex"][c.weekday]+" "+c.time).join(", "),"8 etapas",
 seats.length===2?"Domínio e assento":workshop?"Oficina física concluída":"Sem prova individual nesta rodada",
 played?"Campanha contínua":"Percurso completo"].join("\t"));
}
for(const exam of semesterExams){
 const scope=lessons.filter(l=>l.subjectId===exam.subjectId).slice((exam.semester-1)*14,exam.semester*14);
 assert.deepEqual(new Set(exam.scopeLessonIds),new Set(scope.map(l=>l.id)),exam.id);
 assert(scope.length===14&&scope.every(l=>l.teacher===exam.teacher),exam.id);
}
if(process.argv[2])writeFileSync(process.argv[2],rows.join("\n")+"\n");
console.log("PASS 280 roteiros, horários e 1960 recusas estruturais, 20 escopos semestrais.");
