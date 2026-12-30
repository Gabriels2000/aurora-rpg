import {Camera} from "@babylonjs/core";
import {firstStations,plans} from "./plans.js";
import {buildScale} from "./kit.js";
import {fundamentalFixtures,fundamentalFixtureFootprint} from "./fundamental-fixtures.js";
const plan=plans[0];
const studyNotes=Object.freeze({
 lumen:"O suporte de âmbar e o círculo de luz identificam a Lanterna de Iniciação. Reveja Lumen e observe o crescimento temporário da lanterna.",
 motus:"A régua de bronze, os fins de curso e o trilho orientam o deslocamento da peça inanimada. Reveja Motus e observe a peça mover-se dentro do trilho.",
 clarus:"O aro de observação e a lente de inscrição são usados para comparar a orientação da inscrição. Reveja Clarus e observe a rotação da lente.",
 custodia_minor:"A placa central e as marcas da moldura indicam o ponto protegido. Reveja Custodia Minor e observe o escudo didático expandir-se temporariamente.",
 aeris_levitas:"O cristal e o aro de aferição marcam a posição neutra. Reveja Aeris Levitas e observe a elevação limitada com retorno à posição inicial."
});
export function appendFundamental(north,walkable,obstacles,actor){
 const z=north-plan.depth/2;
 const rect=(x,dz,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z+dz-d/2,maxZ:z+dz+d/2});
 const area=rect(0,0,plan.width,plan.depth);
 walkable.push(area,rect(0,17,4.54,2));
 function solid(x,dz,w,d){obstacles.push({...rect(x,dz,w,d),id:"fundamental-fixture"});}
 for(const side of [-1,1]){
   solid(side*17.48,0,1.06,34);
   solid(side*10.26,16.97,15.54,.38);
   solid(side*15,14,1.32,1.32);
   for(let j=0;j<3;j++){
     solid(side*5,-5+j*4,1.15,1.12);
     solid(side*(6+j*3.5),12.9,1.88,2.24);
   }
 }
 solid(0,0,1.2,1.2);
 solid(0,-16.5,36,1.04);
 // The only opening onto the elevated gallery is the actual flight.
 solid(-15.58,-6,.16,12);solid(-12.42,-6,.16,12);
 solid(2.44,-12,29.69,.26);
 for(let j=-1;j<=1;j++)solid(j*4.5,-13.65,3.48,1.56);
 for(const f of fundamentalFixtures){const {w,d}=fundamentalFixtureFootprint(f);solid(f.x,f.z,w,d);}
 for(const station of firstStations){
   const {x,z:dz,id,label,spell}=station;
   solid(x,dz,spell==="motus"?3.1:1.42,1.42);
   actor(id,label,x,z+dz+1.62,{kind:"scale-station",spell,radius:1.12,message:label+" · "+studyNotes[spell]+" Use somente a magia correspondente já dominada. Esta revisão não concede habilidades."});
 }
 actor("scale-form","Examinar a placa de transformação",0,z+2.1,{kind:"scale-form",radius:1.26});
 return Object.freeze({...area,id:"escala-fundamental",label:plan.name,z});
}
export function galleryHeight(area,x,z){
 if(!area||z>area.maxZ||z<area.minZ||Math.abs(x)>18)return 0;
 const dz=z-area.z;
 if(dz< -12)return 6;
 if(x> -15.6&&x< -12.4&&dz<0)return -dz/2;
 return 0;
}
export function mountFundamental(scene,parent,area){
 if(!area)return null;
 let model=null;
 const reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 return {
  update(p,now){
   if(!p)return;
   if(p.z>area.maxZ+16){model?.dispose();model=null;return;}
   if(!model){model=buildScale(scene,plan,parent);model.root.position.z=area.z;}
   model.view(scene.activeCamera?.mode!==Camera.PERSPECTIVE_CAMERA);
   model.update(now,reduced);
  },
  trigger(spell,now){model?.trigger(spell,now);},
  dispose(){model?.dispose();model=null;}
 };
}
