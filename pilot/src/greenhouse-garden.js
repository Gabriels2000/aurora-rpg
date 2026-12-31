import {WILDLIFE_GATES} from "./wildlife-annex-gates.js";
import {makeGardenPatina,mapGardenPatinaUV} from "./garden-floor-patina.js";
import {createWaterMotion,mapWaterUV,waterNearby} from "./animated-water-surface.js";
import {createViveiroSpecimens} from "./magical-specimen-art.js";
import {paintSurface} from "./surface-patina.js";
import {GARDEN_CLOISTER_GATE,exteriorGateParts} from "./exterior-link-routes.js";
import {herbologyTeachingArt} from "./herbology-teaching-art.js";
import {greenhouseFixtureType,greenhouseFixtureArt,foldedLeafGeometry,laterHerbologyFixtureArt} from "./lote8-greenhouse-model-art.js";
import {GARDEN_RESERVE_BOUNDS,RESERVE_WALKABLE,RESERVE_OBSTACLES,RESERVE_WATER_AREAS,RESERVE_ACTORS,MONUMENTAL_BRIDGE,reserveLocation} from "./garden-reserve-plan.js";
import {createOutdoorLifeDetails} from "./outdoor-life-details.js";
import {createBotanicalReserveController} from "./garden-reserve-render.js";
import {disciplineParts,renderDisciplineParts} from "./discipline-furnishings.js";
import {gardenExpansion,gardenAnnexes,gardenExpansionActors,expandedGardenLocation,renderGardenExpansion} from "./garden-expansion.js";
// First accessible outdoor academic sector; all meshes are generated locally.
// All walkable bridges and doors share the exact collision coordinates.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
export const greenhouses=Object.freeze([-15,0,15].map((x,i)=>Object.freeze({id:"greenhouse-"+(i+1),label:["Estufa 1 · Botânica","Estufa 2 · Ervas","Estufa 3 · Coleções"][i],x,z:-1})));
export const bridges=Object.freeze([-7.5,7.5].map((x,i)=>Object.freeze({id:"greenhouse-bridge-"+(i+1),label:"Ponte das estufas",x,z:4.5,width:6.8,depth:3.2})));
const greenhouseWalls=greenhouses.flatMap(({x})=>[
  rect(x-4.3,x-4.05,-5.8,2.7),rect(x+4.05,x+4.3,-5.8,2.7),rect(x-4.3,x+4.3,-5.8,-5.55),
  rect(x-4.3,x-1.45,2.4,2.7),rect(x+1.45,x+4.3,2.4,2.7)
]);
export const gardenGate=Object.freeze({id:"garden-gate",label:"Portão dos Jardins — toque para entrar",x:9.5,z:10.85,radius:2.6});
export const gardenReturn=Object.freeze({id:"garden-return",label:"Voltar ao pátio",x:0,z:6.2,radius:1.75});
export const gardenSpawn=Object.freeze({x:0,z:5.25});
export const gardenCourtSpawn=Object.freeze({x:9.5,z:10.1});
export const gardenGateCollider=Object.freeze({id:"garden-gate",minX:8.2,maxX:10.8,minZ:12.0,maxZ:12.35});
// Footprints are shared by runtime collision and both maps. The west
// return runs south INSIDE the old gate's left edge, preserving the
// established x=7.55 approach/alameda route. The east wall joins the
// non-walkable landscaping toward the existing east muralha.
const gateFootprint=(id,minX,maxX,minZ,maxZ)=>Object.freeze({id,minX,maxX,minZ,maxZ});
export const gardenGatewayColliders=Object.freeze([
 gardenGateCollider,
 gateFootprint("garden-gate-west-jamb",8.2,8.78,11.91,12.39),
 gateFootprint("garden-gate-east-jamb",10.22,10.8,11.91,12.39),
 gateFootprint("garden-gate-west-wall",8.2,8.78,12.36,13.94),
 gateFootprint("garden-gate-east-wall",10.76,13.45,11.94,12.39),
 gateFootprint("garden-gate-east-edging",13.45,17.48,12.00,12.36)
]);
export function recoverGardenGatewayPosition(x,z,blocked){
 if(!Number.isFinite(x)||!Number.isFinite(z)||typeof blocked!=="function"||!blocked(x,z))return null;
 const nearNew=gardenGatewayColliders.slice(1).some(r=>x>=r.minX-.34&&x<=r.maxX+.34&&z>=r.minZ-.34&&z<=r.maxZ+.34);
 if(!nearNew)return null;
 // Existing save records are unchanged; only an old coordinate now inside
 // a newly solid footprint is nudged to its nearest valid local position.
 for(let radius=.15;radius<=2.4;radius+=.15)for(let i=0;i<24;i++){const a=i*Math.PI/12,nx=x+radius*Math.cos(a),nz=z+radius*Math.sin(a);if(!blocked(nx,nz))return {x:nx,z:nz};}
 return null;
}
export const GARDEN_GATE_OPEN_MS=560;

