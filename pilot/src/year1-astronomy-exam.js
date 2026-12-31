// Independent semester examination: inert existing models, separate graded
// receipts, no mutations to lesson records, encounter, abilities or rewards.
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS,ASTRONOMY_ROOM,ASTRONOMY_SECTOR,astronomyActors} from "./astronomy-practice.js";
export const ASTRONOMY_S1_EXAM="y1_astronomia_s1_exam";
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("orientation",ASTRONOMY_IDS[1],"O norte da carta está girado em relação ao marco fixo. O que deve preceder a leitura?",[["read","Ler a carta como está."],["align","Alinhar a carta e conferir a referência."],["move","Mover a referência para a carta."]],"align"),
 q("phase",ASTRONOMY_IDS[3],"Uma carta apresenta crescente, metade e disco quase inteiro. O que essa comparação demonstra?",[["date","A data real."],["distance","A distância entre os astros."],["fraction","A diferença de fração aparente iluminada."]],"fraction"),
 q("compare",ASTRONOMY_IDS[9],"Duas cartas simuladas mostram posições distintas e a mesma referência. Qual conclusão é válida?",[["difference","A diferença das posições relativas, sem atribuir causa."],["cause","A causa física do deslocamento."],["time","A data e hora reais."]],"difference"),
 q("scale",ASTRONOMY_IDS[12],"Dois discos de extensão aparente distinta estão sobre a mesma régua. O que pode ser afirmado?",[["near","O maior necessariamente é o mais próximo."],["extent","A diferença de extensão aparente, sem determinar distância."],["equal","A escala demonstra massas iguais."]],"extent")
]);
const A=ASTRONOMY_ACTORS;
export const ASTRONOMY_S1_CASES=Object.freeze([
 {id:"nights",index:9,title:"Posições comparadas",brief:"Leia as cartas A e B na mesma referência. Confira a posição azul de A, o marco comum, a nova posição dourada de B e retorne ao registro.",route:[A.chart,A.west,A.check,A.east,A.return]},
 {id:"alignment",index:11,title:"Alinhamento do instrumento didático",brief:"Observe o modelo, confira o marco fixo, ajuste o aro, confirme a posição alinhada e encerre pelo registro.",route:[A.chart,A.check,A.dial,A.east,A.return]},
 {id:"reading",index:13,title:"Leitura por legenda",brief:"Confirme a referência norte e localize losango azul, círculo cinza e triângulo dourado; conclua pelo registro.",route:[A.chart,A.check,A.west,A.south,A.east,A.return]}
].map(c=>Object.freeze({...c,route:Object.freeze(c.route)})));
export const ASTRONOMY_S1_SPEC=Object.freeze({id:ASTRONOMY_S1_EXAM,scope:Object.freeze(ASTRONOMY_IDS.slice(0,14)),questions,teacher:"Isolde Ravenshade",teacherRoom:ASTRONOMY_ROOM,room:ASTRONOMY_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("runes-guidance")&&ASTRONOMY_S1_SPEC.scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=15;
const allowed=(q,a)=>q.options.some(o=>o.id===a),no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validAstronomyExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validAstronomyExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==ASTRONOMY_S1_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>questions.length||!r.answers.every((a,i)=>allowed(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||typeof r.submitted!=="boolean")return false;
 return ASTRONOMY_S1_CASES.every((c,i)=>Number.isInteger(r.steps[i])&&r.steps[i]>=0&&r.steps[i]<=c.route.length&&Number.isInteger(r.errors[i])&&r.errors[i]>=0&&r.errors[i]<=10&&(!(r.steps[i]||r.errors[i])||r.answers.length===questions.length&&(i===0||r.steps[i-1]===ASTRONOMY_S1_CASES[i-1].route.length))&&(!r.submitted||r.steps[i]===c.route.length));
}
export const validAstronomyExam=(r,f)=>validAstronomyExamShape(r)&&(r===undefined||ready(f));
const grade=r=>{const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((n,s,i)=>n+(s===ASTRONOMY_S1_CASES[i].route.length?Math.max(0,20-2*r.errors[i]):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};};
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneAstronomyExam(r,f){return r&&validAstronomyExam(r,f)?JSON.parse(JSON.stringify(r)):undefined;}
export function astronomyExamGrade(r,f){const b=validAstronomyExam(r,f)?best(r):null;return b?grade(b):null;}
export function astronomyExamView(r,f){
 if(!ready(f)||!validAstronomyExam(r,f))return {available:false,missing:ASTRONOMY_IDS.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<15};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:astronomyExamGrade(r,f)};
 const q=questions[r.answers.length];if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const caseIndex=ASTRONOMY_S1_CASES.findIndex((c,i)=>r.steps[i]<c.route.length);if(caseIndex<0)return {available:true,state:"return"};
 const c=ASTRONOMY_S1_CASES[caseIndex],step=r.steps[caseIndex],index=c.index,variant=Number((index===9||index===11)&&step>=3);
 return {available:true,state:"practice",caseIndex,number:caseIndex+1,title:c.title,brief:c.brief,step,stepsTotal:c.route.length,next:c.route[step],visual:{index,step,variant,quarter:0,total:c.route.length,ready:true,exam:true}};
}
export function astronomyExamTeacherAction(r,f,a){
 if(!ready(f)||!validAstronomyExam(r,f)||a?.confirmed!==true||a.room!==ASTRONOMY_SECTOR||a.actor?.kind!=="teacher"||a.actor.label!==ASTRONOMY_S1_SPEC.teacher||a.actor.roomId!==ASTRONOMY_ROOM||a.actor.personId!=="faculty-isolde-ravenshade"||a.actor.id!=="school-citizen-"+a.actor.personId||a.actor.teaching!==true||a.actor.subject!=="Astronomia")return no(r,"A avaliação exige presença com Isolde Ravenshade na Observatório da Torre Norte, durante a aula.");
 const v=astronomyExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:ASTRONOMY_S1_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&allowed(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:astronomyExamGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
export function astronomyExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,animating=false}={}){
 const v=astronomyExamView(r,f),actor=astronomyActors(layout,null,v.visual).find(a=>a.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!actor||bounds?.id!==ASTRONOMY_ROOM)return no(r,"Prática semestral indisponível.");
 if(room!==ASTRONOMY_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||position.x<bounds.minX+.12||position.x>bounds.maxX-.12||position.z<bounds.minZ+.12||position.z>bounds.maxZ-.12||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Caminhe até o marcador físico.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede alcançar o marcador.");}
 if(animating)return no(r,"Aguarde a orientação do instrumento.");
 if(actorId!==v.next){const errors=[...r.errors];errors[v.caseIndex]=Math.min(10,errors[v.caseIndex]+1);return {changed:errors[v.caseIndex]!==r.errors[v.caseIndex],ok:false,record:{...r,errors},message:"Marcador fora da sequência. Confira a carta e a ficha. "+v.brief};}
 const steps=[...r.steps];steps[v.caseIndex]++;const record={...r,steps},after=astronomyExamView(record,f),done=steps[v.caseIndex]===ASTRONOMY_S1_CASES[v.caseIndex].route.length;
 return {changed:true,ok:true,record,message:done?(after.state==="return"?"Três casos registrados. Retorne a Ravenshade para entregar a avaliação.":"Caso registrado. Próximo caso: "+after.title+". "+after.brief):"Observação registrada. "+v.brief};
}

export const ASTRONOMY_S2_IDS=Object.freeze(ASTRONOMY_IDS.slice(14));
export const astronomyS2Ready=(record,facts)=>Number.isInteger(facts?.actionDay)&&Math.floor((facts.actionDay-2)/7)+1>=17&&(astronomyExamGrade(record,facts)?.total??0)>=60;
export const astronomyS2Coherent=(progress,record,facts)=>!ASTRONOMY_S2_IDS.some(id=>progress?.records?.[id]?.stage>0)||astronomyS2Ready(record,facts);
export function recoverAstronomyS2(progress,record,facts){
 if(astronomyS2Coherent(progress,record,facts))return progress;
 const records={...progress.records};for(const id of ASTRONOMY_S2_IDS)delete records[id];
 const r=progress.astronomyPractice;return {...progress,records,...(r?{astronomyPractice:{...r,steps:r.steps.slice(0,14)}}:{})};
}
