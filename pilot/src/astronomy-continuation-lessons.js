const l=(phase,text)=>({type:'dialogue',phase,text});const o=(id,label,feedback)=>({id,label,feedback});const c=(phase,text,options,correct)=>({type:'choice',phase,text,options,correct});const s=(phase,text,options,order)=>({type:'sequence',phase,text,options,order});
export const ASTRONOMY_CONTINUATION_LESSONS=[{id:'y1_astronomia_04',subjectId:'astronomia',discipline:'Astronomia',teacher:'Isolde Ravenshade',title:'Fases aparentes',year:1,prerequisites:['y1_astronomia_03'],stages:[
 l('Preparação','No Observatório, observe a carta didática de fases aparentes. O disco é uma representação, não o céu em tempo real; não use instrumento para olhar fontes luminosas reais.'),
 l('Introdução','A fração iluminada aparente muda conforme a geometria de iluminação e observação. A carta usa três desenhos simplificados: crescente estreito, metade aparente e disco iluminado quase inteiro.'),
 l('Demonstração','No modelo, a referência à esquerda representa o crescente; a inferior, metade; a direita, quase cheio. Compare o tamanho da área clara sem inventar data, trajetória ou horário.'),
 c('Prática acompanhada','O desenho apresenta aproximadamente metade do disco iluminado. Qual registro corresponde?',[o('crescent','Crescente estreito','A área clara é maior.'),o('half','Metade aparente','Correto: registre a área iluminada aparente.'),o('full','Quase inteiro','A área clara não corresponde a quase todo o disco.')],'half'),
 s('Exercício individual','Ordene as fichas pela fração iluminada aparente, do menor para o maior, sem atribuir uma data.',[o('full','Quase inteiro','Termine com maior fração.'),o('crescent','Crescente estreito','Comece com menor fração.'),o('half','Metade','O valor intermediário vem depois.')],['crescent','half','full']),
 l('Correção e feedback','A ordem das formas descreve a área visível no modelo, não a cronologia de uma observação real. Caminhe ao redor da carta no Observatório para conferir os três desenhos.'),
 l('Registro no guia','Fração visível, descrição, limite da evidência. Sem data ou direção inventadas.'),
 c('Aplicação prática','Encontrou um desenho com metade do disco iluminado, sem data. Qual conclusão é sustentada?',[o('day','Uma data exata de observação','O desenho isolado não estabelece a data.'),o('route','A posição do astro no horizonte','Não existe referência do horizonte.'),o('fraction','A aparência de metade iluminada, sem data ou posição confirmada','Correto: registre somente o que o desenho permite.')],'fraction')
]}];
// Original didactic approximations; the constellation names are canonical,
// their classroom diagrams are not claims about the outside world's sky.
const chartLesson=(num,title,intro,demo,practice,options,correct,orderLabel,orderOptions,order,application,applyOptions,answer)=>({
 id:'y1_astronomia_'+String(num).padStart(2,'0'),subjectId:'astronomia',discipline:'Astronomia',teacher:'Isolde Ravenshade',title,year:1,prerequisites:['y1_astronomia_'+String(num-1).padStart(2,'0')],stages:[
 l('Preparação','Na mesa de observação, prepare o caderno e compare os marcos do exercício. Não observe fontes luminosas reais.'),
 l('Introdução',intro),l('Demonstração',demo),
 c('Prática acompanhada',practice,options,correct),s('Exercício individual',orderLabel,orderOptions,order),
 l('Correção e feedback','Compare o registro com a carta física e respeite as posições de referência. Um desenho de aula não demonstra horário, distância ou posição real.'),
 l('Registro no guia','Percorra os marcadores da carta no Observatório. A avaliação exige a observação presencial registrada.'),
 c('Aplicação prática',application,applyOptions,answer)
 ]});
