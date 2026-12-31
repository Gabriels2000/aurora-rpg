// Velas flutuantes icônicas (modelo Blender vela-flutuante.glb): cera marfim
// facetada escorrida, faixa azul-noite com losangos dourados, anéis de
// astrolábio ao redor da chama âmbar e pingente. Uma vela a cada 2 m sobre
// todo o walkable do setor ativo, altas e sem colisão — nunca atrapalham
// andar, desafios ou interações. Thin instances: 2 draw calls, zero luz nova.
import {BoundingInfo,Color3,Matrix,Mesh,MeshBuilder,Quaternion,StandardMaterial,Vector3,VertexBuffer} from "@babylonjs/core";
export const CANDLE_SPACING=2,CANDLE_HEIGHT=2.95,CANDLE_CAP=1600;
const inside=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
export function candleGrid(walkable,blocked=()=>false,spacing=CANDLE_SPACING){
 const points=[],seen=new Set();
 for(const r of walkable??[]){
  if(![r?.minX,r?.maxX,r?.minZ,r?.maxZ].every(Number.isFinite))continue;
  const x0=Math.ceil((r.minX+.6)/spacing)*spacing,z0=Math.ceil((r.minZ+.6)/spacing)*spacing;
  for(let x=x0;x<=r.maxX-.6;x+=spacing)for(let z=z0;z<=r.maxZ-.6;z+=spacing){
   const px=x+(((Math.round(z/spacing)%2)+2)%2)*spacing/2,pz=z,key=px.toFixed(1)+":"+pz.toFixed(1);
   if(seen.has(key)||!inside(r,px,pz,.35)||blocked(px,pz))continue;
   seen.add(key);points.push({x:px,z:pz,phase:(Math.abs(Math.sin(px*12.9898+pz*78.233))*6.283)%6.283});
   if(points.length>=CANDLE_CAP)return points;
  }
 }
 return points;
}
function tint(mesh,hex){
 const c=Color3.FromHexString(hex),rgba=new Float32Array(mesh.getTotalVertices()*4);
 for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}
 mesh.setVerticesData(VertexBuffer.ColorKind,rgba);return mesh;
}
function candleGeometry(scene){
 const parts=[];
 const part=(mesh,color,x,y,z,rx=0,ry=0,rz=0)=>{mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);parts.push(tint(mesh,color));};
 part(MeshBuilder.CreateCylinder("vela",{diameterTop:.30,diameterBottom:.36,height:.78,tessellation:7},scene),"#efe3c8",0,0,0);
 part(MeshBuilder.CreateCylinder("vela",{diameter:.34,height:.07,tessellation:7},scene),"#e2d0aa",0,.39,0);
 part(MeshBuilder.CreateCylinder("vela",{diameterTop:.09,diameterBottom:.045,height:.36,tessellation:5},scene),"#e8d9b8",.15,.21,.05);
 part(MeshBuilder.CreateCylinder("vela",{diameter:.375,height:.17,tessellation:7},scene),"#16283f",0,-.20,0);
 for(const y of [-.115,-.285])part(MeshBuilder.CreateCylinder("vela",{diameter:.39,height:.03,tessellation:7},scene),"#c9a45c",0,y,0);
 for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;
  part(MeshBuilder.CreatePolyhedron("vela",{type:1,size:.055},scene),"#f0cd7e",Math.cos(a)*.195,-.20,Math.sin(a)*.195);}
 part(MeshBuilder.CreatePolyhedron("vela",{type:1,size:.08},scene),"#1f7a7d",0,-.20,.20);
 part(MeshBuilder.CreatePolyhedron("vela",{type:1,size:.09},scene),"#f0cd7e",0,-.58,0);
 part(MeshBuilder.CreateCylinder("vela",{diameterTop:0,diameterBottom:.16,height:.36,tessellation:7},scene),"#ff8a2a",0,.63,0,0,0,.08);
 part(MeshBuilder.CreateTorus("vela",{diameter:.58,thickness:.02,tessellation:9},scene),"#d9b677",0,.60,0,Math.PI/2.5,.4);
 part(MeshBuilder.CreateTorus("vela",{diameter:.70,thickness:.016,tessellation:9},scene),"#c9a45c",0,.60,0,Math.PI/1.65,-.5);
 const m=Mesh.MergeMeshes(parts,true,true);m.name="Velas flutuantes • icônicas";m.isPickable=false;m.checkCollisions=false;return [m];
}
export function createFloatingCandles(scene){
 let meshes=[],material=null,points=[],room=null,baseY=CANDLE_HEIGHT,lastBob=0,disposed=false,lastPlayer=null;
 const pos=new Vector3(),scale=new Vector3(.62,.62,.62),rot=new Quaternion(),matrix=new Matrix();
 function ensure(){
  if(meshes.length)return;
  material=new StandardMaterial("Velas flutuantes • cores",scene);
  material.diffuseColor=Color3.White();material.specularColor=new Color3(.05,.05,.05);
  material.emissiveColor=new Color3(.55,.48,.38);material.disableLighting=true;
  meshes=candleGeometry(scene);
  for(const m of meshes){m.material=material;m.useVertexColors=true;m.alwaysSelectAsActiveMesh=true;m.setBoundingInfo(new BoundingInfo(new Vector3(-80,-2,-120),new Vector3(80,12,40)));}
 }
 function writeMatrices(now,player){
  if(!points.length)return;
  if(!writeMatrices.buf||writeMatrices.buf.length!==points.length*16)writeMatrices.buf=new Float32Array(points.length*16);const buffer=writeMatrices.buf,t=now*.001;
  let n=0;
  for(const p of points){
   if(player?Math.hypot(p.x-player.x,p.z-player.z)>12:n>=120)continue;
   const i=n++,near=!player||Math.hypot(p.x-player.x,p.z-player.z)<16;
   const bob=near?Math.sin(t*1.15+p.phase)*.09:Math.sin(p.phase)*.09;
   pos.set(p.x,baseY+bob,p.z);
   Quaternion.RotationYawPitchRollToRef(p.phase,near?Math.sin(t*.8+p.phase)*.05:0,near?Math.cos(t*.7+p.phase)*.05:0,rot);
   Matrix.ComposeToRef(scale,rot,pos,matrix);matrix.copyToArray(buffer,i*16);
  }
  for(const m of meshes){m.thinInstanceSetBuffer("matrix",buffer,16,true);m.thinInstanceCount=n;}
 }
 return {
  set(nextRoom,plan,{interior=true,blocked=()=>false,floorY=0}={}){
   if(disposed)return;
   room=nextRoom;baseY=(Number.isFinite(floorY)?floorY:0)+(interior?CANDLE_HEIGHT:CANDLE_HEIGHT+.45);
   points=candleGrid(plan?.walkable,blocked);
   if(!points.length){for(const m of meshes)m.setEnabled(false);return;}
   ensure();for(const m of meshes)m.setEnabled(true);
   writeMatrices(performance.now(),lastPlayer);
  },
  update(player,now=performance.now()){
   lastPlayer=player;if(disposed||!points.length||now-lastBob<1000)return;lastBob=now;writeMatrices(now,player);
  },
  snapshot:()=>({room,count:points.length,spacing:CANDLE_SPACING,height:baseY,meshes:meshes.length,lights:0,collision:false}),
  dispose(){if(disposed)return;disposed=true;for(const m of meshes)m.dispose(false,false);material?.dispose();meshes=[];points=[];}
 };
}
