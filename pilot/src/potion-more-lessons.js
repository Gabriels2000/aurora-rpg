import {POTION_LATE_IDS,POTION_LATE_LESSONS} from "./potion-late-lessons.js";
// Fictional nonconsumable training demonstrations; no real formulas,
// ingredients, concentrations, medicine, or use on characters.
export const POTION_CLEAN_ID="y1_pocoes_11",POTION_HYGIENE_ID="y1_pocoes_12",POTION_RECIPE_ID="y1_pocoes_13",POTION_RATIO_ID="y1_pocoes_14";
const d=(phase,text)=>({phase,type:"dialogue",text}),o=(id,label,feedback)=>({id,label,feedback}),c=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct}),s=(phase,text,options,order)=>({phase,type:"sequence",text,options,order});
const order=(phase,text)=>s(phase,text,[o("inspect","Conferir a ficha e o recipiente","Comece pela autorização."),o("operate","Acionar o modelo pedagógico","Somente depois de identificar o suporte."),o("verify","Conferir o resultado no instrumento","Não encerre sem verificar."),o("return","Restaurar e arquivar","Registre o retorno ao estado seguro.")],["inspect","operate","verify","return"]);
export const POTION_MORE_LESSONS=[
 {id:POTION_CLEAN_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Poção de Limpeza Encantada",year:1,prerequisites:["y1_pocoes_10"],stages:[
 d("Preparação","Ashcombe apresenta a Poção de Limpeza Encantada em uma réplica fechada. O exercício é exclusivamente visual num aparelho inanimado autorizado."),
 d("Introdução","A aparência turva inicial é um marcador de treino. A alteração para uma superfície translúcida demonstra a resposta do modelo, não uma receita nem uma medida de segurança real."),
 d("Demonstração","Confiro a ficha, posiciono a réplica lacrada, observo a turbidez, aciono a demonstração e comparo o estado alterado. Desligo e devolvo o modelo."),
 c("Prática acompanhada","Onde a demonstração pode ser aplicada?",[o("fixture","Somente no suporte inanimado autorizado","Correto."),o("student","Em outro estudante para testar","Não é autorizado."),o("unknown","Num frasco não identificado","Não está na ficha.")],"fixture"),
 order("Exercício individual","Organize a demonstração visual da limpeza."),
 d("Correção e feedback","A mudança de aparência é a evidência do exercício. Ela não confirma pureza, ingestão segura ou efeito medicinal."),
 d("Registro no guia","Vá à bancada física, observe a alteração de aparência, confira o indicador e devolva a réplica."),
 c("Aplicação prática","O modelo ficou translúcido; isso comprova que uma substância real seria segura?",[o("yes","Sim, por estar clara","Cor não demonstra segurança."),o("visual","Não; é somente a confirmação visual desse simulador","Correto."),o("drink","Pode ser ingerida para verificar","Não autorizado.")],"visual")
 ]},
 {id:POTION_HYGIENE_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Higiene de utensílios",year:1,prerequisites:[POTION_CLEAN_ID],stages:[
 d("Preparação","Prepare os dois suportes identificados da bancada. Nesta aula os indicadores de estado dos utensílios são simbólicos; nenhum reagente real é empregado."),
 d("Introdução","O instrumento demonstra estados antes e depois da operação. A higienização escolar exige conferir a ficha, separar utensílios e registrar o estado verificado."),
 d("Demonstração","Observo os dois marcadores, aciono o ciclo didático de um utensílio por vez e confiro a mudança no indicador. O segundo modelo não muda antes de sua própria verificação."),
 c("Prática acompanhada","Por que conferir os utensílios individualmente?",[o("independent","Cada suporte tem seu estado e registro próprios","Correto."),o("same","O primeiro confirma automaticamente o segundo","Não há evidência."),o("omit","A inspeção é dispensável","A etapa é obrigatória.")],"independent"),
 order("Exercício individual","Organize o procedimento de verificação de cada suporte."),
 d("Correção e feedback","Não confunda aparência alterada com esterilidade real. A aula registra somente os estados pedagógicos autorizados."),
 d("Registro no guia","Na bancada, execute dois ciclos independentes do simulador e confirme ambos no indicador."),
 c("Aplicação prática","Só um indicador mudou; o segundo continua sem confirmação. Como registrar?",[o("both","Registrar os dois como verificados","O segundo falta."),o("check","Registrar apenas o primeiro e conferir o segundo","Correto."),o("ignore","Ignorar ambos e encerrar","O segundo precisa de verificação.")],"check")
 ]}
