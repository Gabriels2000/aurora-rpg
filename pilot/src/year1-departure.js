// Final Year 1 record: curriculum, existing story evidence, two physical
// acknowledgements. The record does not grant access to a future year.
import {YEAR1_SCOPE} from './year1-coverage.js';
import {semesterExamGrade} from './year1-semester-exams.js';
import {magicS2ExamGrade} from './year1-magic-exam-s2.js';
import {potionExamGrade} from './year1-potion-exam.js';
import {potionS2ExamGrade,potionS2ExamFacts} from './year1-potion-s2-exam.js';
import {transfigurationExamGrade} from './year1-transfiguration-exam.js';
import {transfigurationS2ExamGrade} from './year1-transfiguration-s2-exam.js';
import {historyExamGrade} from './year1-history-exam.js';
import {historyS2ExamGrade} from './year1-history-s2-exam.js';
import {herbologyExamGrade} from './year1-herbology-exam.js';
import {herbologyS2ExamGrade,herbologyS2ExamFacts} from './year1-herbology-s2-exam.js';
import {defenseExamGrade} from './year1-defense-exam.js';
import {defenseFinalGrade} from './year1-defense-final.js';
import {astronomyExamGrade} from './year1-astronomy-exam.js';
import {astronomyS2ExamGrade} from './year1-astronomy-s2-exam.js';
import {rhythmExamGrade} from './year1-rhythm-exam.js';
import {rhythmS2ExamGrade} from './year1-rhythm-s2-exam.js';
import {creatureExamGrade} from './year1-creature-exam.js';
import {creatureFinalGrade} from './year1-creature-final.js';
import {runicExamGrade} from './year1-runic-exam.js';
import {runicS2ExamGrade} from './year1-runic-exam-s2.js';
import {foundationAssessmentCoherent} from './foundation-assessment.js';
import {MAINTENANCE_ISSUER} from './maintenance-license.js';

