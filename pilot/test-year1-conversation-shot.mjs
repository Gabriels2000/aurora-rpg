import assert from "node:assert/strict";
import {NullEngine,Scene,ArcRotateCamera,Camera,Vector3,TransformNode} from "@babylonjs/core";
import {conversationShot} from "./src/cutscenes/year1-conversations.js";
const engine=new NullEngine(),scene=new Scene(engine),player=new TransformNode("Gabriel",scene),model=new TransformNode("Idle",scene);
model.parent=player;
const camera=new ArcRotateCamera("play",Math.PI/2,1,12,new Vector3(0,1,0),scene);
Object.assign(camera,{orthoLeft:-12,orthoRight:12,orthoTop:6,orthoBottom:-6});
const snapshot=()=>[...model.rotation.asArray(),...player.position.asArray(),camera.alpha,camera.beta,camera.radius,camera.fov,camera.orthoTop,camera.orthoLeft,camera.orthoRight,camera.orthoBottom];
let t=0,visible=true;
const args={scene,camera,model,player,actor:{x:1,z:0},kind:"peer",now:()=>t,visible:()=>visible};
assert(!conversationShot({...args,actor:{x:20,z:1}}));
for(const mode of [Camera.ORTHOGRAPHIC_CAMERA,Camera.PERSPECTIVE_CAMERA]){
 camera.mode=mode;
 for(const kind of ["discovery","visit","peer","teacher"])for(const exit of ["skip","finish","leave"]){
  t=0;visible=true;
  const base=snapshot(),shot=conversationShot({...args,kind});
  t=1550;scene.onBeforeRenderObservable.notifyObservers(scene);
  assert(model.rotation.y>1);assert(model.rotation.x>0);
  if(mode===Camera.ORTHOGRAPHIC_CAMERA)assert(camera.orthoTop-camera.orthoBottom<12);
  else assert(camera.fov<base[9]);
  if(exit==="skip")shot.skip();
  else {
   scene.onAfterRenderObservable.notifyObservers(scene);
   assert.deepEqual(snapshot(),base);
   if(exit==="leave")visible=false;else t=5000;
   scene.render();
  }
  assert(!shot.active);shot.skip();assert.deepEqual(snapshot(),base);
 }
}
t=0;visible=true;
const still=conversationShot({...args,reduced:true});
t=1200;scene.onBeforeRenderObservable.notifyObservers(scene);assert.equal(model.rotation.length(),0);
still.skip();scene.dispose();engine.dispose();console.log("CONVERSATION_SHOTS_TWO_CAMERAS_24_EXITS_REDUCED_MOTION_PASS");
