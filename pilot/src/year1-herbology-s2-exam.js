// Fictional didactic replicas only; no harvesting, treatment or new access.
import {herbologyExamGrade} from "./year1-herbology-exam.js";
import {HERBOLOGY_ACTORS as A} from "./herbology-practice.js";
export const HERBOLOGY_S2_EXAM="y1_herbologia_s2_exam";
const choice=(id,label)=>Object.freeze({id,label});
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(x=>choice(...x))),correct});
const source=(title,lines)=>Object.freeze({title,lines:Object.freeze(lines)});
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_herbologia_"+String(i+15).padStart(2,"0")));
const questions=Object.freeze([
 question("rose","y1_herbologia_15","Um modelo de Rosa de Gelo possui uma corola escura e o miolo não está representado. O que é sustentado pela ficha?",[["effect","O modelo perdeu a capacidade de resfriar."],["missing","O miolo não foi observado; a cor não demonstra propriedades."],["complete","A estrutura está íntegra por ter pétalas."]],"missing"),
 question("distance","y1_herbologia_20","Uma réplica de Mandrágora Jovem está sob suporte fechado e a forma inferior não é visível. Qual conduta corresponde à demonstração?",[["open","Abrir a réplica para conferir a forma."],["assume","Registrar todas as estruturas pela etiqueta."],["observe","Manter o suporte fechado e registrar somente o visível, no ponto autorizado."]],"observe"),
 question("growth","y1_herbologia_22","Uma sequência de modelos mostra duas folhas no primeiro registro e três no posterior, sem datas. O que está demonstrado?",[["sequence","A diferença dos registros, mas não a velocidade."],["rate","A taxa exata de crescimento."],["effect","A causa da diferença de crescimento."]],"sequence"),
 question("plan","y1_herbologia_28","Uma maquete de cultivo apresenta dois setores identificados e outro sem ficha. Qual plano é defensável?",[["all","Considerar todos autorizados."],["review","Identificar os setores autorizados, documentar a lacuna e consultar Florent."],["ignore","Retirar a área sem etiqueta do relatório."]],"review")
]);
const dossier=(id,title,actors,cards,question,options,correct)=>Object.freeze({id,title,actors:Object.freeze(actors),cards:Object.freeze(cards.map(x=>source(...x))),question,options:Object.freeze(options.map(x=>choice(...x))),correct});
export const HERBOLOGY_S2_DOSSIERS=Object.freeze([
 dossier("structure","Morfologia · Rosa de Gelo",[A.iceRoseFull,A.iceRosePartial,A.iceRoseLabel,A.iceRoseRecord],[
 ["A · corola completa",["As pétalas envolvem o miolo marcado."]],
 ["B · réplica incompleta",["A região central não está representada."]],
 ["C · prancha da rosa",["A forma radial corresponde ao modelo A; nenhuma propriedade arcana está registrada."]]
 ],"Qual parecer descreve os suportes sem inventar efeito?",[["shape","Registrar a corola e o miolo de A; registrar a lacuna de B."],["effect","A diferença demonstra efeito de congelamento."],["match","A e B são igualmente completos."]],"shape"),
 dossier("history","Registros de crescimento",[A.growthRecordFull,A.growthRecordPartial,A.growthRecordLabel,A.growthRecordRecord],[
 ["A · registro inicial",["Duas alturas de folha estão marcadas."]],
 ["B · registro posterior",["Três alturas estão marcadas."]],
 ["C · prancha graduada",["A ordem está representada; não há duração ou causa comprovada."]]
 ],"Como comparar os registros?",[["rate","Registrar velocidade exata pelo número de marcas."],["invert","Tratar B como inicial."],["order","Conservar a ordem, descrever a diferença e manter a duração indeterminada."]],"order"),
 dossier("authorization","Planejamento e revisão",[A.cultivationPlanFull,A.cultivationPlanPartial,A.cultivationPlanLabel,A.cultivationPlanRecord],[
 ["A · maquete de setores",["Dois setores identificados por placas."]],
 ["B · maquete alternativa",["Um setor permanece sem ficha."]],
 ["C · prancha docente",["A sequência exige autorização, observação, registro e revisão."]]
 ],"Qual aplicação final respeita todos os limites?",[["document","Visitar os setores identificados e encaminhar a pendência para Florent, sem coleta."],["act","Executar cultivo na área sem ficha."],["remove","Remover do plano toda lacuna documental."]],"document")
]);
export const HERBOLOGY_S2_SPEC=Object.freeze({id:HERBOLOGY_S2_EXAM,scope,questions,teacher:"Lysandra Florent",teacherRoom:"greenhouse-1",room:"garden",practiceRoom:"garden"});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export const herbologyS2ExamFacts=(facts,s1)=>({...facts,herbologyS1Passed:(herbologyExamGrade(s1,facts)?.total??0)>=60});
const ready=f=>f?.herbologyS1Passed===true&&f?.registered===true&&f.accessEvents?.includes("botany-orientation")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31;
const validOptions=(options,v)=>options.some(o=>o.id===v);
const no=(r,message,extra={})=>({changed:false,record:r,ok:false,message,...extra});
export function validHerbologyS2ExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","cases","observed","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validHerbologyS2ExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===HERBOLOGY_S2_EXAM&&Number.isInteger(r.attempt)&&r.attempt>=1&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=questions.length&&r.answers.every((v,i)=>validOptions(questions[i].options,v))&&Array.isArray(r.cases)&&r.cases.length<=3&&r.cases.every((a,i)=>exact(a,["observed","answer"])&&a.observed===7&&validOptions(HERBOLOGY_S2_DOSSIERS[i].options,a.answer))&&Number.isInteger(r.observed)&&r.observed>=0&&r.observed<=7&&(!r.observed||r.cases.length<3)&&(!(r.observed||r.cases.length)||r.answers.length===questions.length)&&typeof r.submitted==="boolean"&&(!r.submitted||r.answers.length===questions.length&&r.cases.length===3&&r.observed===0);
}
export const validHerbologyS2Exam=(r,f)=>validHerbologyS2ExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((v,i)=>v===questions[i].correct).length,practice=20*r.cases.filter((v,i)=>v.answer===HERBOLOGY_S2_DOSSIERS[i].correct).length;return {theory,practice,total:theory+practice,attempt:r.attempt};}
function bestAttempt(r){
 if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;
 if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;
}
export function cloneHerbologyS2Exam(r,f){return r&&validHerbologyS2Exam(r,f)?{...r,answers:[...r.answers],cases:r.cases.map(a=>({...a})),...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],cases:r.previousBest.cases.map(a=>({...a}))}}:{})}:undefined;}
export function herbologyS2ExamGrade(r,f){const best=validHerbologyS2Exam(r,f)?bestAttempt(r):null;return best?grade(best):null;}
export function herbologyS2ExamView(r,f){
 if(!ready(f)||!validHerbologyS2Exam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31,awaitingS1:f?.herbologyS1Passed!==true};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){
  const best=bestAttempt(r),topics=["morfologia","distância e autorização","cronologia do crescimento","planejamento"],cases=["morfologia da rosa","registros de crescimento","planejamento e revisão"];
  const review=[...best.answers.flatMap((a,i)=>a===questions[i].correct?[]:[topics[i]]),...best.cases.flatMap((a,i)=>a.answer===HERBOLOGY_S2_DOSSIERS[i].correct?[]:[cases[i]])];
  return {available:true,state:"graded",grade:herbologyS2ExamGrade(r,f),feedback:review.length?"Revise os fundamentos de "+review.join("; ")+".":"Domínio demonstrado na teoria e nos três dossiês."};
 }
 const q=questions[r.answers.length];
 if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const d=HERBOLOGY_S2_DOSSIERS[r.cases.length];
 if(d)return {available:true,state:"practice",number:r.cases.length+1,total:3,observed:r.observed,dossier:{id:d.id,title:d.title,cards:d.cards,question:d.question,options:d.options}};
 return {available:true,state:"return"};
}
function teacher(a,f){return ready(f)&&a?.confirmed===true&&a.room===HERBOLOGY_S2_SPEC.room&&a.actor?.kind==="teacher"&&a.actor.label===HERBOLOGY_S2_SPEC.teacher&&a.actor.roomId===HERBOLOGY_S2_SPEC.teacherRoom&&a.actor.personId==="faculty-lysandra-florent"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="Herbologia";}
export function herbologyS2ExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validHerbologyS2Exam(r,f))return no(r,"A avaliação exige presença com Lysandra Florent na Estufa de Botânica, no horário de Herbologia.");
 const v=herbologyS2ExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:HERBOLOGY_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],cases:[],observed:0,submitted:false,...(r?.submitted?{previousBest:bestAttempt(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&v.question.id===a.question&&validOptions(v.question.options,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:herbologyS2ExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const count=m=>Number(Boolean(m&1))+Number(Boolean(m&2))+Number(Boolean(m&4));
export function herbologyS2ExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,type="interact",answer,dossierId}={}){
 const v=herbologyS2ExamView(r,f),actors=herbologyS2ExamActors(layout,r,f),idx=actors.findIndex(a=>a.id===actorId),a=actors[idx];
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
 if(r.observed!==7)return no(r,"Consulte presencialmente os três modelos A, B e C antes do fichário D ("+count(r.observed)+"/3).");
 if(type==="interact")return {changed:false,record:r,ok:true,message:d.question,choices:d.options,dossierId:d.id};
 if(type!=="submit"||dossierId!==d.id||!validOptions(d.options,answer))return no(r,"Selecione uma interpretação disponível no dossiê atual.");
 return {changed:true,ok:true,record:{...r,cases:[...r.cases,{observed:7,answer}],observed:0},message:r.cases.length===2?"Três dossiês entregues. Retorne a Lysandra Florent na Estufa de Botânica para receber a nota.":"Parecer registrado, sem revelar o gabarito. Consulte as novas réplicas do próximo dossiê."};
}

// Use only the real existing physical stations. Exam actors supersede the
// lesson actors while the practical examination is active; no duplicate meshes.
export function herbologyS2ExamActors(layout,r,f){
 const v=herbologyS2ExamView(r,f);if(v.state!=="practice"||!layout)return [];
 const spec=HERBOLOGY_S2_DOSSIERS[v.number-1];
 return spec.actors.map((id,i)=>{const a=layout.actors.find(a=>a.id===id);return a&&{...a,id:"herbology-s2-exam-"+spec.id+"-"+i,kind:"herbology-s2-exam",label:i===3?"Fichário D · avaliação":spec.cards[i].title};}).filter(Boolean);
}
