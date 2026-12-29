// Four existing resident IDs, G05/Q24 and G06 as approved in POST_LOTE7_BACKLOG.
// No invented identities or access; G05 awaits the actual Câmara dos Mecanismos.
import story from "../data/story.json" with {type:"json"};
const F=Object.freeze;
const W=(...points)=>F(points.map(F));
const existing=id=>story.ghosts.find(x=>x.id===id);
const catalog=[
 {...existing("ghost_aurora"),form:"spirit",identity:"ghost_aurora",sector:"hall",legacy:true},
 {...existing("ghost_brumafria"),form:"spirit",identity:"ghost_brumafria",sector:"hall",speed:.49,phase:2,
  waypoints:W([-16.9,-39.5],[-21.7,-39.5],[-21.7,-45],[-16.9,-45]),
  message:"A honra não se mede pela força de um feitiço. Aprenda a respeitar o adversário e os limites das práticas orientadas."},
 {...existing("ghost_raizalta"),form:"spirit",identity:"ghost_raizalta",sector:"residence-raizalta",speed:.37,phase:1,
  waypoints:W([-1.1,4],[1.1,4],[1.1,6],[-1.1,6]),
  message:"Observe antes de tocar. Os jardins e as estufas guardam espécies que devem permanecer sob a proteção de quem as estuda."},
 {...existing("ghost_archive"),form:"spirit",identity:"ghost_archive",sector:"academic-floor-6",room:"biblioteca_central",speed:.43,phase:1,
  waypoints:W([-2,-36],[2,-36],[2,-39],[-2,-39]),
  message:"Uma fonte deve ser lida em seu contexto. Compare os registros autorizados antes de decidir o que significam. O arquivo protegido não faz parte da consulta comum."},
 {id:"Q24",identity:"G05",name:"Odran Bellaforte",title:"O Sineiro sem Voz",form:"portrait",sector:"academic-clock-tower",room:"vestibulo_relogio",
  x:-10.85,z:-6.05,wallX:-12.13,wallZ:-6.05,
  message:"Odran Bellaforte • Observe o ritmo dos ponteiros e o retorno de cada ciclo. O trabalho nos mecanismos protegidos exige autorização; o retrato não abre nenhuma porta."},
 {id:"G05",identity:"G05",name:"Odran Bellaforte",title:"O Sineiro sem Voz",form:"spirit",sector:null,planned:true,reason:"Câmara dos Mecanismos e ligação física pelo patamar em L ainda não existem no mapa acessível."},
 {id:"G06",identity:"G06",name:"Iria Verdelume",title:"Curadora do Herbário",form:"spirit",sector:"garden",speed:.39,phase:2,
  waypoints:W([-.9,-34.6],[.9,-34.6],[.9,-37.5],[-.9,-37.5]),
  message:"Um catálogo começa pela observação: forma das folhas, local e diferenças entre exemplares. As sementes e espécimes permanecem preservados; não recolha nem plante nada."}
];
export const GHOST_CATALOG=F(catalog.map(F));
export const GHOST_IDENTITIES=F([...new Set(catalog.map(x=>x.identity))]);
const actual=new Map(catalog.filter(x=>!x.legacy&&!x.planned).map(x=>[x.id,x]));
const has=(f,e)=>Array.isArray(f?.accessEvents)&&f.accessEvents.includes(e);
export function ghostPermission(id,facts){
 if(facts?.registered!==true)return false;
 const g=actual.get(id);if(!g)return false;
 if(id==="ghost_raizalta")return facts.selectedHouse==="Raizalta";
 if(id==="ghost_archive")return has(facts,"orientation-first-year");
 if(id==="Q24")return has(facts,"coordination-service-routes");
 return true;
}
export function ghostSectorManifestations(sector,facts,plan=null){
 return catalog.filter(g=>g.sector===sector&&!g.legacy&&!g.planned&&ghostPermission(g.id,facts)&&
  (!g.room||plan?.accessible===true&&plan.rooms.some(r=>r.id===g.room&&!r.locked)));
}
export function validGhostObservations(value){
 return value===undefined||!!value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===2&&value.version===1&&Array.isArray(value.observed)&&value.observed.length>0&&value.observed.length<=actual.size&&
  value.observed.every(id=>actual.has(id))&&new Set(value.observed).size===value.observed.length;
}
export function ghostObservationsCoherent(value,facts){
 return validGhostObservations(value)&&(value===undefined||value.observed.every(id=>ghostPermission(id,facts)));
}
export function ghostObservationView(value){
 return validGhostObservations(value)?(value?.observed??[]).map(id=>{const g=actual.get(id);return {id,identity:g.identity,name:g.name,title:g.title??null,form:g.form,place:g.sector,account:g.message};}):[];
}
// The runtime caller must independently fetch this actor from the live model
// controller, not construct one from a quest flag or a static catalog.
export function observeGhost(value,facts,action){
 const unchanged={changed:false,observations:value};
 const g=actual.get(action?.actor?.id);
 if(action?.type!=="observe-ghost"||!g||g.sector!==action.room||g.identity!==action.actor.identity||g.form!==action.actor.form||
  !ghostPermission(g.id,facts)||!ghostObservationsCoherent(value,facts))return unchanged;
 return value?.observed.includes(g.id)?{...unchanged,message:g.message}:{changed:true,observations:{version:1,observed:[...(value?.observed??[]),g.id]},message:g.message};
}
