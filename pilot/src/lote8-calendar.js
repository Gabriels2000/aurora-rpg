// Controlled internal Year 1 routine; no wall clock, automatic curriculum,
// grades, punishments, privileges or year advancement.
import {arrivalComplete,maxBlockMinute,advanceExplorationClock} from "./school-day.js";
const DAY_LAST=11,NIGHT=12;
const beds=new Set(["residence-rest","residence-private-rest"]);
const houses={Aurora:"residence-aurora",Brumafria:"residence-brumafria",Raizalta:"residence-raizalta"};
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const registered=(s,w)=>s?.arrivalDayClosed===true&&arrivalComplete({...s,prepared:w?.cutsceneCompleted===true});
const dayValid=s=>Number.isSafeInteger(s?.actionDay)&&s.actionDay>=2&&Number.isInteger(s.actionBlockIndex)&&s.actionBlockIndex>=0&&s.actionBlockIndex<=NIGHT;
const research=s=>s?.narrativeProgress?.research;
const legacyClock=s=>s.actionBlockIndex===0&&!research(s)?.night||s.actionBlockIndex===NIGHT&&!!research(s)?.night;
function recordShape(r){
 return plain(r)&&Object.keys(r).length===5&&r.version===1&&Number.isSafeInteger(r.originDay)&&r.originDay>=2&&
 Number.isSafeInteger(r.rests)&&r.rests>=0&&Number.isInteger(r.period)&&r.period>=0&&r.period<=NIGHT&&typeof r.archivedNight==="boolean";
}
export function calendarProgressValid(record,story,wallet){
 if(record===undefined)return story?.arrivalDayClosed!==true||registered(story,wallet)&&dayValid(story)&&legacyClock(story);
 if(!recordShape(record)||!registered(story,wallet)||!dayValid(story)||!Number.isSafeInteger(record.originDay+record.rests)||
  story.actionDay!==record.originDay+record.rests||story.actionBlockIndex!==record.period)return false;
 const r=research(story);
 if(record.period===NIGHT)return !record.archivedNight&&["authorized","observed"].includes(r?.night);
 if(record.archivedNight)return record.rests>0&&r?.night==="observed"&&r.seal===true;
 return !r?.night;
}
// Independent facts for research validation. No new permission is inferred
// from ordinary periods or archive markers.
export function calendarResearchFacts(story,wallet){
 const valid=calendarProgressValid(story?.calendarProgress,story,wallet),record=story?.calendarProgress;
 return {ordinaryCalendar:valid&&!!record&&record.period<=DAY_LAST&&!record.archivedNight,
   archivedResearchNight:valid&&!!record&&record.archivedNight===true};
}
function baseline(story){
 return story.calendarProgress?{...story.calendarProgress}:{version:1,originDay:story.actionDay,rests:0,period:story.actionBlockIndex,archivedNight:false};
}
const refuse=message=>({ok:false,changed:false,message});
export function academicPeriodStatus(story,wallet){
 if(!registered(story,wallet)||!calendarProgressValid(story.calendarProgress,story,wallet))return {enabled:false,message:"Conclua a chegada e matrícula antes da rotina acadêmica."};
 if(story.actionBlockIndex===NIGHT)return {enabled:false,message:research(story)?.seal?"Retorne à sua cama autorizada para encerrar a investigação e descansar.":"A observação noturna supervisionada está em andamento. Conclua o primeiro selo antes de encerrar esta vigília."};
 if(story.actionBlockIndex>=DAY_LAST)return {enabled:false,message:"O período nas comunais já começou. Use a sua cama autorizada para iniciar a próxima manhã."};
 return {enabled:true,message:"Aguardar o próximo período não conclui nenhuma aula ou missão."};
}
export function academicRestStatus(story,wallet){
 if(!registered(story,wallet)||!calendarProgressValid(story.calendarProgress,story,wallet))return {enabled:false,message:"Conclua a chegada antes de iniciar a rotina."};
 if(story.actionBlockIndex===NIGHT&&!research(story)?.seal)return {enabled:false,message:"A vigília supervisionada permanece aberta até a conquista legítima do primeiro selo."};
 if(story.actionBlockIndex<DAY_LAST)return {enabled:false,message:"Continue as atividades até o período das comunais, às 19h."};
 return {enabled:true,message:"Descanse na sua cama autorizada para começar a próxima manhã. Nenhuma atividade pendente é concluída."};
}
export function calendarAction(story,wallet,action){
 if(!registered(story,wallet)||!calendarProgressValid(story.calendarProgress,story,wallet))return refuse("Rotina acadêmica ainda indisponível.");
 const r=baseline(story),period=story.actionBlockIndex;
 if(action?.type==="next-period"){
  const status=academicPeriodStatus(story,wallet);if(!status.enabled)return refuse(status.message);
  if(action.expectedDay!==story.actionDay||action.expectedPeriod!==period)return refuse("Este período já foi atualizado.");
  return {ok:true,changed:true,actionDay:story.actionDay,actionBlockIndex:period+1,actionMinute:0,calendarProgress:{...r,period:period+1},message:"Novo período da rotina. Aulas e objetivos ainda pendentes permanecem no diário."};
 }
 if(action?.type==="rest"){
  const status=academicRestStatus(story,wallet);if(!status.enabled)return refuse(status.message);
  if(action.expectedDay!==story.actionDay||action.expectedPeriod!==period)return refuse("Este descanso já foi registrado.");
  if(action.ownBed!==true||action.room!==houses[story.selectedHouse]||!beds.has(action.actor))return refuse("Use a sua cama autorizada na residência da casa.");
  if(!Number.isSafeInteger(story.actionDay+1)||!Number.isSafeInteger(r.rests+1))return refuse("Limite de segurança do calendário.");
  const archivedNight=r.archivedNight||period===NIGHT;
  return {ok:true,changed:true,actionDay:story.actionDay+1,actionBlockIndex:0,actionMinute:0,
   calendarProgress:{...r,rests:r.rests+1,period:0,archivedNight},message:"Uma nova manhã na Academia. Revise a agenda e continue as atividades pendentes."};
 }
 return refuse("Ação de calendário inválida.");
}
// Called only after the existing research engine verifies Elowen's action.
export function calendarForNightStart(story,wallet,nextResearch){
 if(!registered(story,wallet)||!calendarProgressValid(story.calendarProgress,story,wallet)||story.actionBlockIndex>NIGHT-1||
  research(story)?.night||research(story)?.reviewed!==true||nextResearch?.night!=="authorized"||nextResearch?.reviewed!==true||nextResearch.runes?.length!==10)return {ok:false};
 // Preserve exact older save shape for an ordinary legacy morning.
 return {ok:true,record:story.calendarProgress?{...baseline(story),period:NIGHT,archivedNight:false}:undefined};
}
// Movement minutes remain bounded by the existing simulation. Crossing a
// boundary merely requests the normal validated transition; no writes here.
export function advanceAcademicExploration({block,minute,carry},seconds,active,canCross){
 const next=advanceExplorationClock({block,minute,carry},seconds,active);
 const boundary=active&&canCross&&Number.isFinite(seconds)&&seconds>0&&block<DAY_LAST&&
  minute>=maxBlockMinute(block)&&Math.max(0,carry)+Math.min(seconds,.05)>=3;
 return {...next,boundary};
}
