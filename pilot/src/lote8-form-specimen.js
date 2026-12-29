// The canonical reversible classroom exercise: square -> circle -> square,
// same wooden material. One updatable mesh; fixed topology; no spell reward.
import {MeshBuilder,VertexBuffer,VertexData} from "@babylonjs/core";
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export function formStudyBlend(seconds){
 if(!Number.isFinite(seconds)||seconds<0)return 0;
 const t=seconds%6;
 if(t<1)return 0;if(t<2.5)return smooth((t-1)/1.5);
 if(t<3.5)return 1;if(t<5)return 1-smooth((t-3.5)/1.5);
 return 0;
}
export function interpolateForm(source,out,blend){
 const b=clamp(blend);
 for(let i=0;i<source.length;i+=3){
  const x=source[i],z=source[i+2],radial=Math.hypot(x,z),dominant=Math.max(Math.abs(x),Math.abs(z));
  const factor=dominant>1e-8?1+(radial/dominant-1)*(1-b):1;
  out[i]=x*factor;out[i+1]=source[i+1];out[i+2]=z*factor;
 }
 return out;
}
export function createFormSpecimen(scene,{parent,material,x,y,z,diameter=.33,height=.34}){
 const mesh=MeshBuilder.CreateCylinder("Aurora · ficha de forma reversível",{diameter,height,tessellation:16,updatable:true},scene);
 mesh.parent=parent;mesh.material=material;mesh.position.set(x,y,z);mesh.isPickable=false;mesh.checkCollisions=false;
 const source=new Float32Array(mesh.getVerticesData(VertexBuffer.PositionKind)),positions=new Float32Array(source.length),normals=new Float32Array(source.length),indices=mesh.getIndices();
 let active=false,started=null,last=null,blend=-1,uploads=0,disposed=false;
 function apply(value){
  if(Math.abs(value-blend)<.002)return;
  interpolateForm(source,positions,value);VertexData.ComputeNormals(positions,indices,normals);
  mesh.updateVerticesData(VertexBuffer.PositionKind,positions,true);mesh.updateVerticesData(VertexBuffer.NormalKind,normals);
  blend=value;uploads++;
 }
 apply(0);
 function activate(){if(!disposed)active=true;}
 function update(now){
  if(!active||disposed||!Number.isFinite(now))return false;
  if(started===null)started=now;
  if(last!==null&&now-last<1000/30)return false;
  last=now;apply(formStudyBlend((now-started)/1000));return true;
 }
 function reset(){if(disposed)return;active=false;started=last=null;apply(0);}
 return {mesh,activate,update,reset,status:()=>({active,blend,uploads,triangles:indices.length/3,material:"madeira",visualOnly:true}),
  dispose(){if(disposed)return;reset();disposed=true;mesh.dispose(false,false);}};
}
