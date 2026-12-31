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
const TAU_FIELD=Math.PI*2;
const profiles={
 square:Array.from({length:4},(_,i)=>{const a=Math.PI/4+i*Math.PI/2;return [Math.cos(a)*Math.SQRT2,Math.sin(a)*Math.SQRT2];}),
 triangle:Array.from({length:3},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/3;return [Math.cos(a),Math.sin(a)];}),
 diamond:[[1,0],[0,1],[-1,0],[0,-1]],hex:Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)])
};
function radialIntersection(x,z,shape){
 if(shape==="circle")return 1;
 if(shape==="elongated-circle"){const m=Math.max(1e-8,Math.hypot(x,z)),u=x/m,v=z/m;return 1/Math.sqrt((u/1.32)**2+(v/.72)**2);}
 // A genuine incomplete example from Thorne: the eastern half is already
 // faceted; the western half retains the original circular profile.
 if(shape==="skew-hex"){const u=x/Math.max(1e-6,Math.hypot(x,z));return radialIntersection(x,z,"hex")*(.82+.18*u);}
 if(shape==="partial-hex"){const blend=Math.max(0,Math.min(1,.5+x/Math.max(1e-6,Math.hypot(x,z))*1.5));return 1+(radialIntersection(x,z,"hex")-1)*blend;}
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
export function createClassroomFormSpecimens(scene,{parent,a,b,paper=null,token=null,reducedMotion=false}){
 const template=MeshBuilder.CreateCylinder("temporary ring topology",{diameter:2,height:1,tessellation:24,updatable:true},scene);
 const ring=new Float32Array(template.getVerticesData(VertexBuffer.PositionKind)),ringIndices=Array.from(template.getIndices());template.dispose(false,false);
 const per=ring.length/3,ringSegments=12,shards=8,fxVerts=(ringSegments+shards)*4,pieceVerts=per+fxVerts,stride=pieceVerts*3;
 // The decorative vector field uses the SAME mesh and topology as both
 // specimens. At rest every FX face is degenerate at its specimen center,
 // so it adds no render batch, material, texture or light.
 const pieceIndices=[...ringIndices];for(let i=0;i<ringSegments+shards;i++){const v=per+i*4;pieceIndices.push(v,v+2,v+1,v,v+3,v+2);}
 // Foldable sheet and separate immutable teacher reference: both use the
 // existing draw batch. Each has two independent face normals so the thin
 // paper remains visible from both actual camera perspectives.
// Parent's approved minimal planar grid remains 5 × 3.
 const paperCols=5,paperRows=3,paperSideVerts=paperCols*paperRows,paperPieceVerts=paperSideVerts*2,paperOffset=pieceVerts*2,paperVerts=paper?paperPieceVerts*2:0;
 // Small E uses a 12-segment outline, distinct from the larger 24-segment
 // A/B plates. The twelve vertices support an actual six-face hexagon,
 // with intermediate points along its straight faces.
 // Every token is anchored exactly on an opaque, larger tabletop.
 // The underside cap is permanently covered in all three shapes, including
 // during the proportional resize; its side outline and top are unchanged.
 const tokenTemplate=token?MeshBuilder.CreateCylinder("small token topology",{diameter:2,height:1,tessellation:12,cap:Mesh.CAP_END},scene):null;
 const tokenRing=tokenTemplate?new Float32Array(tokenTemplate.getVerticesData(VertexBuffer.PositionKind)):new Float32Array(),tokenIndices=tokenTemplate?Array.from(tokenTemplate.getIndices()):[];
 tokenTemplate?.dispose(false,false);
 const tokenPer=tokenRing.length/3,tokenOffset=paperOffset+paperVerts,tokenVerts=token?tokenPer*3:0;
 const positions=new Float32Array(stride*2+(paperVerts+tokenVerts)*3),normals=new Float32Array(positions.length),colors=new Float32Array(pieceVerts*8+(paperVerts+tokenVerts)*4),indices=[...pieceIndices,...pieceIndices.map(i=>i+pieceVerts)];
 if(paper)for(let item=0;item<2;item++)for(let side=0;side<2;side++)for(let row=0;row<paperRows-1;row++)for(let col=0;col<paperCols-1;col++){
  const n=paperOffset+item*paperPieceVerts+side*paperSideVerts+row*paperCols+col,k=n+paperCols;
  if(side===0)indices.push(n,k,n+1,n+1,k,k+1);else indices.push(n,n+1,k,n+1,k+1,k);
 }
 if(token)for(let item=0;item<3;item++)indices.push(...tokenIndices.map(i=>i+tokenOffset+item*tokenPer));
 const pieces={a:{...a,diameter:.40,height:.36,color:Color3.FromHexString("#b38751"),kind:"madeira",offset:0},b:{...b,diameter:.40,height:.36,color:Color3.FromHexString("#9faab0"),kind:"pedra",offset:stride}};
 const base={},outline={};for(const id of ["a","b"]){
  base[id]=new Float32Array(ring.length);outline[id]=new Float32Array(ring.length);
  formOutline(ring,base[id],"square",pieces[id].diameter,pieces[id].height);
 }
 const mat=new StandardMaterial("Transfiguração • madeira e pedra pintadas",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.075,.071,.061);mat.emissiveColor=new Color3(.035,.035,.035);
 const mesh=new Mesh("ficha de forma reversível",scene);mesh.parent=parent;mesh.material=mat;mesh.isPickable=false;mesh.checkCollisions=false;
 let tokenState="small-circle",tokenBlend=1,paperState="flat",paperFold=0,shapes={a:"square",b:"square"},pigments={a:"natural",b:"natural"},animation=null,blend=0,uploads=0,disposed=false,last=-Infinity,positionRevision=0,fxPhase="idle",fxEnvelope=0;
 function put(id,array){const p=pieces[id];for(let i=0;i<array.length;i+=3){positions[p.offset+i]=p.x+array[i];positions[p.offset+i+1]=p.y+array[i+1];positions[p.offset+i+2]=p.z+array[i+2];}}
 const green=Color3.FromHexString("#315f6b");
 function paint(id,amount=0,tint=pigments[id]==="verde"?1:0){
  const p=pieces[id],offset=p.offset/3*4;
  for(let i=0;i<per;i++){
   // Fixed pigment per specimen, plus a brief soft pulse ONLY on the
   // transformed specimen during a supervised morph. No point light.
   const grain=1-.07*(ring[i*3+1]<0?1:0)+.025*Math.sin(i*2.399);
   colors[offset+i*4]=Math.min(1,(p.color.r+(green.r-p.color.r)*tint)*grain+amount*.18);
   colors[offset+i*4+1]=Math.min(1,(p.color.g+(green.g-p.color.g)*tint)*grain+amount*.16);
   colors[offset+i*4+2]=Math.min(1,(p.color.b+(green.b-p.color.b)*tint)*grain+amount*.09);
   colors[offset+i*4+3]=1;
  }
 }
 // Rotation around the central crease conserves surface length exactly:
 // every x-coordinate is projected by cos(theta), with an equal vertical
 // rise from the two supported edges. No mesh swap or volume fabrication.
 function writePaper(item,amount,pulse=0,sweep=0){
  if(!paper)return;
  const p=item===0?paper.sample:paper.model,angle=clamp(amount)*Math.PI*.36,c=Math.cos(angle),sn=Math.sin(angle),half=.28,depth=.25;
  for(let side=0;side<2;side++)for(let row=0;row<paperRows;row++)for(let col=0;col<paperCols;col++){
   const n=paperOffset+item*paperPieceVerts+side*paperSideVerts+row*paperCols+col,u=(col/(paperCols-1)*2-1)*half,v=(row/(paperRows-1)*2-1)*depth;
   positions[n*3]=p.x+u*c;positions[n*3+1]=p.y+(half-Math.abs(u))*sn+(side===0?.0015:0);positions[n*3+2]=p.z+v;
   // Original parchment edge and stamped pigments; the fold does not
   // alter colour, matter or the separate model.
   const edge=col===0||col===paperCols-1||row===0||row===paperRows-1,ink=row===1&&(col===1||col===3),grain=.03*Math.sin(col*2.4+row*.91);
   const rgb=edge?[.70,.58,.39]:ink?[.48,.40,.28]:[.92,.85,.65];
   const glint=item===0?pulse*Math.exp(-Math.pow((col/(paperCols-1)-sweep)*5.5,2))*(row%2===0?.75:1):0;colors[n*4]=Math.min(1,rgb[0]+grain+glint*.18);colors[n*4+1]=Math.min(1,rgb[1]+grain+glint*.12);colors[n*4+2]=Math.min(1,rgb[2]+grain+glint*.24);colors[n*4+3]=1;
  }
 }
 // Miniature wooden object E and its two independent physical models.
 // A uniform resize scales all three local axes by the same scalar and
 // lifts the center just enough to preserve the exact table contact.
 const tokenProfiles={"small-circle":{shape:"circle",diameter:.24,height:.16},hex:{shape:"hex",diameter:.24,height:.16},"partial-hex":{shape:"partial-hex",diameter:.24,height:.16},"skew-hex":{shape:"skew-hex",diameter:.24,height:.16},"large-circle":{shape:"circle",diameter:.36,height:.24},"large-hex":{shape:"hex",diameter:.36,height:.24},"elongated-circle":{shape:"elongated-circle",diameter:.36,height:.24}};
 const tokenFrom=new Float32Array(tokenRing.length),tokenTo=new Float32Array(tokenRing.length);
 function writeToken(item,from,to,amount,pulse=0){
  if(!token)return;
  const p=[token.sample,token.model,token.scaleModel][item],f=tokenProfiles[from],t=tokenProfiles[to];
  formOutline(tokenRing,tokenFrom,f.shape,f.diameter,f.height);formOutline(tokenRing,tokenTo,t.shape,t.diameter,t.height);
  const height=f.height+(t.height-f.height)*amount;
  for(let i=0;i<tokenPer;i++){
    const n=tokenOffset+item*tokenPer+i,k=i*3,radial=.05*Math.sin(i*1.9);
    positions[n*3]=p.x+tokenFrom[k]+(tokenTo[k]-tokenFrom[k])*amount;
    positions[n*3+1]=p.y+height*.5+tokenFrom[k+1]+(tokenTo[k+1]-tokenFrom[k+1])*amount;
    positions[n*3+2]=p.z+tokenFrom[k+2]+(tokenTo[k+2]-tokenFrom[k+2])*amount;
    const top=tokenRing[k+1]>.1;
    colors[n*4]=Math.min(1,(top?.78:.59)+radial+pulse*.20);colors[n*4+1]=Math.min(1,(top?.55:.40)+radial+pulse*.13);colors[n*4+2]=Math.min(1,(top?.32:.23)+radial+pulse*.06);colors[n*4+3]=1;
  }
 }
 // Filigree field: twelve small arc tiles and eight tangential diamond
 // strokes. They orbit the actual active specimen, never the other target.
 function writeField(id,t=0,envelope=0){
  const p=pieces[id],offset=p.offset+ring.length,co=offset/3*4;
  const v=(i,x,y,z)=>{const o=offset+i*3;positions[o]=p.x+x;positions[o+1]=p.y+y;positions[o+2]=p.z+z;};
  const pigment=(i,r,g,b)=>{const o=co+i*4;colors[o]=r;colors[o+1]=g;colors[o+2]=b;colors[o+3]=1;};
  if(envelope<=.001){for(let i=0;i<fxVerts;i++){v(i,0,0,0);pigment(i,.74,.72,.45);}return;}
  const spin=t*Math.PI*1.2,rad=(.32+.10*envelope),band=.036*envelope;
  // Keep the approved golden wooden specimen unchanged. Stone exercises
  // gain a cool silver/mint angular field whose contour interpolates with
  // the actual source and destination shapes, including the reverse action.
  const stone=id==="b",angleRadius=a=>stone&&animation?
    .76+.24*((1-blend)*radialIntersection(Math.cos(a),Math.sin(a),animation.from)+blend*radialIntersection(Math.cos(a),Math.sin(a),animation.to)):1;

  for(let j=0;j<ringSegments;j++){
   const a=j*Math.PI*2/ringSegments+spin,b=a+.35,y=.10+.18*t+.055*Math.sin(a*2+t*3),k=j*4;
   // Horizontal arc tiles with a slight rising wave, not an opaque disk.
   const ra=rad*angleRadius(a),rb=rad*angleRadius(b);
   v(k,Math.cos(a)*ra,y,Math.sin(a)*ra);v(k+1,Math.cos(a)*(ra+band),y,Math.sin(a)*(ra+band));v(k+2,Math.cos(b)*(rb+band),y,Math.sin(b)*(rb+band));v(k+3,Math.cos(b)*rb,y,Math.sin(b)*rb);
   for(let h=0;h<4;h++)if(stone)pigment(k+h,j%3===0?.84:.46,j%3===0?.95:.83,j%3===0?1:.98);else pigment(k+h,j%3===0?1:.78,j%3===0?.88:1,j%3===0?.48:.84);
  }
  for(let j=0;j<shards;j++){
   const a=j*TAU_FIELD/shards-spin*.72,cos=Math.cos(a),sin=Math.sin(a),r=rad*angleRadius(a)+.025+.025*Math.sin(a+t*5),y=.17+.23*Math.sin(t*Math.PI)+.07*Math.cos(a*2),w=.058*envelope,h=.098*envelope,k=(ringSegments+j)*4;
   // Diamond plane tangent to the field; points lift and settle.
   v(k,cos*r,y+h,sin*r);v(k+1,cos*r-sin*w,y,sin*r+cos*w);v(k+2,cos*r,y-h,sin*r);v(k+3,cos*r+sin*w,y,sin*r-cos*w);
   for(let q=0;q<4;q++)if(stone)pigment(k+q,j%2?.91:.46,j%2?.96:.87,1);else pigment(k+q,j%2?1:.77,j%2?.88:1,j%2?.50:.88);
  }
 }
 for(const id of ["a","b"]){put(id,base[id]);paint(id);writeField(id);}
 writePaper(0,0);writePaper(1,1);writeToken(0,"small-circle","small-circle",1);writeToken(1,"hex","hex",1);writeToken(2,"large-circle","large-circle",1);
 VertexData.ComputeNormals(positions,indices,normals);
 const vertexData=new VertexData();vertexData.positions=positions;vertexData.normals=normals;vertexData.indices=indices;vertexData.colors=colors;vertexData.applyToMesh(mesh,true);
 function upload(){
  VertexData.ComputeNormals(positions,indices,normals);
  mesh.updateVerticesData(VertexBuffer.PositionKind,positions,true);mesh.updateVerticesData(VertexBuffer.NormalKind,normals);mesh.updateVerticesData(VertexBuffer.ColorKind,colors);
  uploads++;positionRevision++;
 }
 function setShape(id,shape){formOutline(ring,base[id],shape,pieces[id].diameter,pieces[id].height);put(id,base[id]);paint(id);writeField(id);shapes[id]=shape;}
 function refresh(progress,override=null){
  if(disposed)return;
  const view=override??transfigurationPracticeView(progress),wanted=view.shapes,wantedPigments=view.pigments;
  const needsUpload=!!animation||shapes.a!==wanted.a||shapes.b!==wanted.b||pigments.a!==wantedPigments.a||paperState!==view.paperState||tokenState!==view.tokenState;animation=null;blend=0;fxPhase="idle";fxEnvelope=0;
  if(!needsUpload)return;pigments={...wantedPigments};setShape("a",wanted.a);setShape("b",wanted.b);paperState=view.paperState;paperFold=paperState==="folded"?1:0;writePaper(0,paperFold);tokenState=view.tokenState;tokenBlend=1;writeToken(0,tokenState,tokenState,1);upload();
 }
 function apply(result,now){
  if(disposed||!result?.changed)return;
  if(!["apply","restore"].includes(result.action)){refresh(result.progress,result.view);return;}
  const id=result.target,p=pieces[id];
  if(id==="token"){if(!token||tokenState!==result.from){refresh(result.progress,result.view);return;}animation={id,from:result.from,to:result.to,property:result.property,start:now,progress:result.progress};blend=0;fxPhase="prepare";fxEnvelope=0;last=-Infinity;if(reducedMotion)update(now+1050);return;}
  if(id==="paper"){if(!paper||paperState!==result.from){refresh(result.progress,result.view);return;}animation={id,from:result.from,to:result.to,property:"paper-fold",start:now,progress:result.progress};blend=0;fxPhase="prepare";fxEnvelope=0;last=-Infinity;if(reducedMotion)update(now+1050);return;}
  if(!p||shapes[id]!==result.from){refresh(result.progress,result.view);return;}
  // Saved state is already authoritative; after interruption refresh
  // reconstructs the endpoint without granting any additional practice.
  formOutline(ring,base[id],result.from,p.diameter,p.height);
  formOutline(ring,outline[id],result.to,p.diameter,p.height);
  animation={id,from:result.from,to:result.to,property:result.property,fromPigment:result.fromPigment,toPigment:result.toPigment,start:now,progress:result.progress};blend=0;fxPhase="prepare";fxEnvelope=0;last=-Infinity;
  if(reducedMotion)update(now+1050);
 }
 function update(now){
  if(disposed||!animation||!Number.isFinite(now)||now-last<1000/30)return false;
  last=now;const t=reducedMotion?1:clamp((now-animation.start)/1050),f=smooth((t-.14)/.66),id=animation.id,p=pieces[id];blend=f;
  fxPhase=t<.14?"prepare":t<.80?"reshape":"settle";
  fxEnvelope=reducedMotion?0:smooth(t/.18)*(1-smooth((t-.76)/.24));
  if(id==="token"){tokenBlend=f;writeToken(0,animation.from,animation.to,f,fxEnvelope);if(t>=1){tokenState=animation.to;animation=null;blend=1;tokenBlend=1;fxPhase="idle";fxEnvelope=0;}upload();return true;}
  if(id==="paper"){
   // The paper's own physical transformation is the effect; no additional
   // geometry, lights or independently running particle systems.
   paperFold=animation.from==="folded"?1-f:f;writePaper(0,paperFold,fxEnvelope,t);
   if(t>=1){paperState=animation.to;animation=null;blend=1;fxPhase="idle";fxEnvelope=0;}
   upload();return true;
  }
  for(let i=0;i<ring.length;i+=3){
   positions[p.offset+i]=p.x+base[id][i]+(outline[id][i]-base[id][i])*f;
   // A tiny physical lift settles back to the same support; no collider or
   // floor height changes. In reduced motion only endpoint is applied.
   positions[p.offset+i+1]=p.y+base[id][i+1]+(outline[id][i+1]-base[id][i+1])*f+(reducedMotion||animation.property==="pigment"?0:Math.sin(Math.PI*f)*.055);
   positions[p.offset+i+2]=p.z+base[id][i+2]+(outline[id][i+2]-base[id][i+2])*f;
  }
  const pigmentBlend=animation.property==="pigment"?((animation.fromPigment==="verde"?1:0)*(1-f)+(animation.toPigment==="verde"?1:0)*f):undefined;
  paint(id,reducedMotion?0:Math.sin(Math.PI*f)*.6+fxEnvelope*.13,pigmentBlend);writeField(id,t,fxEnvelope);
  if(t>=1){const end=animation.to;if(animation.property==="pigment")pigments[id]=animation.toPigment;animation=null;setShape(id,end);blend=1;fxPhase="idle";fxEnvelope=0;}
  upload();return true;
 }
 function dispose(){if(disposed)return;disposed=true;animation=null;mesh.dispose(false,false);mat.dispose();}
 const status=()=>({active:!!animation,blend,uploads,positionRevision,triangles:indices.length/3,field:{phase:fxPhase,envelope:fxEnvelope,tiles:ringSegments,shards,extraTriangles:2*(ringSegments+shards)*2,target:animation?.id??null,oneBatch:true},material:"madeira e pedra",visualOnly:false,shapes:{...shapes},pigments:{...pigments},tokenState,tokenBlend,tokenGeometry:token?(()=>{const v=positions.subarray(tokenOffset*3,(tokenOffset+tokenPer)*3);let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i++) {const k=i%3;lo[k]=Math.min(lo[k],v[i]);hi[k]=Math.max(hi[k],v[i]);}return {offset:tokenOffset,vertices:tokenPer,triangles:tokenIndices.length,material:"madeira",width:hi[0]-lo[0],height:hi[1]-lo[1],depth:hi[2]-lo[2],bottom:lo[1]};})():null,paperState,paperFold,paperGeometry:paper?{triangles:2*2*(paperRows-1)*(paperCols-1)*2,offset:paperOffset,vertices:paperPieceVerts,columns:paperCols,rows:paperRows,position:[paper.sample.x,paper.sample.y,paper.sample.z],modelPosition:[paper.model.x,paper.model.y,paper.model.z],material:"papel",width:.56*Math.cos(paperFold*Math.PI*.36),rise:.28*Math.sin(paperFold*Math.PI*.36),surfaceWidth:.56,depth:.50}:null,target:animation?.id??null,
  // Hash-like radial measurements are read-only geometric evidence.
  extents:Object.fromEntries(Object.entries(pieces).map(([id,p])=>{const values=positions.subarray(p.offset,p.offset+ring.length);let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;for(let i=0;i<values.length;i+=3){minX=Math.min(minX,values[i]);maxX=Math.max(maxX,values[i]);minZ=Math.min(minZ,values[i+2]);maxZ=Math.max(maxZ,values[i+2]);}return [id,{width:maxX-minX,depth:maxZ-minZ,position:[p.x,p.y,p.z],material:p.kind}];})),
  oneBatch:true,lights:0});
 return {mesh,refresh,apply,update,status,busy:()=>!!animation,dispose};
}
