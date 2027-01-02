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
      m("y1_ch01_arrival","O portal de Aurora","Conheça Mestra Elowen e consulte o mural.",["intro"]),
      m("y1_ch01_light","As três lanternas","Aprenda Lumen, acenda as lanternas e escolha a casa.",["light"]),
      m("y1_ch01_registry","O selo de matrícula","Conclua os materiais, a matrícula e encerre o dia da chegada.",["registered"])
    ],[
      m("y1_ch01_architects","O baú dos arquivistas","Encontre a Folha dos primeiros arquitetos na Ala Leste.",["architectPage"]),
      m("y1_ch01_hidden_note","O relevo da guardiã","Use Lumen na inscrição da Galeria de Retratos e Estátuas.",["guardianPage"])
    ]),
    ch("y1_ch02","O registro iluminado",[
      m("y1_ch02_guardian_report","Uma anotação à luz","Converse com o retrato da guardiã, conclua as práticas-piloto de Magia e História, revele a inscrição e retorne para comparar a evidência.",["guardianReport"]),
      m("y1_ch02_elowen","Uma pergunta para Elowen","Apresente a leitura provisória à própria professora no pátio.",["elowenConsulted"],["guardianReport"]),
      m("y1_ch02_authorization","A autorização de pesquisa","Converse novamente com Elowen e demonstre um procedimento autorizado e seguro.",["researchAuthorized"],["elowenConsulted"])
    ],[
      m("y1_ch02_catalog","Notas de procedência","Converse com o retrato da guardiã depois de descobrir as duas páginas. Registre suas origens sem tratá-las como prova definitiva.",["catalogDone"],["guardianReport","architectPage","guardianPage"]),
      m("y1_ch02_ghost","Uma voz na galeria","Solicite autorização ao Guardião da Casa Brumafria na Ala Oeste, escute dois fragmentos e volte ao relevo da guardiã para distinguir testemunho de prova.",["ghostVoiceDone"],["registered","guardianPage"])
    ]),
    ch("y1_ch03","O medalhão desperta",[
      m("y1_ch03_first_glyph","O primeiro sinal iluminado","Examine o medalhão autorizado do pátio, depois use Lumen para revelar Ael.",["aelFound"],["researchAuthorized"]),
      m("y1_ch03_clarus","A lição de Clarus","Domine as dez primeiras aulas canônicas de Magia, incluindo Clarus na décima.",["clarusDone"],["aelFound"]),
      m("y1_ch03_glyph","A segunda leitura do medalhão","Depois de dominar Clarus e registrar Ael, use Clarus para revelar Lun no medalhão.",["lunFound"],["aelFound","clarusDone"])
    ],[
      m("y1_ch03_patrol","As regras da ronda","Consulte o quadro da Orientação Acadêmica, confira horário e percurso, demonstre o ponto de espera no pátio e apresente o pedido a Elowen, sem liberar a noite.",["patrolDone"],["researchAuthorized","libraryAuthorized"]),
      m("y1_ch03_notebook","O desenho do sinal","Depois de revelar Ael e Lun, volte ao medalhão, confira as silhuetas, copie os traços e registre a procedência sem atribuir novos poderes.",["signalNotebookDone"],["aelFound","lunFound","clarusDone","researchAuthorized"])
    ]),
    ch("y1_ch04","As vozes do castelo",[
      m("y1_ch04_guardians","Memória do Guardião Aurora","Encontre o Guardião da Casa Aurora caminhando pela Ala Leste e escute a orientação.",["ghostConsulted"],["lunFound"]),
      m("y1_ch04_runes","Fragmentos rúnicos nas galerias","Use Clarus em Mor na Galeria de Retratos e Lumen em Vor na Galeria de Clubes, conforme a orientação do guardião.",["hallRunes"],["ghostConsulted"]),
      m("y1_ch04_night","O pulso antes do silêncio","Aguarde a observação autorizada de Elowen às 21h, após reunir dez sinais, e use Clarus no medalhão.",["nightObserved"],["hallRunes","tenRunes","herbDone","runicDone","researchReviewed"])
    ],[
      m("y1_ch04_portraits","Retratos contraditórios","Escute as duas molduras animadas da Galeria de Retratos e confronte as memórias com a Folha dos primeiros arquitetos no baú da Ala Leste. Registre apenas a divergência comprovada.",["portraitAccountsDone"],["lunFound","architectPage","researchAuthorized"]),
      m("y1_ch04_classmate","Uma ajuda de confiança","Convide um colega de primeiro ano presente na Galeria de Clubes, alinhe duas placas didáticas com sua referência e confira a correspondência. Elowen pode orientar a variante individual.",["coopDone"],["lunFound","researchAuthorized"])
    ]),
    ch("y1_ch05","Ecos nas estufas",[
      m("y1_ch05_observation","A consulta botânica","Conclua Partes de uma planta (Herbologia 02). Após a observação noturna, examine as folhas e os caules visíveis na Estufa de Ervas.",["botanyObserved"],["nightObserved","herbObservationDone","sylFound"]),
      m("y1_ch05_patterns","O padrão nas inscrições","Atravesse a ponte até a Estufa de Coleções e compare as partes visíveis dos espécimes sem atribuir propriedades.",["botanyCompared"],["botanyObserved"]),
      m("y1_ch05_evidence","A pista verificada","Retorne à Estufa de Ervas e confronte as duas observações com o registro de Syl, sem confundir evidência e hipótese.",["botanyVerified"],["botanyCompared","sylFound"])
    ],[
      m("y1_ch05_herbarium","Consulta ao herbário","Examine a calha da Estufa de Ervas, preencha e confira a ficha na bancada de estudo. O registro fica no Herbário do Grimório, sem recolher amostras.",["herbariumDone"],["botanyVerified","herbObservationDone","nightObserved","sylFound"]),
      m("y1_ch05_route","O caminho das três estufas","Depois da observação noturna e de Herbologia 02, examine presencialmente o ponto de estudo de cada uma das três estufas.",["gardenRouteDone"],["nightObserved","herbObservationDone","sylFound"])
    ]),
    ch("y1_ch06","Os registros da fundação",[
      m("y1_ch06_archive","A consulta autorizada","Conclua Tradição oral e registro (História 02) e consulte o índice na Sala de Estudo Silencioso, dentro da Biblioteca autorizada.",["historyConsulted"],["botanyVerified","historySourceDone","libraryAuthorized"]),
      m("y1_ch06_compare","Duas fontes, uma pista","Leve a Anotação da guardiã e a Folha dos primeiros arquitetos ao Mezanino de leitura autorizado para comparar as duas fontes.",["historyCompared"],["historyConsulted","architectPage","guardianPage","mezzanineAuthorized"]),
      m("y1_ch06_verify","Uma anotação verificada","Retorne à Biblioteca Central e relacione as duas fontes ao registro de Sol, sem transformar hipótese em certeza.",["historyVerified"],["historyCompared"])
    ],[
      m("y1_ch06_sources","O índice do arquivo","Consulte o pedido de duas cotas no índice da Sala de Estudo Silencioso, localize as cópias permitidas nas estantes da Biblioteca e devolva o registro conferido. O Arquivo Histórico permanece restrito.",["archiveDone"],["historyVerified","architectPage","guardianPage","libraryAuthorized"]),
      m("y1_ch06_review","Revisão de História","No mezanino autorizado, leve as três fichas da mesa de leitura aos encaixes de classificação: observação registrada, fonte escrita e hipótese não comprovada. Confira e corrija a revisão sem acrescentar fatos.",["historyReviewDone"],["historyVerified","architectPage","guardianPage","mezzanineAuthorized"])
    ]),
    ch("y1_ch07","O traçado das runas",[
      m("y1_ch07_lesson","A aula de Caligrafia Rúnica","Complete Postura e Traço com Elias Runehart.",["runicDone"]),
      m("y1_ch07_practice","O exercício acompanhado","Domine Ael: luz e Vor: proteção nas aulas 02 e 03 de Caligrafia Rúnica.",["runicMeaningDone","runicProtectionDone"],["runicDone","historyVerified"]),
      m("y1_ch07_apply","A inscrição legível","Retorne à inscrição de Vor na Galeria de Clubes. Ilumine-a com Lumen e confirme a leitura com o guia, sem forçar uma proteção.",["runicReviewDone"],["historyVerified","runicMeaningDone","runicProtectionDone"])
    ],[
      m("y1_ch07_correct","O traçado corrigido","Examine a lousa incompleta no Ateliê, consulte a nota de feedback da aula de Vor já concluída (ou Elias Runehart no horário de Caligrafia Rúnica), reproduza os três traços de Vor na lousa limpa e confira com o gabarito ou com o professor.",["correctionDone"],["runicReviewDone","runicDone","runicMeaningDone","runicProtectionDone","mezzanineAuthorized"]),
      m("y1_ch07_notebook","O guia rúnico","Após conferir Vor, recolha a folha de referência da aula, leve-a à lousa corrigida, recolha a reprodução conferida e reúna ambas no volume do gabarito no Ateliê.",["runeGuideDone"],["correctionDone","runicReviewDone","runicProtectionDone","mezzanineAuthorized"])
    ]),
    ch("y1_ch08","Dez runas, uma leitura",[
      m("y1_ch08_remaining","As runas restantes","Reúna os dez sinais efetivamente colocados no castelo.",["tenRunes"]),
      m("y1_ch08_translation","A sequência dos sinais","Depois da releitura de Vor, retorne ao Ateliê de Runas e associe cada um dos dez glifos observados ao seu significado no caderno.",["translationDone"],["runicReviewDone","tenRunes"]),
      m("y1_ch08_report","O relatório da Primeira Luz","Apresente e valide a leitura com Elowen.",["researchReviewed"])
    ],[
      m("y1_ch08_sources","A comparação das pistas","Após a leitura das dez runas e a conferência das cotas, prepare a comparação no índice da Biblioteca; verifique P-03 e G-02 nas estantes, depois devolva o relatório com os limites da interpretação.",["sourceComparisonDone"],["translationDone","archiveDone","libraryAuthorized"]),
      m("y1_ch08_training","Luz sob controle","Depois de dominar a aula Defesa 08, volte às marcas da Sala de Defesa: conjure Lumen na inscrição C e Clarus na A, mantendo a direção correta; confira B sem conjurar.",["lightReviewDone"],["defenseBarrierDone","clarusDone"])
    ]),
    ch("y1_ch09","As permissões e o caminho",[
      m("y1_ch09_permission","A licença de acesso","Confirme a autorização de serviço conquistada na Coordenação Acadêmica, com a investigação das dez runas e a conferência de leitura.",["serviceAuthorized","researchReviewed","translationDone"]),
      m("y1_ch09_route","A planta do Subsolo","No depósito autorizado do subsolo, confira o caminho pelo corredor, sem usar as passagens seladas.",["routeVerified"],["serviceAuthorized","translationDone"]),
      m("y1_ch09_entrance","A entrada esquecida","Identifique fisicamente o mecanismo no corredor e registre as condições que protegem a entrada.",["entranceVerified"],["routeVerified"])
    ],[
      m("y1_ch09_trail","A trilha de retorno","Percorra o corredor autorizado a pé, do patamar aos depósitos e ao limiar. Confira as três marcas na ida e repita o percurso de volta, sem entrar em áreas seladas.",["returnTrailDone"],["entranceVerified","serviceAuthorized"]),
      m("y1_ch09_counsel","O conselho do guardião","Após percorrer a trilha de ida e volta, prepare a nota no patamar seguro e apresente-a ao retrato da guardiã na Galeria de Retratos. Discuta os limites da hipótese sem abrir o mecanismo.",["counselDone"],["returnTrailDone","entranceVerified","serviceAuthorized"])
    ]),
    ch("y1_ch10","O limiar da Câmara",[
      m("y1_ch10_mechanism","O mecanismo selado","O mecanismo físico responde a Clarus após os fundamentos, a autorização e a observação noturna. Selo já conquistado permanece válido.",["firstSeal","entranceVerified"],["entranceVerified"]),
      m("y1_ch10_threshold","O desafio do limiar","Visite o Altar dos Oito Selos somente depois da abertura legítima e confira quais selos continuam protegidos.",["altarVerified"],["firstSeal","entranceVerified"]),
      m("y1_ch10_validation","O relato a Elowen","Retorne a Elowen no pátio e registre o resultado da visita e os limites do primeiro selo.",["castleReport"],["altarVerified"])
    ],[
      m("y1_ch10_map","O ponto de referência","Após conferir o Altar dos Oito Selos legitimamente acessível, registre sua posição real na planta do subsolo e consulte o atlas. Nenhuma ala selada é revelada.",["altarMapDone"],["altarVerified","firstSeal","serviceAuthorized"]),
      m("y1_ch10_review","Última revisão de símbolos","Após traduzir as dez runas, inicie a revisão no medalhão do pátio; use Lumen e Clarus nos sinais Ael, Lun, Mor e Vor nos locais originais, sem ativar selo algum.",["finalRuneReviewDone"],["translationDone","runicReviewDone","entranceVerified"])
    ]),
    ch("y1_ch11","O primeiro selo",[
      m("y1_ch11_mastery","As competências reunidas","Confirme os fundamentos efetivamente dominados em Magia, História, Herbologia e Caligrafia Rúnica.",["clarusDone","historyDone","herbDone","runicDone"],["castleReport"]),
      m("y1_ch11_runes","A validação das dez runas","Confirme as dez inscrições já reunidas e a leitura verificada no Ateliê.",["tenRunes","translationDone","researchReviewed"],["castleReport"]),
      m("y1_ch11_seal","O primeiro selo da Câmara","Abra o mecanismo físico do primeiro selo no subsolo após a observação noturna e os fundamentos.",["firstSeal"])
    ],[
      m("y1_ch11_foundation","Fragmentos da fundação","Após a abertura legítima do primeiro selo, revisite o retrato da guardiã e o baú dos arquivistas; confronte as duas páginas já encontradas e organize o relatório com Elowen.",["foundationFragmentsDone"],["firstSeal","castleReport","architectPage","guardianPage"]),
      m("y1_ch11_guide","O guia de competências","Depois do relato à Mestra Elowen, percorra as quatro mesas de fichas na Coordenação Acadêmica. Confira Magia, História, Herbologia e Caligrafia Rúnica, reunindo apenas competências já demonstradas no volume.",["competencyGuideDone"],["castleReport","clarusDone","historySourceDone","herbObservationDone","runicProtectionDone"])
    ]),
    ch("y1_ch12","O legado do primeiro ano",[
      m("y1_ch12_assessment","Avaliação parcial de fundamentos","Na Coordenação Acadêmica, demonstre nove fundamentos realmente ensinados em exercícios e questões. Não é a avaliação final de todo o Ano 1.",["foundationAssessmentDone"],["castleReport","foundationAssessmentReady"]),
      m("y1_ch12_report","A investigação encerrada","Após a avaliação parcial, registre o relatório da investigação e as competências verificadas com a Coordenação, sem declarar o ano completo.",["foundationReportDone"],["foundationAssessmentDone"]),
      m("y1_ch12_departure","O encerramento do primeiro ano","Encerramento final planejado: exige as demais aulas e avaliações canônicas, além dos requisitos narrativos. Não abre automaticamente o Ano 2.")
    ],[
      m("y1_ch12_reflection","O caderno da jornada","Após o relatório parcial e o guia de competências, caminhe às fichas de Magia, História e ao volume final. Registre suas reflexões e escolha uma prioridade de estudo, sem certificar o ano.",["reflectionDone"],["foundationReportDone","competencyGuideDone"]),
      m("y1_ch12_classmates","Os encontros do ano","Após o caderno parcial, reencontre um colega de primeiro ano com quem construiu uma lembrança ou realizou a cooperação, e um professor de uma aula concluída. Registre os vínculos reais sem certificar o encerramento letivo.",["yearEncountersDone"],["reflectionDone"])
    ])
  ])
});
