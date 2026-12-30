// Original silent ambient details. No rewards, story flags, interactions,
// collision changes, textures from outside the repo or new light sources.
import {Color3,Frustum,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
export const AMBIENT_DISTANCE=8,AMBIENT_CADENCE=.125,AMBIENT_ACTIVE_CAP=2;
const identity=(x,y,z)=>new Vector3(x,y,z);
export function ambientInFrustum(position,camera,planes=null){
 if(!camera?.getTransformationMatrix)return true;
 try{return Frustum.IsPointInFrustum(identity(position.x,position.y,position.z),planes??Frustum.GetPlanes(camera.getTransformationMatrix()));}
 catch{return false;}
}
export function createAmbientGovernor({scene,maxActive=AMBIENT_ACTIVE_CAP,reducedMotion=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true,flush=()=>{}}={}){
 const entries=[];let last=null,disposed=false;
 function register(item){
  if(!item?.id||entries.some(a=>a.id===item.id))throw new Error("Duplicate ambient decoration");
  entries.push({...item,active:false,time:0,ticks:0});return item;
 }
 function update(player,now,camera=scene?.activeCamera){
  if(disposed||!player||!Number.isFinite(now))return;
  if(last!==null&&now>=last&&now-last<AMBIENT_CADENCE)return;
  const dt=last===null?AMBIENT_CADENCE:Math.max(0,Math.min(.25,now-last));last=now;
  let planes=null;
  try{if(camera?.getTransformationMatrix)planes=Frustum.GetPlanes(camera.getTransformationMatrix());}catch{}
  const selected=reducedMotion?[]:entries.map(a=>({a,d:Math.hypot(a.x-player.x,a.z-player.z)}))
    .filter(({a,d})=>d<=AMBIENT_DISTANCE&&ambientInFrustum(a,camera,planes)).sort((a,b)=>a.d-b.d||a.a.id.localeCompare(b.a.id)).slice(0,maxActive).map(x=>x.a);
  for(const a of entries){
   if(selected.includes(a)){a.active=true;a.time+=dt;a.ticks++;a.tick(a.time);}
   else if(a.active){a.active=false;a.reset?.();}
  }
  flush();
 }
 function dispose(){if(disposed)return;disposed=true;for(const a of entries){if(a.active)a.reset?.();a.active=false;a.dispose?.();}flush();}
 return {register,update,dispose,snapshot:()=>({active:entries.filter(a=>a.active).map(a=>a.id),entries:entries.map(a=>({id:a.id,kind:a.kind,active:a.active,ticks:a.ticks,time:a.time,...(a.status?.()??{})})),cap:maxActive,cadence:AMBIENT_CADENCE,distance:AMBIENT_DISTANCE,disposed})};
}
// One already-generated atlas; two original face tiles can blink/gaze. No
// named historical portrait is created or altered (in particular no Odran).
export function portraitFrame(time,index){
 const period=index===0?4.15:4.65,clock=time+index*.82,phase=clock%period,cycle=Math.floor(clock/period);
 if(phase>period-.34&&phase<period-.12)return "blink";
 if(cycle>0&&phase<.40)return cycle%2?"left":"right";
 return "neutral";
}
export function createPortraitAtlasMotion(texture,context){
 const previous=new Map();let dirty=false,uploads=0;
 function apply(index,frame){
  if(![0,1].includes(index)||previous.get(index)===frame||(!previous.has(index)&&frame==="neutral"))return;
  previous.set(index,frame);
  const ctx=context;ctx.save();ctx.translate((index%2)*256,Math.floor(index/2)*256);
  for(const x of [111,145]){
   ctx.fillStyle="#b98263";ctx.fillRect(x-8,97,16,13);
   if(frame==="blink"){
    ctx.strokeStyle="#5a3c32";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-5,103);ctx.quadraticCurveTo(x,105,x+5,103);ctx.stroke();
   }else{
    const gaze=frame==="left"?-2:frame==="right"?2:0;
    ctx.fillStyle="#322b2a";ctx.beginPath();ctx.ellipse(x+gaze,103,5,3,0,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.restore();dirty=true;
 }
 return {apply,flush(){if(dirty){texture.update();dirty=false;uploads++;}},snapshot:()=>({uploads,frames:Object.fromEntries(previous)})};
}
const hex=(v)=>typeof v==="string"?Color3.FromHexString(v):v;
function tint(mesh,color){const c=hex(color),rgba=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,rgba);return mesh;}
export function createAmbientObjects(scene,parent,{prefix="Ambientação",governor}){
 const roots=[],meshes=[],usedIds=new Set();let material=null,disposed=false;
 const paint=()=>{if(!material){material=new StandardMaterial(prefix+" • cores originais",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.04,.04,.04);}return material;};
 function makePart(parts,mesh,color,x,y,z,rx=0,ry=0,rz=0){mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);parts.push(tint(mesh,color));return mesh;}
 const sphere=(a,color,x,y,z,w,h,d)=>makePart(a,MeshBuilder.CreateSphere("forma ambiente",{diameterX:w,diameterY:h,diameterZ:d,segments:6},scene),color,x,y,z);
 const box=(a,color,x,y,z,w,h,d,rz=0)=>makePart(a,MeshBuilder.CreateBox("forma ambiente",{width:w,height:h,depth:d},scene),color,x,y,z,0,0,rz);
 const ring=(a,color,diameter,rx,ry)=>makePart(a,MeshBuilder.CreateTorus("meridiano",{diameter,thickness:diameter*.045,tessellation:6},scene),color,0,0,0,rx,ry);
 function mount({id:baseId,kind,x,y,z,parts,tick}){
  // Repeated furniture (e.g. two reading desks) mounts the same ambient
  // kind twice; each instance needs its own governor id or registration
  // throws and the whole hall load is reported fatal.
  let id=baseId;for(let n=2;usedIds.has(id);n++)id=baseId+"-"+n;usedIds.add(id);
  const node=new TransformNode(prefix+" • "+id,scene);node.parent=parent;node.position.set(x,y,z);roots.push(node);
  const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name=prefix+" • "+id;mesh.parent=node;mesh.material=paint();mesh.isPickable=false;mesh.checkCollisions=false;meshes.push(mesh);
  const reset=()=>{node.position.set(x,y,z);node.rotation.set(0,0,0);};
  governor.register({id,kind,x,y,z,tick:t=>tick(node,t),reset,status:()=>({y:node.position.y,yaw:node.rotation.y,pitch:node.rotation.x,roll:node.rotation.z})});
  return mesh;
 }
 function armor(x,y,z,colors){
  const a=[];sphere(a,colors.stone,0,0,0,.58,.62,.46);box(a,colors.shadow,0,.06,.235,.34,.095,.04);
  box(a,colors.brass,0,.31,0,.11,.12,.27);
  return mount({id:"armor-head",kind:"armadura",x,y,z,parts:a,tick:(n,t)=>{n.rotation.y=Math.sin(t*.9)*.23;n.rotation.x=Math.sin(t*1.37)*.065;}});
 }
 function quill(x,y,z,id="study-quill"){
  const a=[],shaft=MeshBuilder.CreateCylinder("pena • haste",{diameterTop:.028,diameterBottom:.014,height:.46,tessellation:5},scene);
  makePart(a,shaft,"#9e7950",0,-.08,0,0,0,-.35);
  const feather=new Mesh("pena • lâmina",scene),v=new VertexData(),
    face=[-.10,-.05,0,-.24,.16,0,-.17,.38,0,.07,.22,0,.13,.02,0,0,.09,.025],
    positions=[...face,...face.map((n,i)=>i%3===2?n-.012:n)],
    indices=[0,1,5,1,2,5,2,3,5,3,4,5,4,0,5,6,11,7,7,11,8,8,11,9,9,11,10,10,11,6],normals=[];
  VertexData.ComputeNormals(positions,indices,normals);v.positions=positions;v.indices=indices;v.normals=normals;
  v.uvs=[];for(let i=0;i<positions.length;i+=3)v.uvs.push(positions[i]+.5,positions[i+1]+.5);v.applyToMesh(feather);
  makePart(a,feather,"#eadcc0",0,.07,0);
  box(a,"#ae8b60",-.035,.13,.026,.024,.33,.018,-.35);
  return mount({id,kind:"pena",x,y,z,parts:a,tick:(n,t)=>{n.position.y=y+Math.sin(t*1.65)*.10;n.rotation.y=Math.sin(t*.63)*.42;n.rotation.z=Math.sin(t*1.1)*.11;}});
 }
 function globe(x,y,z,size,id="study-globe"){
  const a=[],d=size*.22;
  makePart(a,MeshBuilder.CreateSphere("globo original",{diameter:d,segments:4},scene),"#74a1a3",0,0,0);
  ring(a,"#d7b577",d*1.2,0,0);ring(a,"#d7b577",d*1.15,Math.PI/2,0);
  makePart(a,MeshBuilder.CreatePolyhedron("marca de referência",{type:1,size:d*.16},scene),"#f2d394",d*.60,0,0);
  return mount({id,kind:"globo",x,y,z,parts:a,tick:(n,t)=>{n.rotation.y=t*.55;n.rotation.x=Math.sin(t*.42)*.14;}});
 }
 return {armor,quill,globe,meshes,dispose(){if(disposed)return;disposed=true;for(const r of roots)r.dispose(false,false);material?.dispose(false,false);roots.length=0;meshes.length=0;}};
}