ASTRONOMY_CONTINUATION_LESSONS.push(
 chartLesson(5,'Mapa do céu simplificado',
 'Uma carta simplificada utiliza centro, orientação e referências de posição; ela deixa de fora detalhes que não foram observados.',
 'Na carta didática, o ponto azul está à esquerda do centro e o dourado à direita. A marca norte fixa permite conferir a orientação.',
 'Ao virar a carta, o que deve ser conferido antes de registrar a posição?', [o('orientation','A marca fixa de orientação','Correto.'),o('brightness','A cor mais clara','A cor não confirma a orientação.'),o('distance','A distância real do astro','A carta não informa distância.')],'orientation',
 'Ordene o trabalho de leitura.',[o('read','Conferir os pontos',''),o('record','Registrar as posições',''),o('align','Conferir a referência','')],['align','read','record'],
 'O ponto azul aparece à esquerda com a referência no alto. O que a carta sustenta?',[o('left','Posição à esquerda nesta representação','Correto.'),o('orbit','Órbita real do ponto','Não foi medida.'),o('hour','Horário exato','Não consta da carta.')],'left'),
 chartLesson(6,'Cervo Prateado',
 'Nesta aula o Cervo Prateado é representado por um conjunto didático de marcas. Reconhecer o arranjo exige comparar relações entre os pontos, não apenas a cor.',
 'O modelo tem dois grupos laterais altos e um ponto inferior de referência. O lado esquerdo e o direito correspondem às duas extensões acima do ponto inferior.',
 'Que característica permite distinguir o modelo de referência?',[o('shape','Duas extensões superiores e referência inferior','Correto.'),o('color','Qualquer estrela de cor prateada','Cor não basta.'),o('count','Uma marca isolada','Não corresponde à figura.')],'shape',
 'Compare as partes do modelo, deixando a síntese para o fim.',[o('right','Extensão direita',''),o('left','Extensão esquerda',''),o('bottom','Referência inferior',''),o('copy','Registrar conjunto','')],['left','right','bottom','copy'],
 'Uma extensão não aparece em outra carta. O que você registra?',[o('partial','Correspondência parcial, sem confirmar o conjunto','Correto.'),o('same','Identificação completa','Falta evidência.'),o('never','O conjunto não existe','A carta parcial não demonstra isso.')],'partial'),
 chartLesson(7,'Coroa Boreal',
 'A forma utilizada para a Coroa Boreal na aula é um arco de marcas acima de uma linha de referência. O intervalo entre marcas também importa.',
 'Comece no extremo esquerdo, alcance a marca central superior e termine no extremo direito. Uma linha de pontos diferente não deve ser registrada como o mesmo arco.',
 'Qual registro descreve o desenho da aula?',[o('straight','Uma linha vertical de marcas','Não corresponde.'),o('arch','Arco entre os extremos e a referência superior','Correto.'),o('single','Uma única marca','Não corresponde.')],'arch',
 'Reconstitua a ordem de leitura do arco.',[o('right','Extremo direito',''),o('mid','Centro superior',''),o('left','Extremo esquerdo','')],['left','mid','right'],
 'Se a marca central estiver encoberta, qual atitude é adequada?',[o('skip','Completar pela memória sem ressalva','Não é observação.'),o('note','Registrar as duas extremidades e indicar a lacuna','Correto.'),o('reject','Destruir o registro','Pode ser preservado como parcial.')],'note'),
 chartLesson(8,'Três Lanternas',
 'O modelo de Três Lanternas utiliza três marcas com posições distintas. A leitura deve manter as três relações de posição, sem confundir linha e triângulo.',
 'Na carta de aula, as duas marcas laterais ficam acima da marca inferior. Compare o trio completo antes de registrar a forma.',
 'Qual desenho corresponde ao modelo?',[o('triangle','Duas marcas laterais e uma inferior formando triângulo','Correto.'),o('line','Três marcas em linha','Não corresponde.'),o('two','Somente duas marcas','Falta uma marca.')],'triangle',
 'Siga o percurso de conferência do trio.',[o('south','Marca inferior',''),o('west','Marca esquerda',''),o('east','Marca direita',''),o('record','Registrar o trio','')],['west','south','east','record'],
 'Um ponto desaparece na observação seguinte. Como conservar o registro?',[o('erase','Apagar a observação anterior','Ela continua documentada.'),o('infer','Adivinhar o ponto ausente','A observação não permite.'),o('compare','Manter o registro anterior e anotar a observação atual parcial','Correto.')],'compare')
);

