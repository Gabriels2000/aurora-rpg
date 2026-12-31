const line=(phase,text)=>({type:"dialogue",phase,text});
const confirm=(phase,text)=>({type:"choice",phase,text,correct:"record",options:[{id:"record",label:"Registrar a prática verificada",feedback:"A inscrição física foi conferida."},{id:"repeat",label:"Registrar sem conferir",feedback:"A bancada precisa estar verificada."}]});
const lessons=[
 ["Precisão de linha","Mor exige extremidades precisas e segmentos sem curvas indevidas. A prancha permite observar cada linha.","Trace Mor guiado. Depois reproduza Mor sem guia. Na aplicação final, trace Aer sem guia, conservando as extremidades e a forma."],
 ["Proporção dos símbolos","As dimensões podem mudar, mas as razões entre os segmentos e o contorno permanecem. Uma escala uniforme não altera o significado.","Na bancada, reproduza Ael pequeno, depois Ael maior; as linhas guardam a mesma proporção. Na aplicação, reproduza Syl na escala indicada."],
 ["Orientação do traço","Início, fim e direção fazem parte da caligrafia. Uma linha em sentido inverso não corresponde ao gesto ensinado.","Trace Lun com guia. Reproduza Aer independentemente. Na aplicação, trace Thal sem guia; preserve a orientação de cada segmento."]
];
export const RUNIC_WORKSHOP_LESSONS=lessons.map(([title,intro,demo],i)=>({id:"y1_caligrafia_runica_"+(12+i),subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title,year:1,prerequisites:["y1_caligrafia_runica_"+(11+i)],stages:[
 line("Preparação","Runehart abriu o uso da bancada de réplicas do Ateliê. A ardósia é de estudo, não uma inscrição autêntica."),
 line("Introdução",intro),
 line("Demonstração",demo+" As formas são as do glossário já estudado; nenhum feitiço novo."),
 confirm("Prática acompanhada","Conclua todos os segmentos da primeira prancha na bancada."),
 confirm("Exercício individual","Reproduza todos os segmentos da segunda prancha sem a linha-guia."),
 line("Correção e feedback","Confira direção, proporções e extremidades. Se o traço não corresponder, a ardósia não grava a linha e permite nova tentativa."),
 line("Registro no guia","Registre somente a cópia verificada; não altere inscrições do castelo nem avance a investigação."),
 confirm("Aplicação prática","Conclua a última prancha de estudo e retorne ao docente para registrar o domínio.")
]}));

