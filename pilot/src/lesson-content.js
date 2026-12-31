import {HERBOLOGY_FINAL_LESSONS} from "./herbology-year1-final-lessons.js";
import {HERBOLOGY_S2_MORE_LESSONS} from "./herbology-s2-more-lessons.js";
import {HERBOLOGY_ADVANCED_LESSONS} from "./herbology-advanced-lessons.js";
import {HERBOLOGY_LATER_LESSONS} from "./herbology-later-lessons.js";
import {HISTORY_MORE_LESSONS} from "./history-more-lessons.js";
import {POTION_MORE_LESSONS} from "./potion-more-lessons.js";
import {HERBOLOGY_MORE_LESSONS} from "./herbology-more-lessons.js";
import {DEFENSE_DISSIPATIO_LESSON} from "./defense-dissipatio-foundation.js";
import {DEFENSE_INTENSITY_LESSON} from "./defense-intensity-lesson.js";
import {TRANSFIG_CONTINUATION_LESSONS} from "./transfig-continuation-lessons.js";
import {RUNIC_WORKSHOP_LESSONS} from "./runic-workshop-lessons.js";
import {RUNIC_CONTINUATION_LESSONS} from "./runic-continuation-lessons.js";
import {ASTRONOMY_CONTINUATION_LESSONS} from "./astronomy-continuation-lessons.js";
import {CREATURE_CONTINUATION_LESSONS} from "./creature-continuation-lessons.js";
import {RHYTHM_CONTINUATION_LESSONS} from "./visual-rhythm-continuation-lessons.js";
import {HISTORY_CONTINUATION_LESSONS} from "./history-continuation-lessons.js";
import {POTION_CONTINUATION_LESSONS} from "./potion-continuation.js";
import {DEFENSE_LESSONS_Y1,DEFENSE_LATER_LESSONS,DEFENSE_S2_LESSONS} from "./defense-lesson.js";
import {LOTE8_MAGIC_EXTENSION_LESSONS} from "./lote8-magic-lessons-extension.js";
import {refineAssessment} from "./lesson-assessment.js";
import {Y1_PLATE_LESSONS} from "./lessons-year1-plates.js";
import {Y1_NEXT8} from "./lessons-year1-next8.js";
import {Y1_ELECTIVES_INTRO} from "./lessons-year1-electives.js";
import {YEAR1_CONTINUATION_LESSONS} from "./lessons-year1-continuation.js";
import {MAGIC_WORKSHOP_LESSONS} from "./magic-workshop-lessons.js";
import {MAGIC_LESSONS_Y1} from "./magic-lessons-y1.js";
// Playable lessons use existing canonical IDs, topics and teachers.
// Other year-one lessons remain planning data until authored and tested.
function freeze(value) {
  if(value && typeof value==="object" && !Object.isFrozen(value)){
    Object.freeze(value);Object.values(value).forEach(freeze);
  }
  return value;
}
const line=(phase,text)=>({phase,type:"dialogue",text});
const choice=(phase,text,options,correct,board=null)=>({phase,type:"choice",text,options,correct,...(board?{board}:{})});
const sequence=(phase,text,options,order,guided=false,board=null)=>({phase,type:"sequence",text,options,order,guided,...(board?{board}:{})});
const bench=(kind,label,states)=>({kind,label,states});
const option=(id,label,feedback)=>({id,label,feedback});

