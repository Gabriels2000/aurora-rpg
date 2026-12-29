import {Color3,Matrix,Mesh,MeshBuilder,Quaternion,StandardMaterial,TransformNode,Vector3,VertexBuffer} from "@babylonjs/core";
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
    roster.push(Object.freeze({id:known?.id||`student-y${year}-${slug(house)}-${String(ordinal).padStart(2,"0")}`,name:known?.name||`Estudante ${house} · ${year}º ano · ${ordinal}`,house,year,ordinal,kind:"student",fixed:fixedIds.has(known?.id)}));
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
const subjectArea={"Magia":"charms","Poções":"potions","Transfiguração":"transfiguration","História da Magia":"history","Herbologia":"herbology","Astronomia":"astronomy","Música Arcana":"music","Introdução às Criaturas":"creatures","Caligrafia Rúnica":"runes","Estudos e projetos":"library"};
const electiveSubject={"Eletiva 1":"Astronomia","Eletiva 2":"Música Arcana","Eletiva 3":"Introdução às Criaturas","Eletiva 4":"Caligrafia Rúnica"};
export function schoolClock(clock={},data=scheduleData){
  const day=Math.max(1,Number.isSafeInteger(clock.actionDay)?clock.actionDay:1),block=Math.max(0,Math.min(12,Number.isInteger(clock.actionBlockIndex)?clock.actionBlockIndex:2));
  const weekday=(day-1)%7,lessonIndex=[2,4,6].indexOf(block);
  const rawSubject=weekday<5&&lessonIndex>=0?data.schoolWeek.weeklyGrid[weekday]?.lessons[lessonIndex]:null;
  const subject=electiveSubject[rawSubject]||rawSubject||null;
  return {day,block,weekday,subject,area:subjectArea[subject]||"academic",time:data.schoolWeek.dailyBlocks[block]?.start||"08:00",arrival:day===1};
}
export function studentDuty(person,time){
  if(person.fixed)return {area:"ground",activity:"fixed"};
  if(time.block>=11||time.block===0)return {area:`residence-${slug(person.house)}`,activity:"residence"};
  // Arrival before regular instruction. Do not move named arrival walkers out of the hall.
  if(time.arrival){const bucket=hash(person.id)%10;return {area:person.id==="student-lyra"||person.id==="student-cassian"||bucket<6?"ground":bucket<9?"academic":"banquet",activity:"arrival"};}
  if(time.subject){
    if(person.year===1)return {area:time.area,activity:"class",subject:time.subject};
    // Only the first-year timetable is specified. Others have deterministic circulation,
    // not invented timetables or named lesson attendance.
    return hash(`${person.id}:${time.day}:${time.block}`)%5===0?{area:"ground",activity:"transit"}:{area:"academic",activity:"study"};
  }
  if(time.block===5||time.block===10)return {area:"banquet",activity:"meal"};
  if(time.block===8)return {area:hash(person.id)%2?"ground":"academic",activity:"club"};
  return {area:"ground",activity:"leisure"};
}
export function teacherDuty(person,time){
  if(person.fixed)return {area:"ground",activity:"fixed"};
  if(time.subject&&person.subjects.includes(time.subject)&&!time.arrival)return {area:time.area,activity:"teaching",subject:time.subject};
  if(time.block>=11||time.block===0)return {area:time.block===12&&hash(person.id+time.day)%8===0?"ground":"staff",activity:"night-duty"};
  if(time.block===5||time.block===10)return {area:"banquet",activity:"meal"};
  if(time.arrival&&hash(person.id)%3===0)return {area:"academic",activity:"arrival-duty"};
  if(time.subject&&!time.arrival&&hash(person.id)%3!==0)return {area:"academic",activity:"faculty-work"};
  return {area:"ground",activity:"circulation"};
}
const lane=(id,points,speed=1.0,phase=0,area)=>Object.freeze({id,waypoints:points,speed,phase,...(area?{area}:{})});
export const GROUND_POPULATION_ROUTES=Object.freeze([
  lane("g0-center-east",[[3.2,-36],[3.2,-47],[1.3,-47],[1.3,-36]],1.12,0),
  lane("g0-center-west",[[-3.4,-46],[-11,-46],[-11,-40],[-3.4,-40]],1.04,4),
  lane("g0-center-north",[[0,-45],[0,-50],[3.1,-50],[3.1,-45]],1.18,6),
  lane("g0-center-south",[[-3,-36],[-3,-30],[2,-30],[2,-36]],1.08,9),
  lane("g0-center-far-east",[[9.3,-36],[9.3,-46],[11.5,-46],[11.5,-36]],1.13,2),
  lane("g0-center-far-west",[[-9.6,-36],[-9.6,-42],[-6.5,-42],[-6.5,-36]],.95,6),
  lane("g0-east-gallery",[[17.5,-38.9],[22.1,-38.9],[22.1,-46],[17.5,-46]],1.15,3),
  lane("g0-east-north",[[17.7,-48],[22.1,-48],[22.1,-53],[17.7,-53]],1.05,8),
  lane("g0-west-gallery",[[-17.5,-39],[-22,-39],[-22,-46],[-17.5,-46]],1.07,4),
  lane("g0-west-north",[[-17.5,-48],[-22,-48],[-22,-53],[-17.5,-53]],1.1,5),
  lane("g0-east-access",[[12.5,-39.5],[17.8,-39.5],[17.8,-40.1],[12.5,-40.1]],.9,2),
  lane("g0-west-access",[[-12.5,-39.5],[-17.8,-39.5],[-17.8,-40.1],[-12.5,-40.1]],.9,4)
]);
// Floor 2: verified corridors and banquet aisles. Never enters default-locked staff room.
export const FLOOR2_POPULATION_ROUTES=Object.freeze([
  lane("f2-entry",[[-2.2,3],[-2.2,-4],[-.5,-4],[-.5,3]],.95,0,"academic"),
  lane("f2-south-east",[[1.5,2],[1.5,-9],[2.7,-9],[2.7,2]],1.1,3,"academic"),
  lane("f2-corridor-west",[[-2.7,-9],[-2.7,-20],[-1.2,-20],[-1.2,-9]],1.02,4,"academic"),
  lane("f2-corridor-east",[[1.5,-10],[1.5,-23],[2.7,-23],[2.7,-10]],1.06,6,"academic"),
  lane("f2-antechamber",[[-1.6,-23],[-1.6,-28],[1.6,-28],[1.6,-23]],.9,2,"academic"),
  lane("f2-orientation",[[-2,-8.6],[-9,-8.6],[-9,-7.9],[-2,-7.9]],.95,1,"academic"),
  lane("f2-banquet-west-aisle",[[-11,-32],[-11,-42],[-9.5,-42],[-9.5,-32]],.9,2,"banquet"),
  lane("f2-banquet-east-aisle",[[9.5,-32],[9.5,-42],[11,-42],[11,-32]],.9,4,"banquet"),
  lane("f2-banquet-center",[[-3.4,-32],[-3.4,-43],[-1.2,-43],[-1.2,-32]],1.0,1,"banquet"),
  lane("f2-banquet-center-east",[[1.3,-32],[1.3,-42],[3.4,-42],[3.4,-32]],1.0,4,"banquet"),
  lane("f2-banquet-far-west",[[-18,-32],[-18,-42],[-17,-42],[-17,-32]],.9,7,"banquet"),
  lane("f2-banquet-far-east",[[17,-32],[17,-42],[18,-42],[18,-32]],.9,8,"banquet"),
]);
function compileRouteSampler(route){
  const w=route.waypoints,segments=w.map((a,i)=>{const b=w[(i+1)%w.length];return {a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1]),yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}),total=segments.reduce((sum,s)=>sum+s.len,0);
  return seconds=>{let distance=((seconds*route.speed+route.phase)%total+total)%total;for(const {a,b,len,yaw} of segments){if(distance<=len){const f=len?distance/len:0;return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw};}distance-=len;}return {x:w[0][0],z:w[0][1],yaw:0};};
}
export function validPopulationRoutes(routes,blocked){
  return routes.filter(route=>verifyLifeRoutes(blocked,[route]));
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
const PALETTES={Aurora:["#a57839","#d4aa70","#332925","#dcc18a"],Brumafria:["#345c78","#ddb38b","#283642","#b7cfda"],Raizalta:["#39765e","#bd865e","#493329","#d5ba7b"],teacher:["#543749","#cda38b","#76716d","#c9a877"]};
function createMeshPool(scene,root){
  const mat=new StandardMaterial("População • cores por vértice",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();
  const at=(m,x,y,z)=>{m.position.set(x,y,z);return m;};
  const sph=(x,y,z,dx,dy,dz)=>at(MeshBuilder.CreateSphere("forma",{diameterX:dx,diameterY:dy,diameterZ:dz,segments:5},scene),x,y,z);
  const cyl=(x,y,z,dt,db,h)=>at(MeshBuilder.CreateCylinder("forma",{diameterTop:dt,diameterBottom:db,height:h,tessellation:8},scene),x,y,z);
  const box=(x,y,z,w,h,d)=>at(MeshBuilder.CreateBox("forma",{width:w,height:h,depth:d},scene),x,y,z);
  const colored=(mesh,hex)=>{const c=Color3.FromHexString(hex),a=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<a.length;i+=4){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;a[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,a);return mesh;};
  const prepare=(name,parts,capacity)=>{
    const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name=name;mesh.material=mat;mesh.parent=root;mesh.isPickable=false;mesh.alwaysSelectAsActiveMesh=true;
    mesh.thinInstanceSetBuffer("matrix",new Float32Array(capacity*16),16,false);mesh.thinInstanceCount=0;mesh.setEnabled(false);return mesh;
  };
  const body=Object.fromEntries(Object.entries(PALETTES).map(([k,[robe,faceTone,hair,accent]])=>{
    const parts=[colored(cyl(0,.87,0,.56,.86,1.13),robe),colored(sph(0,1.34,0,.81,.46,.49),robe),colored(sph(-.43,1.09,0,.19,.62,.20),robe),colored(sph(.43,1.09,0,.19,.62,.20),robe),colored(sph(0,1.73,.015,.47,.57,.48),faceTone),colored(sph(-.43,.79,.045,.18,.18,.17),faceTone),colored(sph(.43,.79,.045,.18,.18,.17),faceTone),colored(sph(0,1.97,-.03,.52,.29,.54),hair),colored(sph(0,1.75,-.16,.51,.41,.24),hair),colored(sph(-.09,1.77,.239,.048,.05,.035),hair),colored(sph(.09,1.77,.239,.048,.05,.035),hair),colored(box(0,1.40,.25,.075,.35,.03),accent),colored(box(0,.32,.22,.4,.05,.03),accent)];
    return [k,prepare("População • "+k,parts,CAP)];
  }));
  const boots=prepare("População • botas animadas",[colored(cyl(0,-.13,0,.19,.23,.34),"#293139"),colored(box(0,-.30,.055,.24,.16,.34),"#293139")],CAP*2);
  const batches=[...Object.values(body),boots];
  // One reusable matrix and quaternion per write avoids allocating per frame per citizen.
  const matrix=Matrix.Identity(),q=Quaternion.Identity(),scale=Vector3.One(),pos=Vector3.Zero();
  const put=(mesh,index,x,y,z,yaw,swing,size)=>{
    scale.set(size,size,size);pos.set(x,y,z);Quaternion.RotationYawPitchRollToRef(yaw,swing,0,q);Matrix.ComposeToRef(scale,q,pos,matrix);mesh.thinInstanceSetMatrixAt(index,matrix,false);
  };
  return {render(actors){
    const counts={Aurora:0,Brumafria:0,Raizalta:0,teacher:0},legCount=actors.length*2;
    // Set counts before writing newly enabled indices.
    for(const a of actors){const key=a.person.kind==="teacher"?"teacher":a.person.house;counts[key]++;}
    for(const [key,m] of Object.entries(body)){m.thinInstanceCount=counts[key];m.setEnabled(counts[key]>0);counts[key]=0;}
    boots.thinInstanceCount=legCount;boots.setEnabled(legCount>0);
    for(const [i,a] of actors.entries()){
      const key=a.person.kind==="teacher"?"teacher":a.person.house,size=key==="teacher"?1.16:1;
      put(body[key],counts[key]++,a.x,0,a.z,a.yaw,0,size);
      for(const j of [0,1]){const side=j?1:-1,offset=.19*side*size;
        put(boots,i*2+j,a.x+Math.cos(a.yaw)*offset,.38*size,a.z-Math.sin(a.yaw)*offset,a.yaw,a.moving?Math.sin(a.walk*7.1+j*Math.PI)*.30:0,size);
      }
    }
    for(const m of batches)if(m.isEnabled())m.thinInstanceBufferUpdated("matrix");
  },stats:()=>({batchMeshes:batches.length,activeBatches:batches.filter(m=>m.isEnabled()).length,instances:batches.reduce((sum,m)=>sum+m.thinInstanceCount,0)}),dispose(){for(const m of batches)m.dispose(false,false);mat.dispose();}};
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
  return {root,update(player,time){root.setEnabled(Math.hypot(x-player.x,z-player.z)<8);if(root.isEnabled()){root.position.y=y+Math.sin(time*1.35)*.16;root.rotation.y=Math.sin(time*.55)*.28;root.rotation.z=Math.sin(time*.8)*.10;}},snapshot:()=>({enabled:root.isEnabled(),y:root.position.y}),dispose(){root.dispose(false,false);mat.dispose();}};
}
// Optional area and custom routes permit future physical sectors. Invalid routes are discarded,
// rather than letting citizens clip through unverified room plans or doors.
export function mountSchoolPopulation(scene,parent,{blocked,area="ground",getClock=()=>({}),routes=GROUND_POPULATION_ROUTES,studentsPerYear=DEFAULT_STUDENTS_PER_YEAR,includeGhost=area==="ground",includeFloatingTome=area==="ground",excludedIds=[]}={}){
  if(typeof blocked!=="function")throw Error("Population sector requires the actual collision function");
  const candidates=validPopulationRoutes(routes,blocked),students=createStudentRoster(studentsPerYear),faculty=createFacultyRoster();
  const root=new TransformNode("População da Academia • "+area,scene);root.parent=parent;
  const pool=createMeshPool(scene,root),excluded=new Set(excludedIds);
  const ghostRoutes=includeGhost?validPopulationRoutes(castleLifeRoutes.filter(r=>r.kind==="ghost"),blocked):[];
  const ghost=ghostRoutes.length?mountCastleLife(scene,root,{blocked,routes:ghostRoutes}):null;
  const tome=includeFloatingTome&&!blocked(-27.8,-42)?mountFloatingTome(scene,root):null;
  let byRoute=[],clockKey="",time=0,previous=null,active=[],disposed=false;
  function update(player,now){
    if(disposed)return;
    const dt=previous===null?0:Math.max(0,Math.min(.1,now-previous));previous=now;time+=dt;
    const current=schoolClock(getClock()),key=`${current.day}:${current.block}`;
    if(key!==clockKey){
      clockKey=key;const peopleByArea=new Map();
      for(const route of candidates){const routeArea=route.area||area;if(!peopleByArea.has(routeArea))peopleByArea.set(routeArea,residentCandidates(students,faculty,current,routeArea).filter(p=>!excluded.has(p.person.id)));}
      byRoute=candidates.map(route=>({route,sample:compileRouteSampler(route),person:peopleByArea.get(route.area||area)?.shift()?.person,walk:0})).filter(a=>a.person);
    }
    const nearby=[];
    for(const a of byRoute){
      const pose=a.sample(a.walk),distance=Math.hypot(player.x-pose.x,player.z-pose.z),moving=distance>1.05;
      if(moving)a.walk+=dt;
      const updated=a.sample(a.walk);
      if(distance<18)nearby.push({...updated,person:a.person,walk:a.walk,moving,distance});
    }
    active=nearby.sort((a,b)=>a.distance-b.distance).slice(0,CAP);pool.render(active);ghost?.update(player,now);tome?.update(player,time);
  }
  return {root,update,snapshot:()=>({students:students.length,faculty:faculty.length,active:active.map(a=>({id:a.person.id,name:a.person.name,kind:a.person.kind,house:a.person.house,x:a.x,z:a.z,moving:a.moving})),routes:candidates.length,clockKey,ghost:ghost?.snapshot()||[],floatingTome:tome?.snapshot()??null,...pool.stats()}),dispose(){if(disposed)return;disposed=true;ghost?.dispose();tome?.dispose();pool.dispose();root.dispose(false,false);},get disposed(){return disposed;}};
}
