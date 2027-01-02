// Actual shipped GLB, not a mock arm. Verify wrist pose and pouring reach
// using the same scale normalization as the exploration runtime.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {NullEngine,Scene,SceneLoader,TransformNode,Vector3} from "@babylonjs/core";
import "@babylonjs/loaders/glTF/index.js";
import {createPotionPourPose} from "./src/potion-pour-pose.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {potionLabLayout,POTION_ACTORS} from "./src/potion-lab.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],prepared:true,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),base,{sectorId:"garden",actorId:"greenhouse-1"});
const plan=academicPlan("academic-floor-5",academicStateFromSave({...base,academicAccess:grant.progress},{cutsceneCompleted:true})),layout=potionLabLayout(plan),actor=layout.actors.find(a=>a.id===POTION_ACTORS.pot);
const e=new NullEngine(),s=new Scene(e),player=new TransformNode("player",s);player.position.set(actor.x,0,actor.z);
const model=await SceneLoader.ImportMeshAsync("","",new Uint8Array(await readFile(new URL("./public/assets/aurora_protagonist_rig.glb",import.meta.url))),s,undefined,".glb");
const root=model.transformNodes.find(n=>n.name==="Aurora Student | Rig");assert(root);root.parent=player;root.position.setAll(0);root.rotationQuaternion=null;root.rotation.setAll(0);
const meshes=model.meshes.filter(m=>m.getTotalVertices()>0);root.computeWorldMatrix(true);meshes.forEach(m=>m.computeWorldMatrix(true));
const bounds=meshes.map(m=>m.getBoundingInfo().boundingBox),lo=Math.min(...bounds.map(v=>v.minimumWorld.y)),hi=Math.max(...bounds.map(v=>v.maximumWorld.y));root.scaling.setAll(2.15/(hi-lo));root.computeWorldMatrix(true);meshes.forEach(m=>m.computeWorldMatrix(true));root.position.y-=Math.min(...meshes.map(m=>m.getBoundingInfo().boundingBox.minimumWorld.y));root.computeWorldMatrix(true);
const hand=model.transformNodes.find(n=>n.name==="hand.R");assert(hand);
const rig=createPotionPourPose(hand,{});assert(rig);
const bowl=new Vector3(layout.impact.x,layout.impact.y,layout.impact.z),samples=[];
for(const [dx,dz] of [[0,0],[-.2,0],[.2,0],[0,-.18],[0,.20]]){
 const x=actor.x+dx,z=actor.z+dz;if(academicBlocked(plan.id,x,z,plan))continue;
 player.position.set(x,0,z);player.rotation.y=Math.atan2(bowl.x-x,bowl.z-z);player.computeWorldMatrix(true);hand.computeWorldMatrix(true);const before=hand.getAbsolutePosition().clone(),position=player.position.clone();
 assert(rig.begin());const outward=new Vector3(x-bowl.x,0,z-bowl.z).normalize(),target=bowl.add(outward.scale(.18));target.y+=.27;
 const grip=rig.update(target,1),dir=bowl.subtract(grip).normalize(),mouth=grip.add(dir.scale(.187));
 assert(Vector3.Distance(before,grip)>.2,"real hand must lift");assert(mouth.y>bowl.y+.035,JSON.stringify({x,z,mouth:mouth.asArray(),bowl:bowl.asArray()}));
 assert(Vector3.Distance(mouth,bowl)<.75,"a short gravity-like flow, not levitation");assert.deepEqual(player.position.asArray(),position.asArray());
 samples.push({x,z,grip:grip.asArray(),mouth:mouth.asArray(),distance:Vector3.Distance(mouth,bowl)});
 rig.end();hand.computeWorldMatrix(true);assert(Vector3.Distance(before,hand.getAbsolutePosition())<.005,"pose restores actual wrist");
}
assert(samples.length>=4);s.dispose();e.dispose();
console.log("POTION_ACTUAL_GLB_HAND_REACH_BOWL_GRIP_POSITION_AND_RESTORE_PASS",JSON.stringify(samples));
