import assert from 'node:assert/strict';
import {NullEngine,Scene,ArcRotateCamera,Camera,Vector3,VertexBuffer,Ray} from '@babylonjs/core';
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from './src/academic-access.js';
import {AERIAL_BRIDGES,aerialBridgePlan,canEnterAerialBridge,aerialBridgeSourceCrossing,aerialBridgeCrossing,aerialBridgeStep,aerialPortalsFor,makeAerialBridgeSector} from './src/aerial-bridge.js';
import {academicBlocked,makeAcademicSector} from './src/academic-sectors.js';
import {corujalBlocked,makeCorujal} from './src/corujal.js';
import {validatePortableJourney} from './src/journey.js';
const story={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3']},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(access,{...story,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed);access=r.progress;}
const full={...story,academicAccess:access},s=academicStateFromSave(full,wallet);
const eng=new NullEngine(),scene=new Scene(eng),cam=new ArcRotateCamera('cam',.6,1.0,4,Vector3.Zero(),scene);scene.activeCamera=cam;
const valid=AERIAL_BRIDGES.slice(0,4);
for(const b of valid){
 assert(canEnterAerialBridge(b.id,s),b.id);
 assert.equal(validatePortableJourney({format:'Aurora.1',records:[{version:1,room:b.id,x:0,z:0},full,wallet,null,null]}).records[0].room,b.id);
 const p=aerialBridgePlan(b.id,s),w=makeAerialBridgeSector(scene,b.id,s);
 assert.equal(w.stats.triangles,132);assert.equal(w.stats.batches,1);assert.equal(scene.lights.length,0);
 for(const key of ['a','b']){
  const e=b[key],axis=e.axis,across=axis==='x'?'z':'x',wall=axis==='x'?e.wallZ:e.wallX;
  const start={...e,[axis]:e.trigger-e.normal*.2,[across]:wall},to={...start,[axis]:e.trigger+e.normal*.05};
  const tr=aerialBridgeSourceCrossing(b.id,key,s,e.sector,start,to);assert(tr,JSON.stringify({b:b.id,key,start,to}));
  const exit=p.ends.find(e=>e.key!==key),dir=key==='a'?1:-1;
  let q=tr.spawn,n=0;while((exit.trigger-q.x)*dir>.18&&n++<400){let next={x:q.x+dir*.18,z:0};assert(aerialBridgeStep(p,q,next));q=next;}
  assert.equal(aerialBridgeCrossing(b.id,s,q,{x:q.x+dir*.23,z:0})?.destination,b[exit.key].sector);assert(n>25&&n<400);
  assert(!canEnterAerialBridge(b.id,{...s,temporaryRestrictions:[e.sector]}));
 }
 w.dispose();
}
for(const sector of new Set(valid.flatMap(b=>[b.a.sector,b.b.sector]))){
 const portals=aerialPortalsFor(sector,s);assert.equal(portals.length,2);
 for(const mode of [true,false]){
  const p=portals.map(g=>({...g,open:mode})),w=sector==='messenger-tower'?makeCorujal(scene,{aerialBridgeOpen:mode,aerialPortals:p,reducedMotion:true}):makeAcademicSector(scene,sector,{...s,aerialBridgeOpen:mode,aerialPortals:p});
  cam.mode=Camera.PERSPECTIVE_CAMERA;w.updateView?.(Vector3.Zero());scene.render();
  for(const g of p){
   const axis=g.axis??'x',src=new Vector3(g.x+(axis==='x'?.52:0),g.y+.75,g.z+(axis==='z'?.52:0)),dir=new Vector3(axis==='x'?-1:0,0,axis==='z'?-1:0),ray=new Ray(src,dir,1.04);
   let hits=0;for(const m of w.root.getChildMeshes().filter(m=>m.isEnabled())){const v=m.getVerticesData(VertexBuffer.PositionKind),idx=m.getIndices();if(!v||!idx)continue;const matrix=m.computeWorldMatrix(true),point=i=>Vector3.TransformCoordinates(Vector3.FromArray(v,i*3),matrix);for(let i=0;i<idx.length;i+=3){const h=ray.intersectsTriangle(...idx.slice(i,i+3).map(point));if(h&&h.distance<=1.04)hits++;}}
   assert(mode?hits===0:hits>0,JSON.stringify({sector,g,mode,hits}));
  }
  w.dispose();
 }
 // prove ordinary in-sector route between the two returning spawns on a
 // .1m grid. A physically separated isolated endpoint fails, even when valid.
 const [a,b]=portals.map(p=>[p.spawnX,p.spawnZ]),key=([x,z])=>Math.round(x*10)+','+Math.round(z*10),blocked=(x,z)=>sector==='messenger-tower'?corujalBlocked(x,z):academicBlocked(sector,x,z,s);
 const origin=a.map(v=>Math.round(v*10)/10),q=[origin],seen=new Set([key(origin)]);let reached=false;
 while(q.length&&seen.size<80000){const [x,z]=q.shift();if(Math.hypot(x-b[0],z-b[1])<.12){reached=true;break;}for(const [dx,dz] of [[.1,0],[-.1,0],[0,.1],[0,-.1]]){const n=[x+dx,z+dz].map(v=>Math.round(v*10)/10),k=key(n);if(!seen.has(k)&&!blocked(...n)){seen.add(k);q.push(n);}}}
 assert(reached,sector+' disconnected doors');
}
eng.dispose();console.log('AERIAL_CIRCUIT_4_SECTORS_8_PHYSICAL_THRESHOLDS_SAVES_CLEARANCE_PASS');
