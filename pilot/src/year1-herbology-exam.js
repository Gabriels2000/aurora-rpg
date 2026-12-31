// Fictional didactic replicas only; no harvesting, treatment or new access.
import {HERBOLOGY_ACTORS as A} from "./herbology-practice.js";
export const HERBOLOGY_S1_EXAM="y1_herbologia_s1_exam";
const choice=(id,label)=>Object.freeze({id,label});
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(x=>choice(...x))),correct});
const source=(title,lines)=>Object.freeze({title,lines:Object.freeze(lines)});
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_herbologia_"+String(i+1).padStart(2,"0")));
const questions=Object.freeze([
 question("safety","y1_herbologia_01","Uma réplica sem etiqueta está ao lado de dois recipientes marcados. O que deve ser registrado?",[["same","Identidade sugerida pela proximidade."],["pending","Identificação pendente; suspender a manipulação."],["colour","Identidade pela cor do recipiente."]],"pending"),
 question("anatomy","y1_herbologia_02","Uma caixa opaca deixa visíveis somente folhas e ligação acima da linha do solo. Qual descrição é sustentada?",[["visible","Folha e caule observados; base não observada."],["root","Raiz, caule e folha comprovados."],["missing","A base não existe."]],"visible"),
 question("condition","y1_herbologia_10","Duas fichas de demonstração indicam solo e água, mas só uma contém o marcador de luz. Qual comparação é válida?",[["equal","Condições equivalentes por terem vasos iguais."],["amount","Quantidade exata dedutível da cor."],["separate","Registrar separadamente as condições demonstradas."]],"separate"),
 question("specimen","y1_herbologia_14","Um chapéu isolado tem a cor do modelo de Cogumelo Estelar. Qual conclusão é sustentada?",[["limited","A semelhança visual não confirma a identificação."],["magic","A cor comprova o efeito do exemplar."],["name","A identidade está confirmada."]],"limited")
]);
const dossier=(id,title,actors,cards,question,options,correct)=>Object.freeze({id,title,actors:Object.freeze(actors),cards:Object.freeze(cards.map(x=>source(...x))),question,options:Object.freeze(options.map(x=>choice(...x))),correct});
export const HERBOLOGY_S1_DOSSIERS=Object.freeze([
 dossier("labels","Identificação e segurança",[A.lumi,A.bruma,A.unknown,A.record],[
 ["A · réplica didática",["Modelo de folhas arredondadas, selo de gota."]],
 ["B · réplica didática",["Modelo de folhas serrilhadas, selo espiral."]],
 ["C · recipiente opaco",["Não há etiqueta; somente a parte aérea é visível."]]
 ],"Como deve constar a terceira réplica no fichário?",[["near","Atribuir a identidade do modelo mais próximo."],["pending","Registrar somente a parte visual, deixar identidade em revisão."],["shape","Atribuir a espécie pela silhueta."]],"pending"),
 dossier("anatomy","Anatomia comparada",[A.root,A.stem,A.leaf,A.record],[
 ["A · relevo inferior",["Ramificações sob a marca do solo."]],
 ["B · relevo intermediário",["Estrutura ligando base e extremidade."]],
 ["C · relevo superior",["Lâminas foliares na extremidade."]]
 ],"Qual registro descreve os três relevos sem inferir propriedades?",[["parts","Raiz, caule e folha representados em relevo."],["power","Os três provam uma propriedade arcana."],["single","Todos representam folhas."]],"parts"),
 dossier("authorization","Seleção autorizada de suportes",[A.toolsFull,A.plantingFull,A.plantingPartial,A.record],[
 ["A · instrumento didático",["Réplica de pá; pertence ao suporte de demonstração."]],
 ["B · bandeja autorizada",["Suporte marcado na ficha docente."]],
 ["C · bandeja sem identificação",["Sem indicação de plantio."]]
 ],"Qual decisão mantém o exercício dentro da autorização?",[["unknown","Usar a bandeja sem marca porque está disponível."],["remove","Retirar o instrumento e um exemplar do suporte."],["authorized","Identificar o instrumento no suporte, selecionar apenas a bandeja marcada e conservar o exemplar."]],"authorized")
]);
export const HERBOLOGY_S1_SPEC=Object.freeze({id:HERBOLOGY_S1_EXAM,scope,questions,teacher:"Lysandra Florent",teacherRoom:"greenhouse-1",room:"garden",practiceRoom:"greenhouse-1"});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("botany-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const validOptions=(options,v)=>options.some(o=>o.id===v);
const no=(r,message,extra={})=>({changed:false,record:r,ok:false,message,...extra});
export function validHerbologyExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","cases","observed","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validHerbologyExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===HERBOLOGY_S1_EXAM&&Number.isInteger(r.attempt)&&r.attempt>=1&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=questions.length&&r.answers.every((v,i)=>validOptions(questions[i].options,v))&&Array.isArray(r.cases)&&r.cases.length<=3&&r.cases.every((a,i)=>exact(a,["observed","answer"])&&a.observed===7&&validOptions(HERBOLOGY_S1_DOSSIERS[i].options,a.answer))&&Number.isInteger(r.observed)&&r.observed>=0&&r.observed<=7&&(!r.observed||r.cases.length<3)&&(!(r.observed||r.cases.length)||r.answers.length===questions.length)&&typeof r.submitted==="boolean"&&(!r.submitted||r.answers.length===questions.length&&r.cases.length===3&&r.observed===0);
}
export const validHerbologyExam=(r,f)=>validHerbologyExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((v,i)=>v===questions[i].correct).length,practice=20*r.cases.filter((v,i)=>v.answer===HERBOLOGY_S1_DOSSIERS[i].correct).length;return {theory,practice,total:theory+practice,attempt:r.attempt};}
function bestAttempt(r){
 if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;
 if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;
}
export function cloneHerbologyExam(r,f){return r&&validHerbologyExam(r,f)?{...r,answers:[...r.answers],cases:r.cases.map(a=>({...a})),...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],cases:r.previousBest.cases.map(a=>({...a}))}}:{})}:undefined;}
export function herbologyExamGrade(r,f){const best=validHerbologyExam(r,f)?bestAttempt(r):null;return best?grade(best):null;}
export function herbologyExamView(r,f){
 if(!ready(f)||!validHerbologyExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){
  const best=bestAttempt(r),topics=["segurança","anatomia","condições do suporte","identificação de espécime"],cases=["identificação e segurança","anatomia comparada","seleção autorizada"];
  const review=[...best.answers.flatMap((a,i)=>a===questions[i].correct?[]:[topics[i]]),...best.cases.flatMap((a,i)=>a.answer===HERBOLOGY_S1_DOSSIERS[i].correct?[]:[cases[i]])];
  return {available:true,state:"graded",grade:herbologyExamGrade(r,f),feedback:review.length?"Revise os fundamentos de "+review.join("; ")+".":"Domínio demonstrado na teoria e nos três dossiês."};
 }
 const q=questions[r.answers.length];
 if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const d=HERBOLOGY_S1_DOSSIERS[r.cases.length];
 if(d)return {available:true,state:"practice",number:r.cases.length+1,total:3,observed:r.observed,dossier:{id:d.id,title:d.title,cards:d.cards,question:d.question,options:d.options}};
 return {available:true,state:"return"};
}
function teacher(a,f){return ready(f)&&a?.confirmed===true&&a.room===HERBOLOGY_S1_SPEC.room&&a.actor?.kind==="teacher"&&a.actor.label===HERBOLOGY_S1_SPEC.teacher&&a.actor.roomId===HERBOLOGY_S1_SPEC.teacherRoom&&a.actor.personId==="faculty-lysandra-florent"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Herbologia";}
export function herbologyExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validHerbologyExam(r,f))return no(r,"A avaliação exige presença com Lysandra Florent na Estufa de Botânica, no horário de Herbologia.");
 const v=herbologyExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:HERBOLOGY_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],cases:[],observed:0,submitted:false,...(r?.submitted?{previousBest:bestAttempt(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&v.question.id===a.question&&validOptions(v.question.options,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:herbologyExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const count=m=>Number(Boolean(m&1))+Number(Boolean(m&2))+Number(Boolean(m&4));
export function herbologyExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,type="interact",answer,dossierId}={}){
 const v=herbologyExamView(r,f),actors=herbologyExamActors(layout,r,f),idx=actors.findIndex(a=>a.id===actorId),a=actors[idx];
 if(v.state!=="practice"||!a||a.id!==actorId)return no(r,"A prática semestral ainda não está disponível.");
 if(room!=="garden"||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||Math.hypot(position.x-a.x,position.z-a.z)>a.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente da réplica de Botânica.");
 const dist=Math.hypot(position.x-a.x,position.z-a.z);for(let n=1;n<Math.ceil(dist/.12);n++){const t=n/Math.ceil(dist/.12);if(isBlocked(position.x+t*(a.x-position.x),position.z+t*(a.z-position.z)))return no(r,"O obstáculo impede a consulta.");}
 const d=v.dossier;
 if(idx<3){
  if(type!=="interact")return no(r,"Examine a réplica correspondente.");
  const text=d.cards[idx].title+" · "+d.cards[idx].lines.join(" ");
  if(r.observed&(1<<idx))return {changed:false,record:r,ok:true,message:text+" · Réplica já consultada."};
  const record={...r,observed:r.observed|(1<<idx)};
  return {changed:true,record,ok:true,message:text+" · "+count(record.observed)+"/3 observações do caso consultadas."};
 }
 if(r.observed!==7)return no(r,"Consulte presencialmente as três modelos A, B e C antes do fichário D ("+count(r.observed)+"/3).");
 if(type==="interact")return {changed:false,record:r,ok:true,message:d.question,choices:d.options,dossierId:d.id};
 if(type!=="submit"||dossierId!==d.id||!validOptions(d.options,answer))return no(r,"Selecione uma interpretação disponível no dossiê atual.");
 return {changed:true,ok:true,record:{...r,cases:[...r.cases,{observed:7,answer}],observed:0},message:r.cases.length===2?"Três dossiês entregues. Retorne a Lysandra Florent na Estufa de Botânica para receber a nota.":"Parecer registrado, sem revelar o gabarito. Consulte as novas réplicas do próximo dossiê."};
}

// Use only the real existing physical stations. Exam actors supersede the
// lesson actors while the practical examination is active; no duplicate meshes.
export function herbologyExamActors(layout,r,f){
 const v=herbologyExamView(r,f);if(v.state!=="practice"||!layout)return [];
 const spec=HERBOLOGY_S1_DOSSIERS[v.number-1];
 return spec.actors.map((id,i)=>{const a=layout.actors.find(a=>a.id===id);return a&&{...a,id:"herbology-exam-"+spec.id+"-"+i,kind:"herbology-exam",label:i===3?"Fichário D · avaliação":spec.cards[i].title};}).filter(Boolean);
}

// Protect the newly authored final lessons without retroactively discarding
// any earlier 01–24 lesson from a legitimate existing portable save.
export const HERBOLOGY_LATE_IDS=Object.freeze(Array.from({length:4},(_,i)=>"y1_herbologia_"+(25+i)));
export const herbologyLateReady=(record,facts)=>Number.isInteger(facts?.actionDay)&&Math.floor((facts.actionDay-2)/7)+1>=17&&(herbologyExamGrade(record,facts)?.total??0)>=60;
export const herbologyLateAllowed=(id,record,facts)=>!HERBOLOGY_LATE_IDS.includes(id)||herbologyLateReady(record,facts);
export const herbologyLateCoherent=(progress,record,facts)=>!HERBOLOGY_LATE_IDS.some(id=>progress?.records?.[id]?.stage>0)||herbologyLateReady(record,facts);
export function recoverHerbologyLate(progress,record,facts){
 if(herbologyLateCoherent(progress,record,facts))return progress;
 const records={...progress.records};for(const id of HERBOLOGY_LATE_IDS)delete records[id];
 const r=progress.herbologyPractice;return {...progress,records,...(r?{herbologyPractice:{...r,steps:r.steps.slice(0,24)}}:{})};
}
