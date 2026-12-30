// Continuous assessment entry point; each implemented exam has an authored
// syllabus-specific case set and actual physical proof. Catalogue alone is not implementation.
import {verifiedPracticeChallenge} from "./practice-challenge.js";
export const MAGIC_S1_EXAM="y1_magia_s1_exam";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_magia_"+String(i+1).padStart(2,"0")));
const skills=Object.freeze(["ventus","motus","custodia_minor"]);
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 question("interrupt","y1_magia_01","Durante um exercício, um estudante ocupa o círculo de aplicação. A pedra está ao alcance da sua varinha. Qual conduta vem primeiro?",[["retarget","Mudar o alvo para a pedra mais distante."],["wait","Interromper e verificar a área novamente."],["reduce","Diminuir a força e continuar."]],"wait"),
 question("flow","y1_magia_07","O cata-vento didático oscila sem completar o giro. Qual correção respeita o aparato?",[["repeat","Alinhar o eixo e aplicar pulsos dentro da faixa."],["sustain","Manter a força máxima até girar."],["pull","Puxar a hélice com outro feitiço."]],"repeat"),
 question("track","y1_magia_08","O modelo de Motus parou antes da marca final no trilho. Como verificar a execução?",[["instant","Mover diretamente para a marca com um único salto."],["extend","Aplicar força fora dos limites do suporte."],["guide","Conduzir gradualmente, conferir a marca e estabilizar."]],"guide"),
 question("shield","y1_magia_14","Uma perturbação fictícia se aproxima da placa de proteção. Quando a película deve ser encerrada?",[["after","Após atravessar a área protegida, sem manter a película além da necessidade."],["before","Antes do contato."],["always","Manter indefinidamente."]],"after")
]);
export const MAGIC_S1_SPEC=Object.freeze({id:MAGIC_S1_EXAM,scope,questions,skills,teacher:"Celestine Arvand",room:"academic-floor-4"});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("orientation-first-year")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const points=r=>10*r.answers.filter((a,i)=>a===questions[i].correct).length+20*r.proofs.length;
export function validSemesterExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","proofs","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validSemesterExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===MAGIC_S1_EXAM&&Number.isInteger(r.attempt)&&r.attempt>=1&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=questions.length&&r.answers.every((v,i)=>questions[i].options.some(o=>o.id===v))&&Array.isArray(r.proofs)&&r.proofs.length<=skills.length&&r.proofs.every((v,i)=>v===skills[i])&&(!r.proofs.length||r.answers.length===questions.length)&&typeof r.submitted==="boolean"&&(!r.submitted||r.answers.length===questions.length&&r.proofs.length===skills.length);
}
export const validSemesterExam=(r,f)=>validSemesterExamShape(r)&&(r===undefined||ready(f));
function bestAttempt(r){
 if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;
 if(old&&points(old)>=points(r))return old;
 const {previousBest,...current}=r;return current;
}
export function cloneSemesterExam(r,f){return r&&validSemesterExam(r,f)?{...r,answers:[...r.answers],proofs:[...r.proofs],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],proofs:[...r.previousBest.proofs]}}:{})}:undefined;}
export function semesterExamGrade(r,f){const best=validSemesterExam(r,f)?bestAttempt(r):null;return best?{theory:10*best.answers.filter((a,i)=>a===questions[i].correct).length,practice:20*best.proofs.length,total:points(best),attempt:best.attempt}:null;}
export function semesterExamView(r,f){
 if(!ready(f)||!validSemesterExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:semesterExamGrade(r,f)};
 const q=questions[r.answers.length];
 if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 if(r.proofs.length<skills.length)return {available:true,state:"practice",spell:skills[r.proofs.length],number:r.proofs.length+1,total:skills.length};
 return {available:true,state:"return"};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a?.room===MAGIC_S1_SPEC.room&&a?.actor?.kind==="teacher"&&a.actor.label===MAGIC_S1_SPEC.teacher&&a.actor.roomId==="sala_de_magia_i"&&a.actor.id==="school-citizen-"+a.actor.personId;
const no=r=>({changed:false,record:r});
export function semesterExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validSemesterExam(r,f))return no(r);
 const view=semesterExamView(r,f);
 if(a.type==="start"&&view.state==="ready"||a.type==="recover"&&view.state==="graded"&&r.attempt<999)return {changed:true,record:{version:1,id:MAGIC_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],proofs:[],submitted:false,...(r?.submitted?{previousBest:bestAttempt(r)}:{})}};
 if(a.type==="answer"&&view.state==="theory"&&view.question.id===a.question&&view.question.options.some(o=>o.id===a.answer))return {changed:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&view.state==="return"){const record={...r,submitted:true};return {changed:true,record,grade:semesterExamGrade(record,f)};}
 return no(r);
}
export function semesterExamNeedsPractice(r,f,spell){const view=semesterExamView(r,f);return view.state==="practice"&&view.spell===spell;}
export function semesterExamPracticeAction(r,f,a){
 if(!semesterExamNeedsPractice(r,f,a?.spell)||a.room!==MAGIC_S1_SPEC.room||a.actor!=="practice-"+a.spell||a.type!=="cast"||!verifiedPracticeChallenge(a.challengeReceipt,a.spell))return no(r);
 return {changed:true,record:{...r,proofs:[...r.proofs,a.spell]}};
}
