// Original silent visual examination shared by Bellamy's two semesters.
// Canonical IDs and scope, physical proximity, independent grades.
import {VISUAL_RHYTHM_ROOM,VISUAL_RHYTHM_SECTOR,RHYTHM_ACTORS,rhythmGlyph} from "./visual-rhythm-practice.js";
export function createRhythmExam(spec,questions,cases,{week,extraReady=()=>true,feedback}){
const ready=f=>extraReady(f)&&f?.registered===true&&f.accessEvents?.includes("library-guidance")&&spec.scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=week;
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const validOption=(q,id)=>q.options.some(o=>o.id===id);
const validMistakes=m=>Number.isInteger(m)&&m>=0&&m<=20;
const symbols=Object.keys(RHYTHM_ACTORS).filter(k=>k!=="panel");
const validRecord=(r,c,complete=false)=>exact(r,["started","tokens","mistakes"])&&typeof r.started==="boolean"&&Array.isArray(r.tokens)&&r.tokens.length<=c.expected.length&&r.tokens.every((t,i)=>t===c.expected[i])&&validMistakes(r.mistakes)&&(r.started||r.tokens.length===0&&r.mistakes===0)&&(!complete||r.started&&r.tokens.length===c.expected.length);
const freshCase=()=>({started:false,tokens:[],mistakes:0});
function validRhythmExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","cases","current","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validRhythmExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===spec.id&&Number.isInteger(r.attempt)&&r.attempt>0&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=4&&r.answers.every((a,i)=>validOption(questions[i],a))&&Array.isArray(r.cases)&&r.cases.length<=3&&r.cases.every((c,i)=>validRecord(c,cases[i],true))&&(r.cases.length===3?r.current===null:validRecord(r.current,cases[r.cases.length]))&&(!(r.current?.started||r.cases.length)||r.answers.length===4)&&typeof r.submitted==="boolean"&&(!r.submitted||r.cases.length===3&&r.answers.length===4);
}
const validRhythmExam=(r,f)=>validRhythmExamShape(r)&&(r===undefined||ready(f));
const score=r=>{const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.cases.reduce((n,c)=>n+Math.max(0,20-2*c.mistakes),0);return {theory,practice,total:theory+practice,attempt:r.attempt};};
const best=r=>{if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&score(old).total>=score(r).total)return old;const {previousBest,...current}=r;return current;};
const cloneRhythmExam=(r,f)=>r&&validRhythmExam(r,f)?structuredClone(r):undefined;
const rhythmExamGrade=(r,f)=>{const b=validRhythmExam(r,f)?best(r):null;return b?score(b):null;};
function rhythmExamView(r,f){
 if(!ready(f)||!validRhythmExam(r,f))return {available:false,missing:spec.scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<week};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:rhythmExamGrade(r,f),feedback};
 const question=questions[r.answers.length];if(question)return {available:true,state:"theory",number:r.answers.length+1,total:4,question:{id:question.id,prompt:question.prompt,options:question.options}};
 const c=cases[r.cases.length];if(!c)return {available:true,state:"return"};
 const {started,tokens,mistakes}=r.current;
 return {available:true,state:"practice",number:r.cases.length+1,total:3,title:c.title,task:{mode:c.mode,clue:c.clue,source:[...c.source],labels:c.labels??null},record:[...tokens],filled:tokens.length,length:c.expected.length,mistakes,phase:!started?"prepare":tokens.length===c.expected.length?"verify":"select"};
}
const no=(r,message)=>({changed:false,ok:false,record:r,message});
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===VISUAL_RHYTHM_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label==="Lucien Bellamy"&&a.actor.roomId===VISUAL_RHYTHM_ROOM&&a.actor.personId==="faculty-lucien-bellamy"&&a.actor.id==="school-citizen-"+a.actor.personId;
function rhythmExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validRhythmExam(r,f))return no(r,"A avaliação exige Bellamy presente no Ateliê, no horário de Música Arcana.");
 const v=rhythmExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:spec.id,attempt:(r?.attempt??0)+1,answers:[],cases:[],current:freshCase(),submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&v.question.id===a.question&&validOption(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:rhythmExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
function rhythmExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked}={}){
 const v=rhythmExamView(r,f),a=layout?.actors?.find(x=>x.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!a||bounds?.id!==VISUAL_RHYTHM_ROOM)return no(r,"A prática semestral ainda não está disponível.");
 if(room!==VISUAL_RHYTHM_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||position.x<bounds.minX+.12||position.x>bounds.maxX-.12||position.z<bounds.minZ+.12||position.z>bounds.maxZ-.12||Math.hypot(position.x-a.x,position.z-a.z)>a.radius+.025||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente da régua ou ficha de Bellamy.");
 const d=Math.hypot(position.x-a.x,position.z-a.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(a.x-position.x),position.z+t*(a.z-position.z)))return no(r,"Há um obstáculo entre você e a ficha.");}
 const c=cases[r.cases.length],current=r.current;
 if(a.key==="panel"){
  if(v.phase==="prepare")return {changed:true,ok:true,record:{...r,current:{...current,started:true}},message:v.task.clue+" · "+v.task.source.map((symbol,i)=>(v.task.labels?v.task.labels[i]+":":"")+rhythmGlyph(symbol)).join(" ")};
  if(v.phase==="verify"){const completed=[...r.cases,current];return {changed:true,ok:true,record:{...r,cases:completed,current:completed.length===3?null:freshCase()},message:completed.length===3?"Três pautas registradas. Retorne a Bellamy para entregar.":"Registro conferido. Abra a próxima pauta."};}
  return {changed:false,ok:true,record:r,message:v.task.clue+" · Confira a casa atual. A ordem é o critério."};
 }
 if(!symbols.includes(a.key)||v.phase!=="select")return no(r,"Abra ou confirme o painel antes de selecionar fichas.");
 if(a.key!==c.expected[current.tokens.length]){const mistakes=Math.min(20,current.mistakes+1);return {changed:mistakes!==current.mistakes,ok:false,record:{...r,current:{...current,mistakes}},message:"A ficha não corresponde à regra. Corrija a casa atual; a tentativa será considerada na nota."};}
 return {changed:true,ok:true,record:{...r,current:{...current,tokens:[...current.tokens,a.key]}},message:"Ficha registrada. Continue na ordem indicada."};
}

 return Object.freeze({validRhythmExamShape,validRhythmExam,cloneRhythmExam,rhythmExamGrade,rhythmExamView,rhythmExamTeacherAction,rhythmExamPracticeAction});
}
