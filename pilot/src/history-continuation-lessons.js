// Two canon Year 1 lessons. Fictional facsimiles only, no new historical facts.
const D=(phase,text)=>({phase,type:"dialogue",text});
const Q=(phase,text,correct,options)=>({phase,type:"choice",text,correct,options:options.map(([id,label,feedback])=>({id,label,feedback}))});
const form=(id,title,prior,stages)=>({id,subjectId:"historia",discipline:"História da Magia",teacher:"Magnus Everhart",title,year:1,prerequisites:[prior],stages});
export const HISTORY_CONTINUATION_LESSONS=[
form("y1_historia_05","Objetos históricos e contexto","y1_historia_04",[
D("Preparação","Na Sala de Estudo Silencioso, Everhart dispôs fichas de duas réplicas e uma etiqueta deslocada. Nenhuma peça original deve ser removida."),
D("Introdução","Contexto é o vínculo registrado entre uma peça, sua proveniência e as circunstâncias do achado. A semelhança entre objetos não demonstra que vieram do mesmo sítio."),
D("Demonstração","A ficha de uma fivela indica a caixa didática F-2; a outra peça tem a mesma forma, mas perdeu a etiqueta. Registro a primeira com procedência F-2 e a segunda como não verificada."),
Q("Prática acompanhada","Uma ficha numerada F-2 está ligada à réplica. O que é uma evidência direta?","index",[["index","O vínculo registrado entre a peça e a caixa F-2.","Isso está documentado."],["appearance","As duas peças têm a mesma origem por serem semelhantes.","A aparência não é uma procedência."],["date","A peça é do mesmo século que todas as fivelas parecidas.","O documento não data a peça."]]),
Q("Exercício individual","A etiqueta de uma réplica foi encontrada separadamente. Como registrar a peça?","pending",[["same","Associar à caixa mais semelhante por enquanto."],["pending","Manter a descrição, marcar a procedência como pendente e buscar vínculo documental."],["date","Registrar a procedência e deixar apenas a data pendente."]]),
D("Correção e feedback","A descrição física pode ser preservada mesmo com procedência incerta. Não atribua o contexto de outra peça."),
D("Registro no guia","Observe A, B e C, e compare na mesa D. A reconstrução exige vínculo documental; nenhuma peça real será alterada."),
Q("Aplicação prática","Após conferir as fichas, qual registro é sustentável?","limited",[["limited","Somente a réplica vinculada tem procedência confirmada pelo catálogo."],["same","Ambas as réplicas pertencem ao mesmo conjunto, com data incerta."],["both","A etiqueta avulsa confirma a origem da segunda réplica."]])
]),
form("y1_historia_06","Cronologia e evidência","y1_historia_05",[
D("Preparação","Examine três registros de uma oficina fictícia. Os intervalos são relativos ao exercício e não datas da Academia."),
D("Introdução","Distinguir a data de um registro da data de um acontecimento evita cronologias falsas. Um relato tardio pode citar algo anterior sem provar sua data exata."),
D("Demonstração","Uma ficha datada no ciclo 2 menciona uma reparação. Uma cópia do ciclo 5 cita a ficha. A referência pode ser colocada depois da ficha, mas a reparação precisa de confirmação independente."),
Q("Prática acompanhada","Qual ordenação está diretamente documentada?","record",[["record","Ficha do ciclo 2, depois a cópia no ciclo 5.","As datas dos registros estão indicadas."],["event","A reparação ocorreu exatamente no ciclo 2.","A ficha não fixa o dia do acontecimento."],["unknown","Nenhum registro pode ser ordenado.","As datas documentais permitem ordenação."]]),
Q("Exercício individual","Um testemunho sem data menciona uma entrega anterior à cópia. O que registrar?","relative",[["first","Colocar o testemunho antes de toda a documentação."],["relative","Anotar a relação anterior à cópia como alegação, sem atribuir data ao testemunho."],["copy","Datar o testemunho no mesmo ciclo da cópia."]]),
D("Correção e feedback","Datas explícitas, relações relatadas e lacunas precisam permanecer distintas."),
D("Registro no guia","Compare os três registros presencialmente. Indique o limite de cada evidência antes de ordenar a cronologia."),
Q("Aplicação prática","Qual cronologia respeita as fontes consultadas?","bounded",[["event","A reparação e a entrega ocorreram no ciclo 2."],["bounded","A ficha antecede a cópia; a entrega é apenas relatada e a data do testemunho desconhecida."],["both","A cópia e o testemunho são contemporâneos, mas a ficha é anterior."]])
])
];
