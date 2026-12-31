import {styleColorsFor} from "./aurora-style-cards.js";
import {drawEntranceRichDetail,finishCentralGallery} from "./entrance-rich-detail.js";
import {potionRingData} from "./potion-art-profile.js";
import {SANCTUARY_PORTAL} from "./sanctuary-plan.js";
import {mountSanctuaryDoor} from "./sanctuary-door.js";
import {finishGalleryPainting} from "./gallery-painting.js";
import {galleryCanopy,receptionCanopy} from "./interior-canopies.js";
import {offices,officeBay,drawOffices,officeRoofs} from "./administrative-wings.js";
import {facultyMealActive,applyFacultyFixedVisibility} from "./lote8-faculty-banquet.js";
import {CONTRADICTION_FRAMES} from "./lote8-year1-mission-portraits.js";
import {WEST_WING_CLOISTER_GATE,exteriorGateParts} from "./exterior-link-routes.js";
import {HOUSE_PORTALS,mountHousePortals,RAIZALTA_VESTIBULE} from "./house-portals.js";
import {mountLote8Atrium} from "./lote8-atrium.js";
import {GRAND_STAIR,staircaseObstacles,staircaseLandings,stairFlightAt} from "./grand-staircase.js";
import {mountResidenceSurfaces} from "./residence-surfaces.js";
import {mountSchoolPopulation,GROUND_POPULATION_ROUTES} from "./school-population.js";
import {LEGACY_GALLERY_EDGE,GALLERY_OUTER_EDGE,GALLERY_WALK_EDGE,GALLERY_EXTENSION_FURNITURE,GALLERY_EXTENSION_ROUTES,galleryExtensionDrawing} from "./gallery-expansion.js";
import {mountAutomaticWingDoors} from "./automatic-doors.js";
import {PORTRAIT_PASSAGE,passageDoorRects,passageCorridor} from "./portrait-passage-state.js";
import {mountPortraitPassage} from "./portrait-passage.js";
import {createAmbientGovernor,createPortraitAtlasMotion,createAmbientObjects,portraitFrame} from "./enchanted-ambient.js";
import {Color3, DynamicTexture, Mesh, MeshBuilder, StandardMaterial, TransformNode, VertexBuffer, VertexData} from "@babylonjs/core";

export const stops = [
  ["veyr","Seraphina Veyr",0,-17],
  ["register","Ler registro da Secretaria",-7,-18.35,1.45],
  ["director","Aldren Valemont",7,-18.35,1.45],
  ["seal","Salão de cerimônias",0,-26],
  ["stairs","Galeria central",0,-29.8],
  ["grand-stairs","Grande escadaria",0,-53.2,2.6],
  ["trophy","Galeria da Taça das Casas",-25.7,-50.5,1.4],
  ["portrait","Retrato da guardiã",-26.6,-37.6,1.8],
  ["monitor","Monitora da Academia",26.1,-52.8,2.0],
  ["student","Estudante da Academia",26.1,-37.4,2.0],
  ["exit","Voltar ao pátio",0,-10.8,3.4]
 ].map(([id,label,x,z,radius])=>({id,label,x,z,radius:radius || 2.15,...(["register","director"].includes(id)?{approach:true}:{})})).concat(staircaseLandings,HOUSE_PORTALS,WEST_WING_CLOISTER_GATE,SANCTUARY_PORTAL);

export const errands = [
  ["veyr","Fale com Seraphina","Encontre a vice-diretora no tapete azul da recepção.",
    "Seraphina Veyr • A tinta do livro de matrícula sumiu. Vá à Secretaria, à esquerda, e veja o que restou na sua linha."],
  ["register","Leia o registro","Procure o livro aberto no balcão da ala oeste.",
    "Secretaria • Na página vazia há um relevo em forma de sol. Uma anotação na margem diz “Aldren guarda a segunda metade”. Procure o diretor na ala leste."],
  ["director","Encontre Aldren","Siga para a Diretoria, na ala leste.",
    "Aldren Valemont • O selo reage à luz. Leve esta metade ao salão, ao norte. Use Lumen junto ao disco e observe o que acontece."],
  ["seal","Ilumine o selo","No salão ao norte, aproxime-se do disco e use Lumen.",
    "As duas metades se unem. Seu nome surge em letras douradas. Mostre o selo a Seraphina na recepção."],
  ["veyr","Volte a Seraphina","Entregue o selo à vice-diretora no tapete azul.",
    "Seraphina Veyr • Agora consigo ler seu nome. Guarde o selo de matrícula. Ele é seu primeiro registro no térreo."],
  [null,"Matrícula confirmada","Selo de matrícula obtido. Explore o térreo ou volte ao pátio pela entrada sul."]
].map(([target,title,detail,line])=>({target,title,detail,line}));

const rectangle=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
// Expand away from existing circulation rather than scaling old coordinates.
// Portal centers, old furnishings and save locations retain their exact units.
export const WING_LAYOUT=Object.freeze({innerX:23.85,outerX:GALLERY_OUTER_EDGE,walkMaxX:GALLERY_WALK_EDGE,north:-60.7,south:-30.1,walkNorth:-60.4,walkSouth:-30.4});
const wingRoom=(id,label,side,z,minZ,maxZ,theme)=>{
  const minX=side<0?-WING_LAYOUT.walkMaxX:WING_LAYOUT.innerX,maxX=side<0?-WING_LAYOUT.innerX:WING_LAYOUT.walkMaxX;
  return Object.freeze({id,label,side,z,minX,maxX,minZ,maxZ,centerX:(minX+maxX)/2,centerZ:(minZ+maxZ)/2,theme});
};
export const wingRooms=Object.freeze([
  wingRoom("trophy","Galeria da Taça das Casas",-1,-50.5,WING_LAYOUT.walkNorth,-47.4,"brass"),
  wingRoom("portraits","Galeria de Retratos e Estátuas",-1,-39.5,-43.0,WING_LAYOUT.walkSouth,"wine"),
  wingRoom("clubs","Galeria de Clubes",1,-50.5,WING_LAYOUT.walkNorth,-47.4,"leaf"),
  wingRoom("common","Salão de Convivência",1,-39.5,-43.0,WING_LAYOUT.walkSouth,"ice")
]);
export const hallDialogue = Object.freeze({
  stairs:"A galeria central liga a recepção às alas Oeste e Leste. A grande escadaria fica ao norte.",
  "grand-stairs":"Grande escadaria da Academia • Térreo e sete andares superiores. As alas superiores exigem autorização acadêmica; volte quando tiver conquistado os selos necessários.",
  trophy:"Galeria da Taça das Casas • As placas de honra aguardam os resultados das próximas competições.",
  portrait:"Retrato da guardiã • ‘Conheça primeiro o lugar onde pisa. Há uma história em cada corredor desta Academia.’",
  monitor:"Monitora da Academia • Bem-vindo! A Galeria de Clubes fica nesta ala. As residências só recebem alunos autorizados.",
  student:"Estudante da Academia • A recepção fica ao sul. Se quiser voltar, atravesse qualquer uma das duas passagens desta ala."
});
export function hallLocation(x,z,discovered=false){
  if(discovered&&passageCorridor(x,z))return {id:PORTRAIT_PASSAGE.id,label:PORTRAIT_PASSAGE.label};
  const room=wingRooms.find(r=>x>r.minX && x<r.maxX && z>r.minZ && z<r.maxZ);
  if(room)return room;
  if(Math.abs(x)>14.6 && z<WING_LAYOUT.south)return {id:x>0?"east":"west",label:x>0?"Ala Leste":"Ala Oeste"};
  if(stairFlightAt(x,z)!==null||z<-50.9 && Math.abs(x)<3.4)return {id:"stairs",label:"Grande escadaria"};
  if(z<-31.8)return {id:"gallery",label:"Galeria central"};
  if(z<-23.8 && Math.abs(x)<4)return {id:"ceremony",label:"Salão de cerimônias"};
  if(Math.abs(x)>13.5&&z>=-26&&z<=-14)return {id:x>0?"director":"registry",label:x>0?"Diretoria · Gabinete":"Secretaria · Atendimento"};
  if(z>-25 && z<-15 && Math.abs(x)>4.3)return {id:x>0?"director":"registry",label:x>0?"Diretoria":"Secretaria acadêmica"};
  return {id:"reception",label:"Recepção principal"};
}
const roomWalls=wingRooms.flatMap(r=>{
  const pieces=[[r.minZ,r.z-1.55],[r.z+1.55,r.maxZ]];
  const endZ=r.z<-45?r.maxZ:r.minZ,plain={x:r.side*(WING_LAYOUT.innerX+WING_LAYOUT.outerX)/2,z:endZ,w:WING_LAYOUT.outerX-WING_LAYOUT.innerX,d:.34};
  const split=r.side<0&&(r.id==="portraits"||r.id==="trophy")?
    [[-WING_LAYOUT.outerX,PORTRAIT_PASSAGE.x-PORTRAIT_PASSAGE.half],[PORTRAIT_PASSAGE.x+PORTRAIT_PASSAGE.half,-WING_LAYOUT.innerX]].map(([a,b])=>({x:(a+b)/2,z:endZ,w:b-a,d:.34})):[plain];
  return [...pieces.map(([a,b])=>({x:r.side*WING_LAYOUT.innerX,z:(a+b)/2,w:.34,d:b-a})),...split];
});
const stairObstacles=staircaseObstacles;
const npcObstacles=[-52.8,-37.4].map(z=>rectangle(26.1-.42,26.1+.42,z-.42,z+.42));
const smallProps=[
  ...[-1.5,0,1.5].map(dx=>rectangle(-26.8+dx-.46,-26.8+dx+.46,-54.84,-54.16)),
  rectangle(-29.32,-28.48,-36.62,-35.78)
];
const officeWalls = [-1,1].flatMap(side => [
 {x:side*4.1,z:-16.85,w:.32,d:3.7},
 {x:side*4.1,z:-23.15,w:.32,d:3.7},
 {x:side*7.1,z:-15,w:6,d:.32},
 {x:side*7.1,z:-25,w:6,d:.32}
]);
const sideWallRuns=[[WING_LAYOUT.north,-52.25],[-48.75,-41.25],[-37.75,WING_LAYOUT.south]];
const sideWallObstacles=[-1,1].flatMap(side=>sideWallRuns.map(([z0,z1])=>
  rectangle(side*14.35-.22,side*14.35+.22,z0,z1)));
