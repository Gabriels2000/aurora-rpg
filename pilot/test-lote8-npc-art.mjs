import assert from 'node:assert/strict';
import {NullEngine,Scene,Mesh,VertexBuffer} from '@babylonjs/core';
import {NPC_ART_BUDGET,createNpcBodyParts,createNpcArmParts,createNpcBootParts,npcPropPose,npcPalm} from './src/lote8-npc-art.js';
import {createSoleContactTable} from './src/audit-citizen-contact.js';
const engine=new NullEngine(),scene=new Scene(engine),metrics={};
const triangleCount=parts=>parts.reduce((n,m)=>n+m.getTotalIndices()/3,0);
for(const key of ['Aurora','Aurora-alt','Brumafria','Brumafria-alt','Raizalta','Raizalta-alt','teacher','teacher-alt']){
 const parts=createNpcBodyParts(scene,key,['#a57839','#d4aa70','#332925','#dcc18a']);
 for(const mesh of parts.filter(m=>['robe','face','sculpted hair','neck','under collar','shoulder yoke'].includes(m.name))){
  const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind);let outward=0;
  for(let i=0;i<p.length;i+=3){assert([p[i],p[i+1],p[i+2],n[i],n[i+1],n[i+2]].every(Number.isFinite));outward+=p[i]*n[i]+p[i+2]*n[i+2]}
  assert(outward>0,`${key}/${mesh.name}: inverted surface`);
 }
 metrics[key]=triangleCount(parts);assert(metrics[key]<=NPC_ART_BUDGET.bodyTriangles);parts.forEach(m=>m.dispose());
}
const arms=createNpcArmParts(scene),boots=createNpcBootParts(scene);metrics.arms=triangleCount(arms);metrics.boots=triangleCount(boots);assert(metrics.arms<=NPC_ART_BUDGET.armTriangles&&metrics.boots<=NPC_ART_BUDGET.bootTriangles);arms.forEach(m=>m.dispose());
const boot=Mesh.MergeMeshes(boots,true,true),verts=boot.getVerticesData(VertexBuffer.PositionKind),sole=createSoleContactTable(verts);let range=[Infinity,-Infinity];
for(let t=-.32;t<=.321;t+=.001){let low=Infinity;for(let j=0;j<verts.length;j+=3)low=Math.min(low,verts[j+1]*Math.cos(t)-verts[j+2]*Math.sin(t)+sole(t));assert(low>=-.00001&&low<.003);range=[Math.min(range[0],low),Math.max(range[1],low)];}
for(const prop of ['book','food','pointer']){const pose=npcPropPose({leftPitch:-.75,rightPitch:-.7,leftRoll:.2,rightRoll:-.2,prop},.03);assert(Object.values(pose).every(Number.isFinite));assert(pose.y>.8&&pose.y<1.6)}
const hands=[npcPalm(-1,-.92,.23),npcPalm(1,-.92,-.23)];assert(Math.abs(hands[1].x-hands[0].x)<.52,'Reading hands must meet book width');
boot.dispose();assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();console.log('LOTE8_HARMONIC_NPC_BODY_OUTWARD_NORMALS_GROUNDED_BOOT_EXISTING_BATCH_BUDGET_PASS',JSON.stringify({metrics,range}));
