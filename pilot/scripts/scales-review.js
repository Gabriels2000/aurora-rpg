import {Scene,Engine,Camera,Vector3,HemisphericLight,DirectionalLight,ArcRotateCamera,Color4,SceneLoader,TransformNode} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
import {plans} from "../src/scales/plans.js";
import {buildScale} from "../src/scales/kit.js";
const canvas=document.querySelector("canvas"),engine=new Engine(canvas,true,{preserveDrawingBuffer:true}),scene=new Scene(engine);
scene.clearColor=new Color4(.055,.096,.133,1);
const camera=new ArcRotateCamera("Inspeção",1.34,.77,55,Vector3.Zero(),scene);
camera.attachControl(canvas,true);camera.minZ=.055;camera.lowerBetaLimit=.21;camera.upperBetaLimit=1.64;
const sky=new HemisphericLight("Céu",new Vector3(.2,1,.32),scene);
sky.intensity=1.19;sky.groundColor.set(.41,.36,.32);
const key=new DirectionalLight("Sol",new Vector3(-.62,-1,-.5),scene);key.intensity=.68;
const fill=new DirectionalLight("Reflexo",new Vector3(.42,-.4,1),scene);fill.intensity=.37;
let current,model;
const player=new TransformNode("Estudante",scene);
const rig=await SceneLoader.ImportMeshAsync(null,"","data:;base64,"+STUDENT,scene,null,".glb");
const root=rig.transformNodes.find(n=>n.name==="Aurora Student | Rig");
root.parent=player;root.rotationQuaternion=null;root.rotation.set(0,0,0);
const bounds=root.getHierarchyBoundingVectors(true);
root.scaling.setAll(2.15/(bounds.max.y-bounds.min.y));root.position.y=-root.getHierarchyBoundingVectors(true).min.y;
player.rotation.y=Math.PI;
for(const anim of rig.animationGroups)anim.stop();
rig.animationGroups.find(g=>g.name==="Idle")?.start(true);
const choices=document.querySelector("select");
for(const p of plans)choices.add(new Option(p.name,p.year));
function show(year,near){
 const plan=plans[year-1];
 if(current!==year){model?.dispose();model=buildScale(scene,plan);current=year;}
 choices.value=year;model.view(!near);
 player.position.set(0,0,plan.depth*.29);
 camera.alpha=near?Math.PI/2:1.32;camera.beta=near?1.54:.78;
 camera.mode=near?Camera.PERSPECTIVE_CAMERA:Camera.ORTHOGRAPHIC_CAMERA;
 camera.fov=1.33;camera.radius=near?4.06:plan.depth*1.6;
 camera.setTarget(near?player.position.add(new Vector3(0,1.48,0)):new Vector3(0,plan.height*.19,0));
 const h=plan.depth*.56;
 camera.orthoLeft=-(camera.orthoRight=h*16/9);camera.orthoBottom=-(camera.orthoTop=h);
 scene.render();
}
choices.onchange=()=>show(+choices.value,false);
document.querySelector("button").onclick=()=>show(current,camera.mode!==Camera.PERSPECTIVE_CAMERA);
show(1,false);engine.runRenderLoop(()=>scene.render());
window.inspectScale=async(year,near)=>{
 show(year,near);await scene.whenReadyAsync();scene.render();
 return {png:canvas.toDataURL(),triangles:scene.getActiveIndices()/3,w:engine.getRenderWidth(),h:engine.getRenderHeight(),lights:scene.lights.length};
};