export const gardenActors=Object.freeze([gardenReturn,GARDEN_CLOISTER_GATE,...greenhouses.map((g,i)=>Object.freeze({...g,z:-2.1,radius:2.1,
  message:["Estufa de Botânica • Bancadas de observação e mudas de estudo. As atividades práticas serão orientadas pela professora Lysandra Florent.","Estufa de Ervas • Fileiras de vasos e plantas aromáticas. Aproxime-se para observar; os materiais ainda não podem ser coletados.","Estufa de Coleções • Plantas de diferentes habitats são preservadas aqui. O ingresso na estufa não libera os segredos dos anos futuros."][i]})),...gardenExpansionActors,...RESERVE_ACTORS,...WILDLIFE_GATES]);
export function gardenAuthorized(story,wallet){
  return story?.questStep===6 && story.registration===5 && story.spellUnlocked===true &&
    ["Aurora","Brumafria","Raizalta"].includes(story.selectedHouse) &&
    Array.isArray(story.litLanterns) && story.litLanterns.length===3 && ["lantern1","lantern2","lantern3"].every(id=>story.litLanterns.includes(id)) && wallet?.cutsceneCompleted===true;
}
export function gardenLocation(x,z){
  const reserve=reserveLocation(x,z);if(reserve)return reserve;
  const extension=expandedGardenLocation(x,z);if(extension)return extension;
  if(z>=2.8){const b=bridges.find(b=>Math.abs(b.x-x)<b.width/2);return b||{id:"garden-path",label:"Caminhos dos Jardins"};}
  return greenhouses.find(g=>Math.abs(g.x-x)<4.05&&z>-5.55&&z<2.4)||{id:"garden-path",label:"Caminhos dos Jardins"};
}
export const greenhousePlanters=Object.freeze(greenhouses.flatMap(({x})=>[-1,1].flatMap(side=>[-3.8,-.7].map(z=>Object.freeze({x:x+side*2.65,z,side})))));
const planters=greenhousePlanters;
export const gardenPlan=Object.freeze({
  bounds:GARDEN_RESERVE_BOUNDS,
  walkable:[...greenhouses.map(({x})=>rect(x-5.3,x+5.3,-7.2,7.2)),...bridges.map(b=>rect(b.x-b.width/2,b.x+b.width/2,b.z-b.depth/2,b.z+b.depth/2)),...gardenExpansion.walkable,...RESERVE_WALKABLE],
  obstacles:[...greenhouseWalls,...planters.map(p=>rect(p.x-.62,p.x+.62,p.z-.87,p.z+.87)),...gardenExpansion.obstacles,...RESERVE_OBSTACLES],
  waterAreas:RESERVE_WATER_AREAS,
  anchors:Object.fromEntries([...greenhouses,...bridges,...gardenExpansionActors,...gardenExpansion.bridges,...RESERVE_ACTORS,...WILDLIFE_GATES,MONUMENTAL_BRIDGE,gardenReturn,GARDEN_CLOISTER_GATE].map(a=>[a.id,a]))
});
export function gardenBlocked(x,z){
  const contains=(r,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
  return !gardenPlan.walkable.some(r=>contains(r,-.34))||gardenPlan.obstacles.some(r=>contains(r,.34));
}
export function makeGardenGateway(scene){
 const root=new TransformNode("Portão dos Jardins • acesso acadêmico",scene);
 // Vertex colors permit all original masonry, iron and bronze to share
 // ONE static batch, and each truly hinged leaf one dynamic batch.
 const mat=new StandardMaterial("Jardins • cantaria e ferro antigo",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.07,.07,.06);
 const C={stone:"#858A7D",stoneDark:"#616B62",course:"#92928A",trim:"#A5A08D",moss:"#657655",iron:"#303D3E",bronze:"#746950",shadow:"#42534B"};
 const stoneTones=[C.stone,"#777F73","#929184","#7E857A","#99988B",C.stoneDark];
 const masonry=[];
 function tint(m,color){const c=Color3.FromHexString(color),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);m.material=mat;return m;}
 function part(target,color,x,y,z,w,h,d,rz=0){const m=MeshBuilder.CreateBox("garden-gateway-piece",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=rz;target.push(tint(m,color));return m;}
 // Eight-vertex masonry pieces with true flat normals and UVs; the
 // stone faces and beveled caps retain the same exact footprint.
 function solid(target,color,vertices,flip=false){
   const m=new Mesh("garden-dressed-stone",scene),pos=vertices.flat(),idx=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7],normals=[],uv=[];
   if(flip)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
   VertexData.ComputeNormals(pos,idx,normals);for(const [x,y,z] of vertices)uv.push(x*.25+z*.25,y*.25);
   const vd=new VertexData();vd.positions=pos;vd.indices=idx;vd.normals=normals;vd.uvs=uv;vd.applyToMesh(m);m.convertToFlatShadedMesh();target.push(tint(m,color));return m;
 }
 function beveledCap(target,color,x,y,z,w,h,d){
   const bottom=y-h/2,top=y+h/2,shrink=Math.min(.10,w*.19,d*.19),a=w/2,b=d/2,c=a-shrink,e=b-shrink;
   // Order faces clockwise as viewed from outside in Babylon LH convention.
   return solid(target,color,[[x-a,bottom,z-b],[x+a,bottom,z-b],[x+a,bottom,z+b],[x-a,bottom,z+b],[x-c,top,z-e],[x+c,top,z-e],[x+c,top,z+e],[x-c,top,z+e]]);
 }
 function archStone(color,x,z,a,b){
   const r0=.86,r1=1.17,cy=2.44,depth=.40,pt=(r,t,zz)=>[x+Math.cos(t)*r,cy+Math.sin(t)*r,zz];
   return solid(masonry,color,[pt(r0,a,z-depth/2),pt(r1,a,z-depth/2),pt(r1,b,z-depth/2),pt(r0,b,z-depth/2),pt(r0,a,z+depth/2),pt(r1,a,z+depth/2),pt(r1,b,z+depth/2),pt(r0,b,z+depth/2)],true);
 }
 function batch(parts,name,parent,freeze=false){const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.parent=parent;m.material=mat;m.useVertexColors=true;m.isPickable=false;m.checkCollisions=false;if(freeze)m.freezeWorldMatrix();return m;}
 const {x}=gardenGate,z=12.15;
 // Stone jambs, individually articulated courses, rounded voussoirs and
 // keystone. All footing widths lie inside validated physical footprints.
 for(const side of [-1,1]){
   const px=x+side*1.01;part(masonry,C.stoneDark,px,.11,z,.58,.22,.48);
   for(let i=0;i<6;i++)part(masonry,stoneTones[(i+(side>0?2:0))%stoneTones.length],px,.23+i*.36+.175,z,i%2?.49:.53,.35,i%2?.37:.39);
   part(masonry,C.stoneDark,px,2.33,z,.54,.09,.42);
   beveledCap(masonry,C.trim,px,2.43,z,.57,.17,.46);
 }
 for(let i=0;i<11;i++){const a=Math.PI*i/11+.008,b=Math.PI*(i+1)/11-.008;archStone(i===5?C.trim:stoneTones[(i*3+1)%stoneTones.length],x,z,a,b);}
 beveledCap(masonry,C.trim,x,3.60,z,.36,.23,.44);
 // Original small leaf relief on both faces, a restrained academic motif.
 for(const face of [-1,1]){const zz=z+face*.224;part(masonry,C.bronze,x,3.57,zz,.035,.12,.018);part(masonry,C.bronze,x-.052,3.61,zz,.032,.09,.018,-.65);part(masonry,C.bronze,x+.052,3.61,zz,.032,.09,.018,.65);}
 // Low west return reaches toward the garden edging while preserving the
 // old east-side approach. East wall continues visibly to the muralha.
 function lowWall(r,height,alongZ=false){
   const w=r.maxX-r.minX,d=r.maxZ-r.minZ,cx=(r.minX+r.maxX)/2,cz=(r.minZ+r.maxZ)/2,length=alongZ?d:w;
   const rows=height<.6?2:3,n=Math.max(1,Math.ceil(length/.63)),unit=length/n,course=(height-.24)/rows;
   for(let row=0;row<rows;row++){
     // Half stones at alternating ends give believable staggered joints.
     const cuts=[-length/2];for(let i=0;i<=n;i++){const t=-length/2+(i+(row%2?.5:0))*unit;if(t>-length/2+.02&&t<length/2-.02)cuts.push(t);}cuts.push(length/2);
     for(let i=1;i<cuts.length;i++){const len=cuts[i]-cuts[i-1]-.014,offset=(cuts[i]+cuts[i-1])/2,col=stoneTones[(i*3+row*2+(alongZ?1:0))%stoneTones.length];
       part(masonry,col,cx+(alongZ?0:offset),.13+(row+.5)*course,cz+(alongZ?offset:0),alongZ?w-.06:len,course-.012,alongZ?len:d-.05);}
   }
   part(masonry,C.stoneDark,cx,.07,cz,w-.02,.14,d-.02);
   part(masonry,C.stoneDark,cx,height-.13,cz,w-.045,.045,d-.045);
   beveledCap(masonry,C.trim,cx,height-.054,cz,w,.115,d);
   for(let i=0;i<Math.ceil(length/.9);i++){const t=length/(Math.ceil(length/.9))*(i+.5)-length/2;part(masonry,C.moss,cx+(alongZ?0:t),height+.005,cz+(alongZ?t:0),alongZ?.19:.34,.015,alongZ?.34:.19);}
 }
 lowWall(gardenGatewayColliders[3],1.02,true);lowWall(gardenGatewayColliders[4],1.02);lowWall(gardenGatewayColliders[5],.48);
 for(const [px,pz,w,d] of [[8.49,13.69,.56,.50],[13.21,z,.48,.44]]){
   part(masonry,C.stoneDark,px,.12,pz,w,.24,d);part(masonry,C.course,px,.73,pz,w-.025,.84,d-.025);
   part(masonry,C.stone,px,1.17,pz,w-.045,.16,d-.03);beveledCap(masonry,C.trim,px,1.30,pz,w,.15,d);
 }
 const staticBatch=batch(masonry,"Jardins • portal de cantaria e muralha",root,true);
 const hinges=[-1,1].map(side=>{
   const pivot=new TransformNode("garden-gate-hinge-"+side,scene);pivot.parent=root;pivot.position.set(x+side*.92,0,z);
   const parts=[],dir=-side,width=.92;
   for(const y of [.28,1.35,2.23])part(parts,C.iron,dir*width/2,y,0,width,.10,.10);
   part(parts,C.iron,dir*width/2,.42,0,width,.055,.08);
   part(parts,C.bronze,dir*.055,1.28,0,.10,2.28,.12);part(parts,C.iron,dir*(width-.045),1.28,0,.09,2.30,.10);
   for(let i=0;i<4;i++){const px=dir*(.18+i*.19),h=2.09+i*.075;part(parts,C.iron,px,h/2+.16,0,.055,h,.08);part(parts,C.bronze,px,h+.20,0,.09,.12,.09,Math.PI/4);}
   // Cast-iron geometric tracery on both faces. One central diamond
   // and lower cross-braces read at normal camera scale.
   for(const zz of [-.031,.031]){
     const center=dir*.46;
     for(const [dx,dy,rz] of [[-.10,-.10,-Math.PI/4],[.10,-.10,Math.PI/4],[-.10,.10,Math.PI/4],[.10,.10,-Math.PI/4]])
       part(parts,C.iron,center+dx,1.82+dy,zz,.045,.29,.035,rz);
     part(parts,C.bronze,center,1.82,zz,.105,.105,.035,Math.PI/4);
     part(parts,C.iron,center,.87,zz,.045,.78,.035,Math.PI/4);
     part(parts,C.iron,center,.87,zz,.045,.78,.035,-Math.PI/4);
   }
   // Subdued bronze handle/hinge fittings, not luminous yellow.
   part(parts,C.bronze,dir*(width-.18),1.18,.07,.17,.11,.12);
   for(const y of [.42,1.80])part(parts,C.bronze,dir*.035,y,.045,.14,.20,.14);
   return {side,pivot,mesh:batch(parts,"Jardins • folha de ferro "+side,pivot)};
 });
 let state="closed",start=0,progress=0,opened=null,openFrame=false;
 const setAngle=v=>{progress=v;for(const h of hinges)h.pivot.rotation.y=h.side*(Math.PI*.53)*v;};
 function close(){state="closed";opened=null;openFrame=false;setAngle(0);}
 function open(now,callback){if(state!=="closed")return false;state="opening";start=now;opened=typeof callback==="function"?callback:null;openFrame=false;return true;}
 function update(now){if(state==="opening"){const t=Math.max(0,Math.min(1,(now-start)/GARDEN_GATE_OPEN_MS));setAngle(t*t*(3-2*t));if(t>=1){state="open";openFrame=false;}}
   else if(state==="open"&&!openFrame){openFrame=true;const cb=opened;opened=null;cb?.();}}
 const status=()=>({state,progress,hinges:hinges.map(h=>h.pivot.rotation.y),triangles:[staticBatch,...hinges.map(h=>h.mesh)].reduce((n,m)=>n+m.getTotalIndices()/3,0),drawGroups:3});
 return {root,batch:staticBatch,leaves:hinges.map(h=>h.mesh),open,close,update,status,dispose(){root.dispose(false,false);mat.dispose(false,false);}};
}
export function makeGreenhouseGarden(scene,{exteriorLinkAuthorized=false}={}){
  const root=new TransformNode("Jardins • três estufas e pontes",scene),groups=new Map(),overhead=[],waterSources=[];
  const finish=(name,hex)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.08);groups.set(m,[]);return m;};
  const moss=finish("Musgo","#486a4f"),stone=finish("Cantaria","#84918b"),wood=finish("Cedro","#76533a"),iron=finish("Ferro","#31444a"),water=finish("Canal","#345c67"),glass=finish("Painel translúcido","#91b8af");
  const soil=finish("Terra dos vasos","#403629"),fern=finish("Folhagem fresca","#276658"),bloom=finish("Flores dos jardins","#bd8950"),leafLight=finish("Folhas claras","#74aa86"),petal=finish("Flores rubras","#a96068");
  const gardenPatina=makeGardenPatina(scene);
  for(const finish of [moss,stone,soil,wood,iron])finish.diffuseTexture=gardenPatina;
  glass.alpha=.17;glass.backFaceCulling=false;water.specularColor=new Color3(.18,.24,.25);water.diffuseColor=new Color3(.24,.42,.45);
  glass.emissiveColor=new Color3(.035,.055,.045);
  function place(m,mesh,x,y,z,rx=0,ry=0,rz=0){mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.material=m;groups.get(m).push(mesh);return mesh;}
  function box(m,x,y,z,width,height,depth,angle=0,ry=0){const mesh=place(m,MeshBuilder.CreateBox("elemento",{width,height,depth},scene),x,y,z,0,ry,angle);if(m===water){mapWaterUV(mesh,"canal");waterSources.push({kind:"canal",x,z,w:width,d:depth});}return mesh;}
  // One shared extra batch is reserved for roof beams above the camera's
  // active greenhouse; bridges, walls, door jambs and collision stay untouched.
  function roofBeam(...args){const mesh=box(iron,...args);groups.get(iron).pop();overhead.push(mesh);return mesh;}
  function cylinder(m,x,y,z,top,bottom,height,tessellation=8){const mesh=place(m,MeshBuilder.CreateCylinder("vaso",{diameterTop:top,diameterBottom:bottom,height,tessellation},scene),x,y,z);if(m===water){mapWaterUV(mesh,"fountain");waterSources.push({kind:"fountain",x,z,w:top,d:top});}return mesh;}
  function leaf(m,x,y,z,rx,ry,rz,width=.40,height=.62,depth=.11){
    const mesh=MeshBuilder.CreatePolyhedron("folha",{type:1,size:.5,flat:true},scene);
    // Taper the tip and fold the blade around a raised central vein.
    const pos=mesh.getVerticesData(VertexBuffer.PositionKind),normals=[];
    for(let i=0;i<pos.length;i+=3){
      const t=pos[i+1]+.5;
      pos[i]*=1-.34*t;
      pos[i+2]+=.19-.42*Math.abs(pos[i])-.33*t*t;
    }
    VertexData.ComputeNormals(pos,mesh.getIndices(),normals);
    mesh.setVerticesData(VertexBuffer.PositionKind,pos);
    mesh.setVerticesData(VertexBuffer.NormalKind,normals);
    paintSurface(mesh,"leaf",x*3+z+ry);mesh.scaling.set(width,height,depth);return place(m,mesh,x,y,z,rx,ry,rz);
  }
  for(const {x} of greenhouses){
    box(stone,x,-.28,0,10.6,.55,14.4);box(moss,x,-.04,0,10.55,.08,14.35);
    box(stone,x,.012,-1.5,8.6,.025,8.4);box(stone,x,.012,4.5,10.6,.025,3.2);
    // Flush joints and apron walks add stone detail without changing path height.
    for(let z=-5.5;z<2.35;z+=.72){
      box(iron,x,.029,z,7.9,.007,.025);
      for(const side of [-1,1])box(iron,x+side*(1.15+(Math.round((z+5.5)/.72)%2)*.27),.030,z+.35,.028,.009,.70);
    }
    for(const side of [-1,1]){
      for(let j=0;j<5;j++)box(stone,x+side*(.62+j*1.04),.039,4.5,.06,.012,3.12);
      box(wood,x+side*4.83,.034,-1.5,.10,.035,8.7);
      // Low stone course and moss tesserae sit flush with the walkway.
      for(let j=0;j<9;j++){
        const z=-5.6+j*1.02;
        box(stone,x+side*4.69,.034,z,.23,.012,.86);
        if(j%2===0)box(moss,x+side*4.69,.044,z+.22,.17,.008,.24);
      }
      for(let j=0;j<7;j++){
        const z=-5.6+j*1.3;
        // Tiny vegetation on the platform border, outside the central route.
        leaf(fern,x+side*5.10,.13,z,0,j*.87,side*.7,.22,.25,.08);
      }
    }
    for(const side of [-1,1]){
      box(stone,x+side*4.17,.37,-1.5,.28,.74,8.5);
      box(glass,x+side*4.17,1.95,-1.5,.09,2.45,8.4);
      for(let z=-5.65;z<=2.6;z+=2.03){
        box(iron,x+side*4.17,1.81,z,.14,3.6,.14);
        box(stone,x+side*4.17,.38,z,.32,.74,.28);
        box(iron,x+side*4.17,3.52,z,.20,.20,.24);
      }
      box(iron,x+side*4.17,1.82,-1.5,.15,.10,8.5);
      box(iron,x+side*4.17,3.12,-1.5,.15,.10,8.5);
      const pitch=Math.atan2(1.8,4.2);
      box(glass,x+side*2.1,4.1,-1.5,4.6,.09,8.5,-side*pitch);
      for(const z of [-5.7,-3.64,-1.5,.58,2.65])roofBeam(x+side*2.1,4.1,z,4.62,.10,.10,-side*pitch);
      for(const t of [.25,.65])roofBeam(x+side*4.2*t,5.05-t*1.8,-1.5,.12,.10,8.55);
      box(wood,x+side*2.82,.77,2.55,2.85,.11,.33);
      box(stone,x+side*2.82,.37,2.55,2.86,.74,.28);
      box(glass,x+side*2.82,1.95,2.55,2.86,2.42,.08);
      box(iron,x+side*1.45,1.82,2.55,.14,3.64,.20);
    }
    box(stone,x,.37,-5.67,8.6,.74,.28);box(glass,x,1.95,-5.67,8.45,2.45,.10);roofBeam(x,5.05,-1.5,.16,.16,8.6);
    roofBeam(x,3.65,2.55,8.55,.15,.18);
    for(const z of [-5.66,2.55]){
      for(const side of [-1,1]){
        roofBeam(x+side*2.1,4.14,z,4.63,.13,.12,-side*Math.atan2(1.8,4.2));
        box(iron,x+side*2.1,2.0,z,.10,2.58,.12);
      }
      roofBeam(x,4.30,z,.12,1.5,.13);
      roofBeam(x,4.00,z,4.2,.08,.11);
    }
    box(wood,x+2.82,3.22,2.56,2.15,.32,.18);
    for(const side of [-1,1])box(bloom,x+2.82+side*.78,3.22,2.45,.10,.20,.045);
    // Door crest: botany, herb or collection silhouette, no text atlas needed.
    cylinder(bloom,x+2.82,3.22,2.45,.17,.17,.045,8).rotation.x=Math.PI/2;
  }
  for(const p of planters){
    // Add lesson-specific plaques to existing benches without replacing any current geometry.
    for(const a of laterHerbologyFixtureArt(p)){const m={stone,wood,soil,fern,leafLight,iron,bloom,petal}[a.mat];if(a.kind==="box")box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz??0,a.ry??0);else if(a.kind==="cyl")cylinder(m,a.x,a.y,a.z,a.top,a.bottom,a.h,a.tess);}
    // Refine only the four actual Herbarium fixtures; retain all other
    // greenhouse surfaces and the identical physical footprint/collision.
    const teachingArt=herbologyTeachingArt(p);
    if(teachingArt||greenhouseFixtureType(p).startsWith("herb-")){
      const palette={stone,wood,soil,fern,leafLight,iron,bloom,petal};
      for(const a of teachingArt||greenhouseFixtureArt(p)){
        const m=palette[a.mat];
        if(a.kind==="box")box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz??0,a.ry??0);
        else if(a.kind==="cyl")cylinder(m,a.x,a.y,a.z,a.top,a.bottom,a.h,a.tess);
        else if(a.kind==="leaf"){
          const mesh=new Mesh("folha dobrada de erva",scene),g=foldedLeafGeometry(a.w,a.h,a.d),data=new VertexData(),normals=[];
          // Two-sided geometry with shared existing material and no texture.
          const n=g.positions.length/3,positions=[...g.positions,...g.positions],indices=[...g.indices,...g.indices.flatMap((v,i,arr)=>i%3===0?[v+n,arr[i+2]+n,arr[i+1]+n]:[])];
          data.positions=positions;data.indices=indices;VertexData.ComputeNormals(positions,indices,normals);data.normals=normals;data.uvs=positions.flatMap((v,i)=>i%3===0?[v/a.w+.5,positions[i+1]/a.h+.5]:[]);data.applyToMesh(mesh);
          place(m,mesh,a.x,a.y,a.z,a.rx??0,a.ry??0,a.rz??0);
        }
      }
      continue;
    }
    box(wood,p.x,.35,p.z,1.24,.7,1.74);box(soil,p.x,.725,p.z,1.04,.07,1.54);
    const type=Math.round((p.x-p.side*2.65)/15)+1;
    for(const d of [-.48,0,.48]){
      cylinder(wood,p.x,.92,p.z+d,.44,.32,.34,9);
      cylinder(soil,p.x,1.095,p.z+d,.35,.35,.025,9);
      cylinder(fern,p.x,1.28,p.z+d,.055,.08,.38,6);
      if(type===0){ // fan-shaped botanical specimens
        for(let i=0;i<5;i++){const a=i*Math.PI*2/5;leaf(i%2?leafLight:fern,p.x+Math.sin(a)*.14,1.30+(i%2)*.055,p.z+d+Math.cos(a)*.14,.30,a,.48,.25,.46,.09);}
      }else if(type===1){ // upright herbal sprays
        for(let i=0;i<5;i++){const a=i*Math.PI*2/5;leaf(i%2?leafLight:fern,p.x+Math.sin(a)*.10,1.32+(i%2)*.085,p.z+d+Math.cos(a)*.10,.1,a,.31,.15,.41,.09);}
      }else{ // compact collectible blooms
        for(let i=0;i<5;i++){const a=i*Math.PI*2/5;leaf(i%2?petal:bloom,p.x+Math.sin(a)*.14,1.40,p.z+d+Math.cos(a)*.14,1.0,a,.55,.20,.26,.09);}
        cylinder(bloom,p.x,1.44,p.z+d,.18,.18,.11,8);
      }
    }
    for(const side of [-1,1]){
      box(iron,p.x+side*.56,.35,p.z,.05,.68,1.72);
      // All joinery and labels are within the existing solid raised-bed volume.
      box(wood,p.x+side*.49,.735,p.z,.12,.09,1.69);
      for(const zz of [-.65,.65])box(iron,p.x+side*.48,.56,p.z+zz,.12,.05,.10);
    }
    for(const d of [-.48,0,.48]){
      box(stone,p.x+.39,1.00,p.z+d,.14,.24,.07);
      box(leafLight,p.x+.39,1.10,p.z+d+.044,.10,.055,.012);
    }
    if(p.side===-1&&p.z===-3.8){
      // Existing raised bed footprint; miniature tags and tools remain in
      // place, never harvested or handed out by this visual detail.
      const parts=disciplineParts("botanical-tools",{x:p.x,z:p.z,w:1.24,d:1.74,h:.76});
      renderDisciplineParts(parts,{box,cyl:(m,x,y,z,diameter,height,tess)=>cylinder(m,x,y,z,diameter,diameter,height,tess),
        taper:(m,x,y,z,top,bottom,height,tess)=>cylinder(m,x,y,z,top,bottom,height,tess),palette:{wood,stone,iron}});
    }
  }
  for(const b of bridges){
    box(water,b.x,-.52,0,4.5,.04,14.4);
    for(let i=0;i<14;i++){
      const z=-6.6+i*.94;if(Math.abs(z-b.z)<1.8)continue;
      box(stone,b.x+((i%3)-1)*.77,-.49,z,.68+(i%2)*.3,.009,.025,0,.08*(i%2?1:-1));
    }
    for(let j=0;j<15;j++)box(wood,b.x-b.width/2+(j+.5)*b.width/15,-.075,b.z,b.width/15-.025,.15,b.depth);
    for(const sign of [-1,1]){
      const z=b.z+sign*(b.depth/2-.09);
      box(wood,b.x,.92,z,b.width,.16,.16);
      for(let j=0;j<5;j++){
        const x=b.x-b.width/2+.14+j*(b.width-.28)/4;
        box(iron,x,.48,z,.13,.96,.13);
        box(bloom,x,1.035,z,.19,.08,.19);
        if(j<4)box(iron,x+.82,.47,z,1.55,.07,.095);
      }
      box(wood,b.x,-.18,z,b.width,.26,.22);
    }
  }
  // West-side gate joins the existing greenhouse platform; short grounded
  // framing stays wholly beyond its legacy walkable edge, no added collision.
  box(stone,-20.54,-.28,4.5,.48,.55,5.20);
  for(const [a,b] of [[1.9,2.74],[6.26,7.1]]){box(stone,-20.48,.54,(a+b)/2,.34,1.08,b-a);box(wood,-20.48,1.10,(a+b)/2,.41,.10,b-a+.04);}
  exteriorGateParts(GARDEN_CLOISTER_GATE,(m,x,y,z,w,h,d)=>box(m,x-.12,y,z,w,h,d),{open:exteriorLinkAuthorized,stone,trim:wood,iron,crest:bloom});
  const canonicalSpecimens=[];
  renderGardenExpansion({materials:{moss,stone,wood,iron,water,glass,soil,fern,bloom,leafLight,petal},box,cylinder,leaf,roofBeam,specimen:p=>canonicalSpecimens.push(p)});
  // Preserve Muse's existing per-vertex painted patina, multiplying its
  // existing material tint into vertex colors before grouping opaque pairs.
  // Same composition and lighting; frees two batches for near/far plants.
  function combinePlantPair(a,b){
    for(const material of [a,b])for(const mesh of groups.get(material)){
      const c=material.diffuseColor,old=mesh.getVerticesData(VertexBuffer.ColorKind),values=new Float32Array(mesh.getTotalVertices()*4);
      for(let i=0;i<values.length;i+=4){values[i]=c.r*(old?.[i]??1);values[i+1]=c.g*(old?.[i+1]??1);values[i+2]=c.b*(old?.[i+2]??1);values[i+3]=old?.[i+3]??1;}
      mesh.setVerticesData(VertexBuffer.ColorKind,values);mesh.material=a;
    }
    groups.get(a).push(...groups.get(b));groups.get(b).length=0;a.diffuseColor=Color3.White();
  }
  combinePlantPair(fern,leafLight);combinePlantPair(bloom,petal);
  for(const [m,parts] of groups){
    if(!parts.length)continue;
    if(m===moss||m===stone||m===soil||m===wood||m===iron)for(const part of parts)mapGardenPatinaUV(part,m===wood?"wood":m===iron?"metal":"mineral");
    if(parts.some(p=>p.isVerticesDataPresent(VertexBuffer.ColorKind))){
      for(const p of parts)if(!p.isVerticesDataPresent(VertexBuffer.ColorKind))
        p.setVerticesData(VertexBuffer.ColorKind,new Float32Array(p.getTotalVertices()*4).fill(1));
    }
    const batch=Mesh.MergeMeshes(parts,true,true);batch.name="Jardins • "+m.name;batch.parent=root;batch.isPickable=false;batch.freezeWorldMatrix();
  }
  for(const part of overhead)mapGardenPatinaUV(part,"metal");
  const roof=Mesh.MergeMeshes(overhead,true,true);roof.name="Jardins • cobertura recortável";roof.parent=root;roof.isPickable=false;roof.freezeWorldMatrix();
  const updateRoof=()=>{
    const target=scene.activeCamera?.target;
    const inside=target&&greenhouses.some(g=>Math.abs(target.x-g.x)<4.05&&target.z>-5.55&&target.z<2.4)||target&&gardenAnnexes.some(a=>target.x>a.minX&&target.x<a.maxX&&target.z>a.minZ&&target.z<a.maxZ);
    roof.isVisible=!inside;
  };
  updateRoof();
  const observer=scene.onBeforeRenderObservable.add(updateRoof);
  const magicalSpecimens=createViveiroSpecimens(scene,root,canonicalSpecimens);
  const canalMotion=createWaterMotion(scene,water,"canal");
  const reserveController=createBotanicalReserveController(scene,root,{texture:gardenPatina});
  const detailController=createOutdoorLifeDetails(scene,root,greenhouses);
  let disposed=false;
  return {root,investigationPatina:()=>gardenPatina,updateReserve(position,now){if(!disposed){reserveController.update(position,now);canalMotion.update(now,root.isEnabled()&&waterNearby(position,waterSources));detailController.update(position,reserveController.snapshot().chunks.map(c=>c.id),now);}},reserveStatus:()=>reserveController.snapshot(),detailStatus:()=>detailController.snapshot(),specimenStatus:()=>magicalSpecimens.snapshot(),waterStatus:()=>({canal:{...canalMotion.snapshot(),sources:waterSources.map(s=>({...s}))},lake:reserveController.waterStatus()}),dispose(){if(disposed)return;const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;canalMotion.dispose();magicalSpecimens.dispose();detailController.dispose();reserveController.dispose();scene.onBeforeRenderObservable.remove(observer);root.dispose(false,false);for(const m of groups.keys())m.dispose(false,false);groups.clear();gardenPatina.dispose();return{disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
