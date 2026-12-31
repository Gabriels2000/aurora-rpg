// Original first-year Defense lesson. Completion is gated by a verified
// room-space practicum, not the caderno's text or answer buttons alone.
export const DEFENSE_LESSON_ID="y1_defesa_mistica_01";
const line=(phase,text)=>({phase,type:"dialogue",text});
const opt=(id,label,feedback)=>({id,label,feedback});
const choice=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct});
export const DEFENSE_LESSONS_Y1=[{
 id:DEFENSE_LESSON_ID,subjectId:"defesa_mistica",discipline:"Defesa Contra as Artes Místicas",
 teacher:"Theron Voss",title:"Fundamentos de proteção e leitura de manifestações",year:1,prerequisites:[],
 stages:[
  line("Preparação","Theron Voss recebe os estudantes na Sala de Defesa do terceiro nível. Antes de praticar, confirme a autorização de circulação obtida na Sala de Magia I. Ainda não usaremos duelos, magia ofensiva nem feitiços permanentes."),
  line("Introdução","Em Defesa, observamos primeiro: uma manifestação instável se anuncia com um pulso âmbar; uma emissão neutra possui uma luz estável e não deve ser alterada. O escudo didático demonstra contenção; dissipar só é autorizado no objeto indicado e quando a manifestação está isolada."),
  line("Demonstração","Voss: observe a demonstração física do aparelho na Sala de Defesa, identifique os marcadores e reproduza os gestos originais na bancada; a guarda de treino e a dissipação de treino não são feitiços desbloqueados. Você precisará concluir a prática no recinto para avançar."),
  choice("Prática acompanhada","Na bancada, após executar a guarda de treino com o marcador autorizado, o que confirma o controle?",[
   opt("press","A intensidade da projeção aumenta sem limite.","Controle não exige maior intensidade."),
   opt("safe","O pulso fica visualmente contido e o alvo neutro permanece intacto.","Correto: a contenção foi local e controlada."),
   opt("replace","O marcador neutro recebe a mesma intervenção.","Um alvo neutro deve permanecer intacto.")
  ],"safe"),
  choice("Exercício individual","Ao examinar a segunda placa autorizada, qual evidência indica que a dissipação de treino foi suficiente?",[
   opt("stabilize","A manifestação no alvo diminui e o sinal de repouso volta a ficar estável.","Correto: não é necessário reiterar o gesto."),
   opt("amplify","O pulso aumenta e se espalha pelo suporte.","Uma ampliação não demonstra dissipação."),
   opt("move","A fonte neutra passa a emitir a mesma pulsação.","O segundo alvo deve permanecer inalterado.")
  ],"stabilize"),
  line("Correção e feedback","Voss: observar o alvo, executar apenas o gesto autorizado e interromper ao atingir a estabilidade é mais importante que força. A defesa acadêmica protege a autonomia do estudante e a segurança do ambiente."),
  line("Registro no guia","Anote os resultados: sinais estáveis e instáveis, guarda didática, dissipação didática, distância do alvo e conferência. A aplicação final exige retornar ao aparelho físico e conferir o resultado; nenhum feitiço ofensivo será concedido."),
  choice("Aplicação prática","Uma manifestação não identificada aparece perto de um objeto neutro. Qual decisão cabe a um aluno do primeiro ano?",[
   opt("match","Repetir a guarda didática sem examinar o alvo.","Falta identificar a situação e confirmar a autorização."),
   opt("counter","Aplicar dissipação antes de verificar o isolamento.","Não use um contra-gesto em um alvo desconhecido."),
   opt("observe","Interromper, observar de uma posição autorizada e solicitar orientação do professor.","Correto: os contragestos ficam limitados aos exercícios autorizados.")
  ],"observe")
 ]
}];
const continuation=(id,title,prerequisite,stages)=>({id,subjectId:"defesa_mistica",discipline:"Defesa Contra as Artes Místicas",teacher:"Theron Voss",title,year:1,prerequisites:Array.isArray(prerequisite)?prerequisite:[prerequisite],stages});
DEFENSE_LESSONS_Y1.push(
 continuation("y1_defesa_mistica_02","Identificação de efeitos místicos",DEFENSE_LESSON_ID,[
  line("Preparação","Voss: você já reconheceu sinais de proteção. Hoje vamos distinguir três aspectos do mesmo fenômeno nos aparelhos da Sala de Defesa, sem conjurar."),
  line("Introdução","A fonte é a origem do fenômeno; a manifestação é o sinal que percebemos; o efeito é a alteração produzida. Um brilho ou uma cor não determina sozinho a causa."),
  line("Demonstração","Observe o aparelho A: sua peça cristalina é a origem. No objeto B, o pulso é o sinal. No objeto C, o aro estável depois da guarda mostra a alteração produzida. A classificação deve ser feita fisicamente nos três aparelhos."),
  choice("Prática acompanhada","Após a observação A, o que caracteriza a fonte?",[opt("source","A origem do fenômeno.","Correto: identifique a origem antes de concluir."),opt("glow","O brilho observado.","O brilho é a manifestação."),opt("result","A alteração no outro objeto.","A alteração é o efeito.")],"source"),
  choice("Exercício individual","O objeto B emite um pulso perceptível. Como classificar o sinal?",[opt("manifestation","Manifestação.","Correto: é o sinal perceptível."),opt("source","Fonte.","A fonte é de onde parte o fenômeno."),opt("effect","Efeito.","O efeito é o resultado produzido.")],"manifestation"),
  line("Correção e feedback","Voss: você identificou duas categorias sem interferir nos aparelhos. Falta observar o resultado no objeto C e distinguir a alteração do sinal."),
  line("Registro no guia","Registre fonte, manifestação e efeito separadamente. Para a confirmação final, observe o terceiro aparelho."),
  choice("Aplicação prática","O aro passou do pulso à estabilidade depois da guarda didática. Que aspecto foi observado?",[opt("effect","O efeito da intervenção.","Correto: o resultado não é a fonte."),opt("source","A origem da manifestação.","A origem não é demonstrada por essa mudança."),opt("signal","Apenas o sinal inicial.","A alteração final é o efeito.")],"effect")
 ]),
 continuation("y1_defesa_mistica_03","Postura e distância segura","y1_defesa_mistica_02",[
  line("Preparação","Voss: a identificação vem antes da intervenção. Nesta aula, praticaremos somente a postura e a observação das projeções a partir de marcas autorizadas."),
  line("Introdução","Fique dentro da marca, mantenha o espaço livre e observe sem se aproximar da peça. A distância segura do exercício é indicada no chão. Não é necessário correr nem conjurar."),
  line("Demonstração","Caminhe até a marca A, observe o primeiro aparelho e confirme a distância. Depois repita nas marcas B e C com os outros aparelhos, mantendo a passagem livre."),
  choice("Prática acompanhada","Onde se posicionar para a primeira observação?",[opt("mark","Dentro da marca autorizada.","Correto: observe da posição indicada."),opt("touch","Encostar no aparelho.","A marca preserva distância do suporte."),opt("shortcut","Atravessar a bancada.","Mantenha a circulação livre.")],"mark"),
  choice("Exercício individual","Qual conduta preserva a observação na segunda marca?",[opt("distance","Manter a distância e a linha de visão livre.","Correto: evite se aproximar do alvo."),opt("approach","Aproximar-se até tocar.","Não é necessário tocar."),opt("cast","Conjurar para compensar a distância.","Esta prática não exige feitiço.")],"distance"),
  line("Correção e feedback","Voss: uma boa observação exige paciência e posicionamento, não força. Repita a postura na última marca sem alterar o aparelho."),
  line("Registro no guia","Anote o posicionamento, a distância e a linha de visão. A confirmação final depende da terceira marca física."),
  choice("Aplicação prática","Se a marca de observação deixar de estar livre, como agir?",[opt("report","Interromper e solicitar orientação.","Correto: não improvise uma posição."),opt("step","Entrar na área do alvo.","Mantenha a distância indicada."),opt("cast","Conjurar para liberar a marca.","A prática de observação não requer magia.")],"report")
 ])
);
DEFENSE_LESSONS_Y1.push(continuation("y1_defesa_mistica_04","Gesto de proteção inicial","y1_defesa_mistica_03",[
 line("Preparação","Theron Voss: a postura e a distância já foram verificadas. Agora você poderá ensaiar um gesto original de proteção nas placas autorizadas."),
 line("Introdução","O movimento é um exercício de coordenação fictício, não um feitiço de circulação. Execute o traçado contínuo com início, direção e término definidos."),
 line("Demonstração","Na placa A, siga o traçado guiado. Depois repita o mesmo gesto na placa C sem guia. Por fim, recue até a marca C e confirme a postura de repouso."),
 choice("Prática acompanhada","Na primeira placa, o que demonstra execução controlada?",[opt("trace","Respeitar o início, a trajetória e o término.","Correto: a placa conferiu seu traçado."),opt("force","Aumentar a força indefinidamente.","Força não substitui controle."),opt("ignore","Ignorar os pontos de referência.","A referência faz parte da demonstração.")],"trace"),
 choice("Exercício individual","O que o segundo ensaio verifica?",[opt("repeat","A reprodução independente do mesmo gesto.","Correto: o gesto não muda."),opt("spell","A aprendizagem de um feitiço livre.","Nenhum feitiço foi concedido."),opt("speed","Somente a velocidade máxima.","A trajetória precisa ser controlada.")],"repeat"),
 line("Correção e feedback","Voss: observe a resposta do aparelho e termine o gesto. Retorne à posição de repouso, mantendo distância do suporte."),
 line("Registro no guia","Registre o ensaio guiado, a reprodução independente e o retorno à marca. A última etapa exige a recuperação física."),
 choice("Aplicação prática","Após o exercício, como confirmar a recuperação?",[opt("return","Voltar à marca autorizada e não repetir a conjuração.","Correto: a postura final também foi verificada."),opt("continue","Manter o gesto indefinidamente.","O exercício deve ser encerrado."),opt("touch","Tocar a projeção para testá-la.","Mantenha a distância autorizada.")],"return")
]));
DEFENSE_LESSONS_Y1.push(
 continuation("y1_defesa_mistica_05","Lumen aplicado à defesa",["y1_defesa_mistica_04","y1_magia_04"],[
 line("Preparação","Voss: use somente o Lumen já aprendido na chegada. Hoje a luz serve para observar inscrições em placas didáticas, não para atacar ou dissipar."),
 line("Introdução","Uma inscrição precisa de iluminação para ser examinada. Lumen ilumina; não muda a natureza da manifestação nem concede proteção."),
 line("Demonstração","Aproxime-se da inscrição A e use Lumen pelo seletor de feitiços. Depois faça o mesmo na inscrição C. A placa B é sua referência sem intervenção."),
 choice("Prática acompanhada","Que função a primeira aplicação demonstrou?",[opt("light","Iluminar a inscrição autorizada.","Correto: a luz permite observar."),opt("damage","Danificar uma manifestação.","Lumen não é ataque."),opt("shield","Formar uma barreira pessoal.","Não foi concedida proteção pessoal.")],"light"),
 choice("Exercício individual","O que deve ocorrer na segunda placa?",[opt("repeat","Iluminação do mesmo tipo, sem alterar o alvo.","Correto: preserve a função de Lumen."),opt("clear","Dissipação do suporte.","Esse efeito não pertence a Lumen."),opt("launch","Aplicação em todos os objetos.","Somente a placa autorizada.")],"repeat"),
 line("Correção e feedback","Voss: compare as duas inscrições iluminadas com a terceira, que permanece intacta."),
 line("Registro no guia","Registre as duas aplicações reais e observe a placa B sem conjuração."),
 choice("Aplicação prática","O que permite concluir esta observação?",[opt("compare","Comparar a placa de referência intacta.","Correto: não se alterou a referência."),opt("light","Iluminar também a referência.","A referência deve ficar intacta."),opt("remove","Remover os sinais da placa.","Lumen não remove inscrições.")],"compare")
 ]),
 continuation("y1_defesa_mistica_06","Clarus e reconhecimento de sinais",["y1_defesa_mistica_05","y1_magia_10"],[
 line("Preparação","Voss: somente utilize Clarus depois de dominar a décima aula de Magia. Se ainda não concluiu o estudo, retorne à disciplina de Magia."),
 line("Introdução","Clarus permite reconhecer contornos de inscrições autorizadas. Nitidez não é prova automática de significado nem abertura de um selo."),
 line("Demonstração","Aplique Clarus pelo seletor na inscrição B e depois na A. Compare com a inscrição C, que permanecerá sem nova aplicação."),
 choice("Prática acompanhada","O que indicou o primeiro uso de Clarus?",[opt("contour","O contorno da inscrição tornou-se nítido.","Correto: é reconhecimento."),opt("seal","O selo de acesso foi aberto.","Não há selo neste exercício."),opt("attack","Uma manifestação sofreu dano.","Clarus não é ataque.")],"contour"),
 choice("Exercício individual","O que observar na segunda inscrição?",[opt("recognize","Os limites do sinal e suas diferenças de forma.","Correto: compare o que realmente vê."),opt("invent","Um significado completo sem evidência.","A nitidez não basta para interpretar."),opt("all","Todos os sinais da academia.","A prática é local.")],"recognize"),
 line("Correção e feedback","Voss: a comparação de contornos não concede nova magia, e o terceiro suporte deve permanecer intacto."),
 line("Registro no guia","Registre as duas aplicações e examine a inscrição C sem usar Clarus."),
 choice("Aplicação prática","Qual conclusão respeita a função de Clarus?",[opt("observe","Reconhecer diferenças sem extrapolar o significado.","Correto: a interpretação exige outras evidências."),opt("grant","Desbloquear a dissipação.","Dissipação não foi ensinada."),opt("unlock","Abrir uma passagem selada.","Não existe autorização para isso.")],"observe")
 ])
);

