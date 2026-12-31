// Original S1 assessment, exclusively canonical lessons 01–14. Sealed
// training models, symbolic marks, no real preparations or medicinal claims.
import {POTION_ACTORS as A,POTION_ROOM,POTION_SECTOR} from "./potion-lab.js";
export const POTION_S1_EXAM="y1_pocoes_s1_exam";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_pocoes_"+String(i+1).padStart(2,"0")));
const opts=a=>Object.freeze(a.map(([id,label])=>Object.freeze({id,label})));
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:opts(options),correct});
const questions=Object.freeze([
 question("identity","y1_pocoes_03","Uma réplica exibe círculo azul e etiqueta B. Qual registro é sustentado pelo índice estudado?",[["identity","Bruma confirmada pela letra."],["divergence","Há divergência; separar o recipiente fechado e registrar."],["color","Orvalina confirmada pela cor."]],"divergence"),
 question("source","y1_pocoes_05","A ficha de Margarida Solar contém o disco, mas não documenta efeito específico. Qual conclusão é legítima?",[["identity","Identidade consultada; efeito específico não confirmado."],["effect","Efeito confirmado pela cor do disco."],["mix","Composição inferida pelo nome."]],"identity"),
 question("independent","y1_pocoes_08","O contador de ciclos coincide com a ficha, mas a faixa simbólica está divergente. Qual informação fica registrada?",[["pass","Correspondência completa do simulador."],["heat","A faixa pode ser corrigida com calor real."],["cycles","Somente a contagem coincide; faixa divergente."]],"cycles"),
 question("appearance","y1_pocoes_11","A superfície do modelo de Limpeza Encantada tornou-se translúcida. O que foi comprovado?",[["clear","A mudança de aparência do alvo didático."],["safe","Pureza ou segurança para ingestão."],["recipe","Composição da poção e efeito em pessoas."]],"clear")
]);
const kase=(id,title,brief,actions,explanation)=>Object.freeze({id,title,brief,actions:Object.freeze(actions),explanation});
// Drill 1 reuses sealed symbols and the reverse-order reading from lessons
// 06/13; drill 2 reuses the analogue dial and abstract ratio; drill 3 uses
// the closed clarity model and restores its condition. No unseen content.
export const POTION_S1_CASES=Object.freeze([
 kase("revision","Ficha revisada · ordem A–B","A ficha atual pede A antes de B. Posicione os exemplares fechados nos dois suportes, confira o indicador, devolva B antes de A e arquive.",
  [A.card,A.a,A.pot,A.b,A.pot,A.gauge,A.pot,A.b,A.pot,A.a,A.card],question("revision-why","y1_pocoes_13","Por que a ordem A–B foi adotada nesta execução?",[["color","A cor de A é sempre prioritária."],["revision","A revisão atual da ficha determina a ordem; a anterior não prevalece."],["habit","B não pode ocupar o primeiro suporte em nenhum exercício."]],"revision")),
 kase("ratio","Proporções simbólicas · B antes de A","Nesta ficha, registre B com duas marcas, depois A com uma. Confira cada marcador separadamente e deixe o contador em repouso antes de arquivar.",
  [A.card,A.b,A.pot,A.pot,A.gauge,A.a,A.pot,A.gauge,A.pot,A.card],question("ratio-why","y1_pocoes_14","Por que o segundo marcador teve de ser conferido independentemente?",[["scale","Cada registro tem referência própria; uma leitura não demonstra a outra."],["estimate","O primeiro permite estimar o segundo sem conferência."],["quantity","As marcas determinam doses reais de substâncias."]],"scale")),
 kase("clarity","Limpeza Encantada · observação e restauração","Com a réplica A lacrada, observe o estado turvo do alvo inanimado, acione o simulador, compare o estado translúcido e devolva o modelo ao repouso, sem aplicação pessoal.",
  [A.card,A.a,A.pot,A.gauge,A.pot,A.gauge,A.pot,A.a,A.card],question("clarity-why","y1_pocoes_11","Qual conclusão o contraste entre os estados autoriza?",[["pure","A réplica contém uma substância pura."],["heal","Um efeito curativo em seres vivos."],["visual","Somente a alteração visual do alvo didático autorizado."]],"visual"))
]);
export const POTION_S1_SPEC=Object.freeze({id:POTION_S1_EXAM,scope,questions,teacher:"Dorian Ashcombe",teacherRoom:POTION_ROOM,room:POTION_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const week=f=>Math.floor(((f?.actionDay??2)-2)/7)+1;
const ready=f=>f?.registered===true&&f.accessEvents?.includes("botany-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&week(f)>=15;
const validAnswer=(q,a)=>q.options.some(o=>o.id===a);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validPotionExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","explanations","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validPotionExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==POTION_S1_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>4||!r.answers.every((a,i)=>validAnswer(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||!Array.isArray(r.explanations)||r.explanations.length>3||!r.explanations.every((a,i)=>validAnswer(POTION_S1_CASES[i].explanation,a))||typeof r.submitted!=="boolean")return false;
 for(let i=0;i<3;i++){
  const complete=r.steps[i]===POTION_S1_CASES[i].actions.length,exists=r.steps[i]>0||r.errors[i]>0;
  if(!Number.isInteger(r.steps[i])||r.steps[i]<0||r.steps[i]>POTION_S1_CASES[i].actions.length||!Number.isInteger(r.errors[i])||r.errors[i]<0||r.errors[i]>10||exists&&(r.answers.length!==4||i>0&&(r.steps[i-1]!==POTION_S1_CASES[i-1].actions.length||r.explanations.length<i))||r.explanations.length>i&&!complete||r.submitted&&(!complete||r.explanations.length!==3))return false;
 }
 return true;
}
export const validPotionExam=(r,f)=>validPotionExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((sum,n,i)=>sum+(n===POTION_S1_CASES[i].actions.length?Math.max(0,15-2*r.errors[i])+(r.explanations[i]===POTION_S1_CASES[i].explanation.correct?5:0):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};}
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
const copy=r=>({...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],explanations:[...r.explanations]});
export const clonePotionExam=(r,f)=>r&&validPotionExam(r,f)?{...copy(r),...(r.previousBest?{previousBest:copy(r.previousBest)}:{})}:undefined;
export function potionExamGrade(r,f){const attempt=validPotionExam(r,f)?best(r):null;return attempt?grade(attempt):null;}
function visual(index,step){
 const revision=index===0,ratio=index===1,clarity=index===2;
 return {lesson:POTION_S1_EXAM,index,step,carried:revision?([2,9].includes(step)?"a":[4,7].includes(step)?"b":null):clarity&&[2,7].includes(step)?"a":null,
 placed:revision?[...((step>=3&&step<=8)?["a"]:[]),...((step>=5&&step<=6)?["b"]:[])]:clarity&&step>=3&&step<=6?["a"]:[],
 scale:ratio&&step>=2&&step<=5?"B":ratio&&step>=6&&step<=8?"A":null,marks:ratio&&step>=2&&step<=5?Math.min(2,step-2):ratio&&step>=6&&step<=8?Math.min(1,step-6):0,
 active:clarity&&step>=3&&step<=6,clear:clarity&&step>=5&&step<=6,verified:revision?step>=6:ratio?step>=8:step>=6,archived:step===POTION_S1_CASES[index].actions.length};
}
export function potionExamView(r,f){
 if(!ready(f)||!validPotionExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:week(f)<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){const attempt=best(r),review=[...attempt.answers.flatMap((a,i)=>a===questions[i].correct?[]:[questions[i].lesson]),...POTION_S1_CASES.flatMap((c,i)=>attempt.errors[i]||attempt.explanations[i]!==c.explanation.correct?[c.title]:[])];return {available:true,state:"graded",grade:potionExamGrade(r,f),feedback:review.length?"Reveja: "+review.join("; ")+".":"Teoria, execução e explicação dos três casos demonstradas."};}
 const q=questions[r.answers.length];if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:4};
 const index=r.explanations.length;if(index===3)return {available:true,state:"return"};
 const c=POTION_S1_CASES[index],step=r.steps[index];
 if(step===c.actions.length){const q=c.explanation;return {available:true,state:"explain",index,number:index+1,title:c.title,question:{id:q.id,prompt:q.prompt,options:q.options},visual:visual(index,step)};}
 return {available:true,state:"practice",index,number:index+1,total:3,title:c.title,brief:c.brief,step,stepsTotal:c.actions.length,next:c.actions[step],visual:visual(index,step)};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===POTION_SECTOR&&a.actor?.kind==="teacher"&&a.actor.label===POTION_S1_SPEC.teacher&&a.actor.roomId===POTION_ROOM&&a.actor.personId==="faculty-dorian-ashcombe"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Poções";
export function potionExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validPotionExam(r,f))return no(r,"A avaliação exige presença com Dorian Ashcombe no Laboratório de Poções, durante a aula autorizada.");
 const v=potionExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:POTION_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],explanations:[],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="explain"&&v.state==="explain"&&a.question===v.question.id&&validAnswer(v.question,a.answer))return {changed:true,ok:true,record:{...r,explanations:[...r.explanations,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:potionExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const within=(r,p)=>p.x>=r.minX+.10&&p.x<=r.maxX-.10&&p.z>=r.minZ+.10&&p.z<=r.maxZ-.10;
export function potionExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked}={}){
 const v=potionExamView(r,f),actor=layout?.actors.find(a=>a.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!actor||bounds?.id!==POTION_ROOM)return no(r,"A prática semestral não está disponível; consulte Ashcombe.");
 if(room!==POTION_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||!Number.isFinite(position.y??0)||Math.abs(position.y??0)>.20||!within(bounds,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente do instrumento autorizado.");
 const dist=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(dist/.12);i++){const t=i/Math.ceil(dist/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede a avaliação.");}
 const c=POTION_S1_CASES[v.index];
 if(actorId!==v.next){if(actorId===A.card&&v.step>0)return {changed:false,ok:true,record:r,message:c.brief};const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message:"A ação diverge da ficha autorizada. Corrija o procedimento; tentativa registrada."};}
 const steps=[...r.steps];steps[v.index]++;const record={...r,steps},after=potionExamView(record,f);
 return {changed:true,ok:true,record,message:after.state==="explain"?"Caso registrado e instrumentos em repouso. Retorne a Ashcombe e explique o procedimento, sem gabarito.":"Ação registrada. "+c.brief,visual:after.visual};
}
