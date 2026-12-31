// Original supervised Defense examination, separate from practice receipts.
import {DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_S2_IDS,defenseLaterSpec} from "./defense-continuation.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
export const DEFENSE_S1_EXAM="y1_defesa_mistica_s1_exam";
const DEFENSE_SECTOR="academic-floor-3",DEFENSE_ROOM="sala_de_defesa";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_defesa_mistica_"+String(i+1).padStart(2,"0")));
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("source","y1_defesa_mistica_02","Uma peça vibra, produz um reflexo azul e desloca uma projeção ao redor do suporte. O reflexo azul representa o quê?",[["source","A fonte."],["manifestation","A manifestação."],["effect","O resultado final."]],"manifestation"),
 q("intensity","y1_defesa_mistica_09","Um pulso menor está dentro da faixa autorizada; o aro é estável. Qual conduta é proporcional?",[["increase","Elevar até a intensidade máxima."],["repeat","Repetir sem observar."],["stop","Encerrar ao alcançar estabilidade."]],"stop"),
 q("deflect","y1_defesa_mistica_11","O cristal permanece visível, mas termina lateralmente após a guarda. Qual ação foi demonstrada?",[["deflect","Desvio da trajetória."],["dissipate","Dissipação da emissão."],["clarus","Reconhecimento de contorno."]],"deflect"),
 q("recovery","y1_defesa_mistica_13","Uma tentativa não fecha o contorno. O alvo permanece intacto. Qual sequência é segura?",[["raise","Aumentar intensidade e insistir."],["recover","Interromper, rever a referência, repetir e conferir."],["leave","Mudar de alvo sem verificar."]],"recover")
]);
const pattern=(id,n)=>defenseLaterSpec(id).items[n].pattern;
const task=(fixture,kind,mark=false,pattern=null)=>Object.freeze({fixture,kind,actorId:"defense-exam-"+(mark?"mark-":"plate-")+fixture,...(pattern?{pattern}:{})});
const kase=(id,title,brief,items)=>Object.freeze({id,title,brief,items:Object.freeze(items),actions:Object.freeze(items.map(x=>x.actorId))});
export const DEFENSE_S1_CASES=Object.freeze([
 kase("object","Proteção isolada","Examine a referência B, proteja C com o contorno fechado já ensinado e confira da marca C.",[task("cue","inspect"),task("ward","protect",false,pattern(DEFENSE_OBJECT,1)),task("ward","check",true)]),
 kase("deflection","Contramedida de desvio","Desvie os pulsos A e C sem guia, preserve a referência B e confira o resultado da marca C.",[task("demo","deflect",false,pattern(DEFENSE_DEFLECT,1)),task("ward","deflect",false,pattern(DEFENSE_DEFLECT,1)),task("cue","inspect"),task("ward","check",true)]),
 kase("recovery","Recuperação e verificação","Interrompa o modelo instável A preparado por Voss; refaça a guarda em A sem guia e confira a posição segura.",[task("demo","interrupt"),task("demo","protect",false,pattern(DEFENSE_OBJECT,1)),task("demo","check",true)])
]);
export const DEFENSE_S1_SPEC=Object.freeze({id:DEFENSE_S1_EXAM,scope,questions,teacher:"Theron Voss",teacherRoom:DEFENSE_ROOM,room:DEFENSE_SECTOR});
export function defenseExamActors(layout){return [...layout.identify,...layout.marks].map((x,i)=>Object.freeze({...x,id:"defense-exam-"+(i<3?"plate-":"mark-")+x.fixture,kind:"defense-exam",label:(i<3?"Placa ":"Marca ")+({demo:"A",cue:"B",ward:"C"}[x.fixture])+" · avaliação de Voss"}));}
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("defense-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const validAnswer=(question,answer)=>question.options.some(o=>o.id===answer);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validDefenseExamShape(record){
 if(record===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(record,Object.hasOwn(record??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(record.previousBest!==undefined&&(!record.previousBest?.submitted||Object.hasOwn(record.previousBest,"previousBest")||!validDefenseExamShape(record.previousBest)||record.previousBest.attempt>=record.attempt))return false;
 if(record.version!==1||record.id!==DEFENSE_S1_EXAM||!Number.isInteger(record.attempt)||record.attempt<1||record.attempt>999||!Array.isArray(record.answers)||record.answers.length>questions.length||!record.answers.every((answer,i)=>validAnswer(questions[i],answer))||!Array.isArray(record.steps)||record.steps.length!==3||!Array.isArray(record.errors)||record.errors.length!==3||typeof record.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=record.steps[i]===DEFENSE_S1_CASES[i].actions.length,exists=record.steps[i]>0||record.errors[i]>0;
  if(!Number.isInteger(record.steps[i])||record.steps[i]<0||record.steps[i]>DEFENSE_S1_CASES[i].actions.length||!Number.isInteger(record.errors[i])||record.errors[i]<0||record.errors[i]>10||exists&&(record.answers.length!==questions.length||i>0&&record.steps[i-1]!==DEFENSE_S1_CASES[i-1].actions.length)||record.submitted&&!complete)return false;
 }
 return true;
}
export const validDefenseExam=(r,f)=>validDefenseExamShape(r)&&(r===undefined||ready(f));
const score=r=>({theory:10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice:r.steps.reduce((total,steps,i)=>total+(steps===DEFENSE_S1_CASES[i].actions.length?Math.max(0,20-r.errors[i]*2):0),0)});
function grade(r){const points=score(r);return {...points,total:points.theory+points.practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneDefenseExam(r,f){return r&&validDefenseExam(r,f)?{...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],steps:[...r.previousBest.steps],errors:[...r.previousBest.errors]}}:{})}:undefined;}
export function defenseExamGrade(r,f){const attempt=validDefenseExam(r,f)?best(r):null;return attempt?grade(attempt):null;}
export function defenseExamView(r,f){
 if(!ready(f)||!validDefenseExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:defenseExamGrade(r,f)};
 const question=questions[r.answers.length];
 if(question)return {available:true,state:"theory",question:{id:question.id,prompt:question.prompt,options:question.options},number:r.answers.length+1,total:questions.length};
 const index=DEFENSE_S1_CASES.findIndex((c,i)=>r.steps[i]<c.actions.length);
 if(index<0)return {available:true,state:"return"};
 const c=DEFENSE_S1_CASES[index],step=r.steps[index];
 return {available:true,state:"practice",index,number:index+1,total:3,step,stepsTotal:c.actions.length,title:c.title,brief:c.brief,caseId:c.id,next:c.actions[step],items:c.items};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===DEFENSE_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===DEFENSE_S1_SPEC.teacher&&a.actor.roomId===DEFENSE_ROOM&&a.actor.personId==="faculty-theron-voss"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Defesa Contra as Artes Místicas";
export function defenseExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validDefenseExam(r,f))return no(r,"A avaliação exige presença com Theron Voss na Sala de Defesa, no horário de Defesa Contra as Artes Místicas.");
 const v=defenseExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:DEFENSE_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:defenseExamGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
const within=(r,p)=>p.x>=r.minX+.10&&p.x<=r.maxX-.10&&p.z>=r.minZ+.10&&p.z<=r.maxZ-.10;
export function defenseExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,settled=false,supervised=false,type="interact",points=null}={}){
 const v=defenseExamView(r,f),actor=layout&&defenseExamActors(layout).find(a=>a.id===actorId),bounds=layout?.room;
 if(!supervised||v.state!=="practice"||!actor||bounds?.id!==DEFENSE_ROOM)return no(r,"A prática semestral não está disponível.");
 if(room!==DEFENSE_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||!within(bounds,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente da placa ou marca autorizada.");
 const dist=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(dist/.12);i++){const t=i/Math.ceil(dist/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede a avaliação.");}
 if(!settled)return no(r,"Aguarde o modelo didático estabilizar.");
 const c=DEFENSE_S1_CASES[v.index],task=c.items[v.step],error=(message,extra={})=>{const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message,...extra};};
 if(actorId!==v.next)return error("Esta placa ou marca não corresponde ao caso. Reveja a autorização de Voss; tentativa registrada.");
 if(task.pattern){
  if(type!=="gesture")return no(r,"Trace o gesto já estudado nesta placa.",{gestureRequired:true,pattern:task.pattern});
  const result=evaluateLessonGesture(task.pattern,points);
  if(!result.ok)return error(result.reason+" Precisão: "+result.score+"%. Sem alteração do alvo.",{gestureRequired:true,pattern:task.pattern});
 }else if(type!=="interact")return no(r,"Esta etapa exige observação física, sem conjurar.");
 if(task.kind==="check"&&actor.approach){const d=Math.hypot(position.x-actor.approach.x,position.z-actor.approach.z),n=Math.ceil(d/.14);for(let i=0;i<n;i++){const t=i/n;if(isBlocked(position.x+t*(actor.approach.x-position.x),position.z+t*(actor.approach.z-position.z)))return no(r,"A linha segura até o modelo está obstruída.");}}
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=defenseExamView(record,f),finished=steps[v.index]===c.actions.length;
 const message=finished?(after.state==="return"?"Três casos registrados. Retorne a Voss para entregar a prova.":"Caso registrado. Consulte a autorização do próximo caso."):(task.kind==="deflect"?"Observe a trajetória do pulso até estabilizar.":task.kind==="protect"?"Observe o contorno estabilizar sem alterar o objeto.":task.kind==="interrupt"?"Emissão interrompida. Reavalie a pista e repita.":"Observação física registrada.")+" "+c.brief;
 return {changed:true,ok:true,record,message,laterEffect:task.kind,fixture:task.fixture};
}

// Semester-two authorization is derived from the actual assessed record and school calendar, not a persisted boolean.
export function defenseS2Authorized(progress,exam,facts){
 return !DEFENSE_S2_IDS.some(id=>Object.hasOwn(progress?.records??{},id))||defenseS2Ready(exam,facts);
}
export function defenseS2Ready(exam,facts){return Number.isInteger(facts?.actionDay)&&Math.floor((facts.actionDay-2)/7)+1>=17&&!!defenseExamGrade(exam,facts);}
export function recoverDefenseS2(progress){const records={...progress.records},physical={...progress.defenseContinuation};for(const id of DEFENSE_S2_IDS){delete records[id];delete physical[defenseLaterSpec(id).key];}return {...progress,records,...(progress.defenseContinuation?{defenseContinuation:physical}:{})};}
