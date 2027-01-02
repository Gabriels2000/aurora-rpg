// Chapter 5.4: field observation and catalogue entry, not harvesting or
// identification of an unlabelled magical species. Existing Herbology evidence
// is the authority for the visible leaves and stems.
import {botanyCount,botanyCoherent} from "./botany-investigation.js";
import {greenhouseFixtureType} from "./lote8-greenhouse-model-art.js";
export const HERBARIUM_MISSION="y1_ch05_herbarium";
const specimen=Object.freeze({id:"herbs-observed-01",name:"Erva de folhas estreitas · espécime 01",part:"Caules e folhas visíveis; raiz não observada",location:"Estufa de Ervas"});
export const HERBARIUM_FIELDS=Object.freeze([
 {id:"name",label:"Nome de catálogo",options:[["unknown","Erva de folhas arredondadas · espécime 01"],[specimen.id,specimen.name],["collection","Erva de folhas estreitas · espécime 02"]],correct:specimen.id},
 {id:"part",label:"Parte observada",options:[["root","Caules e folhas visíveis; raiz observada"],["power","Flores e folhas visíveis; raiz não observada"],["visible",specimen.part]],correct:"visible"},
 {id:"location",label:"Local da observação",options:[["herbs",specimen.location],["collections","Estufa de Coleções"],["botany","Estufa de Botânica"]],correct:"herbs"}
]);
const expected=Object.freeze(Object.fromEntries(HERBARIUM_FIELDS.map(f=>[f.id,f.correct])));
export function herbariumEligible(progress,facts){return facts?.registered===true&&facts.herbDone===true&&facts.herbObservationDone===true&&botanyCount(progress?.botany)===3&&botanyCoherent(progress.botany,progress.research,facts);}
const clean=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
function validFields(x){return clean(x)&&Object.keys(x).length===3&&HERBARIUM_FIELDS.every(f=>x[f.id]===f.correct);}
export function validHerbarium(r){
 return r===undefined||clean(r)&&r.version===1&&r.specimen===specimen.id&&(
 r.stage==="observed"&&Object.keys(r).length===3||["draft","registered"].includes(r.stage)&&Object.keys(r).length===4&&validFields(r.fields));
}
export function herbariumCoherent(r,p,facts){return validHerbarium(r)&&(r===undefined||herbariumEligible(p,facts));}
export function salvageHerbarium(r,p,facts){return r&&herbariumCoherent(r,p,facts)?{...r,...(r.fields?{fields:{...r.fields}}:{})}:undefined;}
export const herbariumDone=r=>validHerbarium(r)&&r?.stage==="registered";
export function herbariumEntry(r){return herbariumDone(r)?{title:specimen.name,place:specimen.location,detail:specimen.part+". Identificação taxonômica e propriedades não verificadas. Ficha de observação conferida; nenhuma amostra recolhida."}:null;}
// Derive interaction points from the actual existing fixture transforms.
// No hardcoded new room, no collision or render change.
export function herbariumActors(planters,blocked){
 const definitions=[["herbarium-observe","herb-trough","Observar erva da calha"],["herbarium-desk","herb-preparation","Herbário · bancada de fichas"]],out=[];
 for(const [id,type,label] of definitions){
  const p=planters.find(p=>greenhouseFixtureType(p)===type&&(type!=="herb-trough"||p.side===1&&p.z> -2));if(!p)continue;
  // Existing central aisle side of the fixture, 1.4m from its center.
  const x=p.x-p.side*1.45,z=p.z;
  if(blocked(x,z))continue;
  out.push(Object.freeze({id,label,x,z,radius:1.05,approach:true,room:"garden",kind:"herbarium",fixture:type,message:label}));
 }
 return Object.freeze(out);
}
export function herbariumAction(r,progress,facts,action,actors,blocked){
 const unchanged={handled:false,changed:false,record:r},a=actors.find(a=>a.id===action?.actor),pos=action?.position;
 if(!a||action.room!=="garden"||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||!Number.isFinite(pos?.y)||Math.abs(pos.y)>.25||Math.hypot(pos.x-a.x,pos.z-a.z)>a.radius||blocked(pos.x,pos.z))return unchanged;
 // The approach itself must stay visible/reachable; no form from the rear of a wall.
 const steps=Math.max(1,Math.ceil(Math.hypot(pos.x-a.x,pos.z-a.z)/.1));
 for(let i=0;i<=steps;i++)if(blocked(pos.x+(a.x-pos.x)*i/steps,pos.z+(a.z-pos.z)*i/steps))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!herbariumEligible(progress,facts))return reply("Herbário de consulta • Conclua Partes de uma planta e as três observações dos Ecos nas Estufas. Sem isso não há espécime a catalogar.");
 if(!herbariumCoherent(r,progress,facts))return unchanged;
 if(herbariumDone(r))return reply("Ficha aceita no Herbário. A observação já está registrada.");
 if(a.id==="herbarium-observe"){
  if(action.type!=="interact")return unchanged;
  if(r)return reply("O espécime já foi examinado. A bancada de fichas da Estufa de Ervas permite retomar o registro.");
  return reply("Observe a placa 01 e a calha: compare a largura das folhas com o comprimento e veja o que emerge acima do solo. Nenhuma raiz foi examinada. Siga até a bancada de preparação para registrar sua própria observação.",{changed:true,record:{version:1,specimen:specimen.id,stage:"observed"}});
 }
 if(!r)return reply("Antes de preencher a ficha, examine presencialmente a calha de ervas ao lado.");
 if(r.stage==="draft"){
  if(action.type==="confirm")return reply("Ficha aceita. A observação pode ser pesquisada no Herbário do Grimório, sem conceder planta, propriedade ou habilidade.",{changed:true,completed:true,record:{...r,stage:"registered"}});
  if(action.type==="revise")return reply("Revise os campos antes de confirmar.",{form:true,changed:true,record:{version:1,specimen:r.specimen,stage:"observed"}});
  if(action.type==="interact")return reply("Revise a ficha antes de registrá-la definitivamente.",{review:true,fields:r.fields});
  return unchanged;
 }
 if(action.type==="interact")return reply("Catalogar é deixar alguém repetir sua observação. Escolha nome descritivo, parte visível e local.",{form:true});
 if(action.type!=="submit")return unchanged;
 if(!validFields(action.fields))return reply("A ficha ainda não corresponde inteiramente à observação. Volte à calha se precisar e revise os três campos.",{form:true,values:action.fields});
 return reply("Ficha preparada. Confira o nome, parte e estufa antes de aceitar.",{review:true,fields:{...expected},changed:true,record:{version:1,specimen:specimen.id,stage:"draft",fields:{...expected}}});
}
