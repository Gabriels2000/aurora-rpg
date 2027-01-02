// New learners train before the original Lumen unlock. Old saves retain
// their exact spellUnlocked / questStep / lantern records.
import {evaluateLessonGesture} from "./lesson-gesture.js";
const arc=Object.freeze(Array.from({length:25},(_,i)=>{const t=i/24,u=1-t;return Object.freeze([u*u*.22+2*u*t*.43+t*t*.79,u*u*.72+2*u*t*(-.06)+t*t*.45]);}));
export const ARRIVAL_LUMEN_GESTURE=Object.freeze({id:"arrival-lumen-arc",action:"arrival-lumen-trace",guide:true,
 labels:Object.freeze(["A","B","C"]),points:arc,waypoints:Object.freeze([arc[0],arc[12],arc[24]])});
export function arrivalLumenContext({room,questStep,spellUnlocked,position,mentor,blocked}={}){
 return room==="court"&&questStep===3&&spellUnlocked===false&&mentor?.id==="elowen"&&
  Number.isFinite(position?.x)&&Number.isFinite(position?.z)&&Number.isFinite(position?.y)&&Math.abs(position.y)<.20&&
  Math.hypot(position.x-mentor.x,position.z-mentor.z)<=mentor.radius+.08&&typeof blocked==="function"&&!blocked(position.x,position.z);
}
export function planArrivalLumenCommit(context,proof){
 if(!arrivalLumenContext(context))return {ok:false,message:"Retorne a Mestra Elowen por um caminho livre antes de concluir a prática."};
 if(proof?.responseObserved!==true)return {ok:false,message:"Observe a demonstração e a resposta da lanterna antes de praticar."};
 const result=evaluateLessonGesture(ARRIVAL_LUMEN_GESTURE,proof.points);
 if(!result.ok)return {ok:false,message:result.reason,score:result.score};
 return {ok:true,score:result.score,patch:{spellUnlocked:true,questStep:4},message:"Você aprendeu Lumen. A primeira lanterna será sua prática acompanhada; as outras duas serão a aplicação individual."};
}
export const arrivalLumenObjective=lit=>{
 const n=Array.isArray(lit)?new Set(lit.filter(id=>["lantern1","lantern2","lantern3"].includes(id))).size:0;
 return n===0?{title:"Lumen · prática acompanhada",detail:"Aproxime-se de uma lanterna apagada e use Lumen. Observe a resposta dourada do objeto."}:n<3?{title:"Lumen · exercício individual",detail:"Use Lumen nas outras lanternas apagadas por conta própria."}:{title:"Lumen · aplicação concluída",detail:"As três lanternas responderam. A cerimônia já pode continuar."};
};
