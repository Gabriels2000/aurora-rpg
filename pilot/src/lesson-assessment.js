// Independent evaluations should require interpretation, not a predictable
// answer position or an instructor announcing the next action.
// Overrides preserve the canonical question, stages, IDs and correct key.
const C={
 "y1_historia_01:4":{rumor:"Uma lembrança registrada por um ex-aluno muitos anos depois.",book:"Uma síntese historiográfica posterior sem indicar a data da fonte.",dated:"Um registro contemporâneo, datado e identificado."},
 "y1_historia_01:7":{first:"Dar preferência ao documento de autoria mais conhecida.",compare:"Comparar autoria, datas, procedência e contexto com outras fontes.",discard:"Registrar a data mais antiga como válida até encontrar outra fonte."},
 "y1_historia_02:7":{reason:"Visitante confirmado; atribuir a visita ao toque do sino.",verified:"Visitante confirmado; motivo em aberto.",erase:"Manter apenas um registro genérico de presença, sem identificar o visitante."},
 "y1_herbologia_02:7":{assume:"Registrar a forma provável da raiz como observação.",unknown:"Registrar folhas e caule; raiz não observada.",pull:"Solicitar abertura da bancada antes de registrar qualquer parte."},
 "y1_astronomia_01:4":{follow:"Mudar de ponto para tentar recuperar a referência celeste.",record:"Manter a referência terrestre e anotar a estrela não observada.",guess:"Reconstituir a posição a partir da última posição conhecida e marcá-la como observada."},
 "y1_musica_arcana_01:7":{faster:"Manter a ordem e corrigir apenas a duração da pausa.",reorder:"Revisar as posições 2 e 3 e colocar a pausa antes do destaque.",ignore:"Reordenar a primeira marca, mantendo o destaque na segunda posição."},
 "y1_criaturas_intro_01:7":{chase:"Prosseguir pela passagem para preservar a linha de observação.",pause:"Registrar a perda de visão e interromper a observação.",bond:"Estimar o comportamento da criatura a partir da última posição visível e registrá-lo como observado."},
 "y1_caligrafia_runica_03:7":{proof:"Registrar Vor como identificação confirmada, sem afirmar seu efeito.",possible:"Registrar a hipótese de Vor e o desgaste do traço.",overwrite:"Completar a marca na pedra com base no modelo do guia."},
 "y1_pocoes_03:7":{use:"Classificar pela etiqueta B, considerando a forma uma variação.",separate:"Separar a ficha e pedir conferência ao professor.",change:"Classificar pela forma e registrar a etiqueta como erro de catalogação."},
 "y1_transfiguracao_03:7":{guess:"Selecionar a ficha na posição ocupada pelo alvo antes da queda.",stop:"Suspender e pedir ao professor nova identificação.",both:"Aplicar a ambas e preservar como alvo a que corresponder ao modelo."},
 "y1_historia_03:7":{claim:"Registrar a atribuição como confirmada pelo relato.",hypothesis:"Registrar a atribuição como hipótese de autoria a verificar.",destroy:"Retirar o relato do registro por não ser prova material."},
 "y1_herbologia_03:7":{b:"Identificar Brumavinco pela serrilha e acrescentar uma nota de dúvida.",hold:"Registrar a folha serrilhada, sem confirmar a identidade.",pick:"Solicitar confirmação antes de registrar qualquer característica."},
 "y1_astronomia_02:7":{guess:"Usar o alto da folha como norte provisório e interpretar as marcas.",check:"Reorientar pela referência autorizada e conferir.",leave:"Interpretar primeiro as marcas e corrigir a orientação no final."},
 "y1_musica_arcana_02:7":{same:"Sim, porque a duração total e o número de pulsos coincidem.",different:"Não, a posição dos grupos é diferente.",audio:"Sim, se o intervalo da pausa tiver a mesma duração."},
 "y1_criaturas_intro_02:7":{move:"Reposicionar apenas o elemento mais próximo para tentar observar.",stop:"Não; registrar que a observação foi interrompida.",claim:"Registrar como observação completa com base no comportamento anterior."},
 "y1_caligrafia_runica_04:7":{force:"Completar o segmento no objeto após consultar o guia.",possible:"Registrar hipótese de Nym e segmento ilegível.",cast:"Identificar Nym como confirmado, deixando apenas seu efeito incerto."},
 "y1_pocoes_04:7":{yes:"Classificar provisoriamente pela cor, sem utilizar o conteúdo.",hold:"Conservar separado, sem classificação até a conferência.",test:"Comparar a reação do frasco com o exemplar de estudo."},
 "y1_transfiguracao_04:7":{guess:"Escolher o cartão B por ter a posição mais próxima do modelo.",pause:"Suspender até recuperar a identificação.",both:"Alterar ambos e usar a reversão para verificar qual era o alvo."},
 "y1_historia_04:7":{founder:"Atribuir as regras ao fundador mais associado a esse tema.",limited:"Registrar que o texto sugere regras coletivas; autoria incerta.",invent:"Situar a cópia no período das regras, sem identificar seu autor."},
 "y1_herbologia_04:7":{confirm:"Identificar a espécie pela aparência e marcar a etiqueta como ausente.",uncertain:"Registrar a flor observada, identidade a conferir.",take:"Comparar a flor por recolha de uma amostra antes do registro."},
 "y1_astronomia_03:7":{claim:"Registrar ausência de marcas naquela região.",unknown:"Registrar observação indisponível nesse setor.",clock:"Marcar a última posição conhecida como observada."},
 "y1_criaturas_intro_03:7":{touch:"Aproximar a mão lentamente, sem acordar a criatura.",observe:"Observar de longe, sem interferir.",own:"Aproximar-se até o alcance de toque, sem tocá-la."},
 "y1_caligrafia_runica_05:7":{certain:"Confirmar Thal pela base e pelo lado esquerdo.",hypothesis:"Registrar hipótese de Thal e traçado incompleto.",modify:"Completar a inscrição real com o modelo de Thal."}
};
export const isIndependentStage=stage=>stage?.phase==="Exercício individual"||stage?.phase==="Aplicação prática";
export function refineAssessment(lesson){
 return {...lesson,stages:lesson.stages.map((s,i)=>{
  const overrides=C[lesson.id+":"+i];
  return overrides?{...s,options:s.options.map(o=>({...o,label:overrides[o.id]??o.label}))}:s;
 })};
}
// Seed only presentation order, not correctness or save state. Vary by
// lesson, phase, step and attempt; stable over re-render and reload.
export function assessmentOptions(stage,lessonId,record){
 const options=stage.options.slice();
 if(!isIndependentStage(stage))return options;
 let h=2166136261;
 for(const c of lessonId+":"+record.stage+":"+record.step+":"+record.mistakes)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
 for(let i=options.length-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[options[i],options[j]]=[options[j],options[i]];}
 return options;
}
export const independentFeedback=stage=>stage.type==="sequence"?"Esta ação não corresponde a esta etapa. Reavalie o cenário e a ordem do procedimento.":"A resposta não explica completamente a situação. Reavalie as evidências e tente novamente.";
