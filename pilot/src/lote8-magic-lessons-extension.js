// Flamma Minor is the next canonical Year 1 module. Theory/gesture mastery
// only permits the distinct supervised physical challenge; no free cast.
const line=(phase,text)=>({phase,type:"dialogue",text});
const seq=(phase,kind,caption,text,actions,states,guided=false)=>{
 const options=actions.map(([id,label,feedback])=>({id,label,feedback}));
 const order=options.slice(0,-1).map(o=>o.id);
 // Display shuffled order; never encode the answer in button position.
 return {phase,type:"sequence",text,options:[options.at(-1),options[2],options[0],...options.slice(3,-1),options[1]],
  order,guided,simulation:{kind,caption,states}};
};
const lesson=(n,title,kind,prep,intro,demo,guided,solo,feedback,guide,final)=>({
 id:"y1_magia_"+n,subjectId:"magia",discipline:"Magia",teacher:"Celestine Arvand",title,year:1,
 prerequisites:["y1_magia_"+(n-1)],stages:[line("Preparação",prep),line("Introdução",intro),line("Demonstração",demo),
 seq("Prática acompanhada",kind,...guided,true),seq("Exercício individual",kind,...solo),line("Correção e feedback",feedback),line("Registro no guia",guide),seq("Aplicação prática",kind,...final)]
});
export const LOTE8_MAGIC_EXTENSION_LESSONS=[
 lesson(11,"Flamma Minor: calor controlado","flamma_minor",
 "Após Clarus, Celestine apresenta a placa e o indicador fictício de calor. A prática ocorre somente no tabuleiro supervisionado, sem fogo real.",
 "Flamma Minor trata de calor limitado. Confirme a placa autorizada, o limite do indicador e encerre antes de qualquer excesso. A escala do painel é imaginária; não ensina processos físicos reais.",
 "Seleciono a placa de treino no banco, confirmo o limite baixo, aplico Flamma Minor brevemente e observo o indicador atingir a marca prevista. Encerro imediatamente.",
 ["Placa autorizada","Conduza o indicador ao limite marcado, sem ultrapassá-lo.",[
 ["target","Confirmar a placa didática","Confirme somente a placa permitida."],
 ["limit","Selecionar a marca baixa","Defina o limite antes da aplicação."],
 ["apply","Aplicar Flamma Minor à placa confirmada","Não aplique sem alvo e limite definidos."],
 ["stop","Encerrar e conferir o indicador","Confirme a marca depois da aplicação."],
 ["excess","Forçar o indicador além da marca","A prática exige limite, não intensidade máxima."]
 ],["Placa repousada","Placa autorizada","Limite baixo escolhido","Indicador na marca","Efeito encerrado; marca conferida"]],
 ["Nova placa, mesmo limite","Um novo modelo de placa foi colocado pelo professor. Repita a prática após confirmar a troca.",[
 ["inspect","Identificar a nova placa","A autorização acompanha o alvo indicado neste exercício."],
 ["choose","Conferir o limite assinalado na ficha","Verifique o limite da nova placa."],
 ["apply","Aplicar calor didático à nova placa","Aplique só após verificar alvo e limite."],
 ["record","Encerrar e registrar a marca","Registre somente o resultado observado."],
 ["old","Aplicar à placa anterior","A placa anterior não faz parte da nova tentativa."]
 ],["Modelo trocado","Nova placa identificada","Limite confirmado","Marca prevista atingida","Prática encerrada e registrada"]],
 "A primeira tentativa teve orientação. Na segunda você confirmou a troca do alvo e respeitou a marca sem ampliar o efeito.",
 "Registro acadêmico: placa autorizada, limite observado, efeito breve, encerramento e conferência. O passo seguinte é a placa física supervisionada na sala de prática; nenhum outro alvo do castelo está autorizado.",
 ["Indicador fora do limite","O tabuleiro apresenta uma leitura irregular antes do exercício. Demonstre a resposta adequada e a repetição autorizada.",[
 ["cancel","Interromper a preparação","Não continue diante de leitura irregular."],
 ["report","Sinalizar à professora e aguardar a reposição","A professora deve confirmar o novo estado."],
 ["apply","Repetir apenas na placa regularizada autorizada","Somente após reposição e nova autorização."],
 ["verify","Encerrar e verificar a marca prevista","Confirme depois da repetição controlada."],
 ["force","Forçar mais intensidade para corrigir","Não corrija um indicador irregular aumentando o efeito."]
 ],["Indicador irregular","Preparação suspensa","Nova placa e limite autorizados","Marca prevista sem excesso","Resultado conferido"]]),
 lesson(12,"Aeris Levitas: leveza","aeris_levitas",
 "Depois da prova de Flamma Minor, a professora traz uma ficha inanimada leve e um aro de altura. O tabuleiro simula uma alteração de leveza; não se aplica a pessoas ou criaturas.",
 "O objetivo é leveza controlada, não voo nem deslocamento de objetos do castelo. Escolha a ficha autorizada, limite o movimento ao aro didático e acompanhe o retorno estável.",
 "Verifico a ficha e o aro, aplico Aeris Levitas somente à ficha e observo sua leve elevação no limite. Desfaço o efeito para a ficha voltar à base.",
 ["Ficha autorizada","Realize a demonstração limitada à ficha marcada.",[
 ["inspect","Identificar a ficha e a base livre","Inspecione a ficha autorizada e seu espaço."],
 ["limit","Verificar a altura indicada pelo aro","Defina a altura permitida."],
 ["apply","Aplicar Aeris Levitas à ficha","Aplique somente à ficha e no limite definido."],
 ["restore","Encerrar e confirmar o retorno à base","Observe a ficha pousar de forma estável."],
 ["liftall","Aplicar leveza à bancada inteira","A prática autoriza apenas a ficha escolhida."]
 ],["Ficha em repouso","Ficha e base conferidas","Limite de altura confirmado","Ficha no aro de treino","Ficha repousada na base"]],
 ["Segunda ficha","Uma ficha diferente substitui a inicial. A altura é a mesma; o alvo precisa ser confirmado novamente.",[
 ["identify","Identificar a segunda ficha autorizada","O novo alvo deve ser confirmado."],
 ["space","Verificar novamente o espaço até o aro","A autorização não substitui a conferência."],
 ["apply","Aplicar leveza apenas à segunda ficha","Respeite o alvo e a altura."],
 ["check","Encerrar, conferir o retorno e registrar","O retorno estável integra a avaliação."],
 ["carry","Tentar transportar a ficha para fora do painel","O exercício não autoriza deslocamento externo."]
 ],["Segunda ficha em repouso","Novo alvo confirmado","Espaço vertical verificado","Ficha se eleva no limite","Ficha restituída à base"]],
 "Você distinguiu leveza de transporte e demonstrou retorno estável com duas fichas autorizadas.",
 "Registro acadêmico: alvo inanimado autorizado, espaço e altura limitados, efeito de leveza, encerramento e retorno. Não há autorização de levitação livre do castelo.",
 ["Modelo interrompido","Há uma peça fora da área de retorno. Suspenda o procedimento e repita apenas quando a professora confirmar a área livre.",[
 ["stop","Suspender a preparação","Não inicie se o espaço estiver ocupado."],
 ["report","Informar e aguardar liberação da área","A professora confirma o novo estado do tabuleiro."],
 ["apply","Aplicar à ficha confirmada no espaço liberado","Retome só após a nova autorização."],
 ["verify","Verificar o retorno completo à base e encerrar","O exercício termina com a ficha estável."],
 ["push","Elevar mais a ficha para contornar a peça","Não use o efeito para contornar obstruções."]
 ],["Área de retorno ocupada","Preparação suspensa","Área livre e alvo confirmado","Ficha no limite do aro","Retorno e encerramento conferidos"]]),
 lesson(13,"Sphaera: forma e estabilidade","sphaera",
 "Após Aeris Levitas, Celestine apresenta um modelo esférico deformado e um aro de referência. O exercício ocorre somente no tabuleiro; não modifica objetos do castelo.",
 "Sphaera trabalha forma e estabilidade. Compare o contorno ao modelo esférico autorizado, mantenha proporções constantes e interrompa se a forma oscilar. Não transforme outra matéria nem amplie o alvo.",
 "Examino o modelo e o aro, preparo a forma esférica e estabilizo Sphaera até o contorno coincidir. Encerrando o exercício, a bancada volta ao estado de treinamento.",
 ["Modelo esférico","Produza o contorno esférico estável no modelo autorizado.",[
 ["inspect","Identificar o modelo de contorno irregular","Observe primeiro a ficha de estudo."],
 ["reference","Conferir o aro de referência e as proporções","Escolha a referência antes de aplicar."],
 ["apply","Aplicar Sphaera apenas ao modelo de treino","A aplicação depende do alvo e do contorno definido."],
 ["verify","Conferir a estabilidade e encerrar","Observe a forma antes de registrar."],
 ["expand","Aumentar a esfera para ocupar todo o tabuleiro","O contorno deve corresponder ao modelo autorizado."]
 ],["Modelo de contorno irregular","Modelo identificado","Referência esférica conferida","Esfera correspondente ao aro","Estabilidade conferida e efeito encerrado"]],
 ["Segundo modelo","Um novo modelo tem proporções diferentes. Identifique a referência indicada novamente.",[
 ["identify","Identificar a segunda ficha autorizada","O alvo foi substituído."],
 ["compare","Comparar sua referência esférica com o aro","Defina o modelo correto antes de aplicar."],
 ["apply","Aplicar Sphaera com a referência indicada","Só o segundo alvo foi autorizado."],
 ["check","Conferir forma estável e encerrar","A prova avalia estabilidade e contorno."],
 ["assume","Usar a referência anterior sem conferir","O segundo modelo exige conferência independente."]
 ],["Segunda ficha irregular","Novo alvo confirmado","Contorno de referência confirmado","Esfera estabilizada","Proporções conferidas; efeito encerrado"]],
 "Uma forma aparentemente correta não basta: você conferiu o aro e observou a estabilidade, repetindo o procedimento com outro modelo.",
 "Registro acadêmico: identificar modelo, comparar referência, aplicar dentro das proporções, observar estabilidade e encerrar. O resultado pertence ao simulador supervisionado.",
 ["Contorno oscilante","O painel informa que o modelo inicial está instável. Suspenda e repita apenas após Celestine repor a ficha.",[
 ["stop","Interromper a preparação","Não aplique sobre um modelo não estabilizado."],
 ["report","Informar a professora e aguardar nova referência","A prática só prossegue quando ela confirmar o modelo."],
 ["apply","Aplicar Sphaera à ficha regularizada","Repita somente a aplicação autorizada."],
 ["verify","Conferir estabilidade e finalizar","Registre a correspondência observada."],
 ["force","Forçar o modelo instável a assumir qualquer forma","Não amplie uma alteração irregular."]
 ],["Modelo oscilante","Preparação interrompida","Nova referência autorizada","Forma estável no aro","Estabilidade comprovada e prática encerrada"]]),
 lesson(14,"Custodia Minor: proteção básica","custodia_minor",
 "Depois da aula de Sphaera, Celestine traz uma placa inanimada, uma película demonstrativa e uma perturbação fictícia do tabuleiro. O treino não é combate nem proteção de pessoas.",
 "Custodia Minor trabalha proteção básica limitada. Defina a placa autorizada e o limite da película; observe sua resposta ao estímulo didático e encerre. Não concede invulnerabilidade ou passagem por obstáculos.",
 "Confirmo a placa e o contorno, apresento a película de Custodia Minor e observo a pequena perturbação do painel ser detida antes da placa. Encerro e confiro a área.",
 ["Placa de treino","Demonstre a proteção da placa no contorno autorizado.",[
 ["inspect","Identificar a placa e o limite marcado","Confirme qual placa está autorizada."],
 ["prepare","Selecionar a área da película didática","Defina o contorno antes da aplicação."],
 ["apply","Aplicar Custodia Minor apenas à placa","A aplicação deve respeitar o alvo e a área."],
 ["verify","Conferir a resposta, encerrar e registrar","O objetivo é observar a reação limitada."],
 ["coverall","Tentar proteger todos os objetos da sala","O exercício não autoriza outras áreas."]
 ],["Placa em repouso","Placa e limite identificados","Película delimitada","Perturbação detida pelo painel","Resposta conferida; película encerrada"]],
 ["Outra placa","A professora troca a placa e o contorno. Demonstre proteção apenas no segundo alvo.",[
 ["select","Identificar a segunda placa autorizada","O alvo atual é diferente do primeiro."],
 ["limit","Verificar o contorno da segunda placa","Confirme o novo limite."],
 ["apply","Aplicar Custodia Minor à segunda placa","Não utilize a película do alvo anterior."],
 ["report","Encerrar e registrar a reação observada","Registre apenas o comportamento da segunda placa."],
 ["person","Aplicar a película a uma pessoa próxima","Pessoas não são alvos desta prática."]
 ],["Nova placa","Segundo alvo confirmado","Novo contorno verificado","Resposta da película observada","Película encerrada e resposta registrada"]],
 "Você controlou a área de proteção e conferiu a reação do painel nos dois alvos. Uma proteção básica demonstrada não equivale a autorização de combate.",
 "Registro acadêmico: confirmar placa e contorno, aplicar proteção limitada, observar resposta, encerrar. A competência pertence ao simulador; não altera colisões, combate, permissões ou obstáculos.",
 ["Película fora do contorno","O painel indica um contorno irregular antes da tentativa. Interrompa e aguarde a professora redefinir o limite.",[
 ["stop","Suspender a preparação da película","Não inicie se o contorno estiver indefinido."],
 ["report","Pedir à professora a nova área autorizada","A referência deve ser restabelecida."],
 ["apply","Aplicar à placa com o limite recém-confirmado","Use só a área autorizada."],
 ["check","Verificar a reação, encerrar e registrar","O exercício termina após conferência e interrupção."],
 ["force","Ampliar a película até cobrir qualquer alvo","Ampliar o efeito excede a autorização."]
 ],["Contorno irregular","Preparação suspensa","Área autorizada redefinida","Perturbação detida no painel","Resposta conferida e efeito encerrado"]]),

 lesson(15,"Combinar intenção e gesto","refectio_minor",
 "Após praticar Custodia Minor, Celestine apresenta Refectio Minor. A bandeja contém três fragmentos de um pequeno disco didático inanimado. A reconstrução é limitada ao objeto autorizado.",
 "Refectio Minor combina intenção e gesto. Identifique as bordas complementares, alinhe os fragmentos com o modelo de referência e faça a reconstrução apenas dentro do suporte. Não atua sobre pessoas, criaturas, portas, mecanismos ou selos.",
 "Confiro os três fragmentos, comparo seus encaixes, preparo a forma e executo o gesto de Refectio Minor. Observo as partes reunirem-se gradualmente no disco.",
 ["Disco de treino","Reconheça os encaixes antes de aplicar a restauração.",[
 ["inspect","Examinar os fragmentos e o modelo","Observe primeiro as bordas e a referência."],
 ["align","Comparar os encaixes complementares","Alinhe somente as partes do objeto autorizado."],
 ["apply","Executar Refectio Minor no disco didático","Aplique apenas após conferir os encaixes."],
 ["verify","Conferir a forma reconstruída","Verifique a correspondência ao modelo."],
 ["seal","Tentar reparar a entrada de uma Câmara selada","O treino não autoriza selos, portas ou outros objetos."]
 ],["Disco fragmentado","Fragmentos conferidos","Encaixes alinhados","Fragmentos reunidos","Disco reconstruído e conferido"]],
 ["Segundo modelo","Celestine apresenta outro disco didático. As bordas precisam ser reconhecidas novamente.",[
 ["observe","Examinar o novo conjunto","A referência anterior não substitui a inspeção."],
 ["compare","Distinguir os três encaixes do novo disco","Compare cada forma com a referência."],
 ["apply","Reunir os fragmentos autorizados com Refectio Minor","Não aplique a peças de outros instrumentos."],
 ["record","Conferir o contorno antes de registrar","A verificação integra a aprendizagem."],
 ["force","Forçar peças incompatíveis no mesmo modelo","O exercício exige encaixe, não força."]
 ],["Novo disco fragmentado","Novo conjunto identificado","Encaixes conferidos","Fragmentos autorizados reunidos","Contorno conferido"]],
 "Você demonstrou intenção e gesto em dois modelos. A forma foi reconstruída sem interferir em outros objetos.",
 "Guia de magia: identificar fragmentos, alinhar os encaixes, executar Refectio Minor e conferir a reconstrução. A prova acontece no disco físico supervisionado; nenhuma porta, passagem, criatura ou mecanismo é alterado.",
 ["Fragmento incompatível","O modelo apresenta uma peça de outro instrumento. Suspenda a preparação e peça confirmação à professora.",[
 ["stop","Suspender a preparação","Não aplique sobre um conjunto incompatível."],
 ["report","Solicitar a referência e a peça corretas","Celestine confirma o conjunto de treino."],
 ["apply","Executar Refectio Minor no modelo regularizado","Use somente o modelo autorizado."],
 ["check","Conferir a forma reconstruída e encerrar","Confirme as bordas e o contorno."],
 ["all","Restaurar qualquer objeto próximo","O efeito exige autorização específica."]
 ],["Peça incompatível","Preparação suspensa","Conjunto regularizado","Disco recomposto","Forma conferida"]])
];
