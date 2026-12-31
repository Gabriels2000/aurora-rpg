// Original environmental applications of already mastered first-year
// spells. Observation only: no new abilities, currencies, keys or permissions.
const F=Object.freeze;
function target(id,spell,name,label,room,place,x,z,tx,ty,tz,yaw,detail,clue,response,requires=[]){
 return F({id,spell,name,label,room,place,x,z,radius:1.18,approach:true,kind:"castle-magic",
   target:F({x:tx,y:ty,z:tz}),yaw,detail,clue,response,requires:F(requires)});
}
export const CASTLE_MAGIC_TARGETS=F([
 target("castle-ventus-vane","ventus","Ventus","Mostrador dos ventos","hall","Galeria de Clubes",
  30.85,-55.8,31.78,1.48,-55.8,-Math.PI/2,
  "O ar girou o mostrador e elevou a lâmina que ocultava sua marca de montagem. O artesão deixou um símbolo de três correntes convergentes.",
  "Uma pequena roda de pás está ligada a uma cobertura articulada. O eixo responde ao ar, não à força sobre a lâmina.",
  "A corrente de ar gira as pás. O mostrador eleva a cobertura e revela uma marca de montagem."),
 target("castle-motus-plaque","motus","Motus","Placa sobre trilho","hall","Galeria da Taça das Casas",
  -31.4,-57.8,-31.4,1.04,-58.48,0,
  "Um deslocamento leve fez a placa deslizar no trilho. Sob ela havia uma marca de encaixe, usada para reposicionar a peça durante a manutenção.",
  "A placa é leve e está presa a um trilho curto. Não é uma porta nem uma fechadura: há um pequeno espaço vazio à direita.",
  "A placa desliza pelo trilho até a marca de parada. Uma gravação de encaixe aparece."),
 target("castle-aqua-gauge","aqua","Aqua Minor","Recipiente de aferição","garden","Pátio da Fonte",
  -2.40,-22.6,-3.02,.75,-22.6,Math.PI/2,
  "A pequena quantidade de água elevou a boia até a marca do recipiente. O desenho registra a posição de referência dos instrumentos do pátio.",
  "Junto à fonte há um pequeno recipiente vazio com uma boia e uma marca de referência. Não é necessário alterar a fonte inteira.",
  "O recipiente recebe água. A boia sobe e alinha seu símbolo à marca de aferição."),
 target("castle-refectio-reading-disc","refectio_minor","Refectio Minor","Rosácea de leitura fragmentada","hall","Salão de Convivência",
  44.75,-37.1,45.65,.99,-37.1,-Math.PI/2,
  "Os três fragmentos da pequena rosácea do salão voltaram a formar seu disco. A marca é uma referência de conservação dos instrumentos de leitura, não uma chave.",
  "Sobre a mesa há três bordas complementares de uma rosácea inanimada. A ficha de conservação autoriza reparar somente o pequeno disco.",
  "As três partes se alinham e reconstroem a rosácea sobre sua bandeja."),
 target("castle-aeris-calibration","aeris_levitas","Aeris Levitas","Aferidor de leveza","hall","Galeria de Clubes",
  39.72,-55.9,40.65,.99,-55.9,-Math.PI/2,
  "A ficha leve subiu até o limite do aferidor e retornou à base. O marcador mecânico conserva o registro da altura verificada; nenhum acesso foi liberado.",
  "O clube deixou uma ficha inanimada numa pequena armação de aferição. Eleve apenas a ficha correspondente ao limite marcado e observe seu retorno.",
  "A ficha eleva-se até o limite de aferição, aciona o marcador de registro e retorna à base."),
 target("castle-flamma-club-disc","flamma_minor","Flamma Minor","Mostrador arcano de bancada","hall","Galeria de Clubes",
  45.4,-56.45,44.20,.99,-56.45,Math.PI/2,
  "O mostrador didático registrou uma resposta arcana dourada. A observação não altera temperatura real de materiais, objetos próximos nem acessos.",
  "A placa didática autorizada do clube contém um indicador fictício de cor. Observe apenas a resposta arcana da placa; nenhuma chama ou calor é produzido no ambiente.",
  "O indicador âmbar da placa ocupa o campo marcado e registra a resposta arcana."),
 target("castle-sphaera-club-model","sphaera","Sphaera","Modelo esférico de aferição","hall","Galeria de Clubes",
  43.87,-50.77,44.94,.99,-50.77,-Math.PI/2,
  "O modelo didático manteve a forma esférica regular dentro de sua base. O registro é apenas de geometria observada, não uma transformação de objetos livres.",
  "Um modelo didático inanimado foi deixado no suporte de aferição. Sua forma é irregular: estabilize exclusivamente esse modelo autorizado.",
  "As proporções do modelo se ajustam gradualmente até formar uma esfera estável."),
 target("castle-custodia-reading-plate","custodia_minor","Custodia Minor","Placa demonstrativa de conservação","hall","Salão de Convivência",
  49.1,-37.2,48.10,.99,-37.2,Math.PI/2,
  "A película arcana temporária protegeu a placa demonstrativa de seu próprio pulso fictício. O marcador conserva a observação, mas a película desapareceu: não protege pessoas, portas ou travessias.",
  "A placa de conservação é um instrumento didático autorizado. Sua pequena ficha de teste simula um pulso arcano contido no suporte. Não há proteção sobre o personagem.",
  "A película temporária surge, a ficha de teste retorna e o marcador da placa registra a observação."),
 target("castle-motus-balance","motus","Motus","Comparador de contrapesos","hall","Salão de Convivência",
  47.8,-34.35,47.8,.99,-33.50,0,
  "O contrapeso deslizou até a referência e nivelou o pequeno braço de comparação. A observação relaciona o encaixe da placa móvel e a conservação da rosácea. Nenhuma peça saiu da bancada.",
  "O mecanismo compara a posição de duas massas didáticas, sem mudar os pesos. Consulte a Placa sobre trilho e a Rosácea de leitura fragmentada antes de ajustar o contrapeso.",
  "O contrapeso desliza e o braço inclinado se nivela. O desenho revela a marca de equilíbrio da bancada.",["castle-motus-plaque","castle-refectio-reading-disc"])
]);
export const castleMagicTarget=id=>CASTLE_MAGIC_TARGETS.find(t=>t.id===id)??null;
export function validCastleMagic(record){
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&
 Array.isArray(record.completed)&&record.completed.length>0&&record.completed.length<=CASTLE_MAGIC_TARGETS.length&&new Set(record.completed).size===record.completed.length&&record.completed.every((id,i)=>{const t=castleMagicTarget(id);return t&&t.requires.every(req=>record.completed.indexOf(req)>=0&&record.completed.indexOf(req)<i);});
}
const mastered=(spell,practice,facts)=>facts?.registered===true&&facts?.light===true&&facts.accessEvents?.includes("orientation-first-year")===true&&facts.practiceLessons?.includes(spell)===true&&practice?.completed?.includes(spell)===true;
export function castleMagicCoherent(record,practice,facts){
 return validCastleMagic(record)&&(record===undefined||record.completed.every(id=>mastered(castleMagicTarget(id).spell,practice,facts)));
}
export function salvageCastleMagic(record,practice,facts){
 const completed=[];
 if(record?.version===1&&Array.isArray(record.completed))for(const id of new Set(record.completed)){const t=castleMagicTarget(id);if(t&&mastered(t.spell,practice,facts)&&t.requires.every(req=>completed.includes(req)))completed.push(id);}
 return completed.length?{version:1,completed}:undefined;
}
export const castleMagicNotes=record=>validCastleMagic(record)?CASTLE_MAGIC_TARGETS.filter(t=>record?.completed.includes(t.id)).map(t=>({title:t.label,place:t.place,detail:t.detail})):[];
export const castleMagicAtlasRecords=record=>validCastleMagic(record)?CASTLE_MAGIC_TARGETS.filter(t=>record?.completed.includes(t.id)).map(t=>({id:t.id,sector:t.room,label:t.label,x:t.x,z:t.z,type:"Aplicação mágica registrada"})):[];
// Output is computed transactionally. Caller must independently preflight
// reachability and line of sight against the live sector before saving.
export function castleMagicAction(record,practice,facts,action){
 const t=castleMagicTarget(action?.actor);
 if(!t||t.room!==action.room)return {handled:false,changed:false,record,message:""};
 const respond=(message,extra={})=>({handled:true,changed:false,record,message,...extra});
 if(!castleMagicCoherent(record,practice,facts))return respond("O registro de observações precisa ser recuperado.");
 if(!facts?.registered||!facts.light)return respond("Observe este objeto após concluir a chegada à Academia.");
 const p=action.position;
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(p.y)||Math.abs(p.y)>.25||Math.hypot(p.x-t.x,p.z-t.z)>t.radius+.08)return respond("Aproxime-se do objeto pelo corredor autorizado.");
 if(!t.requires.every(id=>record?.completed.includes(id)))return respond(t.clue+" Registre as duas observações antes do desafio de síntese.");
 if(action.type==="interact"){
  if(record?.completed.includes(t.id))return respond(t.detail+" Observação já registrada no grimório.");
  return respond(t.clue+(mastered(t.spell,practice,facts)?" Use "+t.name+" no suporte.":" Aprenda e demonstre o feitiço correspondente antes de tentar."));
 }
 if(action.type!=="cast")return respond("Observe o objeto e escolha o feitiço apropriado.");
 if(action.spell!==t.spell)return respond("Este efeito não corresponde à função do objeto. "+t.clue);
 if(!mastered(t.spell,practice,facts))return respond(t.name+" ainda não foi dominado. Conclua sua aula e a aplicação supervisionada.");
 if(record?.completed.includes(t.id))return respond(t.detail+" Observação já registrada; nenhuma recompensa adicional.",{target:t});
 return {handled:true,changed:true,record:{version:1,completed:[...(record?.completed??[]),t.id]},message:t.response+" Observação registrada no grimório e no atlas.",cast:t.spell,target:t};
}
