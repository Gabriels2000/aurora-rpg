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