// Each later chart is a local didactic model, not a real sky map or clock.
const canonLater=(num,title,prep,intro,demo,practice,sequence,feedback,guide,final)=>({
 id:"y1_astronomia_"+String(num).padStart(2,"0"),subjectId:"astronomia",discipline:"Astronomia",teacher:"Isolde Ravenshade",title,year:1,prerequisites:["y1_astronomia_"+String(num-1).padStart(2,"0")],stages:[
 l("Preparação",prep),l("Introdução",intro),l("Demonstração",demo),c("Prática acompanhada",...practice),s("Exercício individual",...sequence),l("Correção e feedback",feedback),l("Registro no guia",guide),c("Aplicação prática",...final)
 ]});
ASTRONOMY_CONTINUATION_LESSONS.push(
 canonLater(9,"Registrar posição",
 "Observe a carta local de registro, eixo norte e três marcas de formas distintas. Não representa o céu real.",
 "Uma posição relativa depende de uma referência explícita. Descreva a direção observada, sem inferir distância.",
 "A carta mostra losango azul a oeste, triângulo dourado a leste e círculo cinza ao sul. O marco norte é fixo.",
 ["O losango azul está à esquerda com norte no alto. Qual anotação é adequada?",[o("east","Leste da referência","Observe a orientação do modelo."),o("west","Oeste da referência","Correto."),o("far","Mais distante da referência","A carta não demonstra distância.")],"west"],
 ["Organize o registro.",[o("note","Registrar símbolos e posições relativas","Finalize."),o("north","Conferir a referência norte","Comece pela referência."),o("symbols","Identificar símbolos da carta","Compare antes de registrar.")],["north","symbols","note"]],
 "Caminhe aos marcadores físicos e confira os dois pontos. Não precisa alterar a carta.",
 "Registro de posição: referência, símbolo, direção e limite da evidência.",
 ["Uma carta não fornece escala. O que pode registrar?",[o("relative","Posição relativa observada, distância indeterminada","Correto."),o("length","Distância física em unidades reais","Não há escala."),o("time","Horário exato","Não há referência temporal.")],"relative"]),
 canonLater(10,"Comparar noites",
 "Compare os dois estados didáticos A e B, sem observar o céu real e sem depender de horário do aparelho.",
 "Uma comparação precisa conservar a referência; diferenças de posição não explicam sua causa.",
 "No estado A, o ponto azul permanece a oeste e o dourado está abaixo da referência. Ao confirmar o marco comum, B mostra o dourado a leste.",
 ["Que procedimento torna as duas cartas comparáveis?",[o("rotate","Girar B livremente até parecer com A","Isso altera a referência."),o("reference","Manter a referência fixa e comparar posições","Correto."),o("date","Deduzir uma data real pela diferença","O modelo não fornece datas.")],"reference"],
 ["Organize a comparação A/B.",[o("compare","Comparar o segundo estado e registrar diferença","Termine com a comparação."),o("a","Conferir A","Observe o primeiro estado."),o("fixed","Confirmar marco comum","Compare somente após conferir a referência.")],["a","fixed","compare"]],
 "Confira a marca física de A, o marco comum e a nova posição visível em B; a carta muda por recibo de prática e não pelo horário real.",
 "Comparar noites: A/B, referência constante, posição diferente e causa não demonstrada.",
 ["O ponto dourado aparece em outra posição de B. Qual conclusão sustenta o exercício?",[o("cause","Foi causada por um movimento específico do astro","A causa não foi demonstrada."),o("observed","A posição representada difere entre A e B","Correto."),o("date","A observação aconteceu numa data conhecida","Sem dados de data.")],"observed"]),
 canonLater(11,"Calendário celeste",
 "Examine o anel local de três janelas simbólicas. Não é o relógio do jogo nem um calendário astronômico real.",
 "Um calendário de estudo organiza registros por referências ordenadas. A representação não permite pular o calendário acadêmico.",
 "Janela I marcada por disco, referência II por triângulo e III por losango. A ordem é a indicada no modelo.",
 ["Qual anotação descreve o anel didático?",[o("dates","Datas reais de fenômenos celestes","Não há datas no modelo."),o("skip","Avançar automaticamente o período escolar","O calendário acadêmico é independente."),o("windows","Três janelas simbólicas em ordem, sem data real","Correto.")],"windows"],
 ["Ordene as referências mostradas.",[o("last","Janela III · losango","Termine pela terceira."),o("first","Janela I · disco","Comece pela primeira."),o("middle","Referência II · triângulo","A referência central vem depois.")],["first","middle","last"]],
 "Percorra fisicamente as três marcas do anel e registre a ordem. Nenhuma ação avança a data ou concede permissão.",
 "Calendário celeste: sequência didática, marco de comparação, limites do modelo.",
 ["Uma janela simbólica foi registrada. O que mudou no calendário real?",[o("none","Nada; apenas o registro didático","Correto."),o("day","O dia avançou","Não é o relógio."),o("event","Uma nova autorização foi concedida","A prática não concede acesso.")],"none"]),
 canonLater(12,"Instrumentos de observação",
 "Observe um instrumento de alinhamento inerte, sem lente funcional ou fonte luminosa real. A atividade é apenas uma maquete.",
 "A referência deve ser conferida antes de manipular o modelo; uma leitura de instrumento depende do alinhamento.",
 "O aro está inicialmente desviado. Depois da ação física indicada, a posição do ponteiro compara-se ao marco fixo.",
 ["Qual é o primeiro passo seguro no modelo?",[o("force","Mover o aro sem conferir o marco","A referência precisa ser verificada."),o("check","Identificar a referência fixa","Correto."),o("sky","Apontar um instrumento real para uma fonte luminosa","A maquete não autoriza isso.")],"check"],
 ["Ordene o procedimento de estudo.",[o("report","Registrar a posição conferida","Finalize com a ficha."),o("reference","Verificar o marco fixo","Comece pela referência."),o("align","Comparar o aro com a referência","Alinhe apenas o simulacro.")],["reference","align","report"]],
 "A ação no aro muda visualmente o modelo, conservando a carta, e a confirmação ocorre no marcador próprio.",
 "Instrumentos: identificação, alinhamento didático, conferência de referência, sem utilização externa.",
 ["O aro da maquete está alinhado. Qual conclusão?",[o("verified","Alinhamento do modelo conferido","Correto."),o("distance","Distância real medida","A maquete não contém instrumento funcional."),o("power","Um novo poder foi aprendido","Nenhuma magia nova nesta aula.")],"verified"]),
 canonLater(13,"Escala e distância aparente",
 "Examine dois discos de extensões visuais diferentes e uma régua de comparação didática.",
 "Tamanho aparente é uma medida visual relativa. Sem informação adicional, diferenças aparentes não determinam distâncias físicas.",
 "O disco azul é menor no desenho, o dourado maior. A régua compara os contornos; não é escala de trajetos reais.",
 ["O disco dourado aparece maior. Qual registro é sustentado?",[o("closer","Está necessariamente mais perto","Tamanho aparente não basta."),o("larger","Tem extensão aparente maior no modelo","Correto."),o("mass","Possui massa maior","A carta não demonstra massa.")],"larger"],
 ["Organize o registro visual.",[o("scale","Conferir a régua e marcar o limite","Finalize a comparação."),o("small","Comparar o disco menor","Comece pela referência visual."),o("large","Comparar o disco maior","Examine o segundo contorno.")],["small","large","scale"]],
 "Confira os dois discos e a régua física. A placa final identifica que a distância permanece indeterminada.",
 "Escala aparente: contorno comparado, referência, distância não inferida.",
 ["Nenhuma distância foi indicada na carta. O que registrar?",[o("unknown","A diferença aparente, com distância não determinada","Correto."),o("equal","Ambos têm distância igual","Não foi demonstrado."),o("measure","Uma distância física deduzida do tamanho","Não há dados suficientes.")],"unknown"]),
 canonLater(14,"Ler uma carta celeste",
 "Leia a carta original da Academia, com norte fixo, legenda dos símbolos e três posições.",
 "Uma leitura ordenada começa pela referência, passa pela legenda e termina no registro de posições e evidências.",
 "Losango azul a oeste, círculo cinza ao sul e triângulo dourado a leste; os três aparecem sob legenda didática.",
 ["Antes de registrar o triângulo, o que deve ser confirmado?",[o("date","Uma data real de nascimento do astro","A carta não traz data."),o("north","Orientação fixa e significado do símbolo na legenda","Correto."),o("magic","O poder associado ao símbolo","Não há poder indicado.")],"north"],
 ["Organize a leitura dos três símbolos.",[o("record","Registrar posições relativas e limite da carta","Finalize."),o("orientation","Conferir norte e legenda","Comece pelo referencial."),o("symbols","Localizar os três símbolos distintos","Leia os marcadores reais.")],["orientation","symbols","record"]],
 "Caminhe aos três marcadores correspondentes; confirme a carta pelo ponto de registro. Não se trata de um mapa em tempo real.",
 "Leitura de carta: referência, legenda, símbolos, posição relativa e limites.",
 ["Uma carta indica três símbolos e suas posições, sem data ou escala. Qual ficha é válida?",[o("complete","Registrar distâncias e datas para completar o mapa","Esses dados não foram fornecidos."),o("unseen","Afirmar que todos os astros reais foram observados","O exercício é uma representação didática."),o("map","Registrar os três símbolos e posições relativas sem inferir data ou distância","Correto.")],"map"])
);

