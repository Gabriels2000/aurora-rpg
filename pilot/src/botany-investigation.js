// Year 1, chapter 5: a continuation of the existing Syl investigation.
// The visits use two real, already accessible greenhouse actors; nothing
// changes the plants, the seal, permissions, the clock, or item rewards.
const steps=Object.freeze([
  Object.freeze({id:"observe-herbs",note:Object.freeze({title:"Observação das ervas",place:"Estufa de Ervas",detail:"Caules e folhas estreitas visíveis; raiz não observada."}),actor:"greenhouse-2",question:"Estufa de Ervas • Observe as bancadas: caules e folhas estreitas aparecem acima dos vasos. O que a imagem permite registrar sem manipular a planta?",
    choices:Object.freeze([
      Object.freeze({id:"harvest",label:"Retirar folhas para tentar descobrir sua propriedade"}),
      Object.freeze({id:"visible-parts",label:"Registrar caules e folhas visíveis; raiz não observada"}),
      Object.freeze({id:"assume-name",label:"Atribuir um nome e uma propriedade sem consultar a ficha"})
    ]),correct:"visible-parts",success:"Observação registrada nas Crônicas. Procure agora a Estufa de Coleções, do outro lado da ponte, e compare o segundo conjunto."}),
  Object.freeze({id:"compare-collection",note:Object.freeze({title:"Comparação da coleção",place:"Estufa de Coleções",detail:"Flores compactas e contornos distintos; a causa da diferença não foi demonstrada."}),actor:"greenhouse-3",question:"Estufa de Coleções • Aqui os vasos exibem flores compactas e folhas dispostas de outro modo. Compare com os caules e folhas estreitas da Estufa de Ervas. O que a diferença demonstra?",
    choices:Object.freeze([
      Object.freeze({id:"same",label:"Que todos os espécimes pertencem à mesma espécie"}),
      Object.freeze({id:"magical-cause",label:"Que a runa causou a diferença entre as plantas"}),
      Object.freeze({id:"compare-visible",label:"Que o contorno e as partes visíveis diferem; a causa não foi demonstrada"})
    ]),correct:"compare-visible",success:"Comparação registrada. Volte à Estufa de Ervas, onde você já revelou Syl, para interpretar os registros juntos."}),
  Object.freeze({id:"verify-syl",note:Object.freeze({title:"Leitura contextual de Syl",place:"Estufa de Ervas",detail:"Syl significa vida vegetal. As observações contextualizam a pista, sem provar propriedade mágica."}),actor:"greenhouse-2",question:"Estufa de Ervas • O diário contém duas observações e o registro de Syl, cujo significado é vida vegetal. Qual conclusão podemos sustentar?",
    choices:Object.freeze([
      Object.freeze({id:"verified-context",label:"Syl se relaciona à vida vegetal; as observações contextualizam a pista, sem provar uma propriedade mágica"}),
      Object.freeze({id:"prove-power",label:"Syl permite colher e transformar qualquer planta"}),
      Object.freeze({id:"unlock",label:"A comparação abre uma nova ala ou selo automaticamente"})
    ]),correct:"verified-context",success:"Pista verificada: Syl, vida vegetal, foi contextualizada por duas observações de campo. As três missões de Ecos nas Estufas foram registradas; nenhuma nova ala ou magia foi concedida."})
]);
export const BOTANY_STEPS=steps;
export function validBotany(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&
    Object.keys(record).length===2&&record.version===1&&Array.isArray(record.evidence)&&
    record.evidence.length>=1&&record.evidence.length<=steps.length&&
    record.evidence.every((id,index)=>id===steps[index].id);
}
const ready=(research,facts)=>facts.registered===true&&facts.herbDone===true&&facts.herbObservationDone===true&&
  research?.night==="observed"&&research.reviewed===true&&research.runes?.includes("syl");
export function botanyCoherent(record,research,facts){
  return validBotany(record)&&(record===undefined||ready(research,facts));
}
export function botanyCount(record){return validBotany(record)?record?.evidence.length??0:0;}
export function botanyAction(record,research,facts,action){
  const unhandled={handled:false,changed:false,botany:record,message:""};
  if(!["greenhouse-2","greenhouse-3"].includes(action?.actor)||action.room!=="garden"||!facts.registered||
     research?.night!=="observed"||!research.runes?.includes("syl"))return unhandled;
  if(!validBotany(record)||!botanyCoherent(record,research,facts))return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,botany:record,message,...extra});
  if(!ready(research,facts))return respond("Ecos nas Estufas • Para conferir a evidência, conclua Partes de uma planta, a segunda aula de Herbologia, no Caderno de aulas ou com Florent na Estufa de Botânica.");
  const index=botanyCount(record),step=steps[index];
  if(!step)return respond("Ecos nas Estufas • Suas observações e a leitura contextual de Syl estão nas Crônicas. Nenhuma recompensa adicional será concedida.");
  if(action.actor!==step.actor)return respond(index===1?"A comparação seguinte é na Estufa de Coleções. Atravesse a ponte.":"Volte à Estufa de Ervas para a observação indicada nas Crônicas.");
  if(action.type==="interact")return respond(step.question,{choices:step.choices});
  if(action.type!=="answer"||!step.choices.some(c=>c.id===action.choice))return unhandled;
  if(action.choice!==step.correct)return respond("Ainda não: distinga o que viu do que supõe. Não manipule os espécimes nem atribua propriedades sem evidência. "+step.question,{choices:step.choices});
  return {...respond(step.success),changed:true,botany:{version:1,evidence:steps.slice(0,index+1).map(s=>s.id)},completed:index===steps.length-1};
}
