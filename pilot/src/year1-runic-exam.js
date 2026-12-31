// Semester assessment uses the same genuine model strokes and slate; no
// new glyph, world clue, spell or permission is awarded.
import {RUNIC_WORKSHOP,RUNIC_WORKSHOP_SECTOR,RUNIC_WORKSHOP_ROOM,judgeRunicStroke} from "./runic-workshop.js";
export const RUNIC_S1_EXAM="y1_caligrafia_runica_s1_exam";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_caligrafia_runica_"+String(i+1).padStart(2,"0")));
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("fragment","y1_caligrafia_runica_05","Um fac-símile conserva apenas uma das duas linhas horizontais de Thal. O que é legítimo registrar?",[["certain","Identificação confirmada."],["hypothesis","Hipótese de Thal, indicando o que falta."],["repair","Completar fisicamente a inscrição."]],"hypothesis"),
 q("meaning","y1_caligrafia_runica_11","A figura legível corresponde a Mor. Qual interpretação pertence ao glossário?",[["memory","Memória."],["fire","Fogo."],["protection","Proteção."]],"memory"),
 q("proportion","y1_caligrafia_runica_13","Uma cópia tem todos os segmentos 1,5 vezes maiores. O que é necessário conferir?",[["length","Somente a maior linha."],["color","Somente a cor do pigmento."],["ratio","As razões entre segmentos e orientação permanecem."]],"ratio"),
 q("direction","y1_caligrafia_runica_14","O traço termina exatamente no ponto inicial esperado, mas começou no fim. Qual registro é correto?",[["correct","O sentido não importa."],["repeat","É preciso repetir na direção ensinada."],["rotate","A inscrição original deve ser girada."]],"repeat")
]);
const kase=(id,title,brief,index,options,correct)=>{const study=RUNIC_WORKSHOP[index],spec={...study,guide:false,patterns:study.patterns.map(p=>({...p,guide:false}))};return Object.freeze({id,title,brief,spec,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct,actions:Object.freeze([...spec.patterns.map((_,i)=>"stroke-"+i),"explain"])});};
export const RUNIC_S1_CASES=Object.freeze([
 kase("precision","Precisão de Mor","Reproduza Mor na ardósia sem guia e explique como conferir a linha.",1,[["color","A cor do pigmento basta."],["endpoints","Verifique extremidades e segmentos, sem acrescentar ligações."],["force","Grave também a inscrição original."]],"endpoints"),
 kase("proportion","Proporção de Ael","Reproduza a cópia ampliada de Ael e explique a escala.",4,[["equal","A cópia mantém razões e sentido, não as dimensões absolutas."],["absolute","Toda linha deve manter o tamanho menor."],["shape","Ael passa a significar outro elemento."]],"equal"),
 kase("orientation","Orientação de Thal","Trace Thal nos sentidos ensinados e explique a verificação.",8,[["reverse","As linhas podem ser sempre invertidas."],["repair","Complete marcas autênticas faltantes."],["direction","Compare início e fim de cada segmento, preservando a inscrição real."]],"direction")
]);
export const RUNIC_S1_SPEC=Object.freeze({id:RUNIC_S1_EXAM,scope,questions,teacher:"Elias Runehart",teacherRoom:RUNIC_WORKSHOP_ROOM,room:RUNIC_WORKSHOP_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("library-guidance")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const validAnswer=(question,answer)=>question.options.some(o=>o.id===answer);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validRunicExamShape(record){
 if(record===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(record,Object.hasOwn(record??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(record.previousBest!==undefined&&(!record.previousBest?.submitted||Object.hasOwn(record.previousBest,"previousBest")||!validRunicExamShape(record.previousBest)||record.previousBest.attempt>=record.attempt))return false;
 if(record.version!==1||record.id!==RUNIC_S1_EXAM||!Number.isInteger(record.attempt)||record.attempt<1||record.attempt>999||!Array.isArray(record.answers)||record.answers.length>questions.length||!record.answers.every((answer,i)=>validAnswer(questions[i],answer))||!Array.isArray(record.steps)||record.steps.length!==3||!Array.isArray(record.errors)||record.errors.length!==3||typeof record.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=record.steps[i]===RUNIC_S1_CASES[i].actions.length,exists=record.steps[i]>0||record.errors[i]>0;
  if(!Number.isInteger(record.steps[i])||record.steps[i]<0||record.steps[i]>RUNIC_S1_CASES[i].actions.length||!Number.isInteger(record.errors[i])||record.errors[i]<0||record.errors[i]>10||exists&&(record.answers.length!==questions.length||i>0&&record.steps[i-1]!==RUNIC_S1_CASES[i-1].actions.length)||record.submitted&&!complete)return false;
 }
 return true;
}
export const validRunicExam=(r,f)=>validRunicExamShape(r)&&(r===undefined||ready(f));
const score=r=>({theory:10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice:r.steps.reduce((total,steps,i)=>total+(steps===RUNIC_S1_CASES[i].actions.length?Math.max(0,20-r.errors[i]*2):0),0)});
function grade(r){const points=score(r);return {...points,total:points.theory+points.practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneRunicExam(r,f){return r&&validRunicExam(r,f)?{...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],steps:[...r.previousBest.steps],errors:[...r.previousBest.errors]}}:{})}:undefined;}
export function runicExamGrade(r,f){const attempt=validRunicExam(r,f)?best(r):null;return attempt?grade(attempt):null;}
export function runicExamView(r,f){
 if(!ready(f)||!validRunicExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:runicExamGrade(r,f)};
 const question=questions[r.answers.length];
 if(question)return {available:true,state:"theory",question:{id:question.id,prompt:question.prompt,options:question.options},number:r.answers.length+1,total:questions.length};
 const index=RUNIC_S1_CASES.findIndex((c,i)=>r.steps[i]<c.actions.length);
 if(index<0)return {available:true,state:"return"};
 const c=RUNIC_S1_CASES[index],step=r.steps[index];
 return {available:true,state:"practice",index,number:index+1,total:3,step,stepsTotal:c.actions.length,title:c.title,brief:c.brief,caseId:c.id,next:c.actions[step],study:{spec:c.spec,index,step:Math.min(step,c.spec.patterns.length),total:c.spec.patterns.length}, ...(step<c.spec.patterns.length?{pattern:c.spec.patterns[step]}:{choices:c.options})};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===RUNIC_WORKSHOP_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===RUNIC_S1_SPEC.teacher&&a.actor.roomId===RUNIC_WORKSHOP_ROOM&&a.actor.personId==="faculty-elias-runehart"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Caligrafia Rúnica";
export function runicExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validRunicExam(r,f))return no(r,"A avaliação exige presença com Elias Runehart na Ateliê de Runas e Artes, no horário de Caligrafia Rúnica.");
 const v=runicExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:RUNIC_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:runicExamGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
export function runicExamPracticeAction(r,f,{room,actor,position,isBlocked,supervised=false,type="interact",points,answer}={}){
 const v=runicExamView(r,f);
 if(!supervised||v.state!=="practice"||room!==RUNIC_WORKSHOP_SECTOR||actor?.id!=="runic-replica-bench"||actor.roomId!==RUNIC_WORKSHOP_ROOM||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"A avaliação exige a bancada autorizada com Runehart no horário da disciplina.");
 const n=Math.ceil(Math.hypot(position.x-actor.x,position.z-actor.z)/.12);for(let i=1;i<=n;i++){const t=i/n;if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"O acesso à bancada está obstruído.");}
 const c=RUNIC_S1_CASES[v.index],error=(message,extra={})=>{const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message,...extra};};
 if(v.pattern){
  if(type!=="gesture")return no(r,"Trace o segmento na ardósia.",{gestureRequired:true,pattern:v.pattern});
  const {judged,precise}=judgeRunicStroke(v.pattern,points);if(!judged.ok||!precise)return error("Traço não registrado. Confira direção e proporção. Precisão: "+judged.score+"%.",{gestureRequired:true,pattern:v.pattern});
 }else{
  if(type!=="explain")return no(r,"Explique o procedimento verificado na ardósia.",{choices:c.options});
  if(!c.options.some(o=>o.id===answer))return no(r,"Opção indisponível.");
  if(answer!==c.correct)return error("A explicação não corresponde ao procedimento verificado. Reavalie o modelo.",{choices:c.options});
 }
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=runicExamView(record,f),finished=steps[v.index]===c.actions.length;
 return {changed:true,ok:true,record,message:finished?(after.state==="return"?"Três pranchas registradas. Retorne a Runehart para entregar a avaliação.":"Prancha registrada. Consulte a autorização da próxima."):"Traço verificado na ardósia. Continue a inscrição."};
}

// The final eight classes add a mandatory S1 submission and calendar
// gate. Earlier 15–20 receipts remain valid for already exported saves.
export const RUNIC_FINAL_IDS=Object.freeze(Array.from({length:8},(_,i)=>"y1_caligrafia_runica_"+(21+i)));
export function runicFinalAllowed(id,exam,facts){
 return !RUNIC_FINAL_IDS.includes(id)||Math.floor(((facts?.actionDay??2)-2)/7)+1>=17&&runicExamGrade(exam,facts)!==null;
}
export function runicFinalRecordsAuthorized(progress,exam,facts){
 return !RUNIC_FINAL_IDS.some(id=>(progress?.records?.[id]?.stage??0)>0)&&!progress?.runicWorkshop?.steps?.slice(27).some(n=>n>0)||runicFinalAllowed(RUNIC_FINAL_IDS[0],exam,facts);
}
export function recoverRunicFinal(progress,exam,facts){
 if(runicFinalRecordsAuthorized(progress,exam,facts))return progress;
 const records={...progress.records};for(const id of RUNIC_FINAL_IDS)delete records[id];
 return {...progress,records,...(progress.runicWorkshop?{runicWorkshop:{...progress.runicWorkshop,steps:progress.runicWorkshop.steps.slice(0,27)}}:{})};
}