// Each S2 phase asks for an actual, specific observation after the
// physical slate is complete; there is no generic answer button bypass.
const q=(phase,text,options,correct)=>({type:"choice",phase,text,correct,options:options.map(([id,label,feedback])=>({id,label,feedback}))});
const c=(id,label)=>[id,label,"Observe a cópia física e compare as evidências."];
const later=[
 ["Espaçamento",
 "Os traços de dois símbolos precisam manter separação. A divisão de latão na ardósia indica o espaço entre campos; nenhuma linha cruza o limite.",
 "Reproduza Ael e Vor separados, depois Syl e Aer sem guia. Por fim, organize Thal, Ael e Mor em três campos, sem unir segmentos.",
 [
 ["Qual aspecto distingue dois símbolos bem espaçados?",[c("join","Uma linha liga os dois."),c("gap","O intervalo permanece livre entre os contornos."),c("overlap","Os contornos se sobrepõem.")],"gap"],
 ["Syl e Aer conservaram seus ramos e linhas. Que alteração não é admissível?",[c("blend","Unir o fim de Syl ao início de Aer."),c("clear","Conservar o campo intermediário livre."),c("scale","Manter a proporção dentro de cada campo.")],"blend"],
 ["Como registrar os três sinais na última ardósia?",[c("one","Registrar um único símbolo novo."),c("unknown","Atribuir efeito mágico ao conjunto."),c("three","Registrar três formas independentes, com intervalo preservado.")],"three"]
 ]],
 ["Combinar duas runas",
 "Combinar na caligrafia significa representar dois sinais lado a lado, conservando significado individual. Uma combinação de estudo não é uma nova conjuração.",
 "Trace Thal e Nym como par de estudo. Repita Ael e Vor mantendo seus significados; termine Lun e Sol, sem criar um significado mágico composto.",
 [
 ["Qual é a combinação representada por Thal e Nym?",[c("earth-water","Terra e água, dois significados registrados."),c("fire-air","Fogo e ar."),c("spell","Uma nova magia de água e terra.")],"earth-water"],
 ["Ael seguido de Vor deve ser lido como quê?",[c("memory","Memória e lua."),c("attack","Uma técnica ofensiva inventada."),c("light-protection","Luz e proteção, sem inventar efeito composto.")],"light-protection"],
 ["Lun e Sol estão completos na ardósia. Qual interpretação cabe?",[c("eclipse","Invocação de um eclipse."),c("moon-sun","Lua e sol, preservando os dois registros."),c("opening","Autorização para abrir um selo.")],"moon-sun"]
 ]],
 ["Leitura de sequência",
 "Leia da primeira posição à última, da esquerda para a direita nesta prancha. A ordem das fichas é parte do registro; não se deduz um efeito mágico.",
 "Reproduza Ael, Aer, Vor na ordem apresentada. Depois Nym, Thal, Mor. Na aplicação independente, leia Ignis, Syl, Lun sem trocar posições.",
 [
 ["Qual foi a ordem registrada na primeira prancha?",[c("wrong","Ar, proteção, luz."),c("right","Luz, ar, proteção."),c("reverse","Proteção, ar, luz.")],"right"],
 ["Que ordem corresponde a Nym, Thal, Mor?",[c("reverse","Memória, terra, água."),c("wrong","Terra, água, memória."),c("right","Água, terra, memória.")],"right"],
 ["Qual sequência foi reproduzida na aplicação?",[c("right","Fogo, vida vegetal, lua."),c("wrong","Lua, fogo, vida vegetal."),c("other","Sol, terra, memória.")],"right"]
 ]],
 ["Copiar com fidelidade",
 "A amostra à esquerda permanece intacta. A cópia em branco à direita deve preservar os segmentos, as proporções e a orientação do modelo, sem decalcar o objeto original.",
 "Copie Sol; depois Mor e Ignis. Compare o número de traços e as posições relativas. Cada amostra continua independente e imutável.",
 [
 ["Que evidência diferencia a cópia fiel de Sol de um quadrado genérico?",[c("outline","Somente quatro lados externos."),c("both","O contorno e as duas travessas internas preservados."),c("color","O mesmo pigmento.")],"both"],
 ["O que precisa permanecer na cópia de Mor?",[c("ratio","As duas hastes, oblíquas e suas relações."),c("extra","Uma quinta linha inventada."),c("mirror","As hastes espelhadas.")],"ratio"],
 ["Depois de copiar Ignis, como tratar a amostra?",[c("erase","Apagar a referência."),c("replace","Substituir a peça pela cópia."),c("preserve","Preservar a referência e registrar a cópia separadamente.")],"preserve"]
 ]],
 ["Identificar inversões",
 "A amostra de diagnóstico à esquerda está espelhada horizontalmente. Identifique a inversão comparando os pontos; reproduza o sinal correto à direita, sem corrigir a amostra.",
 "Compare Aer espelhado, Lun espelhado e Vor espelhado com os modelos do guia. Preserve a amostra de diagnóstico e trace a forma canônica no campo separado.",
 [
 ["O desvio final de Aer aparece no lado oposto na amostra. Qual registro é adequado?",[c("same","É o modelo canônico intacto."),c("spell","Adquiriu um efeito inverso."),c("mirror","A amostra é invertida; mantenha-a como diagnóstico.")],"mirror"],
 ["Uma figura simétrica pode ocultar o espelhamento de Lun. O que conferir?",[c("start","Início, fim e direção de cada segmento ensinado."),c("color","Somente a cor."),c("rotate","Girar o objeto original.")],"start"],
 ["Vor tem contorno quase simétrico. Como validar o traçado?",[c("shape","Aceitar qualquer sentido desde que o contorno se pareça."),c("direction","Reproduzir os segmentos na orientação canônica."),c("modify","Apagar e corrigir a amostra.")],"direction"]
 ]],
 ["Uso responsável de inscrições",
 "Fragmentos de estudo à esquerda não autorizam completar uma inscrição antiga. Preserve as lacunas; copie o modelo integral à direita somente na ardósia removível.",
 "Compare fragmentos de Syl, Thal e Mor; reproduza cada forma íntegra no campo separado e mantenha as referências incompletas sem alterar a história.",
 [
 ["O fragmento tem apenas dois segmentos de Syl. Qual protocolo é correto?",[c("complete","Completar o fragmento à esquerda."),c("copy","Preservar a lacuna e copiar o modelo em campo separado."),c("cast","Conjurar no fragmento.")],"copy"],
 ["O que a cópia integral de Thal comprova sobre a referência?",[c("bounded","A forma ensinada; a identificação da referência continua hipótese."),c("certain","Que a referência real certamente era Thal."),c("unlock","Que se pode abrir o recinto restrito.")],"bounded"],
 ["Como registrar Mor incompleto após a prática?",[c("alter","Corrigir a inscrição original."),c("grant","Desbloquear um novo feitiço de memória."),c("report","Registrar hipótese e solicitar orientação antes de qualquer intervenção.")],"report"]
 ]]
];
RUNIC_WORKSHOP_LESSONS.push(...later.map(([title,intro,demo,questions],i)=>({id:"y1_caligrafia_runica_"+(15+i),subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title,year:1,prerequisites:["y1_caligrafia_runica_"+(14+i)],stages:[
 line("Preparação","Runehart preparou a ardósia removível do Ateliê para a prática de "+title.toLowerCase()+"."),
 line("Introdução",intro),
 line("Demonstração",demo+" Siga os pontos na placa autorizada; não altere inscrições do castelo."),
 q("Prática acompanhada",...questions[0]),
 q("Exercício individual",...questions[1]),
 line("Correção e feedback","Confira a ardósia e reveja as diferenças entre o modelo e a cópia. Uma tentativa incorreta não grava o segmento; repita com calma."),
 line("Registro no guia","Registre apenas as cópias e interpretações verificadas nesta bancada."),
 q("Aplicação prática",...questions[2])
]})));

