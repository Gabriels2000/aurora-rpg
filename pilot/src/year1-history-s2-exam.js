import {historyS2Ready} from "./year1-history-exam.js";
// Original second-semester History examination. All dossiers are invented
// assessment facsimiles, not new historical canon. No permission/reward
// is granted by taking an exam; the only persistent result is a grade.
import {HISTORY_STUDY_ACTORS,HISTORY_STUDY_SECTOR,HISTORY_STUDY_ROOM} from "./history-study.js";
export const HISTORY_S2_EXAM="y1_historia_s2_exam";
const choice=(id,label)=>Object.freeze({id,label});
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(x=>choice(...x))),correct});
const source=(title,lines)=>Object.freeze({title,lines:Object.freeze(lines)});
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_historia_"+String(i+15).padStart(2,"0")));
const questions=Object.freeze([
 question("context","y1_historia_15","Uma ficha cita uma aprendiz como copista depois de sua admissão no acervo. Nenhum autor original é indicado. Qual contextualização é válida?",[["author","A aprendiz escreveu todos os textos."],["limited","Há vínculo documentado ao acervo como copista; autoria não comprovada."],["denial","Não existe vínculo documentado."]],"limited"),
 question("argument","y1_historia_22","Um inventário aponta duas consultas numa única sala. Como estruturar um argumento?",[["scope","Proposição limitada àquela sala, referência ao inventário e limite da evidência."],["mass","Generalizar as duas consultas a todos os setores."],["cause","Atribuir os motivos das visitas sem fontes."]],"scope"),
 question("citation","y1_historia_27","Um aviso de consulta tem a margem ilegível. O caderno deve conter o quê?",[["fill","Transcrição integral completada por hipótese."],["omit","Somente conclusão, sem referência."],["trace","Código, folha, trecho legível e lacuna marcada."]],"trace"),
 question("exhibition","y1_historia_28","Duas versões divergem acerca da data de uma visita. Qual legenda de exposição respeita o público e o acervo?",[["winner","Escolher a versão mais atraente como fato."],["both","Identificar as versões, apresentar a divergência e conservar ambas as referências."],["discard","Descartar a versão minoritária."]],"both")
]);
const dossier=(id,title,cards,question,options,correct)=>Object.freeze({id,title,cards:Object.freeze(cards.map(x=>source(...x))),question,options:Object.freeze(options.map(x=>choice(...x))),correct});
export const HISTORY_S2_DOSSIERS=Object.freeze([
 dossier("context-versions","Personagem e versões · aprendiz fictícia Mara",[
  ["A · ficha de admissão",["Ciclo 3: Mara registrada como aprendiz.","Assinatura legível.","Não atribui função de direção."]],
  ["B · registro de cópia",["Ciclo 6: Mara copiou o índice K-9.","Autor original não indicado.","Não menciona criação de textos."]],
  ["C · memória posterior",["Mara descrita como fundadora do acervo.","Sem documentação citada.","Memória escrita muitos ciclos depois."]]
 ],"Qual perfil distingue contexto documentado de interpretação posterior?",[
  ["founder","Mara fundou o acervo; a ficha de admissão confirma isso."],
  ["reject","A memória deve desaparecer do acervo por divergir."],
  ["context","Admissão e cópia documentadas; fundação narrada posteriormente, não demonstrada."]
 ],"context"),
 dossier("argument-revision","Argumento e revisão · conjunto fictício R-31",[
  ["A · rascunho inicial",["Alega que todas as salas receberam quatro cópias.","Cita uma só ficha de entrada.","Sem página indicada."]],
  ["B · fonte R-31",["Folha 2, ciclo 9: quatro cópias na sala R.","Não lista outras salas.","Não informa a data de produção."]],
  ["C · registro de revisão",["Solicita restringir a conclusão à sala R.","Manter rascunho e correção identificados.","Acrescentar referência à folha 2."]]
 ],"Qual versão revisada demonstra um argumento verificável?",[
  ["scope","R-31, folha 2: quatro cópias recebidas na sala R no ciclo 9; demais salas desconhecidas."],
  ["all","Quatro cópias produzidas para todas as salas no ciclo 9."],
  ["erase","Apagar rascunho e revisão; manter conclusão inicial."]
 ],"scope"),
 dossier("exhibition-evidence","Exposição e cronologia · oficina fictícia de Nacre",[
  ["A · nota de abertura",["Ciclo 8: oficina aberta.","Ciclo 12: cópia da nota.","Não contém data de instalação da vitrine."]],
  ["B · inventário de vitrine",["Ciclo 10: vitrine catalogada.","Data de construção não indicada.","Peças originais continuam guardadas."]],
  ["C · plano expositivo",["Contexto, fac-símile e síntese.","Cada legenda contém fonte e lacunas.","Nenhuma retirada de originais autorizada."]]
 ],"Qual legenda e montagem respeitam cronologia e conservação?",[
  ["invent","Construção da vitrine exatamente no ciclo 10; retirada de originais."],
  ["context","Abertura 8, vitrine catalogada 10, cópia 12; data de construção desconhecida. Expor fac-símiles identificados."],
  ["later","Oficina aberta no ciclo 12; expor originais sem referência."]
 ],"context")
]);
export const HISTORY_S2_SPEC=Object.freeze({id:HISTORY_S2_EXAM,scope,questions,teacher:"Magnus Everhart",teacherRoom:"biblioteca_central",room:HISTORY_STUDY_SECTOR,practiceRoom:HISTORY_STUDY_ROOM});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("orientation-first-year")&&historyS2Ready(f.semesterHistoryExam,f)&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31;
const validOptions=(options,v)=>options.some(o=>o.id===v);
const no=(r,message,extra={})=>({changed:false,record:r,ok:false,message,...extra});
export function validHistoryS2ExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","cases","observed","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validHistoryS2ExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===HISTORY_S2_EXAM&&Number.isInteger(r.attempt)&&r.attempt>=1&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=questions.length&&r.answers.every((v,i)=>validOptions(questions[i].options,v))&&Array.isArray(r.cases)&&r.cases.length<=3&&r.cases.every((a,i)=>exact(a,["observed","answer"])&&a.observed===7&&validOptions(HISTORY_S2_DOSSIERS[i].options,a.answer))&&Number.isInteger(r.observed)&&r.observed>=0&&r.observed<=7&&(!r.observed||r.cases.length<3)&&(!(r.observed||r.cases.length)||r.answers.length===questions.length)&&typeof r.submitted==="boolean"&&(!r.submitted||r.answers.length===questions.length&&r.cases.length===3&&r.observed===0);
}
export const validHistoryS2Exam=(r,f)=>validHistoryS2ExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((v,i)=>v===questions[i].correct).length,practice=20*r.cases.filter((v,i)=>v.answer===HISTORY_S2_DOSSIERS[i].correct).length;return {theory,practice,total:theory+practice,attempt:r.attempt};}
function bestAttempt(r){
 if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;
 if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;
}
export function cloneHistoryS2Exam(r,f){return r&&validHistoryS2Exam(r,f)?{...r,answers:[...r.answers],cases:r.cases.map(a=>({...a})),...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],cases:r.previousBest.cases.map(a=>({...a}))}}:{})}:undefined;}
export function historyS2ExamGrade(r,f){const best=validHistoryS2Exam(r,f)?bestAttempt(r):null;return best?grade(best):null;}
export function historyS2ExamView(r,f){
 if(!ready(f)||!validHistoryS2Exam(r,f))return {available:false,awaitingS1:!historyS2Ready(f?.semesterHistoryExam,f),missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){
  const best=bestAttempt(r),topics=["contexto de personagens","argumentação","registro de evidências","exposição histórica"],cases=["contexto e versões","argumentação e revisão","exposição e cronologia"];
  const review=[...best.answers.flatMap((a,i)=>a===questions[i].correct?[]:[topics[i]]),...best.cases.flatMap((a,i)=>a.answer===HISTORY_S2_DOSSIERS[i].correct?[]:[cases[i]])];
  return {available:true,state:"graded",grade:historyS2ExamGrade(r,f),feedback:review.length?"Revise os fundamentos de "+review.join("; ")+".":"Domínio demonstrado na teoria e nos três dossiês."};
 }
 const q=questions[r.answers.length];
 if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const d=HISTORY_S2_DOSSIERS[r.cases.length];
 if(d)return {available:true,state:"practice",number:r.cases.length+1,total:3,observed:r.observed,dossier:{id:d.id,title:d.title,cards:d.cards,question:d.question,options:d.options}};
 return {available:true,state:"return"};
}
function teacher(a,f){return ready(f)&&a?.confirmed===true&&a.room===HISTORY_S2_SPEC.room&&a.actor?.kind==="teacher"&&a.actor.label===HISTORY_S2_SPEC.teacher&&a.actor.roomId===HISTORY_S2_SPEC.teacherRoom&&a.actor.personId==="faculty-magnus-everhart"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.teaching===true&&a.actor.subject==="História da Magia";}
export function historyS2ExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validHistoryS2Exam(r,f))return no(r,"A avaliação exige presença com Magnus Everhart na Biblioteca Central, no horário de História.");
 const v=historyS2ExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:HISTORY_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],cases:[],observed:0,submitted:false,...(r?.submitted?{previousBest:bestAttempt(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&v.question.id===a.question&&validOptions(v.question.options,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:historyS2ExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const count=m=>Number(Boolean(m&1))+Number(Boolean(m&2))+Number(Boolean(m&4));
export function historyS2ExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,type="interact",answer,dossierId}={}){
 const v=historyS2ExamView(r,f),idx=HISTORY_STUDY_ACTORS.indexOf(actorId),a=layout?.actors?.[idx],bounds=layout?.room;
 if(v.state!=="practice"||!a||a.id!==actorId||bounds?.id!==HISTORY_STUDY_ROOM)return no(r,"A prática semestral ainda não está disponível.");
 if(room!==HISTORY_STUDY_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||position.x<bounds.minX+.12||position.x>bounds.maxX-.12||position.z<bounds.minZ+.12||position.z>bounds.maxZ-.12||Math.hypot(position.x-a.x,position.z-a.z)>a.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se fisicamente da mesa de História.");
 const dist=Math.hypot(position.x-a.x,position.z-a.z);for(let n=1;n<Math.ceil(dist/.12);n++){const t=n/Math.ceil(dist/.12);if(isBlocked(position.x+t*(a.x-position.x),position.z+t*(a.z-position.z)))return no(r,"O obstáculo impede a consulta.");}
 const d=v.dossier;
 if(idx<3){
  if(type!=="interact")return no(r,"Leia a fonte na mesa correspondente.");
  const text=d.cards[idx].title+" · "+d.cards[idx].lines.join(" ");
  if(r.observed&(1<<idx))return {changed:false,record:r,ok:true,message:text+" · Fonte já consultada."};
  const record={...r,observed:r.observed|(1<<idx)};
  return {changed:true,record,ok:true,message:text+" · "+count(record.observed)+"/3 fontes do dossiê consultadas."};
 }
 if(r.observed!==7)return no(r,"Consulte presencialmente as três fontes A, B e C antes da mesa D ("+count(r.observed)+"/3).");
 if(type==="interact")return {changed:false,record:r,ok:true,message:d.question,choices:d.options,dossierId:d.id};
 if(type!=="submit"||dossierId!==d.id||!validOptions(d.options,answer))return no(r,"Selecione uma interpretação disponível no dossiê atual.");
 return {changed:true,ok:true,record:{...r,cases:[...r.cases,{observed:7,answer}],observed:0},message:r.cases.length===2?"Três dossiês entregues. Retorne a Magnus Everhart na Biblioteca Central para receber a nota.":"Parecer registrado, sem revelar o gabarito. Consulte as novas fontes do próximo dossiê."};
}
