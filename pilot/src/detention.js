// Five original manual chores; state is an idempotent disciplinary ledger.
// No magic, money, XP, time wait, grades or unrelated narrative are awarded.
export const DETENTION_SECTOR="academic-floor-2";
export const DETENTION_ROOM="sala_detencao";
export const DETENTION_SUPERVISOR="staff-breno-fendral";
export const DETENTION_SUPERVISOR_POINT=Object.freeze({x:-6.8,z:4.25});
const PH=Object.freeze({Aurora:true,Brumafria:true,Raizalta:true});
const task=(id,title,steps)=>Object.freeze({id,title,steps:Object.freeze(steps.map(([key,label,x,z])=>Object.freeze({id:"detention-"+id+"-"+key,label,x,z,radius:1.18,kind:"detention-task",roomId:DETENTION_ROOM})))});
export const DETENTION_TYPES=Object.freeze([
 task("sweep","Varrer e recolher resíduos",[
 ["collect","Retirar a vassoura manual",-9,1.05],["dust1","Varrer o corredor norte",-11.3,2.45],["dust2","Varrer a área das carteiras",-16.0,2.20],["dust3","Varrer junto ao armário",-18.5,3.8],["dust4","Varrer a faixa sul",-12.8,4.55],["return","Guardar a vassoura e os resíduos",-9,1.05]]),
 task("books","Organizar livros por código",[
 ["a","Retirar ficha A-02 da mesa",-13.2,1.05],["a-shelf","Guardar A-02 na prateleira A",-18.4,.45],["b","Retirar ficha B-04 da mesa",-13.2,1.05],["b-shelf","Guardar B-04 na prateleira B",-18.4,1.65],["c","Retirar ficha C-01 da mesa",-13.2,1.05],["c-shelf","Guardar C-01 na prateleira C",-18.4,2.85]]),
 task("clean","Limpar carteiras e instrumentos",[
 ["cloth","Retirar pano e escova",-9,1.05],["desk1","Esfregar a primeira carteira",-9.0,4.80],["desk2","Esfregar a segunda carteira",-13.2,4.80],["desk3","Esfregar a terceira carteira",-16.6,4.80],["tools","Limpar e secar os instrumentos",-13.2,1.05],["return","Lavar e guardar o pano manual",-9,1.05]]),
 task("lost","Separar objetos perdidos",[
 ["pin","Buscar o broche sem dono",-16.6,4.80],["metal","Guardar o broche na caixa de metal",-9.0,4.80],["glove","Buscar a luva sem dono",-16.6,4.80],["cloth","Guardar a luva na caixa de tecido",-13.2,4.80],["quill","Buscar a pena quebrada",-16.6,4.80],["desk","Guardar a pena na caixa de escrita",-13.2,1.05]]),
 task("supplies","Reorganizar materiais",[
 ["chalk","Retirar caixa de giz",-9.0,4.80],["cabinet","Guardar o giz no armário",-18.4,.45],["paper","Retirar pilha de pergaminhos",-13.2,4.80],["shelf","Guardar os pergaminhos",-18.4,1.65],["tools","Retirar utensílios da bancada",-16.6,4.80],["store","Guardar utensílios na caixa inferior",-18.4,2.85]])
]);
const byType=new Map(DETENTION_TYPES.map(x=>[x.id,x]));
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
const offenseOk=id=>typeof id==="string"&&/^[a-z0-9][a-z0-9:_-]{2,79}$/i.test(id);
export const emptyDetention=()=>({version:1,receipts:[]});
export function detentionRecordValid(r){
 if(r===undefined)return true;
 if(!plain(r)||r.version!==1||Object.keys(r).length!==2||!Array.isArray(r.receipts)||r.receipts.length>64)return false;
 const seen=new Set();let activeSeen=false,queuedSeen=false;
 for(const e of r.receipts){
  const d=byType.get(e?.type);
  if(!plain(e)||Object.keys(e).length!==7||!offenseOk(e.offenseId)||seen.has(e.offenseId)||!d||!Object.hasOwn(PH,e.house)||!Number.isSafeInteger(e.day)||e.day<1||e.day>30000||e.penalty!==5||!["queued","serving","done"].includes(e.status)||!Number.isInteger(e.step)||e.step<0||e.step>d.steps.length)return false;
  if(e.status==="done"){if(activeSeen||queuedSeen||e.step!==d.steps.length)return false;}
  if(e.status==="serving"){if(activeSeen||queuedSeen)return false;activeSeen=true;}
  if(e.status==="queued"){if(e.step!==0)return false;queuedSeen=true;}
  seen.add(e.offenseId);
 }
 return true;
}
export function restoreDetention(r,house){
 if(!detentionRecordValid(r)||r?.receipts.some(e=>e.house!==house))return emptyDetention();
 return r?{version:1,receipts:r.receipts.map(e=>({...e}))}:emptyDetention();
}
export function detentionCoherent(r,story){
 return detentionRecordValid(r)&&(!r?.receipts.length||story?.registration===5&&story?.arrivalDayClosed===true&&Object.hasOwn(PH,story.selectedHouse)&&r.receipts.every(e=>e.house===story.selectedHouse&&e.day<=story.actionDay&&(!e.offenseId.startsWith("forbidden-library:")||/^forbidden-library:attempt-[1-9]\d*$/.test(e.offenseId)&&Number(e.offenseId.split("-").at(-1))<=Number(story.narrativeProgress?.forbiddenLibrary?.infraction??0))));
}
export function detentionSummary(r){
 const records=detentionRecordValid(r)?r?.receipts??[]:[];
 const totals={Aurora:0,Brumafria:0,Raizalta:0};for(const e of records)totals[e.house]-=e.penalty;
 return {housePointAdjustment:totals,pending:records.filter(e=>e.status!=="done").length,completed:records.filter(e=>e.status==="done").length,serving:records.some(e=>e.status==="serving")};
}
export const currentDetention=r=>detentionRecordValid(r)?r?.receipts.find(e=>e.status!=="done")??null:null;
export function assignDetentionRecord(r,{offenseId,type,house,day}={}){
 type=type??DETENTION_TYPES[(r?.receipts?.length??0)%DETENTION_TYPES.length].id;
 const no=(message)=>({ok:false,changed:false,record:r,message});
 if(!detentionRecordValid(r)||!offenseOk(offenseId)||!byType.has(type)||!Object.hasOwn(PH,house)||!Number.isSafeInteger(day)||day<1||day>30000)return no("Infração inválida.");
 const record=r??emptyDetention();
 if(record.receipts.some(e=>e.offenseId===offenseId))return {ok:true,changed:false,record,message:"Infração já registrada; nenhuma penalidade duplicada."};
 if(record.receipts.length>=64||record.receipts.some(e=>e.house!==house))return no("Registro disciplinar indisponível.");
 return {ok:true,changed:true,record:{version:1,receipts:[...record.receipts,{offenseId,type,house,day,penalty:5,status:"queued",step:0}]},message:"Infração registrada: −5 pontos para "+house+". Apresente-se a Breno Fendral na Sala de Detenção (2º nível)."};
}
function at(actor,position,blocked,body=.0){
 if(!actor||!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||Math.abs(position?.y??0)>.3||typeof blocked!=="function"||blocked(position.x,position.z))return false;
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);
 if(d>(actor.radius??1.65))return false;
 const travel=Math.max(0,d-body);for(let l=0;l<=travel;l+=.1){const t=d?l/d:0;if(blocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return false;}
 return true;
}
const update=(r,order,change)=>({version:1,receipts:r.receipts.map(e=>e.offenseId===order.offenseId?{...e,...change}:e)});
export function detentionAction(r,{actor,position,blocked,room,registered=false}={}){
 const unchanged={handled:false,ok:false,changed:false,record:r};if(room!==DETENTION_SECTOR||!actor||!registered)return unchanged;
 const order=currentDetention(r),isSupervisor=actor.id==="school-citizen-"+DETENTION_SUPERVISOR&&actor.kind==="service"&&actor.personId===DETENTION_SUPERVISOR&&actor.roomId===DETENTION_ROOM;
 const definition=order&&byType.get(order.type),next=definition?.steps[order.step],taskActor=DETENTION_TYPES.flatMap(t=>t.steps).find(x=>x.id===actor.id);
 if(!isSupervisor&&!taskActor)return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!at(isSupervisor?actor:taskActor,position,blocked,isSupervisor?1.1:0))return reply("Aproxime-se fisicamente do ponto de trabalho.");
 if(!order)return reply("A sala está reservada para o cumprimento de detenções. Não há tarefa atribuída.",{ok:true});
 if(isSupervisor){
  if(order.status==="queued")return reply("Breno: Comece "+definition.title.toLowerCase()+". Faça tudo à mão. Primeira tarefa: "+next.label+".",{ok:true,changed:true,record:update(r,order,{status:"serving"})});
  if(!next)return reply("Breno: Trabalho conferido. A detenção foi cumprida. A dedução já registrada de cinco pontos permanece; nenhuma penalidade nova.",{ok:true,changed:true,record:update(r,order,{status:"done"})});
  return reply("Breno: "+order.step+"/"+definition.steps.length+" ações feitas. Próxima tarefa: "+next.label+".",{ok:true});
 }
 if(order.status!=="serving")return reply("Primeiro apresente-se ao zelador Breno Fendral.");
 if(taskActor.id!==next?.id)return reply(next?"Ainda não. Próxima etapa manual: "+next.label+".":"As tarefas estão prontas. Volte ao zelador para conferência.");
 const step=order.step+1,upcoming=definition.steps[step];
 return reply(taskActor.label+" — realizado manualmente. "+step+"/"+definition.steps.length+". "+(upcoming?"Agora: "+upcoming.label+".":"Volte ao zelador para a conferência final."),{ok:true,changed:true,record:update(r,order,{step})});
}
export function detentionTaskActor(r){
 const order=currentDetention(r);return order?.status==="serving"?byType.get(order.type)?.steps[order.step]??null:null;
}
export function detentionView(r){const order=currentDetention(r),definition=order&&byType.get(order.type);return {...detentionSummary(r),active:order?{type:order.type,title:definition.title,status:order.status,step:order.step,total:definition.steps.length,next:definition.steps[order.step]?.label??"Voltar ao zelador"}:null};}
