// Original silent, lightweight effects. No lights, textures, particles or
// external assets. The same cast animation is used by both learned spells;
// geometric silhouettes, palette and motion distinguish them.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";
const palette={lumen:["#ffcf76","#ffe7ac"],clarus:["#78d9ff","#d9f6ff"],ventus:["#83d6ba","#d6ffdf"],motus:["#ad8ef2","#e8d9ff"],aqua:["#49aee0","#c1f2ff"],flamma_minor:["#f08c4f","#ffd0a0"],aeris_levitas:["#a9f3ce","#e1f8da"],sphaera:["#eea9ca","#fbe0ed"],custodia_minor:["#68b8f3","#cce8ff"],refectio_minor:["#f1dca0","#fff7da"]};
const clamp=v=>Math.max(0,Math.min(1,v));
export function createCastPresentation(scene,{reducedMotion=false}={}){
  const root=new TransformNode("lumen-visual",scene),targetRoot=new TransformNode("spell-target-response",scene);
  const mat=new StandardMaterial("spell-emissive",scene);
  mat.disableLighting=true;mat.specularColor=Color3.Black();
  const soft=new StandardMaterial("spell-soft",scene);soft.disableLighting=true;soft.specularColor=Color3.Black();soft.alpha=.62;
  function bind(mesh,parent,material=mat){mesh.parent=parent;mesh.material=material;mesh.isPickable=false;return mesh;}
  const orb=bind(MeshBuilder.CreateSphere("lumen-core",{diameter:.34,segments:8},scene),root);
  const prism=bind(MeshBuilder.CreatePolyhedron("clarus-prism",{type:1,size:.20},scene),root);
  function merged(name,parts,parent,material=mat){const m=Mesh.MergeMeshes(parts,true,true);m.name=name;return bind(m,parent,material);}
  const sparks=merged("lumen-orbit",Array.from({length:6},(_,i)=>{
    const a=i*Math.PI/3,m=MeshBuilder.CreateSphere("spark",{diameter:.09,segments:4},scene);
    m.position.set(Math.cos(a)*.34,Math.sin(a*2)*.12,Math.sin(a)*.34);return m;
  }),root);
  const focus=merged("clarus-aperture",Array.from({length:4},(_,i)=>{
    const a=i*Math.PI/2,m=MeshBuilder.CreateBox("focus-tick",{width:.075,height:.075,depth:.24},scene);
    m.position.set(Math.sin(a)*.32,0,Math.cos(a)*.32);m.rotation.y=a;return m;
  }),root);
  const ripple=bind(MeshBuilder.CreateTorus("lumen-target-ripple",{diameter:1.1,thickness:.065,tessellation:24},scene),targetRoot,soft);
  const corners=merged("clarus-target-aperture",Array.from({length:8},(_,i)=>{
    const corner=Math.floor(i/2),sx=corner%2?1:-1,sz=corner>1?1:-1;
    const alongX=i%2===0,m=MeshBuilder.CreateBox("corner",{width:alongX?.28:.05,height:.04,depth:alongX?.05:.28},scene);
    m.position.set(sx*(alongX?.38:.49),0,sz*(alongX?.49:.38));return m;
  }),targetRoot,soft);
  const trail=bind(MeshBuilder.CreateBox("cast-beam",{width:.055,height:.055,depth:1},scene),targetRoot,soft);
  let variant="lumen",start=-Infinity,duration=1.6,point=null,active=false,suppressed=false;
  root.setEnabled(false);targetRoot.setEnabled(false);
  function play(now,{spell="lumen",learning=false,target=null,durationOverride=null,suppressGeometry=false}={}){
    variant=Object.hasOwn(palette,spell)?spell:"lumen";const cold=variant==="clarus"||variant==="motus",wind=variant==="ventus",water=variant==="aqua";
    start=now;duration=Number.isFinite(durationOverride)?durationOverride:learning?2.5:1.6;suppressed=suppressGeometry===true;point=target&&Number.isFinite(target.x)&&Number.isFinite(target.z)?new Vector3(target.x,Number.isFinite(target.y)?target.y:.10,target.z):null;
    const [color,hot]=palette[variant];mat.emissiveColor=Color3.FromHexString(hot);mat.diffuseColor=mat.emissiveColor;
    soft.emissiveColor=Color3.FromHexString(color);soft.diffuseColor=soft.emissiveColor;
    orb.setEnabled(!cold&&!wind);sparks.setEnabled(!cold&&!water);prism.setEnabled(cold);focus.setEnabled(cold&&variant!=="motus");
    ripple.setEnabled(!!point&&!cold);corners.setEnabled(!!point&&cold);trail.setEnabled(!!point);
    root.setEnabled(true);targetRoot.setEnabled(!!point&&!suppressed);active=true;
    if(suppressed)for(const m of [orb,prism,sparks,focus,ripple,corners,trail])m.setEnabled(false);
  }
  function stop(){root.setEnabled(false);targetRoot.setEnabled(false);active=false;}
  function update(now,hand){
    if(!active)return false;
    const t=Math.max(0,(now-start)/1000);
    if(t>=duration){stop();return false;}
    const cold=variant==="clarus"||variant==="motus",wind=variant==="ventus",water=variant==="aqua",p=t/duration,e=clamp(t*6)*clamp((duration-t)*4);
    root.position.copyFrom(hand);root.position.y+=.12;
    const wobble=reducedMotion?1:1+.10*Math.sin(t*9);
    orb.scaling.setAll(Math.max(.02,e*wobble));prism.scaling.setAll(Math.max(.02,e*wobble));
    if(water)orb.scaling.y*=1.24;
    prism.rotation.y=reducedMotion?0:t*(variant==="motus"?4.2:2.4);sparks.rotation.y=reducedMotion?0:t*(wind?8.5:3.5);focus.rotation.y=reducedMotion?0:-t*.9;
    sparks.scaling.setAll(Math.max(.02,e*(1+.25*(reducedMotion?0:Math.sin(t*4)))));if(wind)sparks.scaling.y*=.45;focus.scaling.setAll(Math.max(.02,e));
    if(point&&!suppressed){
      ripple.position.copyFrom(point);corners.position.copyFrom(point);
      const response=clamp((p-.42)*12)*clamp((duration-t)*4);
      const release=clamp((p-.12)/.30);
      ripple.scaling.setAll(Math.max(.03,(reducedMotion?1:0.55+p*1.0)*response));
      corners.scaling.setAll(Math.max(.03,(reducedMotion?1:1.35-p*.55)*response));
      corners.rotation.y=Math.PI/4;
      Vector3.LerpToRef(root.position,point,release*.5,trail.position);
      const distance=Vector3.Distance(root.position,point);
      trail.scaling.set(Math.max(.03,e*(cold?.8:1.2)),Math.max(.03,e),Math.max(.03,distance*release));
      trail.lookAt(point);trail.setEnabled(release>0&&p<.53&&distance>.10);
      soft.alpha=.58*Math.max(response,Math.sin(release*Math.PI));
    }
    return true;
  }
  return {root,targetRoot,play,update,stop,status:()=>({active,variant,target:point?{x:point.x,y:point.y,z:point.z}:null,activeMeshes:[orb,prism,sparks,focus,ripple,corners,trail].filter(m=>m.isEnabled()).map(m=>m.name)}),dispose(){root.dispose(false,false);targetRoot.dispose(false,false);mat.dispose();soft.dispose();}};
}
