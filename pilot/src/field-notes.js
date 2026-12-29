// Optional Chapter 2 and 5 investigations. Actual actions, not automatic
// achievement for mere possession or visiting another sector.
const ids=["greenhouse-1","greenhouse-2","greenhouse-3"];
export const CATALOG_CHOICES=Object.freeze([
 {id:"certainty",label:"As duas páginas provam, sem dúvida, toda a fundação."},
 {id:"sources",label:"Registrar origens distintas, autoria a verificar e comparar sem concluir."},
 {id:"merge",label:"Juntar as páginas como se fossem um único documento."}
]);
const visitNotes=Object.freeze({
 "greenhouse-1":{title:"Estufa de Botânica",place:"Jardins · ala oeste",detail:"Observação presencial das bancadas de mudas. A ponte leste leva à Estufa de Ervas."},
 "greenhouse-2":{title:"Estufa de Ervas",place:"Jardins · centro",detail:"Observação presencial das fileiras de vasos. As duas pontes conectam Botânica e Coleções."},
 "greenhouse-3":{title:"Estufa de Coleções",place:"Jardins · ala leste",detail:"Observação presencial das coleções de habitats. A ponte oeste retorna à Estufa de Ervas."}
});
const catalogNote={title:"Notas de procedência",place:"Galeria de Retratos e Estátuas",detail:"Folha dos primeiros arquitetos: encontrada no baú da Ala Leste. Anotação da guardiã: revelada por Lumen no relevo da Galeria. Ambas são pistas; autoria, data e contexto devem ser verificados separadamente."};
const empty=()=>({version:1,catalog:false,greenhouses:[]});
export function validFieldNotes(record){
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===3&&record.version===1&&typeof record.catalog==="boolean"&&Array.isArray(record.greenhouses)&&record.greenhouses.length<=3&&record.greenhouses.every(id=>ids.includes(id))&&new Set(record.greenhouses).size===record.greenhouses.length&&(record.catalog||record.greenhouses.length>0);
}
export const catalogEligible=(guardian,facts)=>guardian?.reported===true&&facts.registered===true&&facts.historyDone===true&&facts.architectPage===true&&facts.guardianPage===true;
export const gardenNotesEligible=(research,facts)=>facts.registered===true&&research?.night==="observed"&&facts.herbObservationDone===true&&research.runes?.includes("syl");
export function fieldNotesCoherent(record,guardian,research,facts){
 return validFieldNotes(record)&&(record===undefined||(!record.catalog||catalogEligible(guardian,facts))&&(!record.greenhouses.length||gardenNotesEligible(research,facts)));
}
export function salvageFieldNotes(record,guardian,research,facts){
 if(!record||typeof record!=="object"||record.version!==1)return undefined;
 const greenhouses=Array.isArray(record.greenhouses)?[...new Set(record.greenhouses.filter(id=>ids.includes(id)))]:[];
 const next={version:1,catalog:record.catalog===true&&catalogEligible(guardian,facts),greenhouses:gardenNotesEligible(research,facts)?greenhouses:[]};
 return next.catalog||next.greenhouses.length?next:undefined;
}
export function fieldNotesAction(record,guardian,research,facts,action){
 const unchanged={handled:false,changed:false,record};
 if(!fieldNotesCoherent(record,guardian,research,facts))return unchanged;
 const current=record??empty();
 if(action?.room==="hall"&&action.actor==="portrait"&&action.type==="catalog"){
  if(!catalogEligible(guardian,facts))return unchanged;
  if(current.catalog)return {...unchanged,handled:true,message:"A procedência das duas páginas já consta do grimório."};
  if(action.choice!=="sources")return {...unchanged,handled:true,choices:CATALOG_CHOICES,message:action.choice?"Não una as fontes nem transforme hipótese em certeza. Cada registro possui uma origem própria.":"Retrato da guardiã • Você trouxe as duas páginas. Como documentará a procedência de cada uma?"};
  return {handled:true,changed:true,record:{...current,catalog:true},completed:true,message:"Notas de procedência registradas no grimório. As duas páginas permanecem evidências distintas; nenhum novo segredo foi revelado."};
 }
 if(action?.type==="observe"&&action.room==="garden"&&ids.includes(action.actor)&&gardenNotesEligible(research,facts)){
  if(current.greenhouses.includes(action.actor))return {...unchanged,handled:true};
  const greenhouses=[...current.greenhouses,action.actor],completed=greenhouses.length===3;
  return {handled:true,changed:true,record:{...current,greenhouses},completed,message:completed?"O caminho das três estufas foi documentado no grimório.":"Caderno de campo: "+visitNotes[action.actor].title+" registrada ("+greenhouses.length+"/3)."};
 }
 return unchanged;
}
export function fieldNotesView(record){
 return {catalogDone:record?.catalog===true,gardenRouteDone:record?.greenhouses.length===3,notes:[...(record?.catalog?[catalogNote]:[]),...(record?.greenhouses??[]).map(id=>visitNotes[id])]};
}
