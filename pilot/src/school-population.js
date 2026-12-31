import {festivalRoutes,festivalWindow} from "./house-festival.js";
import {weave,dress} from "./wardrobe-textile.js";
import {facultySeatAssignments,staffMealDuty} from "./lote8-faculty-banquet.js";
import {CLUB_COOP_ROUTE} from "./club-coop-layout.js";
import {SERVICE_PALETTES,SERVICE_TEAM_COUNTS,SERVICE_STAFF,serviceAssignments} from "./service-staff.js";
import {citizenClearance} from "./lote8-population-clearance.js";
import {createNpcBodyParts,createNpcArmParts,createNpcBootParts,npcPropPose} from "./lote8-npc-art.js";
import {createSoleContactTable} from "./audit-citizen-contact.js";
import {ambientInFrustum,AMBIENT_CADENCE} from "./enchanted-ambient.js";
import {citizenActors,socialActorNearby} from "./school-conversations.js";
import {generatedStudentName} from "./student-names.js";
import {Color3,Matrix,Mesh,MeshBuilder,Quaternion,StandardMaterial,TransformNode,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
import facultyData from "../data/faculty.json" with {type:"json"};
import scheduleData from "../data/schedule.json" with {type:"json"};
import {mountCastleLife,castleLifeRoutes,verifyLifeRoutes} from "./castle-life.js";

export const SCHOOL_HOUSES=Object.freeze(["Aurora","Brumafria","Raizalta"]);
export const DEFAULT_STUDENTS_PER_YEAR=24;
export const MAX_VISIBLE_CITIZENS=8;
const fixedIds=new Set(["veyr","director","elowen","student"]);
const namedStudents={"1:Raizalta:1":{id:"student-lyra",name:"Lyra Monteverde"},"1:Brumafria:1":{id:"student-cassian",name:"Cassian Alvar"},"1:Aurora:1":{id:"student",name:"Estudante da Academia"}};
const aliases={"Aldren Valemont":"director","Seraphina Veyr":"veyr","Elowen":"elowen"};
const slug=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
export function createStudentRoster(studentsPerYear=DEFAULT_STUDENTS_PER_YEAR){
  if(!Number.isInteger(studentsPerYear)||studentsPerYear<24||studentsPerYear>48||studentsPerYear%3)throw Error("Student roster must be 24–48 pupils/year, divisible by three houses");
  const roster=[];
  for(let year=1;year<=8;year++)for(const house of SCHOOL_HOUSES)for(let ordinal=1;ordinal<=studentsPerYear/3;ordinal++){
    const known=namedStudents[`${year}:${house}:${ordinal}`];
    roster.push(Object.freeze({id:known?.id||`student-y${year}-${slug(house)}-${String(ordinal).padStart(2,"0")}`,name:known?.name||generatedStudentName(year,SCHOOL_HOUSES.indexOf(house),ordinal),house,year,ordinal,kind:"student",fixed:fixedIds.has(known?.id)}));
  }
  return Object.freeze(roster);
}
export function createFacultyRoster(data=facultyData){
  const byName=new Map();
  const ensure=name=>{
    if(!byName.has(name))byName.set(name,{id:aliases[name]||`faculty-${slug(name)}`,name,kind:"teacher",subjects:[],fixed:fixedIds.has(aliases[name])});
    return byName.get(name);
  };
  for(const p of data.leadership||[])Object.assign(ensure(p.name),{role:p.role});
  for(const p of [...(data.coreTeachers||[]),...(data.electiveTeachers||[])]){const person=ensure(p.teacher);if(!person.subjects.includes(p.subject))person.subjects.push(p.subject);}
  for(const p of data.additionalKeyStaff||[])if(p.name)Object.assign(ensure(p.name),{role:p.role});
  if(data.elowen?.name)Object.assign(ensure(data.elowen.name),{role:data.elowen.officialRole});
  return Object.freeze([...byName.values()].map(p=>Object.freeze({...p,subjects:Object.freeze(p.subjects)})));
}
const subjectArea={"Magia":"charms","Poções":"potions","Transfiguração":"transfiguration","História da Magia":"history","Herbologia":"herbology","Defesa Contra as Artes Místicas":"defense","Astronomia":"astronomy","Música Arcana":"music","Introdução às Criaturas":"creatures","Caligrafia Rúnica":"runes","Estudos e projetos":"library"};
// Year-one curriculum reconciled with already authorized rooms. Two
// introductory electives use temporary study stations; their dedicated
// year-two rooms remain locked and never receive a first-year cohort.
const teachingSite=(subject,teacher,sector,room,label,introductory=false)=>Object.freeze({subject,teacher,sector,room,label,introductory});
export const YEAR1_TEACHING_SITES=Object.freeze([
 teachingSite("Magia","Celestine Arvand","academic-floor-4","sala_de_magia_i","Sala de Magia I"),
 teachingSite("Poções","Dorian Ashcombe","academic-floor-5","laboratorio_de_pocoes","Laboratório de Poções"),
 teachingSite("Transfiguração","Eveline Thorne","academic-floor-4","sala_de_demonstracoes","Sala de Demonstrações"),
 teachingSite("História da Magia","Magnus Everhart","academic-floor-6","biblioteca_central","Biblioteca Central"),
 teachingSite("Herbologia","Lysandra Florent","garden","greenhouse-1","Estufa de Botânica"),
 teachingSite("Defesa Contra as Artes Místicas","Theron Voss","academic-floor-3","sala_de_defesa","Sala de Defesa Contra as Artes Místicas"),
 teachingSite("Astronomia","Isolde Ravenshade","academic-floor-8","observatorio_da_torre_norte","Observatório da Torre Norte"),
 teachingSite("Música Arcana","Lucien Bellamy","academic-floor-7","atelie_de_runas_e_artes","Ateliê de Runas e Artes",true),
 teachingSite("Introdução às Criaturas","Morgana Whitethorn","academic-floor-6","sala_de_estudo_silencioso","Sala de Estudo Silencioso",true),
 teachingSite("Caligrafia Rúnica","Elias Runehart","academic-floor-7","atelie_de_runas_e_artes","Ateliê de Runas e Artes")
]);
export function scheduledTeachingSite(actor,sector,clock,authorized){
 if(!authorized||!actor?.teaching||actor.kind!=="teacher"||clock?.arrival||actor.subject!==clock?.subject)return null;
 return YEAR1_TEACHING_SITES.find(site=>site.subject===actor.subject&&site.teacher===actor.label&&actor.personId===("faculty-"+slug(site.teacher))&&site.sector===sector&&site.room===actor.roomId)??null;
}
const electiveSubject={"Eletiva 1":"Astronomia","Eletiva 2":"Música Arcana","Eletiva 3":"Introdução às Criaturas","Eletiva 4":"Caligrafia Rúnica"};
export function schoolClock(clock={},data=scheduleData){
  const day=Math.max(1,Number.isSafeInteger(clock.actionDay)?clock.actionDay:1),block=Math.max(0,Math.min(12,Number.isInteger(clock.actionBlockIndex)?clock.actionBlockIndex:2));
  const weekday=(day-1)%7,lessonIndex=[2,4,6].indexOf(block);
  const rawSubject=weekday<5&&lessonIndex>=0?data.schoolWeek.weeklyGrid[weekday]?.lessons[lessonIndex]:null;
  const subject=electiveSubject[rawSubject]||rawSubject||null;
  return {day,block,weekday,subject,area:subjectArea[subject]||"academic",time:data.schoolWeek.dailyBlocks[block]?.start||"08:00",arrival:day===1,registered:clock?.registered===true};
}
export function studentDuty(person,time){
  if(person.fixed)return {area:"ground",activity:"fixed"};
  if(time.block>=11)return {area:`residence-${slug(person.house)}`,activity:"residence"};
  // The implemented first morning must feel inhabited without advancing the
  // calendar or claiming that a scheduled class has already begun.
  if(time.block===0){const bucket=hash(person.id+":"+time.day)%5;
    if(bucket===0)return {area:"ground",activity:"morning-circulation"};
    if(bucket===1)return {area:"academic",activity:"morning-study"};
    return {area:`residence-${slug(person.house)}`,activity:"residence"};
  }
  if(time.block===5||time.block===10)return {area:"banquet",activity:"meal"};
  if(time.block===1&&!time.arrival)return {area:hash(person.id+time.day)%2?"ground":"academic",activity:"transit"};
  // Arrival before regular instruction. Do not move named arrival walkers out of the hall.
  if(time.arrival){const bucket=hash(person.id)%10;return {area:person.id==="student-lyra"||person.id==="student-cassian"||bucket<6?"ground":bucket<9?"academic":"banquet",activity:"arrival"};}
  if(time.subject){
    if(person.year===1)return {area:time.area,activity:"class",subject:time.subject};
    // Only the first-year timetable is specified. Others have deterministic circulation,
    // not invented timetables or named lesson attendance.
    return hash(`${person.id}:${time.day}:${time.block}`)%5===0?{area:"ground",activity:"transit"}:{area:"academic",activity:"study"};
  }
  if(time.block===8)return {area:hash(person.id)%2?"ground":"academic",activity:"club"};
  return {area:"ground",activity:"leisure"};
}
export function teacherDuty(person,time){
  if(person.fixed)return {area:"ground",activity:"fixed"};
  if(time.subject&&person.subjects.includes(time.subject)&&!time.arrival)return {area:time.area,activity:"teaching",subject:time.subject};
  if(time.block>=11)return {area:time.block===12&&hash(person.id+time.day)%8===0?"ground":"staff",activity:"night-duty"};
  if(time.block===0){const bucket=hash(person.id+":"+time.day)%5;
    return {area:bucket===0?"ground":bucket===1?"academic":"staff",activity:"morning-duty"};
  }
  if(time.block===5||time.block===10)return {area:"banquet",activity:"meal"};
  if(time.arrival&&hash(person.id)%3===0)return {area:"academic",activity:"arrival-duty"};
  if(time.subject&&!time.arrival&&hash(person.id)%3!==0)return {area:"academic",activity:"faculty-work"};
  return {area:"ground",activity:"circulation"};
}
const lane=(id,points,speed=1.0,phase=0,area,options={})=>Object.freeze({id,waypoints:points,speed,phase,...(area?{area}:{}),...options});
export const GROUND_POPULATION_ROUTES=Object.freeze([
  lane("g0-center-east",[[3.2,-36],[3.2,-47],[1.3,-47],[1.3,-36]],1.12,0,null,{preferredId:"student-lyra"}),
  lane("g0-center-west",[[-3.4,-46],[-11,-46],[-11,-40],[-3.4,-40]],1.04,4,null,{preferredId:"student-cassian"}),
  lane("g0-center-north",[[0,-45],[0,-50],[3.1,-50],[3.1,-45]],1.18,6,null,{behavior:"read",role:"student",idle:{x:0,z:-46.2,yaw:.35}}),
  lane("g0-center-south",[[-3,-36],[-3,-30],[2,-30],[2,-36]],1.08,9,null,{role:"teacher",behavior:"read",idle:{x:-3,z:-34,yaw:.5}}),
  lane("g0-center-far-east",[[9.3,-36],[9.3,-46],[11.5,-46],[11.5,-36]],1.13,2,null,{behavior:"converse",role:"student",pair:"g0-chat-east",idle:{x:9.3,z:-42.8,yaw:Math.PI/2}}),
  lane("g0-center-far-west",[[-9.6,-36],[-9.6,-42],[-6.5,-42],[-6.5,-36]],.95,6,null,{behavior:"converse",role:"student",pair:"g0-chat-east",idle:{x:10.8,z:-42.8,yaw:-Math.PI/2}}),
  lane("g0-east-gallery",[[17.5,-38.9],[22.1,-38.9],[22.1,-46],[17.5,-46]],1.15,3,null,{behavior:"read",idle:{x:17.5,z:-40.5,yaw:.35}}),
  lane("g0-east-north",[[17.7,-48],[22.1,-48],[22.1,-53],[17.7,-53]],1.05,8),
  lane("g0-west-gallery",[[-17.5,-39],[-22,-39],[-22,-46],[-17.5,-46]],1.07,4,null,{behavior:"read",idle:{x:-17.5,z:-40.5,yaw:-.35}}),
  lane("g0-west-north",[[-17.5,-48],[-22,-48],[-22,-53],[-17.5,-53]],1.1,5),
  lane("g0-east-access",[[12.5,-39.5],[17.8,-39.5],[17.8,-40.1],[12.5,-40.1]],.9,2),
  lane("g0-west-access",[[-12.5,-39.5],[-17.8,-39.5],[-17.8,-40.1],[-12.5,-40.1]],.9,4)
]);
// Shared lounge only; route samples never enter a bedroom or a private wing.
export const RESIDENCE_POPULATION_ROUTES=Object.freeze([
 lane("residence-conversation-a",[[-2.7,2.0],[-2.7,2.8],[-2.1,2.8],[-2.1,2.0]],.62,0,null,{role:"student",behavior:"converse",pair:"residence-chat",idle:{x:-2.7,z:2.4,yaw:0}}),
 lane("residence-conversation-b",[[-2.7,3.6],[-2.7,4.4],[-2.1,4.4],[-2.1,3.6]],.64,2,null,{role:"student",behavior:"converse",pair:"residence-chat",idle:{x:-2.7,z:3.7,yaw:Math.PI}}),
 lane("residence-reading",[[2.7,.4],[3.0,.4],[3.0,1.1],[2.7,1.1]],.60,4,null,{role:"student",behavior:"read",idle:{x:3.0,z:.7,yaw:-.4}}),
 lane("residence-circulation",[[2.0,3.2],[2.0,5.4],[2.8,5.4],[2.8,3.2]],.68,5,null,{role:"student"})
]);
// Floor 2: verified corridors and banquet aisles. Never enters default-locked staff room.
export const FLOOR2_POPULATION_ROUTES=Object.freeze([
  lane("f2-entry",[[-2.2,3],[-2.2,-4],[-.5,-4],[-.5,3]],.95,0,"academic"),
  lane("f2-south-east",[[1.5,2],[1.5,-9],[2.7,-9],[2.7,2]],1.1,3,"academic"),
  lane("f2-corridor-west",[[-2.7,-9],[-2.7,-20],[-1.2,-20],[-1.2,-9]],1.02,4,"academic"),
  lane("f2-corridor-east",[[1.5,-10],[1.5,-23],[2.7,-23],[2.7,-10]],1.06,6,"academic"),
  lane("f2-antechamber",[[-1.6,-23],[-1.6,-28],[1.6,-28],[1.6,-23]],.9,2,"academic"),
  lane("f2-orientation",[[-2,-8.6],[-9,-8.6],[-9,-7.9],[-2,-7.9]],.95,1,"academic",{behavior:"orient",role:"teacher",idle:{x:-8.4,z:-8.6,yaw:.4}}),
  lane("f2-banquet-west-aisle",[[-11,-32],[-11,-42],[-9.5,-42],[-9.5,-32]],.9,2,"banquet",{behavior:"eat",idle:{x:-9.5,z:-36.8,yaw:Math.PI/2}}),
  lane("f2-banquet-east-aisle",[[9.5,-32],[9.5,-42],[11,-42],[11,-32]],.9,4,"banquet",{behavior:"eat",idle:{x:9.5,z:-38.5,yaw:-Math.PI/2}}),
  lane("f2-banquet-center",[[-3.4,-32],[-3.4,-43],[-1.2,-43],[-1.2,-32]],1.0,1,"banquet",{behavior:"eat",idle:{x:-5.7,z:-36.8,yaw:-Math.PI/2}}),
  lane("f2-banquet-center-east",[[1.3,-32],[1.3,-42],[3.4,-42],[3.4,-32]],1.0,4,"banquet",{behavior:"eat",idle:{x:5.7,z:-38.5,yaw:Math.PI/2}}),
  lane("f2-banquet-far-west",[[-18,-32],[-18,-42],[-17,-42],[-17,-32]],.9,7,"banquet",{behavior:"eat",idle:{x:-16,z:-39.8,yaw:Math.PI/2}}),
  lane("f2-banquet-far-east",[[17,-32],[17,-42],[18,-42],[18,-32]],.9,8,"banquet",{behavior:"eat",idle:{x:16,z:-39.8,yaw:-Math.PI/2}}),
]);
export const GARDEN_TEACHING_ROUTES=Object.freeze([
 lane("greenhouse-1-teacher",[[-15,-5.0],[-15,-4.65]],.7,0,"herbology",{role:"teacher",behavior:"demonstrate",roomId:"greenhouse-1",teachingSubject:"Herbologia",preferredId:"faculty-lysandra-florent",idle:{x:-15,z:-5.0,yaw:0}})
]);
function compileRouteSampler(route){
  const w=route.waypoints,segments=w.map((a,i)=>{const b=w[(i+1)%w.length];return {a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1]),yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}),total=segments.reduce((sum,s)=>sum+s.len,0);
  return seconds=>{let distance=((seconds*route.speed+route.phase)%total+total)%total;for(const {a,b,len,yaw} of segments){if(distance<=len){const f=len?distance/len:0;return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw};}distance-=len;}return {x:w[0][0],z:w[0][1],yaw:0};};
}
export function validPopulationRoutes(routes,blocked){
  return routes.filter(route=>verifyLifeRoutes(blocked,[route])&&(!route.idle||!blocked(route.idle.x,route.idle.z)));
}
// Additional academic routes are generated only from actually open, authoritative room plans.
// They never introduce permission or change the map; central corridors are validated as usual.
const classroomAreas=Object.freeze({sala_de_magia_i:"charms",sala_de_demonstracoes:"transfiguration",laboratorio_de_pocoes:"potions",biblioteca_central:"history",atelie_de_runas_e_artes:"runes",sala_de_defesa:"defense",observatorio_da_torre_norte:"astronomy",sala_de_estudo_silencioso:"library",mezanino_leitura:"library"});
function pointNear(room,x,z,blocked,used){
  const candidates=[];
  for(let px=room.minX+1;px<room.maxX-1;px+=.65)for(let pz=room.minZ+1;pz<room.maxZ-1;pz+=.65){if(!blocked(px,pz)&&used.every(a=>Math.hypot(a.x-px,a.z-pz)>1.4))candidates.push({x:px,z:pz,dist:Math.hypot(px-x,pz-z)});}
  candidates.sort((a,b)=>a.dist-b.dist);return candidates[0]||null;
}
function smallLoop(point,blocked){for(const [dx,dz] of [[.38,0],[-.38,0],[0,.38],[0,-.38]])if(!blocked(point.x+dx,point.z+dz))return [[point.x,point.z],[point.x+dx,point.z+dz]];return null;}
// New north wings are still part of their original authorized rooms.
// Keep every legacy route and derive new walks/idle positions exclusively
// from the same collision plan. No extra mesh pools or citizen identities.
function monumentalPopulationRoutes(plan,blocked){
  const routes=[];
  for(const room of plan.rooms||[]){
    if(room.locked||!room.monumental)continue;
    const e=room.monumental,near=e.legacyMinZ-2.1,far=e.minZ+(room.kind==="banquet"?7.8:3.2);
    const area=room.kind==="banquet"?"banquet":room.kind==="library"?"history":"library";
    for(const [i,x] of [-1.9,1.0].entries()){
      const points=[[x,near],[x,far],[x+.48,far],[x+.48,near]];
      routes.push(lane(room.id+"-north-promenade-"+i,points,.90,i*2,"academic",{role:"student",roomId:room.id}));
    }
    for(const [i,f] of (plan.props||[]).filter(f=>f.extension&&f.kind===(room.kind==="banquet"?"house-banquet":"monumental-reading")).entries()){
      const sign=f.x<0?1:-1,x=f.x+sign*(f.w/2+.72),z=f.z;
      if(!blocked(x,z)&&!blocked(x,z+.55)){
        routes.push(lane(room.id+"-north-idle-"+i,[[x,z],[x,z+.55]],.65,i*1.7,area,{role:"student",behavior:room.kind==="banquet"?"eat":"read",roomId:room.id,idle:{x,z,yaw:sign>0?-Math.PI/2:Math.PI/2}}));
      }
    }
  }
  return validPopulationRoutes(routes,blocked);
}
export function academicPopulationRoutes(plan,blocked){
  if(!plan?.accessible)return [];
  if(plan.id==="academic-floor-2")return validPopulationRoutes([...FLOOR2_POPULATION_ROUTES,...monumentalPopulationRoutes(plan,blocked),...festivalRoutes(plan,blocked)],blocked);
  const routes=[],corridor=plan.walkable?.[0];
  if(corridor)for(const [i,x] of [-2.0,1.1,-.6,2.15].entries()){
    const far=Math.max(corridor.minZ+1.2,-28),near=Math.min(corridor.maxZ-1.3,4),mid=(far+near)/2,a=i<2?near:mid,b=i<2?mid:far;
    const points=[[x,a],[x,b],[x+.42,b],[x+.42,a]];
    if(Math.abs(a-b)>.5)routes.push(lane(`${plan.id}-circulation-${i}`,points,.97,i*2,"academic"));
  }
  for(const room of plan.rooms||[]){
    if(room.locked)continue;const area=classroomAreas[room.id];if(!area)continue;
    const used=[],classroom=["classroom","demonstration","lab","runes","observatory"].includes(room.kind),reading=["library","study","mezzanine"].includes(room.kind);
    // Preserve the old route grid and teaching/reading anchors even if
    // the logical room has acquired a north extension.
    const legacyRoom=room.monumental?{...room,minZ:room.monumental.legacyMinZ}:room;
    const sites=YEAR1_TEACHING_SITES.filter(s=>s.sector===plan.id&&s.room===room.id);
    if(sites.length){const p=pointNear(legacyRoom,room.x,legacyRoom.minZ+3.6,blocked,used),w=p&&smallLoop(p,blocked);if(w){used.push(p);for(const site of sites){const subject=subjectArea[site.subject],suffix=site.introductory?"-intro-"+subject:"";
      routes.push(lane(`${room.id}-teacher${suffix}`,w,.8,0,subject,{role:"teacher",behavior:"demonstrate",roomId:room.id,teachingSubject:site.subject,preferredId:"faculty-"+slug(site.teacher),idle:{x:p.x,z:p.z,yaw:0}}));}}}
    const count=classroom?3:reading?4:2;
    for(let i=0;i<count;i++){const sign=i%2?1:-1,p=pointNear(legacyRoom,room.x+sign*(1.4+(i>1?2:0)),room.z+1.6+(i>1?2:0),blocked,used),w=p&&smallLoop(p,blocked);if(!w)continue;used.push(p);routes.push(lane(`${room.id}-student-${i}`,w,.8,i,area,{role:"student",behavior:"read",roomId:room.id,idle:{x:p.x,z:p.z,yaw:Math.PI}}));for(const site of sites.filter(s=>s.introductory))routes.push(lane(`${room.id}-student-${i}-intro-${subjectArea[site.subject]}`,w,.8,i,subjectArea[site.subject],{role:"student",behavior:"read",roomId:room.id,idle:{x:p.x,z:p.z,yaw:Math.PI}}));}
  }
  return validPopulationRoutes([...routes,...monumentalPopulationRoutes(plan,blocked)],blocked);
}
export function dailyRoutine(person,duty,route,time){
  if(route.festivalParticipant&&festivalWindow(time))return "converse";
  if(duty.activity==="meal"&&route.area==="banquet"&&route.idle)return "eat";
  if(duty.activity==="teaching"&&person.kind==="teacher"&&route.behavior==="demonstrate")return "demonstrate";
  if(person.kind==="teacher"&&route.behavior==="orient"&&route.idle)return "orient";
  if(duty.activity==="transit")return "walk-to-lesson";
  if(duty.activity==="night-duty")return "patrol";
  if(route.idle&&route.behavior==="converse")return "converse";
  if(route.idle&&route.behavior==="read")return "read";
  return "walk";
}
export function routineGesture(routine,time,phase=0){
  const t=time+phase;
  if(routine==="read")return {leftPitch:-.92,rightPitch:-.92-.12*Math.sin(t*1.4)-.12*Math.pow(Math.max(0,Math.sin(t*.75)),8),leftRoll:.23,rightRoll:-.23,bodyPitch:.065,prop:"book"};
  if(routine==="converse")return {leftPitch:-.32-.30*Math.sin(t*2.1),rightPitch:-.54-.28*Math.sin(t*1.65+1.4),leftRoll:-.18,rightRoll:.3,bodyPitch:.025*Math.sin(t*1.2),prop:null};
  if(routine==="eat")return {leftPitch:-.86,rightPitch:-.85-.98*Math.pow(.5+.5*Math.sin(t*1.55),2),leftRoll:-.1,rightRoll:.15,bodyPitch:.035,prop:"food"};
  if(routine==="demonstrate"||routine==="orient")return {leftPitch:-.18,rightPitch:-1.18-.40*Math.sin(t*1.45),leftRoll:-.08,rightRoll:.24+.18*Math.sin(t),bodyPitch:.02,prop:"pointer"};
  return {leftPitch:0,rightPitch:0,leftRoll:0,rightRoll:0,bodyPitch:0,prop:null};
}
// Candidate identities change only with action blocks. No real-clock school progression.
export function residentCandidates(students,faculty,time,area="ground"){
  const people=[...students.map(person=>({person,duty:studentDuty(person,time)})),...faculty.map(person=>({person,duty:teacherDuty(person,time)}))].filter(({person,duty})=>!person.fixed&&duty.area===area);
  const key=`${time.day}:${time.block}:${area}`;
  const ordering=(a,b)=>hash(a.person.id+key)-hash(b.person.id+key);
  const pupils=people.filter(p=>p.person.kind==="student").sort(ordering),teachers=people.filter(p=>p.person.kind==="teacher").sort(ordering);
  // Keep original walkers first on arrival, preserve IDs across 24→48.
  if(time.arrival&&area==="ground")pupils.sort((a,b)=>Number(!a.person.id.startsWith("student-")||a.person.id.startsWith("student-y"))-Number(!b.person.id.startsWith("student-")||b.person.id.startsWith("student-y"))||ordering(a,b));
  const result=[];for(let i=0;pupils.length||teachers.length;i++){if(i%4===3&&teachers.length)result.push(teachers.shift());else if(pupils.length)result.push(pupils.shift());else result.push(teachers.shift());}
  return result;
}
const CAP=MAX_VISIBLE_CITIZENS;
const angleDelta=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const smooth=(from,to,dt,rate)=>from+(to-from)*(1-Math.exp(-rate*dt));
// Rest poses retain the exact validated anchor and paths retain their exact
// sampled line segments, including while accelerating or stopping.
export function citizenMotion({state,route,sample,player,dt,clock,blocked,idle}){
  const pose=idle?route.idle:sample(state.walk),distance=Math.hypot(player.x-pose.x,player.z-pose.z);
  const ahead=idle?pose:sample(state.walk+Math.min(.24,dt+.12));
  const approaching=Math.hypot(ahead.x-player.x,ahead.z-player.z)<distance;
  const yieldToPlayer=!idle&&((distance<1.10&&approaching)||(distance<.92));
  const pace=.92+.08*Math.sin(clock*.51+state.phase);
  const speedTarget=idle||yieldToPlayer?0:pace;
  state.pace=smooth(state.pace??speedTarget,speedTarget,dt,7);
  // Predictive stop cannot overshoot the yielding zone or an authored obstacle.
  const walkNext=state.walk+(yieldToPlayer||idle?0:dt*state.pace);
  const candidate=idle?pose:sample(walkNext);
  const clear=!blocked(candidate.x,candidate.z);
  if(clear){
    state.walk=walkNext;
  }
  const updated=idle?pose:sample(state.walk);
  const moving=!idle&&!yieldToPlayer&&clear&&state.pace>.08;
  let facing=updated.yaw;
  if(!idle&&yieldToPlayer&&distance>.2)facing=Math.atan2(player.x-pose.x,player.z-pose.z);
  // Do not interrupt the face-to-face conversation or classroom lecture pose.
  if(idle&&distance<1.25&&distance>.2&&route.behavior==='read')
    facing+=Math.max(-.5,Math.min(.5,angleDelta(Math.atan2(player.x-pose.x,player.z-pose.z),facing)));
  state.yaw=state.yaw===undefined?facing:state.yaw+angleDelta(facing,state.yaw)*(1-Math.exp(-dt*9));
  state.gait=smooth(state.gait??0,moving?state.pace:0,dt,11);
  state.stride=(state.stride??0)+dt*route.speed*(moving?state.pace:0)*6.0;
  return {...updated,yaw:state.yaw,moving,distance,gait:state.gait,stride:state.stride};
}
const PALETTES={...SERVICE_PALETTES,Aurora:["#a57839","#d4aa70","#332925","#dcc18a"],"Aurora-alt":["#a57839","#a87555","#aa794b","#dcc18a"],
 Brumafria:["#345c78","#ddb38b","#283642","#b7cfda"],"Brumafria-alt":["#345c78","#bd9578","#633f37","#b7cfda"],
 Raizalta:["#39765e","#bd865e","#493329","#d5ba7b"],"Raizalta-alt":["#39765e","#e3bd96","#836449","#d5ba7b"],
 teacher:["#543749","#cda38b","#76716d","#c9a877"],"teacher-alt":["#543749","#92664e","#413637","#c9a877"]};
