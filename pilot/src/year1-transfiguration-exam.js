// Original first-semester Transfiguration examination. Same authorized
// physical props, independent graded cases and real state/gesture receipts.
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS as A,TRANSFIG_SECTOR,TRANSFIG_ROOM} from "./transfiguration-practice.js";
import {createTransfigurationExam} from "./transfiguration-exam-core.js";
export const TRANSFIG_S1_EXAM="y1_transfiguracao_s1_exam";
const scope=Object.freeze(Array.from({length:14},(_,i)=>"y1_transfiguracao_"+String(i+1).padStart(2,"0")));
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("matter","y1_transfiguracao_06","Uma ficha de madeira adquire a cor de um tecido sem mudar o contorno. O que pode ser afirmado?",[["material","A matéria se tornou tecido."],["pigment","A propriedade visual mudou; a matéria não foi transfigurada."],["shape","O contorno necessariamente mudou."]],"pigment"),
 q("proportion","y1_transfiguracao_09","Uma peça de 0,24 × 0,16 m passa a medir 0,36 × 0,24 m. Que relação se mantém?",[["height","Somente a altura é proporcional."],["difference","A diferença absoluta entre as medidas é constante."],["ratio","A razão largura/altura, pois ambas cresceram pelo fator 1,5."]],"ratio"),
 q("incomplete","y1_transfiguracao_11","Uma miniatura deveria ter seis faces, mas uma parte do contorno continua circular. Qual registro é correto?",[["partial","Transformação incompleta, exige verificação e correção."],["done","Transformação completa por ter algumas faces."],["matter","A cor define que a matéria mudou."]],"partial"),
 q("sequence","y1_transfiguracao_14","A ficha B deve ficar alterada enquanto A é transformada. A reversão pedida começa por A. Qual plano respeita o enunciado?",[["separate","Alterar e reverter B antes de alterar A."],["both","Alterar B, alterar A, conferir ambas, reverter A, reverter B."],["early","Alterar A primeiro e reverter B sem conferir."]],"both")
]);
const op=(action,target,property,from,to,gesture=false)=>Object.freeze({action,target,property,from,to,...(gesture?{gesture:true}:{})});
const kase=(id,title,brief,actions,operations)=>Object.freeze({id,title,brief,actions:Object.freeze(actions),operations:Object.freeze(operations)});
export const TRANSFIG_S1_CASES=Object.freeze([
 kase("paper-return","Reversão contextual","A ficha docente indica a folha D preparada. Compare-a com o modelo, execute a reversão autorizada e devolva D ao plano, sem alterar a referência.",
  [A.card,A.paper,A.paperModel,A.reverse,A.paper,A.card],{1:op("prepare","paper","paper-fold","flat","folded"),5:op("restore","paper","paper-fold","folded","flat")}),
 kase("token-correction","Reconhecimento e correção","A peça E está incompleta. Identifique a representação integral, registre a necessidade de correção e demonstre o resultado antes de restaurar a peça.",
  [A.card,A.token,A.tokenModel,A.reverse,A.token,A.reverse,A.token,A.card],{1:op("prepare","token","token-shape","small-circle","partial-hex"),5:op("apply","token","token-shape","partial-hex","hex"),7:op("restore","token","token-shape","hex","small-circle")}),
 kase("inverse-order","Precisão e sequência inversa","Primeiro B em losango, depois A em círculo por gesto preciso. Confira simultaneamente. Restaure A primeiro e B por último.",
  [A.card,A.b,A.diamond,A.b,A.a,A.circle,A.a,A.reverse,A.a,A.b,A.card],{4:op("apply","b","shape","square","diamond"),7:op("apply","a","shape","square","circle",true),9:op("restore","a","shape","circle","square"),10:op("restore","b","shape","diamond","square")})
]);
export const TRANSFIG_S1_SPEC=Object.freeze({id:TRANSFIG_S1_EXAM,scope,questions,teacher:"Eveline Thorne",teacherRoom:TRANSFIG_ROOM,room:TRANSFIG_SECTOR});
const first=createTransfigurationExam(TRANSFIG_S1_SPEC,TRANSFIG_S1_CASES,{week:15});
export const {validTransfigurationExamShape,validTransfigurationExam,cloneTransfigurationExam,transfigurationExamGrade,transfigurationExamView,transfigurationExamTeacherAction,transfigurationExamPracticeAction}=first;

export const TRANSFIG_S2_IDS=Object.freeze(TRANSFIG_EXERCISES.slice(14).map(s=>s.lesson));
export function transfigurationS2Allowed(id,exam,facts){
 if(!/^y1_transfiguracao_(1[5-9]|2[0-8])$/.test(id??""))return true;
 return Math.floor(((facts?.actionDay??2)-2)/7)+1>=17&&transfigurationExamGrade(exam,facts)!==null;
}
export function transfigurationS2RecordsAuthorized(progress,exam,facts){
 return !TRANSFIG_S2_IDS.some((id,i)=>(progress?.records?.[id]?.stage??0)>0||(progress?.transfigurationPractice?.steps?.[i+14]??0)>0)||transfigurationS2Allowed(TRANSFIG_S2_IDS[0],exam,facts);
}
export function recoverTransfigurationS2(progress,exam,facts){
 if(transfigurationS2RecordsAuthorized(progress,exam,facts))return progress;
 const records={...progress.records};for(const id of TRANSFIG_S2_IDS)delete records[id];
 return {...progress,records,...(progress.transfigurationPractice?{transfigurationPractice:{...progress.transfigurationPractice,steps:progress.transfigurationPractice.steps.slice(0,14)}}:{})};
}
