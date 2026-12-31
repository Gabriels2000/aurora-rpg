// Original S2 assessment, exclusively canonical lessons 15–28. Sealed
// training models, symbolic marks, no real preparations or medicinal claims.
import {POTION_ACTORS as A,POTION_ROOM,POTION_SECTOR} from "./potion-lab.js";
import {potionExamGrade} from "./year1-potion-exam.js";
import {potionLateSpec,potionLateVisual,potionLateGate} from "./potion-late-lessons.js";
export const POTION_S2_EXAM="y1_pocoes_s2_exam";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_pocoes_"+String(i+15).padStart(2,"0")));
const opts=a=>Object.freeze(a.map(([id,label])=>Object.freeze({id,label})));
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:opts(options),correct});
const questions=Object.freeze([
 question("divergence","y1_pocoes_15","O modelo apresenta um padrão irregular incompatível com a ficha. O que pode ser registrado?",[["cause","Uma causa específica da divergência."],["mismatch","A incompatibilidade observada; a causa permanece indeterminada."],["fine","Adequação por permanecer luminoso."]],"mismatch"),
 question("independent","y1_pocoes_21","O padrão A foi conferido, mas B ainda não foi observado. Qual comparação é sustentada?",[["separate","Registrar A separadamente e examinar B antes da comparação."],["equal","A confirma automaticamente B."],["predict","O padrão de B pode ser inferido da cor de A."]],"separate"),
 question("counter","y1_pocoes_24","O seletor apresenta duas marcas enquanto a ficha revisada aponta uma. Qual registro final é válido?",[["round","Arredondar a leitura sem nova conferência."],["discard","Apagar a divergência quando o seletor mudar."],["correct","Preservar a divergência, corrigir no simulador e conferir a marca atual."]],"correct"),
 question("revision","y1_pocoes_28","A ficha atual pede B–A, mas a ficha arquivada registrava A–B. Qual instrução orienta a execução?",[["current","A revisão atual, com recipientes separados e retorno ao repouso."],["old","A ordem da ficha arquivada."],["end","O efeito final torna a ordem dispensável."]],"current")
]);
const kase=(id,lesson,title,brief,explanation)=>Object.freeze({id,lesson,title,brief,actions:Object.freeze(potionLateSpec(lesson).actions.map(k=>A[k])),explanation});
// Distinct independent exam records over the actual taught inert fixtures.
// Use the exact world state transformations of supervised lessons, not a
// synthetic counter detached from the rendered apparatus or a real formula.
export const POTION_S2_CASES=Object.freeze([
 kase("safety","y1_pocoes_26","Divergência e interrupção","Compare a incompatibilidade programada com a ficha, interrompa, confira o repouso, consulte o feedback, demonstre a correção, confira novamente e restaure.",
 question("safety-why","y1_pocoes_26","Que registro documenta a resposta ao desvio?",[["erase","Eliminar o primeiro registro depois da correção."],["retain","Conservar desvio e correção como duas verificações distintas."],["cause","Registrar uma causa que o modelo não demonstra."]],"retain")),
 kase("scale","y1_pocoes_24","Escala revisada · correção simbólica","Leia a marca de referência, observe as duas marcas programadas, corrija pela interface reversível para uma e confira a nova leitura. Arquive o contraste sem doses reais.",
 question("scale-why","y1_pocoes_24","A leitura corrigida demonstra o quê?",[["trace","Somente a correspondência do contador com a marca de referência."],["quantity","Uma quantidade real segura de substância."],["guess","Que a leitura anterior deve ser apagada."]],"trace")),
 kase("revision","y1_pocoes_28","Sequência B–A · verificação e restauração","Respeite a ficha revisada B–A; use dois suportes separados, confira o resultado, desative o modelo, confirme o repouso e devolva A e B lacrados.",
 question("revision-why","y1_pocoes_28","O resultado visual ficou de acordo com a ficha. O que ainda sustenta o domínio?",[["visual","Somente o aspecto final confirma toda a execução."],["none","A ficha dispensa o retorno dos exemplares."],["complete","Ordem, leitura independente e retorno ao estado seguro conferidos."]],"complete"))
]);
export const POTION_S2_SPEC=Object.freeze({id:POTION_S2_EXAM,scope,questions,teacher:"Dorian Ashcombe",teacherRoom:POTION_ROOM,room:POTION_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const week=f=>Math.floor(((f?.actionDay??2)-2)/7)+1;
export const potionS2ExamFacts=(facts,s1)=>({...facts,potionS1Valid:potionLateGate(facts?.actionDay,potionExamGrade(s1,facts))});
const ready=f=>f?.potionS1Valid===true&&f?.registered===true&&f.accessEvents?.includes("botany-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&week(f)>=31;
const validAnswer=(q,a)=>q.options.some(o=>o.id===a);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validPotionS2ExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","explanations","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validPotionS2ExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==POTION_S2_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>4||!r.answers.every((a,i)=>validAnswer(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||!Array.isArray(r.explanations)||r.explanations.length>3||!r.explanations.every((a,i)=>validAnswer(POTION_S2_CASES[i].explanation,a))||typeof r.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=r.steps[i]===POTION_S2_CASES[i].actions.length,exists=r.steps[i]>0||r.errors[i]>0;
  if(!Number.isInteger(r.steps[i])||r.steps[i]<0||r.steps[i]>POTION_S2_CASES[i].actions.length||!Number.isInteger(r.errors[i])||r.errors[i]<0||r.errors[i]>10||exists&&(r.answers.length!==4||i>0&&(r.steps[i-1]!==POTION_S2_CASES[i-1].actions.length||r.explanations.length<i))||r.explanations.length>i&&!complete||r.submitted&&(!complete||r.explanations.length!==3))return false;
 }
 return true;
}
export const validPotionS2Exam=(r,f)=>validPotionS2ExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((sum,n,i)=>sum+(n===POTION_S2_CASES[i].actions.length?Math.max(0,15-2*r.errors[i])+(r.explanations[i]===POTION_S2_CASES[i].explanation.correct?5:0):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
const copy=r=>({...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],explanations:[...r.explanations]});
export const clonePotionS2Exam=(r,f)=>r&&validPotionS2Exam(r,f)?{...copy(r),...(r.previousBest?{previousBest:copy(r.previousBest)}:{})}:undefined;
export function potionS2ExamGrade(r,f){const attempt=validPotionS2Exam(r,f)?best(r):null;return attempt?grade(attempt):null;}
function visual(index,step){
 const c=POTION_S2_CASES[index];
 // Existing simulation renderer consumes the lesson key to select its
 // symbolic pattern. Exam identity is carried separately; the runtime must
 // route actions to the exam record rather than lesson progress.
 return {lesson:c.lesson,examId:POTION_S2_EXAM,index,step,...potionLateVisual(c.lesson,step)};
}
export function potionS2ExamView(r,f){
 if(!ready(f)||!validPotionS2Exam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:week(f)<31,awaitingS1:f?.potionS1Valid!==true};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){const attempt=best(r),review=[...attempt.answers.flatMap((a,i)=>a===questions[i].correct?[]:[questions[i].lesson]),...POTION_S2_CASES.flatMap((c,i)=>attempt.errors[i]||attempt.explanations[i]!==c.explanation.correct?[c.title]:[])];return {available:true,state:"graded",grade:potionS2ExamGrade(r,f),feedback:review.length?"Reveja: "+review.join("; ")+".":"Teoria, execução e explicação dos três casos demonstradas."};}
 const q=questions[r.answers.length];if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:4};
 const index=r.explanations.length;if(index===3)return {available:true,state:"return"};
 const c=POTION_S2_CASES[index],step=r.steps[index];
 if(step===c.actions.length){const q=c.explanation;return {available:true,state:"explain",index,number:index+1,title:c.title,question:{id:q.id,prompt:q.prompt,options:q.options},visual:visual(index,step)};}
 return {available:true,state:"practice",index,number:index+1,total:3,title:c.title,brief:c.brief,step,stepsTotal:c.actions.length,next:c.actions[step],visual:visual(index,step)};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===POTION_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===POTION_S2_SPEC.teacher&&a.actor.roomId===POTION_ROOM&&a.actor.personId==="faculty-dorian-ashcombe"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Poções";
export function potionS2ExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validPotionS2Exam(r,f))return no(r,"A avaliação exige presença com Dorian Ashcombe no Laboratório de Poções, durante a aula autorizada.");
 const v=potionS2ExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:POTION_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],explanations:[],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="explain"&&v.state==="explain"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,explanations:[...r.explanations,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:potionS2ExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const within=(r,p)=>p.x>=r.minX+.10&&p.x<=r.maxX-.10&&p.z>=r.minZ+.10&&p.z<=r.maxZ-.10;
export function potionS2ExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked}={}){
 const v=potionS2ExamView(r,f),actor=layout?.actors.find(a=>a.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!actor||bounds?.id!==POTION_ROOM)return no(r,"A prática semestral não está disponível; consulte Ashcombe.");
 if(room!==POTION_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||!Number.isFinite(position.y??0)||Math.abs(position.y??0)>.20||!within(bounds,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente do instrumento autorizado.");
 const dist=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(dist/.12);i++){const t=i/Math.ceil(dist/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede a avaliação.");}
 const c=POTION_S2_CASES[v.index];
 if(actorId!==v.next){if(actorId===A.card&&v.step>0)return {changed:false,ok:true,record:r,message:c.brief};const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message:"A ação diverge da ficha autorizada. Corrija o procedimento; tentativa registrada."};}
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=potionS2ExamView(record,f);
 return {changed:true,ok:true,record,message:after.state==="explain"?"Caso registrado e instrumentos em repouso. Retorne a Ashcombe e explique o procedimento, sem gabarito.":"Ação registrada. "+c.brief,visual:after.visual};
}