DEFENSE_LESSONS_Y1.push(
 continuation("y1_defesa_mistica_07","Alvos, alcance e direção","y1_defesa_mistica_06",[
 line("Preparação","Voss: somente os objetos didáticos das marcas A e B podem receber Lumen e Clarus já dominados. Esta aula não ensina ataque nem concede um feitiço."),
 line("Introdução","Escolha a marca de observação e volte o protagonista para a placa indicada. A trajetória autorizada precisa estar livre; uma referência neutra não recebe efeito."),
 line("Demonstração","Alinhe-se à placa A e ilumine-a com Lumen. Repita a direção e o alcance na placa B usando Clarus. Examine a referência C sem conjurar."),
 choice("Prática acompanhada","Que condição foi verificada na primeira marca?",[opt("alignment","Alvo, distância e direção do personagem.","Correto: o suporte é a única aplicação autorizada."),opt("force","Qualquer direção é aceitável.","A direção faz parte da verificação."),opt("all","Todas as placas podem receber magia.","Só o alvo indicado." )],"alignment"),
 choice("Exercício individual","O que fazer se ainda não estiver voltado para a placa B?",[opt("turn","Alinhar o personagem antes de conjurar.","Correto: ajuste a posição sem sair da área de treino."),opt("repeat","Conjurar repetidamente em qualquer direção.","Nenhuma repetição substitui alinhamento."),opt("step","Ultrapassar o limite do suporte.","Mantenha a marca autorizada.")],"turn"),
 line("Correção e feedback","Voss: as duas aplicações tiveram alcance e direção conferidos. Não se altera uma referência que deve permanecer neutra."),
 line("Registro no guia","Registre as duas aplicações legítimas e retorne à marca C para observar, sem conjurar."),
 choice("Aplicação prática","Qual conduta preserva a referência C?",[opt("observe","Examinar sem lançar magia.","Correto: a referência permanece intacta."),opt("cast","Repetir Lumen e Clarus na referência.","A referência não é o alvo autorizado."),opt("approach","Entrar no espaço do suporte.","Mantenha a distância.")],"observe")
 ]),
 continuation("y1_defesa_mistica_08","Formação de barreira didática","y1_defesa_mistica_07",[
 line("Preparação","Voss: vamos construir somente um modelo de barreira no painel pedagógico, sem aprender um escudo pessoal ou alterar os efeitos do castelo."),
 line("Introdução","Um contorno contínuo e fechado indica a formação do modelo. O painel verifica a forma, a ordem e o retorno ao ponto inicial."),
 line("Demonstração","Na placa A, siga o contorno guiado até fechá-lo. Na placa C, reproduza o mesmo traçado sem guia. Recuaremos para observar ambos os aros estabilizados."),
 choice("Prática acompanhada","O que demonstrou a primeira formação?",[opt("closed","O contorno didático foi fechado e conferido.","Correto: a placa reage ao traçado completo."),opt("open","O contorno permanece aberto.","Não é a forma pedida."),opt("personal","O aluno ganhou escudo permanente.","O painel não concede poder pessoal.")],"closed"),
 choice("Exercício individual","Como repetir na segunda placa?",[opt("repeat","Reproduzir o contorno original sem guia.","Correto: preserve o caminho e o término."),opt("random","Desenhar uma figura aleatória.","A forma precisa corresponder ao modelo."),opt("attack","Usar uma magia contra o painel.","Não há combate nesta prática.")],"repeat"),
 line("Correção e feedback","Voss: os modelos permaneceram estáveis nos próprios suportes. A formação é apenas demonstração pedagógica."),
 line("Registro no guia","Registre o traçado guiado e individual. Confira os dois modelos a partir da marca C."),
 choice("Aplicação prática","Qual é o limite da barreira demonstrada?",[opt("local","O próprio aparelho de treino.","Correto: nenhum escudo pessoal ou feitiço foi concedido."),opt("door","Abrir uma porta do castelo.","A prática não altera permissões."),opt("combat","Usar em duelos livres.","Duelo não foi autorizado.")],"local")
 ])
);
const practiceChoices=(question,correct,wrong1,wrong2)=>choice("Prática acompanhada",question,[opt("wrong-one",wrong1,"Reveja o objeto e a autorização."),opt("verified",correct,"A prática física confirmou a escolha."),opt("wrong-two",wrong2,"Aplique somente a técnica já ensinada.")],"verified");
const individual=(question,correct,wrong1,wrong2)=>choice("Exercício individual",question,[opt("wrong-one",wrong1,"Observe novamente o modelo."),opt("wrong-two",wrong2,"O resultado não corresponde ao exercício."),opt("verified",correct,"A segunda ação física foi verificada.")],"verified");
const finalCheck=(question,correct,wrong1,wrong2)=>choice("Aplicação prática",question,[opt("verified",correct,"Conferência física registrada."),opt("wrong-one",wrong1,"O resultado precisa ser conferido."),opt("wrong-two",wrong2,"Não há autorização adicional.")],"verified");
export const DEFENSE_LATER_LESSONS=[
 continuation("y1_defesa_mistica_11","Desvio de efeitos em objetos","y1_defesa_mistica_10",[
 line("Preparação","Voss preparou dois aparelhos isolados. Hoje um pulso didático chega ao contorno de guarda e muda sua trajetória para o lado."),
 line("Introdução","Desviar não é dissipar: você ainda deve conseguir observar a emissão após o desvio. Use a guarda inicial estudada, apenas no modelo autorizado."),
 line("Demonstração","A placa A permite o traçado guiado. A placa C exige o mesmo gesto sem guia. Os cristais continuarão visíveis, afastados do eixo central."),
 practiceChoices("Qual resultado distingue o desvio da dissipação?","A emissão permanece, com trajetória alterada.","A emissão desaparece.","O objeto perde a matéria."),
 individual("Qual limite deve ser mantido na segunda placa?","Repetir a guarda local no suporte autorizado.","Conjurar contra o colega.","Ampliar o efeito por todo o recinto."),
 line("Correção e feedback","Compare o caminho dos dois cristais; nenhum outro objeto mudou."),
 line("Registro no guia","Recue à marca C. Aguardar a trajetória terminar é parte da conferência."),
 finalCheck("O efeito ainda está presente. O que conclui?","O desvio mudou a posição final, sem eliminar o pulso.","Houve dissipação.","O aluno recebeu uma nova magia.")
 ]),
 continuation("y1_defesa_mistica_12","Proteção de um objeto autorizado","y1_defesa_mistica_11",[
 line("Preparação","Voss preparou a emissão de referência A e o objeto C. Apenas C receberá proteção."),
 line("Introdução","A proteção do objeto preserva a manifestação didática. Selecione a ficha pela função, não pela força."),
 line("Demonstração","Examine a referência A e selecione a ficha compatível. Vá até C e trace o contorno fechado já estudado. Compare depois da estabilização."),
 practiceChoices("Qual característica deve manter o objeto?","A emissão intacta, agora protegida pelo contorno.","Eliminar toda a emissão.","Amplificar a emissão."),
 individual("Que demonstração confirma a proteção?","O contorno fecha sem apagar o cristal.","A emissão muda para outro suporte.","Todos os objetos são protegidos."),
 line("Correção e feedback","A seleção correta não é conjuração: o contorno verificado completou a segunda parte."),
 line("Registro no guia","Retorne à posição segura C e confirme o estado físico."),
 finalCheck("A proteção é válida em qual alcance?","Apenas neste objeto autorizado.","Em todos os colegas.","Em qualquer porta fechada.")
 ]),
 continuation("y1_defesa_mistica_13","Recuperação após falha","y1_defesa_mistica_12",[
 line("Preparação","Voss preparou uma demonstração incompleta, não uma falha atribuída ao aluno. Observe o pulso que precisa ser interrompido."),
 line("Introdução","Uma tentativa errada pode ser interrompida sem insistência nem punição de vida. Reavalie a pista antes de repetir."),
 line("Demonstração","Na placa A, interrompa a emissão de teste; o cristal se recolhe. Releia a pista do contorno fechado e ensaie novamente. Confira o estado na marca A."),
 practiceChoices("Qual é a primeira ação em uma tentativa que não estabiliza?","Interromper e observar a referência.","Insistir até descarregar tudo.","Aumentar a potência."),
 individual("Como a recuperação é comprovada?","Refazer a guarda conforme a referência, após interromper.","Repetir sem examinar.","Abandonar a posição autorizada."),
 line("Correção e feedback","O erro de um gesto não altera o modelo. A nova execução correta restabelece o objeto."),
 line("Registro no guia","Confira o contorno após a tentativa concluída e recue."),
 finalCheck("Após falhar, o que foi recuperado?","O controle no modelo, sem perda de vida.","Um novo escudo pessoal.","Acesso a técnicas de outros anos.")
 ]),
 continuation("y1_defesa_mistica_14","Desafio do primeiro semestre","y1_defesa_mistica_13",[
 line("Preparação","Voss: este circuito é treino de fechamento do semestre, não uma avaliação formal nem um duelo."),
 line("Introdução","Reúna somente técnicas já verificadas: contorno de proteção, guarda de desvio e observação a partir da marca."),
 line("Demonstração","Proteja o aparelho A sem guia; depois desvie o pulso C sem guia. Confira ambos no final. Os objetos permanecem distintos."),
 practiceChoices("Qual resultado deve permanecer na estação A?","O cristal intacto dentro do contorno verificado.","A emissão extinta.","A proteção do aluno."),
 individual("Qual resultado deve permanecer em C?","O pulso desviado lateralmente, ainda visível.","Um novo ataque.","A eliminação de todas as emissões."),
 line("Correção e feedback","Distinguir proteção e desvio no mesmo circuito demonstra aplicação dos fundamentos."),
 line("Registro no guia","Retorne à marca C, confira as duas respostas e finalize a prática."),
 finalCheck("O circuito concluiu qual etapa?","Treino das competências do primeiro semestre.","Uma licença para técnicas futuras.","A avaliação semestral de nota.")
 ])
];

