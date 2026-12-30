import assert from "node:assert/strict";
import {NullEngine,Scene,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
import {createFrameWindow,setUiText,setUiDisplay,setUiHidden,setUiAttribute,gaitRate,settleTravelYaw} from "./src/lote8-frame-care.js";
import {magicReviewComposition} from "./src/lote8-cinematic-framing.js";
import {createFormSpecimen,formStudyBlend} from "./src/lote8-form-specimen.js";
import {academicSectors,makeAcademicSector} from "./src/academic-sectors.js";
const frames=createFrameWindow(600);
for(let n=1;n<=10000;n++)assert(frames.push(n));
assert.equal(frames.total,10000);assert.deepEqual(frames.snapshot(),Array.from({length:600},(_,n)=>9401+n));assert(!frames.push(NaN));assert(!frames.push(0));
assert.equal(frames.total,10000);assert(frames.push(1260));assert.equal(frames.snapshot().at(-1),1260,"real stall must not be hidden");
let writes=0,txt="",display="",hidden=false,attributes=new Map();
const el={get textContent(){return txt},set textContent(v){writes++;txt=v},get hidden(){return hidden},set hidden(v){writes++;hidden=v},
 style:{get display(){return display},set display(v){writes++;display=v}},getAttribute:k=>attributes.get(k)??null,setAttribute(k,v){writes++;attributes.set(k,v)}};
for(let i=0;i<600;i++){setUiText(el,"Diário");setUiDisplay(el,"block");setUiHidden(el,true);setUiAttribute(el,"aria-label","Missões");}
assert.equal(writes,4);setUiText(el,"Aula");assert.equal(writes,5);el.textContent="externo";setUiText(el,"Aula");assert.equal(writes,7);
assert.equal(gaitRate(undefined,5.6/60,1/60),1);
const slow=gaitRate(1,1.4/60,1/60);assert(slow<1&&slow>.3);assert(gaitRate(undefined,3.7/60,1/60)<.7);
assert.equal(gaitRate(undefined,0,0),1);
// Retained target settles on release at both 60 FPS and emulated cadence.
for(const dt of [1/60,.05]){let yaw=0;for(let i=0;i<Math.ceil(.30/dt);i++)yaw=settleTravelYaw(yaw,Math.PI/2,dt);assert(Math.abs(yaw-Math.PI/2)<.035);}
let wrapped=settleTravelYaw(Math.PI-.05,-Math.PI+.05,1/60);assert(wrapped>Math.PI-.05);assert(Math.abs(wrapped-(Math.PI-.05))<.1);
assert.equal(settleTravelYaw(.4,1,0),.4);
for(const aspect of [.4,.46,1,1.78,2.4]){
 const a=magicReviewComposition(0,aspect),b=magicReviewComposition(1,aspect),reduced=magicReviewComposition(1,aspect,true);
 assert.deepEqual(reduced,a);assert(b.alpha>a.alpha&&b.beta<a.beta&&b.targetX>a.targetX);
 assert(a.halfHeight*aspect>=1.58-1e-9&&b.halfHeight*aspect>=1.74-1e-9);
}
const e=new NullEngine(),scene=new Scene(e),root=new TransformNode("stage",scene),mat=new StandardMaterial("wood",scene);
const specimen=createFormSpecimen(scene,{parent:root,material:mat,x:1,y:2,z:3});
const read=()=>Array.from(specimen.mesh.getVerticesData(VertexBuffer.PositionKind));
const square=read(),indices=Array.from(specimen.mesh.getIndices());
assert.equal(formStudyBlend(0),0);assert.equal(formStudyBlend(3),1);assert.equal(formStudyBlend(5.5),0);
const startUploads=specimen.status().uploads;assert(!specimen.update(0));assert.equal(specimen.status().uploads,startUploads);
specimen.activate();specimen.update(0);specimen.update(1700);const midway=read();
assert.notDeepEqual(midway,square);assert(specimen.status().blend>0&&specimen.status().blend<1);
specimen.update(3000);const circle=read();assert.notDeepEqual(circle,midway);assert.notDeepEqual(circle,square);
assert.deepEqual(Array.from(specimen.mesh.getIndices()),indices);assert.equal(specimen.mesh.material,mat);assert.deepEqual(specimen.mesh.position.asArray(),[1,2,3]);
for(let i=0;i<circle.length;i+=3){assert(Math.abs(circle[i])<=.166&&Math.abs(circle[i+2])<=.166);assert.equal(circle[i+1],square[i+1]);}
const uploads=specimen.status().uploads;specimen.update(3001);assert.equal(specimen.status().uploads,uploads);
specimen.update(5500);assert.deepEqual(read(),square);specimen.reset();assert(!specimen.status().active);specimen.dispose();root.dispose();mat.dispose();assert.equal(scene.meshes.length,0);
const all={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:7,permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
const area=makeAcademicSector(scene,"academic-floor-4",all),s=area.stats;
assert(s.roomSetPieces.sala_de_demonstracoes.includes("reversible-form-study"));
assert(s.batches<=11&&s.triangles<25000);assert.equal(s.surfaceTextures,4);assert.equal(scene.lights.length,0);
assert.equal(area.root.getChildMeshes(false).length,s.batches);
const actual=area.root.getChildMeshes(false).find(m=>m.name.endsWith("ficha de forma reversível"));assert(actual&&!actual.isPickable&&!actual.checkCollisions);
area.updateView({x:actual.position.x,z:actual.position.z});
assert(area.ambientStatus().entries.some(x=>x.kind==="form-study"));
assert(area.dispose().disposed);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.length,0);assert.equal(scene.textures.length,0);
scene.dispose();e.dispose();
console.log("LOTE8_CONTINUITY_RAW_FRAME_RING_IDEMPOTENT_HUD_GAIT_CINEMATIC_ASPECT_MORPH_SECTOR_DISPOSAL_PASS",JSON.stringify({frameSamples:600,initialUiWrites:4,attemptedUiWrites:2400,formTriangles:indices.length/3,sectorBatches:s.batches,sectorTriangles:s.triangles}));
