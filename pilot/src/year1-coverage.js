// Read-only coverage of the canonical first-year catalog. No assessment
// grade, curriculum completion, permission, or graduation is granted here.
import {LESSONS,lessonRecord,normalizeLessonProgress} from './lesson-engine.js';
const SUBJECTS=Object.freeze(['magia','pocoes','transfiguracao','historia','herbologia','defesa_mistica','astronomia','musica_arcana','criaturas_intro','caligrafia_runica']);
const lessonId=(subject,number)=>`y1_${subject}_${String(number).padStart(2,'0')}`;
export const YEAR1_SCOPE=Object.freeze(SUBJECTS.map((id,index)=>Object.freeze({id,category:index<6?'Obrigatória':'Eletiva',semesters:Object.freeze([0,1].map(s=>Object.freeze(Array.from({length:14},(_,n)=>lessonId(id,n+1+s*14)))))})));
const byId=new Map(LESSONS.map(l=>[l.id,l]));
export function year1Coverage(raw,magicS1Grade){
 const progress=normalizeLessonProgress(raw),rows=YEAR1_SCOPE.map(subject=>{
  const semester=subject.semesters.map((ids,i)=>{const authored=ids.filter(id=>byId.has(id)).length,completed=ids.filter(id=>byId.has(id)&&lessonRecord(progress,id).completed).length;return {total:ids.length,authored,completed,missing:ids.length-authored,exam:subject.id==='magia'&&i===0?(magicS1Grade&&completed===ids.length?'graded':'implemented'):'not-implemented',scopeReady:completed===ids.length};});
  const label=LESSONS.find(l=>l.subjectId===subject.id)?.discipline??subject.id;
  return {id:subject.id,label,category:subject.category,semesters:semester,authored:semester.reduce((n,s)=>n+s.authored,0),completed:semester.reduce((n,s)=>n+s.completed,0),total:28};
 });
 return {rows,total:rows.reduce((n,s)=>n+s.total,0),authored:rows.reduce((n,s)=>n+s.authored,0),completed:rows.reduce((n,s)=>n+s.completed,0),semesterExams:rows.length*2,implementedSemesterExams:1};
}
