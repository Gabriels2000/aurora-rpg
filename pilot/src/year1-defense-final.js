// Original supervised Defense examination, separate from practice receipts.
import {DEFENSE_S2_IDS,defenseLaterSpec} from "./defense-continuation.js";
import {defenseExamActors,defenseS2Ready} from "./year1-defense-exam.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
export const DEFENSE_S2_EXAM="y1_defesa_mistica_s2_exam";
const DEFENSE_SECTOR="academic-floor-3",DEFENSE_ROOM="sala_de_defesa";
const scope=DEFENSE_S2_IDS;
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("wind","y1_defesa_mistica_21","O pulso de ar chega à guarda autorizada. Qual resposta é proporcional?",[["counter","Dirigir uma rajada ao colega."],["deflect","Desviar o pulso no próprio modelo."],["increase","Aumentar a intensidade da fonte."]],"deflect"),
 q("motus","y1_defesa_mistica_22","A ficha está autorizada, mas o trajeto atravessa a referência neutra. O que fazer?",[["move","Mover todas as peças juntas."],["force","Elevar a intensidade para passar."],["stop","Interromper e conferir uma rota curta autorizada."]],"stop"),
 q("team","y1_defesa_mistica_24","Na prática coordenada, que funções cabem aos alunos?",[["observe","Um observa, outro protege a placa; ambos conferem."],["attack","Um ataca o colega enquanto o outro aprende."],["unassigned","Cada um altera o alvo que encontrar."]],"observe"),
 q("recover","y1_defesa_mistica_27","O suporte ficou desalinhado. Qual resultado demonstra recuperação?",[["ignore","Ignorar o desalinhamento."],["restore","Interromper, restaurar e confirmar a referência."],["amplify","Amplificar para evitar a falha."]],"restore")
]);
const pattern=(lesson,step)=>defenseLaterSpec("y1_defesa_mistica_"+lesson).items[step].pattern;
const task=(fixture,kind,mark=false,pattern=null)=>Object.freeze({fixture,kind,actorId:"defense-exam-"+(mark?"mark-":"plate-")+fixture,...(pattern?{pattern}:{})});
const kase=(id,title,brief,items)=>Object.freeze({id,title,brief,items:Object.freeze(items),actions:Object.freeze(items.map(x=>x.actorId))});
export const DEFENSE_S2_CASES=Object.freeze([
 kase("s2-move","Proteção e deslocamento limitado","Proteja C; desloque apenas a ficha A pela rota indicada e confira da marca A.",[task("ward","protect",false,pattern(22,0)),task("demo","move"),task("demo","check",true)]),
 kase("s2-illusion","Referência e contramedida","Observe B, desfaça apenas a representação A, confirme da marca A.",[task("cue","inspect"),task("demo","dispel"),task("demo","check",true)]),
 kase("s2-recover","Interrupção, estabilização e retorno","Interrompa A, restaure C, aplique o contorno de ajuste ensinado em A e confira da marca C.",[task("demo","interrupt"),task("ward","restore"),task("demo","stabilize",false,pattern(26,1)),task("ward","check",true)])
]);
export const DEFENSE_S2_SPEC=Object.freeze({id:DEFENSE_S2_EXAM,scope,questions,teacher:"Theron Voss",teacherRoom:DEFENSE_ROOM,room:DEFENSE_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("defense-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31&&defenseS2Ready(f.defenseS1,f);
const validAnswer=(question,answer)=>question.options.some(o=>o.id===answer);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validDefenseFinalShape(record){
 if(record===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(record,Object.hasOwn(record??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(record.previousBest!==undefined&&(!record.previousBest?.submitted||Object.hasOwn(record.previousBest,"previousBest")||!validDefenseFinalShape(record.previousBest)||record.previousBest.attempt>=record.attempt))return false;
 if(record.version!==1||record.id!==DEFENSE_S2_EXAM||!Number.isInteger(record.attempt)||record.attempt<1||record.attempt>999||!Array.isArray(record.answers)||record.answers.length>questions.length||!record.answers.every((answer,i)=>validAnswer(questions[i],answer))||!Array.isArray(record.steps)||record.steps.length!==3||!Array.isArray(record.errors)||record.errors.length!==3||typeof record.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=record.steps[i]===DEFENSE_S2_CASES[i].actions.length,exists=record.steps[i]>0||record.errors[i]>0;
  if(!Number.isInteger(record.steps[i])||record.steps[i]<0||record.steps[i]>DEFENSE_S2_CASES[i].actions.length||!Number.isInteger(record.errors[i])||record.errors[i]<0||record.errors[i]>10||exists&&(record.answers.length!==questions.length||i>0&&record.steps[i-1]!==DEFENSE_S2_CASES[i-1].actions.length)||record.submitted&&!complete)return false;
 }
 return true;
}
export const validDefenseFinal=(r,f)=>validDefenseFinalShape(r)&&(r===undefined||ready(f));
const score=r=>({theory:10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice:r.steps.reduce((total,steps,i)=>total+(steps===DEFENSE_S2_CASES[i].actions.length?Math.max(0,20-r.errors[i]*2):0),0)});
function grade(r){const points=score(r);return {...points,total:points.theory+points.practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneDefenseFinal(r,f){return r&&validDefenseFinal(r,f)?{...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],steps:[...r.previousBest.steps],errors:[...r.previousBest.errors]}}:{})}:undefined;}
export function defenseFinalGrade(r,f){const attempt=validDefenseFinal(r,f)?best(r):null;return attempt?grade(attempt):null;}
export function defenseFinalView(r,f){
 if(!ready(f)||!validDefenseFinal(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:defenseFinalGrade(r,f)};
 const question=questions[r.answers.length];
 if(question)return {available:true,state:"theory",question:{id:question.id,prompt:question.prompt,options:question.options},number:r.answers.length+1,total:questions.length};
 const index=DEFENSE_S2_CASES.findIndex((c,i)=>r.steps[i]<c.actions.length);
 if(index<0)return {available:true,state:"return"};
 const c=DEFENSE_S2_CASES[index],step=r.steps[index];
 return {available:true,state:"practice",index,number:index+1,total:3,step,stepsTotal:c.actions.length,title:c.title,brief:c.brief,caseId:c.id,next:c.actions[step],items:c.items};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===DEFENSE_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===DEFENSE_S2_SPEC.teacher&&a.actor.roomId===DEFENSE_ROOM&&a.actor.personId==="faculty-theron-voss"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Defesa Contra as Artes Místicas";
export function defenseFinalTeacherAction(r,f,a){
 if(!teacher(a,f)||!validDefenseFinal(r,f))return no(r,"A avaliação exige presença com Theron Voss na Sala de Defesa, no horário de Defesa Contra as Artes Místicas.");
 const v=defenseFinalView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:DEFENSE_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:defenseFinalGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
const within=(r,p)=>p.x>=r.minX+.10&&p.x<=r.maxX-.10&&p.z>=r.minZ+.10&&p.z<=r.maxZ-.10;
export function defenseFinalPracticeAction(r,f,{actorId,room,position,layout,isBlocked,settled=false,supervised=false,type="interact",points=null}={}){
 const v=defenseFinalView(r,f),actor=layout&&defenseExamActors(layout).find(a=>a.id===actorId),bounds=layout?.room;
 if(!supervised||v.state!=="practice"||!actor||bounds?.id!==DEFENSE_ROOM)return no(r,"A prática semestral não está disponível.");
 if(room!==DEFENSE_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||!within(bounds,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente da placa ou marca autorizada.");
 const dist=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(dist/.12);i++){const t=i/Math.ceil(dist/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede a avaliação.");}
 if(!settled)return no(r,"Aguarde o modelo didático estabilizar.");
 const c=DEFENSE_S2_CASES[v.index],task=c.items[v.step],error=(message,extra={})=>{const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message,...extra};};
 if(actorId!==v.next)return error("Esta placa ou marca não corresponde ao caso. Reveja a autorização de Voss; tentativa registrada.");
 if(task.pattern){
  if(type!=="gesture")return no(r,"Trace o gesto já estudado nesta placa.",{gestureRequired:true,pattern:task.pattern});
  const result=evaluateLessonGesture(task.pattern,points);
  if(!result.ok)return error(result.reason+" Precisão: "+result.score+"%. Sem alteração do alvo.",{gestureRequired:true,pattern:task.pattern});
 }else if(type!=="interact")return no(r,"Esta etapa exige observação física, sem conjurar.");
 if(task.kind==="check"&&actor.approach){const d=Math.hypot(position.x-actor.approach.x,position.z-actor.approach.z),n=Math.ceil(d/.14);for(let i=0;i<n;i++){const t=i/n;if(isBlocked(position.x+t*(actor.approach.x-position.x),position.z+t*(actor.approach.z-position.z)))return no(r,"A linha segura até o modelo está obstruída.");}}
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=defenseFinalView(record,f),finished=steps[v.index]===c.actions.length;
 const message=finished?(after.state==="return"?"Três casos registrados. Retorne a Voss para entregar a prova.":"Caso registrado. Consulte a autorização do próximo caso."):(task.kind==="deflect"?"Observe a trajetória do pulso até estabilizar.":task.kind==="protect"?"Observe o contorno estabilizar sem alterar o objeto.":task.kind==="interrupt"?"Emissão interrompida. Reavalie a pista e repita.":"Observação física registrada.")+" "+c.brief;
 return {changed:true,ok:true,record,message,laterEffect:task.kind,fixture:task.fixture};
}
