import {DETENTION_SECTOR,DETENTION_ROOM,DETENTION_SUPERVISOR,DETENTION_SUPERVISOR_POINT} from "./detention.js";
import {staffMealDuty} from "./lote8-faculty-banquet.js";
import catalog from "../data/service-staff.json" with {type:"json"};
import {verifyLifeRoutes} from "./castle-life.js";
const F=Object.freeze;
export const SERVICE_STAFF=F(catalog.staff.map(p=>F({...p,kind:"service",personality:F(p.personality)})));
export const SERVICE_TEAM_COUNTS=F({legacySlots:catalog.historicalStaffSlots,namedAcademicTeam:catalog.historicalNamedFacultyLeadershipMonitors,services:catalog.serviceStaffCount,team:catalog.currentNamedTeamCount,students:catalog.studentCount,total:catalog.currentTotalPopulation});
export const SERVICE_PALETTES=F({"service-keeper":F(["#665746","#b18a70","#4b403a","#b8a07a"]),"service-gardener":F(["#52664a","#b98565","#73583d","#b6aa77"]),"service-nurse":F(["#e0ded1","#caa18a","#634c40","#72999a"]),"service-nurse-alt":F(["#b7d1ca","#a87555","#4c3f36","#e4e1d3"])});
const byId=new Map(SERVICE_STAFF.map(p=>[p.id,p]));
export const serviceStaffById=id=>byId.get(id)??null;
const plans=F({
 "staff-breno-fendral":{points:[[11,-6],[11,-11],[13,-11],[13,-6]],idle:{x:11,z:-11,yaw:Math.PI/2},speed:.76},
 "staff-maira-cedraluz":{points:[[5,-7.5],[5,-5.5],[6,-5.5],[6,-7.5]],idle:{x:5,z:-7.5,yaw:Math.PI/2},speed:.74},
 "staff-ivena-salgueiral":{points:[[-14,-19],[-14,-24],[-13,-24],[-13,-19]],idle:{x:-14,z:-24,yaw:Math.PI/2},speed:.63},
 "staff-noemi-alvarenga":{points:[[-10.4,-19],[-10.4,-24],[-9.4,-24],[-9.4,-19]],idle:{x:-9.4,z:-19,yaw:-Math.PI/2},speed:.62}
});
export function serviceRoutesFor({sector,plan=null,blocked,authorized=false,detentionDuty=false}={}){
 if(!authorized||typeof blocked!=="function")return [];
 const duty=detentionDuty&&sector===DETENTION_SECTOR;
 return SERVICE_STAFF.filter(p=>p.sector===sector||(duty&&p.id===DETENTION_SUPERVISOR)).flatMap(p=>{
  if(duty&&p.id===DETENTION_SUPERVISOR){
   const {x,z}=DETENTION_SUPERVISOR_POINT;
   const q={id:"service-route-detention",serviceId:p.id,roomId:DETENTION_ROOM,waypoints:[[x,z],[x-.2,z],[x-.2,z+.25],[x,z+.25]],speed:.6,phase:0,idle:{x,z,yaw:Math.PI/2},detentionSupervisor:true};
   return plan?.rooms.some(r=>r.id===DETENTION_ROOM&&!r.locked)&&verifyLifeRoutes(blocked,[q])&&!blocked(x,z)?[q]:[];
  }
  if(sector!=="garden"&&(!plan?.accessible||!plan.rooms.some(r=>r.id===p.roomId&&!r.locked)))return [];
  const q=plans[p.id],r={id:"service-route-"+p.id,serviceId:p.id,roomId:p.roomId,waypoints:q.points.map(a=>[...a]),speed:q.speed,phase:0,idle:{...q.idle}};
  return verifyLifeRoutes(blocked,[r])&&!blocked(r.idle.x,r.idle.z)?[r]:[];
 });
}
export function serviceAssignments(routes,clock){
 return routes.flatMap(route=>{
  const person=serviceStaffById(route.serviceId);if(!person||!route.detentionSupervisor&&staffMealDuty(person,clock,clock.registered===true))return [];
  if(route.detentionSupervisor)return [{route,person,duty:{area:DETENTION_ROOM,activity:"service-desk"},routine:"read"}];
  const block=clock.block,nurse=person.role==="Enfermeira";
  const walking=nurse?(person.id==="staff-ivena-salgueiral"?block%2===1:block%2===0):block!==0&&block!==5&&block!==10&&block<11;
  return [{route,person,duty:{area:person.roomId,activity:walking?"round":"service-desk"},routine:walking?"walk":"read"}];
 });
}
export function serviceGreeting(person){
 const p=serviceStaffById(person?.personId);const routine=person?.routine==="walk"?"Estou fazendo minha ronda. ":person?.routine==="read"?"Estou conferindo meus registros. ":"";return p?p.name+" · "+p.role+"\n\n"+routine+p.dialogue:null;
}
// Only fictional HP. No conditions, medications, health advice or
// academic rewards; no changes to story, wallet, academic clock or map.
export function serviceTreatment({actor,room,vitals,authorized=false}={}){
 const p=serviceStaffById(actor?.personId);
 if(!authorized||p?.role!=="Enfermeira"||p.sector!==room||actor.kind!=="service"||actor.id!=="school-citizen-"+p.id||!Number.isFinite(vitals?.hp)||!Number.isFinite(vitals?.maxHp)||vitals.maxHp<=0||vitals.hp<0||vitals.hp>vitals.maxHp)return {ok:false,changed:false,message:"A recuperação está disponível junto a uma enfermeira, na Enfermaria autorizada."};
 if(vitals.hp===vitals.maxHp)return {ok:true,changed:false,message:"Seus pontos de vida já estão completos."};
 return {ok:true,changed:true,vitals:{hp:vitals.maxHp,maxHp:vitals.maxHp},message:"Pontos de vida recuperados na Enfermaria. Nenhuma aula, missão ou item foi alterado."};
}
