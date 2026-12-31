import {renderFinalHerbologyModel} from "./herbology-year1-final-art.js";
import {renderS2MoreHerbologyModel} from "./herbology-s2-more-art.js";
import {renderAdvancedHerbologyModel} from "./herbology-advanced-art.js";
import {viveiroSpecimen} from "./magical-specimen-art.js";
// Additive Year 1 garden extension. All positions are sector-local and share
// the exact same layout for walkability, collisions, geometric fixtures and atlas.
// The original platforms/doors/bridges and research/NPC anchors stay unchanged.
const rect=(minX,maxX,minZ,maxZ)=>Object.freeze({minX,maxX,minZ,maxZ});
const boxRect=(x,z,w,d)=>rect(x-w/2,x+w/2,z-d/2,z+d/2);
const F=Object.freeze;
const configs=[
  {x:-15,id:"greenhouse-annex-botany",label:"Galeria de Botânica",terrace:"Pátio Botânico · observação",kind:"botany",message:"Galeria de Botânica • Compare a forma das folhas e as etiquetas dos espécimes conservados. Não retire amostras sem a orientação de Lysandra Florent."},
  {x:0,id:"greenhouse-annex-herbs",label:"Viveiro de Ervas",terrace:"Pátio da Fonte",kind:"herbs",message:"Viveiro de Ervas • As bancadas organizam os modelos pela forma das folhas. Observe o material autorizado; nenhuma erva é coletada nesta visita."},
  {x:15,id:"greenhouse-annex-collections",label:"Galeria de Coleções",terrace:"Mirante dos Jardins",kind:"collections",message:"Galeria de Coleções • Espécimes de diversos habitats são mantidos em suportes e vasos de consulta. As espécies avançadas continuam reservadas aos anos posteriores."}
];
export const gardenAnnexes=F(configs.map(c=>F({...c,minX:c.x-4.65,maxX:c.x+4.65,minZ:-21,maxZ:-8,z:-14.5,doorWidth:3.4})));
export const gardenRearBridges=F([-7.5,7.5].map((x,i)=>F({id:"garden-rear-bridge-"+(i+1),label:"Ponte do viveiro",x,z:-24.1,width:4.5,depth:2.7})));
export const gardenTerraces=F(gardenAnnexes.map(a=>F({id:"terrace-"+a.kind,label:a.terrace,x:a.x,z:-22.5,minX:a.x-6.4,maxX:a.x+6.4,minZ:-25.5,maxZ:-21})));
const walls=[],fixtures=[],walkable=[],floors=[];
function wall(x,z,w,d){walls.push(F({x,z,w,d,rect:boxRect(x,z,w,d)}));}
function fixture(a,kind,x,z,w,d){fixtures.push(F({annex:a.id,kind,x,z,w,d,rect:boxRect(x,z,w,d)}));}
for(const a of gardenAnnexes){
  const x=a.x;
  // Wide overlaps eliminate seam clipping from the existing capsule margin.
  walkable.push(rect(x-6.4,x+6.4,-25.5,-6.2),rect(x-6.4,x-4.5,-7.4,x>-15?4.0:3.2),rect(x+4.5,x+6.4,-7.4,x<15?4.0:3.2));
  // Render disjoint new floors only, no z-fighting with the existing platform.
  floors.push(F({x,z:-16.35,w:12.8,d:18.3}),F({x:x-5.85,z:-2,w:1.1,d:10.4}),F({x:x+5.85,z:-2,w:1.1,d:10.4}));
  for(const sign of [-1,1]){
    wall(x+sign*4.65,-14.5,.24,13);
    for(const z of [-21,-8])wall(x+sign*(a.doorWidth/2+(4.65-a.doorWidth/2)/2),z,4.65-a.doorWidth/2,.24);
  }
  // Separate specimen beds, narrow work benches, and a clear central aisle.
  for(const sign of [-1,1]){
    if(a.kind==="botany"){
      for(const z of [-10.7,-14.5,-18.25])fixture(a,"botany-bed",x+sign*2.9,z,1.45,2.7);
    }else if(a.kind==="herbs"){
      for(const z of [-11.3,-16])fixture(a,"herb-bench",x+sign*2.9,z,1.38,3.6);
      fixture(a,"label-shelf",x+sign*3.55,-19.25,1.1,1.45);
    }else{
      for(const z of [-10.5,-14.5,-18.2])fixture(a,"collection-pedestal",x+sign*2.9,z,1.55,1.85);
    }
  }
  if(a.kind==="herbs")fixture(a,"fountain",x-3.85,-22.6,1.9,1.9);
  else fixture(a,"observation-bench",x-3.9,-22.55,2.0,.7);
  fixture(a,"observation-bench",x+3.9,-22.55,2.0,.7);
}
for(const b of gardenRearBridges)walkable.push(rect(b.x-b.width/2,b.x+b.width/2,b.z-b.depth/2,b.z+b.depth/2));
export const gardenExpansion=F({bounds:rect(-22,22,-26.1,7.7),walkable:F(walkable),floors:F(floors),walls:F(walls),fixtures:F(fixtures),
  obstacles:F([...walls.map(w=>w.rect),...fixtures.map(p=>p.rect)]),bridges:gardenRearBridges});
