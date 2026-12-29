import {GARDEN_RESERVE_BOUNDS,RESERVE_WALKABLE,RESERVE_OBSTACLES,RESERVE_WATER_AREAS,RESERVE_ACTORS,MONUMENTAL_BRIDGE,reserveLocation} from "./garden-reserve-plan.js";
import {createBotanicalReserveController} from "./garden-reserve-render.js";
import {disciplineParts,renderDisciplineParts} from "./discipline-furnishings.js";
import {gardenExpansion,gardenAnnexes,gardenExpansionActors,expandedGardenLocation,renderGardenExpansion} from "./garden-expansion.js";
// First accessible outdoor academic sector; all meshes are generated locally.
// All walkable bridges and doors share the exact collision coordinates.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
export const greenhouses=Object.freeze([-15,0,15].map((x,i)=>Object.freeze({id:"greenhouse-"+(i+1),label:["Estufa 1 · Botânica","Estufa 2 · Ervas","Estufa 3 · Coleções"][i],x,z:-1})));
export const bridges=Object.freeze([-7.5,7.5].map((x,i)=>Object.freeze({id:"greenhouse-bridge-"+(i+1),label:"Ponte das estufas",x,z:4.5,width:6.8,depth:3.2})));
const greenhouseWalls=greenhouses.flatMap(({x})=>[
  rect(x-4.3,x-4.05,-5.8,2.7),rect(x+4.05,x+4.3,-5.8,2.7),rect(x-4.3,x+4.3,-5.8,-5.55),
  rect(x-4.3,x-1.45,2.4,2.7),rect(x+1.45,x+4.3,2.4,2.7)
]);
export const gardenGate=Object.freeze({id:"garden-gate",label:"Portão dos Jardins",x:9.5,z:10.85,radius:1.5});
export const gardenReturn=Object.freeze({id:"garden-return",label:"Voltar ao pátio",x:0,z:6.2,radius:1.75});
export const gardenSpawn=Object.freeze({x:0,z:5.25});
export const gardenCourtSpawn=Object.freeze({x:9.5,z:10.1});
export const gardenGateCollider=Object.freeze({id:"garden-gate",minX:8.2,maxX:10.8,minZ:12.0,maxZ:12.35});
export const gardenActors=Object.freeze([gardenReturn,...greenhouses.map((g,i)=>Object.freeze({...g,z:-2.1,radius:2.1,
  message:["Estufa de Botânica • Bancadas de observação e mudas de estudo. As atividades práticas serão orientadas pela professora Lysandra Florent.","Estufa de Ervas • Fileiras de vasos e plantas aromáticas. Aproxime-se para observar; os materiais ainda não podem ser coletados.","Estufa de Coleções • Plantas de diferentes habitats são preservadas aqui. O ingresso na estufa não libera os segredos dos anos futuros."][i]})),...gardenExpansionActors,...RESERVE_ACTORS]);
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
const planters=greenhouses.flatMap(({x})=>[-1,1].flatMap(side=>[-3.8,-.7].map(z=>({x:x+side*2.65,z,side}))));
export const gardenPlan=Object.freeze({
  bounds:GARDEN_RESERVE_BOUNDS,
  walkable:[...greenhouses.map(({x})=>rect(x-5.3,x+5.3,-7.2,7.2)),...bridges.map(b=>rect(b.x-b.width/2,b.x+b.width/2,b.z-b.depth/2,b.z+b.depth/2)),...gardenExpansion.walkable,...RESERVE_WALKABLE],
  obstacles:[...greenhouseWalls,...planters.map(p=>rect(p.x-.62,p.x+.62,p.z-.87,p.z+.87)),...gardenExpansion.obstacles,...RESERVE_OBSTACLES],
  waterAreas:RESERVE_WATER_AREAS,
  anchors:Object.fromEntries([...greenhouses,...bridges,...gardenExpansionActors,...gardenExpansion.bridges,...RESERVE_ACTORS,MONUMENTAL_BRIDGE,gardenReturn].map(a=>[a.id,a]))
});
export function gardenBlocked(x,z){
  const contains=(r,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
  return !gardenPlan.walkable.some(r=>contains(r,-.34))||gardenPlan.obstacles.some(r=>contains(r,.34));
}
export function makeGardenGateway(scene){
  const root=new TransformNode("Portão dos Jardins • acesso acadêmico",scene);
  const mat=new StandardMaterial("Jardins • portão de bronze",scene);mat.diffuseColor=Color3.FromHexString("#9b8258");mat.specularColor=new Color3(.12,.11,.09);
  const parts=[];
  function part(x,y,z,w,h,d){const m=MeshBuilder.CreateBox("cantaria do portão",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.material=mat;parts.push(m);}
  const {x}=gardenGate,z=12.15;
  for(const side of [-1,1]){part(x+side*1.03,.22,z,.58,.44,.48);part(x+side*1.03,1.75,z,.36,2.7,.35);part(x+side*1.03,3.18,z,.58,.18,.46);}
  part(x,3.38,z,2.58,.26,.44);part(x,3.65,z,1.35,.29,.36);part(x,.2,z,1.84,.14,.16);part(x,1.35,z,1.84,.11,.16);
  for(let i=-3;i<=3;i++)part(x+i*.22,1.35,z,.055,2.12,.12);
  const batch=Mesh.MergeMeshes(parts,true,true);batch.name="Jardins • portão visível";batch.parent=root;batch.isPickable=false;batch.freezeWorldMatrix();
  return {root,batch};
}
export function makeGreenhouseGarden(scene){
  const root=new TransformNode("Jardins • três estufas e pontes",scene),groups=new Map(),overhead=[];
  const finish=(name,hex)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.08);groups.set(m,[]);return m;};
  const moss=finish("Musgo","#486a4f"),stone=finish("Cantaria","#84918b"),wood=finish("Cedro","#76533a"),iron=finish("Ferro","#31444a"),water=finish("Canal","#345c67"),glass=finish("Painel translúcido","#91b8af");
  const soil=finish("Terra dos vasos","#403629"),fern=finish("Folhagem fresca","#5b8350"),bloom=finish("Flores dos jardins","#bd8950"),leafLight=finish("Folhas claras","#87a769"),petal=finish("Flores rubras","#a96068");
  glass.alpha=.17;glass.backFaceCulling=false;water.specularColor=new Color3(.18,.24,.25);
  glass.emissiveColor=new Color3(.035,.055,.045);
  function place(m,mesh,x,y,z,rx=0,ry=0,rz=0){mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.material=m;groups.get(m).push(mesh);return mesh;}
  function box(m,x,y,z,width,height,depth,angle=0,ry=0){return place(m,MeshBuilder.CreateBox("elemento",{width,height,depth},scene),x,y,z,0,ry,angle);}
  // One shared extra batch is reserved for roof beams above the camera's
  // active greenhouse; bridges, walls, door jambs and collision stay untouched.
  function roofBeam(...args){const mesh=box(iron,...args);groups.get(iron).pop();overhead.push(mesh);return mesh;}
  function cylinder(m,x,y,z,top,bottom,height,tessellation=8){return place(m,MeshBuilder.CreateCylinder("vaso",{diameterTop:top,diameterBottom:bottom,height,tessellation},scene),x,y,z);}
  function leaf(m,x,y,z,rx,ry,rz,width=.40,height=.62,depth=.11){
    const mesh=MeshBuilder.CreatePolyhedron("folha",{type:1,size:.5,flat:true},scene);
    mesh.scaling.set(width,height,depth);return place(m,mesh,x,y,z,rx,ry,rz);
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
  renderGardenExpansion({materials:{moss,stone,wood,iron,water,glass,soil,fern,bloom,leafLight,petal},box,cylinder,leaf,roofBeam});
  for(const [m,parts] of groups){
    if(!parts.length)continue;
    const batch=Mesh.MergeMeshes(parts,true,true);batch.name="Jardins • "+m.name;batch.parent=root;batch.isPickable=false;batch.freezeWorldMatrix();
  }
  const roof=Mesh.MergeMeshes(overhead,true,true);roof.name="Jardins • cobertura recortável";roof.parent=root;roof.isPickable=false;roof.freezeWorldMatrix();
  const updateRoof=()=>{
    const target=scene.activeCamera?.target;
    const inside=target&&greenhouses.some(g=>Math.abs(target.x-g.x)<4.05&&target.z>-5.55&&target.z<2.4)||target&&gardenAnnexes.some(a=>target.x>a.minX&&target.x<a.maxX&&target.z>a.minZ&&target.z<a.maxZ);
    roof.isVisible=!inside;
  };
  updateRoof();
  const observer=scene.onBeforeRenderObservable.add(updateRoof);
  const reserveController=createBotanicalReserveController(scene,root);
  let disposed=false;
  return {root,updateReserve(position){if(!disposed)reserveController.update(position);},reserveStatus:()=>reserveController.snapshot(),dispose(){if(disposed)return;const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;reserveController.dispose();scene.onBeforeRenderObservable.remove(observer);root.dispose(false,false);for(const m of groups.keys())m.dispose(false,false);groups.clear();return{disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
