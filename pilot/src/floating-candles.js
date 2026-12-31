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
// Learning rooms keep a deliberate perimeter of smaller, elevated lights.
 // The grand hall and all existing public-sector placements stay unchanged.
const TEACHING_KINDS=new Set(["classroom","demonstration","practice","runes","lab","study","observatory","minerals"]);
// Preserve all 2m grid points in the two new protected districts, but
// hang the smaller lantern-like fixtures above the botanical sightline.
// No density change and no effect on any previously approved sector.
export function composeProtectedDistrictCandles(points){
 return points.map(p=>({...p,scale:.31,heightOffset:1.65+Math.sin(p.phase)*.12}));
}
export function composeAcademicCandles(points,rooms){
 return points.flatMap(p=>{
  const room=rooms?.find(r=>inside(r,p.x,p.z));
  if(!room||!TEACHING_KINDS.has(room.kind))return [p];
  const inset=Math.min(p.x-room.minX,room.maxX-p.x,p.z-room.minZ,room.maxZ-p.z);
  // Leave central demonstration and walking sightlines open. Group the
  // retained fixtures around walls; the classroom furniture remains intact.
  if(inset>3.2)return [];
  return [{...p,scale:.44,heightOffset:.64+Math.sin(p.phase)*.16}];
 });
}
// The central gallery and twin-flight atrium deserve clear vertical
// sightlines. Retain a small set of high lateral fixtures; ordinary public
// corridors, reception, offices, galleries, ceremony and banquet are untouched.
// Coordinates follow the existing central-hall walkable rectangle ending at
// z=-31.8 (gallery boundary), not the separate side wings.
export const atriumCandleZone=p=>Math.abs(p.x)<=14.6&&p.z<-31.8;
export function composeAtriumCandles(points){
 return points.flatMap(p=>{
  if(!atriumCandleZone(p))return [p];
  // Sparse lateral rhythm. No candles above the stair flights or landing
  // (front begins at -49.15); central carpet and vault remain unobstructed.
  if(![-34,-38,-42,-46].includes(p.z)||Math.abs(p.x)!==11)return [];
  return [{...p,scale:.48,heightOffset:1.05}];
 });
}
// Archive-specific composition: keep all non-library points, but collect
// one fixture per side and 7–9m bay. The true stairs and central sightline
// remain clear, with heights relative to each physical floor.
export function composeLibraryCandles(points,plan){
 const central=plan?.rooms?.find(r=>r.id==="biblioteca_central"),f=plan?.forbidden;
 if(!central&&!f)return points;
 const untouched=[],selected=new Map();
 function choose(key,p,score,scale,heightOffset){const old=selected.get(key);if(!old||score<old.score)selected.set(key,{score,p:{...p,scale,heightOffset}});}
 for(const p of points){
  if(f&&inside(f.gallery,p.x,p.z)){if(p.x>=f.gallery.maxX-5)choose("upper:"+Math.floor((p.z-f.gallery.minZ)/8),p,f.gallery.maxX-p.x,.41,f.upperHeight+3.55-CANDLE_HEIGHT);continue;}
  if(f&&inside(f.stair,p.x,p.z))continue;
  if(f&&inside(f.shaft,p.x,p.z))continue;
  if(f&&inside(f.chamber,p.x,p.z)){if(Math.abs(p.x)>9)choose("lower:"+Math.sign(p.x)+":"+Math.floor((p.z-f.chamber.minZ)/8),p,f.width-Math.abs(p.x),.43,f.height+4.85-CANDLE_HEIGHT);continue;}
  if(central&&inside(central,p.x,p.z)){
   const center=(central.minX+central.maxX)/2,half=(central.maxX-central.minX)/2;
   if(Math.abs(p.x-center)>half*.55)choose("central:"+Math.sign(p.x-center)+":"+Math.floor((p.z-central.minZ)/7),p,half-Math.abs(p.x-center),.44,.74);
   continue;
  }
  untouched.push(p);
 }
 return [...untouched,...Array.from(selected.values(),v=>v.p)];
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
// Distant representation preserves the silhouette and colors of the same
// model. Close geometry is exactly candleGeometry() above, never modified.
export const CANDLE_DETAIL_RADIUS=7,CANDLE_MID_RADIUS=16;
function distantGeometry(scene,mid){
 const parts=[];
 function add(mesh,hex,y){mesh.position.y=y;parts.push(tint(mesh,hex));}
 const cylinder=(d,h,n=6,top=d)=>MeshBuilder.CreateCylinder("vela-lod",{diameterTop:top,diameterBottom:d,height:h,tessellation:n},scene);
 add(cylinder(.36,.78,mid?10:6,.30),"#efe3c8",0);
 add(cylinder(.375,.17,mid?10:6),"#16283f",-.20);
 add(cylinder(.39,.025,mid?10:6),"#c9a45c",-.115);
 add(cylinder(.39,.025,mid?10:6),"#c9a45c",-.285);
 add(cylinder(.15,.34,mid?8:5,0),"#ffb454",.62);
 add(MeshBuilder.CreatePolyhedron("vela-lod",{type:1,size:.085},scene),"#f0cd7e",-.62);
 if(mid){
  add(cylinder(.075,.2,6,0),"#ffe1a0",.57);
  for(const [diameter,tilt] of [[.52,.35],[.66,-.35]]){
   const r=MeshBuilder.CreateTorus("vela-lod",{diameter,thickness:.025,tessellation:8},scene);r.rotation.x=Math.PI/2+tilt;add(r,"#d9b677",.60);
  }
 }
 const m=Mesh.MergeMeshes(parts,true,true);m.name=mid?"Velas flutuantes • distância média":"Velas flutuantes • silhueta distante";m.isPickable=false;m.checkCollisions=false;return m;
}
export function createFloatingCandles(scene){
 let levels=[],material=null,points=[],room=null,baseY=CANDLE_HEIGHT,lastBob=0,disposed=false,lastPlayer=null;
 const pos=new Vector3(),scale=new Vector3(.62,.62,.62),rot=new Quaternion(),matrix=new Matrix();
 function ensure(){
  if(levels.length)return;
  material=new StandardMaterial("Velas flutuantes • cores",scene);
  material.diffuseColor=Color3.White();material.specularColor=new Color3(.05,.05,.05);
  material.emissiveColor=new Color3(.32,.26,.18);
  levels=[candleGeometry(scene),[distantGeometry(scene,true)],[distantGeometry(scene,false)]].map(meshes=>({meshes,buffer:null,indices:[],count:0}));
  for(const level of levels)for(const m of level.meshes){m.material=material;m.useVertexColors=true;m.alwaysSelectAsActiveMesh=true;}
 }
 function assign(player){
  const next=[[],[],[]];
  for(let i=0;i<points.length;i++){
   const p=points[i],d=player?Math.hypot(p.x-player.x,p.z-player.z):Infinity;
   next[d<CANDLE_DETAIL_RADIUS?0:d<CANDLE_MID_RADIUS?1:2].push(i);
  }
  for(let i=0;i<levels.length;i++){
   const l=levels[i],ids=next[i];
   const changed=ids.length!==l.indices.length||ids.some((id,j)=>id!==l.indices[j]);
   if(changed){l.indices=ids;l.dirty=true;}
  }
 }
 function writeLevel(level,now,animate){
  const n=level.indices.length;
  if(!n){level.count=0;for(const m of level.meshes)m.setEnabled(false);return;}
  // Allocate only at initialization/capacity growth, never every animation tick.
  const allocated=!level.buffer||level.buffer.length<n*16;
  if(allocated)level.buffer=new Float32Array(Math.max(n,Math.ceil(n*1.15))*16);
  const t=now*.001;
  level.indices.forEach((id,i)=>{
   const p=points[id],bob=Math.sin((animate?t*1.15:0)+p.phase)*.09;
   pos.set(p.x,baseY+(p.heightOffset??0)+bob,p.z);
   scale.setAll(p.scale??.62);
   Quaternion.RotationYawPitchRollToRef(p.phase,animate?Math.sin(t*.8+p.phase)*.05:0,animate?Math.cos(t*.7+p.phase)*.05:0,rot);
   Matrix.ComposeToRef(scale,rot,pos,matrix);matrix.copyToArray(level.buffer,i*16);
  });
  for(const m of level.meshes){
   m.setEnabled(true);
   if(allocated)m.thinInstanceSetBuffer("matrix",level.buffer,16,false);
   m.thinInstanceCount=n;
   if(!allocated)m.thinInstanceBufferUpdated("matrix");
   // Bounding volume refreshed only when membership/capacity changes.
   if(level.dirty||allocated)m.thinInstanceRefreshBoundingInfo();
  }
  level.dirty=false;level.count=n;
 }
 return {
  set(nextRoom,plan,{interior=true,blocked=()=>false,floorY=0,player=null}={}){
   if(disposed)return;
   room=nextRoom;baseY=(Number.isFinite(floorY)?floorY:0)+(interior?CANDLE_HEIGHT:CANDLE_HEIGHT+.45);
   points=candleGrid(plan?.walkable,blocked);
   if(nextRoom==="magical-wildlife-reserve"||nextRoom==="dangerous-greenhouse")points=composeProtectedDistrictCandles(points);
   if(interior&&nextRoom==="hall")points=composeAtriumCandles(points);
   if(interior&&nextRoom?.startsWith("academic-"))points=composeLibraryCandles(composeAcademicCandles(points,plan?.rooms),plan);
   lastPlayer=null;
   if(!points.length){for(const l of levels){l.indices=[];l.count=0;for(const m of l.meshes)m.setEnabled(false);}return;}
   ensure();for(const l of levels){l.indices=[];l.dirty=true;}
   assign(player);const now=performance.now();
   levels.forEach((l,i)=>writeLevel(l,now,i<2));lastBob=now;
  },
  update(player,now=performance.now()){
   if(disposed||!points.length||now-lastBob<90)return;lastBob=now;
   if(!lastPlayer||Math.hypot(lastPlayer.x-player.x,lastPlayer.z-player.z)>.45){assign(player);lastPlayer={x:player.x,z:player.z};}
   levels.forEach((l,i)=>{if(l.dirty||i<2)writeLevel(l,now,i<2);});
  },
  snapshot:()=>({room,count:points.length,spacing:CANDLE_SPACING,height:baseY,meshes:levels.flatMap(l=>l.meshes).length,lights:0,collision:false,lodCounts:levels.map(l=>l.count),triangles:levels.reduce((n,l)=>n+l.count*l.meshes.reduce((a,m)=>a+m.getTotalIndices()/3,0),0)}),
  dispose(){if(disposed)return;disposed=true;for(const l of levels)for(const m of l.meshes)m.dispose(false,false);material?.dispose();levels=[];points=[];}
 };
}