,
 {id:POTION_RECIPE_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Leitura de receita",year:1,prerequisites:[POTION_HYGIENE_ID],stages:[
 d("Preparação","Ashcombe apresenta uma ficha de sequência abstrata, não uma fórmula real. Os recipientes A e B continuam fechados."),
 d("Introdução","Leia o código de revisão, a ordem dos símbolos, o instrumento de conferência e a instrução de devolução. A receita fictícia de treino indica B e depois A."),
 d("Demonstração","A professora confere B no primeiro suporte, posiciona A depois, verifica a sequência no indicador e devolve as duas réplicas sem abrir nenhuma."),
 c("Prática acompanhada","Qual documento orienta este exercício?",[o("old","Uma ficha antiga com ordem A–B","Não é esta revisão."),o("current","A ficha atual B–A","Correto."),o("guess","A aparência do frasco","Insuficiente.")],"current"),
 s("Exercício individual","Organize as etapas da leitura.",[o("read","Ler ficha atual","Primeira etapa."),o("b","Selecionar B","Primeiro símbolo."),o("a","Selecionar A","Segundo símbolo."),o("verify","Conferir ordem e arquivar","Ao final.")],["read","b","a","verify"]),
 d("Correção e feedback","Ordem, identificação e versão são requisitos independentes. Não misture, prove nem abra recipientes."),
 d("Registro no guia","Consulte a ficha B–A, leve as réplicas aos suportes, confirme o indicador e devolva cada uma."),
 c("Aplicação prática","A sequência A–B foi registrada por engano. O que fazer?",[o("repeat","Recomeçar com a ficha atual B–A","Correto."),o("accept","Aceitar sequência invertida","Não corresponde à ficha."),o("open","Abrir frascos para comparar","Proibido.")],"repeat")
 ]},
 {id:POTION_RATIO_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Proporções simples",year:1,prerequisites:[POTION_RECIPE_ID],stages:[
 d("Preparação","Use o contador de símbolos do laboratório. Não existem medidas, ingredientes ou quantidades reais neste exercício."),
 d("Introdução","Compare quantidades de marcas abstratas em dois registros separados. Uma marca A e duas marcas B formam o padrão simbólico escolhido."),
 d("Demonstração","Ashcombe seleciona A, avança uma marca, confere; seleciona B, avança duas marcas e confirma o registro de ambos, sem preparar nenhuma mistura."),
 c("Prática acompanhada","Qual alternativa tem o padrão didático A:B de uma para duas marcas?",[o("same","Duas A e duas B","Não corresponde."),o("swap","Duas A e uma B","A ordem está invertida."),o("symbol","Uma A e duas B","Correto.")],"symbol"),
 s("Exercício individual","Ordene o registro do contador.",[o("a","Selecionar e conferir A","Primeiro registro."),o("b","Selecionar e conferir B","Segundo registro."),o("compare","Comparar os dois padrões","Depois dos registros.")],["a","b","compare"]),
 d("Correção e feedback","O instrumento deve mostrar as duas leituras independentes. As marcas não representam doses de substâncias."),
 d("Registro no guia","Na bancada, selecione a ficha A, avance uma marca e confira. Repita para B com duas marcas; arquive a comparação."),
 c("Aplicação prática","A tem uma marca e B tem uma. O que falta?",[o("wrong","Acrescentar uma marca a A","O padrão não seria o solicitado."),o("b","Acrescentar uma marca a B e conferir","Correto."),o("finish","Arquivar sem conferir","Registro incompleto.")],"b")
 ]}
];

