import {deskPose,nextMeeting} from "./src/classroom-desk.js";
import assert from 'node:assert/strict';
import {NullEngine,Scene,TransformNode} from '@babylonjs/core';
import {academicPlan,academicBlocked,canAccessAcademicRoom,academicLocation} from './src/academic-sectors.js';
import {gardenBlocked,gardenLocation} from './src/greenhouse-garden.js';
import {LESSONS} from './src/lesson-content.js';
import {academicPopulationRoutes,schoolClock,teacherDuty,createFacultyRoster,YEAR1_TEACHING_SITES,GARDEN_TEACHING_ROUTES,mountSchoolPopulation,scheduledTeachingSite} from './src/school-population.js';
const state={questStep:6,registration:5,selectedHouse:'Aurora',prepared:true,spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],permissions:[3,4,5,6,7,8].map(n=>'academic-floor-'+n)};
const clocks=[];for(let d=8;d<=12;d++)for(const block of [2,4,6])clocks.push({actionDay:d,actionBlockIndex:block});
const faculty=createFacultyRoster(),engine=new NullEngine(),scene=new Scene(engine),report=[];
assert.equal(YEAR1_TEACHING_SITES.length,10);assert.equal(new Set(YEAR1_TEACHING_SITES.map(s=>s.teacher)).size,10);
assert(!canAccessAcademicRoom('academic-floor-5','observatorio_de_criaturas',state));assert(!canAccessAcademicRoom('academic-floor-7','sala_de_musica_arcana_visual',state));
for(const site of YEAR1_TEACHING_SITES){
 const isGarden=site.sector==='garden',plan=isGarden?null:academicPlan(site.sector,state),blocked=isGarden?gardenBlocked:(x,z)=>academicBlocked(site.sector,x,z,plan),routes=isGarden?GARDEN_TEACHING_ROUTES:academicPopulationRoutes(plan,blocked);
 const where=routes.find(r=>r.roomId===site.room&&r.teachingSubject===site.subject);assert(where,site.subject+' lacks route');
 assert(!routes.some(r=>['observatorio_de_criaturas','sala_de_musica_arcana_visual'].includes(r.roomId)));
 assert.equal((isGarden?gardenLocation(where.idle.x,where.idle.z):academicLocation(site.sector,where.idle.x,where.idle.z,plan)).id,site.room);
 const clock=clocks.find(c=>schoolClock(c).subject===site.subject);assert(clock);const time=schoolClock(clock),teacher=faculty.find(p=>p.name===site.teacher);
 assert.equal(teacherDuty(teacher,time).activity,'teaching');assert.equal(teacherDuty(teacher,time).subject,site.subject);
 assert(LESSONS.some(l=>l.teacher===site.teacher&&l.discipline===site.subject));
 let currentClock=clock;const root=new TransformNode('classroom '+site.subject,scene),pop=mountSchoolPopulation(scene,root,{blocked,routes,area:isGarden?'garden':'academic',getClock:()=>currentClock,includeGhost:false,includeFloatingTome:false});
 const nearby=[{x:where.idle.x,z:where.idle.z+.8},{x:where.idle.x+.8,z:where.idle.z},{x:where.idle.x-.8,z:where.idle.z}].find(p=>!blocked(p.x,p.z));assert(nearby);
 for(let t=0;t<.5;t+=.05)pop.update(nearby,t);
 const status=pop.snapshot(),demo=status.active.filter(a=>a.routine==='demonstrate');assert.equal(demo.length,1);assert.equal(demo[0].name,site.teacher);assert.equal(demo[0].roomId,site.room);assert.equal(demo[0].heldProp,'pointer');assert(status.active.every(a=>!blocked(a.x,a.z)));assert.equal(new Set(status.active.map(a=>a.id)).size,status.active.length);assert(status.active.length<=8);
 const actor=pop.engageCitizen(teacher.id,nearby);assert(actor,site.subject+' actor not reachable');assert.deepEqual(scheduledTeachingSite(actor,site.sector,time,true),site);assert(!scheduledTeachingSite(actor,site.sector,time,false));assert(!scheduledTeachingSite({...actor,personId:'wrong'},site.sector,time,true));assert(!scheduledTeachingSite(actor,'hall',time,true));assert(!scheduledTeachingSite({...actor,roomId:'other-room'},site.sector,time,true));
 assert.equal(nextMeeting(site.subject,clock.actionDay,clock.actionBlockIndex,schoolClock),"Agora");
 assert.match(nextMeeting(site.subject,7,11,schoolClock),/^(Amanhã|Dia )/);
 const layout={mark:where.idle,inside:(x,z)=>(isGarden?gardenLocation(x,z):academicLocation(site.sector,x,z,plan)).id===site.room};
 const seats=Array.from({length:16},(_,i)=>({x:actor.x+Math.sin(i*Math.PI/8)*1.28,y:0,z:actor.z+Math.cos(i*Math.PI/8)*1.28}));
 assert(seats.some(p=>!blocked(p.x,p.z)&&(isGarden?gardenLocation(p.x,p.z):academicLocation(site.sector,p.x,p.z,plan)).id===site.room&&deskPose(p,actor,blocked,layout)),site.subject+" sem espaço para carteira");
 pop.update(nearby,.6);const conversing=pop.socialActors().find(a=>a.personId===teacher.id);assert.deepEqual(scheduledTeachingSite(conversing,site.sector,time,true),site);
 currentClock={actionDay:clock.actionDay,actionBlockIndex:5};pop.update(nearby,.7);assert(!pop.socialActors().some(a=>a.teaching));assert(!scheduledTeachingSite(actor,site.sector,schoolClock(currentClock),true));
 report.push({subject:site.subject,teacher:site.teacher,sector:site.sector,room:site.room,introductory:site.introductory,clock,position:where.idle,active:status.active.length,batches:status.activeBatches});
 pop.dispose();root.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);
}
engine.dispose();console.log('TEACHING_TEN_DISCIPLINES_EXACT_ROSTER_TIMETABLE_ROUTE_CONTACT_PERMISSION_AND_DISPOSAL_PASS',JSON.stringify(report));

// A reserved spot never follows the student's joystick, never leaks outside
// the room, and yields to a suitable existing seat.
{
 const teacher={x:0,z:-.65},options={mark:{x:0,z:0},inside:()=>true},free=()=>false;
 const a={x:0,y:0,z:.8},b={...a,x:.22};
 const seat=deskPose(a,teacher,free,options);
 assert(seat);
 assert.deepEqual(deskPose(b,teacher,free,options),seat);
 assert(!deskPose(a,teacher,()=>true,options));
 assert(!deskPose(a,teacher,free,{...options,inside:()=>false}));
 assert(!deskPose(a,teacher,free,{...options,people:[a]}));
 assert(!deskPose(a,teacher,free));
 const chair={kind:"sit",x:0,y:.6,z:1,yaw:Math.PI};
 assert(deskPose(a,teacher,free,{...options,chairs:[chair]}).existing);
}
