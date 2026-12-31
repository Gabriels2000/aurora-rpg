import {mapExteriorFinish} from "./distant-masonry-atlas.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {CLOISTER_GARDEN_GATE,CLOISTER_WEST_WING_GATE,exteriorGateParts} from "./exterior-link-routes.js";
import {districtGates} from "./outdoor-districts.js";
// Claustro dos Arcos — first-year authorized exterior, modular scene.
import {Color3,Mesh,MeshBuilder,PBRMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
import {normalizeAcademicAccess} from "./academic-access.js";
import {academicArrivalComplete} from "./academic-sectors.js";
import {makeCastleExterior,exteriorClearsSight} from "./castle-exterior.js";
export const CLOISTER_ID="cloister";
export const cloisterGate=Object.freeze({id:"cloister-gate",label:"Portão do Claustro dos Arcos",x:-11.1,z:40.5,radius:1.8});
export const cloisterCourtSpawn=Object.freeze({x:-10.5,z:40.5});
export const cloisterReturn=Object.freeze({id:"cloister-return",label:"Voltar ao Pátio da Academia",x:0,z:13.5,radius:1.8});
export const cloisterSpawn=Object.freeze({x:0,z:12.5});
export function cloisterAuthorized(story,wallet){
 const state={...story,prepared:wallet?.cutsceneCompleted===true,cutsceneCompleted:wallet?.cutsceneCompleted===true};
 return academicArrivalComplete(state)&&normalizeAcademicAccess(story?.academicAccess,state).events.includes("orientation-first-year");
}
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
const bounds=rect(-18,18,-15,15),footprint=(x,z,w,d,id)=>({...rect(x-w/2,x+w/2,z-d/2,z+d/2),id});
const beds=[[-7.5,-5.8],[7.5,-5.8],[-7.5,5.8],[7.5,5.8]].map(([x,z],i)=>({x,z,id:"cloister-bed-"+i,w:6.8,d:4.5}));
const columns=[];
for(const side of [-1,1]){
 for(const z of [-10.6,-6.35,-2.12,2.12,6.35,10.6])columns.push({x:side*13.4,z});
 for(const x of side<0?[-9.2,-4.6,0,4.6,9.2]:[-9.2,-4.6,-1.8,1.8,4.6,9.2])columns.push({x,z:side*10.6});
}
const benches=[{x:-15.7,z:-4.4,axis:"z"},{x:-15.7,z:5.2,axis:"z"},{x:15.7,z:-4.4,axis:"z"},{x:15.7,z:5.2,axis:"z"},{x:-6,z:-13,axis:"x"},{x:6,z:-13,axis:"x"}];
const zones=[
 {id:"cloister-west",label:"Galeria de leitura",bounds:rect(-17.6,-12.1,-14.6,14.6),x:-15,z:0},
 {id:"cloister-east",label:"Galeria de encontros",bounds:rect(12.1,17.6,-14.6,14.6),x:15,z:0},
 {id:"cloister-north",label:"Arcada da memória",bounds:rect(-12.1,12.1,-14.6,-10.1),x:0,z:-12},
 {id:"cloister-south",label:"Arcada do retorno",bounds:rect(-12.1,12.1,10.1,14.6),x:0,z:12},
 {id:"cloister-garden",label:"Jardim da fonte",bounds:rect(-12.1,12.1,-10.1,10.1),x:0,z:0}
];
export const cloisterActors=Object.freeze([cloisterReturn,...districtGates,CLOISTER_GARDEN_GATE,CLOISTER_WEST_WING_GATE,
 {id:"cloister-reading",label:"Mesa de leitura",x:-14.6,z:-4.4,radius:2.0,message:"As anotações abertas recordam a Orientação: observe a inscrição, confirme a autorização, siga os marcos. A leitura não concede domínio de magia."},
 {id:"cloister-convivio",label:"Banco de convivência",x:14.6,z:5.2,radius:2.0,message:"Estudantes usam o banco sob os arcos para rever o dia. O Claustro é um lugar de descanso e circulação, não uma sala de aula."},
 {id:"cloister-monument",label:"Fonte dos Quatro Arcos",x:0,z:-2.8,radius:2.0,message:"Quatro pequenas lâminas de água apontam para as galerias. A inscrição diz: ‘Observe antes de escolher o caminho.’"},
 {id:"cloister-marker",label:"Marco de direção",x:0,z:-12.1,radius:2.0,message:"Claustro dos Arcos • pelo sul, Pátio da Academia; pelo portão leste, Jardins; pela porta norte, Ala Oeste. Os outros pátios exigem suas autorizações próprias."}
]);
const fountain={x:0,z:0,w:4.1,d:4.1};
const marker={x:0,z:-13.65,w:.8,d:.38};
export const cloisterPlan=Object.freeze({bounds,walkable:[bounds],obstacles:[
 ...beds.map(b=>footprint(b.x,b.z,b.w,b.d,b.id)),
 ...columns.map((c,i)=>footprint(c.x,c.z,.67,.67,"cloister-column-"+i)),
 ...benches.map((b,i)=>footprint(b.x,b.z,b.axis==="x"?2.4:.72,b.axis==="x"?.72:2.4,"cloister-bench-"+i)),
 footprint(0,0,fountain.w,fountain.d,"cloister-fountain"),footprint(marker.x,marker.z,marker.w,marker.d,"cloister-marker"),
 footprint(-18,0,.6,30,"cloister-wall-west"),footprint(18,0,.6,30,"cloister-wall-east"),
 footprint(0,-15,36,.6,"cloister-wall-north"),footprint(-10,15,16,.6,"cloister-wall-south-west"),footprint(10,15,16,.6,"cloister-wall-south-east")
 ],anchors:Object.fromEntries(cloisterActors.map(a=>[a.id,a])),rooms:zones});
const contains=(r,x,z,margin=0)=>x>=r.minX-margin&&x<=r.maxX+margin&&z>=r.minZ-margin&&z<=r.maxZ+margin;
export function cloisterBlocked(x,z){return !Number.isFinite(x)||!Number.isFinite(z)||!cloisterPlan.walkable.some(r=>contains(r,x,z,-.34))||cloisterPlan.obstacles.some(r=>contains(r,x,z,.34));}
export function cloisterLocation(x,z){return zones.find(z0=>contains(z0.bounds,x,z))||zones.at(-1);}
const [stoneTone,mossTone,woodTone,goldTone]=styleColorsFor(CLOISTER_ID);
const palette={stone:stoneTone,trim:"#87928a",dark:"#344952",slate:"#233747",path:"#989a85",moss:mossTone,soil:"#3c4736",wood:woodTone,leaf:"#456b48",leaf2:"#71864d",flower:"#b3865d",water:"#37666d",gold:goldTone,paper:"#d6c7a3"};
export function makeCloisterCourt(scene,{exteriorLinkAuthorized=false}={}){
 const root=new TransformNode("Claustro dos Arcos | setor",scene),groups=new Map(),roofGroups=new Map();
 function place(mesh,key,x,y,z,rx=0,ry=0,rz=0){
  mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);
  const c=Color3.FromHexString(palette[key]||key).toLinearSpace(),data=new Float32Array(mesh.getTotalVertices()*4);
  for(let i=0;i<data.length;i+=4){data[i]=c.r;data[i+1]=c.g;data[i+2]=c.b;data[i+3]=1;}
  mesh.setVerticesData(VertexBuffer.ColorKind,data);return mapExteriorFinish(mesh,key);
 }
 function add(mesh,map=groups,key="masonry"){if(!map.has(key))map.set(key,[]);map.get(key).push(mesh);return mesh;}
 function box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0,roof=null){return add(place(MeshBuilder.CreateBox("claustro-part",{width:w,height:h,depth:d},scene),key,x,y,z,rx,ry,rz),roof?roofGroups:groups,roof||"masonry");}
 // Floor joints keep their exact original top face and finish; omit unseen
 // subpixel 9mm vertical sides / undersides to fund the paired arch geometry.
 function joint(key,x,y,z,w,h,d){return add(place(MeshBuilder.CreateGround("claustro joint",{width:w,height:d},scene),key,x,y+h/2,z));}
 function cyl(key,x,y,z,top,bottom,h,tessellation=8,rx=0){return add(place(MeshBuilder.CreateCylinder("claustro-round",{diameterTop:top,diameterBottom:bottom,height:h,tessellation},scene),key,x,y,z,rx));}
 function arch(a,b,y=2.45,roofId){
  // Extruded nine sandstone voussoirs; each span is an actual open arch, not a wall decal.
  const dx=b.x-a.x,dz=b.z-a.z,dist=Math.hypot(dx,dz),r=dist/2-.34,angle=Math.atan2(-dz,dx);
  const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
  for(let i=0;i<10;i++){
   const t=(i+.5)*Math.PI/10,px=Math.cos(t)*(r+.23),py=Math.sin(t)*(r+.23),length=(r+.23)*Math.PI/10+.045;
   box(i%3===0?"trim":"stone",mid.x+px*Math.cos(angle),y+py,mid.z-px*Math.sin(angle),length,.40,.48,0,angle,t-Math.PI/2,roofId);
  }
 }
 // Separate substrate top from lawn top; both were exactly y=0 and could depth-fight into dark rectangles.
 box("dark",0,-.35,0,36.4,.64,30.4);box("moss",0,-.02,0,36,.04,30);
 // Under archways and broad crossing promenades. Paving seams are flush.
 for(const s of [-1,1]){
  box("path",s*15.6,.015,0,4.6,.03,29.4);box("path",0,.017,s*12.65,26.8,.034,4.5);
  const side=s<0?"west":"east",gateZ=8.25;
  // Actual side gates are the only authorised sector transitions. The
  // collision boundary remains solid, so no player can walk into empty space.
  for(const [lo,hi] of (s>0?[[-14.85,-9.4],[-6.2,6.65],[9.85,14.85]]:[[-14.85,6.65],[9.85,14.85]])){
   const mid=(lo+hi)/2,depth=hi-lo;
   box("stone",s*17.72,1.75,mid,.58,3.5,depth,0,0,0,side);box("trim",s*17.72,3.55,mid,.72,.15,depth,0,0,0,side);
  }
  for(const dz of [-1.6,1.6]){box("stone",s*17.72,1.65,gateZ+dz,.76,3.30,.64,0,0,0,side);box("trim",s*17.72,3.35,gateZ+dz,.88,.15,.78,0,0,0,side);}
  box("stone",s*17.72,3.53,gateZ,.76,.32,3.81,0,0,0,side);
  box(s<0?"gold":"trim",s*17.38,3.77,gateZ,.14,.24,1.50,0,0,0,side);
  for(let j=-2;j<=2;j++)box("dark",s*17.66,1.65,gateZ+j*.53,.15,2.95,.075,0,0,0,side);
  box("gold",s*17.55,1.68,gateZ,.14,.16,2.82,0,0,0,side);

  if(s<0){for(const [a,b] of [[-17.9,-12.1],[-8.9,17.9]])box("stone",(a+b)/2,1.75,-14.72,b-a,3.5,.56,0,0,0,"north");}
  else{for(const x of [-10,10])box("stone",x,.7,14.72,16,1.4,.56,0,0,0,"south");}
  if(s>0)exteriorGateParts(CLOISTER_GARDEN_GATE,(k,x,y,z,w,h,d)=>box(k,x,y,z,w,h,d,0,0,0,"east"),{open:exteriorLinkAuthorized});
  else exteriorGateParts(CLOISTER_WEST_WING_GATE,(k,x,y,z,w,h,d)=>box(k,x,y,z,w,h,d,0,0,0,"north"),{open:exteriorLinkAuthorized});
  // Matching short vestibules ground both thresholds. They extend only
  // outside the established collision boundary; streaming begins before it.
  if(s>0){box("stone",18.35,-.20,-7.8,1.55,.40,3.80,0,0,0,"east");for(const dz of [-1.76,1.76])box("stone",18.27,.43,-7.8+dz,1.40,.86,.34,0,0,0,"east");}
  else{box("stone",-10.5,-.20,-15.6,3.85,.40,1.90,0,0,0,"north");for(const dx of [-1.77,1.77])box("stone",-10.5+dx,1.38,-15.55,.34,2.76,1.80,0,0,0,"north");box("slate",-10.5,3.20,-15.55,3.90,.20,1.9,0,0,0,"north");}
 }
 // The previous south beam would visually close the gate; use a separate
 // arch entry before the two low parapets (the return is a sector interaction).
 box("path",0,.02,0,4.8,.04,29.4);box("path",0,.022,0,26,.044,4.8);
 // Flush flagstone joints and subtle dark borders give the central promenade
 // medieval masonry rhythm without props or new collision.
 for(let z=-10.3,i=0;z<=10.5;z+=1.15,i++){
  if(Math.abs(z)<2.5)continue;
  joint("stone",0,.044,z,4.66,.009,.035);
  joint("stone",(i%2?-.65:.70),.045,z+.54,.035,.009,1.08);
 }
 for(let x=-11.8,i=0;x<=11.9;x+=1.15,i++){
  if(Math.abs(x)<2.5)continue;
  joint("stone",x,.047,0,.035,.009,4.66);
  joint("stone",x+.54,.048,(i%2?-.65:.70),1.08,.009,.035);
 }
 for(const s of [-1,1]){
  joint("trim",s*2.37,.047,0,.065,.009,20.5);joint("trim",0,.05,s*2.37,25.9,.009,.065);
  for(const z of [-5,5]){
   // Amber-glass wall lights are purely baked colour; no new active lights.
   box("dark",s*17.39,2.37,z,.20,.52,.37,0,0,0,s<0?"west":"east");
   box("gold",s*17.26,2.42,z,.13,.35,.24,0,0,0,s<0?"west":"east");
  }
 }
 for(const s of [-1,1])for(let i=0;i<23;i++){
  const z=-13.6+i*1.2;joint("stone",s*15.6,.035,z,4.48,.009,.035);
  const x=-12+i*1.1;joint("stone",x,.041,s*12.65,.035,.009,4.35);
 }
 for(const c of columns){
  box("dark",c.x,.12,c.z,.67,.24,.67);box("stone",c.x,.36,c.z,.51,.24,.51);
  cyl("stone",c.x,1.55,c.z,.39,.44,2.18);box("trim",c.x,2.66,c.z,.62,.22,.62);
 }
 // Four independently occludable covered galleries. Roof column collisions persist.
 for(const s of [-1,1]){
  const sideId=s<0?"west":"east",row=columns.filter(c=>c.x===s*13.4).sort((a,b)=>a.z-b.z);
  for(let i=1;i<row.length;i++)arch(row[i-1],row[i],2.55,sideId);
  box("slate",s*15.7,4.83,0,4.85,.21,29.5,0,0,s*.07,sideId);
  box("trim",s*13.27,4.73,0,.18,.19,29.5,0,0,0,sideId);
  for(let z=-13.8;z<14;z+=3.2)box("dark",s*15.7,4.97,z,4.85,.085,.075,0,0,s*.07,sideId);
  const endId=s<0?"north":"south";
  const line=[{x:-13.4,z:s*10.6},...columns.filter(c=>c.z===s*10.6&&Math.abs(c.x)<13).sort((a,b)=>a.x-b.x),{x:13.4,z:s*10.6}];
  for(let i=1;i<line.length;i++)arch(line[i-1],line[i],2.55,endId);
  box("slate",0,4.83,s*12.81,26.8,.21,4.48,s*.07,0,0,endId);box("trim",0,4.73,s*10.57,27,.19,.18,0,0,0,endId);
  for(let x=-12.5;x<13;x+=3.1)box("dark",x,4.97,s*12.81,.075,.085,4.48,s*.07,0,0,endId);
 }
 // Four raised planting beds stay entirely within their collision rectangles.
 for(const b of beds){
  box("stone",b.x,.22,b.z,b.w,.44,b.d);box("soil",b.x,.46,b.z,b.w-.26,.05,b.d-.26);
  for(const dx of [-2.1,0,2.1])for(const dz of [-1.12,1.12]){
   const x=b.x+dx,z=b.z+dz;cyl("wood",x,.84,z,.11,.19,.76,6);
   for(let j=0;j<3;j++){const m=MeshBuilder.CreateIcoSphere("claustro-shrub",{radius:.50-j*.06,subdivisions:1},scene);m.scaling.y=.60;add(place(m,j%2?"leaf2":"leaf",x+(j-1)*.34,1.04+j*.10,z+Math.sin(j*2)*.23));}
   for(let j=0;j<3;j++)cyl("flower",x+(j-1)*.27,1.35,z+.20,.13,.11,.14,5);
  }
 }
 // Circular basin inside conservative square obstacle; second rim plus fountain.
 cyl("stone",0,.20,0,3.86,4.10,.40,16);cyl("water",0,.43,0,3.43,3.43,.035,16);cyl("trim",0,.54,0,1.36,1.52,.26,12);
 cyl("stone",0,1.12,0,.38,.63,1.0,10);cyl("trim",0,1.72,0,1.06,.71,.20,12);cyl("water",0,1.84,0,.91,.91,.035,12);cyl("gold",0,2.02,0,.17,.31,.30,8);
 for(const b of benches){
  const alongX=b.axis==="x";const [w,d]=alongX?[2.4,.72]:[.72,2.4];
  box("wood",b.x,.55,b.z,w,.16,d);for(const s of [-1,1])box("stone",b.x+(alongX?s*.86:0),.26,b.z+(alongX?0:s*.86),alongX?.22:.54,.52,alongX?.54:.22);
  box("wood",b.x+(alongX?0:Math.sign(b.x)*.28),.87,b.z+(alongX?-.28:0),alongX?2.4:.12,.46,alongX?.12:2.4);
 }
 // Books are placed on a bench already blocked by the same footprint.
 for(const i of [-1,0,1])box(i===0?"paper":"slate",-15.7,.66,-4.4+i*.38,.36,.055,.30,0,i*.18,0);
 box("wood",marker.x,1.0,marker.z,.13,2,.13);box("gold",marker.x,1.62,marker.z,.8,.46,.27);
 // Outer hillside links visible skyline to the cloister without a false route.
 box("moss",0,-.33,-22.6,38,.44,15.7);
 for(const s of [-1,1])for(let i=0;i<5;i++){
  const x=s*(14.4+(i%2)*2.1),z=-17.8-i*2.1;cyl("wood",x,.9,z,.18,.28,1.8,6);
  cyl("leaf",x,2.1,z,.40,2.6,2.4,7);cyl("leaf2",x,3.25,z,.05,1.9,2.3,7);
 }
 const batches=[],materials=[],roofs=[],exterior=makeCastleExterior(scene,{sector:"garden",parent:root}),atlas=exterior.batches[0].material.albedoTexture;
 function merge(parts,name){
  const m=Mesh.MergeMeshes(parts,true,true);m.name="Claustro | "+name;m.parent=root;m.isPickable=false;m.checkCollisions=false;
  const mat=new PBRMaterial(m.name+" material",scene);mat.albedoColor=Color3.White();mat.metallic=0;mat.roughness=.92;mat.maxSimultaneousLights=3;mat.albedoTexture=atlas;m.material=mat;mat.freeze();m.freezeWorldMatrix();batches.push(m);materials.push(mat);return m;
 }
 const masonry=merge(groups.get("masonry"),"cantaria e jardins");
  for(const [id,parts] of roofGroups){
  const m=merge(parts,"arcada "+id),b=m.getBoundingInfo().boundingBox;
  roofs.push({m,id,bounds:{minX:b.minimumWorld.x,minY:b.minimumWorld.y,minZ:b.minimumWorld.z,maxX:b.maximumWorld.x,maxY:b.maximumWorld.y,maxZ:b.maximumWorld.z}});
 }
 const stats={batches:batches.length+exterior.batches.length,triangles:[...batches,...exterior.batches].reduce((n,m)=>n+m.getTotalIndices()/3,0)};
 let disposed=false;
 function updateView(player,camera){for(const r of roofs)r.m.isVisible=exteriorClearsSight(camera,player,r.bounds);exterior.updateVisibility(camera,player);}
 return {root,plan:cloisterPlan,actors:cloisterActors,stats,roofs,exterior,updateView,dispose(){if(disposed)return {};disposed=true;exterior.dispose();root.dispose(false,false);for(const m of materials)m.dispose(false,false);return {disposedMeshes:batches.length+2,disposedMaterials:materials.length+2};}};
}
// Actual student circulation through the covered galleries, with the same
// validated route model as the main academic floors. No new roster identities.
export const cloisterPopulationRoutes=Object.freeze([
 {id:"cloister-walk-west",waypoints:[[-14.6,-8],[-14.6,-1],[-14.3,-1],[-14.3,-8]],speed:.85,phase:0,area:"academic",role:"student"},
 {id:"cloister-converse-east",waypoints:[[15,0],[15,2],[14.6,2],[14.6,0]],speed:.65,phase:2,area:"academic",role:"student",behavior:"converse",idle:{x:15,z:1,yaw:Math.PI}},
 {id:"cloister-study-west",waypoints:[[-14.6,2],[-14.6,4],[-14.2,4],[-14.2,2]],speed:.6,phase:1,area:"academic",role:"student",behavior:"read",idle:{x:-14.6,z:3,yaw:0}},
 {id:"cloister-north-walk",waypoints:[[-3,-12.5],[3,-12.5],[3,-11.7],[-3,-11.7]],speed:.9,phase:4,area:"academic",role:"student"}
]);
