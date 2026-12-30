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
])
];