const s2Charts=[
 [15,"Identificar padrões","Compare a repetição das três marcas na carta fictícia. A oeste e leste, dois losangos; ao sul, um círculo. Sem atribuir significado celeste real.","Qual padrão está demonstrado?",[["repeat","Dois losangos aos lados e um círculo abaixo."],["same","Três círculos iguais."],["cause","A posição demonstra uma causa física."]],"repeat",["referência norte","losango oeste","losango leste","círculo sul"]],
 [16,"Anotar condições","Na carta A o marco oeste está legível. Ao conferir o marco comum, uma máscara didática encobre o leste em B. Registre a condição simulada, não o clima real.","Qual condição deve aparecer no registro?",[["weather","Choveu no céu real."],["covered","Marca oeste legível, setor leste encoberto em B."],["missing","Nenhuma marca existia."]],"covered",["carta A","marca oeste visível","marco comum","setor encoberto B"]],
 [17,"Evitar conclusões precipitadas","Duas marcas estão próximas na carta; uma terceira não tem referência de escala. Registre proximidade no desenho sem inferir distância física.","Qual conclusão é sustentada?",[["near","As marcas estão próximas na carta; distância física indeterminada."],["mass","Os astros têm a mesma massa."],["actual","A distância real é conhecida."]],"near",["referência norte","par de marcas","lacuna de escala"]],
 [18,"Rota entre constelações","No modelo didático, a rota une três nós: oeste, referência superior e leste. A linha representa a sequência de estudo, não uma viagem real.","Qual sequência é mostrada?",[["direct","Leste direto ao oeste."],["route","Oeste, referência superior, leste."],["real","Trajeto físico no céu real."]],"route",["nó oeste","nó superior","nó leste"]],
 [19,"Desafio de localização","Use norte fixo para localizar círculo cinza ao sul, triângulo dourado a leste e losango azul a oeste. Confirme cada marcador físico, sem orientar o aparelho.","Qual marca está a leste?",[["blue","Losango azul."],["grey","Círculo cinza."],["gold","Triângulo dourado."]],"gold",["norte fixo","círculo sul","triângulo leste","losango oeste"]],
 [20,"Revisão de mapas","Compare duas cartas didáticas. A mostra sul e oeste; B conserva a referência norte e acrescenta leste. Preserve a diferença de legenda sem inventar posições.","O que mudou entre as cartas?",[["legend","B acrescenta a marca leste, com referência norte preservada."],["rotation","O norte girou 180 graus."],["cause","A carta demonstra movimento real."]],"legend",["carta A","marca sul","marco norte","marca leste de B"]],
 [21,"Prática guiada","Isolde apresenta um percurso com marco norte, dois discos de referência e um ponto final. Compare os discos somente após conferir o norte.","Qual procedimento mantém a referência?",[["guess","Escolher pela cor mais brilhante."],["guided","Conferir norte, oeste e leste, registrar."],["reverse","Mudar o marco a cada leitura."]],"guided",["norte fixo","disco oeste","disco leste"]],
 [22,"Exercício individual","Uma carta de três símbolos usa triângulo a oeste, círculo ao sul e losango a leste. A leitura segue a sequência indicada no cartão sem assistência.","Onde está o losango?",[["west","Oeste."],["south","Sul."],["east","Leste."]],"east",["norte fixo","triângulo oeste","círculo sul","losango leste"]],
 [23,"Corrigir observação","A carta A contém um registro provisório errado: símbolo azul anotado como leste. O objeto azul está a oeste. Confira a referência e corrija a ficha B.","Qual correção preserva o histórico?",[["erase","Apagar a ficha A e fingir que estava correta."],["correct","Registrar azul a oeste na ficha B, manter A como versão anterior."],["rotate","Girar a carta até coincidir com a anotação incorreta."]],"correct",["registro provisório A","referência norte","marca azul oeste","ficha corrigida B"]],
 [24,"Aplicação no observatório","A maquete de ponteiro angular começa inclinada em relação ao marco fixo. Compare e ajuste o aro autorizado. Não há lente ou fonte luminosa real.","O que confirma alinhamento?",[["time","A hora do aparelho."],["angle","Ponteiro didático coincide com marco fixo."],["star","Um astro real foi localizado."]],"angle",["marco fixo","aro didático","posição alinhada"]],
 [25,"Registro no guia","A carta de referência tem código G-25, círculo prateado a oeste e losango azul a leste, sem escala ou horário. Registre uma ficha verificável.","Que registro permite repetir a leitura?",[["guide","G-25, marco norte, marcas oeste/leste, escala e horário não indicados."],["distance","Distância real deduzida pelo tamanho."],["without","Uma cor sem código nem direção."]],"guide",["marco norte","código e círculo oeste","losango leste"]],
 [26,"Apresentar descoberta","A carta didática mostra três nós em arco, identificados por formas e posições. Uma descoberta apresentada deve separar o desenho observado de interpretação.","Que afirmação pode ser apresentada?",[["real","Descobri três astros reais."],["observed","Três marcas formam o arco representado; não é descoberta astronômica real."],["cause","O arco explica a causa dos fenômenos."]],"observed",["referência norte","nó oeste","nó inferior","nó leste"]],
 [27,"Revisão final","Três marcas de tamanhos aparentes distintos permanecem ancoradas a oeste, sul e leste. Revise símbolo, posição e limite de escala.","Qual revisão é válida?",[["mass","Maior marca tem maior massa."],["time","As três marcas revelam a data."],["review","Comparar os tamanhos aparentes e posições sem inferir massa ou data."]],"review",["norte fixo","marca oeste","marca sul","marca leste"]],
 [28,"Mapa celeste pessoal","Monte seu registro didático escolhendo três marcas fixas do modelo no percurso norte, oeste, sul e leste. A ficha pessoal não abre áreas, não é o atlas de navegação e não descreve o céu real.","Que mapa pessoal pode ser registrado?",[["gps","Mapa do céu real obtido pelo telefone."],["map","Carta didática com referência e três marcas observadas."],["unlock","Atlas com alas futuras desbloqueadas."]],"map",["referência norte","losango oeste","círculo sul","triângulo leste"]]
];
for(const [n,title,intro,prompt,options,correct,steps] of s2Charts){
 const choices=options.map(([id,label])=>o(id,label,id===correct?"Correto: preserve a referência demonstrada.":"Confira o instrumento e os limites da evidência."));
 const order=["one","two","three"],seq=steps.slice(0,3).map((label,i)=>o(order[i],label,"Observe a ordem do modelo."));
 ASTRONOMY_CONTINUATION_LESSONS.push(canonLater(n,title,"Isolde Ravenshade preparou uma maquete local no Observatório da Torre Norte, sem lente funcional ou observação real.",intro,"A carta e suas réplicas tridimensionais mostram somente as marcas identificadas. Examine a legenda pelo marco norte.",
 [prompt,choices,correct],["Ordene a conferência didática.",[...seq.slice(1),seq[0]],order],"Revise referências e fatos observados. A carta não concede permissões nem representa a hora real.","Faça a sequência de marcadores físicos: "+steps.join(" → ")+". Encerre no registro de retorno.",
 [prompt,choices.slice(1).concat(choices.slice(0,1)),correct]));
}