// Semester two: the curriculum titles and prerequisite chain are canonical.
const s2Topics=[
 ["Identificação da origem de um efeito","Observe A e a manifestação B; compare da marca C.","A fonte alimenta o fenômeno; o brilho é a manifestação.","O brilho é a fonte.","O efeito e a fonte são iguais.","Compare o resultado sem conjurar."],
 ["Neutralização de pulsos místicos","Desvie A e interrompa somente C, mantendo B intacto.","A trajetória muda sem eliminar a emissão.","Todos os objetos devem desaparecer.","Aumente a intensidade do pulso.","Interrompa somente o pulso isolado."],
 ["Dissipação de efeitos persistentes","Identifique o eco A e reproduza Dissipatio Minor no aparelho isolado.","O eco residual pode ser encerrado sem alterar a fonte.","Amplifique a emissão.","Use a mesma proteção para todas as placas.","Conferir a ausência do eco e o suporte preservado."],
 ["Reversão de encantamentos didáticos","Escolha a restauração e acione a placa de reversão C; compare a referência.","A reversão devolve o modelo ao estado inicial.","Troque o modelo por outro.","Abra um artefato secreto.","Compare a posição original e a atual."],
 ["Estabilização de mecanismos","Identifique a peça desalinhada A; ajuste e confira de longe.","O ajuste cessa quando o repouso é estável.","Force o suporte até deslocá-lo.","Amplie a emissão.","Observe o repouso do mecanismo."],
 ["Custodia Minor, conforme seus pré-requisitos","Identifique a placa C, reproduza o gesto canônico de Custodia Minor e confira.","A película protege apenas a placa autorizada.","A proteção concede invulnerabilidade.","Proteja todos os colegas.","Aguardar a película e verificar seu alcance."],
 ["Defesa contra impulsos de ar","Reconheça Ventus, desvie a emissão C com a guarda já aprendida.","O pulso é desviado sem contra-ataque.","Aumentar o pulso.","Conjurar contra o colega.","Confira a trajetória lateral."],
 ["Proteção e movimentação de objetos","Proteja C, escolha Motus para a ficha A e confira a marca.","Somente a ficha autorizada percorre o trajeto curto.","Mover todos os objetos.","Ignorar o contorno de proteção.","Confirme o destino e a referência intacta."],
 ["Contramedidas a ilusões simples","Identifique os sinais de base, selecione leitura Clarus e desfaça a projeção A no modelo.","A referência real fica preservada.","Destruir a fonte.","Aumentar a projeção.","Observe o suporte após o desaparecimento da representação."],
 ["Defesa em equipe e cooperação","Com um colega presente, distribua observação e guarda local, sem atacar ninguém.","O colega observa e avisa; o aluno atua apenas no painel.","Conjurar contra o colega.","Dispensar o observador.","Confirme a guarda e a participação do colega."],
 ["Enigmas de proteção em circuitos","Leia A, proteja C e percorra a marca de verificação B.","O contorno responde apenas na estação autorizada.","Desbloquear áreas interditadas.","Ignorar os sinais.","Confira o indicador de conclusão do modelo."],
 ["Combinação de conhecimentos anteriores","Selecione proteção e estabilização, reproduza o contorno e confirme o ajuste.","Combinar competências conhecidas de maneira proporcional.","Inventar um feitiço novo.","Maximizar a força em todas as placas.","Confira a estabilidade do mecanismo."],
 ["Simulação supervisionada na Sala de Defesa","Interrompa um pulso A, restaure o modelo C e verifique.","A sessão é controlada, reversível e restrita à maquete.","Vencer o professor em combate.","Continuar após detectar erro.","Confirme o retorno seguro."],
 ["Desafio integrado de encerramento","Leia B, desvie A, recue para C; corrija qualquer gesto inválido.","Leitura, defesa e recuperação de erro preservam o recinto.","Obter poder ofensivo adicional.","Ignorar uma falha.","Confirme o resultado de encerramento."]
];
export const DEFENSE_S2_LESSONS=s2Topics.map(([title,brief,correct,w1,w2,verify],i)=>continuation("y1_defesa_mistica_"+(15+i),title,i===5?["y1_defesa_mistica_19","y1_magia_14"]:i===6?["y1_defesa_mistica_20","y1_magia_07"]:i===7?["y1_defesa_mistica_21","y1_magia_08"]:"y1_defesa_mistica_"+(14+i),[
 line("Preparação","Voss: segundo semestre, após a avaliação anterior. "+title+"."),
 line("Introdução","Observe a placa e a marca autorizadas; nenhuma técnica cria um novo poder nesta disciplina."),
 line("Demonstração",brief),
 practiceChoices("Quais são a função e o limite do procedimento?",correct,w1,w2),
 individual("Qual ação corresponde à segunda estação?",brief,"Intervir em todos os objetos.","Ignorar o aparelho indicado."),
 line("Correção e feedback","Compare o resultado material com a referência sem ampliar o efeito."),
 line("Registro no guia",verify),
 finalCheck("O que confirma a conclusão desta aula?",verify,"Sair sem conferir.","Receber um novo poder pessoal.")
]));
