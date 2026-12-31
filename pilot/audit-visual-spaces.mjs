import {plans as scaleProjects} from "./src/scales/plans.js";
// Developer inventory only. Never imported into the in-game atlas.
import {academicSectors} from "./src/academic-sectors.js";
import {ATRIUM_VERTICAL_SURFACES} from "./src/lote8-vertical-nav.js";
import {hallLocation,wingRooms} from "./src/reception.js";
import {PORTRAIT_PASSAGE} from "./src/portrait-passage-state.js";
import {ceremonyPlan} from "./src/ceremony-room.js";
import {houseResidences} from "./src/house-residence.js";
import {residenceWings} from "./src/residence-wings.js";
import {arrivalCourtLocation} from "./src/arrival-court-plan.js";
import {cloisterLocation} from "./src/cloister-court.js";
import {outdoorDistricts} from "./src/outdoor-districts.js";
import {greenhouses,bridges,gardenLocation} from "./src/greenhouse-garden.js";
import {gardenAnnexes,gardenTerraces,gardenRearBridges} from "./src/garden-expansion.js";
import {offices} from "./src/administrative-wings.js";
import {corujalPlan} from "./src/corujal.js";
import assert from "node:assert/strict";
import {wings as botanicalWings} from "./src/reserve-wings.js";
const items=[];
function add(group,area,list){
  for(const {id,label} of list){
    assert(id&&label,JSON.stringify({group,area,id,label}));
    items.push({group,area,id,label});
  }
}
for(const s of academicSectors)add("Acadêmico",s.label,s.rooms);
add("Térreo","Galerias e atendimento",[
  ...[[0,-16],[-6,-20],[6,-20],[0,-26],[0,-34],[0,-53],[-17,-38],[17,-38]].map(p=>hallLocation(...p)),
  ...wingRooms,PORTRAIT_PASSAGE]);
add("Cerimônia","Primeira Luz",[{...ceremonyPlan,label:"Câmara da Bacia da Primeira Luz · "+ceremonyPlan.label}]);
for(const h of houseResidences){
  const list=[h.common,h.dorm,"Saleta de leitura","Vestiário",
    ...residenceWings.flatMap(w=>[w.label+" · corredor",w.dorm,w.label+" · saleta de armários"])];
  add("Residências",h.name,list.map((label,i)=>({id:h.id+"-"+i,label})));
}
add("Exterior","Pátio",[[0,0],[0,15],[7,27],[0,46]].map(p=>arrivalCourtLocation(...p)));
add("Exterior","Claustro",[[-15,0],[15,0],[0,-12],[0,12],[0,0]].map(p=>cloisterLocation(...p)));
for(const d of outdoorDistricts)add("Exterior",d.label,[{id:d.id,label:"Circulação geral"},...d.rooms]);
add("Exterior","Jardins",[...greenhouses,...bridges,...gardenAnnexes,...gardenTerraces,...gardenRearBridges,
  ...[[0,4],[0,-34],[0,-50],[8,-48],[0,-60]].map(p=>gardenLocation(...p))]);
add("Corujal","Torre dos Mensageiros",[...corujalPlan.rooms,{id:"corujal-stair",label:"Escadaria do Corujal"}]);
const kinds={spine:"Galeria",bridge:"Ponte",flight:"Lance de escada","half-landing":"Patamar intermediário"};
add("Vertical","Átrio",ATRIUM_VERTICAL_SURFACES.filter(s=>s.kind!=="legacy-landing").map(s=>({id:s.id,label:kinds[s.kind]+" · nível "+s.level})));
add("Circulação","Corredores",academicSectors.map(s=>({id:s.id,label:s.label})));
const referenceCount=items.length;
add("Anexos administrativos","Térreo",offices.map(o=>{
  const loc=hallLocation(o.side*19.7,-17.7);
  return {id:loc.id+"-annex",label:loc.label};
}));
add("Exterior","Reserva Botânica",botanicalWings);
add("Projeto integrado","4º nível",[{id:"escala-fundamental",label:"Escala Fundamental · 36 × 34 m"}]);
assert.equal(new Set(items.map(i=>i.area+"/"+i.id)).size,items.length);

