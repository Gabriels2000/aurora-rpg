// Original first-semester History examination. All dossiers are invented
// assessment facsimiles, not new historical canon. No permission/reward
// is granted by taking an exam; the only persistent result is a grade.
import {HISTORY_STUDY_ACTORS,HISTORY_STUDY_SECTOR,HISTORY_STUDY_ROOM} from "./history-study.js";
export const HISTORY_S1_EXAM="y1_historia_s1_exam";
const choice=(id,label)=>Object.freeze({id,label});
const question=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(x=>choice(...x))),correct});
const source=(title,lines)=>Object.freeze({title,lines:Object.freeze(lines)});
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_historia_"+String(i+1).padStart(2,"0")));
const questions=Object.freeze([
 question("source","y1_historia_02","Um testemunho registra o brilho de uma torre. O autor ouviu de outra pessoa que o brilho causou uma falha. Como deve constar a falha no índice?",[["causal","Falha e causa confirmadas pelo testemunho."],["separate","Relato indireto da falha; relação causal ainda em estudo."],["discard","Retirar o depoimento inteiro do catálogo."]],"separate"),
 question("comparison","y1_historia_07","Duas cidades antigas tinham um símbolo em forma de estrela nas entradas das oficinas. Qual investigação permite avaliar se havia uma ligação histórica?",[["trace","Comparar contextos datados e procurar registros de circulação."],["same","Atribuir ambas ao mesmo fundador pelo desenho."],["absence","Concluir que nunca houve contato, por não termos uma carta."]],"trace"),
 question("missing","y1_historia_11","A margem de uma cópia de regulamento tem uma rasura e duas palavras ilegíveis. Qual registro é academicamente honesto?",[["restore","Preencher a frase com a versão mais provável."],["delete","Excluir a folha por falta de integridade."],["mark","Descrever a rasura, transcrever somente o legível e marcar a lacuna."]],"mark"),
 question("cause","y1_historia_14","Um inventário data a troca de uma porta depois do fechamento da oficina, mas não descreve seus motivos. O que está demonstrado?",[["strict","A porta foi trocada depois do fechamento; não se demonstrou por que."],["direct","A troca da porta causou o fechamento."],["none","Não há nenhuma sequência temporal sustentada."]],"strict")
]);
const dossier=(id,title,cards,question,options,correct)=>Object.freeze({id,title,cards:Object.freeze(cards.map(x=>source(...x))),question,options:Object.freeze(options.map(x=>choice(...x))),correct});
export const HISTORY_S1_DOSSIERS=Object.freeze([
 dossier("catalogue","Cadeia de custódia · caixa fictícia S-26",[
  ["A · ficha de depósito",["Caixa S-26: três folhas numeradas.","Custódia registrada no arquivo de treino.","A folha 2 apresenta uma lacuna à margem."]],
  ["B · folha avulsa",["Suporte semelhante ao da caixa S-26.","Sem número de folha.","Encontrada em outra bancada; sem ficha."]],
  ["C · livro de consulta",["Cópia de leitura da caixa S-26 registrada.","Original permanece sob custódia.","A folha avulsa não consta do movimento."]]
 ],"Que decisão do arquivista conserva tanto as fontes quanto seus limites?",[
  ["attach","Incluir a folha avulsa na caixa S-26 e completar a lacuna."],
  ["context","Manter caixa e cópia vinculadas; registrar lacuna e folha avulsa separadamente."],
  ["discard","Retirar folha 2 e avulsa para preservar apenas documentos íntegros."]
 ],"context"),
 dossier("chronology","Cronologia · oficina fictícia do Vau",[
  ["A · nota de abertura",["Ciclo 11: inauguração da oficina.","Registro de assinatura legível.","Nenhum motivo de mudança consta."]],
  ["B · relatório de obra",["Nova porta construída entre ciclos 12 e 14.","Menção a reparação, sem data exata.","Não menciona interrupção de aulas."]],
  ["C · inventário posterior",["Ciclo 16: sala e porta inventariadas.","Há referência a aulas suspensas.","Não esclarece causa nem data da suspensão."]]
 ],"Elabore uma linha do tempo que preserve a incerteza documental.",[
  ["exact","11 abertura; 13 porta; suspensão no ciclo 16 causada pela obra."],
  ["interval","11 abertura; 12–14 construção; 16 inventário; causa/data da suspensão não demonstradas."],
  ["invent","11 abertura; 12 suspensão; 14 reabertura confirmada."]
 ],"interval"),
 dossier("comparison","Circulação · dois centros fictícios",[
  ["A · catálogo do Rio Alto",["Marca da estrela em instrumentos de escrita.","Ciclo 4: exemplar E-9 catalogado.","Autoria não informada."]],
  ["B · registro de remessa",["Ciclo 6: caixa E-9 enviada a Campo Claro.","Recebimento assinado no destino.","Conteúdo listado como instrumentos de escrita."]],
  ["C · catálogo de Campo Claro",["Ciclo 8: oficina possui outra marca estelar.","Não registra a caixa E-9.","Sem identificação do autor das marcas."]]
 ],"Qual relação histórica pode ser registrada sem ir além da evidência?",[
  ["identity","As duas marcas estelares foram feitas pelo mesmo autor."],
  ["none","Não existe evidência de circulação entre os centros."],
  ["exchange","Envio e recebimento da caixa E-9 foram documentados; origem comum das marcas não foi demonstrada."]
 ],"exchange")
]);
export const HISTORY_S1_SPEC=Object.freeze({id:HISTORY_S1_EXAM,scope,questions,teacher:"Magnus Everhart",teacherRoom:"biblioteca_central",room:HISTORY_STUDY_SECTOR,practiceRoom:HISTORY_STUDY_ROOM});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("orientation-first-year")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const validOptions=(options,v)=>options.some(o=>o.id===v);
const no=(r,message,extra={})=>({changed:false,record:r,ok:false,message,...extra});
export function validHistoryExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","cases","observed","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validHistoryExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 return r.version===1&&r.id===HISTORY_S1_EXAM&&Number.isInteger(r.attempt)&&r.attempt>=1&&r.attempt<=999&&Array.isArray(r.answers)&&r.answers.length<=questions.length&&r.answers.every((v,i)=>validOptions(questions[i].options,v))&&Array.isArray(r.cases)&&r.cases.length<=3&&r.cases.every((a,i)=>exact(a,["observed","answer"])&&a.observed===7&&validOptions(HISTORY_S1_DOSSIERS[i].options,a.answer))&&Number.isInteger(r.observed)&&r.observed>=0&&r.observed<=7&&(!r.observed||r.cases.length<3)&&(!(r.observed||r.cases.length)||r.answers.length===questions.length)&&typeof r.submitted==="boolean"&&(!r.submitted||r.answers.length===questions.length&&r.cases.length===3&&r.observed===0);
}
export const validHistoryExam=(r,f)=>validHistoryExamShape(r)&&(r===undefined||ready(f));
function grade(r){const theory=10*r.answers.filter((v,i)=>v===questions[i].correct).length,practice=20*r.cases.filter((v,i)=>v.answer===HISTORY_S1_DOSSIERS[i].correct).length;return {theory,practice,total:theory+practice,attempt:r.attempt};}
function bestAttempt(r){
 if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;
 if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;
}
export function cloneHistoryExam(r,f){return r&&validHistoryExam(r,f)?{...r,answers:[...r.answers],cases:r.cases.map(a=>({...a})),...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],cases:r.previousBest.cases.map(a=>({...a}))}}:{})}:undefined;}
export function historyExamGrade(r,f){const best=validHistoryExam(r,f)?bestAttempt(r):null;return best?grade(best):null;}
export function historyExamView(r,f){
 if(!ready(f)||!validHistoryExam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){
  const best=bestAttempt(r),topics=["testemunho e causalidade","comparação e circulação","lacunas documentais","sequência e causa"],cases=["cadeia de custódia","cronologia e intervalos","circulação de conhecimento"];
  const review=[...best.answers.flatMap((a,i)=>a===questions[i].correct?[]:[topics[i]]),...best.cases.flatMap((a,i)=>a.answer===HISTORY_S1_DOSSIERS[i].correct?[]:[cases[i]])];
  return {available:true,state:"graded",grade:historyExamGrade(r,f),feedback:review.length?"Revise os fundamentos de "+review.join("; ")+".":"Domínio demonstrado na teoria e nos três dossiês."};
 }
 const q=questions[r.answers.length];
 if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const d=HISTORY_S1_DOSSIERS[r.cases.length];
 if(d)return {available:true,state:"practice",number:r.cases.length+1,total:3,observed:r.observed,dossier:{id:d.id,title:d.title,cards:d.cards,question:d.question,options:d.options}};
 return {available:true,state:"return"};
}
function teacher(a,f){return ready(f)&&a?.confirmed===true&&a.room===HISTORY_S1_SPEC.room&&a.actor?.kind==="teacher"&&a.actor.label===HISTORY_S1_SPEC.teacher&&a.actor.roomId===HISTORY_S1_SPEC.teacherRoom&&a.actor.personId==="faculty-magnus-everhart"&&a.actor.id==="school-citizen-"+a.actor.personId;}
export function historyExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validHistoryExam(r,f))return no(r,"A avaliação exige presença com Magnus Everhart na Biblioteca Central, no horário de História.");
 const v=historyExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:HISTORY_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],cases:[],observed:0,submitted:false,...(r?.submitted?{previousBest:bestAttempt(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&v.question.id===a.question&&validOptions(v.question.options,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:historyExamGrade(record,f)};}
 return no(r,"Esta etapa ainda não está disponível.");
}
const count=m=>Number(Boolean(m&1))+Number(Boolean(m&2))+Number(Boolean(m&4));
export function historyExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,type="interact",answer,dossierId}={}){
 const v=historyExamView(r,f),idx=HISTORY_STUDY_ACTORS.indexOf(actorId),a=layout?.actors?.[idx],bounds=layout?.room;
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

// Year 1 second semester begins after the first 16 complete weeks. A
// submitted passing attempt (including a retained best attempt) is required.
export const HISTORY_S2_IDS=Object.freeze(Array.from({length:14},(_,i)=>"y1_historia_"+(i+15)));
export const historyS2Ready=(record,facts)=>Number.isInteger(facts?.actionDay)&&Math.floor((facts.actionDay-2)/7)+1>=17&&(historyExamGrade(record,facts)?.total??0)>=60;
export const historyS2Coherent=(progress,record,facts)=>!HISTORY_S2_IDS.some(id=>progress?.records?.[id]?.stage>0)||historyS2Ready(record,facts);
export function recoverHistoryS2(progress,record,facts){
 if(historyS2Coherent(progress,record,facts))return progress;
 const records={...progress.records};for(const id of HISTORY_S2_IDS)delete records[id];
 const r=progress.historyStudy;return {...progress,records,...(r?{historyStudy:{...r,observed:r.observed.slice(0,13),verified:r.verified.slice(0,13)}}:{})};
}