const F=Object.freeze;
const subjects=F([
 ['magia','semesterMagicExam','semesterMagicExamS2',semesterExamGrade,(r,f,p)=>magicS2ExamGrade(r,{...f,semesterMagicExam:p.semesterMagicExam,spellPractice:p.spellPractice,castleMagic:p.castleMagic})],
 ['pocoes','semesterPotionExam','semesterPotionS2Exam',potionExamGrade,(r,f,p)=>potionS2ExamGrade(r,potionS2ExamFacts(f,p.semesterPotionExam))],
 ['transfiguracao','semesterTransfigurationExam','semesterTransfigurationS2Exam',transfigurationExamGrade,(r,f,p)=>transfigurationS2ExamGrade(r,f,p.semesterTransfigurationExam)],
 ['historia','semesterHistoryExam','semesterHistoryS2Exam',historyExamGrade,(r,f,p)=>historyS2ExamGrade(r,{...f,semesterHistoryExam:p.semesterHistoryExam})],
 ['herbologia','semesterHerbologyExam','semesterHerbologyS2Exam',herbologyExamGrade,(r,f,p)=>herbologyS2ExamGrade(r,herbologyS2ExamFacts(f,p.semesterHerbologyExam))],
 ['defesa_mistica','semesterDefenseExam','semesterDefenseFinal',defenseExamGrade,(r,f,p)=>defenseFinalGrade(r,{...f,defenseS1:p.semesterDefenseExam})],
 ['astronomia','semesterAstronomyExam','semesterAstronomyS2Exam',astronomyExamGrade,(r,f,p)=>astronomyS2ExamGrade(r,{...f,semesterAstronomyExam:p.semesterAstronomyExam})],
 ['musica_arcana','semesterRhythmExam','semesterRhythmS2Exam',rhythmExamGrade,(r,f,p)=>rhythmS2ExamGrade(r,f,p.semesterRhythmExam)],
 ['criaturas_intro','semesterCreatureExam','semesterCreatureFinal',creatureExamGrade,(r,f,p)=>creatureFinalGrade(r,{...f,creatureS1:p.semesterCreatureExam})],
 ['caligrafia_runica','semesterRunicExam','semesterRunicExamS2',runicExamGrade,(r,f,p)=>runicS2ExamGrade(r,{...f,semesterRunicExam:p.semesterRunicExam})]
]);
const minDay=219; // calendar week 32: independent from device date
const coordination=F({...MAINTENANCE_ISSUER});
const director=F({room:'hall',actor:'director',x:7,z:-18.35,radius:1.45});
export const YEAR1_DEPARTURE_ANCHORS=F([coordination,director]);
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export function year1Report(progress={},facts={}){
 const ids=new Set(facts.completedLessonIds??[]);
 const rows=subjects.map(([id,first,second,firstGrade,secondGrade])=>{
  const scope=YEAR1_SCOPE.find(s=>s.id===id);
  const lessons=scope.semesters.flat().filter(l=>ids.has(l)).length;
  const s1=firstGrade(progress[first],facts),s2=secondGrade(progress[second],facts,progress);
  const examAverage=s1&&s2?(s1.total+s2.total)/2:null;
  return {id,category:scope.category,lessons,total:28,s1,s2,examAverage,active:[first,second].some(k=>progress[k]?.submitted===false)};
 });
 const completedLessons=rows.reduce((n,r)=>n+r.lessons,0),exams=rows.reduce((n,r)=>n+Number(!!r.s1)+Number(!!r.s2),0);
 // Curriculum canon: semesters weighted equally and approval from 60.
 // This is the mean of the recorded assessments, not a fabricated project grade.
 const calendarReady=Number.isInteger(facts.actionDay)&&facts.actionDay>=minDay;
 const storyReady=facts.registered===true&&progress.research?.seal===true&&progress.foundationAssessment?.reported===true&&foundationAssessmentCoherent(progress.foundationAssessment,progress.castleReview,progress.research,facts);
 const review=rows.filter(r=>r.examAverage!==null&&r.examAverage<60).map(r=>r.id);
 const curriculumReady=storyReady&&calendarReady&&completedLessons===280&&exams===20&&review.length===0;
 const ready=curriculumReady&&!rows.some(r=>r.active);
 return {rows,completedLessons,exams,calendarReady,storyReady,curriculumReady,ready,review};
}
export function validYear1Departure(r){
 if(r===undefined)return true;
 return exact(r,['version','records'])&&r.version===1&&Array.isArray(r.records)&&r.records.length>=1&&r.records.length<=2&&Array.from(r.records).every((x,i)=>exact(x,['actor','room','day'])&&x.actor===YEAR1_DEPARTURE_ANCHORS[i].actor&&x.room===YEAR1_DEPARTURE_ANCHORS[i].room&&Number.isSafeInteger(x.day)&&x.day>=minDay&&(!i||x.day>=r.records[i-1].day));
}
export function year1DepartureCoherent(r,p,f){
 return validYear1Departure(r)&&(r===undefined||year1Report(p,f).curriculumReady&&r.records.every(x=>x.day<=f.actionDay));
}
export function cloneYear1Departure(r,p,f){return r&&year1DepartureCoherent(r,p,f)?{version:1,records:r.records.map(x=>({...x}))}:undefined;}
export function year1DepartureDone(p,f){return year1DepartureCoherent(p.year1Departure,p,f)&&p.year1Departure?.records.length===2;}
export function year1DepartureView(p,f){
 const report=year1Report(p,f),record=p.year1Departure,stage=validYear1Departure(record)?record?.records.length??0:0;
 return {...report,stage,done:year1DepartureDone(p,f),next:report.ready?YEAR1_DEPARTURE_ANCHORS[stage]??null:null};
}
export function year1DepartureAction(p,f,{room,actor,position,type,choice,isBlocked}={}){
 const no={handled:false,changed:false,record:p.year1Departure};
 const v=year1DepartureView(p,f),at=YEAR1_DEPARTURE_ANCHORS[v.stage]??director;
 if(room!==at.room||actor!==at.actor||!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||!Number.isFinite(position.y??0)||Math.abs(position.y??0)>.25||Math.hypot(position.x-at.x,position.z-at.z)>at.radius||typeof isBlocked!=='function'||isBlocked(position.x,position.z))return no;
 if(v.done)return {...no,handled:true,message:'Seu primeiro ano está registrado. As áreas avançadas permanecem protegidas até a abertura legítima do Ano 2.'};
 if(!v.ready||!year1DepartureCoherent(p.year1Departure,p,f))return {...no,handled:true,message:'A conclusão exige o relatório da Primeira Luz, as 280 aulas, as 20 avaliações registradas e a semana 32. Aulas: '+v.completedLessons+'/280 · avaliações: '+v.exams+'/20.'+(v.review.length?' Recuperação necessária: '+v.review.length+' disciplina(s) com média abaixo de 60.':'')};
 const label=v.stage===0?'Conferir e assinar o boletim do Ano 1':'Receber o registro de encerramento';
 const prompt=v.stage===0?'Coordenação Acadêmica • A história da Primeira Luz e o seu currículo foram conferidos. Confira o boletim e siga até Aldren Valemont na Diretoria.':'Aldren Valemont • Você aprendeu a observar, proteger e investigar com responsabilidade. O primeiro ano está encerrado; outras descobertas esperam pelo próximo ciclo.';
 if(type==='interact')return {...no,handled:true,prompt:label,message:prompt,view:v};
 if(type!=='confirm'||choice!==at.actor)return no;
 const record={version:1,records:[...(p.year1Departure?.records??[]),{actor:at.actor,room:at.room,day:f.actionDay}]};
 return {...no,handled:true,changed:true,record,completed:record.records.length===2,message:record.records.length===2?'Primeiro ano concluído e registrado. O próximo ano não é desbloqueado automaticamente.':'Boletim conferido. Vá pessoalmente à Diretoria para o encerramento com Aldren.'};
}