assert(referenceCount>=177,"Conferir redução da cobertura");
console.log("# Auditoria espacial do Lote 8\n");
console.log(items.length+" itens, incluindo "+referenceCount+" da referência e "+offices.length+" extensões administrativas físicas e duas alas botânicas, além da Escala Fundamental. A numeração identifica o escopo de revisão. A presença na lista não comprova acesso, acabamento ou teste no jogo. Identificadores residenciais são índices de auditoria.\n");
console.log("Os testes de cada fatia estão no CODEX.md. Cada visita ainda requer conferência de câmera, colisões, permissões, interação, retorno do save e desempenho.\n");
console.log("| Nº | Grupo | Área | Espaço | Chave |\n|---:|---|---|---|---|");
items.forEach(({group,area,id,label},i)=>console.log(`| ${i+1} | ${group} | ${area} | ${label} | \`${id}\` |`));
console.log("\n## Expansões futuras\n\nSala do Conclave dos Arquimagos, 8º ano. Planejada, fora da contagem. Aguardar validação narrativa das demais passagens pelo Dot.");
console.log("\n| Ano | Estudo modular fora da campanha | Piso previsto | L × P × H (m) |\n|---|---|---|---|");
for(const p of scaleProjects.slice(1))console.log(`| ${p.year} | ${p.name} | ${p.floor??"a confirmar"} | ${p.width} × ${p.depth} × ${p.height} |`);

// Optional machine-readable snapshot. Never expose privileged inspection data to the player.
if(process.argv[2]){
  const {readFileSync,writeFileSync}=await import("node:fs");
  const {academicPlan}=await import("./src/academic-sectors.js");
  const {LESSONS}=await import("./src/lesson-engine.js");
  const state={questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,prepared:true,
    litLanterns:["lantern1","lantern2","lantern3"],year:8,masteredYear:7,fundamentalAdmitted:true,
    permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)]),seals:[1]};
  const dimensions=b=>b&&[b.minX,b.maxX,b.minZ,b.maxZ].every(Number.isFinite)?
    [+(b.maxX-b.minX).toFixed(3),+(b.maxZ-b.minZ).toFixed(3)]:null;
  const sectors=academicSectors.map(({id})=>{
    const p=academicPlan(id,state);
    const zones=p.rooms.map(r=>({id:r.id,kind:r.kind,metres:dimensions(r),
      doors:p.doors.filter(d=>d.roomId===r.id),
      contains:({x,z})=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ}));
    zones.push({id:id+"-outside-rooms",contains:()=>true});
    for(const z of zones){z.objects={};z.actorIds=[];}
    for(const prop of p.props){
      const {objects}=zones.find(z=>z.contains(prop));
      objects[prop.kind]=(objects[prop.kind]??0)+1;
    }
    for(const a of p.actors)zones.find(z=>z.contains(a)).actorIds.push(a.id);
    return {id,metres:dimensions(p.bounds),zones};
  });
  const catalog=JSON.parse(readFileSync(new URL("./data/year1/lessons.json",import.meta.url))).lessons;
  const scripted=new Set(LESSONS.map(l=>l.id));
  const missing=catalog.filter(l=>!scripted.has(l.id)).map(l=>l.id);
  assert.equal(scripted.size+missing.length,catalog.length);
  writeFileSync(process.argv[2],JSON.stringify({
    scope:"Planos com permissões de inspeção. Dimensões em metros por limites X/Z. Atores são pontos candidatos. Sem validação de gameplay, materiais ou câmeras. Zonas externas aos recintos incluem anexos.",
    items,sectors,projects:scaleProjects.slice(1).map(({id,name,year,width,depth,height})=>({id,name,year,width,depth,height})),
    year1:{scripted:[...scripted],missing}
  },null,2)+"\n");
}