const portalJambObstacles=[-1,1].flatMap(side=>[-50.5,-39.5].flatMap(z=>
  [-1,1].map(offset=>rectangle(side*14.35-.25,side*14.35+.25,z+offset*1.75-.21,z+offset*1.75+.21))));
const wingWallCenter=(14.35+WING_LAYOUT.outerX)/2,wingWallWidth=WING_LAYOUT.outerX-14.35;
const wingBoundaryObstacles=[-1,1].flatMap(side=>[
  rectangle(side*WING_LAYOUT.outerX-.22,side*WING_LAYOUT.outerX+.22,WING_LAYOUT.north,WING_LAYOUT.south),
  rectangle(side*wingWallCenter-wingWallWidth/2,side*wingWallCenter+wingWallWidth/2,WING_LAYOUT.north-.22,WING_LAYOUT.north+.22),
  rectangle(side*wingWallCenter-wingWallWidth/2,side*wingWallCenter+wingWallWidth/2,WING_LAYOUT.south-.22,WING_LAYOUT.south+.22),
  rectangle(side*27.6-1.4,side*27.6+1.4,-45.82,-44.68)
]);
const wingPillarObstacles=[-1,1].flatMap(side=>[side*16.2,side*28.15].flatMap(x=>
  [-52,-45.25,-37.0].map(z=>rectangle(x-.21,x+.21,z-.21,z+.21))));
// All extra freestanding props are beyond the old exterior wall: a legacy
// player position can never be invalidated by new furniture.
export const expandedWingFurniture=Object.freeze([
  ...[-31.4,-33.4,-35.4].map(x=>({kind:"trophy-case",x,z:-59.0,w:1.45,d:.85})),
  {kind:"gallery-bench",x:-33.5,z:-32.0,w:3.3,d:.85},
  {kind:"club-table",x:33.4,z:-55.8,w:3.7,d:2.3},
  {kind:"lounge-table",x:33.4,z:-36.7,w:3.6,d:2.5},
  ...GALLERY_EXTENSION_FURNITURE
].map(Object.freeze));
const expandedFurnitureObstacles=expandedWingFurniture.map(p=>rectangle(p.x-p.w/2,p.x+p.w/2,p.z-p.d/2,p.z+p.d/2));
export const plan={
  bounds:rectangle(-GALLERY_OUTER_EDGE-1.15,GALLERY_OUTER_EDGE+1.15,-61.5,-8),
  walkable:[
    rectangle(-13.5,13.5,-56,-12),rectangle(-2.9,2.9,-15,-8),
    rectangle(-29.8,-12.7,-55.2,-34.8),rectangle(12.7,29.8,-55.2,-34.8),
    rectangle(-WING_LAYOUT.walkMaxX,-13.8,WING_LAYOUT.walkNorth,WING_LAYOUT.walkSouth),
    rectangle(13.8,WING_LAYOUT.walkMaxX,WING_LAYOUT.walkNorth,WING_LAYOUT.walkSouth),
    ...offices.flatMap(o=>[o.floor,o.threshold])
  ],
  obstacles:[
    ...offices.flatMap(o=>[...o.walls,...o.furniture].map(f=>f.bounds)),
    ...officeWalls.map(({x,z,w,d})=>rectangle(x-w/2,x+w/2,z-d/2,z+d/2)),
    rectangle(-.55,.55,-17.5,-16.5),rectangle(5.3,8.7,-20.9,-19.3),rectangle(-8.7,-5.3,-20.9,-19.3),
    ...[-1,1].flatMap(s=>[-15,-23].map(z=>rectangle(s*4.25-.48,s*4.25+.48,z-.48,z+.48))),
    ...[-1,1].map(s=>rectangle(s*7-2.6,s*7+2.6,-24,-23.5)),
    ...sideWallObstacles,...portalJambObstacles,...wingBoundaryObstacles,...wingPillarObstacles,
    ...roomWalls.map(({x,z,w,d})=>rectangle(x-w/2,x+w/2,z-d/2,z+d/2)),...passageDoorRects,...stairObstacles,...npcObstacles,...smallProps,...expandedFurnitureObstacles,
    rectangle(-16,-8,-32.2,-31.8),rectangle(8,16,-32.2,-31.8),rectangle(-16,16,-57.35,-56.95)
  ],
  anchors:{
    ...Object.fromEntries(stops.map(p=>[p.id,p])),
    westWingCenter:{id:"westWingCenter",label:"Galeria Oeste",x:-22.175,z:-45.25,radius:2.4},
    eastWingCenter:{id:"eastWingCenter",label:"Galeria Leste",x:22.175,z:-45.25,radius:2.4},
    westNorthPassage:{id:"westNorthPassage",label:"Passagem Oeste Norte",x:-14.8,z:-50.5,radius:1.4},
    westSouthPassage:{id:"westSouthPassage",label:"Passagem Oeste Sul",x:-14.8,z:-39.5,radius:1.4},
    eastNorthPassage:{id:"eastNorthPassage",label:"Passagem Leste Norte",x:14.8,z:-50.5,radius:1.4},
    eastSouthPassage:{id:"eastSouthPassage",label:"Passagem Leste Sul",x:14.8,z:-39.5,radius:1.4}
  }
};
const openPassageObstacles=plan.obstacles.filter(r=>!passageDoorRects.includes(r));
const passageAnchor=Object.freeze({id:PORTRAIT_PASSAGE.id,label:PORTRAIT_PASSAGE.label,x:PORTRAIT_PASSAGE.x,z:(PORTRAIT_PASSAGE.portraitZ+PORTRAIT_PASSAGE.trophyZ)/2,radius:1.1});
const discoveredAnchors=Object.freeze({...plan.anchors,[passageAnchor.id]:passageAnchor});
const discoveredClosedPlan=Object.freeze({...plan,anchors:discoveredAnchors});
const discoveredOpenPlan=Object.freeze({...plan,obstacles:openPassageObstacles,anchors:discoveredAnchors});
export function hallPlanWithPassage(discovered=false,open=false){
  return discovered?(open?discoveredOpenPlan:discoveredClosedPlan):plan;
}
export function blocked(x,z,open=false) {
  const contains = (r,m)=>x>=r.minX-m && x<=r.maxX+m && z>=r.minZ-m && z<=r.maxZ+m;
  return !plan.walkable.some(r=>contains(r,-.34)) || (open?openPassageObstacles:plan.obstacles).some(r=>contains(r,.34));
}

