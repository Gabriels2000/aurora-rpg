// Production outline, not a rewrite of story.json or the 8-year canon.
// The chapter/mission totals are delivery targets, not a claim of implementation.
// Only entries marked playable derive completion from implemented mechanics.
const m=(id,title,detail,requires=null,gate=[])=>Object.freeze({id,title,detail,playable:Array.isArray(requires),requires:Object.freeze(requires??[]),gate:Object.freeze(gate)});
const ch=(id,title,main,side)=>Object.freeze({id,title,main:Object.freeze(main),side:Object.freeze(side)});
export const YEAR1_NARRATIVE_DRAFT=Object.freeze({
  year:1,productionTarget:true,countsStatus:"META DE PRODUÇÃO — planejamento, não conteúdo entregue",arc:"O Mistério da Primeira Luz",
  chapterTargetsByYear:Object.freeze([12,15,18,21,24,27,30,33]),
  missionTargets:Object.freeze({mainPerChapter:3,optionalPerChapter:2,totalChapters:180,totalMain:540,totalOptional:360}),
  chapters:Object.freeze([
    ch("y1_ch01","A chegada à Academia",[
      m("y1_ch01_arrival","O portal de Aurora","Aurora está à sua espera. Encontre Mestra Elowen no pátio e consulte o mural da Academia.",["intro"]),
      m("y1_ch01_light","As três lanternas","Sua primeira magia iluminará as três lanternas. Aprenda Lumen e deixe a Bacia da Primeira Luz apresentar as casas.",["light"]),
      m("y1_ch01_registry","O selo de matrícula","Seu primeiro dia precisa de um final à altura: reúna os materiais, conclua a matrícula e encerre a chegada.",["registered"])
    ],[
      m("y1_ch01_architects","O baú dos arquivistas","Os arquitetos deixaram uma página esquecida. Procure o baú antigo na Ala Leste.",["architectPage"]),
      m("y1_ch01_hidden_note","O relevo da guardiã","Uma marca quase invisível esconde uma anotação. Ilumine a inscrição na Galeria de Retratos e Estátuas com Lumen.",["guardianPage"])
    ]),
    ch("y1_ch02","O registro iluminado",[
      m("y1_ch02_guardian_report","Uma anotação à luz","A guardiã parece conhecer a inscrição. Converse com seu retrato, conclua as primeiras práticas de Magia e História, revele a inscrição e volte para comparar o que descobriu.",["guardianReport"]),
      m("y1_ch02_elowen","Uma pergunta para Elowen","Há algo estranho na anotação da guardiã. Apresente sua interpretação a Elowen no pátio.",["elowenConsulted"],["guardianReport"]),
      m("y1_ch02_authorization","A autorização de pesquisa","Elowen precisa confiar na sua investigação. Volte à professora e demonstre o procedimento de pesquisa com segurança.",["researchAuthorized"],["elowenConsulted"])
    ],[
      m("y1_ch02_catalog","Notas de procedência","Duas páginas, duas origens. Peça ajuda ao retrato da guardiã para descobrir de onde vieram antes de tirar conclusões.",["catalogDone"],["guardianReport","architectPage","guardianPage"]),
      m("y1_ch02_ghost","Uma voz na galeria","Uma voz ecoa pela Ala Oeste. Peça autorização ao Guardião Brumafria, ouça dois fragmentos e compare o relato com o relevo da guardiã.",["ghostVoiceDone"],["registered","guardianPage"])
    ]),
    ch("y1_ch03","O medalhão desperta",[
      m("y1_ch03_first_glyph","O primeiro sinal iluminado","O medalhão do pátio reage à sua luz. Examine-o e use Lumen para revelar o sinal de Ael.",["aelFound"],["researchAuthorized"]),
      m("y1_ch03_clarus","A lição de Clarus","A luz comum já não basta. Complete as dez primeiras aulas de Magia e aprenda Clarus com a professora.",["clarusDone"],["aelFound"]),
      m("y1_ch03_glyph","A segunda leitura do medalhão","Você voltou com uma magia nova. Depois de registrar Ael, lance Clarus no medalhão para revelar Lun.",["lunFound"],["aelFound","clarusDone"])
    ],[
      m("y1_ch03_patrol","As regras da ronda","Nem todo corredor fica aberto à noite. Consulte o quadro da Orientação, confira a rota da ronda e o ponto de espera, depois apresente o pedido a Elowen.",["patrolDone"],["researchAuthorized","libraryAuthorized"]),
      m("y1_ch03_notebook","O desenho do sinal","Ael e Lun merecem uma página no seu caderno. Compare suas silhuetas no medalhão e reproduza os traços antes de registrar sua origem.",["signalNotebookDone"],["aelFound","lunFound","clarusDone","researchAuthorized"])
    ]),
    ch("y1_ch04","As vozes do castelo",[
      m("y1_ch04_guardians","Memória do Guardião Aurora","O Guardião Aurora guarda lembranças antigas. Procure-o caminhando pela Ala Leste e ouça sua orientação.",["ghostConsulted"],["lunFound"]),
      m("y1_ch04_runes","Fragmentos rúnicos nas galerias","A pista leva a dois lugares: use Clarus em Mor na Galeria de Retratos e Lumen em Vor na Galeria de Clubes.",["hallRunes"],["ghostConsulted"]),
      m("y1_ch04_night","O pulso antes do silêncio","O medalhão guarda um segredo que só a noite revela. Reúna os dez sinais e volte na observação autorizada de Elowen às 21h do jogo e lance Clarus no medalhão.",["nightObserved"],["hallRunes","tenRunes","herbDone","runicDone","researchReviewed"])
    ],[
      m("y1_ch04_portraits","Retratos contraditórios","Dois retratos contam histórias diferentes. Escute ambos e confronte as memórias com a página do baú dos arquitetos na Ala Leste.",["portraitAccountsDone"],["lunFound","architectPage","researchAuthorized"]),
      m("y1_ch04_classmate","Uma ajuda de confiança","Convide um colega do primeiro ano na Galeria de Clubes e gire as duas placas até alinhá-las com a referência. Se preferir, peça ajuda a Elowen.",["coopDone"],["lunFound","researchAuthorized"])
    ]),
    ch("y1_ch05","Ecos nas estufas",[
      m("y1_ch05_observation","A consulta botânica","A pista de Syl está entre as plantas. Complete a segunda aula de Herbologia e, depois da observação noturna, examine folhas e caules na Estufa de Ervas.",["botanyObserved"],["nightObserved","herbObservationDone","sylFound"]),
      m("y1_ch05_patterns","O padrão nas inscrições","Siga pelas pontes até a Estufa de Coleções. Compare as formas dos espécimes com a primeira observação.",["botanyCompared"],["botanyObserved"]),
      m("y1_ch05_evidence","A pista verificada","Volte à Estufa de Ervas. Compare o que viu com o registro de Syl e descubra o que as plantas realmente revelam.",["botanyVerified"],["botanyCompared","sylFound"])
    ],[
      m("y1_ch05_herbarium","Consulta ao herbário","Uma calha de plantas aguarda sua atenção na Estufa de Ervas. Observe, preencha e confira a ficha na bancada do herbário, sem colher os espécimes.",["herbariumDone"],["botanyVerified","herbObservationDone","nightObserved","sylFound"]),
      m("y1_ch05_route","O caminho das três estufas","Explore as três estufas a pé: depois de Herbologia 02 e da observação noturna, examine os pontos de estudo de Botânica, Ervas e Coleções.",["gardenRouteDone"],["nightObserved","herbObservationDone","sylFound"])
    ]),
    ch("y1_ch06","Os registros da fundação",[
      m("y1_ch06_archive","A consulta autorizada","O arquivo pode esclarecer o que os retratos esconderam. Complete História 02 e consulte o índice na Sala de Estudo Silencioso.",["historyConsulted"],["botanyVerified","historySourceDone","libraryAuthorized"]),
      m("y1_ch06_compare","Duas fontes, uma pista","Leve a página dos arquitetos e a anotação da guardiã ao Mezanino de leitura. Compare as duas fontes.",["historyCompared"],["historyConsulted","architectPage","guardianPage","mezzanineAuthorized"]),
      m("y1_ch06_verify","Uma anotação verificada","As páginas levam a Sol. Retorne à Biblioteca Central e relacione as fontes ao sinal, distinguindo o que sabe do que imagina.",["historyVerified"],["historyCompared"])
    ],[
      m("y1_ch06_sources","O índice do arquivo","Dois registros estão nas estantes da Biblioteca. Consulte o índice, encontre as cópias autorizadas e devolva a ficha conferida.",["archiveDone"],["historyVerified","architectPage","guardianPage","libraryAuthorized"]),
      m("y1_ch06_review","Revisão de História","Três fichas estão fora de ordem no mezanino. Leve-as aos encaixes de observação, fonte escrita e hipótese, confira e corrija.",["historyReviewDone"],["historyVerified","architectPage","guardianPage","mezzanineAuthorized"])
    ]),
    ch("y1_ch07","O traçado das runas",[
      m("y1_ch07_lesson","A aula de Caligrafia Rúnica","As runas são mais que desenhos. Encontre Elias Runehart e aprenda Postura e Traço.",["runicDone"]),
      m("y1_ch07_practice","O exercício acompanhado","Ael e Vor têm usos diferentes. Complete as aulas 02 e 03 de Caligrafia Rúnica e domine seus traços.",["runicMeaningDone","runicProtectionDone"],["runicDone","historyVerified"]),
      m("y1_ch07_apply","A inscrição legível","Leve sua caligrafia para fora da sala: ilumine Vor na Galeria de Clubes com Lumen e confirme a leitura com o guia.",["runicReviewDone"],["historyVerified","runicMeaningDone","runicProtectionDone"])
    ],[
      m("y1_ch07_correct","O traçado corrigido","Uma runa incompleta aguarda no Ateliê. Consulte o retorno da aula de Vor ou Elias, desenhe os três traços na lousa limpa e confira no gabarito.",["correctionDone"],["runicReviewDone","runicDone","runicMeaningDone","runicProtectionDone","mezzanineAuthorized"]),
      m("y1_ch07_notebook","O guia rúnico","Agora falta reunir o que aprendeu. Leve a referência à lousa corrigida, recolha a reprodução e reúna ambas no guia do Ateliê.",["runeGuideDone"],["correctionDone","runicReviewDone","runicProtectionDone","mezzanineAuthorized"])
    ]),
    ch("y1_ch08","Dez runas, uma leitura",[
      m("y1_ch08_remaining","As runas restantes","O castelo esconde dez sinais. Explore os lugares indicados, revele as runas restantes e complete sua coleção.",["tenRunes"]),
      m("y1_ch08_translation","A sequência dos sinais","Com as dez runas reunidas, volte ao Ateliê após a releitura de Vor. Associe cada glifo ao seu significado.",["translationDone"],["runicReviewDone","tenRunes"]),
      m("y1_ch08_report","O relatório da Primeira Luz","A sequência tomou forma. Apresente a leitura completa a Elowen e confira o que os sinais permitem concluir.",["researchReviewed"])
    ],[
      m("y1_ch08_sources","A comparação das pistas","O índice da Biblioteca guarda duas referências, P-03 e G-02. Depois de traduzir as runas e conferir as cotas, verifique as estantes e entregue sua comparação.",["sourceComparisonDone"],["translationDone","archiveDone","libraryAuthorized"]),
      m("y1_ch08_training","Luz sob controle","Teste sua precisão na Sala de Defesa após a aula 08: lance Lumen em C, Clarus em A e confira B sem conjurar.",["lightReviewDone"],["defenseBarrierDone","clarusDone"])
    ]),
    ch("y1_ch09","As permissões e o caminho",[
      m("y1_ch09_permission","A licença de acesso","A investigação aponta para baixo do castelo. Com as dez runas conferidas, confirme sua licença de serviço na Coordenação Acadêmica.",["serviceAuthorized","researchReviewed","translationDone"]),
      m("y1_ch09_route","A planta do Subsolo","Desça ao depósito autorizado e examine o caminho até o corredor. Não atravesse os acessos selados.",["routeVerified"],["serviceAuthorized","translationDone"]),
      m("y1_ch09_entrance","A entrada esquecida","Algo antigo está escondido no corredor. Examine o mecanismo e descubra o que protege sua entrada.",["entranceVerified"],["routeVerified"])
    ],[
      m("y1_ch09_trail","A trilha de retorno","Memorize a saída antes de se aproximar do mecanismo. Confira três marcas no caminho do patamar ao limiar e percorra a volta a pé.",["returnTrailDone"],["entranceVerified","serviceAuthorized"]),
      m("y1_ch09_counsel","O conselho do guardião","Com a trilha conferida, prepare sua nota no patamar seguro e procure o retrato da guardiã. Converse sobre as pistas antes de tentar abrir o mecanismo.",["counselDone"],["returnTrailDone","entranceVerified","serviceAuthorized"])
    ]),
    ch("y1_ch10","O limiar da Câmara",[
      m("y1_ch10_mechanism","O mecanismo selado","A porta exige tudo o que você aprendeu. Após fundamentos, licença e observação noturna, demonstre Clarus no mecanismo físico.",["firstSeal","entranceVerified"],["entranceVerified"]),
      m("y1_ch10_threshold","O desafio do limiar","A passagem finalmente se abriu. Entre na Câmara pelo acesso legítimo e examine os oito selos no altar.",["altarVerified"],["firstSeal","entranceVerified"]),
      m("y1_ch10_validation","O relato a Elowen","Leve a descoberta até Elowen no pátio. Conte o que encontrou e o que o primeiro selo permite compreender.",["castleReport"],["altarVerified"])
    ],[
      m("y1_ch10_map","O ponto de referência","Marque o Altar no atlas depois de visitá-lo. Identifique o caminho de volta no subsolo sem revelar as alas ainda seladas.",["altarMapDone"],["altarVerified","firstSeal","serviceAuthorized"]),
      m("y1_ch10_review","Última revisão de símbolos","As runas precisam de uma última conferência. Volte ao medalhão e use Lumen e Clarus nos quatro sinais originais: Ael, Lun, Mor e Vor.",["finalRuneReviewDone"],["translationDone","runicReviewDone","entranceVerified"])
    ]),
    ch("y1_ch11","O primeiro selo",[
      m("y1_ch11_mastery","As competências reunidas","Reúna seus conhecimentos de Magia, História, Herbologia e Caligrafia Rúnica. Cada fundamento precisa ter sido demonstrado durante as aulas.",["clarusDone","historyDone","herbDone","runicDone"],["castleReport"]),
      m("y1_ch11_runes","A validação das dez runas","Os dez sinais agora fazem parte da sua jornada. Confira as inscrições reunidas e a leitura que verificou no Ateliê.",["tenRunes","translationDone","researchReviewed"],["castleReport"]),
      m("y1_ch11_seal","O primeiro selo da Câmara","O primeiro selo aguarda sua magia. Complete as condições de fundamentos e observação noturna e abra o mecanismo no subsolo.",["firstSeal"])
    ],[
      m("y1_ch11_foundation","Fragmentos da fundação","A descoberta muda a maneira de ler as páginas antigas. Depois do primeiro selo, revisite o retrato e o baú e organize o relato com Elowen.",["foundationFragmentsDone"],["firstSeal","castleReport","architectPage","guardianPage"]),
      m("y1_ch11_guide","O guia de competências","Seu aprendizado merece um volume próprio. Depois do relato a Elowen, confira as quatro mesas da Coordenação e reúna as competências demonstradas.",["competencyGuideDone"],["castleReport","clarusDone","historySourceDone","herbObservationDone","runicProtectionDone"])
    ]),
    ch("y1_ch12","O legado do primeiro ano",[
      m("y1_ch12_assessment","Avaliação parcial de fundamentos","Mostre à Coordenação o que já aprendeu: nove fundamentos serão avaliados em questões e exercícios. Esta é uma avaliação parcial.",["foundationAssessmentDone"],["castleReport","foundationAssessmentReady"]),
      m("y1_ch12_report","A investigação encerrada","Entregue o relato da investigação e confirme as competências avaliadas com a Coordenação. O ano letivo ainda não terminou.",["foundationReportDone"],["foundationAssessmentDone"]),
      m("y1_ch12_departure","O encerramento do primeiro ano","Na semana 32, com a investigação concluída, 280 aulas e 20 avaliações, confira seu boletim na Coordenação e receba o registro de encerramento com Aldren.",["year1DepartureDone"],["foundationReportDone"])
    ],[
      m("y1_ch12_reflection","O caderno da jornada","Reviva suas descobertas: confira as fichas de Magia e História, complete o volume da jornada e escolha o conhecimento que quer aprofundar.",["reflectionDone"],["foundationReportDone","competencyGuideDone"]),
      m("y1_ch12_classmates","Os encontros do ano","Procure um colega com quem compartilhou uma lembrança ou cooperação e um professor de uma aula concluída. Registre os encontros no seu caderno.",["yearEncountersDone"],["reflectionDone"])
    ])
  ])
});
