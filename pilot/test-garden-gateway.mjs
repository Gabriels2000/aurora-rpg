import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NullEngine,Scene,VertexBuffer} from "@babylonjs/core";
import {gardenGate,gardenGateCollider,gardenGatewayColliders,gardenCourtSpawn,gardenAuthorized,makeGardenGateway,recoverGardenGatewayPosition,GARDEN_GATE_OPEN_MS} from "./src/greenhouse-garden.js";
import {extendArrivalCourtyard} from "./src/arrival-court-plan.js";
import {validatePortableJourney} from "./src/journey.js";
const meta=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url),"utf8"));
const bench={id:"benchEast",minX:6.7,maxX:9.3,minZ:6.66,maxZ:7.34};
const old=extendArrivalCourtyard({...meta,obstacles:[...meta.obstacles,bench,gardenGateCollider]});
const next=extendArrivalCourtyard({...meta,obstacles:[...meta.obstacles,bench,...gardenGatewayColliders]});
const has=(r,x,z,d)=>x>=r.minX+d&&x<=r.maxX-d&&z>=r.minZ+d&&z<=r.maxZ-d;
const blocked=(p,x,z)=>!has(p.bounds,x,z,.34)||!p.walkable.some(r=>has(r,x,z,.34))||p.obstacles.some(r=>has(r,x,z,-.34));
const route=[[0,10],[7.55,11],[7.55,17.3],[0,22.5]];
for(let i=1;i<route.length;i++){const [ax,az]=route[i-1],[bx,bz]=route[i];for(let j=0;j<=100;j++){const t=j/100;assert(!blocked(next,ax+(bx-ax)*t,az+(bz-az)*t),"old alameda route");}}
assert(!blocked(next,gardenGate.x,gardenGate.z));assert(!blocked(next,gardenCourtSpawn.x,gardenCourtSpawn.z));assert(blocked(next,8,7));assert(!blocked(next,8,8));
for(const r of gardenGatewayColliders){assert(blocked(next,(r.minX+r.maxX)/2,(r.minZ+r.maxZ)/2));}
let changed=0,preserved=0;
for(let x=6.5;x<=12;x+=.1)for(let z=10;z<=15;z+=.1){if(blocked(old,x,z))continue;if(!blocked(next,x,z)){preserved++;continue;}changed++;
 assert(gardenGatewayColliders.slice(1).some(r=>has(r,x,z,-.34)),"unrelated collision changed");
 const recover=recoverGardenGatewayPosition(x,z,(x,z)=>blocked(next,x,z));assert(recover&&!blocked(next,recover.x,recover.z));assert(Math.hypot(recover.x-x,recover.z-z)<=2.4);
}
assert(changed>0&&preserved>changed*4);assert.equal(recoverGardenGatewayPosition(7.55,11,(x,z)=>blocked(next,x,z)),null);
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};
assert(gardenAuthorized(story,wallet));assert(!gardenAuthorized({...story,registration:4},wallet));assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:"court",x:11.2,z:12.15},story,wallet,null,null]}));
const engine=new NullEngine(),scene=new Scene(engine),base=scene.meshes.length,materials=scene.materials.length,gate=makeGardenGateway(scene);
// Real front/back outward normals of the new dressed arch stones.
const positions=gate.batch.getVerticesData(VertexBuffer.PositionKind),normals=gate.batch.getVerticesData(VertexBuffer.NormalKind);
let archFront=0,archBack=0;
for(let i=0;i<positions.length;i+=3){if(positions[i+1]<=2.68||positions[i+1]>=3.45||Math.abs(normals[i+2])<=.92)continue;
 if(Math.abs(positions[i+2]-12.35)<.005){archFront++;assert(normals[i+2]>0);}
 if(Math.abs(positions[i+2]-11.95)<.005){archBack++;assert(normals[i+2]<0);}
}
assert(archFront>0&&archBack>0);
assert.equal(gate.status().state,"closed");assert.equal(gate.status().drawGroups,3);assert(gate.status().triangles<2200);assert.equal(gate.status().hinges[0],0);
let calls=0;assert(gate.open(100,()=>calls++));assert(!gate.open(100,()=>calls++));gate.update(100+GARDEN_GATE_OPEN_MS/2);assert.equal(gate.status().state,"opening");assert(gate.status().progress>.4&&gate.status().progress<.6);assert(gate.status().hinges[0]<-.6&&gate.status().hinges[1]>.6);assert.equal(calls,0);
gate.update(100+GARDEN_GATE_OPEN_MS);assert.equal(gate.status().state,"open");assert.equal(calls,0);gate.update(100+GARDEN_GATE_OPEN_MS+16);gate.update(100+GARDEN_GATE_OPEN_MS+32);assert.equal(calls,1);
const stats=gate.status();gate.close();assert.equal(gate.status().state,"closed");assert(gate.status().hinges.every(x=>x===0));gate.dispose();assert.equal(scene.meshes.length,base);assert.equal(scene.materials.length,materials);scene.dispose();engine.dispose();
console.log("GARDEN_GATE_ARCH_WALL_COLLISION_LEGACY_RECOVERY_REAL_HINGES_PASS",JSON.stringify({changed,preserved,stats}));
