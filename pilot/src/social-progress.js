import {createStudentRoster,createFacultyRoster} from "./school-population.js";
import {validSocialEvents,socialEventsCoherent,socialSummary,socialConversation,answerSocialEpisode} from "./lote8-social-memory.js";
// Original identity records remain accepted. Version 2 adds bounded authored
// memory events, not an editable point balance, rewards, or authorization.
const roster=new Map([...createStudentRoster(),...createFacultyRoster()].filter(p=>!p.fixed).map(p=>[p.id,p]));
const plain=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const peer=id=>roster.get(id)?.kind==="student"&&roster.get(id)?.year===1;
const validMet=met=>Array.isArray(met)&&met.length>0&&met.length<=roster.size&&met.every(id=>roster.has(id))&&new Set(met).size===met.length;
const validRoom=room=>room==="hall"||typeof room==="string"&&(room.startsWith("academic-")||["residence-aurora","residence-brumafria","residence-raizalta","cloister","court-artes","court-fundadores"].includes(room));
export function validContacts(record){
 if(record===undefined)return true;
 if(!plain(record)||!validMet(record.met))return false;
 if(record.version===1)return Object.keys(record).length===2;
 return record.version===2&&Object.keys(record).length===3&&plain(record.memories)&&Object.keys(record.memories).length>0&&
  Object.keys(record.memories).every(id=>record.met.includes(id)&&peer(id)&&validSocialEvents(record.memories[id]));
}
export function contactsCoherent(record,facts){
 return validContacts(record)&&(record===undefined||facts?.registered===true&&
  (record.version===1||Object.values(record.memories).every(events=>socialEventsCoherent(events,facts))));
}
export function cloneContacts(record){
 if(!validContacts(record)||!record)return undefined;
 return record.version===1?{version:1,met:[...record.met]}:{version:2,met:[...record.met],memories:Object.fromEntries(Object.entries(record.memories).map(([id,events])=>[id,events.map(e=>({...e}))]))};
}
export function knownContacts(record){
 return validContacts(record)?(record?.met??[]).map(id=>{const p=roster.get(id);return {id,name:p.name,kind:p.kind,house:p.house??null,year:p.year??null,subjects:p.subjects??[],...(peer(id)?{relationship:socialSummary(record.memories?.[id]??[])}:{})};}):[];
}
export function meetContact(record,facts,action){
 const unchanged={changed:false,contacts:record};
 if(!facts?.registered||!contactsCoherent(record,facts)||action?.type!=="meet"||!roster.has(action.personId)||!validRoom(action.room))return unchanged;
 if(record?.met.includes(action.personId))return unchanged;
 return {changed:true,contacts:{...(cloneContacts(record)??{version:1}),met:[...(record?.met||[]),action.personId]}};
}
// Actor and room must be re-confirmed by the live population controller on
// every answer; the record engine checks identity, scope, facts and event order.
export function contactConversation(record,facts,actor,room){
 if(!contactsCoherent(record,facts)||!validRoom(room)||!peer(actor?.personId)||actor.id!=="school-citizen-"+actor.personId||!record?.met.includes(actor.personId))return null;
 return socialConversation(record.memories?.[actor.personId]??[],facts);
}
export function contactMemoryAction(record,facts,action){
 const unchanged={changed:false,contacts:record};
 if(action?.type!=="social-answer"||!contactConversation(record,facts,action.actor,action.room))return unchanged;
 const id=action.actor.personId,result=answerSocialEpisode(record.memories?.[id]??[],facts,action);
 if(!result.changed)return {...unchanged,message:result.message};
 const next={version:2,met:[...record.met],memories:{...cloneContacts(record).memories,[id]:result.events}};
 if(!contactsCoherent(next,facts))return unchanged;
 return {changed:true,contacts:next,message:result.message,summary:result.summary};
}
// Local recovery only. Portable import must keep using contactsCoherent on
// the original record before normalizing; never accept invalid evidence there.
export function salvageContacts(record,facts){
 if(contactsCoherent(record,facts))return cloneContacts(record);
 if(facts?.registered===true&&plain(record)&&record.version===2&&validMet(record.met)){
  const memories=plain(record.memories)?Object.fromEntries(Object.entries(record.memories).filter(([id,events])=>record.met.includes(id)&&peer(id)&&socialEventsCoherent(events,facts)).map(([id,events])=>[id,events.map(e=>({...e}))])):{};
  return Object.keys(memories).length?{version:2,met:[...record.met],memories}:{version:1,met:[...record.met]};
 }
 return undefined;
}
