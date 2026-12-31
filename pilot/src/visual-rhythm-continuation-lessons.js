// Visual grouping exercises only. No audio, music reproduction, or timing gate.
const D=(phase,text)=>({phase,type:"dialogue",text});
const Q=(phase,text,correct,options)=>({phase,type:"choice",text,correct,options:options.map(([id,label,feedback])=>({id,label,feedback}))});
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
])
];
