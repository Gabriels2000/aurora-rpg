// Read-only coverage of the canonical first-year catalog. No assessment
// grade, curriculum completion, permission, or graduation is granted here.
import {LESSONS,lessonRecord,normalizeLessonProgress} from './lesson-engine.js';
const SUBJECTS=Object.freeze(['magia','pocoes','transfiguracao','historia','herbologia','defesa_mistica','astronomia','musica_arcana','criaturas_intro','caligrafia_runica']);
const lessonId=(subject,number)=>`y1_${subject}_${String(number).padStart(2,'0')}`;
export const YEAR1_SCOPE=Object.freeze(SUBJECTS.map((id,index)=>Object.freeze({id,category:index<6?'Obrigatória':'Eletiva',semesters:Object.freeze([0,1].map(s=>Object.freeze(Array.from({length:14},(_,n)=>lessonId(id,n+1+s*14)))))})));
const byId=new Map(LESSONS.map(l=>[l.id,l]));
export function year1Coverage(raw,magicS1Grade,historyS1Grade,transfigurationS1Grade,herbologyS1Grade,defenseS1Grade,potionS1Grade,creatureS1Grade,astronomyS1Grade,rhythmS1Grade,runicS1Grade,s2Grades={}){
 const grades={magia:magicS1Grade,historia:historyS1Grade,transfiguracao:transfigurationS1Grade,herbologia:herbologyS1Grade,defesa_mistica:defenseS1Grade,pocoes:potionS1Grade,criaturas_intro:creatureS1Grade,astronomia:astronomyS1Grade,musica_arcana:rhythmS1Grade,caligrafia_runica:runicS1Grade};
 const progress=normalizeLessonProgress(raw),rows=YEAR1_SCOPE.map(subject=>{
  const semester=subject.semesters.map((ids,i)=>{const authored=ids.filter(id=>byId.has(id)).length,completed=ids.filter(id=>byId.has(id)&&lessonRecord(progress,id).completed).length;return {total:ids.length,authored,completed,missing:ids.length-authored,exam:i===0&&Object.hasOwn(grades,subject.id)?(grades[subject.id]&&completed===ids.length?'graded':'implemented'):i===1&&['musica_arcana','magia','caligrafia_runica','transfiguracao','criaturas_intro','defesa_mistica','pocoes','herbologia','historia','astronomia'].includes(subject.id)?(s2Grades[subject.id]&&completed===ids.length?'graded':'implemented'):'not-implemented',scopeReady:completed===ids.length};});
  const label=LESSONS.find(l=>l.subjectId===subject.id)?.discipline??subject.id;
  return {id:subject.id,label,category:subject.category,semesters:semester,authored:semester.reduce((n,s)=>n+s.authored,0),completed:semester.reduce((n,s)=>n+s.completed,0),total:28};
 });
 return {rows,total:rows.reduce((n,s)=>n+s.total,0),authored:rows.reduce((n,s)=>n+s.authored,0),completed:rows.reduce((n,s)=>n+s.completed,0),semesterExams:rows.length*2,implementedSemesterExams:rows.flatMap(r=>r.semesters).filter(s=>s.exam!=="not-implemented").length};
}