// Construct on first entrance. One static batch for each finish.
export function makeHall(scene,textures={},populationOptions={}) {
  const root=new TransformNode("Academia • Térreo",scene);
  const groups=new Map();
  const sightWalls=[];
  function finish(name,hex,glow=0){
    const m=new StandardMaterial(name,scene);
    m.diffuseColor=Color3.FromHexString(hex);
    m.specularColor=new Color3(.085,.075,.065);
    m.specularPower=30;
    m.emissiveColor=m.diffuseColor.scale(glow);
    groups.set(m,[]);
    return m;
  }
  const [stoneTone,clothTone,woodTone,brassTone]=styleColorsFor("hall");
  const oak=finish("Nogueira",woodTone,.035),walnut=finish("Cedro","#553b33"),shadow=finish("Ardósia escura","#263849"),
    brass=finish("Latão",brassTone,.018),blue=finish("Veludo",clothTone),ivory=finish("Pergaminho","#d6bd91",.06),
    ember=finish("Vidro mel","#dfad68",.35),leaf=finish("Raizalta","#39765e"),wine=finish("Vinho","#733a47"),
    ice=finish("Brumafria","#79a9ba",.07),stone=finish("Cantaria",stoneTone,.022),face=finish("Pele","#d49b78",.06),
    mortar=finish("Argamassa","#394c58"),iron=finish("Ferro","#222c37"),plaster=finish("Pedra clara","#92978d",.016);
  const ochreCloth=finish("Tecido ocre","#665234");
  ochreCloth.specularColor=Color3.Black();
  const commonCloth=finish("Tecido de convivência","#37546a"),wovenTrim=finish("Bordado envelhecido","#a98b5f");
  commonCloth.specularColor=wovenTrim.specularColor=Color3.Black();
  const shared=[oak,brass,walnut];
  oak.diffuseTexture=textures.wood||null;
  walnut.diffuseTexture=oak.diffuseTexture;
  brass.diffuseTexture=textures.brass||null;
  // Honor the interior palette rather than tinting dark exterior slate a
  // second time. Existing exterior CC0 materials and all geometry stay intact.
  const surfaces=mountResidenceSurfaces(scene,"hall");
  surfaces.assign("cantaria","stone-detail",[stone,plaster],.55);
  surfaces.assign("tapestry","woven",[blue,wine,leaf,commonCloth,wovenTrim],1.4);
  for(const m of [stone,plaster,blue,wine,leaf])m.specularColor=new Color3(.035,.032,.028);
  const portraitTexture=new DynamicTexture("Galeria • atlas de pinturas",{width:512,height:512},scene,false);
  const ctx=portraitTexture.getContext();
  // Four original painted panels, not photographic or external assets.
  for(let i=0;i<4;i++){
    const u=(i%2)*256,v=Math.floor(i/2)*256;ctx.save();ctx.translate(u,v);
    const grad=ctx.createLinearGradient(0,0,256,256);grad.addColorStop(0,["#253d43","#514049","#283b50","#263c37"][i]);grad.addColorStop(1,"#121c26");
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);ctx.strokeStyle="#ac8d5766";ctx.lineWidth=2;ctx.strokeRect(13,13,230,230);
    // Celestial border inside each tile, outside the animated eyes.
    ctx.strokeStyle="#e4bc72";ctx.lineWidth=2;
    for(const x of [25,231])for(const y of [25,231]){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
      ctx.strokeRect(-6,-6,12,12);ctx.restore();
    }
    for(let k=0;k<32;k++){
      const x=33+(k*71)%190,y=36+(k*31)%91;
      ctx.fillStyle=k%3?"#f0d38c88":"#ffebbc";
      ctx.fillRect(x,y,1+k%3,1+k%3);
    }
    if(i<2){
      ctx.fillStyle=i===0?"#6a3440":"#254b61";ctx.beginPath();ctx.moveTo(32,244);ctx.quadraticCurveTo(37,155,104,146);ctx.lineTo(152,146);ctx.quadraticCurveTo(219,156,226,244);ctx.fill();
      ctx.fillStyle="#b49b6a";ctx.beginPath();ctx.moveTo(99,150);ctx.lineTo(128,208);ctx.lineTo(157,150);ctx.fill();
      ctx.fillStyle=i===0?"#372724":"#9d9b92";ctx.beginPath();ctx.ellipse(128,100,57,74,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#b98263";ctx.beginPath();ctx.ellipse(128,105,41,52,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#322b2a";ctx.beginPath();ctx.ellipse(111,103,5,3,0,0,Math.PI*2);ctx.ellipse(145,103,5,3,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#754e43";ctx.beginPath();ctx.moveTo(117,131);ctx.quadraticCurveTo(128,136,139,130);ctx.stroke();
      ctx.fillStyle=i===0?"#47322b":"#bbb2a2";ctx.beginPath();ctx.ellipse(128,66,48,25,0,Math.PI,2*Math.PI);ctx.fill();
      ctx.strokeStyle="#eec377";ctx.lineWidth=3;
      for(const side of [-1,1]){
        ctx.beginPath();ctx.moveTo(128+side*71,219);
        ctx.quadraticCurveTo(128+side*64,168,128+side*39,165);ctx.stroke();
        ctx.beginPath();ctx.moveTo(128+side*40,165);ctx.lineTo(128,217);ctx.stroke();
      }
      ctx.fillStyle="#bb985e";ctx.beginPath();ctx.arc(128,208,9,0,Math.PI*2);ctx.fill();
    }else if(i===2){
      ctx.fillStyle="#c4ac78";ctx.beginPath();ctx.arc(186,58,22,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#54616b";for(const [x,y,w,h] of [[38,109,47,114],[88,76,62,147],[155,120,56,103]]){ctx.fillRect(x,y,w,h);ctx.beginPath();ctx.moveTo(x-6,y);ctx.lineTo(x+w/2,y-42);ctx.lineTo(x+w+6,y);ctx.fill();}
      ctx.fillStyle="#d5a65f";for(let x=52;x<201;x+=30)ctx.fillRect(x,166,7,14);
    }else{
      ctx.strokeStyle="#a7b78b";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(128,229);ctx.quadraticCurveTo(95,119,145,31);ctx.stroke();
      for(let n=0;n<6;n++){ctx.fillStyle=n%2?"#668b6b":"#b09c60";ctx.beginPath();ctx.ellipse(128+(n%2?30:-26),64+n*25,25,9,n%2?-.55:.55,0,Math.PI*2);ctx.fill();}
    }
    finishGalleryPainting(ctx,i);
    ctx.restore();
  }
  portraitTexture.update();
  const portraitMotion=createPortraitAtlasMotion(portraitTexture,ctx);
  const ambient=createAmbientGovernor({scene,flush:()=>portraitMotion.flush()}),ambientObjects=createAmbientObjects(scene,root,{prefix:"Térreo encantado",governor:ambient});
  const animatedFaces=new Set();
  const painted=finish("Pinturas originais","#ffffff",.12);painted.diffuseTexture=portraitTexture;painted.specularColor=Color3.Black();
  let serial=0;
  function part(m,x,y,z,mesh){
    mesh.name="hall-"+(++serial); surfaces.map(mesh,m,x,y,z);mesh.material=m; mesh.position.set(x,y,z);
    groups.get(m).push(mesh); return mesh;
  }
  const box=(m,x,y,z,width,height,depth)=>part(m,x,y,z,MeshBuilder.CreateBox("panel",{width,height,depth},scene));
  const cone=(m,x,y,z,diameterTop,diameterBottom,height,tessellation=12)=>part(m,x,y,z,MeshBuilder.CreateCylinder("turn",{diameterTop,diameterBottom,height,tessellation},scene));
  const orb=(m,x,y,z,diameterX,diameterY,diameterZ)=>part(m,x,y,z,MeshBuilder.CreateSphere("bead",{diameterX,diameterY,diameterZ,segments:5},scene));
  function picture(x,y,z,index,width=1.65,height=2.1){
    box(walnut,x,y,z,width+.26,height+.26,.18);
    box(brass,x,y,z+.11,width+.10,height+.10,.07);
    for(const side of [-1,1]){
      box(oak,x+side*(width/2+.095),y,z+.105,.07,height+.24,.12);
      box(brass,x,y+side*(height/2+.102),z+.105,width+.26,.046,.12);
    }
    const plane=part(painted,x,y,z+.155,MeshBuilder.CreatePlane("pintura",{width,height,sideOrientation:Mesh.DOUBLESIDE},scene));
    const uv=plane.getVerticesData(VertexBuffer.UVKind).slice();
    for(let j=0;j<uv.length;j+=2){uv[j]=(uv[j]*.94+.03+index%2)/2;uv[j+1]=(uv[j+1]*.94+.03+1-Math.floor(index/2))/2;}
    plane.setVerticesData(VertexBuffer.UVKind,uv);
    if(index<2&&!animatedFaces.has(index)){
      animatedFaces.add(index);
      ambient.register({id:"gallery-original-face-"+index,kind:"retrato",x,y,z,
        tick:t=>portraitMotion.apply(index,portraitFrame(t,index)),reset:()=>portraitMotion.apply(index,"neutral"),
        status:()=>({frame:portraitMotion.snapshot().frames[index]??"neutral"})});
    }
  }
  function lantern(x,y,z){
    box(iron,x,y-.30,z,.10,.56,.10);
    box(iron,x,y-.12,z,.34,.10,.34);
    box(ember,x,y+.09,z,.25,.39,.25);
    cone(iron,x,y+.37,z,.06,.43,.19,8);
    for(const dx of [-.13,.13])for(const dz of [-.13,.13])box(iron,x+dx,y+.09,z+dz,.038,.45,.038);
  }
  function pointedArch(x,z,y,r,h){
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5;
        const u=side*r*(1-a*a),v=side*r*(1-b*b);
        const y0=y+h*a,y1=y+h*b;
        const len=Math.hypot(v-u,y1-y0);
        box(i%2?plaster:stone,x,(y0+y1)/2,z+(u+v)/2,.62,.32,len+.035).rotation.x=-Math.atan2(y1-y0,v-u);
      }
    }
    box(brass,x,y+h,z,.65,.26,.25);
  }
  function flag(x,z,m){
    box(walnut,x,4.28,z,1.75,.12,.22);
    box(m,x,3.25,z+.025,1.5,1.95,.075);
    box(brass,x,3.42,z+.08,.64,.64,.045).rotation.z=Math.PI/4;
    box(shadow,x,3.42,z+.12,.43,.43,.045).rotation.z=Math.PI/4;
  }
  for(let i=0;i<24;i++){
    const w=i<20?27.2:5.8;
    box(oak,0,-.085,-31.5+i,w,.17,.985);
    for(let x=-w/2+.25;x<w/2;x+=2) box(walnut,x+(i%2)*.65,.008,-31.5+i,.014,.004,.98);
  }
  box(blue,0,.019,-18,4,.036,20);
  for(const z of [-13.5,-17.5,-21.5,-25.5]){box(brass,0,.045,z,.54,.015,.54).rotation.y=Math.PI/4;box(wine,0,.058,z,.34,.014,.34).rotation.y=Math.PI/4;}
  for(const s of [-1,1]){
    for(const d of [1.72,1.9]) box(wovenTrim,s*d,.049,-18,.045,.02,20);
    const sideRuns=s>0?[[-32,RAIZALTA_VESTIBULE.entryGapMinZ],[RAIZALTA_VESTIBULE.entryGapMaxZ,officeBay.min],[officeBay.max,-12]]:[[-32,officeBay.min],[officeBay.max,-12]];
    for(const [a,b] of sideRuns){
      box(shadow,s*10.1,1.1,(a+b)/2,.34,2.2,b-a);
      box(brass,s*9.91,2.1,(a+b)/2,.05,.09,b-a);
    }
    box(walnut,s*7,1.44,-23.75,5.2,2.88,.46);
    box(brass,s*7,2.85,-23.75,5.32,.1,.52);
    for(const z of [-15,-23]){
      for(const [y,d,h,m] of [[.18,1,.36,stone],[.42,.85,.12,brass],[1.95,.6,3,stone],[3.47,.84,.17,brass],[3.67,1,.24,shadow],[4,.44,.55,ember]])
        cone(m,s*4.25,y,z,d,d,h,8);
    }
    const x=s*7;
    box(walnut,x,.52,-20,3.25,1.04,1.42);
    box(oak,x,1.08,-20,3.48,.14,1.54);
    for(const y of [.12,.96])box(brass,x,y,-19.28,3.27,.045,.045);
    for(let j=-2;j<=2;j++)box(brass,x+j*.67,.55,-19.26,.035,.8,.04);
    for(let j=-5;j<=5;j++){
      const bx=x+j*.35,h=1+(j%3)*.1;
      box([blue,wine,leaf,ivory][(j+6)%4],bx,1.57,-23.38,.30,h,.3);
      box(brass,bx,1.57+h*.28,-23.222,.26,.045,.018);
    }
    for(const y of [1,2.18])box(oak,x,y,-23.37,4.4,.1,.6);
    for(const j of [-1,1])box(ivory,x+j*.28,1.2,-19.81,.54,.07,.68).rotation.z=j*.12;
    cone(brass,x+1.17,1.44,-20,.085,.14,.61);
    orb(ember,x+1.17,1.84,-20,.34,.5,.34);
  }
  // Low cutaway walls keep the isometric player and NPCs visible.
  for(const {x,z,w,d} of officeWalls){
    box(stone,x,.78,z,w,1.56,d);
    box(walnut,x,.14,z,w+.06,.28,d+.06);
    box(brass,x,1.59,z,w+.08,.10,d+.08);
  }
  for(const side of [-1,1]){
    for(const z of [-18.65,-21.35]){
      box(walnut,side*4.1,1.23,z,.48,2.46,.38);
      box(brass,side*4.1,2.46,z,.56,.12,.48);
    }
    box(walnut,side*4.1,2.48,-20,.48,.24,3.08);
    box(brass,side*4.1,2.63,-20,.52,.09,3.16);
  }
  // Architectural detail shares the existing material batches.
  for(const side of [-1,1]){
    const x=side*9.84;
    for(const z of [-16.5,-19.5,-22.5,-25.5,-28.5]){
      if(z===-16.5||(side>0&&z===-28.5))continue; // actual Raizalta vestibule opening
      box(walnut,x,.48,z,.14,.78,2.55);
      box(brass,x-side*.09,.88,z,.08,.065,2.58);
      box(stone,x,1.55,z,.19,1.1,.19);
    }
    for(const z of [-19.5,-26]){
      box(walnut,x-side*.12,1.57,z,.15,1.1,.85);
      box(brass,x-side*.21,1.57,z,.04,.93,.69);
      box(blue,x-side*.24,1.57,z,.04,.78,.54);
      orb(ice,x-side*.28,1.67,z,.06,.31,.28);
    }
    for(const z of [-15,-23]){
      box(walnut,side*4.25,.12,z,.98,.12,.98);
    }
    // Border inlays, flush with floor and outside the central rug.
    box(brass,side*3.05,.012,-21,.035,.014,18);
    box(walnut,side*3.22,.012,-21,.09,.014,18);
  }
  for(const z of [-13,-29]){
    box(walnut,0,.014,z,6.2,.018,.12);
    box(brass,0,.025,z+.14,6.2,.014,.035);
  }
  // Recessed window surrounds and stone pilasters.
  for(const i of [-4,4]){
    const x=i*2.12;
    for(const dx of [-.78,.78])box(stone,x+dx,3.65,-31.49,.16,3.2,.18);
    box(stone,x,2.12,-31.47,1.72,.17,.32);
    box(brass,x,5.18,-31.46,1.64,.09,.15);
  }
    // A wide central arch keeps the diagonal camera-forward path clear.
  box(shadow,-11,3,-32,6,6,.4);
  box(shadow,11,3,-32,6,6,.4);
  box(shadow,0,5.72,-32,16,.56,.4);
  for(const x of [-8.2,8.2]){
    box(stone,x,2.75,-32,.42,5.5,.52);
    box(brass,x,5.55,-32,.62,.14,.62);
  }
  for(const i of [-4,4]){
    const x=i*2.12;
    box(ember,x,3.65,-31.75,1.35,2.94,.08);
    for(const y of [2.43,4.16])box(brass,x,y,-31.67,1.45,.08,.08);
    box(shadow,x,3.65,-31.68,.09,3,.1);
    cone(brass,x,5.36,-31.72,.01,1.8,.53,4);
  }
  // The former decorative step stack was on the walkable path. The actual
  // monumental staircase is now at the north terminus, outside that path.
  box(stone,0,.035,-30.6,5.1,.07,.46);
  box(brass,0,.078,-30.6,4.8,.015,.05);
  for(const [x,m] of [[-10,ice]]){
    box(m,x,3.78,-31.42,1.6,3.85,.09);
    box(ivory,x,3.45,-31.32,.7,.7,.1).rotation.z=Math.PI/4;
    box(m,x,3.45,-31.24,.44,.44,.1).rotation.z=Math.PI/4;
  }
  // G0 ground-floor enlargement: a long, readable gallery beyond reception.
  // It is one streamed sector; no room beyond its sealed side portals is built.
  // Gallery floor stops at the north lip. Beyond z=-56.12 the well drops
  // past the walkable aisle so the staircase reads as a shaft, not a slab.
  box(mortar,0,-.15,-43.71,27.2,.20,24.82);
  for(const side of [-1,1])box(mortar,side*9.65,-.15,-56.61,7.9,.20,.98);
  for(let ix=0;ix<13;ix++)for(let iz=0;iz<13;iz++){
    const x=-12.6+ix*2.1,z=-56.2+iz*2.0;
    if(Math.abs(x)<5.7&&z<-56.05)continue;
    box((ix+iz)%5===0?plaster:stone,x,-.045,z,2.095,.09,1.995);
  }
  box(blue,0,.012,-43.675,4.2,.035,24.75);
  for(const side of [-1,1]){
    box(wovenTrim,side*1.95,.039,-43.8,.055,.018,24.4);
    box(walnut,side*2.26,.025,-43.8,.12,.025,24.4);
    for(const z of [-35,-40,-45,-50,-55])box(wine,side*1.45,.042,z,.27,.014,.27).rotation.y=Math.PI/4;
  }
  // Vertical well north of the aisle. Walkable floor ends at z=-56; these
  // landings are scenic and show the storeys under the grand staircase.
  box(brass,0,.92,-56.14,11.2,.08,.12);
  box(walnut,0,.48,-56.14,11.4,.16,.18);
  for(const x of [-5.35,5.35])box(stone,x,-3.55,-56.85,.46,7.5,.46);
  box(stone,0,-3.48,-57.7,10.4,.32,1.45);
  box(walnut,0,-2.52,-57.55,10.2,.12,.2);
  box(wine,0,-2.05,-57.28,1.6,1.05,.08);
  box(ice,0,-2.05,-57.22,.7,.55,.05);
  box(stone,0,-6.85,-57.7,10.4,.32,1.45);
  box(leaf,0,-5.45,-57.28,1.6,1.05,.08);
  box(brass,0,-5.45,-57.22,.55,.4,.05);
  box(iron,0,-5.05,-56.55,.08,3.4,.08);
  for(const side of [-1,1]){
    for(const [z0,z1] of sideWallRuns){
      const z=(z0+z1)/2, depth=z1-z0;
      box(stone,side*14.35,.53,z,.42,1.06,depth);
      box(walnut,side*14.35,.33,z,.50,.66,depth);
      box(brass,side*14.35,1.08,z,.52,.06,depth);
      upperWall({x:side*14.35,z,w:.42,d:depth},1.06,3.25);
      for(let j=z0+.55;j<z1;j+=1.1)box(mortar,side*14.105,.85,j,.022,.38,.023);
      lantern(side*13.96,2.25,z);
    }
    for(const z of [-34.5,-40.5,-46.5,-52.5]){
      cone(stone,side*11.8,2.75,z,.92,1.18,5.5,8);
      cone(brass,side*11.8,.28,z,1.5,1.5,.22,8);
      cone(brass,side*11.8,5.52,z,1.42,1.42,.20,8);
      box(shadow,side*11.8,5.72,z,1.72,.22,.48);
    }
    // Four real openings: two per side, with a clear 3.1m walking aperture.
    for(const z of [-50.5,-39.5]){
      for(const offset of [-1,1]){
        box(stone,side*14.35,1.90,z+offset*1.75,.48,3.8,.42);
        box(brass,side*14.35,3.85,z+offset*1.75,.58,.16,.5);
      }
      box(shadow,side*14.35,3.96,z,.5,.32,3.95);
      box(brass,side*14.35,4.14,z,.55,.10,3.95);
      pointedArch(side*14.35,z,4.0,1.75,1.22);
      box(brass,side*14.35,.045,z,.66,.09,3.05);
    }
  }
  function entranceRing(mat,x,y,z,d,t,n,rx,ry){
    const source=potionRingData(d,t,n,rx,ry),normals=[],uvs=[];
    VertexData.ComputeNormals(source.positions,source.indices,normals);
    for(let i=0;i<source.positions.length;i+=3)uvs.push(source.positions[i],source.positions[i+2]);
    const data=new VertexData();Object.assign(data,source,{normals,uvs});
    const mesh=new Mesh("aro original",scene);data.applyToMesh(mesh);
    return part(mat,x,y,z,mesh);
  }
  drawEntranceRichDetail({box,cone,orb,ring:entranceRing,materials:{walnut,oak,brass,shadow,blue,wine,ivory,ember,ice,leaf,stone}});
  finishCentralGallery({box,picture,materials:{walnut,brass,wine,blue,leaf,ivory,shadow}});
  // Two original idle exhibits use the proven nearest-in-frustum governor,
  // existing material and cap=2. Neither is a pickup, cast or new light.
  ambientObjects.quill(-6.18,1.63,-19.88,"entrance-register-quill");
  ambientObjects.globe(7.58,1.69,-19.91,1.42,"entrance-director-globe");
  // Two lateral wings extend from the gallery; each has two return passages.
  for(const side of [-1,1]){
    const cx=side*wingWallCenter, cz=(WING_LAYOUT.north+WING_LAYOUT.south)/2, depth=WING_LAYOUT.south-WING_LAYOUT.north;
    const tileInner=13.6,tileWidth=LEGACY_GALLERY_EDGE-tileInner;
    box(mortar,side*(tileInner+WING_LAYOUT.outerX)/2,-.13,cz,WING_LAYOUT.outerX-tileInner,.20,depth);
    const nx=11,nz=15,tileW=tileWidth/nx,tileD=depth/nz;
    for(let ix=0;ix<nx;ix++)for(let iz=0;iz<nz;iz++){
      box((ix+iz)%5===0?plaster:stone,side*(tileInner+(ix+.5)*tileW),-.035,WING_LAYOUT.north+(iz+.5)*tileD,tileW-.006,.07,tileD-.006);
    }
    const addedWidth=GALLERY_OUTER_EDGE-LEGACY_GALLERY_EDGE,addedTiles=7;
    for(let ix=0;ix<addedTiles;ix++)for(let iz=0;iz<nz;iz++){
      const tw=addedWidth/addedTiles;
      box((ix+iz)%5===0?plaster:stone,side*(LEGACY_GALLERY_EDGE+(ix+.5)*tw),-.035,WING_LAYOUT.north+(iz+.5)*tileD,tw-.006,.07,tileD-.006);
    }
    box(side<0?wine:blue,side*19.4,.012,cz,3.5,.035,depth-1.0);
    for(const dx of [-1.55,1.55])box(wovenTrim,side*19.4+dx,.039,cz,.055,.018,depth-1.3);
    box(stone,side*WING_LAYOUT.outerX,.53,cz,.44,1.06,depth);
    box(walnut,side*WING_LAYOUT.outerX,.4,cz,.51,.8,depth);
    box(brass,side*WING_LAYOUT.outerX,1.08,cz,.54,.06,depth);
    // Keep occluding wall caps local so an interior camera can reveal the player.
    for(let i=0;i<4;i++)upperWall({x:side*WING_LAYOUT.outerX,z:WING_LAYOUT.north+(i+.5)*depth/4,w:.44,d:depth/4},1.06,3.35);
    for(const z of [WING_LAYOUT.north,WING_LAYOUT.south]){
      const runs=side<0&&z===WING_LAYOUT.south?[[-WING_LAYOUT.outerX,WEST_WING_CLOISTER_GATE.x-1.6],[WEST_WING_CLOISTER_GATE.x+1.6,-14.35]]:[[cx-wingWallWidth/2,cx+wingWallWidth/2]];
      for(const [a,b] of runs){const mid=(a+b)/2,w=b-a;box(stone,mid,.53,z,w,1.06,.44);box(walnut,mid,.36,z,w,.72,.5);box(brass,mid,1.08,z,w-.1,.06,.52);
        const n=Math.max(1,Math.ceil(w/(wingWallWidth/4)));for(let i=0;i<n;i++)upperWall({x:a+(i+.5)*w/n,z,w:w/n,d:.44},1.06,3.35);
      }
      if(side<0&&z===WING_LAYOUT.south){exteriorGateParts(WEST_WING_CLOISTER_GATE,box,{open:populationOptions.exteriorLinkAuthorized===true,stone,trim:brass,iron:shadow,crest:brass});
        // Small grounded vestibule on the far face, no added walkable cell.
        box(stone,-47,-.20,-29.66,3.82,.40,.88);for(const dx of [-1.76,1.76])box(stone,-47+dx,.45,-29.67,.32,.9,.86);
      }
    }
    for(const x of [side*16.2,side*28.15]){
      for(const z of [-52,-45.25,-37.0]){
        box(shadow,x,2.0,z,.42,4.0,.42);
        box(brass,x-side*.22,2.0,z,.08,4.0,.48);
        box(stone,x,.15,z,.78,.30,.78);
      }
    }
    for(const z of [-57.2,-50.5,-45.25,-39.5,-33.8])lantern(side*(WING_LAYOUT.outerX-.65),2.15,z);
    // Keep the archivists’ chest support and existing coordinates intact.
    const benchX=side*27.6,benchZ=-45.25;
    box(walnut,benchX,.55,benchZ,2.6,1.1,.85);
    box(oak,benchX,1.15,benchZ,2.8,.14,1.0);
    for(const dx of [-1,1])box(brass,benchX+dx,.28,benchZ,.12,.55,.78);
    box(wine,side*18.1,2.9,WING_LAYOUT.south-.55,2.4,2.6,.12);
    box(brass,side*18.1,2.9,WING_LAYOUT.south-.46,2.15,2.35,.08);
    box(side<0?leaf:ice,side*18.1,2.9,WING_LAYOUT.south-.39,1.55,1.75,.06);
    cone(brass,side*18.1,2.9,WING_LAYOUT.south-.30,.22,.46,.85,6);
  }
  function upperWall({x,z,w,d},bottom=1.12,top=3.65){
    // Individual wall caps are omitted ONLY when the camera-to-player ray
    // passes through them, so the other walls retain full 3D height.
    const mesh=MeshBuilder.CreateBox("Cantaria alta",{width:w,height:top-bottom,depth:d},scene);
    surfaces.map(mesh,stone,x,(top+bottom)/2,z);mesh.position.set(x,(top+bottom)/2,z);mesh.material=stone;
    mesh.parent=root;mesh.isPickable=false;mesh.freezeWorldMatrix();
    sightWalls.push({mesh,x,z,w,d});
  }
  // Four actual rooms separated by the same walls used for collision.
  const themes={brass:ochreCloth,leaf,wine,ice:commonCloth};
  for(const r of wingRooms){
    const x=r.side*((23.85+36.6)/2),m=themes[r.theme],d=r.maxZ-r.minZ,w=36.6-23.85;
    const extensionX=r.side*(LEGACY_GALLERY_EDGE+GALLERY_OUTER_EDGE)/2,extensionW=GALLERY_OUTER_EDGE-LEGACY_GALLERY_EDGE;
    box(m,extensionX,.023,r.centerZ,extensionW-1.5,.034,d-1.9);
    for(const dx of [-1,1])box(wovenTrim,extensionX+dx*(extensionW-1.9)/2,.047,r.centerZ,.055,.012,d-2.3);
    for(const dz of [-1,1])box(wovenTrim,extensionX,.047,r.centerZ+dz*(d-2.3)/2,extensionW-1.9,.012,.055);
    for(const dx of [-1,1])box(wovenTrim,extensionX+dx*2.2,.045,r.centerZ,.36,.014,.36).rotation.y=Math.PI/4;
    box(m,x,.023,r.centerZ,w-2.0,.034,d-2.0);
    for(const side of [-1,1]){
      box(wovenTrim,x+side*(w-2.3)/2,.047,r.centerZ,.045,.012,d-2.25);
      box(wovenTrim,x,.047,r.centerZ+side*(d-2.3)/2,w-2.25,.012,.045);
    }
    for(const dz of [-1.55,1.55]){
      box(stone,r.side*23.85,1.54,r.z+dz,.52,3.08,.38);
      box(brass,r.side*23.85,3.10,r.z+dz,.58,.12,.48);
    }
    box(walnut,r.side*23.85,3.14,r.z,.55,.25,3.5);
    box(brass,r.side*23.85,3.30,r.z,.60,.075,3.6);
    pointedArch(r.side*23.85,r.z,3.20,1.55,.91);
    const end=r.z<-45?WING_LAYOUT.north+.28:WING_LAYOUT.south-.25;
    // Artwork faces the gallery from the north end; south walls are cutaway.
    if(r.z<-45)picture(x,2.13,end+.10,r.side<0?2:3,1.7,2.0);
    else if(r.side<0){for(const f of CONTRADICTION_FRAMES)picture(f.x,f.y,f.z,f.index);}
    else picture(x,2.0,r.minZ+.24,3);
    lantern(r.side*(WING_LAYOUT.outerX-.8),2.1,r.z);
    // Wall-mounted joinery gives every wing room a distinct silhouette while
    // leaving the pre-existing walkable space and collision map unchanged.
    const wallX=r.side*(WING_LAYOUT.outerX-.22);
    for(const dz of [-1.95,1.95]){
      box(walnut,wallX,1.48,r.z+dz,.26,1.96,1.52);
      box(oak,wallX-r.side*.15,1.48,r.z+dz,.06,1.72,1.30);
      for(const y of [.74,1.42,2.18])box(brass,wallX-r.side*.19,y,r.z+dz,.05,.045,1.43);
      for(const j of [-1,0,1]){
        box([wine,blue,leaf][j+1],wallX-r.side*.18,1.11,r.z+dz+j*.30,.11,.56+(j%2)*.08,.24);
        box(brass,wallX-r.side*.25,1.15,r.z+dz+j*.30,.025,.06,.18);
      }
    }
    // Small furnishings stay clear of the door and corridor.
    if(r.id==="trophy"){
      for(const dx of [-1.5,0,1.5]){
        const tx=-26.8+dx, tz=-54.5; // Legacy displays and collisions stay in place.
        box(walnut,tx,.43,tz,.90,.86,.65);
        box(brass,tx,.88,tz,.96,.09,.7);
        cone(brass,tx,1.12,tz,.20,.35,.44);
        cone(brass,tx,1.42,tz,.52,.22,.36);
      }
    }
    if(r.id==="portraits"){
      cone(stone,r.side*28.9,.35,-36.2,.62,.84,.7,8);
      cone(plaster,r.side*28.9,1.03,-36.2,.52,.63,.66,8);
      orb(plaster,r.side*28.9,1.55,-36.2,.45,.50,.42);
    }
  }
  // Mounted original exhibits add identity to the enlarged galleries without
  // adding freestanding footprints: the wall and existing collision furniture
  // remain exactly the same. Use already-batched colors and portrait atlas.
  const northBack=WING_LAYOUT.north+.24;
  function galleryPennant(x,z,mat,mark){
    box(walnut,x,2.94,z,1.37,.11,.21);
    box(mat,x,2.43,z+.08,1.16,.91,.075);
    for(const dx of [-.48,.48])box(brass,x+dx,2.43,z+.13,.037,.84,.035);
    box(brass,x,2.02,z+.13,.99,.052,.035);
    box(brass,x,2.48,z+.16,.43,.43,.04).rotation.z=Math.PI/4;
    box(mark,x,2.48,z+.19,.27,.27,.037).rotation.z=Math.PI/4;
  }
  // House identities are historic/unranked crests, not invented winners.
  for(const [x,m,mark] of [[-31.4,blue,ivory],[-33.4,ice,shadow],[-35.4,leaf,ivory]])
    galleryPennant(x,northBack,m,mark);
  // Two additional originals from the existing portrait atlas, on the
  // existing north wall; no new NPC or collectible claim.
  // The first existing painted atlas panel now has a real hinge.
  picture(-35.78,2.06,-42.76,3,1.34,1.82);
  box(brass,-35.78,1.03,-42.54,.63,.085,.07);
  // Clubs: cork-like displays with untitled parchment sheets; the actual
  // club interactions/permissions are not changed by these visual boards.
  for(const [x,mat] of [[32.72,leaf],[35.02,blue]]){
    box(walnut,x,2.16,northBack,1.83,1.56,.18);
    box(oak,x,2.17,northBack+.12,1.57,1.30,.06);
    box(mat,x,2.72,northBack+.17,1.48,.21,.035);
    for(const [dx,dy] of [[-.37,.12],[.36,.12],[-.25,-.37]]){
      const card=box(ivory,x+dx,2.16+dy,northBack+.18,.53,.35,.022);card.rotation.z=dx*.16;
      box(brass,x+dx,2.30+dy,northBack+.203,.055,.055,.025);
    }
  }
  // Common lounge: two warm frames beside the old botanical panel.
  for(const x of [27.85,32.82]){
    box(walnut,x,2.12,-42.76,1.60,1.60,.14);
    box(brass,x,2.12,-42.66,1.39,1.39,.045);
    box(blue,x,2.12,-42.63,1.22,1.22,.032);
    box(ivory,x,2.12,-42.59,.43,.43,.04).rotation.z=Math.PI/4;
  }
  // Purposeful new space: prize cases, gallery bench, club meeting table and
  // furnished common-room sitting area. Each footprint shares plan collision.
  for(const {kind,x,z,w,d} of expandedWingFurniture){
    if(kind==="trophy-case"){
      box(walnut,x,.62,z,w,1.24,d);box(brass,x,1.27,z,w,.09,d);
      cone(brass,x,1.49,z,.20,.37,.35);cone(brass,x,1.82,z,.57,.21,.37);
      for(const side of [-1,1])box(brass,x+side*.32,1.84,z,.13,.30,.20);
      box(shadow,x,.72,z+d*.51,w-.30,.56,.035);
      box(brass,x,.72,z+d*.54,w-.45,.04,.025);
      // Relief on the same display plinth: a dark cup base and tiny crest.
      cone(shadow,x,1.34,z,.48,.54,.075,8);
      box(brass,x,.71,z+d*.57,.25,.25,.035).rotation.z=Math.PI/4;
    }else if(kind==="gallery-bench"){
      box(walnut,x,.53,z,w,.20,d);box(wine,x,.70,z,w-.15,.17,d-.13);
      for(const side of [-1,1]){box(walnut,x+side*(w/2-.17),.23,z,.22,.46,d);box(brass,x+side*(w/2-.17),.45,z,.12,.06,d);}
    }else if(kind==="club-table"){
      box(oak,x,.94,z,w-.18,.17,d-.72);
      for(const dx of [-1,1])for(const dz of [-1,1])box(walnut,x+dx*(w/2-.28),.45,z+dz*.48,.18,.90,.18);
      for(const dx of [-1,0,1])for(const side of [-1,1]){
        box(walnut,x+dx*1.0,.40,z+side*(d/2-.23),.66,.17,.48);
        box(blue,x+dx*1.0,.49,z+side*(d/2-.23),.59,.09,.41);
        box(walnut,x+dx*1.0,.80,z+side*(d/2-.02),.66,.68,.09);
      }
      box(ivory,x,.04+1.025,z,.67,.04,.45).rotation.y=.16;
      box(wine,x+.7,1.045,z,.38,.055,.48).rotation.y=-.11;
      for(const dx of [-1.08,1.08]){
        box(ivory,x+dx,1.045,z+.18,.45,.025,.40).rotation.y=dx*.14;
        box(walnut,x+dx,1.078,z-.10,.035,.037,.24).rotation.y=dx*.23;
      }
    }else if(kind==="lounge-table"){
      for(const side of [-1,1]){
        box(walnut,x,.28,z+side*(d/2-.40),w-.24,.56,.80);
        box(blue,x,.61,z+side*(d/2-.40),w-.38,.18,.67);
        box(blue,x,.84,z+side*(d/2-.10),w-.24,.64,.18);
        for(const dx of [-1,1])box(walnut,x+dx*(w/2-.16),.72,z+side*(d/2-.40),.21,.36,.82);
      }
      box(oak,x,.42,z,1.81,.13,.56);
      for(const dx of [-.65,.65])box(walnut,x+dx,.20,z,.14,.40,.40);
      for(const dx of [-.52,.52]){
        cone(ivory,x+dx,.55,z+.10,.16,.13,.14,8);
        cone(walnut,x+dx,.625,z+.10,.12,.12,.012,8);
      }
      box(wine,x,.506,z-.06,.43,.04,.29).rotation.y=.12;
      box(ivory,x,.532,z-.06,.36,.012,.25).rotation.y=.12;
    }
  }
  galleryExtensionDrawing({box,cone,orb,picture,lantern,ambientArmor:(x,y,z)=>ambientObjects.armor(x,y,z,{stone:stone.diffuseColor,shadow:shadow.diffuseColor,brass:brass.diffuseColor}),
    ambientQuill:(x,y,z,id)=>ambientObjects.quill(x,y,z,id),m:{walnut,oak,stone,plaster,shadow,brass,blue,wine,leaf,ice,ivory,iron,ember}});
  for(const {x,z,w,d} of roomWalls){
    box(stone,x,.55,z,w,1.1,d);
    box(walnut,x,.17,z,w+.06,.34,d+.06);
    box(brass,x,1.10,z,w+.08,.075,d+.08);
    upperWall({x,z,w,d});
  }
  // Door lintels are structural, above the 2.15m protagonist.
  for(const z of [PORTRAIT_PASSAGE.portraitZ,PORTRAIT_PASSAGE.trophyZ]){
    box(stone,PORTRAIT_PASSAGE.x,3.14,z,PORTRAIT_PASSAGE.half*2,.99,.34);
    box(brass,PORTRAIT_PASSAGE.x,2.65,z,PORTRAIT_PASSAGE.half*2,.08,.39);
  }
  // Monumental original Aurora north terminus: masonry reveals, pointed
  // lancets, a central star rosette and a continuous cornice. All relief is
  // confined to the existing solid end wall and existing material batches.
  // No new collision geometry, lights, textures, or independently drawn props.
  for(const side of [-1,1])box(stone,side*7.6,3.0,-56.95,12.6,6.0,.45);box(stone,0,4.18,-56.95,2.6,3.64,.45);
  box(shadow,0,1.17,-58.65,2.60,2.34,.24);for(const side of [-1,1])box(stone,side*1.33,1.22,-57.73,.26,2.44,1.62);box(stone,0,.02,-57.73,2.6,.15,1.62);box(stone,0,2.51,-57.73,2.6,.23,1.62);
  function wallBeam(mat,a,b,thickness=.12,depth=.12,z=-56.45){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    return box(mat,(a[0]+b[0])/2,(a[1]+b[1])/2,z,thickness,Math.hypot(dx,dy)+thickness*.3,depth)
      .rotation.z=-Math.atan2(dx,dy);
  }
  function wallShape(mat,points,z,depth=.055){
    // Convex extrusion, UV/normal attributes match the existing merged kit.
    const pos=[],idx=[],uv=[],n=points.length;
    const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
    const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
    for(const d of [-depth/2,depth/2])for(const [x,y] of points){
      pos.push(x,y,z+d);uv.push((x-minX)/Math.max(.01,maxX-minX),(y-minY)/Math.max(.01,maxY-minY));
    }
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,n,n+i,n+i+1);
    for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n+i,j,n+j,n+i);}
    const shape=new Mesh("north-relief",scene),normals=[];
    VertexData.ComputeNormals(pos,idx,normals);
    shape.setVerticesData(VertexBuffer.PositionKind,pos);shape.setVerticesData(VertexBuffer.NormalKind,normals);
    shape.setVerticesData(VertexBuffer.UVKind,uv);shape.setIndices(idx);
    return part(mat,0,0,0,shape);
  }
  const lancet=(x,y,w,h)=>[[x-w/2,y],[x+w/2,y],[x+w/2,y+h*.67],[x+w*.35,y+h*.84],[x,y+h],[x-w*.35,y+h*.84],[x-w/2,y+h*.67]];
  for(const x of [-11.25,-4.35,4.35,11.25]){
    const outer=lancet(x,.71,2.78,4.85),inner=lancet(x,.92,2.30,4.31);
    wallShape(shadow,outer,-56.58,.20);
    wallShape(ice,inner,-56.435,.09);
    for(let i=0;i<outer.length;i++){
      const a=outer[i],b=outer[(i+1)%outer.length];
      wallBeam(i===0?plaster:stone,a,b,.19,.21,-56.39);
    }
    for(let i=0;i<inner.length;i++)wallBeam(brass,inner[i],inner[(i+1)%inner.length],.055,.085,-56.35);
    wallBeam(shadow,[x,1],[x,5.19],.078,.10,-56.32);
    for(const y of [1.65,2.75,3.82])wallBeam(shadow,[x-1.12,y],[x+1.12,y],.065,.09,-56.32);
    // Amber and teal lozenges read as stained glass within the cool panes.
    for(const [dx,y,mat] of [[-.49,2.2,blue],[.49,2.2,blue],[0,3.3,ember],[0,4.35,blue]]){
      box(brass,x+dx,y,-56.30,.51,.51,.035).rotation.z=Math.PI/4;
      box(mat,x+dx,y,-56.27,.38,.38,.025).rotation.z=Math.PI/4;
    }
    box(plaster,x,.69,-56.51,3.01,.14,.32);
  }
  // Shadowed pillars and relief capitals divide the north wall into bays.
  for(const x of [-13.1,-9.35,-6.16,-2.55,2.55,6.16,9.35,13.1]){
    box(shadow,x,3.0,-56.60,.47,5.90,.24);
    box(plaster,x,3.02,-56.42,.20,5.16,.23);
    for(const y of [.38,5.52])box(stone,x,y,-56.34,.68,.22,.43);
    box(brass,x,5.65,-56.29,.68,.09,.41);
  }
  box(shadow,0,5.88,-56.56,27.8,.22,.44);
  box(plaster,0,5.78,-56.29,27.9,.13,.16);
  box(brass,0,5.65,-56.27,27.7,.065,.15);
  // An eight-spoke First Light rose, sculpted against the end wall.
  const roseY=4.27,roseR=1.32;
  const circle=(r,n=20)=>Array.from({length:n},(_,i)=>[Math.cos(i*Math.PI*2/n)*r,roseY+Math.sin(i*Math.PI*2/n)*r]);
  wallShape(shadow,circle(roseR+.12),-56.46,.20);
  wallShape(blue,circle(roseR-.10),-56.32,.07);
  const roseRing=circle(roseR);
  for(let i=0;i<roseRing.length;i++)wallBeam(plaster,roseRing[i],roseRing[(i+1)%roseRing.length],.14,.17,-56.30);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,dx=Math.cos(a),dy=Math.sin(a);
    wallBeam(brass,[dx*.34,roseY+dy*.34],[dx*1.14,roseY+dy*1.14],.08,.085,-56.20);
    const petal=box(i%2?ice:ember,dx*.80,roseY+dy*.80,-56.24,.39,.39,.042);
    petal.rotation.z=a+Math.PI/4;
  }
  box(brass,0,roseY,-56.14,.65,.65,.09).rotation.z=Math.PI/4;
  box(ember,0,roseY,-56.08,.39,.39,.08).rotation.z=Math.PI/4;
  // The central door receives a carved, stepped pointed surround, while the
  // existing interaction actor and its visible approach remain untouched.
  const central=lancet(0,.10,3.1,3.00);
  for(let i=0;i<central.length;i++)wallBeam(stone,central[i],central[(i+1)%central.length],.26,.24,-56.15);
  const inner=lancet(0,.19,2.69,2.64);
  for(let i=0;i<inner.length;i++)wallBeam(brass,inner[i],inner[(i+1)%inner.length],.07,.11,-56.03);

  // Monumental clerestory above the existing north terminus. The carved
  // upper gallery is a scenic elevation, not an additional unlocked floor.
  // Same existing finish batches; all geometry is behind the walkable stair.
  box(shadow,0,6.67,-56.60,27.8,1.58,.38);
  box(stone,0,7.46,-56.52,27.85,.18,.44);
  box(plaster,0,7.58,-56.34,28.05,.11,.36);
  for(const cx of [-7.7,0,7.7]){
    const arch=lancet(cx,6.0,4.5,2.70);
    wallShape(shadow,arch,-56.47,.15);
    const pane=lancet(cx,6.15,3.95,2.30);
    wallShape(ice,pane,-56.34,.10);
    for(let i=0;i<arch.length;i++)wallBeam(stone,arch[i],arch[(i+1)%arch.length],.22,.22,-56.23);
    wallBeam(brass,[cx,6.15],[cx,8.46],.08,.10,-56.15);
    for(const dx of [-.95,.95]){
      wallBeam(shadow,[cx+dx,6.16],[cx+dx,7.91],.09,.1,-56.15);
      box(ember,cx+dx,6.98,-56.10,.39,.39,.04).rotation.z=Math.PI/4;
    }
    box(blue,cx,7.68,-56.07,.54,.54,.035).rotation.z=Math.PI/4;
    box(plaster,cx,5.99,-56.22,4.72,.13,.35);
  }
  // Twin grand stair flights with raised landings, cut-stone treads and iron
  // balustrades. Both share the actual deterministic walking heightfield.
  for(const cx of GRAND_STAIR.centers){
    const {start,rise,run,steps:n}=GRAND_STAIR;
    box(shadow,cx,.11,start,5.06,.22,.75);
    for(let i=0;i<n;i++){
      const z=start-i*run,h=(i+1)*rise;
      box(stone,cx,h/2,z,4.46,h,.44);
      box(plaster,cx,h+.035,z+.085,4.58,.07,.27);
      box(mortar,cx,h+.076,z+.195,4.48,.018,.028);
      box(blue,cx,h+.068,z,2.24,.024,.41);
      box(blue,cx,h-rise/2+.008,z+.226,2.24,rise-.012,.018);
      for(const e of [-1,1]){
        box(brass,cx+e*1.04,h+.084,z,.034,.015,.41);
        box(brass,cx+e*1.04,h-rise/2+.005,z+.241,.034,rise-.015,.012);
      }
      if(i%3===1){
        const inset=box(brass,cx,h+.087,z,.17,.009,.17);
        inset.rotation.y=Math.PI/4;
      }
      for(const edge of [-1,1]){
        const px=cx+edge*2.37;
        box(shadow,px,h/2,z,.24,h,.44);
        // Recessed tracery on the stair cheek, inside the rail collider.
        const inner=px-edge*.128;
        if(i>=3){
          box(walnut,inner,h*.46,z,.032,h*.79,.34);
          box(brass,inner-edge*.023,h*.5,z,.024,.14,.14).rotation.x=Math.PI/4;
          box(plaster,inner,h-.06,z,.072,.09,.43);
        }
        if(i%2===0){box(iron,px,h+.43,z,.085,.86,.085);orb(brass,px,h+.87,z,.18,.18,.18);}
      }
    }
    const h=n*rise;
    box(stone,cx,h/2,-55.45,4.8,h,.8);
    for(const edge of [-1,1]){
      const px=cx+edge*2.37, length=Math.hypot((n-1)*run,(n-1)*rise);
      box(walnut,px,.85+(n+1)*rise/2,start-(n-1)*run/2,.16,.15,length+.22).rotation.x=Math.atan2(rise,run);
      box(stone,px,.47,start+.17,.56,.94,.56);
      orb(brass,px,1.05,start+.17,.40,.30,.40);
    }
    box(walnut,cx,4.15,-56.57,2.65,2.7,.16);
    box(brass,cx,4.15,-56.46,.075,2.7,.045);
    for(const dx of [-1.38,1.38])box(plaster,cx+dx,4.14,-56.47,.18,2.8,.18);
    const landing=lancet(cx,2.79,3.00,3.00);
    for(let i=1;i<landing.length-1;i++)wallBeam(stone,landing[i],landing[i+1],.22,.23,-56.41);
    for(const dx of [-1.48,1.48]){
      box(shadow,cx+dx,4.08,-56.41,.30,2.55,.22);
      box(brass,cx+dx,3.06,-56.26,.34,.10,.26);
    }
    lantern(cx-1.7,4.05,-56.25);lantern(cx+1.7,4.05,-56.25);
  }
  // Central approach to the staircase remains clear at x=0.
  // Door leaves are mounted separately and animated at the real portal.
  box(brass,0,2.34,-56.17,2.55,.15,.23);
  for(const dx of [-.98,.98])box(plaster,dx,1.15,-56.13,.19,2.3,.26);


  cone(brass,0,.06,-26,6,6,.12,48);
  cone(shadow,0,.13,-26,5.8,5.8,.04,48);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(brass,Math.sin(a)*2.02,.161,-26+Math.cos(a)*2.02,.13,.02,i%2?.6:1.18).rotation.y=a;
  }
  cone(brass,0,.17,-26,2.55,2.55,.04,8);
  cone(blue,0,.2,-26,2.35,2.35,.04,8);
  const gem=MeshBuilder.CreateSphere("Selo de matrícula",{diameter:.7,segments:8},scene);
  gem.position.set(0,.67,-26);gem.parent=root;gem.material=ice;
  function person(x,z,m,hair,elder){
    cone(m,x,.79,z,.59,1.13,1.58);
    cone(brass,x,.14,z,1.08,1.1,.07);
    orb(m,x,1.47,z,1.04,.57,.68);
    orb(face,x,1.96,z,.68,.76,.63);
    orb(hair,x,2.21,z-.06,.79,.49,.75);
    orb(hair,x,1.96,z-.18,.77,.8,.5);
    if(elder)orb(hair,x,1.73,z+.24,.49,.45,.24);
    else orb(hair,x,2.43,z-.21,.47,.42,.48);
    for(const s of [-1,1]){
      orb(shadow,x+s*.13,2,z+.293,.066,.082,.051);
      orb(hair,x+s*.31,2.06,z+.1,.132,.51,.19);
      orb(m,x+s*.441,1.3,z+.12,.263,.73,.32).rotation.z=s*.28;
      orb(face,x+s*.46,1.09,z+.21,.19,.23,.19);
      box(brass,x+s*.14,1.5,z+.32,.069,.48,.08).rotation.z=-s*.61;
    }
    orb(ember,x,1.32,z+.39,.2,.22,.12);
  }
  // The two fixed registration characters retain their exact geometry and
  // materials. Track their vertex ranges before the normal material merge;
  // hide only those ranges during a post-enrolment meal, not the hall batch.
  const fixedStaffRanges=new Map(),fixedStaffMeshes=[];
  function fixedStaffPerson(...args){
    const starts=new Map([...groups].map(([m,parts])=>[m,parts.length]));
    person(...args);
    for(const [m,parts] of groups){const start=starts.get(m)??0;if(parts.length===start)continue;
      const first=parts.slice(0,start).reduce((n,p)=>n+p.getTotalVertices(),0),count=parts.slice(start).reduce((n,p)=>n+p.getTotalVertices(),0);
      const ranges=fixedStaffRanges.get(m)??[];ranges.push({first,count});fixedStaffRanges.set(m,ranges);
    }
  }
  fixedStaffPerson(0,-17,wine,shadow,false);
  fixedStaffPerson(7,-20.84,blue,ivory,true);
  const livingNpcs=[];
  function livingPerson(x,z,m,hair){
    const before=new Map([...groups].map(([mat,parts])=>[mat,parts.length]));
    person(x,z,m,hair,false);
    const node=new TransformNode("NPC • aluno da Academia",scene);
    node.position.set(x,0,z);node.parent=root;
    for(const [mat,parts] of groups){
      const added=parts.splice(before.get(mat));
      if(!added.length)continue;
      const batch=Mesh.MergeMeshes(added,true,true);
      batch.material=mat;batch.parent=node;batch.position.set(-x,0,-z);batch.isPickable=false;
    }
    livingNpcs.push(node);
  }
  livingPerson(26.1,-52.8,leaf,walnut);
  livingPerson(26.1,-37.4,blue,shadow);
  drawOffices({box,cone,orb,picture,stone,oak,brass,walnut,shadow,blue,leaf,wine,ivory,ember,ice});
  const canopy=galleryCanopy(scene,root,WING_LAYOUT,wingRooms,roomWalls);
  const receptionRoof=receptionCanopy(scene,root);
  const entryPortraits=[];
  for(const side of [-1,1])for(const [i,z] of [-16.55,-23.4].entries()){
    const portrait=MeshBuilder.CreatePlane("Retrato alto", {width:.98,height:1.27,sideOrientation:Mesh.DOUBLESIDE},scene);
    portrait.position.set(side*3.77,2.55,z);portrait.rotation.y=side*Math.PI/2;
    const index=side<0?i+2:i,uv=portrait.getVerticesData(VertexBuffer.UVKind).slice();
    for(let j=0;j<uv.length;j+=2){uv[j]=(uv[j]*.94+.03+index%2)/2;uv[j+1]=(uv[j+1]*.94+.03+1-Math.floor(index/2))/2;}
    portrait.setVerticesData(VertexBuffer.UVKind,uv);entryPortraits.push(portrait);
  }
  const entryPortraitBatch=Mesh.MergeMeshes(entryPortraits,true,true);entryPortraitBatch.name="Recepção • retratos altos";entryPortraitBatch.parent=root;
  entryPortraitBatch.material=painted;entryPortraitBatch.isPickable=false;entryPortraitBatch.setEnabled(false);
  const updateOfficeRoofs=officeRoofs({scene,root,Mesh,MeshBuilder,upperWall,walnut});
  for(const [m,items] of groups){
    if(!items.length)continue;
    const batch=Mesh.MergeMeshes(items,true,true);
    batch.name="Térreo • "+m.name;batch.parent=root;batch.isPickable=false;
    const ranges=fixedStaffRanges.get(m);if(ranges?.length){const data=Float32Array.from(batch.getVerticesData(VertexBuffer.PositionKind));const ys=ranges.map(r=>Float32Array.from({length:r.count},(_,i)=>data[(r.first+i)*3+1]));batch.setVerticesData(VertexBuffer.PositionKind,data,true,3);fixedStaffMeshes.push({batch,data,ranges,ys});}
    batch.freezeWorldMatrix();
  }
  // Extend actual office walls to full height too; low base is visible
  // only if the upper wall obscures the camera's sightline.
  for(const wall of officeWalls)upperWall(wall,1.56,3.65);
  const castleLife=mountSchoolPopulation(scene,root,{...populationOptions,routes:[...GROUND_POPULATION_ROUTES,...GALLERY_EXTENSION_ROUTES],blocked});
  const doors=mountAutomaticWingDoors(scene,root,wingRooms,{wood:walnut,trim:brass});
  const sanctuaryDoor=mountSanctuaryDoor(scene,root,walnut,{reducedMotion:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
  const portraitPassage=mountPortraitPassage(scene,root,{wood:walnut,trim:brass,painting:painted,initialOpen:populationOptions.portraitPassageOpen===true,
    reducedMotion:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
  const atrium=mountLote8Atrium(scene,root);
  const housePortals=mountHousePortals(scene,root);
  let housePortalTime=performance.now()*.001;
  let disposed=false,sealLit=false,fixedStaffAtMeal=false;
  function refreshFixedStaff(){const c=populationOptions.getClock?.()??{},meal=facultyMealActive(c);if(meal===fixedStaffAtMeal)return;fixedStaffAtMeal=meal;for(const {batch,data,ranges,ys} of fixedStaffMeshes){applyFacultyFixedVisibility(data,ranges,ys,meal);batch.updateVerticesData(VertexBuffer.PositionKind,data,false,false);}}
  refreshFixedStaff();
  return {
    root,doors,portraitPassage,atrium,housePortals,sanctuaryDoor,fixedStaffAtMeal:()=>fixedStaffAtMeal,
    lifeStatus:()=>castleLife.snapshot(),
    ambientStatus:()=>({...ambient.snapshot(),portraitAtlas:portraitMotion.snapshot(),meshCount:ambientObjects.meshes.length}),
    socialActors:()=>castleLife.socialActors(),engageCitizen:(id,player)=>castleLife.engageCitizen(id,player),releaseCitizen:()=>castleLife.releaseCitizen(),
    updateView(position,camera,options={}){
      if(disposed)return;
      atrium.updateView(position,camera,options);
      updateOfficeRoofs(position,camera,options.nearMode===true);
      canopy.update(position,options.nearMode===true);
      receptionRoof.update(position,options.nearMode===true);if(entryPortraitBatch.isEnabled()!==receptionRoof.shown)entryPortraitBatch.setEnabled(receptionRoof.shown);
      const dx=camera.x-position.x,dz=camera.z-position.z;
      const now=performance.now()*.001;
      housePortals.update(now-housePortalTime);housePortalTime=now;housePortals.updateView(position,camera,options);
      doors.update(position,now);sanctuaryDoor.update(now*1000);
      portraitPassage.update(now);
      refreshFixedStaff();castleLife.update(position,now);
      ambient.update(position,now,scene.activeCamera);
      if(sealLit){gem.position.y=1.30+Math.sin(now*2.2)*.13;gem.rotation.y=now*.8;}
      for(const npc of livingNpcs){
        const x=position.x-npc.position.x,z=position.z-npc.position.z;
        const goal=Math.hypot(x,z)<4?Math.atan2(x,z):Math.sin(now*.68+npc.position.z)*.16;
        const angle=Math.atan2(Math.sin(goal-npc.rotation.y),Math.cos(goal-npc.rotation.y));
        npc.rotation.y+=angle*.075;
      }
      for(const {mesh,x,z,w,d} of sightWalls){
        const vertical=w<d;
        const delta=vertical?dx:dz;
        const t=Math.abs(delta)>.001?(vertical?x-position.x:z-position.z)/delta:-1;
        const cross=vertical?position.z+dz*t:position.x+dx*t;
        const center=vertical?z:x,half=(vertical?d:w)/2;
        const facadeCut=!options.nearMode&&Math.abs(x)===20&&position.z>-32&&
          ((z===-14.12&&camera.z>z)||(z===-25.88&&camera.z<z));
        const hit=facadeCut||!options.nearMode&&t>0&&t<.98&&Math.abs(cross-center)<half+.72&&Math.abs(t)*Math.hypot(dx,dz)<9;
        if(mesh.isEnabled()===hit)mesh.setEnabled(!hit);
      }
    },
    light(on){if(disposed)return;sealLit=on;gem.material=on?ember:ice;gem.position.y=on?1.35:.67},
    dispose(){
      if(disposed)return;
      disposed=true;
      canopy.dispose();
      receptionRoof.dispose();
      atrium.dispose();
      housePortals.dispose();
      doors.dispose();sanctuaryDoor.dispose();
      portraitPassage.dispose();
      castleLife.dispose();
      ambient.dispose();ambientObjects.dispose();
      for(const mat of shared)mat.diffuseTexture=null;
      painted.diffuseTexture=null;
      portraitTexture.dispose();
      surfaces.dispose();
      const rootChildrenBefore=root.getChildMeshes(false).length;
      root.dispose(false,false);
      const remainingChildren=root.getChildMeshes(false).length;
      for(const m of groups.keys())m.dispose(false,false);
      groups.clear();
      return {disposed:true,rootChildrenBefore,remainingChildren};
    },
    get disposed(){return disposed}
  };
}
