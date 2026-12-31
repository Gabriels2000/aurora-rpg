import {year2AcademicCalendar,year2AcademicEntryCoherent,YEAR2_ACADEMIC_GRID} from "./year2-academic-entry.js";
// First introductory Year 2 competency, connected to the official enrollment.
// Never infer enrollment from date or the opening report.
import {year2OpeningView} from "./year2-greenhouse-opening.js";
import {gardenExpansion} from "./garden-expansion.js";
import {gardenLocation,gardenBlocked,gardenPlan} from "./greenhouse-garden.js";
export const ROOTS_COMPETENCY="plan_y2_herbologia_c01",ROOTS_LESSONS=Object.freeze(["plan_y2_herbologia_l01","plan_y2_herbologia_l02"]);
export const ROOTS_ROOM="garden",ROOTS_ANNEX="greenhouse-annex-herbs",ROOTS_TEACHER="school-citizen-faculty-lysandra-florent";
const SHELVES=gardenExpansion.fixtures.filter(x=>x.kind==="label-shelf"&&x.annex===ROOTS_ANNEX).sort((a,b)=>a.x-b.x);
export const ROOTS_MODELS=Object.freeze([
 Object.freeze({id:"y2-roots-pivot",name:"Réplica A · raiz principal",shelf:SHELVES[0],description:"Um eixo central espesso, com ramificações laterais mais finas. Registre o padrão principal, não o nome de uma espécie."}),
 Object.freeze({id:"y2-roots-fibrous",name:"Réplica B · raízes fasciculadas",shelf:SHELVES[1],description:"Vários eixos finos de comprimento semelhante partem de uma base comum. Nenhuma raiz principal domina o modelo."})
]);
const A=ROOTS_MODELS[0],B=ROOTS_MODELS[1];
const actors=ROOTS_MODELS.map(t=>Object.freeze({id:t.id,label:t.name,kind:"year2-roots",roomId:ROOTS_ANNEX,x:Math.sign(t.shelf.x)*(Math.abs(t.shelf.x)-t.shelf.w/2-.75),z:t.shelf.z,radius:.70}));
const compare=Object.freeze({...gardenPlan.anchors[ROOTS_ANNEX],id:"y2-roots-comparison",label:"Conferir comparação de raízes",kind:"year2-roots",x:0,z:-17.6,radius:.85,roomId:ROOTS_ANNEX});
export const ROOTS_ACTORS=Object.freeze([...actors,compare]);
const seq=Object.freeze(["briefing","pivot","fibrous","comparison","report"]);
const options=Object.freeze([Object.freeze({id:"structure",label:"A tem um eixo dominante; B tem vários eixos semelhantes. Não identificam uma espécie por si só."}),Object.freeze({id:"species",label:"A e B comprovam duas espécies raras específicas."}),Object.freeze({id:"color",label:"A cor basta para identificar uma planta."})]);
export function year2RootsEnrollment(p,f,{historical=false}={}){
 if(!p?.year2AcademicEntry||!year2AcademicEntryCoherent(p.year2AcademicEntry,p,f)||!year2OpeningView(p,f).done)return false;
 const calendar=year2AcademicCalendar(p,f),subject=calendar.subjects.find(x=>x.id==="herbologia");
 return (calendar.active||historical&&calendar.status==="calendar-ended")&&subject?.teacherStatus==="confirmed"&&subject.teacher==="Lysandra Florent";
}
export function rootsEligible(p,f){return year2RootsEnrollment(p,f);}
const weekOf=(day,start)=>Math.floor((day-start)/7)+1;
export function validRootsRecord(r){
 return r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&Array.isArray(r.events)&&r.events.length>0&&r.events.length<=seq.length&&Array.from(r.events).every((e,i)=>e&&Object.keys(e).length===3&&e.id===seq[i]&&Number.isSafeInteger(e.day)&&e.day>=2&&Number.isInteger(e.block)&&e.block>=0&&e.block<=11&&(i===0||e.day>r.events[i-1].day||e.day===r.events[i-1].day&&e.block>=r.events[i-1].block));
}
export function rootsCoherent(r,p,f){
 if(!validRootsRecord(r))return false;
 if(r===undefined)return true;
 if(!year2RootsEnrollment(p,f,{historical:true}))return false;
 const start=p.year2AcademicEntry.startDay;
 const scheduled=e=>{const week=weekOf(e.day,start),day=YEAR2_ACADEMIC_GRID[(e.day-1)%7];return week>=1&&week<=32&&(week-1)%16<14&&day?.teaching===true&&day.lessons.some(l=>l.block===e.block&&l.id==="herbologia"&&l.teacherStatus==="confirmed"&&l.teacher==="Lysandra Florent");};
 return r.events.every(e=>e.day>=start&&e.day<=Math.min(f.actionDay,start+223)&&(e.day!==f.actionDay||e.block<=f.actionBlockIndex)&&(!["briefing","report"].includes(e.id)||scheduled(e)))&&
   (r.events.length<4||weekOf(r.events[3].day,start)>=2&&weekOf(r.events[3].day,start)>weekOf(r.events[2].day,start));
}
export function cloneRoots(r,p,f){return r&&rootsCoherent(r,p,f)?{version:1,events:r.events.map(e=>({...e}))}:undefined;}
export function rootsView(p,f){
 const eligible=rootsEligible(p,f),r=p?.year2Roots,step=rootsCoherent(r,p,f)?r?.events.length??0:0,done=step===seq.length;
 const nextWeek=step===3?Math.max(2,weekOf(r.events[2].day,p.year2AcademicEntry.startDay)+1):null;
 const waitingWeek=!!(eligible&&nextWeek&&weekOf(f.actionDay,p.year2AcademicEntry.startDay)<nextWeek);
 return {eligible,step,total:seq.length,done,next:eligible&&!done?seq[step]??null:null,waitingWeek,nextWeek,
  trainingDone:step>=3,comparisonDone:step>=4};
}
export function rootsActors(p,f){
 const v=rootsView(p,f);if(!v.eligible||v.done||v.waitingWeek)return [];
 return v.next==="pivot"||v.next==="fibrous"?actors.slice():v.next==="comparison"?[compare]:[];
}
export function rootsPracticeAvailable(p,f){const v=rootsView(p,f);return v.eligible&&!v.done&&!v.waitingWeek;}
const near=(position,a,blocked)=>!!position&&[position.x,position.z,position.y??0,a?.x,a?.z].every(Number.isFinite)&&Math.abs(position.y??0)<=.2&&Math.hypot(position.x-a.x,position.z-a.z)<=a.radius+.03&&typeof blocked==="function"&&!blocked(position.x,position.z)&&Array.from({length:8},(_,i)=>!blocked(position.x+(a.x-position.x)*i/7,position.z+(a.z-position.z)*i/7)).every(Boolean);
const teacher=a=>a?.id===ROOTS_TEACHER&&a.personId==="faculty-lysandra-florent"&&a.label==="Lysandra Florent"&&a.kind==="teacher"&&a.teaching===true&&a.subject==="Herbologia"&&a.roomId==="greenhouse-1";
export function rootsAction(p,f,{actor,room,position,blocked,type="interact",choice=null,confirmed=false}={}){
 const r=p?.year2Roots,view=rootsView(p,f),no=(message,extra={})=>({handled:true,changed:false,record:r,message,...extra});
 if(!rootsCoherent(r,p,f)||!view.eligible)return no("Conclua O Sinal das Estufas e confirme a matrícula oficial do segundo ano.");
 if(view.waitingWeek)return no("Treino inicial registrado. A comparação individual fica disponível na semana "+view.nextWeek+" do Ano 2.");
 if(view.done)return no("A ficha de comparação já está registrada. Nenhuma planta ou habilidade foi concedida.");
 if(room!==ROOTS_ROOM)return no("Esta atividade utiliza somente as réplicas autorizadas dos Jardins.");
 const step=view.next,moving=step==="briefing"||step==="report";
 if(moving){
  if(!teacher(actor)||!confirmed||!rootsTeachingAllowed(p,f,actor)||gardenLocation(position?.x,position?.z).id!=="greenhouse-1"||!near(position,{...actor,radius:Math.min(actor.radius??1.4,1.4)},blocked)||!near(position,{...actor,radius:Math.min(actor.radius??1.4,1.4)},gardenBlocked))return no("Aproxime-se de Lysandra durante a aula autorizada na Estufa de Botânica.");
  if(type==="interact")return no(step==="briefing"?"Lysandra • Observe os dois modelos de raízes do Viveiro. São réplicas inertes; não recolha plantas.":"Lysandra • Entregue a comparação e explique a diferença observada.",{offer:step});
  if(type!=="confirm"||choice!==step)return no("Confirme com a professora para registrar esta etapa.");
 }else{
  const a=step==="pivot"?actors[0]:step==="fibrous"?actors[1]:compare;
  if(actor?.id!==a.id||gardenLocation(position?.x,position?.z).id!==ROOTS_ANNEX||!near(position,a,blocked)||!near(position,a,gardenBlocked))return no("Caminhe até a próxima réplica indicada, na trilha autorizada.");
  if(step==="comparison"){
   if(type==="interact")return no("Compare as duas estruturas de raízes.",{choices:options});
   if(type!=="choose"||choice!=="structure")return no("Reveja a estrutura observada; cor ou semelhança não comprovam uma espécie.",{choices:options});
  }else if(type!=="interact")return no("Observe a réplica presencialmente.");
 }
 const record={version:1,events:[...(r?.events??[]),{id:step,day:f.actionDay,block:f.actionBlockIndex}]};if(!rootsCoherent(record,p,f))return no("A etapa não corresponde ao calendário acadêmico validado.");
 const message=step==="briefing"?"Vá às duas prateleiras de etiquetas no Viveiro de Ervas.":step==="pivot"?A.description+" Agora confira B.":step==="fibrous"?B.description+" Treino concluído. Retorne na próxima semana acadêmica para comparar.":step==="comparison"?"Comparação correta. Volte à professora e explique o registro.":"Identificação estrutural registrada: raiz principal e raízes fasciculadas. Nenhuma espécie, semente, cura, magia ou nova permissão concedida.";
 return {handled:true,changed:true,record,message,completed:step==="report"};
}
export function rootsNote(p,f){return rootsView(p,f).done?{title:"Identificação por raízes · Ano 2",place:"Viveiro de Ervas",detail:"Comparei duas réplicas inertes: eixo principal com laterais e vários eixos semelhantes. A forma sozinha não identifica uma espécie."}:null;}

export function rootsTeachingAllowed(p,f,actor){const c=year2AcademicCalendar(p,f);return rootsEligible(p,f)&&teacher(actor)&&c.teachingDay===true&&c.scheduledSubject?.id==="herbologia"&&c.scheduledSubject.teacherStatus==="confirmed"&&c.scheduledSubject.teacher==="Lysandra Florent";}
