// Visual grouping exercises only. No audio, music reproduction, or timing gate.
const D=(phase,text)=>({phase,type:"dialogue",text});
const Q=(phase,text,correct,options)=>({phase,type:"choice",text,correct,options:options.map(([id,label,feedback])=>({id,label,feedback:feedback??(id===correct?"Registro coerente com a regra ensinada por Bellamy.":"Compare as posições com a regra demonstrada e tente novamente; nenhuma etapa foi concedida.")}))});
const lesson=(id,title,prior,stages)=>({id,subjectId:"musica_arcana",discipline:"Música Arcana",teacher:"Lucien Bellamy",title,year:1,prerequisites:[prior],stages});
export const RHYTHM_CONTINUATION_LESSONS=[
lesson("y1_musica_arcana_04","Símbolos de duração","y1_musica_arcana_03",[
D("Preparação","Na bancada de Bellamy há fichas silenciosas: círculo, duplo, pausa e losango. Não são notas musicais nem dependem de áudio."),
D("Introdução","Uma ficha ocupa uma posição no painel; nesta atividade, o duplo reúne duas unidades visuais na mesma posição. A pausa reserva posição sem acrescentar unidades."),
D("Demonstração","Modelo: ○ ○○ — ◇. São quatro posições; o duplo é uma ficha agrupada, não duas fichas em posições diferentes."),
Q("Prática acompanhada","Qual ficha representa duas unidades na mesma posição?","double",[["circle","Círculo isolado","Uma unidade."],["double","Dois círculos unidos · ficha dupla","Correto, agrupamento em uma posição."],["pause","Traço de pausa","A pausa reserva espaço."]]),
Q("Exercício individual","Ao reproduzir ○○ — ○ ◇, qual interpretação preserva as quatro posições?","group",[["split","Dividir o duplo em dois círculos em posições separadas."],["group","Manter a ficha dupla agrupada e registrar também a pausa."],["remove","Manter o duplo, mas omitir a pausa para conservar quatro unidades visuais."]]),
D("Correção e feedback","Observe a diferença entre a quantidade de unidades visuais e a quantidade de espaços. A pausa permanece no registro."),
D("Registro no guia","No painel físico, reproduza ambos os modelos com as fichas corretas. Erros não apagam os acertos."),
Q("Aplicação prática","O modelo tem uma ficha dupla, duas pausas e um losango. O registro contém dois círculos, uma pausa e um losango. O que precisa mudar?","restore",[["restore","Reagrupar os círculos e restaurar as duas pausas no lugar correto."],["keep","Manter os círculos separados e trocar apenas o losango."],["erase","Remover uma pausa do modelo para os dois registros coincidirem."]])
]),
lesson("y1_musica_arcana_05","Repetição e pausa visual","y1_musica_arcana_04",[
D("Preparação","Bellamy preparou dois arranjos silenciosos. Confira as quatro fichas e o painel de registro, sem cronômetro."),
D("Introdução","Um agrupamento pode repetir-se com pausas intermediárias. A pausa faz parte da sequência; retirá-la muda a ordem original."),
D("Demonstração","Modelo ○ ◇ — ○ ◇. Dois pares de figuras são separados por uma pausa. No registro, mantenho inclusive essa posição vazia."),
Q("Prática acompanhada","Qual representação conserva o separador do exemplo?","spacer",[["join","○ ◇ ○ ◇","Faltou a posição de pausa."],["spacer","○ ◇ — ○ ◇","Todos os espaços correspondem."],["shift","○ — ◇ ○ ◇","A pausa mudou de posição."]]),
Q("Exercício individual","Uma sequência ○○ — ○○ — ◇ está registrada como ○○ ○○ — ◇. Qual é o erro observado?","missing",[["missing","A primeira pausa foi omitida; a posição do segundo duplo ficou deslocada."],["last","A segunda pausa deve ser substituída por losango."],["repeat","A presença de duas fichas duplas é a divergência."]]),
D("Correção e feedback","Repetir uma figura não significa eliminar os espaços que a separam. Compare posição por posição."),
D("Registro no guia","Reproduza os dois padrões novos na bancada; a pausa será uma posição reservada visível e a comparação final confere o registro."),
Q("Aplicação prática","Uma repetição correta tem cinco posições. O registro também tem cinco, mas trocou a posição da pausa. Qual critério resolve o caso?","order",[["order","Comparar a sequência em ordem e corrigir a posição divergente."],["count","Aprovar porque o número de posições coincide."],["figures","Aprovar se o total de figuras de cada tipo for igual."]])
]),
lesson("y1_musica_arcana_06","Sequências de dois sinais","y1_musica_arcana_05",[
D("Preparação","Bellamy separa duas casas na régua luminosa. Observe da esquerda para a direita."),
D("Introdução","Dois sinais formam um par ordenado. Trocar as pontas muda a instrução."),
D("Demonstração","Siga o dedo de Bellamy. Primeiro o círculo, depois o losango. Compare o desenho com a régua."),
Q("Prática acompanhada","Que sinal abre o primeiro par?","c",[["d","Losango","Leia a extremidade esquerda da régua antes de avançar."],["c","Círculo","Leia a extremidade esquerda da régua antes de avançar."],["p","Pausa","Leia a extremidade esquerda da régua antes de avançar."]]),
Q("Exercício individual","A segunda régua termina em pausa. Como fechar o registro?","p",[["p","Marcar a pausa na segunda casa.","Mesmo um silêncio ocupa sua própria casa."],["d","Duplicar o primeiro sinal.","Mesmo um silêncio ocupa sua própria casa."],["s","Encerrar após uma casa.","Mesmo um silêncio ocupa sua própria casa."]]),
D("Correção e feedback","Bellamy sobrepõe as duas réguas. Confira cada ponta antes de confirmar."),
D("Registro no guia","Desenhe duas casas e indique a direção de leitura."),
Q("Aplicação prática","Uma placa mostra losango seguido de círculo. Qual registro conserva a ordem?","dc",[["cc","○ ○","Compare o sinal inicial com a placa e depois confira o último."],["cd","○ ◇","Compare o sinal inicial com a placa e depois confira o último."],["dc","◇ ○","Compare o sinal inicial com a placa e depois confira o último."]])
]),
lesson("y1_musica_arcana_07","Sequências de três sinais","y1_musica_arcana_06",[
D("Preparação","Bellamy abre uma terceira janela na moldura. Localize a janela central."),
D("Introdução","A casa central separa as pontas. Uma figura dupla ainda ocupa uma só casa."),
D("Demonstração","Observe o duplo, a pausa central e o losango. Bellamy mantém a casa da pausa iluminada."),
Q("Prática acompanhada","Onde fica a pausa desta sequência?","m",[["a","Na abertura","Localize a casa entre o duplo e o losango."],["m","No centro","Localize a casa entre o duplo e o losango."],["b","No fim","Localize a casa entre o duplo e o losango."]]),
Q("Exercício individual","Losango, círculo e duplo ocupam quantas casas?","t",[["q","Quatro","Conte as molduras, inclusive a que contém dois círculos."],["d","Duas","Conte as molduras, inclusive a que contém dois círculos."],["t","Três","Conte as molduras, inclusive a que contém dois círculos."]]),
D("Correção e feedback","Compare a casa central antes das extremidades. Se a pausa sumir, o fim vai se deslocar."),
D("Registro no guia","Anote a posição do centro e desenhe as pontas ao redor."),
Q("Aplicação prática","Uma inscrição perdeu o centro do modelo duplo, pausa, losango. Que ficha restaura a lacuna?","p",[["p","—","A casa ausente representa uma pausa."],["c","○","A casa ausente representa uma pausa."],["d","◇","A casa ausente representa uma pausa."]])
]),
lesson("y1_musica_arcana_08","Reconhecer padrão","y1_musica_arcana_07",[
D("Preparação","Na bancada de Bellamy, cubra mentalmente a metade direita da faixa."),
D("Introdução","Procure o menor bloco que, repetido, recompõe toda a faixa."),
D("Demonstração","Observe a volta do círculo após o losango. A segunda metade repete a primeira."),
Q("Prática acompanhada","Qual é o menor bloco que recompõe a demonstração?","par",[["u","○","Cubra a segunda metade e compare os dois primeiros sinais."],["par","○ ◇","Cubra a segunda metade e compare os dois primeiros sinais."],["inv","◇ ○","Cubra a segunda metade e compare os dois primeiros sinais."]]),
Q("Exercício individual","Complete a faixa de quatro casas. Duplo, pausa, duplo…","p",[["c","Círculo","O quarto sinal deve coincidir com o segundo."],["d","Duplo","O quarto sinal deve coincidir com o segundo."],["p","Pausa","O quarto sinal deve coincidir com o segundo."]]),
D("Correção e feedback","Bellamy alinha os dois pares. Um desvio na última posição quebra a repetição."),
D("Registro no guia","Marque o início de cada bloco e circule qualquer diferença."),
Q("Aplicação prática","Qual borda de vitral repete exatamente seu primeiro par?","r",[["a","◇ ○ ○ ◇","Compare as posições um e três, depois dois e quatro."],["r","◇ ○ ◇ ○","Compare as posições um e três, depois dois e quatro."],["b","◇ ○ ◇ —","Compare as posições um e três, depois dois e quatro."]])
]),
lesson("y1_musica_arcana_09","Ordenar cartões rítmicos","y1_musica_arcana_08",[
D("Preparação","Bellamy distribui quatro fichas numeradas fora de ordem na bancada. Os números indicam a posição, não o valor do símbolo."),
D("Introdução","Ordene da menor marca para a maior; mantenha cada símbolo acompanhado da própria posição."),
D("Demonstração","Se o cartão 2 traz losango e o 1 traz círculo, a primeira casa recebe o círculo. A régua da bancada permite consultar as marcas sem limite de tempo."),
Q("Prática acompanhada","Quatro cartões: 3 pausa; 1 círculo; 4 duplo; 2 losango. Qual deve abrir o registro?","circle",[["pause","Pausa"],["circle","Círculo"],["double","Duplo"]]),
Q("Exercício individual","Uma placa traz 2 duplo, 3 círculo, 1 losango. Qual é a sequência ordenada?","dc",[["cd","○ ○○ ◇"],["dc","◇ ○○ ○"],["dd","○○ ○ ◇"]]),
D("Correção e feedback","Confira cada número, não a ordem em que recebeu os cartões."),
D("Registro no guia","Organize fisicamente dois conjuntos numerados. A bancada só confirma a sequência depois de todas as posições."),
Q("Aplicação prática","Uma inscrição exige 1 pausa, 2 losango, 3 círculo, 4 duplo. Qual registro conserva as quatro posições?","ordered",[["omit","◇ ○ ○○"],["swap","◇ — ○ ○○"],["ordered","— ◇ ○ ○○"]])
]),
lesson("y1_musica_arcana_10","Sincronia por animação visual","y1_musica_arcana_09",[
D("Preparação","Bellamy prepara uma régua de sinais luminosos. Observe o destaque percorrer as casas; nenhum som nem cronômetro é usado."),
D("Introdução","A sincronia visual acompanha a posição iluminada. Uma resposta correta move o marcador à casa seguinte; você pode parar e rever."),
D("Demonstração","O círculo abre, a pausa reserva a segunda casa, o duplo ocupa uma única casa. Veja a régua avançar no mesmo sentido."),
Q("Prática acompanhada","Se a segunda casa é uma pausa, o que faz o marcador?","advance",[["erase","Salta imediatamente para a quarta casa."],["advance","Registra a pausa na segunda e depois avança."],["repeat","Repete a primeira casa."]]),
Q("Exercício individual","O painel ilumina a terceira de quatro casas; qual critério indica que o registro está sincronizado?","position",[["speed","Responder antes do piscar."],["position","Registrar o símbolo da terceira casa, preservando o anterior."],["color","Escolher qualquer ficha brilhante."]]),
D("Correção e feedback","O destaque acompanha o registro aceito. Ele não mede velocidade nem pune a espera."),
D("Registro no guia","Conclua os dois arranjos físicos mantendo as posições alinhadas."),
Q("Aplicação prática","Se o destaque fica na mesma casa após um erro, qual a ação correta?","repair",[["retry","Confirmar o painel sem a ficha correta."],["repair","Comparar o modelo com a casa ativa e corrigir."],["rush","Recomeçar a atividade mais rapidamente."]])
]),
lesson("y1_musica_arcana_11","Criar motivo visual","y1_musica_arcana_10",[
D("Preparação","Bellamy oferece duas figuras de partida e quatro casas vazias."),
D("Introdução","Um motivo visual é um pequeno agrupamento reconhecível. Nesta composição orientada, forme um par e repita-o sem alterar a ordem."),
D("Demonstração","Círculo e duplo criam o motivo ○ ○○. Sua repetição completa quatro casas, mas Bellamy não preenche as duas últimas por você."),
Q("Prática acompanhada","Qual arranjo constrói o motivo losango-pausa duas vezes?","motif",[["swap","◇ — — ◇"],["omit","◇ ◇ —"],["motif","◇ — ◇ —"]]),
Q("Exercício individual","Se deseja preservar o caráter de um motivo, o que deve registrar?","pair",[["single","Apenas a figura inicial."],["pair","A ordem de todas as posições do par."],["erase","Nenhuma pausa."]]),
D("Correção e feedback","Compare a metade construída com o pequeno motivo de partida."),
D("Registro no guia","Crie dois motivos em quatro casas usando as duas sementes mostradas; complete as repetições na bancada."),
Q("Aplicação prática","A semente ○○ ◇ será repetida. Qual motivo final corresponde à regra?","repeat",[["repeat","○○ ◇ ○○ ◇"],["reverse","○○ ◇ ◇ ○○"],["alone","○○ ○○ ◇ ◇"]])
]),
lesson("y1_musica_arcana_12","Variação de padrão","y1_musica_arcana_11",[
D("Preparação","A régua de Bellamy mostra uma sequência original e uma instrução de variação."),
D("Introdução","Variar um padrão exige definir o que muda e preservar tudo que não faz parte da regra."),
D("Demonstração","Na primeira variação, troque o círculo pelo losango e vice-versa; duplo e pausa ficam intactos."),
Q("Prática acompanhada","A sequência ○ — ◇ varia pela troca de círculo e losango. Qual resultado?","swap",[["wrong","○ ◇ —"],["swap","◇ — ○"],["drop","◇ ○"]]),
Q("Exercício individual","Outra instrução substitui apenas a última posição de ○○ — ○. Qual registro troca somente o final por losango?","last",[["all","◇ ◇ ◇"],["middle","○○ ◇ ○"],["last","○○ — ◇"]]),
D("Correção e feedback","A regra escrita define exatamente as posições que mudam. Não troque símbolos sem instrução."),
D("Registro no guia","Execute a troca recíproca no primeiro modelo e a mudança restrita indicada no segundo."),
Q("Aplicação prática","Em ◇ ○○ — ○, troque círculo e losango. Qual sequência preserva as demais posições?","correct",[["correct","○ ○○ — ◇"],["lose","○ ◇ —"],["move","◇ ○ — ○○"]])
]),
lesson("y1_musica_arcana_13","Ritmo e cor","y1_musica_arcana_12",[
D("Preparação","Bellamy mostra quatro tintas e respectivas formas: âmbar-círculo, jade-losango, violeta-duplo, prata-pausa."),
D("Introdução","As cores ajudam a reconhecer as fichas e a ordem, mas cada marca também tem uma forma própria. A prática não depende de distinguir cores."),
D("Demonstração","Uma faixa âmbar, prata, jade corresponde a círculo, pausa e losango; a régua mostra ambos os códigos."),
Q("Prática acompanhada","Qual ficha corresponde a uma casa violeta marcada com símbolo duplo?","double",[["pause","Prata · pausa"],["double","Violeta · duplo"],["circle","Âmbar · círculo"]]),
Q("Exercício individual","Se duas faixas têm as mesmas cores mas a segunda inverte as posições, qual regra vale?","order",[["count","A contagem de tintas basta."],["all","Escolher qualquer ficha da mesma cor."],["order","Conferir a ordem pelas formas e cores."]]),
D("Correção e feedback","O caderno conserva a forma mesmo quando a tinta não pode ser percebida."),
D("Registro no guia","Registre dois arranjos de cores e símbolos, inclusive as pausas prateadas."),
Q("Aplicação prática","Âmbar, jade, violeta, prata. Qual registro preserva o código?","sequence",[["reverse","— ○○ ◇ ○"],["sequence","○ ◇ ○○ —"],["swap","◇ ○ ○○ —"]])
]),
lesson("y1_musica_arcana_14","Leitura de partitura gráfica","y1_musica_arcana_13",[
D("Preparação","A última régua tem uma seta de orientação. Ela pode indicar leitura da esquerda para a direita ou o caminho inverso."),
D("Introdução","A partitura gráfica indica posições e direção, não sons nem notas. Comece pelo lado indicado pela seta."),
D("Demonstração","Uma faixa ○ — ◇ com seta para a esquerda é lida a partir do losango. Registre a ordem de leitura, não a ordem impressa."),
Q("Prática acompanhada","A régua impressa ○○ ○ ◇ tem seta para a esquerda. Como começar?","diamond",[["double","Pelo duplo"],["circle","Pelo círculo central"],["diamond","Pelo losango da direita"]]),
Q("Exercício individual","Se a seta aponta à direita, como ler ◇ — ○○?","fwd",[["reverse","○○ — ◇"],["fwd","◇ — ○○"],["omit","◇ ○○"]]),
D("Correção e feedback","Leia a seta antes da primeira ficha; confira também a pausa quando muda o sentido."),
D("Registro no guia","Leia as duas pautas físicas em direções opostas e confirme cada posição."),
Q("Aplicação prática","Uma faixa mostra ◇ ○ — ○○, lida da direita para a esquerda. Qual registro corresponde?","reading",[["same","◇ ○ — ○○"],["reading","○○ — ○ ◇"],["broken","○○ ○ ◇"]])
]),
lesson("y1_musica_arcana_15","Composição por blocos","y1_musica_arcana_14",[
D("Preparação","Bellamy oferece duas pequenas cartelas: bloco A e bloco B. Cada cartela conserva suas posições quando passa para a régua maior."),
D("Introdução","Compor por blocos é unir motivos inteiros segundo a instrução. O conteúdo interno de cada bloco permanece intacto."),
D("Demonstração","A contém círculo e pausa; B contém losango e duplo. A ordem B→A reúne primeiro o par de B, depois o de A."),
Q("Prática acompanhada","A = ○ —; B = ◇ ○○. Qual registro representa B→A?","ba",[["ab","○ — ◇ ○○"],["ba","◇ ○○ ○ —"],["interleave","◇ ○ ○○ —"]]),
Q("Exercício individual","Para repetir A depois de B, registre A→B→A sem perder a pausa de A. Qual arranjo vale?","aba",[["noend","○ — ◇ ○○"],["swap","◇ ○○ ○ — ○ —"],["aba","○ — ◇ ○○ ○ —"]]),
D("Correção e feedback","Confira o início e o fim de cada cartela antes de unir. Uma posição omitida altera o bloco inteiro."),
D("Registro no guia","Construa duas faixas na bancada: a primeira une B→A; a segunda une A→B→A."),
Q("Aplicação prática","Para montar uma faixa de seis casas a partir de três cartelas de duas posições, qual é o procedimento?","preserve",[["preserve","Registrar cada cartela inteira na ordem indicada."],["random","Distribuir símbolos por semelhança de formas."],["omit","Omitir as casas que não contêm forma."]])
]),
lesson("y1_musica_arcana_16","Revisar sequência","y1_musica_arcana_15",[
D("Preparação","Bellamy apresenta um rascunho com uma única casa marcada para revisão."),
D("Introdução","Revisar significa conservar tudo o que já está correto e substituir somente a posição sinalizada."),
D("Demonstração","Rascunho ○ ◇ — ○○. A casa 2 precisa de um duplo: registre a substituição sem deslocar as outras casas."),
Q("Prática acompanhada","Em ○ ◇ — ○○, a instrução diz casa 2 → duplo. Qual a revisão?","fix",[["shift","○○ ○ — ◇"],["fix","○ ○○ — ○○"],["swap","○ — ◇ ○○"]]),
Q("Exercício individual","Uma casa marcada como pausa precisa permanecer no registro; em uma revisão, por que não apagá-la?","position",[["count","Porque o número de círculos deve sempre ser par."],["position","Porque a pausa conserva uma posição e as seguintes não devem deslocar."],["any","Porque toda pausa vale um losango."]]),
D("Correção e feedback","Retorne à casa numerada; compare o antes e o depois, mantendo as demais marcas idênticas."),
D("Registro no guia","Corrija duas réguas físicas diferentes, somente a casa solicitada por Bellamy."),
Q("Aplicação prática","O rascunho ◇ ○ — ◇ pede trocar apenas a última casa por duplo. Qual registro?","last",[["a","◇ ○○ — ◇"],["last","◇ ○ — ○○"],["b","○○ ○ — ◇"]])
]),
lesson("y1_musica_arcana_17","Detectar erro de ordem","y1_musica_arcana_16",[
D("Preparação","A bancada mostra arranjos que conservam todas as fichas, porém incluem inversões."),
D("Introdução","Um erro de ordem troca lugares entre figuras; a contagem total não basta para detectar o problema."),
D("Demonstração","Em ◇ ○○ ○ —, as casas 2 e 3 foram invertidas. Restaure-as sem trocar a primeira nem a última."),
Q("Prática acompanhada","Qual registro corrige ◇ ○○ ○ — trocando exclusivamente as casas 2 e 3?","restore",[["restore","◇ ○ ○○ —"],["drop","◇ ○ —"],["repeat","○○ ○○ ○ —"]]),
Q("Exercício individual","Uma revisão afirma que a contagem de cada forma é igual à original. Isso prova que a ordem está certa?","no",[["yes","Sim, contagens iguais provam equivalência."],["no","Não, compare a posição de cada ficha."],["skip","Apenas a última ficha é relevante."]]),
D("Correção e feedback","Use as marcas de posição para identificar a inversão; conte as casas antes de confirmar."),
D("Registro no guia","Corrija duas inversões diferentes e registre a nova ordem na bancada."),
Q("Aplicação prática","O rascunho — ◇ ○ ○○ tem as casas 1 e 4 invertidas. Qual registro restaura a ordem?","ends",[["same","— ◇ ○ ○○"],["middle","— ○ ◇ ○○"],["ends","○○ ◇ ○ —"]])
]),
lesson("y1_musica_arcana_18","Combinar motivos","y1_musica_arcana_17",[
D("Preparação","Bellamy distribui dois motivos diferentes e uma cartela de pausa."),
D("Introdução","Uma combinação pode separar motivos distintos por uma casa de repouso. A pausa é uma unidade de posição, não uma licença para apagar marcas."),
D("Demonstração","O motivo A é ○○ ◇, o B é ○ ○○. A → pausa → B produz cinco casas com um único separador."),
Q("Prática acompanhada","A = ○○ ◇; B = ○ ○○. Qual arranjo separa A e B por uma pausa?","join",[["join","○○ ◇ — ○ ○○"],["merge","○○ ◇ ○ ○○"],["reverse","○ ○○ — ○○ ◇"]]),
Q("Exercício individual","Se Bellamy inverter os motivos mas conservar a pausa central, qual propriedade muda?","order",[["remove","A pausa deixa de existir."],["order","A posição dos motivos muda; a pausa permanece entre eles."],["same","O registro final nunca muda."]]),
D("Correção e feedback","Verifique primeiro a ordem dos motivos e depois o separador central."),
D("Registro no guia","Monte uma faixa A–pausa–B e outra B–pausa–A em cinco casas."),
Q("Aplicação prática","A = ◇ ○; B = ○○ ◇. Qual registro representa B → pausa → A?","reverse",[["a","◇ ○ — ○○ ◇"],["reverse","○○ ◇ — ◇ ○"],["b","○○ ◇ ◇ ○"]])
]),
lesson("y1_musica_arcana_19","Desafio de precisão visual","y1_musica_arcana_18",[
D("Preparação","Bellamy dispõe duas réguas com casas de larguras iguais e fichas de formas semelhantes."),
D("Introdução","Precisão significa alinhar figura e posição. A ficha dupla ocupa uma única casa; o traço de pausa ocupa uma casa inteira."),
D("Demonstração","Na régua ○○ ○ — ◇, a segunda casa contém o círculo isolado, embora a primeira tenha dois círculos agrupados."),
Q("Prática acompanhada","Qual registro mantém ○○ ○ — ◇ alinhado em quatro casas?","exact",[["split","○ ○ ○ ◇"],["exact","○○ ○ — ◇"],["remove","○○ ○ ◇"]]),
Q("Exercício individual","Há uma pausa entre dois duplos. Como confirmar sua precisão?","space",[["a","Unir os duplos em uma única casa."],["b","Remover a pausa para o conjunto ficar simétrico."],["space","Manter as três posições, incluindo a casa de pausa."]]),
D("Correção e feedback","Não se mede velocidade. Compare o contorno da ficha e a casa iluminada antes de confirmar."),
D("Registro no guia","Reproduza duas faixas de seis casas com precisão. As marcas de posição e os contornos continuam legíveis sem cor."),
Q("Aplicação prática","Uma pauta tem quatro casas, e a terceira é uma ficha dupla. Qual confirmação é válida?","valid",[["valid","Registrar exatamente uma ficha dupla na terceira casa."],["a","Registrar dois círculos nas casas 3 e 4."],["b","Registrar qualquer forma desde que o total visual seja dois."]])
]),
lesson("y1_musica_arcana_20","Criar introdução e conclusão","y1_musica_arcana_19",[
D("Preparação","Bellamy mostra as duas bordas de uma pauta vazia e um núcleo de estudo."),
D("Introdução","A introdução prepara a leitura; a conclusão delimita o fim. Ambas são adicionadas sem alterar o núcleo original."),
D("Demonstração","Se a abertura é círculo, o núcleo ◇ ○○ — termina com losango. A faixa resultante tem cinco casas."),
Q("Prática acompanhada","Abertura ○; núcleo ◇ ○○ —; fechamento ◇. Qual composição?","frame",[["a","◇ ○○ — ○ ◇"],["b","○ ◇ ○○ ◇"],["frame","○ ◇ ○○ — ◇"]]),
Q("Exercício individual","Para acrescentar duas casas de introdução e uma de conclusão a um núcleo de três, quantas posições registra?","six",[["five","Cinco"],["six","Seis"],["four","Quatro"]]),
D("Correção e feedback","Conte as posições extras e confira as três marcas originais, preservando a ordem interna."),
D("Registro no guia","Construa dois arranjos físicos com abertura e fecho distintos; o núcleo já estudado não muda."),
Q("Aplicação prática","Introdução — ○; núcleo ○○ ◇ —; conclusão ○. Qual faixa respeita o enquadramento?","complete",[["complete","— ○ ○○ ◇ — ○"],["a","○○ — ○ ◇ — ○"],["b","— ○ ○○ ◇ ○"]])
]),
lesson("y1_musica_arcana_21","Prática acompanhada","y1_musica_arcana_20",[
D("Preparação","Bellamy acompanha a numeração dos cartões e depois observa uma alteração pontual. O aluno pode consultar a régua durante a prática."),
D("Introdução","Primeiro, ordene cartões pela marca de posição; depois, substitua a casa indicada sem deslocar as outras."),
D("Demonstração","Uma placa marcada 4, 2, 3, 1, 5 não começa necessariamente pela figura que aparece à esquerda."),
Q("Prática acompanhada","Qual é a primeira marca a procurar?","one",[["four","4"],["one","1"],["last","5"]]),
Q("Exercício individual","Ao substituir a casa 3, o que acontece à casa 4?","keep",[["shift","É deslocada"],["keep","Permanece no lugar"],["erase","É retirada"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Leia números 1 → 5. Troque apenas a casa 3 por ○○."),
Q("Aplicação prática","Como confirmar a prática acompanhada?","compare",[["count","Conferir só o total"],["compare","Conferir cada casa com a instrução de Bellamy"],["rush","Responder antes do brilho"]])
]),
lesson("y1_musica_arcana_22","Exercício individual","y1_musica_arcana_21",[
D("Preparação","Bellamy apresenta duas instruções e deixa o aluno organizar a bancada sem resposta pronta."),
D("Introdução","A primeira régua usa repetição de um motivo de três casas. A segunda deve ser lida pela seta."),
D("Demonstração","Repetir não elimina a pausa nem altera o sentido do bloco."),
Q("Prática acompanhada","Quantas casas resultam de repetir um motivo de três?","six",[["five","5"],["six","6"],["three","3"]]),
Q("Exercício individual","Onde começa uma pauta cuja seta aponta à esquerda?","right",[["left","À esquerda"],["center","No centro"],["right","À direita"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Repita o motivo de 3 casas. Leia da direita ← esquerda."),
Q("Aplicação prática","Qual é uma confirmação individual válida?","rule",[["fast","Terminar depressa"],["rule","Reproduzir a instrução completa e conferir o resultado"],["copy","Ignorar a seta e copiar a impressão"]])
]),
lesson("y1_musica_arcana_23","Feedback de legibilidade","y1_musica_arcana_22",[
D("Preparação","Bellamy marca dois registros cuja ordem prejudica a leitura. Compare as figuras e os espaços, mesmo sem distinguir a cor."),
D("Introdução","Feedback descreve o erro observado e indica as posições a corrigir, sem reescrever tudo."),
D("Demonstração","Uma moldura marcada 2 ↔ 4 troca as fichas dessas duas casas. A casa central fica intacta."),
Q("Prática acompanhada","A indicação 2 ↔ 4 autoriza alterar a casa 3?","no",[["yes","Sim, para equilibrar a faixa"],["no","Não, preserve-a"],["delete","Retire a casa 3"]]),
Q("Exercício individual","Qual símbolo mantém o espaço de uma pausa?","pause",[["diamond","◇"],["pause","—"],["circle","○"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Troque casas 2 ↔ 4. Casa 4 → —; preserve as demais."),
Q("Aplicação prática","Como confirmar legibilidade?","position",[["color","Somente pela cor"],["position","Pela forma, posição e regra de correção"],["fill","Preencher toda pausa"]])
]),
lesson("y1_musica_arcana_24","Aplicação em painel luminoso","y1_musica_arcana_23",[
D("Preparação","Bellamy abre uma pauta luminosa com seis casas. A moldura avança apenas quando a ficha física é confirmada."),
D("Introdução","O brilho assinala posição, não prazo. A pausa também ocupa uma moldura e precisa ser registrada."),
D("Demonstração","Após uma seleção divergente a régua permanece na casa ativa para permitir a correção."),
Q("Prática acompanhada","O marcador avança quando?","correct",[["time","Depois de alguns segundos"],["correct","Ao confirmar a ficha correspondente"],["color","Quando qualquer cor aparece"]]),
Q("Exercício individual","Uma casa prateada tem forma de pausa. Como avançar?","mark",[["skip","Saltar a moldura"],["mark","Registrar a pausa"],["repeat","Repetir o sinal anterior"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Registre a casa destacada. Avance pela próxima posição."),
Q("Aplicação prática","Se o painel não avançar, o que fazer?","review",[["review","Comparar a casa ativa e corrigir"],["rush","Acelerar os toques"],["exit","Apagar todas as casas"]])
]),
lesson("y1_musica_arcana_25","Registro de composição","y1_musica_arcana_24",[
D("Preparação","Bellamy oferece um conjunto com identificação de posição e dois blocos catalogados para arquivar."),
D("Introdução","Um registro precisa preservar a instrução, as posições e os separadores; não basta contar as fichas."),
D("Demonstração","Organize os cartões marcados e compare o resultado com o índice antes de selar a pauta."),
Q("Prática acompanhada","Qual informação permite remontar cartões fora de ordem?","index",[["shape","Só a contagem de formas"],["index","A identificação de cada posição"],["bright","A cor mais forte"]]),
Q("Exercício individual","Bloco A = ◇ —; B = ○ ○○. Qual arquivo conserva A e B?","ab",[["a","○ ○○ ◇ —"],["ab","◇ — ○ ○○"],["b","◇ ○ — ○○"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Ordene as marcas 1 → 6. A → B, sem inverter os blocos."),
Q("Aplicação prática","Qual registro está pronto para arquivar?","order",[["count","O que tem o mesmo número de símbolos"],["order","O que preserva instrução e ordem"],["new","O que elimina as pausas"]])
]),
lesson("y1_musica_arcana_26","Apresentação silenciosa","y1_musica_arcana_25",[
D("Preparação","Bellamy apresenta cartelas ao grupo sem voz, instrumento sonoro ou contagem de tempo."),
D("Introdução","A sequência deve ser compreensível por forma, abertura, direção e encerramento, sem depender de som."),
D("Demonstração","Para apresentar uma pauta na direção inversa, leia a primeira figura do extremo direito."),
Q("Prática acompanhada","O que comunica a direção de apresentação?","arrow",[["loud","A intensidade de som"],["arrow","A seta da pauta"],["time","A duração de uma espera"]]),
Q("Exercício individual","A introdução ◇ muda o núcleo de quatro casas?","preserve",[["preserve","Não, acrescenta uma casa no início"],["replace","Substitui a primeira casa"],["erase","Retira a última casa"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Apresente da direita ← esquerda. Abra ◇; encerre —."),
Q("Aplicação prática","Como apresentar sem som?","visual",[["visual","Usar direção, formas e molduras legíveis"],["fast","Apenas piscar rapidamente"],["voice","Falar cada símbolo"]])
]),
lesson("y1_musica_arcana_27","Revisão final","y1_musica_arcana_26",[
D("Preparação","Bellamy reúne duas regras já estudadas: troca recíproca de formas com inversão de leitura, e união de motivos com separador."),
D("Introdução","A revisão exige aplicar a regra inteira na ordem indicada. O duplo e a pausa não participam da troca de círculo e losango."),
D("Demonstração","Primeiro troque os círculos e losangos; depois leia o registro resultante pela esquerda indicada na seta inversa."),
Q("Prática acompanhada","Quais figuras permanecem durante ○ ↔ ◇?","unchanged",[["none","Nenhuma"],["unchanged","Duplo e pausa"],["only","Apenas losango"]]),
Q("Exercício individual","Se A e B ocupam duas casas cada e há um separador, quantas casas?","five",[["four","4"],["six","6"],["five","5"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: Troque ○ ↔ ◇ e leia ←. A → pausa → B."),
Q("Aplicação prática","Qual método evita omitir uma regra?","steps",[["steps","Aplicar uma instrução de cada vez, depois conferir"],["one","Aplicar somente a última"],["guess","Escolher pela cor predominante"]])
]),
lesson("y1_musica_arcana_28","Composição visual completa","y1_musica_arcana_27",[
D("Preparação","Bellamy pede uma composição completa: núcleo, estrutura e limites legíveis. Todos os procedimentos foram aprendidos anteriormente."),
D("Introdução","Una blocos na ordem escrita e acrescente a abertura e o encerramento sem mudar o interior; depois demonstre a repetição de um motivo completo."),
D("Demonstração","Se a instrução usa B → A, registre o bloco B inteiro antes de A e só então confira as molduras externas."),
Q("Prática acompanhada","Qual é o núcleo se a indicação diz B → A?","ba",[["ab","A seguido de B"],["ba","B seguido de A"],["mix","Alternância entre figuras dos blocos"]]),
Q("Exercício individual","Repetir A de duas casas duas vezes e fechar com uma figura gera quantas?","five",[["four","4"],["five","5"],["six","6"]]),
D("Correção e feedback","Confira a figura e a posição de cada ficha antes de confirmar. Se houver divergência, corrija a posição sem perder as anteriores."),
D("Registro no guia","No painel, execute ambos os procedimentos: B → A; abra ○, feche —. Repita A e encerre ◇."),
Q("Aplicação prática","Quando o registro pode ser concluído?","complete",[["complete","Quando as duas composições respeitam todas as regras e são conferidas"],["first","Depois da primeira ficha"],["count","Quando tiver a quantidade de casas certa, independentemente da ordem"]])
])
];