const bodyKey=person=>{
 if(person.kind==="service")return person.appearance;
 const key=person.kind==="teacher"?"teacher":person.house;
 // Use independent higher bits so adjacent roster IDs do not accidentally
 // make an entire selected routine look like identical twins.
 return ["student-lyra","student-cassian"].includes(person.id)||((hash("appearance:"+person.id)>>>15)&1)===0?key:key+"-alt";
};
export function citizenScale(person){
 if(["student-lyra","student-cassian"].includes(person.id))return 1;
 const variation=((hash("height:"+person.id)>>>8)%100)/99;
 if(person.kind==="teacher"||person.kind==="service")return 1.11+variation*.05;
 const year=Math.max(1,Math.min(8,person.year??1));
 return .91+(year-1)*.024+variation*.045;
}
function createMeshPool(scene,root,serviceOnlyKeys=null){
  const mat=new StandardMaterial("População • cores por vértice",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();
  mat.diffuseTexture=weave(scene);
  const at=(m,x,y,z)=>{m.position.set(x,y,z);return m;};
  const sph=(x,y,z,dx,dy,dz)=>at(MeshBuilder.CreateSphere("forma",{diameterX:dx,diameterY:dy,diameterZ:dz,segments:6},scene),x,y,z);
  const cyl=(x,y,z,dt,db,h)=>at(MeshBuilder.CreateCylinder("forma",{diameterTop:dt,diameterBottom:db,height:h,tessellation:8},scene),x,y,z);
  const box=(x,y,z,w,h,d)=>at(MeshBuilder.CreateBox("forma",{width:w,height:h,depth:d},scene),x,y,z);
  const colored=(mesh,hex)=>{const c=Color3.FromHexString(hex),a=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<a.length;i+=4){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;a[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,a);return mesh;};
  const instanceMatrices=new WeakMap();
  const prepare=(name,parts,capacity)=>{
    const mesh=Mesh.MergeMeshes(dress(parts),true,true);mesh.name=name;mesh.material=mat;mesh.parent=root;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
    mesh.thinInstanceSetBuffer("matrix",new Float32Array(capacity*16),16,false);instanceMatrices.set(mesh,Array.from({length:capacity},()=>Matrix.Identity()));mesh.thinInstanceCount=0;mesh.setEnabled(false);return mesh;
  };
  // Recovered artisanal silhouettes; retain the same instanced batch budget.
  const normalKeys=["Aurora","Aurora-alt","Brumafria","Brumafria-alt","Raizalta","Raizalta-alt","teacher","teacher-alt"];
  const slots=(serviceOnlyKeys?.length?serviceOnlyKeys:normalKeys).map(key=>({key,mesh:prepare("População • "+key,createNpcBodyParts(scene,key,PALETTES[key]),CAP)}));
  const body=new Map(slots.map(s=>[s.key,s])),templates=new Map();
  let rebinds=0;
  function bindBodies(actors){
    const needed=new Set(actors.map(a=>bodyKey(a.person)));
    for(const key of needed){if(body.has(key))continue;
      const slot=slots.find(s=>!needed.has(s.key));if(!slot)throw Error("Service population exceeded body cap");
      if(!templates.has(slot.key))templates.set(slot.key,VertexData.ExtractFromMesh(slot.mesh,false,true));body.delete(slot.key);
      let data=templates.get(key);if(!data){const m=Mesh.MergeMeshes(dress(createNpcBodyParts(scene,key,PALETTES[key])),true,true);data=VertexData.ExtractFromMesh(m,false,true);templates.set(key,data);m.dispose(false,false);}
      slot.mesh.thinInstanceCount=0;slot.mesh.setEnabled(false);data.applyToMesh(slot.mesh);slot.mesh.thinInstanceRefreshBoundingInfo(true);
      slot.key=key;slot.mesh.name="População • "+key;body.set(key,slot);rebinds++;
    }
  }
  const boots=prepare("População • botas animadas",createNpcBootParts(scene),CAP*2);
  // Preserve the audit's actual-mesh contact correction for the new boots.
  const soleHeight=createSoleContactTable(boots.getVerticesData(VertexBuffer.PositionKind));
  const arms=prepare("População • braços e gestos",createNpcArmParts(scene),CAP*2);
  const props={
    book:prepare("População • livros abertos",[colored(box(-.13,0,0,.26,.045,.34),"#796048"),colored(box(.13,0,0,.26,.045,.34),"#796048"),colored(box(-.12,.03,0,.23,.027,.31),"#e2d5b3"),colored(box(.12,.03,0,.23,.027,.31),"#e2d5b3"),colored(box(0,.038,0,.016,.016,.31),"#b39870")],CAP),
    food:prepare("População • pão das refeições",[colored(sph(0,.055,0,.24,.15,.20),"#b7884c"),colored(box(0,.124,0,.12,.012,.035),"#e2c68e")],CAP),
    pointer:prepare("População • ponteiros docentes",[colored(cyl(0,.16,0,.035,.075,.35),"#95705a"),colored(sph(0,.35,0,.055,.06,.055),"#c4aa70")],CAP)
  };
  const batches=[...slots.map(s=>s.mesh),boots,arms,...Object.values(props)];
  const q=Quaternion.Identity(),scale=Vector3.One(),pos=Vector3.Zero();
  const put=(mesh,index,x,y,z,yaw,pitch,size,roll=0)=>{
    scale.set(size,size,size);pos.set(x,y,z);Quaternion.RotationYawPitchRollToRef(yaw,pitch,roll,q);const matrix=instanceMatrices.get(mesh)[index];Matrix.ComposeToRef(scale,q,pos,matrix);mesh.thinInstanceSetMatrixAt(index,matrix,false);
  };
  const count=(m,n)=>{m.thinInstanceCount=n;m.setEnabled(n>0);};
  return {render(actors){
    bindBodies(actors);
    const counts=Object.fromEntries(slots.map(s=>[s.key,0])),propCounts={book:0,food:0,pointer:0},limbCount=actors.length*2;
    for(const a of actors){const key=bodyKey(a.person);counts[key]++;if(a.gesture.prop)propCounts[a.gesture.prop]++;}
    for(const {key,mesh} of slots){count(mesh,counts[key]);counts[key]=0;}
    for(const [key,m] of Object.entries(props)){count(m,propCounts[key]);propCounts[key]=0;}
    count(boots,limbCount);count(arms,limbCount);
    for(const [i,a] of actors.entries()){
      const key=bodyKey(a.person),size=citizenScale(a.person),g=a.gesture,lower=a.seated?.30:0;
      const cosine=Math.cos(a.yaw)*size,sine=Math.sin(a.yaw)*size;
      const world=(lx,lz)=>({x:a.x+cosine*lx+sine*lz,z:a.z-sine*lx+cosine*lz});
      const bob=.026*(1-Math.cos(2*a.stride))*a.gait+.008*Math.sin(a.gestureTime*2.2)*(1-a.gait);
      // Lift body on a step, but keep feet grounded on the same route surface.
      put(body.get(key).mesh,counts[key]++,a.x,(bob-lower)*size,a.z,a.yaw,g.bodyPitch+.022*Math.sin(a.stride)*a.gait,size,.027*Math.sin(a.stride)*a.gait);
      for(const j of [0,1]){const side=j?1:-1,leg=world(.19*side,a.seated?.31:0),shoulder=world(.33*side,0);
        const swing=Math.sin(a.stride+j*Math.PI);
        const footPitch=swing*.32*a.gait;
        const lift=Math.max(0,swing)**1.4*.11*a.gait;
        put(boots,i*2+j,leg.x,(soleHeight(footPitch)+lift)*size,leg.z,a.yaw,footPitch,size);
        const pitch=-swing*.29*a.gait+(j?g.rightPitch:g.leftPitch)*(1-a.gait);
        put(arms,i*2+j,shoulder.x,(1.34+bob-lower)*size,shoulder.z,a.yaw,pitch,size,j?g.rightRoll:g.leftRoll);
      }
      if(g.prop){
        const pose=npcPropPose(g,bob);
        if(pose){const local=world(pose.x,pose.z);put(props[g.prop],propCounts[g.prop]++,local.x,(pose.y-lower)*size,local.z,a.yaw,pose.pitch,size,pose.roll);}
      }
    }
    for(const m of batches)if(m.isEnabled())m.thinInstanceBufferUpdated("matrix");
  },stats:()=>({batchMeshes:batches.length,serviceTemplateRebinds:rebinds,activeBatches:batches.filter(m=>m.isEnabled()).length,instances:batches.reduce((sum,m)=>sum+m.thinInstanceCount,0),armInstances:arms.thinInstanceCount,propInstances:Object.values(props).reduce((sum,m)=>sum+m.thinInstanceCount,0)}),dispose(){for(const m of batches)m.dispose(false,false);mat.diffuseTexture.dispose();templates.clear();body.clear();mat.dispose();}};

}
// Lightweight floating tome in the portrait gallery, high enough to leave navigation unobstructed.
// It is decorative (not a reward, not an inventory object), and only renders when approached.
export function mountFloatingTome(scene,parent,{x=-27.8,z=-42,y=2.40}={}){
  const root=new TransformNode("Livro flutuante • Galeria de Retratos",scene);root.parent=parent;
  const mat=new StandardMaterial("Livro flutuante • cores",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();
  const parts=[];
  const add=(w,h,d,px,py,pz,angle,hex)=>{const m=MeshBuilder.CreateBox("encadernado",{width:w,height:h,depth:d},scene);m.position.set(px,py,pz);m.rotation.z=angle;const c=Color3.FromHexString(hex),a=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<a.length;i+=4){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;a[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,a);parts.push(m);};
  for(const sign of [-1,1]){add(.40,.055,.62,sign*.20,0,0,sign*.18,"#503d60");add(.35,.075,.56,sign*.18,.067,0,sign*.18,"#d7c8a5");for(let n=0;n<3;n++)add(.245,.005,.018,sign*.176,.112+(n%2)*.01,-.13+n*.12,sign*.18,"#8a7865");}
  const mesh=Mesh.MergeMeshes(parts,true,true);mesh.parent=root;mesh.material=mat;mesh.isPickable=false;root.position.set(x,y,z);root.setEnabled(false);
  let last=null,disposed=false,wasNear=false;const reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true;
  return {root,update(player,time){
    if(disposed)return;
    const near=Math.hypot(x-player.x,z-player.z)<8;
    if(!near){wasNear=false;root.setEnabled(false);root.position.y=y;root.rotation.set(0,0,0);last=time;return;}
    const entered=!wasNear;wasNear=true;
    if(!entered&&last!==null&&time>=last&&time-last<AMBIENT_CADENCE)return;last=time;
    root.setEnabled(ambientInFrustum({x,y,z},scene.activeCamera));
    if(root.isEnabled()&&!reduced){root.position.y=y+Math.sin(time*1.35)*.16;root.rotation.y=Math.sin(time*.55)*.28;root.rotation.z=Math.sin(time*.8)*.10;}
    else{root.position.y=y;root.rotation.set(0,0,0);}
  },snapshot:()=>({enabled:root.isEnabled(),y:root.position.y}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);mat.dispose();}};
}
// A single instanced low-detail seated silhouette batch for distant
// faculty. Never render a seat twice or expose LOD silhouettes as actors.
function createFacultySeatLOD(scene,root){
 const material=new StandardMaterial("Mesa docente · silhuetas distantes",scene);material.diffuseColor=Color3.White();material.specularColor=Color3.Black();
 const tint=(m,hex)=>{const c=Color3.FromHexString(hex),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);return m;};
 const body=MeshBuilder.CreateBox("silhueta docente",{width:.44,height:.39,depth:.28},scene);body.position.y=.79;
 const head=MeshBuilder.CreatePolyhedron("cabeça distante",{type:1,size:.15},scene);head.position.y=1.12;
 const mesh=Mesh.MergeMeshes([tint(body,"#674354"),tint(head,"#bc9675")],true,true);mesh.name="Mesa docente · LOD distante";mesh.material=material;mesh.parent=root;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
 const capacity=40,buffer=new Float32Array(capacity*16),matrix=Matrix.Identity(),q=Quaternion.Identity(),scale=Vector3.One(),position=Vector3.Zero();mesh.thinInstanceSetBuffer("matrix",buffer,16,false);mesh.thinInstanceCount=0;mesh.setEnabled(false);
 let key="",ids=[];
 return {render(occupants,active,player){const detailed=new Set(active.map(a=>a.person.id)),visible=occupants.filter(a=>!detailed.has(a.person.id)&&Math.hypot(a.seat.x-player.x,a.seat.z-player.z)<30).slice(0,capacity),next=visible.map(a=>a.person.id).join("|");if(next===key)return;key=next;ids=visible.map(a=>a.person.id);
  mesh.thinInstanceCount=visible.length;mesh.setEnabled(visible.length>0);for(let i=0;i<visible.length;i++){const {seat}=visible[i];position.set(seat.x,0,seat.z);Quaternion.RotationYawPitchRollToRef(seat.yaw,0,0,q);Matrix.ComposeToRef(scale,q,position,matrix);mesh.thinInstanceSetMatrixAt(i,matrix,false);}if(visible.length)mesh.thinInstanceBufferUpdated("matrix");},
  snapshot:()=>({ids:[...ids],count:ids.length,batches:ids.length?1:0,trianglesPerPerson:mesh.getTotalIndices()/3}),dispose(){mesh.dispose();material.dispose();}};
}
// Optional area and custom routes permit future physical sectors. Invalid routes are discarded,
// rather than letting citizens clip through unverified room plans or doors.
export function mountSchoolPopulation(scene,parent,{blocked,area="ground",getClock=()=>({}),routes=GROUND_POPULATION_ROUTES,studentsPerYear=DEFAULT_STUDENTS_PER_YEAR,includeGhost=area==="ground",includeFloatingTome=area==="ground",excludedIds=[],serviceRoutes=[],facultyFixture=null,getClubPartner=()=>null}={}){
  if(typeof blocked!=="function")throw Error("Population sector requires the actual collision function");
  const candidates=validPopulationRoutes(routes,blocked),validServices=validPopulationRoutes(serviceRoutes,blocked),students=createStudentRoster(studentsPerYear),faculty=createFacultyRoster();
  const root=new TransformNode("População da Academia • "+area,scene);root.parent=parent;
  const facultySeats=facultyFixture?facultySeatAssignments(facultyFixture,faculty,SERVICE_STAFF):[],facultyLOD=facultySeats.length?createFacultySeatLOD(scene,root):null;
  const serviceKeys=[...new Set(serviceAssignments(validServices,{block:0}).map(a=>a.person.appearance))];
  const staffOnly=candidates.length>0&&candidates.every(r=>r.role==="teacher");
  const pool=createMeshPool(scene,root,staffOnly?[...serviceKeys,"teacher","teacher-alt"]:!candidates.length&&serviceKeys.length?serviceKeys:null),excluded=new Set(excludedIds);
  const ghostRoutes=includeGhost?validPopulationRoutes(castleLifeRoutes.filter(r=>r.kind==="ghost"),blocked):[];
  const ghost=ghostRoutes.length?mountCastleLife(scene,root,{blocked,routes:ghostRoutes}):null;
  const tome=includeFloatingTome&&!blocked(-27.8,-42)?mountFloatingTome(scene,root):null;
  let byRoute=[],seatOccupants=[],clockKey="",registeredKey=null,time=0,previous=null,active=[],disposed=false,engaged=null;
  function update(player,now){
    if(disposed)return;
    const dt=previous===null?0:Math.max(0,Math.min(.1,now-previous));previous=now;time+=dt;
    const current=schoolClock(getClock()),key=`${current.day}:${current.block}`;
    if(key!==clockKey||registeredKey!==current.registered){
      clockKey=key;registeredKey=current.registered;engaged=null;const peopleByArea=new Map();
      seatOccupants=facultySeats.filter(a=>a.person&&!validServices.some(r=>r.detentionSupervisor&&r.serviceId===a.person.id)&&staffMealDuty(a.person,current,current.registered));const seatedIds=new Set(seatOccupants.map(a=>a.person.id));
      for(const route of candidates){const routeArea=route.area||area;if(!peopleByArea.has(routeArea))peopleByArea.set(routeArea,residentCandidates(students,faculty,current,routeArea).filter(p=>!excluded.has(p.person.id)&&!seatedIds.has(p.person.id)));}
      // Reserve requested teacher/student slots before generic circulation draws from the list.
      const assigned=new Map();
      const clubPartner=getClubPartner(),preferred=r=>r.id===CLUB_COOP_ROUTE&&clubPartner?clubPartner:r.preferredId;
      const priority=r=>r.festivalParticipant&&festivalWindow(current)?5:r.id===CLUB_COOP_ROUTE&&clubPartner?4:r.preferredId?3:r.preferredYear?2:r.role?1:0;
      for(const route of [...candidates].sort((a,b)=>priority(b)-priority(a))){if(route.festivalParticipant&&!festivalWindow(current))continue;const list=peopleByArea.get(route.area||area)||[];const wanted=preferred(route);let i=wanted?list.findIndex(x=>x.person.id===wanted):-1;if(route.festivalParticipant&&(i<0||list[i].person.kind!=="student"))continue;if(route.teachingSubject&&(i<0||list[i].duty.activity!=="teaching"||list[i].duty.subject!==route.teachingSubject))continue;if(i<0&&route.preferredYear)i=list.findIndex(x=>x.person.kind==="student"&&x.person.year===route.preferredYear);if(i<0)i=route.role?list.findIndex(x=>x.person.kind===route.role):0;if(i<0)continue;const chosen=list.splice(i,1)[0];if(chosen)assigned.set(route.id,{route,sample:compileRouteSampler(route),person:chosen.person,duty:chosen.duty,walk:0,phase:(hash(chosen.person.id)%628)/100});}
      byRoute=candidates.map(route=>assigned.get(route.id)).filter(Boolean);
      for(const a of byRoute){a.routine=dailyRoutine(a.person,a.duty,a.route,current);if(a.routine==="converse"&&byRoute.filter(other=>other.route.pair===a.route.pair).length<2)a.routine="read";}
      byRoute.push(...serviceAssignments(validServices,current).filter(a=>!seatedIds.has(a.person.id)).map(a=>({...a,sample:compileRouteSampler(a.route),walk:0,phase:(hash(a.person.id)%628)/100})));
    }
    const nearby=[];
    for(const a of byRoute){
      const idle=!['walk','walk-to-lesson','patrol'].includes(a.routine)&&a.route.idle;
      let updated,routine=a.routine;
      if(engaged?.id===a.person.id){
        const distance=Math.hypot(player.x-engaged.x,player.z-engaged.z);
        if(distance>2.5)engaged=null;
        else{
          const target=Math.atan2(player.x-engaged.x,player.z-engaged.z);
          a.yaw=a.yaw===undefined?target:a.yaw+angleDelta(target,a.yaw)*(1-Math.exp(-dt*10));
          a.gait=smooth(a.gait??0,0,dt,11);
          updated={x:engaged.x,z:engaged.z,yaw:a.yaw,moving:false,distance,gait:a.gait,stride:a.stride??0};routine="converse";
        }
      }
      if(!updated){
        updated=citizenMotion({state:a,route:a.route,sample:a.sample,player,dt:a.clearance?.active&&!idle?0:dt,clock:time,blocked,idle});
        updated=citizenClearance(a,updated,player,{blocked,camera:scene.activeCamera,reserved:nearby,dt});
      }
      const gestureTime=time+a.phase,gesture=routineGesture(routine,gestureTime);
      if(updated.distance<18)nearby.push({...updated,person:a.person,duty:a.duty,route:a.route,routine,gesture,gestureTime});

    }
    // Chair anchors are occupied inside the physical furniture collider;
    // never send these seated actors through a walking route or clearance.
    for(const {seat,person} of seatOccupants){const distance=Math.hypot(player.x-seat.x,player.z-seat.z);if(distance<18){const gestureTime=time+(hash(person.id)%628)/100;nearby.push({x:seat.x,z:seat.z,yaw:seat.yaw,distance,moving:false,gait:0,stride:0,person,duty:{area:"banquet",activity:"meal"},route:{roomId:"grande_salao_e_refeitorio"},routine:"eat",gesture:routineGesture("eat",gestureTime),gestureTime,seated:true,seatId:seat.id,honor:!!seat.honor});}}
    active=nearby.sort((a,b)=>Number(b.duty.activity==="teaching")-Number(a.duty.activity==="teaching")||Number(!!b.honor&&b.distance<12)-Number(!!a.honor&&a.distance<12)||a.distance-b.distance).slice(0,CAP);pool.render(active);facultyLOD?.render(seatOccupants,active,player);ghost?.update(player,now);tome?.update(player,time);
  }
  function socialActors(){return citizenActors(active.filter(a=>!a.seated));}
  function engageCitizen(id,player){
    const candidate=socialActorNearby(socialActors().filter(x=>x.personId===id),player,blocked);
    if(!candidate)return null;
    engaged={id,x:candidate.x,z:candidate.z};return candidate;
  }
  function releaseCitizen(){engaged=null;}
  return {root,update,socialActors,engageCitizen,releaseCitizen,snapshot:()=>({students:students.length,faculty:faculty.length,serviceStaff:SERVICE_TEAM_COUNTS.services,team:SERVICE_TEAM_COUNTS.team,engaged:engaged?.id??null,active:active.map(a=>({id:a.person.id,name:a.person.name,kind:a.person.kind,role:a.person.role??null,house:a.person.house,year:a.person.year??null,appearance:bodyKey(a.person),heightScale:citizenScale(a.person),x:a.x,z:a.z,yaw:a.yaw,moving:a.moving,gait:a.gait,clearance:a.clearance??null,routine:a.routine,subject:a.duty.subject??null,area:a.duty.area,roomId:a.route.roomId??null,seated:a.seated===true,seatId:a.seatId??null,heldProp:a.gesture.prop,gesture:{leftPitch:a.gesture.leftPitch,rightPitch:a.gesture.rightPitch}})),routes:candidates.filter(r=>!r.festivalParticipant||festivalWindow(schoolClock(getClock()))).length,facultyLOD:facultyLOD?.snapshot()??null,facultySeats:facultySeats.map(a=>({id:a.seat.id,personId:a.person?.id??null,name:a.person?.name??null,reserved:!!a.person,category:a.category,scheduled:seatOccupants.includes(a),x:a.seat.x,z:a.seat.z,honor:a.seat.honor})),clockKey,ghost:ghost?.snapshot()||[],floatingTome:tome?.snapshot()??null,...pool.stats()}),dispose(){if(disposed)return;disposed=true;engaged=null;ghost?.dispose();tome?.dispose();pool.dispose();facultyLOD?.dispose();root.dispose(false,false);},get disposed(){return disposed;}};
}
