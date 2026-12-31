const line=(phase,text)=>({type:"dialogue",phase,text});
const q=(phase,text,options,correct)=>({type:"choice",phase,text,correct,options:options.map(([id,label])=>({id,label,feedback:"Compare a resposta real do aparelho com a autorização de Celestine."}))});
const defs=[
 ["Precisão em alvos grandes","Em uma abertura ou aro mais amplo, a janela de mira permite controlar o conjunto. Tamanho maior não autoriza força maior.","Na Sala de Prática Supervisionada, controle Aqua Minor no recipiente, Sphaera no aro e Refectio Minor na bandeja; cada resposta permanece local.",
 [["O recipiente amplo permite o quê?",[["all","Encher todas as fontes."],["center","Centralizar e dosar somente no suporte."],["force","Aumentar a intensidade sem limite."]],"center"],["Ao conferir o aro esférico, qual estado valida a prática?",[["width","Somente a largura."],["damage","Romper o modelo."],["both","Largura e altura correspondentes ao aro."]],"both"],["O disco amplo autoriza restaurar outros objetos?",[["no","Não. Apenas os três encaixes autorizados."],["yes","Sim, qualquer objeto."],["door","Sim, portas e selos."]],"no"]]],
 ["Precisão em alvos pequenos","A janela de mira é mais estreita para uma ficha pequena. Observe a linha, o aro e o indicador; não compense imprecisão com força.","Use Motus na pequena ficha, Aeris Levitas no próprio aro e Flamma Minor no indicador fictício. São os mesmos feitiços com mira mais estreita.",
 [["Como evitar ultrapassar a marca de Motus?",[["jump","Saltar o trilho."],["center","Centralizar e conduzir gradualmente."],["force","Aplicar mais força."]],"center"],["O que demonstra elevação segura?",[["fly","Fazer a ficha voar pela sala."],["hold","Deixar o objeto suspenso indefinidamente."],["return","Atingir o aro e devolver a ficha à base."]],"return"],["Onde termina a aplicação de Flamma Minor?",[["mark","Na faixa fictícia marcada."],["all","Em qualquer superfície."],["heat","Em calor real no ambiente."]],"mark"]]],
 ["Reconhecer falhas de execução","Mira fora do eixo, força desproporcional e trajetória interrompida são falhas diferentes. A correção depende do erro identificado; não insista.","Examine a configuração inicial do eixo de Ventus; corrija antes de conjurar. Examine o trilho de Motus e conduza continuamente. Finalize Aqua Minor corrigindo a mira e dosagem.",
 [["O eixo inicial está fora do centro. Que conduta é adequada?",[["charge","Carregar mais."],["align","Realinhar a mira, antes dos pulsos."],["ignore","Ignorar o eixo."]],"align"],["Se a ficha saltar o trilho, o que corrigir?",[["force","A potência."],["color","O pigmento."],["trajectory","O percurso contínuo desde o início."]],"trajectory"],["Quando a abertura de Aqua está desalinhada?",[["correct","Corrigir o eixo antes de dosar."],["pour","Aumentar o fluxo."],["repeat","Repetir sem observar."]],"correct"]]],
 ["Corrigir postura e foco","O corpo deve estar voltado ao alvo real, a uma distância autorizada. O gesto só começa depois de confirmar o ponto, o foco e a direção.","Aproxime-se de Ventus, Motus e Custodia Minor. Vire o protagonista para cada aparelho; então confirme a mira no desafio.",
 [["Qual condição antecede Ventus?",[["back","Ficar de costas."],["face","Orientar o corpo ao eixo e firmar a mira."],["run","Correr durante a conjuração."]],"face"],["Se o corpo estiver voltado para outra placa?",[["ignore","A mira resolve tudo."],["force","Aumente a força."],["turn","Reposicione-se para o trilho autorizado."]],"turn"],["A postura confere o quê na placa de Custodia?",[["target","Orientação e alvo, sem ampliar a proteção."],["personal","Escudo pessoal."],["room","Cobertura de todo o recinto."]],"target"]]],
 ["Prática acompanhada integrada","Uma sequência de exercícios não mistura poderes nem cria novo feitiço. Cada suporte recebe apenas o efeito já aprendido, com confirmação entre aplicações.","Controle Ventus e Motus. Depois dose Aqua Minor e eleve Aeris Levitas. Conclua o circuito com Sphaera, Custodia Minor e Refectio Minor.",
 [["O que distingue o par inicial?",[["combined","Um único poder combinado."],["separate","Corrente de ar no cata-vento e deslocamento no trilho."],["all","Ambos alteram todos os aparelhos."]],"separate"],["Quais resultados devem ser conferidos no segundo par?",[["same","Mesma matéria transformada."],["damage","Objetos fora dos suportes."],["dose","Dosagem do recipiente e retorno da ficha à base."]],"dose"],["O circuito concede alguma capacidade nova?",[["none","Não. Demonstra as técnicas já aprendidas, separadamente."],["attack","Um ataque combinado."],["unlock","A abertura de áreas restritas."]],"none"]]],
 ["Aplicar magia em tarefa cotidiana","A magia de estudo pode cumprir tarefas pequenas: dosar água, ajustar um mecanismo leve e conservar um objeto autorizado. O contexto não amplia o efeito.","Pratique a dosagem e o ajuste no laboratório supervisionado. Depois, visite o Salão de Convivência e repare a rosácea autorizada ou confira a conservação legítima já registrada. Não force portas nem manipule pessoas.",
 [["Qual uso cotidiano corresponde a Aqua Minor?",[["flood","Inundar uma ala."],["dose","Dosar uma pequena quantidade no recipiente."],["create","Criar um lago."]],"dose"],["Como usar Motus em um mecanismo de estudo?",[["throw","Arremessar a peça."],["lift","Elevar pessoas."],["track","Ajustar a peça no próprio trilho."]],"track"],["Qual limite se aplica à rosácea de conservação?",[["authorized","Somente seus fragmentos autorizados, sem recompensar de novo uma restauração já registrada."],["seals","Restaurar qualquer selo."],["people","Restaurar criaturas ou pessoas."]],"authorized"]]]
];
export const MAGIC_WORKSHOP_LESSONS=defs.map(([title,intro,demo,questions],i)=>({id:"y1_magia_"+(16+i),subjectId:"magia",discipline:"Magia",teacher:"Celestine Arvand",title,year:1,prerequisites:["y1_magia_"+(15+i)],stages:[
 line("Preparação","Celestine preparou a revisão dos feitiços já dominados; confirme as aplicações supervisionadas que ainda estiverem pendentes."),
 line("Introdução",intro),line("Demonstração",demo),q("Prática acompanhada",...questions[0]),q("Exercício individual",...questions[1]),
 line("Correção e feedback","Observe o resultado real nos modelos. Se a mira ou o controle falhar, interrompa e repita; nenhuma permissão adicional é concedida."),
 line("Registro no guia","Registre as aplicações verificadas e a função do alvo. Retorne à professora para concluir a etapa."),
 q("Aplicação prática",...questions[2])
]}));

