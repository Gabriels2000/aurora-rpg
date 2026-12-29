import {createStudentRoster,createFacultyRoster} from "./school-population.js";
// Identity records only: meeting a real visible citizen is not a friendship
// level, quest completion, reward, or authorization.
const roster=new Map([...createStudentRoster(),...createFacultyRoster()].filter(p=>!p.fixed).map(p=>[p.id,p]));
export function validContacts(record){
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&
  Array.isArray(record.met)&&record.met.length>0&&record.met.length<=roster.size&&record.met.every(id=>roster.has(id))&&new Set(record.met).size===record.met.length;
}
export function contactsCoherent(record,facts){return validContacts(record)&&(record===undefined||facts.registered===true);}
export function knownContacts(record){
 return validContacts(record)?(record?.met??[]).map(id=>{const p=roster.get(id);return {id,name:p.name,kind:p.kind,house:p.house??null,year:p.year??null,subjects:p.subjects??[]};}):[];
}
export function meetContact(record,facts,action){
 const unchanged={changed:false,contacts:record};
 if(!facts.registered||!contactsCoherent(record,facts)||action?.type!=="meet"||!roster.has(action.personId)||
    (action.room!=="hall"&&!action.room?.startsWith("academic-")&&!["residence-aurora","residence-brumafria","residence-raizalta","cloister","court-artes","court-fundadores"].includes(action.room)))return unchanged;
 if(record?.met.includes(action.personId))return unchanged;
 return {changed:true,contacts:{version:1,met:[...(record?.met||[]),action.personId]}};
}