// End-of-year application: differently composed physical boards, genuine
// gestures and bounded interpretation of the original ten-sign glossary.
const finalLessons=[
 ["Desenho em superfície","A superfície regula a escala, não a forma do símbolo. A placa de calibração mantém suas margens livres.","Trace Lun na placa larga, Vor na placa reduzida e Nym em dimensão intermediária.",[
 ["Qual limite respeita o traçado maior de Lun?",[c("edge","A linha pode cruzar a moldura."),c("margin","A margem permanece livre."),c("cut","Cortar parte de Lun.")],"margin"],
 ["O Vor menor mantém o quê?",[c("ratio","Proporção e direção."),c("height","A altura absoluta de Lun."),c("join","Uma ligação com outra runa.")],"ratio"],
 ["Como aplicar Nym em novo suporte?",[c("cut","Suprimir segmentos para caber."),c("expand","Aumentar um segmento isolado."),c("scale","Ajustar a escala uniforme às margens.")],"scale"]]],
 ["Prática acompanhada","Runehart acompanha a ordem e verifica as extremidades; não há registro enquanto o traço estiver incompleto.","Pratique Ignis e Ael; compare Thal com referência intacta; aplique Aer e Mor.",[
 ["O que conferir antes de registrar Ignis e Ael?",[c("count","Todos os segmentos de cada sinal."),c("color","Somente o pigmento."),c("spell","Uma conjuração nova.")],"count"],
 ["A amostra de Thal está intacta. Como proceder?",[c("erase","Apagar o modelo."),c("copy","Copiar e verificar separadamente."),c("rotate","Girar a amostra.")],"copy"],
 ["Que sentidos preservam Aer e Mor?",[c("any","Qualquer direção."),c("opposite","Todos invertidos."),c("original","A orientação individual de cada segmento.")],"original"]]],
 ["Exercício individual","Na segunda e terceira placa não haverá linhas de referência; o guia de estudo continua separado.","Leia e trace Vor, Mor e Lun; reproduza Syl e Sol; finalize Ael, Nym e Thal.",[
 ["O primeiro grupo registra quais conceitos?",[c("wrong","Ar, água e sol."),c("right","Proteção, memória e lua."),c("other","Fogo e terra.")],"right"],
 ["Qual diferença visual sustenta Syl e Sol?",[c("branch","Ramos de Syl; contorno e travessas de Sol."),c("same","Ambos são quadrados."),c("color","Somente cor.")],"branch"],
 ["Como conservar a leitura final?",[c("order","Luz, água, terra, em campos separados."),c("merge","Unir os três."),c("reverse","Inverter a ordem.")],"order"]]],
 ["Feedback de precisão","A comparação separa erro de orientação, lacuna e forma íntegra; preservar a amostra é obrigatório.","Compare Aer invertido, Mor fragmentado e Sol íntegro; trace cópias corretas e verifique cada caso.",[
 ["Qual diagnóstico cabe à amostra de Aer?",[c("correct","Forma intacta."),c("mirror","Inversão horizontal."),c("magic","Novo feitiço.")],"mirror"],
 ["Qual registro cabe à amostra incompleta de Mor?",[c("certainty","Identificação definitiva."),c("fix","Preencher o fragmento."),c("hypothesis","Hipótese, indicando lacunas.")],"hypothesis"],
 ["Qual verificação é necessária para Sol íntegro?",[c("whole","Contorno, travessas, extremidades e direção."),c("color","Somente cor."),c("size","Somente altura.")],"whole"]]],
 ["Aplicação em marcador","Marcadores removíveis identificam categorias no estudo, sem acionar mecanismo ou alterar o castelo.","Trace Ael e Vor em placas pequenas separadas; depois produza uma etiqueta dupla Syl e Nym.",[
 ["O marcador Ael identifica qual categoria?",[c("light","Luz."),c("water","Água."),c("memory","Memória.")],"light"],
 ["O que a etiqueta Vor permite?",[c("unlock","Abrir porta proibida."),c("protect","Identificar o conceito proteção, sem conjuração."),c("shield","Criar uma barreira real.")],"protect"],
 ["Como catalogar dois marcadores de Syl e Nym?",[c("merge","Inventar um feitiço."),c("fire","Associar fogo."),c("separate","Vida vegetal e água, preservando a separação.")],"separate"]]],
 ["Registro no guia","Cada página deve distinguir reprodução, interpretação e hipótese. O original fica na bancada.","Copie Lun; faça registro comparativo Aer e Thal; documente Ignis fragmentado sem completar a fonte.",[
 ["Como registrar a cópia de Lun?",[c("copy","Cópia do sinal lunar, separada da fonte."),c("auth","Inscrição autêntica descoberta."),c("spell","Novo feitiço.")],"copy"],
 ["Qual registro corresponde a Aer e Thal?",[c("water","Água e fogo."),c("air","Ar e terra."),c("moon","Lua e memória.")],"air"],
 ["Como classificar a referência incompleta de Ignis?",[c("certain","Autêntica e íntegra."),c("fix","Completar a fonte."),c("note","Fragmento de estudo, interpretação provisória.")],"note"]]],
 ["Revisão dos dez sinais","Retome o glossário completo em três placas consecutivas, mantendo a leitura e os espaços.","Trace Ael, Lun, Mor; depois Vor, Syl, Nym; por fim Thal, Ignis, Sol, Aer. São dez sinais conhecidos.",[
 ["A primeira placa contém quais significados?",[c("right","Luz, lua, memória."),c("wrong","Sol, ar, fogo."),c("other","Terra, água, proteção.")],"right"],
 ["Qual é a ordem da segunda placa?",[c("wrong","Água, vida vegetal, proteção."),c("right","Proteção, vida vegetal, água."),c("other","Ar, fogo, lua.")],"right"],
 ["Como ler a última placa?",[c("other","Luz, lua, memória, proteção."),c("reverse","Ar, sol, fogo, terra."),c("right","Terra, fogo, sol, ar.")],"right"]]],
 ["Inscrição final","A composição final é um exercício autoral de caligrafia de sinais conhecidos; ela não constitui selo nem artefato encantado.","Prepare Ael e Vor; componha Thal, Nym e Syl; termine Mor, Lun e Sol na prancha final.",[
 ["Qual princípio rege a placa de preparação?",[c("meaning","Luz e proteção, mantendo cada sinal legível."),c("seal","Ativar selo."),c("spell","Produzir feitiço de fusão.")],"meaning"],
 ["Como conferir a composição de três sinais naturais?",[c("combine","Unir todos os ramos."),c("space","Preservar terra, água e vida vegetal em campos distintos."),c("erase","Apagar um símbolo para caber.")],"space"],
 ["Qual conclusão documentar na entrega?",[c("power","Recebi uma conjuração desconhecida."),c("unlock","Posso acessar alas interditadas."),c("record","Inscrição de estudo verificada: memória, lua, sol, sem novo efeito mágico.")],"record"]]]
];
RUNIC_WORKSHOP_LESSONS.push(...finalLessons.map(([title,intro,demo,questions],i)=>({id:"y1_caligrafia_runica_"+(21+i),subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title,year:1,prerequisites:["y1_caligrafia_runica_"+(20+i)],stages:[
 line("Preparação","Runehart montou uma placa removível própria para "+title.toLowerCase()+"."),
 line("Introdução",intro),line("Demonstração",demo),
 q("Prática acompanhada",...questions[0]),q("Exercício individual",...questions[1]),
 line("Correção e feedback","Examine início, fim, direção, intervalos e forma; repita cada traço recusado antes de registrar."),
 line("Registro no guia","Registre as evidências na página de estudo, sem substituir a fonte ou alterar permissões."),
 q("Aplicação prática",...questions[2])
]})));
