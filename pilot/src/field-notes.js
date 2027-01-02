// Optional Chapter 2 and 5 investigations. Actual actions, not automatic
// achievement for mere possession or visiting another sector.
const FRAGMENT_STEPS=Object.freeze(["guardian-page","architect-page","report"]);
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
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&[3,4].includes(Object.keys(record).length)&&Object.keys(record).every(k=>["version","catalog","greenhouses","fragments"].includes(k))&&record.version===1&&typeof record.catalog==="boolean"&&Array.isArray(record.greenhouses)&&record.greenhouses.length<=3&&record.greenhouses.every(id=>ids.includes(id))&&new Set(record.greenhouses).size===record.greenhouses.length&&(record.catalog||record.greenhouses.length>0||record.fragments?.length>0)&&(record.fragments===undefined||Array.isArray(record.fragments)&&record.fragments.length>=1&&record.fragments.length<=3&&record.fragments.every((id,i)=>id===FRAGMENT_STEPS[i]));
}
export const catalogEligible=(guardian,facts)=>guardian?.reported===true&&facts.registered===true&&facts.historyDone===true&&facts.architectPage===true&&facts.guardianPage===true;
export const gardenNotesEligible=(research,facts)=>facts.registered===true&&research?.night==="observed"&&facts.herbObservationDone===true&&research.runes?.includes("syl");
export const fragmentsEligible=(guardian,research,facts)=>catalogEligible(guardian,facts)&&research?.seal===true&&research?.reviewed===true&&research?.runes?.length===10;
export const fragmentsDone=r=>validFieldNotes(r)&&r?.fragments?.length===3;
export function fieldNotesCoherent(record,guardian,research,facts){
 return validFieldNotes(record)&&(record===undefined||(!record.catalog||catalogEligible(guardian,facts))&&(!record.greenhouses.length||gardenNotesEligible(research,facts))&&(record.fragments===undefined||fragmentsEligible(guardian,research,facts)));
}
export function salvageFieldNotes(record,guardian,research,facts){
 if(!record||typeof record!=="object"||record.version!==1)return undefined;
 const greenhouses=Array.isArray(record.greenhouses)?[...new Set(record.greenhouses.filter(id=>ids.includes(id)))]:[];
 const next={version:1,catalog:record.catalog===true&&catalogEligible(guardian,facts),greenhouses:gardenNotesEligible(research,facts)?greenhouses:[]};
 if(fragmentsEligible(guardian,research,facts)&&Array.isArray(record.fragments)&&record.fragments.length>=1&&record.fragments.length<=3&&record.fragments.every((id,i)=>id===FRAGMENT_STEPS[i]))next.fragments=[...record.fragments];
 return next.catalog||next.greenhouses.length||next.fragments?.length?next:undefined;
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
 return {catalogDone:record?.catalog===true,gardenRouteDone:record?.greenhouses.length===3,notes:[...(fragmentsDone(record)?[{title:"Fragmentos da fundação",place:"Galeria de Retratos / Ala Leste / Pátio",detail:"A Anotação da guardiã e a Folha dos primeiros arquitetos foram reconferidas nas origens e catalogadas com Elowen após a abertura do primeiro selo. Os documentos não comprovam autoria ou abertura dos sete selos restantes."}]:[]),...(record?.catalog?[catalogNote]:[]),...(record?.greenhouses??[]).map(id=>visitNotes[id])]};
}

const fragmentActors=Object.freeze([{id:"portrait",room:"hall",x:-26.6,z:-37.6,radius:1.8},{id:"discovery-archivists-chest",room:"hall",x:27.6,z:-46.6,radius:1.6},{id:"elowen",room:"court",x:0,z:-1.5,radius:2.2}]);
export function fragmentTarget(record){return fragmentActors[record?.fragments?.length??0]??null;}
export function fragmentAction(p,f,action,blocked){
 const r=p.fieldNotes,no={handled:false,changed:false,record:r},a=fragmentTarget(r),pos=action?.position;
 if(!a||!fragmentsEligible(p.guardian,p.research,f)||!fieldNotesCoherent(r,p.guardian,p.research,f)||action?.actor!==a.id||action.room!==a.room||![pos?.x,pos?.y,pos?.z].every(Number.isFinite)||Math.abs(pos.y)>.25||typeof blocked!=="function"||blocked(pos.x,pos.z)||Math.hypot(pos.x-a.x,pos.z-a.z)>a.radius)return no;
 // Elowen has an actual .57m square body plus .34m movement clearance.
 // Check the open approach up to its boundary, not through her own collider.
 const dist=Math.hypot(pos.x-a.x,pos.z-a.z),body=a.id==="elowen"?1.30:0,span=Math.max(0,dist-body),n=Math.max(1,Math.ceil(span/.12));for(let i=1;i<=n;i++){const t=dist===0?0:i/n*span/dist;if(blocked(pos.x+(a.x-pos.x)*t,pos.z+(a.z-pos.z)*t))return no;}
 const i=r?.fragments?.length??0,reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=(message)=>reply(message,{changed:true,record:{...(r??empty()),fragments:FRAGMENT_STEPS.slice(0,i+1)},completed:i===2});
 if(i===0){if(action.type!=="collect")return no;return change("Retrato da guardiã • A anotação foi revelada pela luz nesta galeria. Registre seu local de origem, sem atribuir-lhe a abertura do selo. Reconfronte a folha do baú da Ala Leste.");}
 if(i===1){if(action.type!=="collect")return no;return change("Baú dos arquivistas • A folha registra três marcas de mãos e os corredores que aproximam as casas. O documento original já está no grimório; não houve recompensa duplicada. Leve a comparação à Mestra Elowen.");}
 const choices=[{id:"authorship",label:"As duas páginas identificam os responsáveis pela abertura dos oito selos."},{id:"separate",label:"Catalogar separadamente as páginas, seu contexto e a abertura legítima do primeiro selo; deixar autoria e demais selos em aberto."},{id:"chronology",label:"Unir as duas páginas como relato datado da fundação e abertura."}];
 if(action.type==="collect")return reply("Elowen • Você reconferiu as duas origens e já vivenciou a abertura do primeiro selo. Como devemos organizar esses fragmentos da fundação?",{choices});
 if(action.type!=="answer"||!choices.some(c=>c.id===action.choice))return no;
 if(action.choice!=="separate")return reply("Elowen • Os registros não comprovam isso. Preserve a distinção entre as evidências.",{choices});
 return change("Elowen • Os fragmentos foram catalogados no caderno; o primeiro selo é uma conquista demonstrada, e os outros sete não foram abertos.");
}
