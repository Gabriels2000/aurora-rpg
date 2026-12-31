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
]},
{id:'y1_criaturas_intro_09',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Distância segura',year:1,prerequisites:['y1_criaturas_intro_08'],stages:[
 l('Preparação','Estação de Whitethorn: duas variantes de uma réplica inerte e linhas de observação. A distância depende da situação; a marca da aula delimita somente este exercício.'),
 l('Introdução','A barreira separa o trajeto permitido do abrigo simulado. Não ultrapasse a marca para resolver uma dúvida visual.'),
 l('Demonstração','O primeiro modelo permite ver o contorno; a segunda perspectiva esconde parte dele. O caminho alternativo continua fora do limite.'),
 c('Prática acompanhada','A aba da maquete encobre o modelo. Qual ação respeita a distância?',[o('alt','Recuar e usar a linha alternativa autorizada','Correto: a observação não exige contato.'),o('reach','Estender a mão por cima da barreira','A barreira continua válida.'),o('silent','Atravessar se a réplica parecer imóvel','A postura não concede autorização.')],'alt'),
 s('Exercício individual','Escolha a ordem para uma comparação segura.',[o('note','Registrar a região não observada','Registre após comparar.'),o('observe','Conferir a marca diante da barreira','Comece pela referência.'),o('retreat','Recuar e verificar a linha alternativa','Mantenha a distância.')],['observe','retreat','note']),
 l('Correção e feedback','O ponto distante é parte física da prática. Percorra as marcas e encerre sem tentar recuperar o contorno oculto.'),
 l('Registro no guia','Distância segura: posição permitida, barreira, linha alternativa e limite da visão.'),
 c('Aplicação prática','Uma região continua oculta da linha autorizada. Qual registro conclui o exercício?',[o('hypothesis','O contorno inteiro é igual porque a primeira figura estava visível','Uma observação não substitui a outra.'),o('limit','Região não observada e distância preservada','Correto: a incerteza faz parte do registro.'),o('closer','Entrar para confirmar antes de escrever','Não ultrapasse o limite.')],'limit')
]},
{id:'y1_criaturas_intro_10',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Alimentação: princípios',year:1,prerequisites:['y1_criaturas_intro_09'],stages:[
 l('Preparação','Observe dois recipientes fechados de demonstração: um com etiqueta docente, outro sem identificação. Estão vazios; não haverá alimentação de criatura nesta aula.'),
 l('Introdução','No universo da Academia, alimentação depende da orientação da professora e de autorização específica; não se deduz o conteúdo de uma aparência ou de uma espécie.'),
 l('Demonstração','A tampa dourada traz etiqueta; a cinzenta está sem identificação. Nenhum dos recipientes será aberto ou oferecido.'),
 c('Prática acompanhada','Qual ação corresponde ao laboratório simulado?',[o('sample','Escolher a tampa dourada e testar o conteúdo','Identificação não equivale a autorização.'),o('verify','Verificar etiquetas e consultar Whitethorn antes de qualquer ação','Correto: mantenha os recipientes fechados.'),o('guess','Presumir o conteúdo pela cor','A cor não comprova conteúdo.')],'verify'),
 s('Exercício individual','Ordene o procedimento demonstrado.',[o('record','Anotar que nenhuma alimentação se realizou','Finalize a ficha.'),o('labels','Observar identificação dos recipientes','Comece pela evidência.'),o('teacher','Conferir orientação e manter tampas fechadas','Não faça suposições.')],['labels','teacher','record']),
 l('Correção e feedback','A prática compara recipientes de estudo em duas posições. Sem permissão específica, o procedimento termina no registro.'),
 l('Registro no guia','Alimentação: identificação, orientação, autorização e registro de ausência de intervenção.'),
 c('Aplicação prática','A tampa identificada continua fechada e não há ficha de autorização. O que registrar?',[o('not-fed','Recipiente fechado; alimentação não realizada nem autorizada','Correto.'),o('approved','Alimento aprovado porque há etiqueta','Etiqueta não substitui orientação.'),o('fed','Alimentação concluída porque houve observação','Observação não é alimentação.')],'not-fed')
]},
{id:'y1_criaturas_intro_11',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Abrigo e ambiente',year:1,prerequisites:['y1_criaturas_intro_10'],stages:[
 l('Preparação','Examine uma maquete de abrigo inerte, vegetação representada, suportes e trilha externa. Não existe criatura viva dentro da maquete.'),
 l('Introdução','Descreva a relação espacial entre abrigo, limite e trajeto autorizado. A finalidade de uma estrutura não prova quem a ocupa.'),
 l('Demonstração','A primeira cobertura permite ver a área de estudo; a segunda cobre parte do interior. Em ambas, a trilha clara permanece fora do limite.'),
 c('Prática acompanhada','A cobertura da variante B encobre o interior. Como comparar?',[o('cover','Levantar a cobertura para concluir a ficha','Não altere o abrigo.'),o('occupied','Registrar que uma criatura certamente ocupa a área','A cobertura não prova ocupação.'),o('outside','Conferir apenas o caminho externo e anotar a parte coberta','Correto.')],'outside'),
 s('Exercício individual','Organize uma descrição do ambiente.',[o('map','Identificar trilha externa e barreira','Comece pelo trajeto.'),o('note','Anotar elementos visíveis e área encoberta','Finalize a comparação.'),o('compare','Comparar as duas coberturas sem mover peças','Observe antes de registrar.')],['map','compare','note']),
 l('Correção e feedback','As marcas físicas exigem observar duas variantes, identificar o caminho livre, recuar e registrar.'),
 l('Registro no guia','Abrigo e ambiente: elementos do modelo, cobertura, caminho permitido e região não observada.'),
 c('Aplicação prática','O caminho externo é livre, mas o abrigo está fechado. Qual descrição permanece válida?',[o('free','Caminho externo identificado; interior não observado','Correto.'),o('shortcut','Usar o interior como atalho','O limite não foi removido.'),o('empty','Abrigo vazio porque não se vê nada','Ausência de observação não comprova ausência.')],'free')
]},
{id:'y1_criaturas_intro_12',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Pegadas e vestígios',year:1,prerequisites:['y1_criaturas_intro_11'],stages:[
 l('Preparação','Duas trilhas didáticas contêm impressões estampadas. Compare posição e contagem, não uma passagem animal real.'),
 l('Introdução','Uma impressão sem identificação não confirma espécie, horário, direção ou população. Distingua marca visível de hipótese.'),
 l('Demonstração','A primeira trilha mostra três impressões, a segunda duas e uma região coberta. Não complete uma marca que está encoberta.'),
 c('Prática acompanhada','Uma impressão está parcial perto da cobertura. Qual dado pode ser registrado?',[o('partial','Impressão parcial visível e região não observada','Correto: preserve a evidência.'),o('species','Identidade da Raposa-de-Bruma','A figura não confirma a origem.'),o('time','Horário da passagem pela orientação','Não há referência de tempo.')],'partial'),
 s('Exercício individual','Organize a comparação de vestígios.',[o('compare','Conferir a trilha B pela linha externa','Compare sem interferir.'),o('first','Contar as impressões visíveis em A','Comece na referência.'),o('record','Registrar separadamente as duas observações','Não some indivíduos.')],['first','compare','record']),
 l('Correção e feedback','Registre A antes de seguir ao segundo ponto. Após B, recue e registre somente as impressões demonstradas.'),
 l('Registro no guia','Pegadas e vestígios: contagem, posição relativa, evidência incompleta e origem não determinada.'),
 c('Aplicação prática','Três marcas em A e duas em B. O que é possível concluir?',[o('five','Existem cinco criaturas diferentes','Contagem de marcas não é população.'),o('journey','Foi reconstruído um trajeto completo','As fichas não comprovam ligação causal.'),o('two-records','Há dois registros de impressões e uma região não observada','Correto.')],'two-records')
]},
{id:'y1_criaturas_intro_13',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Registro sem interferência',year:1,prerequisites:['y1_criaturas_intro_12'],stages:[
 l('Preparação','Na estação de Whitethorn, uma réplica inerte, três marcos da maquete e uma ficha de observação. Mantenha a disposição original durante todo o exercício.'),
 l('Introdução','O registro deve distinguir evidência observada, posição de referência e limite da visão. Não altere a cena para conseguir uma ficha mais completa.'),
 l('Demonstração','Na primeira variante, os três marcos estão no lugar e a ficha está em branco. Depois de registrar, a outra vista mantém todos os marcos e conserva as linhas anotadas.'),
 c('Prática acompanhada','Uma marca fica atrás da barreira quando se muda o ponto de vista. Qual registro é válido?',[o('move','Mudar a marca até ficar visível','Isso altera a evidência.'),o('preserve','Indicar posição conhecida e região não observada nesta vista, sem tocar','Correto: conservar a cena.'),o('infer','Preencher a posição oculta por semelhança','Uma inferência deve permanecer marcada como hipótese.')],'preserve'),
 s('Exercício individual','Organize a ficha sem interferir na maquete.',[o('note','Registrar posição e limite da observação','Finalize o registro.'),o('reference','Conferir os marcos do ponto permitido','Comece pela referência.'),o('compare','Comparar a segunda vista sem rearranjar peças','A cena deve permanecer como foi encontrada.')],['reference','compare','note']),
 l('Correção e feedback','O primeiro registro antecede a marca lateral e o recuo. Na segunda ficha, explique por que o cenário permaneceu inalterado.'),
 l('Registro no guia','Registro sem interferência: evidência, posição de referência, campo não observado e conservação da cena.'),
 c('Aplicação prática','A ficha continua incompleta, mas os marcos da maquete foram conservados. O que concluir?',[o('incomplete','Registrar o limite observado; a ausência de dado não autoriza interferência','Correto.'),o('finish','Completar campos ocultos para que a ficha fique cheia','Um campo desconhecido deve permanecer desconhecido.'),o('reset','Rearranjar a maquete antes de finalizar','Isso viola a condição do exercício.')],'incomplete')
]},
{id:'y1_criaturas_intro_14',subjectId:'criaturas_intro',discipline:'Introdução às Criaturas',teacher:'Morgana Whitethorn',title:'Diferenças entre espécies',year:1,prerequisites:['y1_criaturas_intro_13'],stages:[
 l('Preparação','Compare duas réplicas já estudadas: Lumifelis e Corujalume. A etiqueta docente identifica o modelo, não comprova comportamento de um indivíduo vivo.'),
 l('Introdução','Registre características visuais comparáveis: contorno, apoios e partes visíveis. Não confunda forma com habilidade, intenção ou autorização de contato.'),
 l('Demonstração','Na variante A, a maquete felina quadrúpede e a de ave no suporte deixam ver formas distintas. Na B, uma aba encobre parte da cauda e da asa lateral.'),
 c('Prática acompanhada','Qual comparação se baseia no que foi realmente demonstrado?',[o('habits','As duas espécies têm os mesmos hábitos porque são mágicas','Os modelos não demonstram hábitos.'),o('flight','A maquete de ave confirma seu voo','Forma não é voo observado.'),o('contours','Contornos e suportes distintos, conforme as etiquetas de estudo','Correto: descrição visual.')],'contours'),
 s('Exercício individual','Organize a comparação das duas réplicas.',[o('record','Registrar características visíveis e partes encobertas','Finalize indicando os limites.'),o('identify','Conferir etiquetas e contornos da variante A','Comece pela identificação didática.'),o('second','Comparar a variante B na posição segura','Não remova a cobertura.')],['identify','second','record']),
 l('Correção e feedback','Primeiro registro, mudança de vista, comparação final e recuo; mantenha a proteção do modelo. A aula não concede domínio, pet ou acesso a habitat.'),
 l('Registro no guia','Diferenças entre espécies: identificação didática, contorno e suporte, partes encobertas, sem inferir poderes.'),
 c('Aplicação prática','Uma asa e parte da cauda estão encobertas. Como terminar a comparação?',[o('same','Afirmar que ambas são iguais pela primeira variante','Não substitua a observação desta vista.'),o('limits','Registrar as diferenças confirmadas e quais partes não puderam ser vistas','Correto.'),o('remove','Remover a cobertura para confirmar','Conserve a maquete.')],'limits')
]}];

