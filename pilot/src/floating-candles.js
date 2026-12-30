// Velas flutuantes icônicas (modelo Blender vela-flutuante.glb): cera marfim
// facetada escorrida, faixa azul-noite com losangos dourados, anéis de
// astrolábio ao redor da chama âmbar e pingente. Uma vela a cada 2 m sobre
// todo o walkable do setor ativo, altas e sem colisão — nunca atrapalham
// andar, desafios ou interações. Thin instances: 2 draw calls, zero luz nova.
import {Color3,Matrix,Mesh,MeshBuilder,Quaternion,StandardMaterial,Vector3,VertexBuffer} from "@babylonjs/core";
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
 const body=[],glow=[];
 const part=(list,mesh,color,x,y,z,rx=0,ry=0,rz=0)=>{mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);list.push(tint(mesh,color));};
 // Corpo facetado estreito + topo derretido + escorridos
 part(body,MeshBuilder.CreateCylinder("vela",{diameterTop:.30,diameterBottom:.36,height:.78,tessellation:10},scene),"#efe3c8",0,0,0);
 part(body,MeshBuilder.CreateTorus("vela",{diameter:.27,thickness:.07,tessellation:10},scene),"#e2d0aa",0,.39,0,Math.PI/2);
 for(const [a,l] of [[.5,.34],[2.2,.22],[3.9,.42],[5.4,.27]])
  part(body,MeshBuilder.CreateCylinder("vela",{diameterTop:.09,diameterBottom:.045,height:l,tessellation:6},scene),"#e8d9b8",Math.cos(a)*.16,.39-l/2,Math.sin(a)*.16);
 // Faixa azul-noite + anéis latão + losangos dourados + gema teal
 part(body,MeshBuilder.CreateCylinder("vela",{diameter:.375,height:.17,tessellation:10},scene),"#16283f",0,-.20,0);
 for(const y of [-.115,-.285])part(glow,MeshBuilder.CreateTorus("vela",{diameter:.375,thickness:.028,tessellation:14},scene),"#c9a45c",0,y,0,Math.PI/2);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;
  part(glow,MeshBuilder.CreatePolyhedron("vela",{type:1,size:.052},scene),"#f0cd7e",Math.cos(a)*.195,-.20,Math.sin(a)*.195);}
 part(body,MeshBuilder.CreatePolyhedron("vela",{type:1,size:.075},scene),"#1f7a7d",0,-.20,.20);
 // Anel base + pingente losango
 part(glow,MeshBuilder.CreateTorus("vela",{diameter:.34,thickness:.04,tessellation:14},scene),"#b08d4a",0,-.46,0,Math.PI/2);
 part(glow,MeshBuilder.CreatePolyhedron("vela",{type:1,size:.085},scene),"#f0cd7e",0,-.62,0);
 // Chama gota âmbar + núcleo + anéis astrolábio inclinados com losangos
 part(glow,MeshBuilder.CreateCylinder("vela",{diameterTop:0,diameterBottom:.15,height:.34,tessellation:8},scene),"#ff8a2a",0,.62,0,0,0,.08);
 part(glow,MeshBuilder.CreateCylinder("vela",{diameterTop:0,diameterBottom:.075,height:.20,tessellation:8},scene),"#ffd98a",0,.57,0,0,0,.08);
 part(glow,MeshBuilder.CreateTorus("vela",{diameter:.52,thickness:.022,tessellation:18},scene),"#d9b677",0,.60,0,Math.PI/2.6,.4);
 part(glow,MeshBuilder.CreateTorus("vela",{diameter:.66,thickness:.018,tessellation:18},scene),"#c9a45c",0,.60,0,Math.PI/1.7,-.5);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;
  part(glow,MeshBuilder.CreatePolyhedron("vela",{type:1,size:.04},scene),"#ffe1a0",Math.cos(a)*.27,.60+Math.sin(a)*.10,Math.sin(a)*.27);}
 const merge=(parts,name)=>{const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.isPickable=false;m.checkCollisions=false;return m;};
 return [merge(body,"Velas flutuantes • cera"),merge(glow,"Velas flutuantes • chama e latão")];
}
export function createFloatingCandles(scene){
 let meshes=[],material=null,points=[],room=null,baseY=CANDLE_HEIGHT,lastBob=0,disposed=false;
 const pos=new Vector3(),scale=new Vector3(.62,.62,.62),rot=new Quaternion(),matrix=new Matrix();
 function ensure(){
  if(meshes.length)return;
  material=new StandardMaterial("Velas flutuantes • cores",scene);
  material.diffuseColor=Color3.White();material.specularColor=new Color3(.05,.05,.05);
  material.emissiveColor=new Color3(.32,.26,.18);
  meshes=candleGeometry(scene);
  for(const m of meshes){m.material=material;m.useVertexColors=true;m.alwaysSelectAsActiveMesh=true;}
 }
 function writeMatrices(now,player){
  if(!points.length)return;
  const buffer=new Float32Array(points.length*16),t=now*.001;
  points.forEach((p,i)=>{
   const near=!player||Math.hypot(p.x-player.x,p.z-player.z)<16;
   const bob=near?Math.sin(t*1.15+p.phase)*.09:Math.sin(p.phase)*.09;
   pos.set(p.x,baseY+bob,p.z);
   Quaternion.RotationYawPitchRollToRef(p.phase,near?Math.sin(t*.8+p.phase)*.05:0,near?Math.cos(t*.7+p.phase)*.05:0,rot);
   Matrix.ComposeToRef(scale,rot,pos,matrix);matrix.copyToArray(buffer,i*16);
  });
  for(const m of meshes){m.thinInstanceSetBuffer("matrix",buffer,16,false);m.thinInstanceRefreshBoundingInfo();}
 }
 return {
  set(nextRoom,plan,{interior=true,blocked=()=>false,floorY=0}={}){
   if(disposed)return;
   room=nextRoom;baseY=(Number.isFinite(floorY)?floorY:0)+(interior?CANDLE_HEIGHT:CANDLE_HEIGHT+.45);
   points=candleGrid(plan?.walkable,blocked);
   if(!points.length){for(const m of meshes)m.setEnabled(false);return;}
   ensure();for(const m of meshes)m.setEnabled(true);
   writeMatrices(performance.now(),null);
  },
  update(player,now=performance.now()){
   if(disposed||!points.length||now-lastBob<90)return;lastBob=now;writeMatrices(now,player);
  },
  snapshot:()=>({room,count:points.length,spacing:CANDLE_SPACING,height:baseY,meshes:meshes.length,lights:0,collision:false}),
  dispose(){if(disposed)return;disposed=true;for(const m of meshes)m.dispose(false,false);material?.dispose();meshes=[];points=[];}
 };
}
