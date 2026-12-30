// Canonical titles/IDs from data/year1/lessons.json. No new potion formula,
// dosage, plant effect or medicinal claim: all objects are sealed study models.
export const POTION_SOLAR_ID="y1_pocoes_05",POTION_ORDER_ID="y1_pocoes_06";
const line=(phase,text)=>({phase,type:"dialogue",text});
const opt=(id,label,feedback)=>({id,label,feedback});
const board=(label,states)=>({kind:"potion",label,states});
const choice=(phase,text,options,correct,label,state)=>({phase,type:"choice",text,options,correct,board:board(label,[state])});
const seq=(phase,text,options,order,guided,label,states)=>({phase,type:"sequence",text,options,order,guided,board:board(label,states)});
export const POTION_CONTINUATION_LESSONS=[
 {id:POTION_SOLAR_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Margarida Solar e propriedades",year:1,prerequisites:["y1_pocoes_04"],stages:[
  line("Preparação","Ashcombe: hoje trabalharemos com réplicas fechadas de Margarida Solar. Nenhum exemplar será colhido, ingerido, aberto ou misturado."),
  line("Introdução","O índice escolar identifica Margarida Solar pelo disco. Descreva o sinal observado na ficha, separando identidade de propriedade arcana. O repertório apresentado não especifica seu efeito; não o deduza da cor nem do nome."),
  line("Demonstração","Observo o disco dourado da réplica didática e comparo com o índice: Margarida Solar. Registro o símbolo observado; a propriedade arcana específica fica em aberto até documentação autorizada."),
  choice("Prática acompanhada","Qual informação a ficha de disco, comparada ao índice, confirma?",[opt("identity","Identificação da Margarida Solar","O índice confirma a identidade."),opt("effect","Uma propriedade arcana específica","A ficha não fornece esse efeito."),opt("recipe","Uma forma de preparar poção","Nada foi preparado.")],"identity","Ficha de estudo","Disco · identificação consultada."),
  seq("Exercício individual","Selecione as observações que podem ser registradas sem inferência.",[opt("record","Arquivar identidade e campo de efeito em aberto","Registre depois de comparar."),opt("observe","Observar o disco da etiqueta","Observe o exemplar."),opt("compare","Conferir a correspondência com o índice","Confira depois da observação."),opt("guess","Presumir efeito pela tonalidade","A cor não prova uma propriedade.")],["observe","compare","record"],false,"Registro de observações",["Réplica lacrada.","Disco observado.","Identificação confirmada.","Efeito específico não documentado."]),
  line("Correção e feedback","Ashcombe: uma observação é só aquilo que vimos. Uma hipótese sobre propriedade exige fonte autorizada; não atribua característica mágica a um exemplar sem registro."),
  line("Registro no guia","Margarida Solar: disco na ficha didática, identidade consultada; propriedade arcana específica em aberto. Nenhuma receita ou efeito foi aprendido."),
  choice("Aplicação prática","Duas notas atribuem efeitos diferentes à mesma réplica, mas nenhuma possui fonte. Qual registro é responsável?",[opt("hold","Preservar identidade e marcar propriedade como não confirmada","Correto: mantenha as informações verificadas."),opt("choose","Aceitar a nota mais convincente","O tom não confirma uma fonte."),opt("merge","Combinar as duas alegações","Não há evidência de nenhuma.")],"hold","Índice incompleto","Disco confirmado · fontes ausentes.")
 ]},
 {id:POTION_ORDER_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Ordem de adição",year:1,prerequisites:[POTION_SOLAR_ID],stages:[
  line("Preparação","Ashcombe: usaremos dois cartões abstratos A e B em suportes separados. Este é um exercício de ordem, não uma mistura nem receita."),
  line("Introdução","O cartão de treino estabelece uma sequência. A posição do primeiro símbolo informa como conferir o segundo; se o modelo mudar, observe o novo cartão antes de agir."),
  line("Demonstração","No exemplo didático A → B, coloco A no primeiro suporte e B no segundo. Confiro os dois marcadores e devolvo cada réplica fechada ao seu lugar."),
  seq("Prática acompanhada","Organize os dois cartões conforme o modelo A → B.",[opt("b","Posicionar cartão B","Confira qual símbolo ocupa o primeiro suporte."),opt("a","Posicionar cartão A","O cartão indica o primeiro símbolo."),opt("check","Conferir os dois suportes","Conclua a disposição antes de conferir.")],["a","b","check"],true,"Suportes de treino",["A → B.","Primeiro suporte: A.","Segundo suporte: B.","Ordem confirmada."]),
  seq("Exercício individual","O novo modelo didático indica B → A. Organize apenas os cartões, sem abrir recipientes.",[opt("a","Posicionar cartão A","O modelo é diferente do anterior."),opt("check","Conferir os dois suportes","Compare após posicionar."),opt("b","Posicionar cartão B","Leia o modelo."),opt("old","Repetir a ordem da demonstração","O modelo atual prevalece.")],["b","a","check"],false,"Modelo de revisão",["B → A.","Primeiro suporte: B.","Segundo suporte: A.","Comparação concluída."]),
  line("Correção e feedback","Cada sequência responde ao cartão autorizado, não à memória de uma execução anterior. Uma divergência exige interromper e corrigir o arranjo, nunca improvisar."),
  line("Registro no guia","Leia o modelo, compare a posição e confira a sequência antes de registrar. Guarde as peças de treino separadamente."),
  choice("Aplicação prática","O cartão indica A → B, mas o suporte contém B → A. Qual conduta preserva a evidência e o controle?",[opt("fix","Interromper, conferir o modelo e recolocar as peças","Correto: a disposição deve corresponder ao cartão."),opt("ignore","Aceitar porque ambos os símbolos estão presentes","A posição faz parte da comparação."),opt("add","Adicionar um terceiro símbolo","O cartão não autoriza essa peça.")],"fix","Divergência de ordem","Modelo A → B · disposição B → A.")
 ]}
];
