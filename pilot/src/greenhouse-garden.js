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
  message:["Estufa de Botânica • Bancadas de observação e mudas de estudo. As atividades práticas serão orientadas pela professora Lysandra Florent.","Estufa de Ervas • Fileiras de vasos e plantas aromáticas. Aproxime-se para observar; os materiais ainda não podem ser coletados.","Estufa de Coleções • Plantas de diferentes habitats são preservadas aqui. O ingresso na estufa não libera os segredos dos anos futuros."][i]}))]);
export function gardenAuthorized(story,wallet){
  return story?.questStep===6 && story.registration===5 && story.spellUnlocked===true &&
    ["Aurora","Brumafria","Raizalta"].includes(story.selectedHouse) &&
    Array.isArray(story.litLanterns) && story.litLanterns.length===3 && ["lantern1","lantern2","lantern3"].every(id=>story.litLanterns.includes(id)) && wallet?.cutsceneCompleted===true;
}
export function gardenLocation(x,z){
  if(z>=2.8){const b=bridges.find(b=>Math.abs(b.x-x)<b.width/2);return b||{id:"garden-path",label:"Caminhos dos Jardins"};}
  return greenhouses.find(g=>Math.abs(g.x-x)<4.05&&z>-5.55&&z<2.4)||{id:"garden-path",label:"Caminhos dos Jardins"};
}
const planters=greenhouses.flatMap(({x})=>[-1,1].flatMap(side=>[-3.8,-.7].map(z=>({x:x+side*2.65,z,side}))));
export const gardenPlan=Object.freeze({
  bounds:rect(-21,21,-7.7,7.7),
  walkable:[...greenhouses.map(({x})=>rect(x-5.3,x+5.3,-7.2,7.2)),...bridges.map(b=>rect(b.x-b.width/2,b.x+b.width/2,b.z-b.depth/2,b.z+b.depth/2))],
  obstacles:[...greenhouseWalls,...planters.map(p=>rect(p.x-.62,p.x+.62,p.z-.87,p.z+.87))],
  anchors:Object.fromEntries([...greenhouses,...bridges,gardenReturn].map(a=>[a.id,a]))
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
  const root=new TransformNode("Jardins • três estufas e pontes",scene),groups=new Map();
  const finish=(name,hex)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.08);groups.set(m,[]);return m;};
  const moss=finish("Musgo","#486a4f"),stone=finish("Cantaria","#84918b"),wood=finish("Cedro","#76533a"),iron=finish("Ferro","#31444a"),water=finish("Canal","#345c67"),glass=finish("Painel translúcido","#91b8af");
  const soil=finish("Terra dos vasos","#403629"),fern=finish("Folhagem fresca","#5b8350"),bloom=finish("Flores dos jardins","#bd8950");
  glass.alpha=.22;glass.backFaceCulling=false;water.specularColor=new Color3(.18,.24,.25);
  function box(m,x,y,z,width,height,depth,angle=0){const mesh=MeshBuilder.CreateBox("elemento",{width,height,depth},scene);mesh.position.set(x,y,z);mesh.rotation.z=angle;mesh.material=m;groups.get(m).push(mesh);}
  for(const {x} of greenhouses){
    box(stone,x,-.28,0,10.6,.55,14.4);box(moss,x,-.04,0,10.55,.08,14.35);
    box(stone,x,.012,-1.5,8.6,.025,8.4);box(stone,x,.012,4.5,10.6,.025,3.2);
    for(const side of [-1,1]){
      box(stone,x+side*4.17,.37,-1.5,.28,.74,8.5);
      box(glass,x+side*4.17,1.95,-1.5,.09,2.45,8.4);
      for(let z=-5.65;z<=2.6;z+=2.03)box(iron,x+side*4.17,1.81,z,.14,3.6,.14);
      const pitch=Math.atan2(1.8,4.2);
      box(glass,x+side*2.1,4.1,-1.5,4.6,.09,8.5,-side*pitch);
      for(const z of [-5.7,-1.5,2.65])box(iron,x+side*2.1,4.1,z,4.62,.13,.13,-side*pitch);
      box(stone,x+side*2.82,.37,2.55,2.86,.74,.28);
      box(glass,x+side*2.82,1.95,2.55,2.86,2.42,.08);
      box(iron,x+side*1.45,1.82,2.55,.14,3.64,.20);
    }
    box(stone,x,.37,-5.67,8.6,.74,.28);box(glass,x,1.95,-5.67,8.45,2.45,.10);box(iron,x,5.05,-1.5,.16,.16,8.6);
    box(iron,x,3.65,2.55,8.55,.15,.18);
  }
  for(const p of planters){
    box(wood,p.x,.35,p.z,1.24,.7,1.74);box(soil,p.x,.725,p.z,1.04,.07,1.54);
    for(const d of [-.48,0,.48]){box(fern,p.x,.95,p.z+d,.13,.42,.13);box(fern,p.x-.15,.91,p.z+d,.33,.12,.16,-.3);box(fern,p.x+.15,1.02,p.z+d,.33,.12,.16,.3);}
    box(bloom,p.x,1.18,p.z,.18,.14,.18);
  }
  for(const b of bridges){
    box(water,b.x,-.52,0,4.5,.04,14.4);
    for(let j=0;j<15;j++)box(wood,b.x-b.width/2+(j+.5)*b.width/15,-.075,b.z,b.width/15-.025,.15,b.depth);
    for(const sign of [-1,1]){
      const z=b.z+sign*(b.depth/2-.09);
      box(wood,b.x,.92,z,b.width,.16,.16);
      for(let j=0;j<5;j++)box(iron,b.x-b.width/2+.14+j*(b.width-.28)/4,.48,z,.13,.96,.13);
      box(wood,b.x,-.18,z,b.width,.26,.22);
    }
  }
  for(const [m,parts] of groups){
    if(!parts.length)continue;
    const batch=Mesh.MergeMeshes(parts,true,true);batch.name="Jardins • "+m.name;batch.parent=root;batch.isPickable=false;batch.freezeWorldMatrix();
  }
  let disposed=false;
  return {root,dispose(){if(disposed)return;const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;root.dispose(false,false);for(const m of groups.keys())m.dispose(false,false);groups.clear();return{disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