const secondSemester=[
 ["Rotina de observação","Compare dois momentos do relógio didático sem seguir a figura.","Registrar cada momento e posição separadamente.","Afirmar rotina universal após uma vista.","Mover a figura para repetir o momento.","A diferença entre os quadros é uma observação, não um padrão universal."],
 ["Reconhecer risco","Observe a barreira âmbar, recue e confira a rota externa alternativa.","Preservar a barreira e comunicar o risco.","Cruzar para verificar de perto.","Atribuir um ataque à réplica.","A rota externa é a única demonstrada como permitida."],
 ["Pedir ajuda responsável","Observe a marca desconhecida, recue ao posto de orientação e encaminhe a ficha.","Indicar a evidência, manter distância e consultar Whitethorn.","Entrar para investigar sozinho.","Tomar posse da réplica.","O pedido de ajuda não autoriza contato."],
 ["Mapa de habitat","Compare abrigo, trilha externa e marcos no relevo didático.","Marcar a região visível e a parte encoberta separadamente.","Traçar um atalho pelo abrigo.","Inferir uma planta inteira.","O mapa documenta somente o que o observador pôde verificar."],
 ["Comparar comportamentos","Compare os quadros de postura e posição de uma réplica inerte.","Descrever postura e posição, sem atribuir intenção.","Diagnosticar emoção pela postura.","Seguir a figura na área restrita.","Os quadros são representações; não demonstram um hábito universal."],
 ["Ficha de criatura","Consolidar etiqueta, contorno, observação e limites em ficha didática.","Registrar dados confirmados e campos desconhecidos.","Inventar origem, poder ou posse.","Obter a criatura para completar a ficha.","A documentação não concede aquisição, contato ou magia."],
 ["Ética no cuidado","Observe o modelo, registre ausência de autorização e escolha preservar o habitat.","Cuidado responsável respeita limites e orientação.","Tocar para provar cuidado.","Alimentar sem autorização.","Confirme o limite e o registro sem contato."],
 ["Prática acompanhada","Percorra as marcas demonstradas por Whitethorn, compare duas vistas e registre.","Acompanhar o trajeto autorizado com a professora.","Pular marcas.","Mover a cobertura.","A demonstração só se torna prática após a verificação física."],
 ["Exercício individual","Observe duas referências sem setas de guia e documente marcas visíveis.","Conferir as referências sem copiar a ficha anterior.","Inventar campos.","Cruzar a área protegida.","Compare os registros independentes."],
 ["Feedback de observação","Identifique uma hipótese não comprovada na ficha e confira a correção supervisionada.","Separar observação, hipótese e campo desconhecido.","Confirmar sem evidência.","Alterar a cena para corrigir.","A ficha corrigida conserva a informação observável."],
 ["Aplicação em habitat simulado","Observe a maquete com água e abrigo, percorra a trilha externa e compare a segunda vista.","Preservar a margem e o abrigo, registrar a parte encoberta.","Cruzar a margem como atalho.","Retirar o abrigo.","A rota permitida e o limite são documentados."],
 ["Registro no fichário","Identifique a ficha de estudo, confira o índice e arquive com limite explícito.","Registrar a referência didática e a incerteza.","Afirmar descoberta real.","Remover o campo desconhecido.","O fichário documenta uma réplica, não aquisição."],
 ["Apresentar ficha","Prepare a síntese no suporte e apresente os resultados a Whitethorn durante a aula.","Expor evidência e limites à professora.","Ocultar o que não foi observado.","Afirmar poderes da espécie.","A apresentação conserva explicitamente a incerteza."],
 ["Revisão final","Percorra a maquete integrada, compare duas vistas e conclua o registro.","Aplicar leitura, mapa e ética já estudados à evidência disponível.","Entrar no abrigo sem autorização.","Pedir um pet como conclusão.","A revisão prepara a prova, sem conceder poder ou acesso."]

];
CREATURE_CONTINUATION_LESSONS.push(...secondSemester.map(([title,brief,correct,w1,w2,finish],i)=>({
 id:"y1_criaturas_intro_"+(15+i),subjectId:"criaturas_intro",discipline:"Introdução às Criaturas",teacher:"Morgana Whitethorn",title,year:1,prerequisites:["y1_criaturas_intro_"+(14+i)],stages:[
 l("Preparação","Whitethorn recebe os estudantes no segundo semestre após avaliação S1. "+title+"."),
 l("Introdução","A maquete é inerte, sem criatura viva, contato ou aquisição. Observe as referências."),
 l("Demonstração",brief),
 c("Prática acompanhada","Qual ação respeita os limites desta estação?",[o("wrong",w1,"Reveja o limite."),o("verify",correct,"Correto."),o("interfere",w2,"O modelo não deve ser alterado.")],"verify"),
 s("Exercício individual","Ordene a observação responsável.",[o("record","Registrar as evidências e limites","Finalize com a ficha."),o("observe","Conferir o primeiro quadro","Comece pela referência."),o("compare","Percorrer a posição alternativa autorizada","Compare sem intervir.")],["observe","compare","record"]),
 l("Correção e feedback",finish),
 l("Registro no guia","Complete as marcas físicas e os dois registros da estação para concluir."),
 c("Aplicação prática","Qual conclusão é compatível com a ficha?",[o("verify",finish,"Conferência registrada."),o("wrong",w1,"Não extrapole a evidência."),o("interfere",w2,"Respeite os limites.")],"verify")
 ]})));
