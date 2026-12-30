// The names are canonical. Replicas and study labels are explicitly didactic,
// not claims about biology, attacks, habitat or living encounters.
const l=(phase,text)=>({type:'dialogue',phase,text});
const o=(id,label,feedback)=>({id,label,feedback});
const c=(phase,text,options,correct)=>({type:'choice',phase,text,options,correct});
const s=(phase,text,options,order)=>({type:'sequence',phase,text,options,order});
export const CREATURE_CONTINUATION_LESSONS=[
{id:'y1_criaturas_intro_04',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Lumifelis',year:1,prerequisites:['y1_criaturas_intro_03'],stages:[
 l('Preparação','Na estação de Whitethorn há duas réplicas de estudo identificadas como Lumifelis. Elas não contêm magia ativa nem são espécimes reais.'),
 l('Introdução','A identificação desta aula depende da etiqueta docente. Diferencie a descrição visual do modelo de uma afirmação sobre a espécie viva.'),
 l('Demonstração','O modelo A apresenta uma figura felina à frente do abrigo, com etiqueta legível. A variante B fica parcialmente atrás do abrigo. Compare apenas as partes visíveis.'),
 c('Prática acompanhada','A etiqueta docente permanece visível, mas parte da réplica está atrás da barreira. O que pode ser identificado?',[o('tag','Identificação de estudo e partes visíveis','Correto: documente somente as informações disponíveis.'),o('behavior','Identidade, postura inteira e reação','Nem toda a postura está visível.'),o('unknown','Apenas o abrigo; ignore a etiqueta','A etiqueta também é evidência.')],'tag'),
 s('Exercício individual','Organize um registro da figura parcialmente encoberta.',[o('limits','Anotar partes ocultas como não observadas','Registre os limites após a observação.'),o('identify','Verificar a etiqueta docente','Comece pela referência.'),o('visible','Registrar a parte visível','Observe após conferir a etiqueta.')],['identify','visible','limits']),
 l('Correção e feedback','Os limites da maquete não permitem confirmar a anatomia completa nem o comportamento de uma espécie viva. Na prática presencial, recue diante do abrigo.'),
 l('Registro no guia','Lumifelis é um nome do repertório. A ficha desta aula documenta exclusivamente as réplicas observadas.'),
 c('Aplicação prática','No fim do exercício, a etiqueta está legível, mas a cauda não é visível. Qual registro conserva a evidência?',[o('full','Identidade de estudo; cauda descrita pela outra réplica','Não substitua o que viu pela observação de outro modelo.'),o('partial','Identidade de estudo; cauda não observada nesta variante','Correto: separe observação e comparação.'),o('discard','Identidade desconhecida; descarte a descrição visível','A etiqueta permanece disponível.')],'partial')
]},
{id:'y1_criaturas_intro_05',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Corujalume',year:1,prerequisites:['y1_criaturas_intro_04'],stages:[
 l('Preparação','O modelo de Corujalume é uma réplica didática de ave com dois estados de asas, não uma coruja viva nem um companheiro.'),
 l('Introdução','Conserve o limite do caminho. A postura das asas pode ser registrada por comparação, mas não comprova uma capacidade ou intenção da criatura real.'),
 l('Demonstração','Na primeira maquete, as asas estão fechadas. Na segunda, estão estendidas. A posição no poleiro não comprova voo.'),
 c('Prática acompanhada','O modelo B tem asas abertas no suporte. Qual descrição é observável?',[o('flight','A figura está voando','O modelo está sobre um suporte.'),o('wing','Asas estendidas e corpo sobre o suporte','Correto: descreva somente o que está visível.'),o('stress','Asas abertas comprovam ameaça','A postura isolada não comprova intenção.')],'wing'),
 s('Exercício individual','Compare duas posturas sem interferir na réplica.',[o('safe','Registrar a comparação no ponto permitido','Finalize no ponto de registro.'),o('b','Observar a variante B','Compare após observar A.'),o('a','Observar a variante A','Comece no primeiro modelo.')],['a','b','safe']),
 l('Correção e feedback','A postura muda; a distância permanece. Na atividade presencial, caminhe pelas marcas, mantendo o abrigo reservado.'),
 l('Registro no guia','Corujalume: estudo do nome canônico e comparação de duas maquetes; sem afirmações sobre movimentos reais, comportamento ou poderes.'),
 c('Aplicação prática','Um relato diz que o modelo mudou de postura e, portanto, voou. Qual conclusão é sustentada?',[o('confirm','Voo confirmado pela mudança de postura','O suporte permanece e não houve voo observado.'),o('intent','Intenção de voar confirmada, voo não observado','A intenção não foi demonstrada.'),o('pose','Mudança de postura observada; voo não demonstrado','Correto: o relato extrapola o modelo.')],'pose')
]},
{id:'y1_criaturas_intro_06',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Raposa-de-Bruma',year:1,prerequisites:['y1_criaturas_intro_05'],stages:[
 l('Preparação','Duas maquetes identificadas como Raposa-de-Bruma representam um exercício de vestígios; não contêm uma criatura viva.'),
 l('Introdução','Um caminho de marcas em maquete permite observar posições, não provar que um animal real passou por ali. Preserve o limite do abrigo.'),
 l('Demonstração','A primeira figura mostra um contorno alongado e a marca A. A segunda mostra parte do contorno junto ao abrigo. Não atribua causa ou horário ao vestígio.'),
 c('Prática acompanhada','A marca A está visível, mas o abrigo encobre parte da segunda figura. O que registrar?',[o('mark','Marca A e contorno visível, abrigo não observado','Correto: preserve o limite da informação.'),o('trail','Trajeto completo da espécie','A maquete não prova um trajeto real.'),o('time','Horário da passagem','Não há referência temporal.')],'mark'),
 s('Exercício individual','Compare os dois modelos no percurso de observação.',[o('note','Registrar apenas os vestígios visíveis','Finalize com o registro.'),o('origin','Conferir etiqueta e primeiro modelo','Comece pela referência.'),o('distance','Conferir o segundo sem ultrapassar o limite','Compare a partir do ponto seguro.')],['origin','distance','note']),
 l('Correção e feedback','O registro de vestígios deve separar descrições de hipóteses. Caminhe às marcas da maquete, recue e preserve o abrigo.'),
 l('Registro no guia','Raposa-de-Bruma: registro didático, contorno e marcas; sem comprovar hábitos ou capacidade.'),
 c('Aplicação prática','Uma marca semelhante aparece na maquete, mas sem etiqueta. Qual conclusão é válida?',[o('same','Identidade confirmada pela semelhança','A etiqueta não foi verificada.'),o('unknown','Vestígio observado, identidade a conferir','Correto: preserve a evidência sem inventar origem.'),o('follow','Acompanhar o trajeto para entrar no abrigo','O limite continua protegido.')],'unknown')
]},
{id:'y1_criaturas_intro_07',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Coelho-de-Cristal',year:1,prerequisites:['y1_criaturas_intro_06'],stages:[
 l('Preparação','Compare duas esculturas idênticas de Coelho-de-Cristal sob materiais visuais distintos. Não são espécimes, nem o Coelho Temporus.'),
 l('Introdução','A aparência facetada do modelo de estudo é observável; não comprova natureza, composição, magia ou vínculo com criatura real.'),
 l('Demonstração','A variante A tem acabamento claro; a variante B escuro. Compare forma, orelhas e base, sem atribuir poderes.'),
 c('Prática acompanhada','A réplica clara e a escura têm o mesmo contorno. O que se pode concluir?',[o('material','A composição de uma criatura real é cristal','Os modelos não demonstram composição real.'),o('geometry','Os contornos do exercício coincidem, o acabamento difere','Correto: descreva as réplicas.'),o('temporal','O animal controla o tempo','Nenhum poder foi observado.')],'geometry'),
 s('Exercício individual','Prepare um registro responsável.',[o('limits','Registrar limites da comparação','Finalize sem inferir poder.'),o('a','Verificar contorno A','Comece no modelo claro.'),o('b','Verificar contorno B','Compare a segunda variante.')],['a','b','limits']),
 l('Correção e feedback','Uma aparência não torna uma criatura um objeto colecionável. Observe sem tocar; Temporus continua o único companheiro.'),
 l('Registro no guia','Coelho-de-Cristal: duas variantes didáticas comparadas; nenhuma conclusão sobre magia ou propriedade.'),
 c('Aplicação prática','O modelo parece de cristal. Pode afirmar que o animal real é feito de cristal?',[o('yes','Sim, a aparência é prova suficiente','A maquete representa uma hipótese visual.'),o('part','Sim, se a segunda aparência também for facetada','Dois modelos não provam composição da espécie.'),o('no','Não; registrar o acabamento observado da réplica','Correto: não extrapole o exercício.')],'no')
]},
{id:'y1_criaturas_intro_08',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Pirilampo-real',year:1,prerequisites:['y1_criaturas_intro_07'],stages:[
 l('Preparação','Duas maquetes de Pirilampo-real mostram fichas de sinais visuais, sem luz dinâmica, criatura viva ou captura.'),
 l('Introdução','Conte apenas as marcas observadas, separe as posições e registre quando parte do conjunto está encoberta. Não reconstrua um total desconhecido.'),
 l('Demonstração','Na ficha A há três pontos visíveis. Na B, dois pontos e uma região escura. Isso permite registrar diferença de marcas observadas, não população real.'),
 c('Prática acompanhada','Dois pontos aparecem na ficha B, e outra área está encoberta. Qual anotação é válida?',[o('total','Há exatamente dois indivíduos','O encobrimento impede confirmar total.'),o('visible','Dois pontos visíveis e região não observada','Correto: mantenha a incerteza.'),o('three','Há três indivíduos porque a ficha A mostra três','Não copie o total de outra ficha.')],'visible'),
 s('Exercício individual','Organize a comparação sem atravessar a proteção da maquete.',[o('countB','Contar pontos visíveis na ficha B','Compare após A.'),o('countA','Conferir os três pontos indicados em A','Comece na primeira referência.'),o('log','Registrar a região encoberta separadamente','Finalize indicando o limite.')],['countA','countB','log']),
 l('Correção e feedback','O brilho representado não autoriza tocar, capturar ou atribuir propriedade mágica. O objetivo é contar e registrar o visível.'),
 l('Registro no guia','Pirilampo-real: maquetes distintas e contagem de sinais, sem afirmar população real.'),
 c('Aplicação prática','Uma marca está apagada e uma área oculta. Qual conclusão é responsável?',[o('missing','A marca apagada comprova ausência','O estado não comprova ausência.'),o('unknown','Registrar região não observada e as marcas confirmadas','Correto: separar a informação disponível.'),o('replace','Repor a marca para completar a ficha','Não altere o modelo de estudo.')],'unknown')
]}];
