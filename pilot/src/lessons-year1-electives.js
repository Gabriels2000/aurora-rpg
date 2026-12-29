// First-year electives use local visual exercises only. No sound, new pet,
// room unlock, or external clock is involved.
const line=(phase,text)=>({phase,type:"dialogue",text});
const option=(id,label,feedback)=>({id,label,feedback});
const choice=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct});
const sequence=(phase,text,options,order,guided=false)=>({phase,type:"sequence",text,options,order,guided});
export const Y1_ELECTIVES_INTRO=[
 {id:"y1_astronomia_01",subjectId:"astronomia",discipline:"Astronomia",teacher:"Isolde Ravenshade",title:"Orientação noturna segura",year:1,prerequisites:[],stages:[
   line("Preparação","Hoje estudamos a orientação noturna em uma carta didática. A atividade ocorre no relógio interno da academia; não depende da hora real."),
   line("Introdução","Antes de observar o céu, confirme o ponto autorizado, uma referência fixa e a saída. Uma luz distante pode parecer próxima; não atravesse áreas bloqueadas para segui-la."),
   line("Demonstração","Na carta de treino, a escadaria é nossa referência e a abertura do mirante é o ponto de observação autorizado. Oriente o desenho pela escadaria, observe as marcas e registre o caminho de volta."),
   sequence("Prática acompanhada","Organize a observação no observatório didático.",[
     option("observe","Observar as marcas celestes","Primeiro escolha o ponto e a referência."),option("point","Confirmar o ponto autorizado","Comece pela posição segura."),option("reference","Identificar a escadaria de referência","Confirme o ponto antes de orientar a carta."),option("return","Registrar o retorno","Depois da observação, anote o caminho de volta.")
   ],["point","reference","observe","return"],true),
   choice("Exercício individual","Na carta, uma estrela de referência está coberta por uma nuvem desenhada. A escadaria continua visível. Qual ação é adequada?",[
     option("follow","Sair da área para seguir a estrela","Não deixe a área autorizada."),option("record","Manter a referência terrestre e anotar a estrela não observada","Correto: registre o limite da observação."),option("guess","Marcar a posição exata da estrela sem vê-la","Não invente medições.")
   ],"record"),
   line("Correção e feedback","Você distinguiu uma referência segura de uma observação incompleta. A qualidade de um registro importa mais que preencher todas as posições."),
   line("Registro no guia","Ponto autorizado, referência fixa, marcas observadas e rota de retorno. O mapa de treino não autoriza entrada em mirantes fechados."),
   sequence("Aplicação prática","Uma indicação no mapa do observatório aponta a uma porta fechada. Proceda sem ultrapassar a restrição.",[
     option("force","Forçar a porta para conferir","A porta não é uma autorização."),option("stop","Parar na área autorizada","Primeiro respeite o limite."),option("note","Registrar que a observação é parcial","Depois de parar, anote o limite."),option("return","Usar a rota conhecida ou pedir orientação","Preserve o caminho seguro.")
   ],["stop","note","return"])
 ]},
 {id:"y1_musica_arcana_01",subjectId:"musica_arcana",discipline:"Música Arcana",teacher:"Lucien Bellamy",title:"Ritmo como sequência visual",year:1,prerequisites:[],stages:[
   line("Preparação","Este estudo é inteiramente silencioso. Vamos ler formas e intervalos em uma partitura visual, sem produzir som."),
   line("Introdução","O círculo representa um pulso visual, a linha representa uma pausa e o losango representa um destaque. Leia as marcas da esquerda para a direita; a ordem é mais importante que a velocidade."),
   line("Demonstração","Modelo: ○ ○ — ◇. Reproduza os dois círculos, depois a pausa e o losango. Compare cada posição com o modelo; não execute a sequência às pressas."),
   sequence("Prática acompanhada","Leia o modelo ○ ○ — ◇ e reproduza a sequência visual no caderno.",[
     option("accent","◇ Destaque","O destaque encerra o modelo."),option("pause","— Pausa","A pausa vem depois dos dois círculos."),option("first","○ Primeiro círculo","Comece pelo círculo à esquerda."),option("second","○ Segundo círculo","Repita o pulso na segunda posição.")
   ],["first","second","pause","accent"],true),
   sequence("Exercício individual","Novo modelo: ◇ — ○ ◇. Selecione as quatro marcas na mesma ordem, sem indicação.",[
     option("pause","— Pausa","A pausa é a segunda posição."),option("accent2","◇ Último destaque","O último destaque encerra o modelo."),option("circle","○ Círculo","O círculo vem depois da pausa."),option("accent1","◇ Primeiro destaque","Comece pelo destaque da esquerda.")
   ],["accent1","pause","circle","accent2"]),
   line("Correção e feedback","Você reproduziu duas sequências sem som. Trocar uma marca muda o padrão visual; compare antes de registrar."),
   line("Registro no guia","○ pulso, — pausa, ◇ destaque. A partitura visual é uma representação acadêmica; não é efeito sonoro nem um feitiço."),
   choice("Aplicação prática","O cartão mostra ○ — ◇; o caderno contém ○ ◇ —. Como corrigir?",[
     option("faster","Repetir mais rápido","A velocidade não corrige posições."),option("reorder","Revisar as posições 2 e 3 e colocar a pausa antes do destaque","Correto: a ordem visual corresponde ao cartão."),option("ignore","Aceitar porque as formas são as mesmas","O padrão depende também da ordem.")
   ],"reorder")
 ]},
 {id:"y1_criaturas_intro_01",subjectId:"criaturas_intro",discipline:"Introdução às Criaturas",teacher:"Morgana Whitethorn",title:"Observação sem aproximação",year:1,prerequisites:[],stages:[
   line("Preparação","O caderno mostra a silhueta de uma criatura de estudo. Não precisamos capturá-la, treiná-la ou adquirir um companheiro para observar."),
   line("Introdução","Uma observação responsável conserva distância e rota de saída. Registre postura, deslocamento e contexto; não conclua que uma criatura está amigável só porque permanece imóvel."),
   line("Demonstração","Observe do lugar indicado. O modelo mostra orelhas erguidas e corpo parado. Registre exatamente esses sinais; não atribua emoção ou poder sem evidência."),
   choice("Prática acompanhada","A figura mostra uma criatura de orelhas erguidas, imóvel. Qual descrição é uma observação?",[
     option("emotion","Ela gosta de mim e quer me seguir","A postura não prova essa intenção."),option("visible","Orelhas erguidas e corpo imóvel","Correto: descreve apenas o que o modelo mostra."),option("power","Ela domina uma magia especial","Não há evidência de poderes.")
   ],"visible"),
   sequence("Exercício individual","No fichário, a silhueta muda de posição. Registre o deslocamento de modo responsável, sem aproximar-se.",[
     option("record","Anotar a mudança de posição","Observe antes de registrar."),option("distance","Manter o ponto de observação","Cuide primeiro da distância."),option("watch","Observar a direção do deslocamento","Mantenha distância antes de observar."),option("approach","Seguir a criatura de perto","A observação não justifica aproximação.")
   ],["distance","watch","record"]),
   line("Correção e feedback","A observação descreve os sinais, não inventa uma intenção. A presença de Temporus na academia não significa que todos os animais possam ser companheiros."),
   line("Registro no guia","Observar à distância, registrar postura e deslocamento, respeitar o habitat e pedir orientação quando a informação for insuficiente."),
   choice("Aplicação prática","A criatura de estudo desaparece atrás de uma passagem fechada. Qual resposta respeita a observação?",[
     option("chase","Entrar na passagem e persegui-la","Não ultrapasse uma restrição."),option("pause","Registrar a perda de visão e interromper a observação","Correto: não invente o que não conseguiu ver."),option("bond","Supor um vínculo por ter visto a criatura","Observar não concede um companheiro.")
   ],"pause")
 ]},
 {id:"y1_caligrafia_runica_03",subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title:"Vor: proteção",year:1,prerequisites:["y1_caligrafia_runica_02"],stages:[
   line("Preparação","Retome Ael, luz, e estude agora Vor, proteção. Os exercícios são reproduções didáticas, não ativação de barreiras."),
   line("Introdução","Vor é representado pelo modelo de três lados: duas hastes inclinadas e uma base. Ael tem travessa central. A posição da linha horizontal distingue os dois guias."),
   line("Demonstração","Reproduzo Vor no quadro: haste esquerda do alto à base, haste direita e linha inferior. Depois comparo o contorno fechado com o guia."),
   choice("Prática acompanhada","Qual informação distingue Vor do modelo Ael?",[
     option("same","Os dois significam luz","Ael significa luz; Vor significa proteção."),option("base","Vor apresenta a linha na base, e significa proteção","Correto: posição do traço e significado são diferentes."),option("cast","Vor é uma proteção automática quando escrito","Um símbolo estudado não é uma conjuração.")
   ],"base"),
   sequence("Exercício individual","Reproduza o contorno de Vor e associe o significado.",[
     option("meaning","Registrar proteção","Compare o contorno antes de registrar."),option("left","╱ Primeira haste","Comece por um dos lados do modelo guarnecido."),option("right","╲ Segunda haste","Trace a segunda haste depois da primeira."),option("base","─ Base","Faça os lados antes da base.")
   ],["left","right","base","meaning"]),
   line("Correção e feedback","A posição da linha inferior diferencia Vor do traçado de Ael. Um traço incompleto exige uma leitura provisória."),
   line("Registro no guia","Vor: proteção. Compare o contorno e a linha inferior. Não tente ativar uma proteção a partir de uma reprodução didática."),
   choice("Aplicação prática","A marca contém dois traços inclinados e uma linha incompleta perto da base. O que cabe no diário?",[
     option("proof","Concluir que existe uma proteção ativa","A marca não comprova ativação."),option("possible","Registrar a hipótese de Vor e o desgaste do traço","Correto: preserve a hipótese e a evidência."),option("overwrite","Completar a linha na inscrição real","Nunca altere o objeto histórico.")
   ],"possible")
 ]}
];
// The diagrams progress on accepted selections only. They are visual
// teaching aids driven by the same saved stage/step records.
const visual=(id,n,kind,caption,states)=>{
  const lesson=Y1_ELECTIVES_INTRO.find(x=>x.id===id),stage=lesson.stages[n];
  if(stage.type!=="sequence"||states.length!==stage.order.length+1)throw Error("Invalid elective diagram "+id);
  stage.simulation={kind,caption,states};
};
visual("y1_astronomia_01",3,"sky-navigation","Carta didática do ponto autorizado",["Carta não orientada.","Ponto autorizado marcado.","Escadaria de referência identificada.","Observação registrada.","Retorno conhecido registrado."]);
visual("y1_musica_arcana_01",3,"visual-rhythm-a","Partitura estritamente visual: ○ ○ — ◇",["Modelo pronto.","Primeiro círculo registrado.","Segundo círculo registrado.","Pausa registrada.","Destaque registrado."]);
visual("y1_musica_arcana_01",4,"visual-rhythm-b","Partitura estritamente visual: ◇ — ○ ◇",["Modelo pronto.","Primeiro destaque registrado.","Pausa registrada.","Círculo registrado.","Último destaque registrado."]);
visual("y1_criaturas_intro_01",4,"creature-observation","Modelo didático · observação à distância",["Modelo em repouso.","Distância respeitada.","Deslocamento observado.","Registro concluído sem aproximação."]);
visual("y1_caligrafia_runica_03",4,"vor","Quadro rúnico · Vor",["Modelo apagado.","Primeira haste.","Segunda haste.","Base concluída.","Proteção registrada no guia, sem conjuração."]);
