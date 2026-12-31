// Floor 4 density v1. A composition is a named assembly, not a raw mesh
// count: this verifies actual emitted geometry and the budget in every case.
import assert from 'node:assert/strict';
import {NullEngine,Scene,MeshBuilder,VertexBuffer} from '@babylonjs/core';
import {academicDensityArt,ACADEMIC_DENSITY_THEMES} from './src/academic-density-art.js';
import {academicSectors,academicPlan,academicBlocked,academicActors,canRestoreAcademicPosition,makeAcademicSector} from './src/academic-sectors.js';
import {stripCoveredBoxContacts} from './src/opaque-box-contact-culling.js';
import {trailFixture} from './trail-fixture.mjs';
const id='academic-floor-4',first=trailFixture().state;
const all={...first,year:8,masteredYear:7,permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
const e=new NullEngine(),scene=new Scene(e);
const swatch=(x,visibility='a')=>({mesh:MeshBuilder.CreateBox('test',{size:1},scene),min:[x-.5,-.5,-.5],max:[x+.5,.5,.5],visibility});
// Exact touching faces disappear on both sides. A tiny gap, different
// cutaway visibility, and a partial cover must retain the visible face.
const a=swatch(0),b=swatch(1),c=swatch(2.02),d=swatch(3.02,'b');
assert.equal(stripCoveredBoxContacts([a,b,c,d]),4);assert.equal(a.mesh.getTotalIndices()/3,10);assert.equal(b.mesh.getTotalIndices()/3,10);assert.equal(c.mesh.getTotalIndices()/3,12);assert.equal(d.mesh.getTotalIndices()/3,12);for(const v of [a,b,c,d])v.mesh.dispose();
const report=[];
try{for(const [name,state] of [['year1',first],['year1-admitted',{...first,fundamentalAdmitted:true}],['all',all],['all-admitted',{...all,fundamentalAdmitted:true}]]){
 const p=academicPlan(id,state),before=JSON.stringify(p),art=academicDensityArt(p);
 assert.equal(art.length,4);assert.equal(Object.keys(ACADEMIC_DENSITY_THEMES).length,4);
 for(const x of art){
  const r=p.rooms.find(r=>r.id===x.id);assert.equal(x.groups.length,12);assert.equal(x.books,18);
  assert.equal(new Set(x.groups.map(g=>g.id)).size,12);assert(x.groups.length+x.baselineFixtureAnchors>=3*x.baselineFixtureAnchors);
  for(const g of x.groups){
   assert(g.parts.length>2);
   for(const a of g.parts){
    assert([a.x,a.y,a.z,a.w,a.h].every(Number.isFinite));assert(a.x>r.minX&&a.x<r.maxX&&a.z>r.minZ&&a.z<r.maxZ);
    if(g.anchor.fixture){const f=g.anchor.fixture;
      // Decorative objects lie within the already-collidable desk envelope;
      // allow only tiny edge projection for diagonal geometric inlays.
      assert(Math.abs(a.x-f.x)<=f.w/2);assert(Math.abs(a.z-f.z)<=f.d/2);assert(a.y>=f.h);
    }else{const xHalf=a.shape==='box'?a.w/2:0;assert(Math.abs(a.x-g.anchor.wall)+xHalf<=.51);}
   }
  }
  if(name.startsWith('year1')&&['sala_de_encantamentos','sala_de_transfiguracao'].includes(x.id)){
   assert(r.locked);assert(!canRestoreAcademicPosition(id,r.x,r.z,state));assert(!academicActors(id,p).some(a=>a.kind==='info'&&a.roomId===r.id));
   const door=p.doors.find(d=>d.roomId===r.id);assert(door.locked);assert(academicBlocked(id,door.x,door.z,p));
  }
 }
 const built=makeAcademicSector(scene,id,state),s=built.stats;
 assert.equal(JSON.stringify(p),before);assert(s.triangles<25000);assert.equal(s.batches,11);assert.equal(s.surfaceTextures,4);assert.equal(scene.lights.length,0);
 assert(s.hiddenContactTriangles>1000);assert(s.hiddenFloorCapTriangles>=24);assert.equal(built.magicEnvelopeStatus().rooms.length,2);
 const env=built.magicEnvelopeStatus().rooms;assert(env.every(r=>r.draws===1&&r.hiddenContactTriangles>0&&r.unreachableExteriorTriangles>0));
 for(const x of art){const d=s.roomDetailCompositions[x.id];assert(d.parts>50&&d.triangles>2*d.parts);assert(x.groups.every(g=>d.compositions.includes('density-'+g.id)));assert.equal(s.roomDensity[x.id].locked,x.locked);}
 assert(built.root.getChildMeshes(false).filter(m=>m.getTotalIndices()>0).every(m=>m.getVerticesData(VertexBuffer.PositionKind).every(Number.isFinite)));
 report.push({name,triangles:s.triangles,batches:s.batches,textures:s.surfaceTextures,hiddenContacts:s.hiddenContactTriangles,hiddenFloorCaps:s.hiddenFloorCapTriangles,hiddenEnvelope:env.reduce((n,r)=>n+r.hiddenContactTriangles+r.unreachableExteriorTriangles,0),density:s.roomDensity});
 built.dispose();await new Promise(r=>setTimeout(r,0));assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
}
console.log('ACADEMIC_DENSITY_FLOOR4_PHYSICAL_ART_BUDGET_ACCESS_PASS',JSON.stringify(report));
}finally{scene.dispose();e.dispose();}
