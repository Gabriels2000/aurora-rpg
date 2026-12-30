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