export const gardenExpansionActors=F(gardenAnnexes.map(a=>F({id:a.id,label:a.label,x:a.x,z:a.z,radius:1.55,message:a.message})));
// Concise cartographic labels avoid overlap at the 390px phone viewport.
// The current-location banner and contextual interaction retain full names.
const annexAtlasNames=["Botânica · anexo","Ervas · anexo","Coleções · anexo"];
const terraceAtlasNames=["Pátio Botânico","Fonte","Mirante"];
export const gardenExpansionAtlas=F([...gardenAnnexes.map((a,i)=>F([annexAtlasNames[i],a.x,a.z])),...gardenTerraces.map((a,i)=>F([terraceAtlasNames[i],a.x,-21.85]))]);
export function expandedGardenLocation(x,z){
  const inside=gardenAnnexes.find(a=>x>a.minX+.12&&x<a.maxX-.12&&z>a.minZ+.12&&z<a.maxZ-.12);
  if(inside)return inside;
  const bridge=gardenRearBridges.find(b=>Math.abs(x-b.x)<b.width/2&&Math.abs(z-b.z)<b.depth/2);
  if(bridge)return bridge;
  return gardenTerraces.find(a=>x>=a.minX&&x<=a.maxX&&z>=a.minZ&&z<=a.maxZ)||null;
}
// Procedural garden architecture, aggregated by caller in its existing material
// batches. No new lights, dynamic textures, particles or separate asset loads.
export function renderGardenExpansion({materials,box,cylinder,leaf,roofBeam,specimen}){
  const {moss,stone,wood,iron,water,glass,soil,fern,bloom,leafLight,petal}=materials;
  for(const f of gardenExpansion.floors){
    box(stone,f.x,-.28,f.z,f.w,.55,f.d);
    box(moss,f.x,-.04,f.z,f.w-.04,.08,f.d-.04);
  }
  for(const a of gardenAnnexes){
    const x=a.x;
    // Stone perimeter apron, clear axis through both doors and terrace.
    box(stone,x,.011,-14.65,3.0,.025,17.5);
    box(stone,x,.012,-7.25,12.72,.025,1.4);
    box(stone,x,.014,-23.1,12.75,.025,4.15);
    for(const sign of [-1,1]){
      box(stone,x+sign*5.5,.012,-12.5,1.35,.025,20.8);
      for(let j=0;j<12;j++){
        const z=-19.5+j*1.5;
        box(wood,x+sign*6.14,.032,z,.13,.010,1.34);
        if(j%3!==1)box(moss,x+sign*6.12,.040,z+.30,.16,.009,.28);
      }
      for(let j=0;j<13;j++){
        const z=-20.5+j*1.15;
        box(iron,x+sign*5.5,.030,z,1.26,.008,.025);
      }
      for(let j=0;j<7;j++){
        const z=-20.5+j*2.03;
        box(iron,x+sign*4.65,1.80,z,.15,3.6,.15);
        box(stone,x+sign*4.65,.38,z,.34,.76,.32);
        box(iron,x+sign*4.65,3.6,z,.23,.18,.23);
      }
      box(iron,x+sign*4.65,1.85,-14.5,.15,.11,13);
      box(iron,x+sign*4.65,3.48,-14.5,.16,.14,13);
      const pitch=Math.atan2(1.75,4.65);
      box(glass,x+sign*2.32,4.24,-14.5,5.0,.09,13,-sign*pitch);
      for(let j=0;j<7;j++)roofBeam(x+sign*2.32,4.25,-20.76+j*2.08,5.02,.10,.12,-sign*pitch);
      for(const t of [.32,.72])roofBeam(x+sign*4.65*t,5.12-1.75*t,-14.5,.10,.10,13.1);
    }
    roofBeam(x,5.12,-14.5,.18,.16,13.2);
    // Differentiated pediments above the two broad unobstructed entrances.
    for(const z of [-21,-8]){
      for(const sign of [-1,1]){
        box(iron,x+sign*1.70,1.8,z,.16,3.6,.20);
        roofBeam(x+sign*2.33,4.28,z,5.04,.13,.18,-sign*Math.atan2(1.75,4.65));
      }
      roofBeam(x,3.70,z,3.6,.18,.20);
      box(wood,x,3.56,z,1.55,.30,.19);
      cylinder(a.kind==="collections"?petal:a.kind==="herbs"?leafLight:bloom,x,3.70,z,.24,.24,.11,6).rotation.x=Math.PI/2;
    }
    // Keep the bridges' clear midline free; rim scenery sits outside routes.
    for(const sign of [-1,1]){
      for(let j=0;j<7;j++){
        const z=-20.3+j*2.1;
        leaf(fern,x+sign*6.20,.15,z,0,j*.77,sign*.65,.26,.38,.10);
        if(j%2===0)leaf(leafLight,x+sign*6.13,.22,z+.24,.35,j,.45,.26,.35,.10);
      }
      for(let j=0;j<8;j++)box(iron,x+sign*(.7+j*.7),.033,-23.1,.04,.009,4.05);
    }
    // Original vegetation styles: no recognized external characters/assets.
    for(let j=0;j<9;j++)box(iron,x,.031,-9.4-j*1.25,2.85,.008,.025);
  }
  for(const w of gardenExpansion.walls){
    box(stone,w.x,.36,w.z,w.w,.72,w.d);
    box(glass,w.x,1.95,w.z,w.w<.3?.09:w.w-.08,2.43,w.d<.3?.09:w.d-.10);
  }
  for(const p of gardenExpansion.fixtures){
    if(p.kind==="fountain"){
      // Octagonal shallow stone basin; shared radial UV ripples, no reflections.
      cylinder(stone,p.x,.24,p.z,1.86,1.86,.48,8);
      cylinder(water,p.x,.49,p.z,1.55,1.55,.035,8);
      cylinder(stone,p.x,.73,p.z,.30,.52,.50,8);
      cylinder(stone,p.x,.99,p.z,.72,.44,.10,8);
      cylinder(water,p.x,1.05,p.z,.53,.53,.025,8);
      continue;
    }
    if(p.kind==="observation-bench"){
      box(wood,p.x,.56,p.z,p.w,.16,p.d);
      for(const z of [-.12,.12])box(iron,p.x,.642,p.z+z,p.w-.08,.009,.019);
      for(const sign of [-1,1])box(wood,p.x+sign*(p.w/2-.1),.75,p.z,.13,.12,p.d-.12);
      for(const sign of [-1,1])box(stone,p.x+sign*.72,.24,p.z,.28,.48,p.d-.08);
      box(wood,p.x,.93,p.z-.27,p.w,.25,.11);
      for(const sign of [-1,1])box(iron,p.x+sign*.82,.75,p.z-.27,.06,.42,.08);
      continue;
    }
    // Solid fixtures follow their exact rectangular colliders.
    const isCollection=p.kind==="collection-pedestal",isHerbs=p.kind==="herb-bench";
    box(wood,p.x,.35,p.z,p.w,.7,p.d);
    box(isCollection?stone:soil,p.x,.72,p.z,p.w-.12,.08,p.d-.12);
    for(const sign of [-1,1])box(wood,p.x+sign*(p.w/2-.075),.755,p.z,.15,.11,p.d-.015);
    for(const sign of [-1,1])box(iron,p.x+sign*(p.w/2-.05),.35,p.z,.06,.68,p.d-.06);
    const count=p.kind==="label-shelf"?2:isCollection?3:5;
    for(let j=0;j<count;j++){
      const z=p.z+(j-(count-1)/2)*(p.d-.34)/Math.max(1,count-1),x=p.x+(j%2?.17:-.17);
      cylinder(isCollection?stone:wood,x,.91,z,.39,.29,.30,8);
      cylinder(soil,x,1.065,z,.30,.30,.024,8);
      const canonical=specimen&&viveiroSpecimen(p,j);
      if(canonical){specimen({kind:canonical,x,y:1.075,z});}
      else if(renderFinalHerbologyModel(p,j,{materials,box,cylinder,leaf,x,z})){/* Existing final study support. */}
      else if(renderS2MoreHerbologyModel(p,j,{materials,box,cylinder,leaf,x,z})){/* Existing study support. */}
      else if(renderAdvancedHerbologyModel(p,j,{materials,box,cylinder,leaf,x,z})){/* Existing pot now carries the physical study model. */}
      else{cylinder(fern,x,1.23,z,.045,.06,.32,5);
      if(isCollection){
        for(let k=0;k<5;k++){const a=k*Math.PI*2/5;leaf(j%2?petal:bloom,x+Math.sin(a)*.14,1.40,z+Math.cos(a)*.14,.8,a,.55,.20,.27,.10);}
        cylinder(bloom,x,1.43,z,.16,.16,.075,6);
      }else if(isHerbs){
        for(let k=0;k<4;k++){const a=k*Math.PI/2;leaf(k%2?leafLight:fern,x+Math.sin(a)*.08,1.31,z+Math.cos(a)*.08,.1,a,.35,.16,.43,.09);}
      }else{
        for(let k=0;k<5;k++){const a=k*Math.PI*2/5;leaf(k%2?leafLight:fern,x+Math.sin(a)*.14,1.31,z+Math.cos(a)*.14,.35,a,.50,.27,.48,.11);}
      }
      }
      box(stone,p.x+(.43*(j%2?1:-1)),.81,z,.18,.065,.24);
      box(iron,p.x+(.43*(j%2?1:-1)),.847,z-.025,.10,.009,.035);
    }
  }
  // Two further bridge crossings, with waterways and guardrails matching old
  // bridge vocabulary. They span only the north extension, not the old canals.
  for(const b of gardenRearBridges){
    box(water,b.x,-.53,-16.35,2.20,.04,18.3);
    for(let j=0;j<11;j++)box(wood,b.x-b.width/2+(j+.5)*b.width/11,-.075,b.z,b.width/11-.023,.15,b.depth);
    for(const sign of [-1,1]){
      const z=b.z+sign*(b.depth/2-.10);
      box(wood,b.x,.94,z,b.width,.15,.16);
      for(let j=0;j<4;j++)box(iron,b.x-b.width/2+.14+j*(b.width-.28)/3,.46,z,.12,.92,.12);
      box(stone,b.x,-.15,z,b.width,.2,.2);
    }
  }
}
