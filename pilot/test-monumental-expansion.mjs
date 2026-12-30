import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {academicPlan,academicBlocked,academicLocation,academicArrivalPosition,canRestoreAcademicPosition,canAccessAcademicSector,canAccessAcademicRoom} from "./src/academic-sectors.js";
import {academicPopulationRoutes,validPopulationRoutes} from "./src/school-population.js";
import {academicStateFromSave} from "./src/academic-access.js";
const fixture=JSON.parse(readFileSync(new URL("./test-fixtures/legacy-monumental-plans.json",import.meta.url),"utf8"));
const state=academicStateFromSave(fixture.story,fixture.wallet),names={"academic-floor-2":"grande_salao_e_refeitorio","academic-floor-6":"biblioteca_central","academic-library-mezzanine":"mezanino_leitura"};
const contains=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
const oldBlocked=(p,x,z)=>!p.walkable.some(r=>contains(r,x,z,.34))||p.obstacles.some(r=>contains(r,x,z,-.34));
const oldLocation=(p,x,z)=>p.rooms.find(r=>!r.locked&&contains(r,x,z,.38))?.id??"academic-corridor";
function flood(id,p,start){
  const step=.4,b=p.bounds,w=Math.ceil((b.maxX-b.minX)/step)+1,h=Math.ceil((b.maxZ-b.minZ)/step)+1;
  const cell=(x,z)=>[Math.round((x-b.minX)/step),Math.round((z-b.minZ)/step)];
  const key=(i,j)=>j*w+i,clear=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)clear[key(i,j)]=Number(!academicBlocked(id,b.minX+i*step,b.minZ+j*step,p));
  const [sx,sz]=cell(start.x,start.z),seen=new Uint8Array(w*h),queue=[[sx,sz]];
  assert(clear[key(sx,sz)]);seen[key(sx,sz)]=1;
  for(let n=0;n<queue.length;n++){const [i,j]=queue[n];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+dx,z=j+dz,k=key(x,z);if(x<0||x>=w||z<0||z>=h||!clear[k]||seen[k])continue;seen[k]=1;queue.push([x,z]);}}
  return (x,z)=>{const [i,j]=cell(x,z);return !!seen[key(i,j)];};
}
let preserved=0;
const metrics=[];
for(const old of fixture.sectors){
  const id=old.id,p=academicPlan(id,state),room=p.rooms.find(r=>r.id===names[id]),before=old.rooms.find(r=>r.id===names[id]),e=room.monumental;
  assert(Math.abs(e.areaRatio-3)<1e-9);assert.equal(room.maxX-room.minX,before.maxX-before.minX);
  assert(Math.abs((room.maxZ-room.minZ)-(before.maxZ-before.minZ)*3)<1e-8);
  assert.equal(e.legacyMinZ,before.minZ);assert.equal(room.z,before.z);assert.equal(room.x,before.x);
  const isDetention=id==="academic-floor-2";
  assert.deepEqual(p.doors.filter(d=>d.roomId!=="sala_detencao"),old.doors);
  if(isDetention)assert.deepEqual(p.doors.find(d=>d.roomId==="sala_detencao"),{roomId:"sala_detencao",locked:false,axis:"x",x:-4.95,z:4,width:3});
  // Only the formerly inactive infirmary sign changes its explanatory copy;
  // the legacy actor ID, coordinate, radius and every unrelated actor stay exact.
  const expectedActors=old.actors.map(a=>a.id==="academic-info-enfermaria"?{...a,message:"Enfermaria • Leitos e materiais de apoio. Converse com Ivena Salgueiral ou Noemi Alvarenga para recuperar os pontos de vida do jogo."}:a);
  assert.deepEqual(p.actors.filter(a=>a.id!=="academic-door-sala_detencao"),expectedActors);
  if(isDetention)assert(p.actors.some(a=>a.id==="academic-door-sala_detencao"&&a.roomId==="sala_detencao"));
  const expectedAnchors={...old.anchors};
  if(expectedAnchors["academic-info-enfermaria"])expectedAnchors["academic-info-enfermaria"]={...expectedAnchors["academic-info-enfermaria"],message:expectedActors.find(a=>a.id==="academic-info-enfermaria").message};
  const {["academic-door-sala_detencao"]:detentionDoor,...legacyAnchors}=p.anchors;
  if(isDetention)assert(detentionDoor);assert.deepEqual(legacyAnchors,expectedAnchors);assert.deepEqual(p.entry,old.entry);
  assert.deepEqual(p.props.filter(f=>!f.extension&&!f.detentionFurniture),old.props);
  for(const r of old.rooms.filter(r=>r.id!==room.id))assert.deepEqual(p.rooms.find(s=>s.id===r.id),r);
  // Every previously valid sampled legacy save coordinate must remain valid
  // in the same room, including the corridor, old furniture aisles and links.
  for(let x=old.bounds.minX;x<=old.bounds.maxX;x+=.4)for(let z=old.bounds.minZ;z<=old.bounds.maxZ;z+=.4){
    if(oldBlocked(old,x,z)||old.rooms.some(r=>r.locked&&contains(r,x,z)))continue;
    assert(canRestoreAcademicPosition(id,x,z,state),"legacy save blocked "+id+" "+x+","+z);
    assert.equal(academicLocation(id,x,z,p).id,oldLocation(old,x,z));preserved++;
  }
  const ext=p.props.filter(f=>f.extension);
  assert(ext.length>=6);
  for(const f of ext){
    assert(f.z+f.d/2<=e.legacyMinZ-.25,"new solid overlaps old footprint");
    assert(academicBlocked(id,f.x,f.z,p));
    assert(!canRestoreAcademicPosition(id,f.x,f.z,state));
  }
  const reachable=flood(id,p,p.entry);
  const deep={x:0,z:e.minZ+(room.kind==="banquet"?7.7:3.2)};
  assert(reachable(deep.x,deep.z),"extension not physically connected to entry: "+id);
  assert(canRestoreAcademicPosition(id,deep.x,deep.z,state));assert.equal(academicLocation(id,deep.x,deep.z,p).id,room.id);
  assert(academicBlocked(id,0,e.minZ-1,p));assert(academicBlocked(id,room.maxX+.75,deep.z,p));
  const routes=academicPopulationRoutes(p,(x,z)=>academicBlocked(id,x,z,p));
  for(const legacy of old.routes){
    // Preserve all physical route coordinates and the identity of the existing
    // route; the teaching presence pass binds this one route to its actual professor.
    const expected=legacy.id==="biblioteca_central-teacher"?{...legacy,teachingSubject:"História da Magia",preferredId:"faculty-magnus-everhart"}:legacy;
    assert.deepEqual(routes.find(r=>r.id===legacy.id),expected,"legacy NPC route changed "+legacy.id);
  }
  const newRoutes=routes.filter(r=>r.id.includes("-north-")&&!old.routes.some(o=>o.id===r.id));
  assert(newRoutes.length>=5);assert.equal(validPopulationRoutes(newRoutes,(x,z)=>academicBlocked(id,x,z,p)).length,newRoutes.length);
  for(const route of newRoutes)for(const [x,z] of route.waypoints){assert(z<e.legacyMinZ);assert(!academicBlocked(id,x,z,p));}
  if(room.kind==="banquet"){
    assert.deepEqual(ext.filter(f=>f.kind==="house-banquet").map(f=>f.house),["Aurora","Brumafria","Raizalta"]);
    assert.equal(ext.filter(f=>f.kind==="faculty-banquet").length,1);
  }
  const freeArea=(r,blocked)=>{let cells=0;for(let x=r.minX+.2;x<r.maxX;x+=.4)for(let z=r.minZ+.2;z<r.maxZ;z+=.4)if(!blocked(x,z))cells++;return Math.round(cells*.16*10)/10;};
  const freeBefore=freeArea(before,(x,z)=>oldBlocked(old,x,z)),freeAfter=freeArea(room,(x,z)=>academicBlocked(id,x,z,p));
  assert(freeAfter/freeBefore>=2.6,"extension too crowded to be useful");
  metrics.push({id,oldArea:(before.maxX-before.minX)*(before.maxZ-before.minZ),newArea:(room.maxX-room.minX)*(room.maxZ-room.minZ),freeBefore,freeAfter,fixtures:ext.length,legacyRoutes:old.routes.length,newRoutes:newRoutes.length,deep});
}
const unearned={...state,permissions:[],permanentPermissions:[]};
assert(!canAccessAcademicSector("academic-floor-6",unearned));
assert(!canAccessAcademicSector("academic-library-mezzanine",unearned));
assert(!canRestoreAcademicPosition("academic-floor-6",0,-75,unearned));
assert(!canAccessAcademicRoom("academic-floor-2","sala_dos_professores",state));
assert(!canAccessAcademicRoom("academic-floor-6","broken_seals_archive_section",state));
const parent=fixture.sectors.find(s=>s.id==="academic-floor-6"),link=parent.actors.find(a=>a.destination==="academic-library-mezzanine");
assert.deepEqual(academicArrivalPosition("academic-floor-6","academic-library-mezzanine",state),{x:link.x,z:link.z});
console.log("MONUMENTAL_THREE_ROOMS_3X_LEGACY_GRID_NPC_ROUTES_AND_GATES_PASS",JSON.stringify({preserved,metrics}));