// S2 canonical topics, 15–18, from year1/lessons.json. Exact titles and
// prerequisites; no pharmacology, real ingredients, recipes or promises.
export const POTION_REACTION_ID="y1_pocoes_15",POTION_RHYTHM_ID="y1_pocoes_16",POTION_FOCUS_ID="y1_pocoes_17",POTION_INK_ID="y1_pocoes_18";
export const POTION_S2_IDS=Object.freeze([POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,...POTION_LATE_IDS]);
const topic=(id,title,prerequisite,stages)=>({id,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title,year:1,prerequisites:[prerequisite],stages});
POTION_MORE_LESSONS.push(
 topic(POTION_REACTION_ID,"Reconhecer reação inadequada",POTION_RATIO_ID,[
  d("Preparação","Ashcombe apresenta um simulador fechado de luz, com ficha de referência azul e padrão irregular âmbar. Nenhuma reação química real será produzida."),
  d("Introdução","Reconheça uma reação inadequada comparando a forma e os indicadores. O padrão irregular é deliberadamente programado para o exercício; não inferimos causa por cor ou cheiro."),
  d("Demonstração","Observe a indicação divergente, pare o modelo pelo comando autorizado e só então confira repouso. Registre que a divergência foi observada e não improvisada."),
  c("Prática acompanhada","A ficha indica um padrão uniforme, mas o simulador exibe motes dispersos. O que está documentado?",[o("guess","Uma causa específica da divergência","Não é demonstrada."),o("invalid","O padrão observado não corresponde à referência","Correto."),o("ignore","A reação é adequada se ainda brilha","O brilho não comprova correspondência.")],"invalid"),
  s("Exercício individual","Ordene a resposta ao simulador divergente.",[o("stop","Interromper pelo controle didático","Depois de observar."),o("inspect","Comparar ficha e padrão","Primeiro."),o("verify","Verificar retorno ao repouso","Após interromper."),o("record","Registrar a divergência","Somente após verificar.")],["inspect","stop","verify","record"]),
  d("Correção e feedback","A causa não foi diagnosticada. O domínio desta aula é distinguir incompatibilidade e demonstrar a resposta segura no simulador."),
  d("Registro no guia","Na bancada, acione o padrão divergente programado, observe o indicador, interrompa e arquive."),
  c("Aplicação prática","O simulador foi interrompido; a causa permanece desconhecida. Qual registro é correto?",[o("cause","Atribuir uma causa pela cor","Sem evidência."),o("resume","Voltar a acionar sem verificar","Não autorizado."),o("hold","Registrar a divergência e o repouso, sem atribuir causa","Correto.")],"hold")
 ]),
 topic(POTION_RHYTHM_ID,"Ajustar ritmo de mistura",POTION_REACTION_ID,[
  d("Preparação","O contador simbólico e os motes de luz representam padrões de circulação de um simulador fechado. Não há velocidades, durações ou misturas reais."),
  d("Introdução","Compare três posições de um seletor: repouso, irregular e regular. O cartão didático pede que se confira primeiro o padrão irregular e depois o regular."),
  d("Demonstração","Selecione o primeiro padrão, observe o movimento e confira a leitura. Ajuste ao segundo padrão, compare de novo e restaure o repouso."),
  c("Prática acompanhada","O indicador muda, mas os motes ainda mostram ritmo irregular. Qual informação é suficiente?",[o("compare","O movimento ainda não corresponde ao cartão","Correto."),o("trust","A leitura garante a uniformidade","É preciso observar."),o("time","É preciso esperar uma duração real","O exercício não usa tempo real.")],"compare"),
  s("Exercício individual","Organize a comparação dos dois padrões.",[o("first","Conferir padrão irregular","Primeiro padrão."),o("change","Ajustar seletor ao padrão regular","Depois da observação."),o("compare","Conferir o segundo padrão","Não confunda os registros."),o("restore","Restaurar e arquivar","Etapa final.")],["first","change","compare","restore"]),
  d("Correção e feedback","O ritmo é uma leitura gráfica, não uma fórmula de preparo. A meta é comparar evidências e ajustar o marcador fictício."),
  d("Registro no guia","Selecione, observe e confira os dois padrões em ordem. Deixe o seletor em repouso."),
  c("Aplicação prática","O segundo padrão não foi conferido. O que falta?",[o("close","Arquivar ambos como completos","Falta evidência."),o("read","Conferir o segundo padrão antes de arquivar","Correto."),o("guess","Estimá-lo pelo primeiro","São leituras distintas.")],"read")
 ]),
 topic(POTION_FOCUS_ID,"Poção de Foco Leve",POTION_RHYTHM_ID,[
  d("Preparação","A Poção de Foco Leve consta do repertório fictício. Trabalharemos somente com uma réplica genérica lacrada e um alvo inanimado de convergência luminosa."),
  d("Introdução","A representação didática de foco é a convergência visual dos motes no indicador. O nome da poção não estabelece efeitos em pessoas ou sua composição."),
  d("Demonstração","Selecione a réplica autorizada, encaixe no suporte, observe o alvo antes e depois do comando, confira o padrão e devolva a réplica fechada."),
  c("Prática acompanhada","O alvo apresenta um padrão concentrado. Qual informação foi demonstrada?",[o("effect","Um efeito em estudantes","O alvo é inanimado."),o("model","A convergência luminosa no simulador","Correto."),o("recipe","Uma fórmula de preparo","Nenhuma fórmula é revelada.")],"model"),
  s("Exercício individual","Organize a demonstração da Poção de Foco Leve.",[o("select","Conferir a réplica","Primeiro."),o("place","Colocar fechada no suporte","Após identificação."),o("observe","Comparar o indicador","Observe o modelo autorizado."),o("return","Desativar, devolver e registrar","Finalize após conferir.")],["select","place","observe","return"]),
  d("Correção e feedback","A convergência é somente o recurso visual do modelo. Não se comprova benefício, fórmula, ingestão ou permissão para uso em terceiros."),
  d("Registro no guia","Na bancada, compare o padrão disperso e o convergente; restaure a réplica e o indicador."),
  c("Aplicação prática","Alguém atribui um efeito pessoal ao modelo. Como registrar?",[o("only","Somente o padrão visual autorizado","Correto."),o("test","Verificar em outra pessoa","A aula não autoriza."),o("guess","Atribuir uma composição pelo nome","Não é evidência.")],"only")
 ]),
 topic(POTION_INK_ID,"Poção de Tinta Reveladora",POTION_FOCUS_ID,[
  d("Preparação","Uma réplica lacrada, uma placa didática e uma marca reservada ao simulador representam a Tinta Reveladora fictícia. Não abra nem aplique substâncias."),
  d("Introdução","O comando visual alterna a placa entre dois estados: marca oculta e marca revelada. Compare com o cartão autorizado; não se trata de receita ou licença para utilizar a tinta fora da aula."),
  d("Demonstração","Identifique a réplica, coloque no suporte, observe a placa, ative sua marca e compare os dois estados. Restaure o estado oculto, retire e devolva a réplica."),
  c("Prática acompanhada","O que identifica o resultado da demonstração?",[o("color","A cor do recipiente sozinho","Não define o resultado."),o("world","Qualquer inscrição do castelo","A placa é o único alvo autorizado."),o("mark","A marca da placa didática comparada à ficha","Correto.")],"mark"),
  s("Exercício individual","Ordene a comparação da placa.",[o("before","Observar a marca inicialmente oculta","Comece pela referência."),o("reveal","Acionar o modelo no alvo","Depois da observação."),o("read","Conferir a marca visível","Registre o contraste."),o("restore","Restaurar a placa e o suporte","Após conferir.")],["before","reveal","read","restore"]),
  d("Correção e feedback","A revelação de uma marca programada comprova apenas aquela alternância visual; não demonstra composição ou aplicação em outros objetos."),
  d("Registro no guia","Na bancada, revele a marca, confira o indicador, restaure-a e arquive."),
  c("Aplicação prática","A placa voltou a ficar sem marca visível após a restauração. O que foi demonstrado?",[o("permanent","Uma revelação permanente","O estado foi restaurado."),o("reversible","A alternância reversível no alvo autorizado","Correto."),o("global","Uma licença de revelar qualquer inscrição","Não concedida.")],"reversible")
 ])
);

POTION_MORE_LESSONS.push(...POTION_LATE_LESSONS);
