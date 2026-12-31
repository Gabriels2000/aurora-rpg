// Shared evaluator for Thorne's distinct semester records. Same physical
// actor/range/gesture validation, state-driven 3D shapes, independent grades.
import {TRANSFIG_ACTORS as A,TRANSFIG_SECTOR,TRANSFIG_ROOM,TRANSFIG_PRECISION_PATTERN} from "./transfiguration-practice.js";
import {GESTURE_PATTERNS,evaluateLessonGesture} from "./lesson-gesture.js";
export function createTransfigurationExam(spec,cases,{week,extraReady=()=>true}){
 const {scope,questions}=spec;
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>extraReady(f)&&f?.registered===true&&f.accessEvents?.includes("orientation-first-year")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=week;
const validAnswer=(question,answer)=>question.options.some(o=>o.id===answer);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
function validTransfigurationExamShape(record){
 if(record===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(record,Object.hasOwn(record??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(record.previousBest!==undefined&&(!record.previousBest?.submitted||Object.hasOwn(record.previousBest,"previousBest")||!validTransfigurationExamShape(record.previousBest)||record.previousBest.attempt>=record.attempt))return false;
 if(record.version!==1||record.id!==spec.id||!Number.isInteger(record.attempt)||record.attempt<1||record.attempt>999||!Array.isArray(record.answers)||record.answers.length>questions.length||!record.answers.every((answer,i)=>validAnswer(questions[i],answer))||!Array.isArray(record.steps)||record.steps.length!==3||!Array.isArray(record.errors)||record.errors.length!==3||typeof record.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=record.steps[i]===cases[i].actions.length,exists=record.steps[i]>0||record.errors[i]>0;
  if(!Number.isInteger(record.steps[i])||record.steps[i]<0||record.steps[i]>cases[i].actions.length||!Number.isInteger(record.errors[i])||record.errors[i]<0||record.errors[i]>10||exists&&(record.answers.length!==questions.length||i>0&&record.steps[i-1]!==cases[i-1].actions.length)||record.submitted&&!complete)return false;
 }
 return true;
}
const validTransfigurationExam=(r,f)=>validTransfigurationExamShape(r)&&(r===undefined||ready(f));
const score=r=>({theory:10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice:r.steps.reduce((total,steps,i)=>total+(steps===cases[i].actions.length?Math.max(0,20-r.errors[i]*2):0),0)});
function grade(r){const points=score(r);return {...points,total:points.theory+points.practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
function cloneTransfigurationExam(r,f){return r&&validTransfigurationExam(r,f)?{...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],steps:[...r.previousBest.steps],errors:[...r.previousBest.errors]}}:{})}:undefined;}
function transfigurationExamGrade(r,f){const attempt=validTransfigurationExam(r,f)?best(r):null;return attempt?grade(attempt):null;}
function visual(c,step){
 const v={shapes:{a:"square",b:"square"},pigments:{a:"natural",b:"natural"},paperState:"flat",tokenState:"small-circle"};
 for(let i=1;i<=step;i++){const o=c.operations[i];if(!o)continue;if(o.target==="paper")v.paperState=o.to;else if(o.target==="token")v.tokenState=o.to;else v.shapes[o.target]=o.to;}
 return v;
}
function transfigurationExamView(r,f){
 if(!ready(f)||!validTransfigurationExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<week};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:transfigurationExamGrade(r,f)};
 const question=questions[r.answers.length];
 if(question)return {available:true,state:"theory",question:{id:question.id,prompt:question.prompt,options:question.options},number:r.answers.length+1,total:questions.length};
 const index=cases.findIndex((c,i)=>r.steps[i]<c.actions.length);
 if(index<0)return {available:true,state:"return"};
 const c=cases[index],step=r.steps[index];
 return {available:true,state:"practice",index,number:index+1,total:3,step,stepsTotal:c.actions.length,title:c.title,brief:c.brief,caseId:c.id,next:c.actions[step],visual:visual(c,step)};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===TRANSFIG_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===spec.teacher&&a.actor.roomId===TRANSFIG_ROOM&&a.actor.personId==="faculty-eveline-thorne"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Transfiguração";
function transfigurationExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validTransfigurationExam(r,f))return no(r,"A avaliação exige presença com Eveline Thorne na Sala de Demonstrações, no horário de Transfiguração.");
 const v=transfigurationExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:spec.id,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:transfigurationExamGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
const within=(r,p)=>p.x>=r.minX+.10&&p.x<=r.maxX-.10&&p.z>=r.minZ+.10&&p.z<=r.maxZ-.10;
function transfigurationExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,animating=false,type="interact",points=null}={}){
 const v=transfigurationExamView(r,f),actor=layout?.actors.find(a=>a.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!actor||bounds?.id!==TRANSFIG_ROOM)return no(r,"A prática semestral não está disponível.");
 if(room!==TRANSFIG_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||!within(bounds,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente do alvo autorizado.");
 const dist=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(dist/.12);i++){const t=i/Math.ceil(dist/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede a avaliação.");}
 if(animating)return no(r,"Aguarde a alteração ou reversão terminar.");
 const c=cases[v.index],operation=c.operations[v.step+1],error=(message,extra={})=>{const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message,...extra};};
 if(actorId!==v.next){
  // Re-reading the authorized folio is an accessibility aid, not a scored action.
  if(actorId===A.card&&v.step>0)return {changed:false,ok:true,record:r,message:c.brief};
  return error("A escolha não corresponde à ordem ou ao alvo da ficha. Reavalie o enunciado; tentativa registrada.");
 }
 if(operation?.gesture){
  const base=typeof operation.gesture==="string"?GESTURE_PATTERNS[operation.gesture]:TRANSFIG_PRECISION_PATTERN;
  if(!base)return no(r,"O modelo autorizado não está disponível.");
  const pattern=typeof operation.gesture==="string"?{...base,heading:"Eveline Thorne · avaliação prática",instruction:"Trace no próprio alvo autorizado; o contorno só muda após verificação."}:base;
  if(type!=="gesture")return no(r,"Trace o gesto de precisão nesta ficha.",{gestureRequired:true,pattern});
  const result=evaluateLessonGesture(pattern,points);
  if(!result.ok)return error(result.reason+" Precisão: "+result.score+"%.",{gestureRequired:true,pattern});
 }else if(type!=="interact")return no(r,"Esta interação não exige traçado.");
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=transfigurationExamView(record,f),finished=steps[v.index]===c.actions.length;
 const action=operation?.action??(v.step===0?"inspect":"observe");
 const message=finished?(after.state==="return"?"Três casos registrados. Retorne a Thorne para entregar a prova.":"Caso registrado sem gabarito. Leia a autorização do próximo caso."):(action==="apply"?"Observe a alteração até estabilizar. ":action==="restore"?"Observe a reversão até terminar. ":"Observação registrada. ")+c.brief;
 // The world renders the actual saved exam state, not a lesson receipt. A
 // completed case always ends in the neutral state.
 return {changed:true,ok:true,record,message,action,target:operation?.target,property:operation?.property,from:operation?.from,to:operation?.to,view:after.visual??visual(c,c.actions.length)};
}

 return Object.freeze({validTransfigurationExamShape,validTransfigurationExam,cloneTransfigurationExam,transfigurationExamGrade,transfigurationExamView,transfigurationExamTeacherAction,transfigurationExamPracticeAction});
}