const final=[
 ["Escolher solução segura","Escolha a técnica em função do objeto autorizado. Nunca compense risco com mais potência.","Observe a placa antes de Custodia; eleve somente a ficha; limite Flamma ao indicador fictício.",[
 ["Qual alvo recebe Custodia?",[["person","Pessoa"],["plate","Placa didática"],["door","Porta"]],"plate"],
 ["Que estado conclui Aeris?",[["suspend","Ficha suspensa"],["return","Ficha devolvida à base"],["move","Aro deslocado"]],"return"],
 ["Qual resposta de Flamma é aceitável?",[["arcane","Somente indicador arcano da placa"],["heat","Temperatura real"],["fire","Chama na sala"]],"arcane"]]],
 ["Desafio de sequência","O circuito exige cada confirmação antes de mudar o aparelho. Use os feitiços em ordem, sem misturá-los.","Ventus e Motus; Sphaera e Refectio; Aqua e Aeris. Se um controle falhar, a sequência não avança.",[
 ["Qual sequência inicial ocorreu?",[["reverse","Trilho e depois vento"],["order","Vento e depois trilho"],["fuse","Um único efeito"]],"order"],
 ["Qual diferença física distingue o segundo par?",[["new","Nova conjuração"],["same","Mesma ação"],["shape","Ajuste de dimensões e encaixe de fragmentos"]],"shape"],
 ["Quando termina a última sequência?",[["correct","Dosagem e retorno da ficha comprovados"],["water","Ao inundar o suporte"],["fly","Ao suspender a ficha indefinidamente"]],"correct"]]],
 ["Revisão orientada","A inspeção inicial permite verificar o apoio, a trajetória e as bordas. Corrija antes de aplicar.","Observe o trilho de Motus, depois o modelo de Refectio. Finalize dosagem de Aqua.",[
 ["Que parte do trilho indica o limite?",[["color","O pigmento"],["stop","A marca de parada"],["wall","A parede próxima"]],"stop"],
 ["Qual critério é necessário em Refectio?",[["edge","Correspondência das bordas"],["force","Força maior"],["all","Reparar outros itens"]],"edge"],
 ["Que prova confirma a dosagem?",[["pour","O tempo apenas"],["all","Todas as fontes"],["gauge","O indicador atingiu a marca"]],"gauge"]]],
 ["Prática individual supervisionada","A professora autorizou o exercício individual. É necessário executar integralmente, com janela de mira mais restrita.","Realize dois pulsos Ventus, duas dimensões Sphaera e a película Custodia.",[
 ["Como confirmar os pulsos?",[["one","Um só pulso"],["two","Dois pulsos dentro da faixa"],["force","Um pulso forte"]],"two"],
 ["O que deve coincidir no modelo?",[["both","Largura e altura"],["width","Largura somente"],["color","Cor"]],"both"],
 ["Quando encerrar a película?",[["forever","Nunca"],["person","Após proteger o personagem"],["time","Após a perturbação do suporte passar"]],"time"]]],
 ["Feedback e nova tentativa","Uma primeira execução válida não encerra a aula. A segunda exige mira menor; transfira o aprendizado a Ventus.","Faça Motus na faixa ampla, repita em mira estreita e aplique a centralização no cata-vento.",[
 ["Qual evidência conservar da tentativa inicial?",[["path","Trajetória contínua e parada correta"],["power","Potência máxima"],["skip","Salto do trilho"]],"path"],
 ["O que mudou na segunda tentativa?",[["object","Outro objeto foi autorizado"],["narrow","A precisão exigida da mira aumentou"],["spell","Novo feitiço"]],"narrow"],
 ["Como transferir o feedback a Ventus?",[["force","Aumentar a força"],["ignore","Ignorar o alinhamento"],["focus","Centralizar o eixo antes dos pulsos"]],"focus"]]],
 ["Registro no guia de magia","O guia deve reunir observações reais de objetos autorizados e suas respostas, sem criar novas recompensas.","Vá ao mostrador de ventos, à placa móvel e à rosácea. Se uma observação já existir, examine fisicamente o suporte; sem duplicar prêmio.",[
 ["O que o mostrador revela?",[["mark","Marca de montagem"],["key","Chave secreta"],["attack","Ataque novo"]],"mark"],
 ["Qual registro a placa móvel fornece?",[["move","Marca de encaixe"],["door","Senha"],["unlock","Ala nova"]],"move"],
 ["Como registrar a rosácea anteriormente conservada?",[["repeat","Receber novamente recompensa"],["observe","Confirmar a observação legítima no lugar"],["force","Forçar reconstruções externas"]],"observe"]]],
 ["Aplicação final demonstrada","A demonstração final reúne as práticas já ensinadas com resposta física de cada aparelho. Nenhuma nova habilidade é concedida.","Controle Flamma e Custodia, depois Aeris e Sphaera. Finalize Aqua, Refectio, Ventus e Motus no circuito.",[
 ["Qual limite rege o primeiro par?",[["bound","Indicador fictício e placa, exclusivamente"],["all","Sala inteira"],["people","Pessoas"]],"bound"],
 ["O segundo par demonstra o quê?",[["same","Uma única transformação"],["result","Elevação com retorno e duas dimensões corretas"],["flight","Voo do jogador"]],"result"],
 ["Como encerrar a demonstração anual?",[["unlock","Liberando todas as alas"],["new","Criando um feitiço"],["verified","Com as oito respostas físicas verificadas e registro docente"]],"verified"]]]
];
MAGIC_WORKSHOP_LESSONS.push(...final.map(([title,intro,demo,questions],i)=>({id:"y1_magia_"+(22+i),subjectId:"magia",discipline:"Magia",teacher:"Celestine Arvand",title,year:1,prerequisites:["y1_magia_"+(21+i)],stages:[
 line("Preparação","Celestine preparou os aparelhos e autorizou esta revisão no contexto da aula."),
 line("Introdução",intro),line("Demonstração",demo),q("Prática acompanhada",...questions[0]),q("Exercício individual",...questions[1]),
 line("Correção e feedback","Compare o controle e a resposta real. Repita a etapa que ainda não foi verificada."),
 line("Registro no guia","Registre somente resultados comprovados; preserve a autorização original."),
 q("Aplicação prática",...questions[2])
]})));
