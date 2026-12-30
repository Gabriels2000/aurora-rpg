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

// Shared-topology supervised specimens. Two real shapes share ONE mesh and
// one draw call. Separate immutable vertex colours preserve the wood and
// stone identity. Reinterpret the radial cross-section as a convex outline;
// indices, local height, position and material do not change.
import {Color3,Mesh,StandardMaterial} from "@babylonjs/core";
import {transfigurationPracticeView} from "./transfiguration-practice.js";
const profiles={
 square:Array.from({length:4},(_,i)=>{const a=Math.PI/4+i*Math.PI/2;return [Math.cos(a)*Math.SQRT2,Math.sin(a)*Math.SQRT2];}),
 triangle:Array.from({length:3},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/3;return [Math.cos(a),Math.sin(a)];}),
 diamond:[[1,0],[0,1],[-1,0],[0,-1]]
};
function radialIntersection(x,z,shape){
 if(shape==="circle")return 1;
 const ring=profiles[shape];if(!ring)return 1;
 const mag=Math.hypot(x,z);if(mag<1e-8)return 1;
 const u=x/mag,v=z/mag;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],den=u*dz-v*dx;
  if(Math.abs(den)<1e-8)continue;
  const t=(a[0]*dz-a[1]*dx)/den,s=(a[0]*v-a[1]*u)/den;
  if(t>=0&&s>=-1e-6&&s<=1+1e-6)return t;
 }
 return 1;
}
export function formOutline(source,output,shape,diameter,height){
 const radius=diameter*.5;
 for(let i=0;i<source.length;i+=3){const x=source[i],z=source[i+2],m=Math.hypot(x,z);const factor=m>1e-8?radius*radialIntersection(x,z,shape)/m:0;output[i]=x*factor;output[i+1]=source[i+1]*height;output[i+2]=z*factor;}
 return output;
}
export function createClassroomFormSpecimens(scene,{parent,a,b,reducedMotion=false}){
 const template=MeshBuilder.CreateCylinder("temporary ring topology",{diameter:2,height:1,tessellation:24,updatable:true},scene);
 const ring=new Float32Array(template.getVerticesData(VertexBuffer.PositionKind)),ringIndices=Array.from(template.getIndices());template.dispose(false,false);
 const per=ring.length/3,positions=new Float32Array(ring.length*2),normals=new Float32Array(positions.length),colors=new Float32Array(per*8),indices=[...ringIndices,...ringIndices.map(i=>i+per)];
 const pieces={a:{...a,diameter:.40,height:.36,color:Color3.FromHexString("#b38751"),kind:"madeira",offset:0},b:{...b,diameter:.40,height:.36,color:Color3.FromHexString("#9faab0"),kind:"pedra",offset:ring.length}};
 const base={},outline={};for(const id of ["a","b"]){
  base[id]=new Float32Array(ring.length);outline[id]=new Float32Array(ring.length);
  formOutline(ring,base[id],"square",pieces[id].diameter,pieces[id].height);
 }
 const mat=new StandardMaterial("Transfiguração • madeira e pedra pintadas",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.075,.071,.061);mat.emissiveColor=new Color3(.035,.035,.035);
 const mesh=new Mesh("ficha de forma reversível",scene);mesh.parent=parent;mesh.material=mat;mesh.isPickable=false;mesh.checkCollisions=false;
 let shapes={a:"square",b:"square"},animation=null,blend=0,uploads=0,disposed=false,last=-Infinity,positionRevision=0;
 function put(id,array){const p=pieces[id];for(let i=0;i<array.length;i+=3){positions[p.offset+i]=p.x+array[i];positions[p.offset+i+1]=p.y+array[i+1];positions[p.offset+i+2]=p.z+array[i+2];}}
 function paint(id,amount=0){
  const p=pieces[id],offset=p.offset/3*4;
  for(let i=0;i<per;i++){
   // Fixed pigment per specimen, plus a brief soft pulse ONLY on the
   // transformed specimen during a supervised morph. No point light.
   const grain=1-.07*(ring[i*3+1]<0?1:0)+.025*Math.sin(i*2.399);
   colors[offset+i*4]=Math.min(1,p.color.r*grain+amount*.18);
   colors[offset+i*4+1]=Math.min(1,p.color.g*grain+amount*.16);
   colors[offset+i*4+2]=Math.min(1,p.color.b*grain+amount*.09);
   colors[offset+i*4+3]=1;
  }
 }
 for(const id of ["a","b"]){put(id,base[id]);paint(id);}
 VertexData.ComputeNormals(positions,indices,normals);
 const vertexData=new VertexData();vertexData.positions=positions;vertexData.normals=normals;vertexData.indices=indices;vertexData.colors=colors;vertexData.applyToMesh(mesh,true);
 function upload(){
  VertexData.ComputeNormals(positions,indices,normals);
  mesh.updateVerticesData(VertexBuffer.PositionKind,positions,true);mesh.updateVerticesData(VertexBuffer.NormalKind,normals);mesh.updateVerticesData(VertexBuffer.ColorKind,colors);
  uploads++;positionRevision++;
 }
 function setShape(id,shape){formOutline(ring,base[id],shape,pieces[id].diameter,pieces[id].height);put(id,base[id]);paint(id);shapes[id]=shape;}
 function refresh(progress){
  if(disposed)return;
  const wanted=transfigurationPracticeView(progress).shapes;
  const needsUpload=!!animation||shapes.a!==wanted.a||shapes.b!==wanted.b;animation=null;blend=0;
  if(!needsUpload)return;setShape("a",wanted.a);setShape("b",wanted.b);upload();
 }
 function apply(result,now){
  if(disposed||!result?.changed)return;
  if(!["apply","restore"].includes(result.action)){refresh(result.progress);return;}
  const id=result.target,p=pieces[id];if(!p||shapes[id]!==result.from){refresh(result.progress);return;}
  // Saved state is already authoritative; after interruption refresh
  // reconstructs the endpoint without granting any additional practice.
  formOutline(ring,base[id],result.from,p.diameter,p.height);
  formOutline(ring,outline[id],result.to,p.diameter,p.height);
  animation={id,from:result.from,to:result.to,start:now,progress:result.progress};blend=0;last=-Infinity;
  if(reducedMotion)update(now+1050);
 }
 function update(now){
  if(disposed||!animation||!Number.isFinite(now)||now-last<1000/30)return false;
  last=now;const t=reducedMotion?1:clamp((now-animation.start)/1050),f=smooth(t),id=animation.id,p=pieces[id];blend=f;
  for(let i=0;i<ring.length;i+=3){
   positions[p.offset+i]=p.x+base[id][i]+(outline[id][i]-base[id][i])*f;
   // A tiny physical lift settles back to the same support; no collider or
   // floor height changes. In reduced motion only endpoint is applied.
   positions[p.offset+i+1]=p.y+base[id][i+1]+(outline[id][i+1]-base[id][i+1])*f+(reducedMotion?0:Math.sin(Math.PI*f)*.055);
   positions[p.offset+i+2]=p.z+base[id][i+2]+(outline[id][i+2]-base[id][i+2])*f;
  }
  paint(id,reducedMotion?0:Math.sin(Math.PI*f)*.6);
  if(t>=1){const end=animation.to;animation=null;setShape(id,end);blend=1;}
  upload();return true;
 }
 function dispose(){if(disposed)return;disposed=true;animation=null;mesh.dispose(false,false);mat.dispose();}
 const status=()=>({active:!!animation,blend,uploads,positionRevision,triangles:indices.length/3,material:"madeira e pedra",visualOnly:false,shapes:{...shapes},target:animation?.id??null,
  // Hash-like radial measurements are read-only geometric evidence.
  extents:Object.fromEntries(Object.entries(pieces).map(([id,p])=>{const values=positions.subarray(p.offset,p.offset+ring.length);let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;for(let i=0;i<values.length;i+=3){minX=Math.min(minX,values[i]);maxX=Math.max(maxX,values[i]);minZ=Math.min(minZ,values[i+2]);maxZ=Math.max(maxZ,values[i+2]);}return [id,{width:maxX-minX,depth:maxZ-minZ,position:[p.x,p.y,p.z],material:p.kind}];})),
  oneBatch:true,lights:0});
 return {mesh,refresh,apply,update,status,busy:()=>!!animation,dispose};
}
