import {POTION_LATE,POTION_LATE_IDS,potionLateVisual} from "./potion-late-lessons.js";
import {POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,POTION_S2_IDS} from "./potion-more-lessons.js";
export {POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,POTION_S2_IDS};
import {POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID} from "./potion-continuation.js";
export {POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID};
// Year-one physical practicum from the existing fictional lesson y1_pocoes_01.
// These are invented symbols, not a chemical recipe or real substances.
export const POTION_LESSON_ID="y1_pocoes_01";
export const POTION_MEASURES_ID="y1_pocoes_02";
export const POTION_IDENTIFY_ID="y1_pocoes_03";
export const POTION_LAVENDER_ID="y1_pocoes_04";
export const POTION_ROOM="laboratorio_de_pocoes";
export const POTION_SECTOR="academic-floor-5";
export const POTION_TOTAL=6;
export const POTION_ACTORS=Object.freeze({
 card:"potion-lab-card",a:"potion-lab-orvalina",b:"potion-lab-bruma",decoy:"potion-lab-unknown",pot:"potion-lab-cauldron",gauge:"potion-lab-gauge"
});
const actions=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge]);
const descriptions=Object.freeze([
 "Leia a ficha de segurança na bancada de registro.",
 "Leve o frasco didático A até o caldeirão.",
 "Deposite o símbolo de Orvalina no caldeirão de treinamento.",
 "Localize o frasco correspondente a Fio de Bruma.",
 "Deposite o símbolo de Bruma no mesmo caldeirão.",
 "Confira o anel azul no instrumento de estabilidade."
]);
const success=Object.freeze([
 "Ficha de treinamento conferida: a mistura-luz exige A, depois B e o anel azul. Use os materiais identificados nas bancadas; não escolha o frasco desconhecido. É magia fictícia, não uma receita real.",
 "Orvalina A identificada e recolhida para este exercício. Leve o frasco ao caldeirão de treinamento.",
 "Orvalina depositada. Observe a mudança suave da superfície. Procure o segundo símbolo na outra bancada.",
 "Fio de Bruma identificado e recolhido. Leve-o de volta ao mesmo caldeirão.",
 "Mistura-luz reagiu. Observe o anel azul do instrumento antes de registrar a prática.",
 "Mistura-luz estável: a verificação prática foi registrada no grimório. Nenhuma receita real, feitiço ou aula completa foi concedida."
]);
// A distinct apparatus exercise reuses the authorized four bench anchors.
// Unit marks A/B are invented symbols, never real ingredient quantities.
export const POTION_MEASURE_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card,POTION_ACTORS.pot]);
export const POTION_MEASURE_TOTAL=POTION_MEASURE_ACTIONS.length;
const measureText=[
 "Leia o cartão da medição na bandeja.", "Selecione a escala A na bancada marcada.", "Ajuste o indicador da escala A.", "Continue ajustando até a marca do cartão.", "Compare a posição do indicador com as marcas da régua.", "Observe o medidor e registre o valor no instrumento.", "Transfira a ficha registrada à bandeja.", "Selecione uma ficha nova na bancada B.", "Ajuste o indicador da escala B.", "Compare a escala com o segundo cartão.", "Confira a marca observada no instrumento.", "Transfira a segunda ficha à bandeja de registro.", "Retorne ao medidor e devolva o utensílio à posição de repouso."
];
const measureSuccess=[
 "Cartão didático: três marcas da escala A; depois duas marcas da escala B, em fichas separadas. Cada toque no medidor desloca uma marca; observe a régua.", "Escala A selecionada. Indicador na posição inicial.", "Indicador avançou uma marca A.", "Indicador avançou uma marca A.", "Indicador chegou à última marca solicitada. Confira o instrumento.", "Medida A conferida; leve o registro à bandeja.", "Ficha A arquivada. Escolha uma ficha B nova.", "Escala B selecionada. Indicador zerado para a nova ficha.", "Indicador avançou uma marca B.", "Marca B ajustada. Observe o instrumento.", "Medida B conferida; leve seu registro até a bandeja.", "Duas fichas arquivadas separadamente. Ainda falta deixar a bancada em repouso.", "Medidas verificadas e utensílio devolvido. A bancada está pronta para outro estudante; retorne à avaliação de Ashcombe."
];
// Identification compares the canonical circle/O, diamond/B and deliberately
// conflicting circle/B study labels; all bottles stay sealed and inanimate.
export const POTION_IDENTIFY_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.decoy,POTION_ACTORS.card]);
export const POTION_IDENTIFY_TOTAL=POTION_IDENTIFY_ACTIONS.length;
const identifyText=["Leia o índice de classificação na mesa.","Procure a ficha com círculo azul e etiqueta O.","Leve o frasco fechado ao suporte de classificação.","Compare a forma e a etiqueta com o índice no instrumento.","Recolha o frasco conferido.","Devolva-o à bancada de origem.","Procure o losango cinza com etiqueta B.","Leve o segundo frasco fechado ao suporte.","Confira forma e etiqueta no instrumento.","Recolha-o após a conferência.","Devolva o frasco à bancada original.","Examine o exemplar de sinais divergentes.","Leve-o exclusivamente à bandeja separada de conferência."];
const identifySuccess=["Índice: círculo azul + O identifica Orvalina; losango cinza + B identifica Bruma. A forma e a etiqueta devem concordar. Não abra os recipientes.","Exemplar com círculo azul e O recolhido. Compare ambos os sinais na bancada de classificação.","Frasco fechado encaixado no suporte. Verifique o índice no instrumento.","Círculo azul e O correspondem à Orvalina. Recolha o exemplar e conserve a identificação.","Orvalina conferida em mãos.","Orvalina devolvida, sem mistura.","Exemplar com losango cinza e B recolhido.","Bruma fechada no suporte. Compare a identificação.","Losango cinza e B correspondem à Bruma. Recolha o exemplar.","Bruma conferida em mãos.","Bruma devolvida, sem mistura.","Este exemplar mostra círculo azul mas etiqueta B. Conserve-o fechado, isolado dos confirmados, na bandeja de conferência.","Orvalina e Bruma identificadas e devolvidas; exemplar divergente separado para Ashcombe. Retorne à avaliação."];
// Lavanda Lunar: fictional sealed study replica, not a potion preparation.
export const POTION_LAVENDER_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.card]);
export const POTION_LAVENDER_TOTAL=POTION_LAVENDER_ACTIONS.length;
const lavenderText=["Leia a ficha de referência da Lavanda Lunar.","Compare os símbolos das réplicas fechadas; procure o crescente.","Leve a réplica identificada até o suporte de comparação.","Consulte a propriedade descrita no índice, não a cor do recipiente.","Selecione a ficha de propriedade que o índice sustenta.","Recolha o exemplar fechado.","Devolva a réplica à bancada de origem.","Guarde a ficha de estudo na bandeja de registro."];
const lavenderSuccess=["Ficha de estudo: a Lavanda Lunar é indicada pelo crescente. Compare a réplica com o índice; a propriedade é uma classificação curricular fictícia, não uma promessa de efeito.","Crescente correspondente à ficha da Lavanda Lunar. Transporte a réplica fechada.","Réplica no suporte de comparação. A cor do recipiente não demonstra propriedades.","Índice curricular: Infusão Calmante de Lavanda Lunar; propriedade estudada: calmante. Não é receita nem autorização de preparo.","Registro de propriedade calmante sustentado pelo índice. O recipiente permanece fechado.","Leve a réplica de volta à bancada.","Réplica devolvida; nenhuma mistura foi preparada.","Ficha de propriedade arquivada. A avaliação de Ashcombe está disponível; nenhuma receita ou efeito foi concedido."];
export const POTION_PHYSICAL_IDS=Object.freeze([POTION_LESSON_ID,POTION_MEASURES_ID,POTION_IDENTIFY_ID,POTION_LAVENDER_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,...POTION_S2_IDS]);
export const POTION_SOLAR_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.card]);
export const POTION_ORDER_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.card]);
const solarText=["Consulte o cartão de referência da Margarida Solar.","Procure a réplica lacrada com disco.","Leve-a ao suporte de observação.","Consulte o índice e distinga identidade de efeito arcano.","Escolha a ficha que conserva apenas a evidência observada.","Recolha a réplica de estudo.","Devolva o exemplar à bancada de origem.","Arquive a ficha de observações."];
const solarSuccess=["O índice didático identifica Margarida Solar por disco. A propriedade arcana específica não é documentada nesta ficha.","Disco correspondente ao índice; transporte o exemplar lacrado.","Réplica no suporte; nenhuma substância foi aberta.","Identidade confirmada. Símbolo observado: disco. Propriedade arcana específica em aberto; não inferir pelo nome ou cor.","Registro aceito: identidade confirmada e efeito específico não documentado.","Recolha a réplica fechada.","Réplica devolvida, sem mistura.","Ficha observacional arquivada. Retorne à avaliação; nenhuma receita ou propriedade não documentada foi aprendida."];
const orderText=["Leia o cartão de ordem no suporte.","Recolha a réplica fechada marcada A.","Posicione A no primeiro espaço.","Recolha B sem abrir os recipientes.","Posicione B no segundo espaço, separado de A.","Confira a ordem no instrumento.","Recolha B após a conferência.","Devolva B à bancada de origem.","Recolha A após a conferência.","Devolva A à bancada de origem.","Arquive a sequência verificada."];
const orderSuccess=["Cartão abstrato: A → B, dois suportes separados, sem mistura.","Cartão A com seu recipiente de treino fechado recolhido.","A posicionado no primeiro suporte.","Cartão B recolhido; A fica no lugar.","B no segundo suporte. Os recipientes permanecem fechados e separados.","Sequência A → B verificada. Recolha B primeiro para liberar os suportes.","B recolhido.","B devolvido.","A recolhido.","A devolvido; ambos os suportes vazios.","Sequência didática arquivada. Retorne a Ashcombe para a avaliação."];
export const POTION_MIX_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card]);
export const POTION_TIME_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.b,POTION_ACTORS.b,POTION_ACTORS.gauge,POTION_ACTORS.card]);
const mixText=["Leia o cartão do modelo de luz.","Acione o simulador fechado.","Observe a distribuição e acione a circulação.","Compare a distribuição e ajuste o modelo de luz.","Confira no instrumento se o padrão corresponde ao cartão.","Arquive a observação."];
const mixSuccess=["Modelo fechado: observe o padrão de luz e confirme a uniformidade no indicador. Nenhuma substância será utilizada.","Motes de luz dispersos; a distribuição ainda não corresponde ao modelo.","Os motes se reorganizaram. Compare o padrão antes de registrar.","O modelo mostra distribuição uniforme; confira o instrumento.","Padrão didático conferido. Não implica aprender receita ou efeito.","Ficha de consistência arquivada. Retorne a Ashcombe."];
const timeText=["Leia o cartão de referência dos dois marcadores.","Mova o seletor simbólico da faixa.","Compare o seletor ao cartão de faixa.","Confira a faixa no instrumento.","Acione uma marca no contador de ciclos.","Acione a marca restante do contador didático.","Confira ambos os marcadores no instrumento.","Arquive o registro dos dois indicadores."];
const timeSuccess=["Cartão de treinamento: faixa azul e dois marcos de ciclo abstratos. Não são temperatura nem tempo reais.","Seletor simbólico avançou; compare com a faixa indicada.","Faixa azul selecionada; a marca não significa calor.","Faixa conferida. Passe ao contador didático independente.","Primeiro marco simbólico registrado; nenhum tempo real de espera.","Segundo marco simbólico registrado; consulte a comparação.","Os dois indicadores correspondem ao cartão. Nenhum preparo autorizado.","Registro físico arquivado e instrumentos em repouso. Retorne a Ashcombe."];
export const POTION_INFUSION_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.card]);
export const POTION_GLOW_ACTIONS=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.card]);
const infusionText=["Leia a ficha do repertório da Lavanda Lunar.","Procure a réplica lacrada com crescente.","Leve a réplica ao suporte de demonstração.","Acione o modelo visual fechado.","Observe o padrão suave dos motes e confira o indicador.","Desative o modelo e recolha a réplica.","Devolva o exemplar lacrado à bancada.","Arquive a observação curricular."];
const infusionSuccess=["Repertório: Infusão Calmante de Lavanda Lunar; a propriedade é representada por luz em movimento suave, não por uso em seres vivos.","Crescente conferido. Transporte a réplica fechada.","Réplica no suporte. Nenhuma substância será utilizada.","O simulador mostra motes de luz em movimento suave. Observe sem tocar nos recipientes.","Padrão visual conferido. Nenhum efeito pessoal ou receita foi demonstrado.","Modelo desligado; recolha a réplica lacrada.","Exemplar devolvido.","Observação arquivada. Retorne a Ashcombe para avaliação."];
const glowText=["Leia a ficha de Brilho Suave e confira o alvo inanimado.","Escolha a réplica genérica marcada para brilho.","Leve a réplica fechada ao suporte.","Acione a demonstração no anel autorizado.","Compare a emissão suave do anel com o modelo.","Desative a emissão e confirme repouso.","Recolha a réplica fechada.","Devolva o exemplar à bancada.","Arquive a observação do brilho localizado."];
const glowSuccess=["Ficha de estudo: Poção de Brilho Suave. A réplica demonstra somente emissão localizada no anel; nenhuma fórmula ou ingrediente é revelado.","Réplica genérica de brilho recolhida. Mantenha-a fechada.","Réplica no suporte de demonstração.","O anel emite brilho suave exclusivamente visual. Confira o alvo.","Emissão do anel comparada ao modelo. Não representa aplicação autorizada em outros objetos.","Anel em repouso, emissão desligada.","Réplica recolhida.","Exemplar devolvido.","Observação do brilho e retorno ao repouso arquivados. Retorne a Ashcombe."];
const newPractice={
 [POTION_CLEAN_ID]:{key:"cleanStep",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.card],messages:["Leia a ficha de Limpeza Encantada.","Recolha a réplica lacrada A.","Coloque a réplica no suporte.","Observe o marcador turvo do modelo.","Acione a demonstração autorizada.","Confira a superfície que se tornou translúcida.","Desligue e recolha a réplica.","Devolva a réplica lacrada.","Arquive a mudança observada."]},
 [POTION_HYGIENE_ID]:{key:"hygieneStep",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.card],messages:["Leia o cartão dos dois utensílios.","Selecione o utensílio A.","Acione o primeiro ciclo didático.","Confira o indicador A.","Recolha A verificado.","Devolva A.","Selecione B sem assumir seu estado.","Acione o segundo ciclo.","Confira o indicador B.","Recolha B verificado.","Devolva B.","Registre ambos os estados."]},
 [POTION_RECIPE_ID]:{key:"recipeStep",actions:[POTION_ACTORS.card,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.card],messages:["Leia a revisão B–A da ficha.","Selecione primeiro B, fechado.","Posicione B no primeiro suporte.","Selecione A, fechado.","Posicione A no segundo suporte.","Compare a ordem B–A no indicador.","Recolha A.","Devolva A.","Recolha B.","Devolva B.","Arquive a sequência confirmada."]},
 [POTION_RATIO_ID]:{key:"ratioStep",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card],messages:["Leia o cartão abstrato de duas marcas independentes.","Selecione o contador A.","Avance uma marca simbólica.","Confira A antes de trocar o contador.","Selecione o contador B.","Avance a primeira marca B.","Avance a segunda marca B.","Compare B com o cartão, preservando o registro de A.","Arquive ambas as leituras."]},
 [POTION_REACTION_ID]:{key:"reactionStep",actions:[POTION_ACTORS.card,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.card],messages:["Leia a ficha de divergência.","Acione o simulador fechado de padrão irregular.","Observe a divergência âmbar no indicador.","Interrompa pelo comando autorizado.","Confira o retorno ao repouso.","Arquive a divergência e o repouso."]},
 [POTION_RHYTHM_ID]:{key:"rhythmStep",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.card],messages:["Leia o cartão de comparação de ritmo.","Selecione o padrão didático irregular.","Acione os motes do primeiro padrão.","Confira o primeiro marcador.","Selecione o padrão didático regular.","Acione o segundo padrão.","Confira o segundo marcador.","Devolva o simulador ao repouso.","Arquive as duas observações."]},
 [POTION_FOCUS_ID]:{key:"focusStep",actions:[POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.a,POTION_ACTORS.card],messages:["Leia a ficha da Poção de Foco Leve.","Recolha a réplica lacrada A.","Coloque a réplica no suporte.","Observe a distribuição inicial dos motes.","Acione a convergência do simulador.","Confira o padrão concentrado.","Desative e recolha a réplica.","Devolva a réplica lacrada.","Arquive a observação visual."]},
 [POTION_INK_ID]:{key:"inkStep",actions:[POTION_ACTORS.card,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.gauge,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.card],messages:["Leia a ficha da Tinta Reveladora.","Recolha a réplica lacrada B.","Coloque a réplica no suporte.","Confira a placa ainda sem marca visível.","Acione a revelação visual autorizada.","Compare a marca visível com a ficha.","Restaure o estado oculto.","Confira a ausência da marca.","Recolha a réplica lacrada.","Devolva o exemplar.","Arquive os dois estados e a restauração."]}
};
Object.assign(newPractice,Object.fromEntries(POTION_LATE.map(t=>[t.id,{key:t.key,actions:t.actions.map(k=>POTION_ACTORS[k]),messages:t.messages}])));
export const POTION_MORE_PRACTICE=newPractice;
export function validPotionPractice(record,records={}){
 if(record===undefined)return !POTION_S2_IDS.some(id=>records[id]?.stage===8);
 if(!record||typeof record!=="object"||Array.isArray(record)||record.version!==1||!Number.isInteger(record.step)||record.step<0||record.step>POTION_TOTAL)return false;
 const hasMeasure=Object.hasOwn(record,"measureStep"),hasIdentify=Object.hasOwn(record,"identifyStep"),hasLavender=Object.hasOwn(record,"lavenderStep"),hasSolar=Object.hasOwn(record,"solarStep"),hasOrder=Object.hasOwn(record,"orderStep"),hasMix=Object.hasOwn(record,"mixStep"),hasTime=Object.hasOwn(record,"timeStep"),hasInfusion=Object.hasOwn(record,"infusionStep"),hasGlow=Object.hasOwn(record,"glowStep"),hasClean=Object.hasOwn(record,"cleanStep"),hasHygiene=Object.hasOwn(record,"hygieneStep"),hasRecipe=Object.hasOwn(record,"recipeStep"),hasRatio=Object.hasOwn(record,"ratioStep");
 const s2Count=POTION_S2_IDS.filter(id=>Object.hasOwn(record,newPractice[id].key)).length;
 if(Object.keys(record).length!==2+Number(hasMeasure)+Number(hasIdentify)+Number(hasLavender)+Number(hasSolar)+Number(hasOrder)+Number(hasMix)+Number(hasTime)+Number(hasInfusion)+Number(hasGlow)+Number(hasClean)+Number(hasHygiene)+Number(hasRecipe)+Number(hasRatio)+s2Count||Object.keys(record).length===2&&record.step===0)return false;
 for(const id of POTION_S2_IDS){const spec=newPractice[id];if(records[id]?.stage===8&&record[spec.key]!==spec.actions.length)return false;}
 if(record.step>0&&!(records[POTION_LESSON_ID]?.stage>=3))return false;
 if(hasMeasure&&!(Number.isInteger(record.measureStep)&&record.measureStep>=1&&record.measureStep<=POTION_MEASURE_TOTAL&&records[POTION_LESSON_ID]?.stage===8&&records[POTION_MEASURES_ID]?.stage>=3))return false;
 if(hasIdentify&&!(Number.isInteger(record.identifyStep)&&record.identifyStep>=1&&record.identifyStep<=POTION_IDENTIFY_TOTAL&&records[POTION_LESSON_ID]?.stage===8&&records[POTION_MEASURES_ID]?.stage===8&&records[POTION_IDENTIFY_ID]?.stage>=3))return false;
 if(hasLavender&&!(Number.isInteger(record.lavenderStep)&&record.lavenderStep>=1&&record.lavenderStep<=POTION_LAVENDER_TOTAL&&POTION_PHYSICAL_IDS.slice(0,3).every(id=>records[id]?.stage===8)&&records[POTION_LAVENDER_ID]?.stage>=3))return false;
 if(hasSolar&&!(Number.isInteger(record.solarStep)&&record.solarStep>=1&&record.solarStep<=POTION_SOLAR_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,4).every(id=>records[id]?.stage===8)&&records[POTION_SOLAR_ID]?.stage>=3))return false;
 if(hasOrder&&!(Number.isInteger(record.orderStep)&&record.orderStep>=1&&record.orderStep<=POTION_ORDER_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,5).every(id=>records[id]?.stage===8)&&records[POTION_ORDER_ID]?.stage>=3))return false;
 if(hasMix&&!(Number.isInteger(record.mixStep)&&record.mixStep>=1&&record.mixStep<=POTION_MIX_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,6).every(id=>records[id]?.stage===8)&&records[POTION_MIX_ID]?.stage>=3))return false;
 if(hasTime&&!(Number.isInteger(record.timeStep)&&record.timeStep>=1&&record.timeStep<=POTION_TIME_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,7).every(id=>records[id]?.stage===8)&&records[POTION_TIME_ID]?.stage>=3))return false;
 if(hasInfusion&&!(Number.isInteger(record.infusionStep)&&record.infusionStep>=1&&record.infusionStep<=POTION_INFUSION_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,8).every(id=>records[id]?.stage===8)&&records[POTION_INFUSION_ID]?.stage>=3))return false;
 for(const [id,spec] of Object.entries(newPractice))if(Object.hasOwn(record,spec.key)&&!(Number.isInteger(record[spec.key])&&record[spec.key]>=1&&record[spec.key]<=spec.actions.length&&POTION_PHYSICAL_IDS.slice(0,POTION_PHYSICAL_IDS.indexOf(id)).every(id=>records[id]?.stage===8)&&records[id]?.stage>=3))return false;
 return !hasGlow||(Number.isInteger(record.glowStep)&&record.glowStep>=1&&record.glowStep<=POTION_GLOW_ACTIONS.length&&POTION_PHYSICAL_IDS.slice(0,9).every(id=>records[id]?.stage===8)&&records[POTION_GLOW_ID]?.stage>=3);
}
// Recover only the new S2 chain, with no grandfathered stage-8 record.
// Any missing/invalid physical evidence demotes that lesson to its last
// theoretical stage and removes later dependent records; older earned work stays.
export function recoverPotionS2Theory(progress){
 const records={...progress.records},practice=progress.potionPractice&&typeof progress.potionPractice==="object"&&!Array.isArray(progress.potionPractice)?{...progress.potionPractice}:null;
 let blocked=false;
 for(const id of POTION_S2_IDS){const spec=newPractice[id],r=records[id],n=practice?.[spec.key];
  if(blocked){delete records[id];if(practice)delete practice[spec.key];continue;}
  const valid=Number.isInteger(n)&&n>=1&&n<=spec.actions.length&&r?.stage>=3&&POTION_PHYSICAL_IDS.slice(0,POTION_PHYSICAL_IDS.indexOf(id)).every(i=>records[i]?.stage===8);
  if(practice&&Object.hasOwn(practice,spec.key)&&!valid)delete practice[spec.key];
  if(r?.stage===8&&(!valid||n!==spec.actions.length)){records[id]={...r,stage:7,step:0};blocked=true;}
 }
 if(practice&&!validPotionPractice(practice,records)){
  for(const id of POTION_S2_IDS){if(records[id]?.stage===8){records[id]={...records[id],stage:7,step:0};const index=POTION_S2_IDS.indexOf(id);for(const next of POTION_S2_IDS.slice(index+1))delete records[next];break;}}
  return {...progress,records,potionPractice:undefined};
 }
 return {...progress,records,potionPractice:practice??undefined};
}
export const potionPracticeAuthorized=(progress,events)=>validPotionPractice(progress?.potionPractice,progress?.records)&&(progress?.potionPractice===undefined||events?.includes("botany-orientation")===true);
export function potionPracticeView(progress,id=POTION_LESSON_ID){
 const record=validPotionPractice(progress?.potionPractice,progress?.records)?progress?.potionPractice:undefined;
 if(POTION_S2_IDS.includes(id)){
  const spec=newPractice[id],index=POTION_PHYSICAL_IDS.indexOf(id),step=record?.[spec.key]??0,total=spec.actions.length,ready=POTION_PHYSICAL_IDS.slice(0,index).every(i=>progress?.records?.[i]?.stage===8)&&progress?.records?.[id]?.stage>=3;
  const late=potionLateVisual(id,step);if(late)return {lesson:id,ready,step,total,done:step===total,...late,next:spec.actions[step]??null,objective:!ready?"Conclua a aula anterior e a introdução.":step===total?"Modelo restaurado e observação arquivada.":spec.messages[step]};
  const reaction=id===POTION_REACTION_ID,rhythm=id===POTION_RHYTHM_ID,focus=id===POTION_FOCUS_ID,ink=id===POTION_INK_ID;
  const carried=focus&&[2,7].includes(step)?"a":ink&&[2,9].includes(step)?"b":null;
  const placed=focus&&step>=3&&step<=6?"a":ink&&step>=3&&step<=8?"b":null;
  const active=reaction?step>=2&&step<=3:rhythm?[3,4,6,7].includes(step):focus?step>=3&&step<=6:ink&&step>=5&&step<=6;
  const pattern=reaction?active?"divergente":"repouso":rhythm?step>=2&&step<=4?"irregular":step>=5&&step<=7?"regular":"repouso":focus?step>=5&&step<=6?"convergente":active?"disperso":"repouso":active?"revelada":"oculta";
  return {lesson:id,ready,step,total,done:step===total,carried,placed,active,pattern,verified:step>=(reaction?5:rhythm?7:focus?6:8),archived:step===total,next:spec.actions[step]??null,objective:!ready?"Conclua a aula anterior e a introdução desta aula.":step===total?"Modelo restaurado e observação arquivada.":spec.messages[step]};
 }
 if(id===POTION_RECIPE_ID||id===POTION_RATIO_ID){
  const spec=newPractice[id],index=POTION_PHYSICAL_IDS.indexOf(id),step=record?.[spec.key]??0,total=spec.actions.length,ready=POTION_PHYSICAL_IDS.slice(0,index).every(i=>progress?.records?.[i]?.stage===8)&&progress?.records?.[id]?.stage>=3,recipe=id===POTION_RECIPE_ID;
  return {lesson:id,ready,step,total,done:step===total,carried:recipe?([2,9].includes(step)?"b":[4,7].includes(step)?"a":null):null,placed:recipe?[...((step>=3&&step<=8)?["b"]:[]),...((step>=5&&step<=6)?["a"]:[])]:[],scale:recipe?null:step>=5?"B":step>=2?"A":null,marks:recipe?0:step>=5?Math.max(0,Math.min(2,step-5)):step>=3?1:0,verified:step>=(recipe?6:8),archived:step===total,next:spec.actions[step]??null,objective:!ready?"Conclua as aulas anteriores e a introdução.":step===total?"Registro verificado e arquivado.":spec.messages[step]};
 }
 if(newPractice[id]){
  const spec=newPractice[id],index=POTION_PHYSICAL_IDS.indexOf(id),step=record?.[spec.key]??0,total=spec.actions.length,ready=POTION_PHYSICAL_IDS.slice(0,index).every(i=>progress?.records?.[i]?.stage===8)&&progress?.records?.[id]?.stage>=3,clean=id===POTION_CLEAN_ID;
  return {lesson:id,ready,step,total,done:step===total,carried:clean?[2,7].includes(step)?"a":null:[2,5].includes(step)?"a":[7,10].includes(step)?"b":null,placed:clean?[3,4,5,6].includes(step):[3,4].includes(step)||[8,9].includes(step),active:clean?[3,4,5,6].includes(step):[2,3,4,7,8,9].includes(step),clarity:clean?step>=5&&step<=6:([3,4,8,9].includes(step)),verified:clean?step>=6:step>=9,archived:step===total,next:spec.actions[step]??null,objective:!ready?"Conclua as aulas anteriores e a introdução.":step===total?"Observação arquivada.":spec.messages[step]};
 }
 if(id===POTION_INFUSION_ID||id===POTION_GLOW_ID){
  const infusion=id===POTION_INFUSION_ID,index=POTION_PHYSICAL_IDS.indexOf(id),ready=POTION_PHYSICAL_IDS.slice(0,index).every(i=>progress?.records?.[i]?.stage===8)&&progress?.records?.[id]?.stage>=3,step=record?.[infusion?"infusionStep":"glowStep"]??0,actions=infusion?POTION_INFUSION_ACTIONS:POTION_GLOW_ACTIONS,total=actions.length;
  return {lesson:id,ready,step,total,done:step===total,carried:infusion?([2,6].includes(step)?"a":null):([2,7].includes(step)?"b":null),placed:infusion?[3,4,5].includes(step):[3,4,5,6].includes(step),active:[4,5].includes(step),verified:step>=5,archived:step===total,next:actions[step]??null,objective:!ready?"Conclua a aula anterior e estude a introdução desta demonstração.":step===total?"Demonstração observada, restaurada e arquivada.":(infusion?infusionText:glowText)[step]};
 }
 if(id===POTION_MIX_ID||id===POTION_TIME_ID){
  const mix=id===POTION_MIX_ID,index=POTION_PHYSICAL_IDS.indexOf(id),ready=POTION_PHYSICAL_IDS.slice(0,index).every(i=>progress?.records?.[i]?.stage===8)&&progress?.records?.[id]?.stage>=3,step=record?.[mix?"mixStep":"timeStep"]??0,actions=mix?POTION_MIX_ACTIONS:POTION_TIME_ACTIONS,total=actions.length;
  return {lesson:id,ready,step,total,done:step===total,carried:null,distribution:mix?step<2?"repouso":step===2?"disperso":step===3?"reorganizado":"uniforme":null,band:mix?null:step<2||step===total?"repouso":step===2?"intermediária":"azul",cycles:mix?null:step===total?0:step>=5?Math.min(2,step-4):0,verified:step>=(mix?5:7),archived:step===total,next:actions[step]??null,objective:!ready?"Conclua a aula anterior e estude as três etapas de introdução.":step===total?"Registro físico verificado e arquivado.":(mix?mixText:timeText)[step]};
 }
 if(id===POTION_SOLAR_ID||id===POTION_ORDER_ID){
  const solar=id===POTION_SOLAR_ID,index=POTION_PHYSICAL_IDS.indexOf(id),ready=POTION_PHYSICAL_IDS.slice(0,index).every(id=>progress?.records?.[id]?.stage===8)&&progress?.records?.[id]?.stage>=3,step=record?.[solar?"solarStep":"orderStep"]??0,actions=solar?POTION_SOLAR_ACTIONS:POTION_ORDER_ACTIONS,total=actions.length;
  const carried=solar?([2,6].includes(step)?"b":null):([2,9].includes(step)?"a":[4,7].includes(step)?"b":null);
  const placed=solar?([3,4,5].includes(step)?["b"]:[]):[...((step>=3&&step<=8)?["a"]:[]),...((step>=5&&step<=6)?["b"]:[])];
  return {lesson:id,ready,step,total,done:step===total,carried,placed,property:solar&&step>=5?"não documentada":null,verified:!solar&&step>=6,archived:step===total,next:actions[step]??null,objective:!ready?"Conclua a aula anterior e estude as três etapas de introdução.":step===total?"Ficha física verificada e arquivada.":(solar?solarText:orderText)[step]};
 }
 if(id===POTION_LAVENDER_ID){
  const ready=[POTION_LESSON_ID,POTION_MEASURES_ID,POTION_IDENTIFY_ID].every(id=>progress?.records?.[id]?.stage===8)&&progress?.records?.[id]?.stage>=3,step=record?.lavenderStep??0,carried=[2,6].includes(step)?"a":null,placed=[3,4,5].includes(step);
  return {lesson:id,ready,step,total:POTION_LAVENDER_TOTAL,done:step===POTION_LAVENDER_TOTAL,carried,placed,property:step>=5?"calmante":null,archived:step===POTION_LAVENDER_TOTAL,next:POTION_LAVENDER_ACTIONS[step]??null,objective:!ready?"Conclua Identificação de Ingredientes e estude a introdução da Lavanda Lunar.":step===POTION_LAVENDER_TOTAL?"Ficha de propriedade da Lavanda Lunar arquivada.":lavenderText[step]};
 }
 if(id===POTION_IDENTIFY_ID){
  const ready=progress?.records?.[POTION_LESSON_ID]?.stage===8&&progress?.records?.[POTION_MEASURES_ID]?.stage===8&&progress?.records?.[id]?.stage>=3,step=record?.identifyStep??0;
  const carried=[2,5].includes(step)?"a":[7,10].includes(step)?"b":step===12?"decoy":null,placed=[3,4].includes(step)?"a":[8,9].includes(step)?"b":null;
  return {lesson:id,ready,step,total:POTION_IDENTIFY_TOTAL,done:step===POTION_IDENTIFY_TOTAL,carried,placed,confirmed:step>=9?2:step>=4?1:0,quarantined:step===POTION_IDENTIFY_TOTAL,next:POTION_IDENTIFY_ACTIONS[step]??null,objective:!ready?"Conclua Utensílios e Medidas e estude a introdução de Identificação de Ingredientes.":step===POTION_IDENTIFY_TOTAL?"Fichas identificadas, devolvidas e divergência separada.":identifyText[step]};
 }
 if(id===POTION_MEASURES_ID){
  const ready=progress?.records?.[POTION_LESSON_ID]?.stage===8&&progress?.records?.[id]?.stage>=3,step=record?.measureStep??0;
  const scale=step>=POTION_MEASURE_TOTAL?null:step>=8?"b":step>=2?"a":null,marks=step>=POTION_MEASURE_TOTAL?0:step>=8?Math.min(2,step-8):step>=2?Math.min(3,step-2):0;
  return {lesson:id,ready,step,total:POTION_MEASURE_TOTAL,done:step===POTION_MEASURE_TOTAL,carried:null,scale,marks,archived:step>=12?2:step>=7?1:0,verified:step===6||step>=11,next:POTION_MEASURE_ACTIONS[step]??null,objective:!ready?"Conclua Segurança no Laboratório e estude a introdução de Utensílios e Medidas.":step===POTION_MEASURE_TOTAL?"Medidas físicas verificadas e registradas.":measureText[step]};
 }
 const ready=Number.isInteger(progress?.records?.[POTION_LESSON_ID]?.stage)&&progress.records[POTION_LESSON_ID].stage>=3,step=record?.step??0;
 return {lesson:POTION_LESSON_ID,ready,step,total:POTION_TOTAL,done:step===POTION_TOTAL,carried:step===2?"a":step===4?"b":null,next:actions[step]??null,objective:!ready?"Conclua as três primeiras etapas teóricas de Segurança no Laboratório.":step===POTION_TOTAL?"Prática física verificada e registrada.":descriptions[step]};
}
export function activePotionPracticeView(progress){
 for(const id of [...POTION_S2_IDS].reverse().concat([POTION_RATIO_ID,POTION_RECIPE_ID,POTION_HYGIENE_ID,POTION_CLEAN_ID])){const v=potionPracticeView(progress,id);if(v.ready)return v;}
 const glow=potionPracticeView(progress,POTION_GLOW_ID),infusion=potionPracticeView(progress,POTION_INFUSION_ID),time=potionPracticeView(progress,POTION_TIME_ID),mix=potionPracticeView(progress,POTION_MIX_ID),order=potionPracticeView(progress,POTION_ORDER_ID),solar=potionPracticeView(progress,POTION_SOLAR_ID),lavender=potionPracticeView(progress,POTION_LAVENDER_ID),identity=potionPracticeView(progress,POTION_IDENTIFY_ID),measures=potionPracticeView(progress,POTION_MEASURES_ID),safety=potionPracticeView(progress);
 if(glow.ready&&(!glow.done||progress.records[POTION_GLOW_ID]?.stage!==8||infusion.done&&time.done&&mix.done&&order.done&&solar.done&&lavender.done&&identity.done&&measures.done&&safety.done))return glow;
 if(infusion.ready&&(!infusion.done||progress.records[POTION_INFUSION_ID]?.stage!==8||time.done&&mix.done&&order.done&&solar.done&&lavender.done&&identity.done&&measures.done&&safety.done))return infusion;
 if(time.ready&&(!time.done||progress.records[POTION_TIME_ID]?.stage!==8||mix.done&&order.done&&solar.done&&lavender.done&&identity.done&&measures.done&&safety.done))return time;
 if(mix.ready&&(!mix.done||progress.records[POTION_MIX_ID]?.stage!==8||order.done&&solar.done&&lavender.done&&identity.done&&measures.done&&safety.done))return mix;
 if(order.ready&&(!order.done||progress.records[POTION_ORDER_ID]?.stage!==8||solar.done&&lavender.done&&identity.done&&measures.done&&safety.done))return order;
 if(solar.ready&&(!solar.done||progress.records[POTION_SOLAR_ID]?.stage!==8||lavender.done&&identity.done&&measures.done&&safety.done))return solar;
 if(lavender.ready&&(!lavender.done||progress.records[POTION_LAVENDER_ID]?.stage!==8||identity.done&&measures.done&&safety.done))return lavender;
 if(identity.ready&&(!identity.done||progress.records[POTION_IDENTIFY_ID]?.stage!==8||measures.done&&safety.done))return identity;
 return measures.ready&&(!measures.done||progress.records[POTION_MEASURES_ID]?.stage!==8||safety.done)?measures:safety;
}
const contain=(r,x,z,margin=0)=>x>=r.minX+margin&&x<=r.maxX-margin&&z>=r.minZ+margin&&z<=r.maxZ-margin;
export function potionLabLayout(plan){
 if(plan?.id!==POTION_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===POTION_ROOM&&!r.locked);if(!room)return null;
 const benches=plan.props.filter(f=>f.kind==="lab"&&contain(room,f.x,f.z)).sort((a,b)=>a.x-b.x||a.z-b.z);
 if(benches.length!==4)return null;
 const [pot,a,b,card]=benches;
 const actor=(id,label,bench,side=1,offset=0)=>({id,label,x:bench.x+offset,z:bench.z+side*(bench.d*.5+.58),radius:id===POTION_ACTORS.pot?.55:.86,kind:"potion-lab",roomId:POTION_ROOM});
 const actors=[
   actor(POTION_ACTORS.card,"Ficha da mistura-luz",card,-1),
   actor(POTION_ACTORS.a,"Frasco didático · Orvalina A",a,-1),
   actor(POTION_ACTORS.b,"Frasco didático · Fio de Bruma B",b,1),
   actor(POTION_ACTORS.decoy,"Frasco sem identificação",card,1),
   actor(POTION_ACTORS.pot,"Caldeirão de treinamento",pot,1),
   ({id:POTION_ACTORS.gauge,label:"Instrumento de estabilidade",x:pot.x+pot.w*.5+.58,z:pot.z,radius:.82,kind:"potion-lab",roomId:POTION_ROOM})
 ];
 return {room,pot,a,b,card,actors:Object.freeze(actors),impact:{x:pot.x-pot.w*.13,y:pot.h+.61,z:pot.z+pot.d*.19}};
}
export function applyPotionLabAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,lateAuthorized=false}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const view=activePotionPracticeView(progress);
 const fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!registered||!events.includes("botany-orientation")||room!==POTION_SECTOR||!view.ready||!potionPracticeAuthorized(progress,events))return fail("Prática de Poções indisponível. Obtenha a autorização botânica e estude a introdução de Segurança no Laboratório.");
 if(POTION_LATE_IDS.includes(view.lesson)&&!lateAuthorized)return fail("A partir da semana 17 e após a avaliação registrada de Poções do primeiro semestre.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||!contain(layout.room,position.x,position.z,.10)||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente do instrumento na bancada autorizada.");
 // Check the short corridor from player to interaction anchor. Actual
 // furniture lies past that anchor; it cannot be used through a wall.
 const span=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let n=1;n<Math.ceil(span/.12);n++){const t=n/Math.ceil(span/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("O caminho até o instrumento está bloqueado.");}
 if(view.done)return {handled:true,changed:false,ok:true,completed:true,progress,message:"Esta prática física já está registrada. Nenhuma conquista duplicada."};
 if(actorId===POTION_ACTORS.decoy&&view.lesson!==POTION_IDENTIFY_ID)return fail("O frasco sem identificação não consta da ficha. Deixe-o na bancada.");
 if(actorId!==view.next){
  // The card can be re-read without advancing, supporting interrupted play.
  if(actorId===POTION_ACTORS.card&&view.step>0)return {handled:true,changed:false,ok:true,progress,message:(newPractice[view.lesson]?newPractice[view.lesson].messages[0]:view.lesson===POTION_INFUSION_ID?infusionSuccess[0]:view.lesson===POTION_GLOW_ID?glowSuccess[0]:view.lesson===POTION_MIX_ID?mixSuccess[0]:view.lesson===POTION_TIME_ID?timeSuccess[0]:view.lesson===POTION_SOLAR_ID?solarSuccess[0]:view.lesson===POTION_ORDER_ID?orderSuccess[0]:view.lesson===POTION_LAVENDER_ID?lavenderSuccess[0]:view.lesson===POTION_IDENTIFY_ID?identifySuccess[0]:view.lesson===POTION_MEASURES_ID?measureSuccess[0]:success[0])+" "+view.objective};
  if(view.lesson===POTION_SOLAR_ID&&actorId===POTION_ACTORS.a)return fail(view.step===4?"A ficha não confirma um efeito arcano. Registre apenas a evidência observada.":"O crescente identifica a réplica anterior; procure o disco.");
  if(view.lesson===POTION_ORDER_ID&&actorId===POTION_ACTORS.b&&view.step<3)return fail("O cartão indica A no primeiro suporte; mantenha B fechado e no lugar.");
  if(view.lesson===POTION_LAVENDER_ID&&actorId===POTION_ACTORS.b)return fail(view.step===4?"O índice não sustenta essa hipótese. Registre somente a propriedade nele descrita.":"Esta réplica mostra um disco solar; o crescente é o símbolo solicitado. Nenhum recipiente foi aberto.");
  return fail("Ainda não é o momento desse instrumento. Observe o registro atual: "+view.objective);
 }
 const step=view.step+1,measure=view.lesson===POTION_MEASURES_ID,identify=view.lesson===POTION_IDENTIFY_ID,lavender=view.lesson===POTION_LAVENDER_ID,solar=view.lesson===POTION_SOLAR_ID,order=view.lesson===POTION_ORDER_ID,mix=view.lesson===POTION_MIX_ID,time=view.lesson===POTION_TIME_ID,infusion=view.lesson===POTION_INFUSION_ID,glow=view.lesson===POTION_GLOW_ID;
 if(newPractice[view.lesson]){const spec=newPractice[view.lesson],record={...progress.potionPractice,version:1,step:progress.potionPractice?.step??0,[spec.key]:step};return {handled:true,changed:true,ok:true,completed:step===view.total,progress:{...progress,potionPractice:record},record,lesson:view.lesson,action:actorId,step,message:step===view.total?"Prática física registrada. Retorne à aula.":spec.messages[step]};}
 const record={...progress.potionPractice,version:1,step:progress.potionPractice?.step??0,...(infusion?{infusionStep:step}:glow?{glowStep:step}:mix?{mixStep:step}:time?{timeStep:step}:solar?{solarStep:step}:order?{orderStep:step}:lavender?{lavenderStep:step}:identify?{identifyStep:step}:measure?{measureStep:step}:{step})};
 return {handled:true,changed:true,ok:true,completed:step===view.total,progress:{...progress,potionPractice:record},record,lesson:view.lesson,action:actorId,step,message:(infusion?infusionSuccess:glow?glowSuccess:mix?mixSuccess:time?timeSuccess:solar?solarSuccess:order?orderSuccess:lavender?lavenderSuccess:identify?identifySuccess:measure?measureSuccess:success)[view.step]};
}
