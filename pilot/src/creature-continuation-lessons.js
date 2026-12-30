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
]}];
