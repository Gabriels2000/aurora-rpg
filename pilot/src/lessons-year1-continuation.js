// Canonical follow-on lessons. Exercises are local didactic models, not
// new spells, real recipes, unlocks, or additions to the historical canon.
const line=(phase,text)=>({phase,type:"dialogue",text});
const option=(id,label,feedback)=>({id,label,feedback});
const choice=(phase,text,options,correct,board=null)=>({phase,type:"choice",text,options,correct,...(board?{board}:{})});
const sequence=(phase,text,options,order,guided=false,board=null)=>({phase,type:"sequence",text,options,order,guided,...(board?{board}:{})});
const board=(kind,label,states)=>({kind,label,states});
export const YEAR1_CONTINUATION_LESSONS=[
  {id:"y1_pocoes_02",subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Utensílios e medidas",year:1,prerequisites:["y1_pocoes_01"],stages:[
    line("Preparação","Hoje vamos organizar utensílios e medir unidades arcânicas fictícias (marcas A) no fichário do laboratório. Nenhuma mistura real será preparada."),
    line("Introdução","O medidor identifica a quantidade, a bandeja guarda fichas separadas e a etiqueta registra o total. Para ler a escala, alinhe a marca ao indicador em vez de estimar pela aparência."),
    line("Demonstração","O cartão pede três marcas A. Escolho o medidor da escala A, ajusto o indicador até 3 e registro o valor antes de transferir a ficha à bandeja."),
    sequence("Prática acompanhada","Prepare a ficha de três marcas A conforme a demonstração.",[
      option("tray","Transferir a ficha à bandeja","Confira a escala e registre antes de transferir."),option("scale","Escolher a escala A","Comece escolhendo a escala solicitada."),option("mark","Alinhar o indicador à marca 3","A escala precede o ajuste."),option("record","Registrar três marcas A","O indicador precisa mostrar 3 antes do registro.")
    ],["scale","mark","record","tray"],true,board("potion","Medidor didático A",["Cartão: 3 A · escala ainda não selecionada.","Escala A selecionada.","Indicador: 3 A.","Registro: 3 A confirmado.","Ficha encaminhada à bandeja."])),
    sequence("Exercício individual","O próximo cartão exige duas unidades da escala B. A ficha anterior permanece na bandeja; use uma ficha nova.",[
      option("record","Anotar 2 B","Registre somente após medir."),option("scale","Escolher a escala B","A escala do cartão é B."),option("reuse","Reutilizar a ficha de 3 A","As fichas representam medidas distintas."),option("mark","Ajustar o marcador a 2","Escolha primeiro a escala B."),option("tray","Encaminhar a ficha de 2 B","Confira o registro antes de transferir.")
    ],["scale","mark","record","tray"],false,board("potion","Medidor didático B",["Cartão: 2 B · ficha nova.","Escala B selecionada.","Indicador: 2 B.","Registro: 2 B confirmado.","Ficha encaminhada, sem misturar escalas."])),
    line("Correção e feedback","Você distinguiu as escalas A e B e conservou os registros. Uma quantidade medida na escala errada não atende ao cartão."),
    line("Registro no guia","Medir: ler o cartão, selecionar a escala, ajustar o indicador, registrar, transferir. Essas marcas são exclusivamente fictícias."),
    sequence("Aplicação prática","O indicador da bancada mostra 4 A, mas o registro pede 3 A. Corrija a divergência sem adicionar outra ficha.",[
      option("fix","Reajustar de acordo com o cartão","Pare a transferência antes de corrigir."),option("stop","Suspender a transferência","A divergência exige uma pausa."),option("verify","Conferir o indicador e registrar 3 A","Confirme após reajustar."),option("guess","Aceitar a diferença como aproximação","O cartão exige correspondência.")
    ],["stop","fix","verify"],false,board("potion","Conferência do medidor",["Indicador 4 A · solicitado 3 A.","Transferência suspensa.","Indicador reajustado a 3 A.","Registro corrigido."]))
  ]},
  {id:"y1_transfiguracao_02",subjectId:"transfiguracao",discipline:"Transfiguração",teacher:"Eveline Thorne",title:"Forma, matéria e observação",year:1,prerequisites:["y1_transfiguracao_01"],stages:[
    line("Preparação","Use somente as fichas de forma autorizadas. Nesta aula, o objetivo é observar o que permanece quando a forma muda."),
    line("Introdução","Forma é o contorno: quadrado, círculo, losango. Matéria é a composição indicada na ficha: madeira ou pedra. Duas fichas de contorno igual podem ter matérias diferentes."),
    line("Demonstração","Em uma ficha quadrada de madeira, mudo o modelo para círculo. A legenda continua madeira: apenas a forma foi alterada. Registro o resultado e restauro o quadrado."),
    choice("Prática acompanhada","O modelo mudou de quadrado para círculo, e a legenda permanece madeira. O que mudou?",[
      option("matter","Somente a matéria","A legenda não mudou."),option("shape","Somente a forma","Correto: o contorno mudou e a matéria permanece."),option("both","Forma e matéria","A legenda indica preservação da matéria.")
    ],"shape",board("transform","Ficha ◯ / madeira",["□ Madeira → ○ Madeira."])),
    sequence("Exercício individual","Transforme apenas a forma de uma ficha triangular de pedra para losango e depois restaure.",[
      option("restore","Restaurar o triângulo","Restaure após conferir o resultado."),option("observe","Registrar triângulo / pedra","Observe o estado inicial antes de escolher."),option("model","Selecionar losango, sem mudar matéria","Registre primeiro o estado original."),option("compare","Conferir losango / pedra","Compare o resultado após selecionar o modelo."),option("wrong","Trocar a legenda para madeira","O exercício não autoriza mudança de matéria.")
    ],["observe","model","compare","restore"],false,board("transform","Ficha de forma e matéria",["△ Pedra · modelo inicial.","△ Pedra · estado registrado.","◇ Pedra · forma alterada.","◇ Pedra · matéria conferida.","△ Pedra · estado restaurado."])),
    line("Correção e feedback","A observação separou as características. Se a legenda de matéria mudar sem autorização, interrompa, restaure e peça orientação."),
    line("Registro no guia","O registro inicial conserva duas informações independentes: contorno e matéria. Uma alteração autorizada não implica autorização para alterar a outra."),
    sequence("Aplicação prática","A ficha mostra círculo / madeira, após uma alteração autorizada apenas de forma sobre quadrado / pedra. Identifique a irregularidade e restaure.",[
      option("notice","Identificar a matéria divergente","Compare a legenda com o registro de origem."),option("restore","Restaurar quadrado / pedra","Interrompa antes de restaurar."),option("pause","Interromper a prática","Identifique primeiro a divergência."),option("continue","Continuar porque o círculo está correto","A matéria também precisa corresponder.")
    ],["notice","pause","restore"],false,board("transform","Modelo divergente",["○ Madeira · origem □ Pedra.","Matéria divergente identificada.","Prática interrompida.","□ Pedra · origem restaurada."]))
  ]},
  {id:"y1_historia_02",subjectId:"historia",discipline:"História da Magia",teacher:"Magnus Everhart",title:"Tradição oral e registro",year:1,prerequisites:["y1_historia_01"],stages:[
    line("Preparação","Temos um relato oral de treinamento e uma ficha escrita de oficina. São exemplos didáticos, não fatos novos da fundação da Aurora."),
    line("Introdução","Tradição oral transmite lembranças pela fala. Um registro pode preservar detalhes, mas também omitir ou interpretar. Separe o que a pessoa viu do que ouviu de outros e identifique a autoria."),
    line("Demonstração","A testemunha diz: 'Vi a lanterna acender; disseram que foi na terceira hora'. Registre a luz como observação direta. A hora é informação recebida, a confirmar."),
    choice("Prática acompanhada","Qual parte desse relato é uma observação direta?",[
      option("time","A terceira hora","O horário foi ouvido de outra pessoa."),option("light","A lanterna acendeu","Correto: a testemunha afirma que viu a luz."),option("cause","A causa do fenômeno","O relato não informa a causa.")
    ],"light"),
    sequence("Exercício individual","Outra testemunha ouviu o sino e recebeu a notícia de um visitante. A ficha de treino menciona sino, mas não visitante. Organize a análise sem inventar fatos.",[
      option("record","Registrar o sino e a notícia não confirmada separadamente","Separe e compare as evidências antes de escrever."),option("source","Anotar quem relatou e o que observou","Comece identificando a fonte."),option("compare","Comparar o relato à ficha escrita","Após identificar a fonte, compare as evidências."),option("assume","Concluir que o visitante tocou o sino","Não há evidência dessa relação.")
    ],["source","compare","record"]),
    line("Correção e feedback","O sino é mencionado por duas fontes; o visitante permanece uma informação a verificar. Discordância não deve ser apagada para deixar o relato mais simples."),
    line("Registro no guia","Registre autoria, contexto, observação direta, informação recebida e o grau de confirmação. Não transforme hipótese em certeza."),
    choice("Aplicação prática","Uma nova ficha confirma o visitante, mas não diz o motivo da visita. Qual anotação cabe no diário?",[
      option("reason","Afirmar que veio por causa do sino","O motivo não consta na ficha."),option("verified","Visitante confirmado; motivo em aberto","Correto: preserve o fato confirmado e a incerteza."),option("erase","Apagar tudo porque falta uma informação","Uma evidência parcial continua útil.")
    ],"verified")
  ]},
  {id:"y1_herbologia_02",subjectId:"herbologia",discipline:"Herbologia",teacher:"Lysandra Florent",title:"Partes de uma planta",year:1,prerequisites:["y1_herbologia_01"],stages:[
    line("Preparação","Abra o modelo didático desenhado da Lumifolha. Observe a ilustração: não toque nem colha plantas reais."),
    line("Introdução","No fichário, raiz fica abaixo da linha do solo; caule liga a raiz às folhas; folha é o órgão arredondado acima do caule. Compare a posição no desenho, não apenas a cor."),
    line("Demonstração","Marcamos primeiro a raiz no desenho, seguimos o caule e por fim identificamos a folha. A peça destacável da ilustração não é uma autorização de colher."),
    choice("Prática acompanhada","Que parte liga a raiz às folhas no modelo Lumifolha?",[
      option("root","Raiz","A raiz aparece abaixo da linha do solo."),option("stem","Caule","Correto: o caule conecta a raiz à parte aérea."),option("leaf","Folha","A folha aparece unida ao caule.")
    ],"stem",board("plant","Fichário: modelo Lumifolha",["Folha ○ · Caule │ · Solo ─ · Raiz ⤓"])),
    sequence("Exercício individual","Identifique as três partes indicadas no desenho de Brumavinco, da base ao topo, e registre.",[
      option("leaf","Marcar folha serrilhada","Siga a ordem da base ao topo."),option("root","Marcar raiz abaixo do solo","Comece pela base."),option("stem","Marcar caule acima do solo","Localize a raiz antes."),option("record","Registrar os três rótulos","Registre ao completar as identificações.")
    ],["root","stem","leaf","record"],false,board("plant","Fichário: modelo Brumavinco",["Modelo sem rótulos.","Raiz identificada.","Raiz e caule identificados.","Raiz, caule e folha identificados.","Ilustração registrada."])),
    line("Correção e feedback","Apesar do contorno diferente das folhas, você reconheceu sua posição. Se alguma parte estiver escondida, não imagine sua aparência."),
    line("Registro no guia","Identifique pelas posições relativas e registre o que realmente foi observado. Nenhuma observação implica autorização de colher."),
    choice("Aplicação prática","Na bancada, uma ficha mostra apenas folhas e caule; a parte subterrânea está oculta. Como registrar?",[
      option("assume","Desenhar raízes observadas que não viu","Não invente observações."),option("unknown","Registrar folhas e caule; raiz não observada","Correto: preserve a diferença entre evidência e hipótese."),option("pull","Arrancar a planta para conferir","Não manipule modelos ou plantas sem autorização.")
    ],"unknown",board("plant","Vista incompleta",["Folhas e caule visíveis · solo opaco."]))
  ]},
  {id:"y1_caligrafia_runica_02",subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title:"Ael: luz",year:1,prerequisites:["y1_caligrafia_runica_01"],stages:[
    line("Preparação","Recupere o traçado de Ael aprendido na aula anterior. O quadro didático é para estudar significado e reconhecer inscrições, não para ativar mecanismos."),
    line("Introdução","Ael significa luz. O formato do modelo tem duas hastes inclinadas e uma travessa. A semelhança de uma marca incompleta não basta para afirmar sua identidade."),
    line("Demonstração","Vejo duas diagonais e uma travessa central no cartão. Comparo com Ael e registro 'luz' no caderno. A runa escrita não equivale automaticamente a um feitiço."),
    choice("Prática acompanhada","Qual interpretação corresponde ao modelo Ael estudado?",[
      option("protection","Proteção","A aula estudou Ael, que significa luz."),option("light","Luz","Correto: Ael é a runa da luz."),option("spell","Conjuração automática de Lumen","Uma inscrição não executa um feitiço por si só.")
    ],"light"),
    sequence("Exercício individual","Reconstrua o modelo apenas no quadro didático e associe seu significado.",[
      option("meaning","Registrar o significado luz","Primeiro reproduza e confira a forma."),option("rise","╱ Haste ascendente","Comece pela primeira haste."),option("fall","╲ Haste descendente","A segunda haste fecha o ângulo."),option("cross","─ Travessa central","Faça as duas hastes antes da travessa.")
    ],["rise","fall","cross","meaning"],false),
    line("Correção e feedback","O sinal e o significado foram relacionados corretamente. Não confira uma inscrição apenas pelo efeito que espera encontrar."),
    line("Registro no guia","Ael: luz. Duas hastes e travessa. A leitura exige contexto e marcas suficientes; o registro do significado não concede acesso automático."),
    sequence("Aplicação prática","Uma inscrição de treino apresenta duas hastes, mas a travessa está desgastada. Faça uma análise sem alterar a superfície.",[
      option("report","Registrar hipótese de Ael e desgaste","Compare antes de registrar."),option("observe","Inspecionar as marcas existentes","Comece pela observação."),option("compare","Comparar as marcas ao modelo Ael","Observe antes de comparar."),option("cast","Ativar uma magia para forçar confirmação","Não force uma inscrição incompleta.")
    ],["observe","compare","report"])
  ]}
];
