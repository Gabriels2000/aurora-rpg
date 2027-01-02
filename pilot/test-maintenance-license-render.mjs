import assert from 'node:assert/strict';
import {NullEngine,Scene} from '@babylonjs/core';
import {makeAcademicSector,academicPlan} from './src/academic-sectors.js';
import {emptyAcademicAccess,grantAcademicAccess,academicStateFor} from './src/academic-access.js';
import {MAINTENANCE_SECTOR,MAINTENANCE_ROOM} from './src/maintenance-license.js';
const base={questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],prepared:true};
const a=grantAcademicAccess(emptyAcademicAccess(),base,{sectorId:'academic-floor-2',actorId:'academic-info-coordenacao_academica'});assert(a.changed);
const state=academicStateFor(a.progress,base),engine=new NullEngine(),scene=new Scene(engine),snap=[];
for(const maintenanceLicensed of [false,true]){
 const m=makeAcademicSector(scene,MAINTENANCE_SECTOR,{...state,maintenanceLicensed});assert.equal(m.plan.rooms.length,5);assert.equal(m.plan.doors.find(d=>d.roomId===MAINTENANCE_ROOM).locked,!maintenanceLicensed);
 assert(m.stats.triangles<25000&&m.stats.batches<=11);assert.equal(scene.lights.length,0);assert.equal(m.stats.surfaceTextures,4);
 const current={licensed:maintenanceLicensed,triangles:m.stats.triangles,batches:m.stats.batches,textures:m.stats.surfaceTextures};snap.push(current);m.dispose();assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
}
assert(snap[1].triangles<snap[0].triangles);assert.equal(snap[0].batches,snap[1].batches);console.log('MAINTENANCE_LOCKED_AUTHORIZED_RENDER_RESOURCE_DISPOSAL_PASS',JSON.stringify(snap));engine.dispose();
