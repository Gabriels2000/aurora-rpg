import assert from 'node:assert/strict';
import {citizenClearance,citizenCameraConflict,CITIZEN_CLEARANCE} from './src/lote8-population-clearance.js';
const player={x:0,y:0,z:-47},camera={position:{x:0,y:1.1,z:-44}},origin={x:0,z:-46.8,yaw:0,gait:0,stride:0};let state={};const blocked=(x,z)=>Math.abs(x)>3||z<-51||z>-42;const p=citizenClearance(state,origin,player,{blocked,camera,dt:0});assert(Math.hypot(p.x-player.x,p.z-player.z)>=CITIZEN_CLEARANCE.trigger);assert(!citizenCameraConflict(p,player,camera));assert(!blocked(p.x,p.z));assert(state.clearance.active);assert.deepEqual(origin,{x:0,z:-46.8,yaw:0,gait:0,stride:0});const other=citizenClearance({},origin,player,{blocked,camera,reserved:[p],dt:0});assert(Math.hypot(other.x-p.x,other.z-p.z)>=.82);for(let i=0;i<100;i++)citizenClearance(state,origin,{x:0,y:0,z:-50.5},{blocked,camera:null,dt:.1});assert(!state.clearance.active);assert(Math.hypot(state.clearance.position.x-origin.x,state.clearance.position.z-origin.z)<.02);const trapped=citizenClearance({},origin,player,{blocked:(x,z)=>Math.hypot(x-origin.x,z-origin.z)>.2,camera,dt:0});assert.equal(trapped.x,origin.x);assert.equal(trapped.z,origin.z);console.log('NPC_CAMERA_COLUMN_CLEARANCE_SAFE_ROUTE_AND_RETURN_PASS');

// A scheduled teacher should remain reachable without weakening the existing clearance or dialogue gate.
for(const cam of [null,camera]){
 const state={person:{kind:"teacher"},duty:{activity:"teaching"}};
 const a=citizenClearance(state,origin,player,{blocked,camera:cam,dt:0}),radius=Math.hypot(a.x-player.x,a.z-player.z);
 assert(radius>=CITIZEN_CLEARANCE.trigger&&radius<=1.40&&!citizenCameraConflict(a,player,cam));
 for(let i=0;i<30;i++){const b=citizenClearance(state,origin,player,{blocked,camera:cam,dt:.05});assert.equal(b.x,a.x);assert.equal(b.z,a.z);}
 for(let i=0;i<100;i++)citizenClearance(state,origin,{x:0,y:0,z:-50.5},{blocked,camera:null,dt:.1});
 assert(!state.clearance.active);
}
console.log("SCHEDULED_TEACHER_REACHABLE_STABLE_SAFE_CLEARANCE_WITHOUT_ACCESS_BYPASS_PASS");
