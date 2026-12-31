import {astronomyS2Ready} from "./year1-astronomy-exam.js";
// Independent semester examination: inert existing models, separate graded
// receipts, no mutations to lesson records, encounter, abilities or rewards.
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS,ASTRONOMY_ROOM,ASTRONOMY_SECTOR,astronomyActors} from "./astronomy-practice.js";
export const ASTRONOMY_S2_EXAM="y1_astronomia_s2_exam";
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("conditions",ASTRONOMY_IDS[15],"A carta A mostra dois pontos. Em B uma máscara encobre o leste. Qual nota descreve a condição observada?",[["weather","Choveu no céu real."],["visibility","Em B o leste está encoberto; não se conclui ausência do ponto."],["lost","O astro deixou de existir."]],"visibility"),
 q("evidence",ASTRONOMY_IDS[16],"Duas marcas estão próximas no desenho, sem escala. O que é possível concluir?",[["near","Estão próximas no desenho; distância física não foi determinada."],["mass","Têm massas iguais."],["distance","A proximidade real está comprovada."]],"near"),
 q("correction",ASTRONOMY_IDS[22],"A anotação A diz leste, mas a marca observada está a oeste. Como corrigir a leitura?",[["erase","Apagar a anotação anterior sem registro."],["rotate","Girar a carta até confirmar o erro."],["revise","Conferir norte, registrar oeste na versão B e preservar A."]],"revise"),
 q("map",ASTRONOMY_IDS[27],"Um mapa didático pessoal registra três formas e posições relativas. Qual descrição é adequada?",[["map","Carta de estudo com referência e marcas observadas, sem atribuir data ou posição de astros reais."],["gps","Mapa em tempo real produzido pelo aparelho."],["permission","Atlas que concede acesso a novas alas."]],"map")
]);
const A=ASTRONOMY_ACTORS;
export const ASTRONOMY_S2_CASES=Object.freeze([
 {id:"revision",index:22,title:"Revisão de uma anotação",brief:"Compare a anotação A com o marco norte e o símbolo azul a oeste. Confirme a ficha B corrigida, mantendo as duas versões, e retorne ao registro.",route:[A.chart,A.check,A.west,A.east,A.return]},
 {id:"instrument",index:23,title:"Aplicação no instrumento inerte",brief:"Confira marco fixo, ajuste o aro didático autorizado, inspecione o indicador de alinhamento e retorne ao registro. Não há observação de equipamento real.",route:[A.chart,A.check,A.dial,A.east,A.return]},
 {id:"personal-map",index:27,title:"Apresentação do mapa didático",brief:"Confirme o norte, localize losango oeste, círculo sul e triângulo leste; conclua o mapa no registro, sem deduzir observações reais.",route:[A.chart,A.check,A.west,A.south,A.east,A.return]}
].map(c=>Object.freeze({...c,route:Object.freeze(c.route)})));
export const ASTRONOMY_S2_SPEC=Object.freeze({id:ASTRONOMY_S2_EXAM,scope:Object.freeze(ASTRONOMY_IDS.slice(14,28)),questions,teacher:"Isolde Ravenshade",teacherRoom:ASTRONOMY_ROOM,room:ASTRONOMY_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("runes-guidance")&&astronomyS2Ready(f.semesterAstronomyExam,f)&&ASTRONOMY_S2_SPEC.scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31;
const allowed=(q,a)=>q.options.some(o=>o.id===a),no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validAstronomyS2ExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validAstronomyS2ExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==ASTRONOMY_S2_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>questions.length||!r.answers.every((a,i)=>allowed(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||typeof r.submitted!=="boolean")return false;
 return ASTRONOMY_S2_CASES.every((c,i)=>Number.isInteger(r.steps[i])&&r.steps[i]>=0&&r.steps[i]<=c.route.length&&Number.isInteger(r.errors[i])&&r.errors[i]>=0&&r.errors[i]<=10&&(!(r.steps[i]||r.errors[i])||r.answers.length===questions.length&&(i===0||r.steps[i-1]===ASTRONOMY_S2_CASES[i-1].route.length))&&(!r.submitted||r.steps[i]===c.route.length));
}
export const validAstronomyS2Exam=(r,f)=>validAstronomyS2ExamShape(r)&&(r===undefined||ready(f));
const grade=r=>{const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((n,s,i)=>n+(s===ASTRONOMY_S2_CASES[i].route.length?Math.max(0,20-2*r.errors[i]):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};};
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneAstronomyS2Exam(r,f){return r&&validAstronomyS2Exam(r,f)?JSON.parse(JSON.stringify(r)):undefined;}
export function astronomyS2ExamGrade(r,f){const b=validAstronomyS2Exam(r,f)?best(r):null;return b?grade(b):null;}
export function astronomyS2ExamView(r,f){
 if(!ready(f)||!validAstronomyS2Exam(r,f))return {available:false,awaitingS1:!astronomyS2Ready(f?.semesterAstronomyExam,f),missing:ASTRONOMY_S2_SPEC.scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted){const b=best(r),topics=["condições de observação","limites de evidência","correção de observação","mapa didático"],review=[...b.answers.flatMap((a,i)=>a===questions[i].correct?[]:[topics[i]]),...b.errors.flatMap((n,i)=>n?[ASTRONOMY_S2_CASES[i].title]:[])];return {available:true,state:"graded",grade:astronomyS2ExamGrade(r,f),feedback:review.length?"Revise "+review.join("; ")+".":"Domínio demonstrado nos três modelos."};}
 const q=questions[r.answers.length];if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const caseIndex=ASTRONOMY_S2_CASES.findIndex((c,i)=>r.steps[i]<c.route.length);if(caseIndex<0)return {available:true,state:"return"};
 const c=ASTRONOMY_S2_CASES[caseIndex],step=r.steps[caseIndex],index=c.index,variant=Number((index===22||index===23)&&step>=3||index===27&&step>=6);
 return {available:true,state:"practice",caseIndex,number:caseIndex+1,title:c.title,brief:c.brief,step,stepsTotal:c.route.length,next:c.route[step],visual:{index,step,variant,quarter:0,total:c.route.length,ready:true,exam:true}};
}
export function astronomyS2ExamTeacherAction(r,f,a){
 if(!ready(f)||!validAstronomyS2Exam(r,f)||a?.confirmed!==true||a.room!==ASTRONOMY_SECTOR||a.actor?.kind!=="teacher"||a.actor.label!==ASTRONOMY_S2_SPEC.teacher||a.actor.roomId!==ASTRONOMY_ROOM||a.actor.personId!=="faculty-isolde-ravenshade"||a.actor.id!=="school-citizen-"+a.actor.personId||a.actor.teaching!==true||a.actor.subject!=="Astronomia")return no(r,"A avaliação exige presença com Isolde Ravenshade na Observatório da Torre Norte, durante a aula.");
 const v=astronomyS2ExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:ASTRONOMY_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&allowed(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:astronomyS2ExamGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
export function astronomyS2ExamPracticeAction(r,f,{actorId,room,position,layout,isBlocked,animating=false}={}){
 const v=astronomyS2ExamView(r,f),actor=astronomyActors(layout,null,v.visual).find(a=>a.id===actorId),bounds=layout?.room;
 if(v.state!=="practice"||!actor||bounds?.id!==ASTRONOMY_ROOM)return no(r,"Prática semestral indisponível.");
 if(room!==ASTRONOMY_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||position.x<bounds.minX+.12||position.x>bounds.maxX-.12||position.z<bounds.minZ+.12||position.z>bounds.maxZ-.12||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Caminhe até o marcador físico.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede alcançar o marcador.");}
 if(animating)return no(r,"Aguarde a orientação do instrumento.");
 if(actorId!==v.next){const errors=[...r.errors];errors[v.caseIndex]=Math.min(10,errors[v.caseIndex]+1);return {changed:errors[v.caseIndex]!==r.errors[v.caseIndex],ok:false,record:{...r,errors},message:"Marcador fora da sequência. Confira a carta e a ficha. "+v.brief};}
 const steps=[...r.steps];steps[v.caseIndex]++;const record={...r,steps},after=astronomyS2ExamView(record,f),done=steps[v.caseIndex]===ASTRONOMY_S2_CASES[v.caseIndex].route.length;
 return {changed:true,ok:true,record,message:done?(after.state==="return"?"Três casos registrados. Retorne a Ravenshade para entregar a avaliação.":"Caso registrado. Próximo caso: "+after.title+". "+after.brief):"Observação registrada. "+v.brief};
}