export const LESSONS=freeze([
  {
    id:"y1_magia_01",subjectId:"magia",discipline:"Magia",teacher:"Celestine Arvand",title:"A segurança no uso da magia",year:1,
    prerequisites:[],
    stages:[
      line("Preparação","Bem-vindo à prática de Magia. Hoje não vamos aprender outro feitiço: vamos usar uma simulação de Lumen para praticar segurança. O círculo didático e o alvo de pedra são apenas recursos deste exercício."),
      line("Introdução","Antes de lançar magia, verifique se o espaço está livre, escolha um alvo autorizado e só então concentre a intenção. Se alguém entrar no círculo, interrompa a prática e verifique novamente."),
      line("Demonstração","Observe: primeiro examino o círculo, depois seleciono a pedra e por último ativo Lumen. Se o círculo deixar de estar livre, cancelo o gesto. Só retomo após verificar o novo espaço e selecionar o alvo seguro."),
      sequence("Prática acompanhada","O círculo está livre. Monte a sequência segura. Nesta tentativa acompanhada eu indico o próximo passo.",[
        option("cast","Ativar Lumen na simulação","Ainda não. A magia só começa depois da inspeção e da escolha do alvo."),
        option("target","Selecionar o alvo de pedra","Verifique o círculo antes de selecionar o alvo."),
        option("inspect","Verificar o círculo","O círculo precisa estar livre antes de praticar.")
      ],["inspect","target","cast"],true),
      sequence("Exercício individual","Agora o alvo anterior foi retirado. O instrutor posicionou uma nova pedra no círculo livre. Organize as ações sem minha indicação.",[
        option("target","Selecionar a nova pedra autorizada","Primeiro verifique o espaço."),
        option("inspect","Examinar novamente o círculo","Recomece pela inspeção quando o cenário muda."),
        option("cast","Ativar Lumen no alvo escolhido","A ativação acontece somente depois da inspeção e da escolha."),
        option("rush","Ativar Lumen imediatamente","Mesmo com pressa, examine o espaço e escolha o alvo.")
      ],["inspect","target","cast"]),
      line("Correção e feedback","Excelente. Você não adivinhou apenas uma resposta: praticou a inspeção, a escolha e a ativação em dois cenários. Falta demonstrar que sabe interromper a ação quando o ambiente muda."),
      line("Registro no guia","Anote provisoriamente: espaço livre, alvo autorizado, intenção controlada. O domínio só será registrado depois da aplicação final."),
      sequence("Aplicação prática","Um colega atravessa o círculo enquanto você prepara Lumen. O professor espera que ele saia. Só então retome a simulação com segurança.",[
        option("retarget","Selecionar novamente a pedra","Só retome a seleção depois de interromper e verificar o espaço."),
        option("cancel","Interromper a preparação","Interrompa qualquer gesto enquanto o círculo estiver ocupado."),
        option("reinspect","Esperar a saída e reverificar o círculo","Primeiro interrompa o gesto; depois espere e verifique."),
        option("cast","Ativar Lumen com o círculo livre","A ativação só vem depois de reverificar e selecionar o alvo.")
      ],["cancel","reinspect","retarget","cast"])
    ]
  },
  {
    id:"y1_historia_01",subjectId:"historia",discipline:"História da Magia",teacher:"Magnus Everhart",title:"Como estudar fontes mágicas",year:1,
    prerequisites:[],
    stages:[
      line("Preparação","Hoje trabalharemos com três documentos de treinamento: um registro original, uma interpretação posterior e uma cópia sem autoria. São exemplos didáticos, não novos acontecimentos do cânone de Aurora."),
      line("Introdução","Uma fonte primária foi produzida no período ou evento que se pesquisa. Uma fonte secundária analisa o acontecimento depois. Nenhuma é automaticamente infalível: é preciso verificar autoria, data, origem e contexto."),
      line("Demonstração","Imagine um registro escrito por um arquivista no dia de uma cerimônia e um comentário produzido décadas depois. O registro é uma fonte primária para a cerimônia; o comentário posterior é secundário para a mesma investigação. Compare ambos antes de concluir."),
      choice("Prática acompanhada","Para investigar aquela cerimônia de treinamento, qual documento é uma fonte primária?",[
        option("comment","O comentário produzido décadas depois.","É uma interpretação posterior, portanto secundária para esse acontecimento."),
        option("register","O registro do arquivista no próprio dia.","Correto: o registro foi produzido no período pesquisado."),
        option("unsigned","Uma cópia sem autoria ou data.","Não basta ser uma cópia. Não conhecemos a origem ou a data desse documento.")
      ],"register"),
      choice("Exercício individual","Você pesquisa uma antiga reunião escolar fictícia. Qual é o melhor início para verificar exatamente quando ocorreu?",[
        option("rumor","Um rumor recente sem data.","Um rumor pode indicar uma pista, mas não oferece autoria ou data verificável."),
        option("book","Uma opinião posterior sem citar fontes.","Ela pode ajudar no contexto, mas não é o melhor ponto de partida para verificar a data."),
        option("dated","Um registro contemporâneo, datado e identificado.","Correto: verifique a autoria, data, procedência e contexto do registro.")
      ],"dated"),
      line("Correção e feedback","Muito bem. Você diferenciou documentos contemporâneos e posteriores e preferiu começar por um registro verificável. Uma fonte primária continua exigindo análise crítica."),
      line("Registro no guia","Anote: identificar tipo de fonte, verificar autoria e data, examinar procedência e contexto, comparar documentos. A aplicação final testa sua decisão."),
      choice("Aplicação prática","Dois registros contemporâneos de uma atividade fictícia apresentam datas diferentes. Qual procedimento é historicamente mais cuidadoso?",[
        option("first","Aceitar o primeiro registro encontrado sem comparar.","Não basta encontrar um registro. Dois documentos podem discordar por vários motivos."),
        option("compare","Conferir autoria, datas, contexto e procedência; comparar com outras fontes.","Correto: investigue a divergência sem inventar conclusões."),
        option("discard","Ignorar os documentos e escolher a data mais impressionante.","Uma data atraente não é evidência. Compare fontes e registre as incertezas.")
      ],"compare")
    ]
  },
  {
    id:"y1_pocoes_01",subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Regras do laboratório e segurança",year:1,
    prerequisites:[],
    stages:[
      line("Preparação","Ashcombe: Bem-vindo ao meu laboratório. Aqui, curiosidade precisa caminhar ao lado do cuidado. Hoje trabalharemos com a mistura-luz, um exercício arcano de frascos didáticos, sem calor ou substâncias reais. Quero ver como você observa antes de agir."),
      line("Introdução","Ashcombe: No cartão da mistura-luz estão os selos A e B, símbolos de Orvalina e Fio de Bruma. O anel azul confirma a estabilidade; o laranja acusa uma irregularidade. Comece pela ficha antes de escolher qualquer frasco. Um bom estudante entende o instrumento, não apenas a cor."),
      line("Demonstração","Ashcombe: Observe minha demonstração no esquema. Confirmo os selos da ficha e a limpeza da bancada, escolho A, depois B, e verifico o instrumento. Se o anel mudar de forma inesperada, prefiro uma bancada em repouso a uma tentativa apressada. A autorização do professor permite recomeçar quando a inspeção terminar."),
      sequence("Prática acompanhada","Ashcombe: Faça a leitura guiada da bancada. Eu acompanho as escolhas agora; em seguida você vai reconhecer os próprios instrumentos no laboratório.",[
        option("bruma","Selecionar o fio de bruma (símbolo B)","O fio de bruma vem depois da base indicada na ficha."),
        option("check","Conferir ficha e rótulos dos frascos","A ficha precisa estar verificada antes de selecionar elementos."),
        option("verify","Confirmar o anel azul estável","Confira o anel somente depois de seguir a ordem da ficha."),
        option("orvalina","Selecionar a base de orvalina (símbolo A)","Comece conferindo a ficha, depois escolha a base.")
      ],["check","orvalina","bruma","verify"],true,bench("potion","Bancada de mistura-luz",[
        "Frascos didáticos aguardam conferência.","Ficha e rótulos conferidos.","Base A selecionada.","Elemento B acrescentado; anel azul disponível.","Mistura simulada estável."
      ])),
      sequence("Exercício individual","Um colega deixou um frasco adicional na bancada de revisão. A ficha é a mesma da demonstração. Reconheça os selos corretos e confirme o instrumento sem orientação de Ashcombe.",[
        option("decor","Usar o frasco de estrela não identificado","Um frasco que não consta da ficha não pode ser usado."),
        option("verify","Confirmar a estabilidade pelo anel azul","A confirmação final exige a sequência correta."),
        option("orvalina","Selecionar orvalina — A","Somente depois de conferir a ficha."),
        option("check","Ler ficha e conferir identificação","Comece por identificar os elementos."),
        option("bruma","Selecionar fio de bruma — B","A ficha pede a base A antes de B.")
      ],["check","orvalina","bruma","verify"],false,bench("potion","Mistura de revisão",[
        "Bancada reiniciada; há um frasco sem identificação.","Ficha conferida; frasco estranho descartado da seleção.","Base A registrada.","Elemento B registrado; anel azul aceso.","Conferência concluída."
      ])),
      line("Correção e feedback","Ashcombe: Você reconheceu o que pertencia à ficha. É um bom começo. Quero sua demonstração nas bancadas do laboratório, onde observará a própria reação da mistura-luz; qualquer sinal inesperado merece atenção, não improviso."),
      line("Registro no guia","Seu guia registra o procedimento aprendido: trabalhar apenas com os selos autorizados, conferir o instrumento e preservar a segurança da bancada. A próxima situação é uma avaliação de discernimento, não uma nova mistura."),
      sequence("Aplicação prática","Durante uma revisão, o anel de luz passa de azul a laranja. Ashcombe está atendendo outra bancada. Você precisa decidir como agir antes de continuar.",[
        option("resume","Rever a ficha e retomar com autorização","Não retome enquanto houver aviso ou antes de comunicar a irregularidade."),
        option("extra","Ajustar a mistura-luz por conta própria","Nunca improvise diante de um aviso."),
        option("pause","Interromper a ação e deixar a bancada estável","O primeiro passo é suspender a prática."),
        option("report","Comunicar a alteração a Ashcombe","Pare a ação antes de comunicar o aviso.")
      ],["pause","report","resume"],false,bench("potion","Aviso de instabilidade",[
        "Anel laranja aceso · alteração de estabilidade.","Simulação suspensa.","Aviso comunicado; autorização recebida para nova conferência.","Retomada segura confirmada."
      ]))
    ]
  },
  {
    id:"y1_transfiguracao_01",subjectId:"transfiguracao",discipline:"Transfiguração",teacher:"Eveline Thorne",title:"Limites e responsabilidade",year:1,
    prerequisites:[],
    stages:[
      line("Preparação","Professora Thorne: hoje não transformaremos seres vivos nem objetos do castelo. Trabalharemos com fichas geométricas de treinamento, em uma simulação reversível. O exercício ensina limites e responsabilidade, não concede um novo feitiço."),
      line("Introdução","Uma alteração autorizada começa com a identificação do objeto inanimado, o reconhecimento do modelo pretendido e a possibilidade de voltar ao original. Nossa placa quadrada deve chegar ao modelo circular e depois retornar ao quadrado. Se o resultado fugir do modelo, interrompa, restaure o original com o painel didático e informe a professora."),
      line("Demonstração","Veja a placa quadrada no tabuleiro: identifico seu estado inicial, escolho o modelo circular mostrado na ficha, aplico somente a mudança autorizada e retorno ao quadrado. O painel de treinamento guarda o original. Uma alteração sem autorização ou sobre um ser vivo fica fora da prática."),
      sequence("Prática acompanhada","No tabuleiro didático, realize a sequência quadrado → círculo → quadrado. A professora orientará o próximo passo.",[
        option("apply","Aplicar a forma circular no tabuleiro","A aplicação exige primeiro identificar a placa e escolher o modelo."),
        option("restore","Restaurar a forma quadrada original","A restauração vem depois de registrar a forma autorizada."),
        option("identify","Identificar a placa quadrada original","Registre o estado inicial primeiro."),
        option("model","Selecionar o modelo circular autorizado","Antes de escolher o modelo, identifique a forma original.")
      ],["identify","model","apply","restore"],true,bench("transform","Tabuleiro de formas reversíveis",[
        "□ Forma inicial: quadrado.","□ Estado inicial registrado.","□ → ○ Modelo circular selecionado.","○ Forma transformada na simulação.","□ Original restaurado."
      ])),
      sequence("Exercício individual","Uma nova ficha de treinamento mostra triângulo → losango → triângulo. Aplique a mesma lógica responsável, agora sem indicação.",[
        option("living","Escolher uma criatura próxima para repetir a mudança","A autorização abrange apenas a ficha inanimada de treinamento."),
        option("model","Selecionar o modelo de losango da ficha","Registre o triângulo inicial antes de escolher o modelo."),
        option("restore","Restaurar a ficha triangular","Restaure somente depois da alteração autorizada."),
        option("identify","Identificar o triângulo original","O primeiro passo é identificar o estado de origem."),
        option("apply","Aplicar o modelo de losango","Confirme a origem e o modelo antes de aplicar.")
      ],["identify","model","apply","restore"],false,bench("transform","Tabuleiro de aplicação individual",[
        "△ Forma inicial: triângulo.","△ Estado original registrado.","△ → ◇ Modelo de losango selecionado.","◇ Transformação simulada concluída.","△ Triângulo restaurado."
      ])),
      line("Correção e feedback","Você reproduziu o procedimento reversível com duas formas diferentes e manteve a prática restrita às fichas autorizadas. Não basta obter uma forma nova: é necessário controlar os limites e devolver o objeto ao original."),
      line("Registro no guia","Anote: autorização, estado original, modelo definido, mudança limitada, restauração. Se o resultado sair do modelo, não tente ampliar a alteração; interrompa e informe."),
      sequence("Aplicação prática","A ficha deveria assumir uma forma circular, mas o painel mostra uma forma instável. Aplique a resposta responsável já ensinada.",[
        option("report","Informar Thorne e aguardar nova instrução","Comunique depois de interromper e restaurar o original no painel."),
        option("force","Forçar uma segunda transformação sobre a forma instável","Uma alteração instável exige interrupção, não outra mudança."),
        option("stop","Interromper a mudança simulada","Interromper é a primeira ação para evitar ampliar o erro."),
        option("undo","Restaurar a forma original com o painel didático","Interrompa a mudança antes de solicitar a restauração.")
      ],["stop","undo","report"],false,bench("transform","Controle de alteração instável",[
        "Forma fora do modelo autorizado.","Transformação suspensa.","□ Forma original recuperada.","Irregularidade comunicada ao professor."
      ]))
    ]
  },
  {
    id:"y1_herbologia_01",subjectId:"herbologia",discipline:"Herbologia",teacher:"Lysandra Florent",title:"Regras de segurança na estufa",year:1,
    prerequisites:[],
    stages:[
      line("Preparação","Professora Florent: nesta atividade de segurança, as plantas Lumifolha e Brumavinco são modelos fictícios no fichário didático. Observe de fora da bancada simulada, sem tocar, ingerir ou recolher espécies reais."),
      line("Introdução","Antes de agir, observe a etiqueta, a forma das folhas e o símbolo do fichário. Neste exercício imaginário, a Lumifolha tem folha arredondada e símbolo de gota; seu modelo de cuidado exige bandeja marcada G. A Brumavinco tem folha serrilhada e símbolo de espiral; exige bandeja S. Nenhum desses símbolos recomenda cuidados para plantas reais."),
      line("Demonstração","A ficha mostra folha arredondada e símbolo de gota. Identifico a Lumifolha, confiro a etiqueta e escolho a bandeja G indicada no fichário. Registro o cuidado simulado antes de concluir. Se a etiqueta estiver ausente ou os sinais não coincidirem, não planto nem trato: separo o modelo para conferência da professora."),
      choice("Prática acompanhada","Observe a folha arredondada e o selo de gota. Qual identificação corresponde ao fichário que acabamos de estudar?",[
        option("brumavinco","Brumavinco — folha serrilhada e espiral","O modelo observado tem folha arredondada e gota, não serrilhas e espiral."),
        option("lumifolha","Lumifolha — folha arredondada e gota","Correto. A forma e o selo correspondem à ficha da Lumifolha."),
        option("unknown","Qualquer planta desconhecida pode receber um nome","A identificação exige características e uma ficha correspondente.")
      ],"lumifolha",bench("plant","Fichário de observação",["Folha arredondada · selo de gota · etiqueta correspondente."])),
      sequence("Exercício individual","O segundo modelo tem folha serrilhada e espiral. Identifique-o, confirme a etiqueta, escolha o cuidado previsto e registre a observação. Não use os símbolos da primeira ficha.",[
        option("trayG","Selecionar bandeja G do outro modelo","G pertence à Lumifolha, enquanto esta ficha exige S."),
        option("record","Registrar a observação e a bandeja escolhida","Registre depois de identificar, conferir e escolher o cuidado."),
        option("identify","Identificar Brumavinco pela folha e espiral","Comece por observar e identificar as características do modelo."),
        option("tag","Conferir a etiqueta correspondente no fichário","Confirme a etiqueta após identificar as características."),
        option("trayS","Selecionar bandeja S indicada no fichário","A bandeja só deve ser escolhida depois da identificação e conferência.")
      ],["identify","tag","trayS","record"],false,bench("plant","Bancada de observação e cuidado",[
        "Folha serrilhada · selo de espiral.","Modelo Brumavinco identificado.","Etiqueta Brumavinco conferida.","Bandeja S selecionada na simulação.","Observação registrada."
      ])),
      line("Correção e feedback","Você observou as características, comparou a etiqueta e aplicou o cuidado da ficha correta. A aparência isolada não basta; sempre confira a identificação. Uma espécie desconhecida não é material para experimentar."),
      line("Registro no guia","Anote: observar sem tocar, comparar sinais, conferir etiqueta, aplicar apenas o cuidado autorizado e registrar. A última situação testa o limite dessa regra quando falta informação."),
      sequence("Aplicação prática","Na simulação de plantio, chega um modelo sem etiqueta. Não há identificação segura no fichário. Faça o procedimento de segurança que Florent demonstrou.",[
        option("plant","Escolher uma bandeja ao acaso e plantar o modelo","Não se deve plantar ou tratar quando a identificação está ausente."),
        option("alert","Registrar a ausência da etiqueta e pedir conferência a Florent","Registre e comunique depois de suspender o cuidado."),
        option("inspect","Observar à distância e verificar se há etiqueta","O primeiro passo é observar e perceber a informação ausente."),
        option("hold","Suspender o plantio e separar o modelo para conferência","Suspenda o cuidado após verificar que a identificação está ausente.")
      ],["inspect","hold","alert"],false,bench("plant","Modelo sem identificação",[
        "Folhas de formato incerto · etiqueta ausente.","Etiqueta ausente confirmada.","Plantio simulado suspenso; modelo reservado.","Observação encaminhada à professora."
      ]))
    ]
  },
  {
    id:"y1_caligrafia_runica_01",subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title:"Postura e traço",year:1,prerequisites:[],
    stages:[
      line("Preparação","Abra o guia de runas. Vamos praticar traçados num quadro didático; nenhuma inscrição real deve ser alterada."),
      line("Introdução","Ael significa luz. Para traçar seu modelo, primeiro estabilize a mão, forme a haste ascendente e a descendente e faça a travessa por último."),
      line("Demonstração","Modelo do exercício: ╱, ╲, ─. Os dois traços inclinados se encontram no alto e a travessa cruza o centro. Compare com o guia antes de registrar."),
      sequence("Prática acompanhada","Reproduza o traçado de Ael com postura segura e na ordem demonstrada.",[
        option("cross","─ Travessa","Trace as hastes antes da travessa."),option("prepare","Apoiar a mão e conferir o modelo","Prepare a postura primeiro."),option("rise","╱ Haste ascendente","Primeiro ajuste a postura."),option("fall","╲ Haste descendente","A haste ascendente vem primeiro.")
      ],["prepare","rise","fall","cross"],true),
      sequence("Exercício individual","Reproduza novamente o modelo de Ael no quadro, sem indicação.",[
        option("fall","╲ Haste descendente","Observe a ordem do modelo."),option("cross","─ Travessa","A travessa fecha o traçado."),option("rise","╱ Haste ascendente","Prepare o apoio antes do traço."),option("prepare","Apoiar a mão e conferir o modelo","Comece pelo apoio.")
      ],["prepare","rise","fall","cross"]),
      line("Correção e feedback","As hastes e a travessa estão completas. Um traço incompleto pode alterar a interpretação; não improvise."),
      line("Registro no guia","Ael: luz. Registre o símbolo e a ordem. Uma marca incompleta deve ser comparada com o modelo, nunca completada à força no objeto original."),
      sequence("Aplicação prática","Um fragmento de Ael em pedra perdeu a travessa. Como realizar uma leitura segura?",[
        option("force","Gravar a travessa na pedra","Nunca altere uma inscrição arqueológica."),option("compare","Comparar o fragmento com o guia","Observe o fragmento antes."),option("observe","Observar a marca sem alterar o objeto","Comece pela observação."),option("record","Registrar hipótese e marca incompleta no caderno","Compare antes de registrar.")
      ],["observe","compare","record"])
    ]
  },
  ...MAGIC_LESSONS_Y1,
  ...YEAR1_CONTINUATION_LESSONS,
  ...Y1_ELECTIVES_INTRO,
  ...Y1_NEXT8,
  ...Y1_PLATE_LESSONS,
  ...POTION_CONTINUATION_LESSONS,
  ...POTION_MORE_LESSONS,
  ...LOTE8_MAGIC_EXTENSION_LESSONS,
  ...MAGIC_WORKSHOP_LESSONS,
  ...HISTORY_CONTINUATION_LESSONS,
  ...HISTORY_MORE_LESSONS,
  ...RHYTHM_CONTINUATION_LESSONS,
  ...CREATURE_CONTINUATION_LESSONS,
  ...ASTRONOMY_CONTINUATION_LESSONS,
  ...RUNIC_CONTINUATION_LESSONS,
  ...RUNIC_WORKSHOP_LESSONS,
  ...TRANSFIG_CONTINUATION_LESSONS,
  ...HERBOLOGY_MORE_LESSONS,
  ...HERBOLOGY_LATER_LESSONS,
  ...HERBOLOGY_ADVANCED_LESSONS,
  ...HERBOLOGY_S2_MORE_LESSONS,
  ...HERBOLOGY_FINAL_LESSONS,
  ...DEFENSE_LESSONS_Y1,
  DEFENSE_INTENSITY_LESSON,
  DEFENSE_DISSIPATIO_LESSON,
  ...DEFENSE_LATER_LESSONS,
  ...DEFENSE_S2_LESSONS
].map(refineAssessment));
