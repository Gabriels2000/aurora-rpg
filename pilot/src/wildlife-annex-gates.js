// Physical gates at the existing Mirante. Their stone/iron frames share
// the reserve's old perimeter collision, which prevents walking off a cliff.
export const WILDLIFE_GATES=Object.freeze([
 Object.freeze({id:"wildlife-reserve-gate",destination:"magical-wildlife-reserve",kind:"protected-garden-gate",label:"Ponte dos Refúgios · Reserva de Criaturas",x:-8.4,z:-60.35,wallZ:-62.05,radius:1.6,required:"y1_criaturas_intro_01"}),
 Object.freeze({id:"containment-greenhouse-gate",destination:"dangerous-greenhouse",kind:"protected-garden-gate",label:"Ponte da Contenção · Estufa Perigosa",x:8.4,z:-60.35,wallZ:-62.05,radius:1.6,required:"y1_herbologia_01",additional:"y1_defesa_mistica_01"})
]);
export const wildlifeGateById=id=>WILDLIFE_GATES.find(a=>a.id===id)??null;
