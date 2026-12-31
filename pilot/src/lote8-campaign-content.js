// Original Year 1 campaign projection. Existing IDs/requirements are the sole
// authority; this module adds actionable presentation, never completion flags.
import {YEAR1_NARRATIVE_DRAFT} from "./narrative-content.js";
export const CAMPAIGN_YEAR=YEAR1_NARRATIVE_DRAFT;
export const CAMPAIGN_INVENTORY=Object.freeze(CAMPAIGN_YEAR.chapters.flatMap((c,index)=>
 ["main","side"].flatMap(kind=>c[kind].map((m,order)=>Object.freeze({id:m.id,chapter:c.id,chapterNumber:index+1,kind,order:order+1,
  implementation:m.playable?"condition-structured":"planned",requires:m.requires,gate:m.gate})))));
export const CAMPAIGN_COUNTS=Object.freeze({
 chapters:CAMPAIGN_YEAR.chapters.length,main:CAMPAIGN_INVENTORY.filter(m=>m.kind==="main").length,optional:CAMPAIGN_INVENTORY.filter(m=>m.kind==="side").length,
 structured:CAMPAIGN_INVENTORY.filter(m=>m.implementation==="condition-structured").length,planned:CAMPAIGN_INVENTORY.filter(m=>m.implementation==="planned").length,
 structuredMain:CAMPAIGN_INVENTORY.filter(m=>m.kind==="main"&&m.implementation==="condition-structured").length,
 structuredOptional:CAMPAIGN_INVENTORY.filter(m=>m.kind==="side"&&m.implementation==="condition-structured").length
});
// The first chapters are actual gates in the existing game. No new mission is
// inferred from a heading or a proposed scene in the production script.
export const CAMPAIGN_GUIDES=Object.freeze({
 y1_ch12_departure:{steps:[["year1CurriculumReady","Conclua as aulas, as avaliações e chegue à semana 32",null,null],["year1ReportSigned","Confira e assine o boletim na Coordenação Acadêmica","academic-floor-2","academic-info-coordenacao_academica"],["year1DepartureDone","Encontre Aldren Valemont na Diretoria","hall","director"]]},
 y1_ch12_classmates:{steps:[["yearEncountersPeer","Reencontre um colega do primeiro ano com quem já construiu uma lembrança",null,null],["yearEncountersDone","Reencontre um professor de uma aula que você concluiu",null,null]]},
 y1_ch12_reflection:{steps:[["reflectionMagic","Escolha uma lembrança de aprendizado na ficha de Magia","academic-floor-2","competency-guide-magic"],["reflectionHistory","Registre uma reflexão sobre as fontes na ficha de História","academic-floor-2","competency-guide-history"],["reflectionDone","Registre sua próxima prioridade no volume final","academic-floor-2","competency-guide-bind"]]},
 y1_ch11_guide:{steps:[["competencyMagic","Revise a ficha de Magia","academic-floor-2","competency-guide-magic"],["competencyHistory","Revise a ficha de História","academic-floor-2","competency-guide-history"],["competencyHerbology","Revise a ficha de Herbologia","academic-floor-2","competency-guide-herbology"],["competencyRunic","Revise a ficha de Caligrafia Rúnica","academic-floor-2","competency-guide-runic"],["competencyGuideDone","Encaderne as fichas conferidas","academic-floor-2","competency-guide-bind"]]},
 y1_ch11_foundation:{steps:[["fragmentGuardian","Reconfira a anotação na Galeria de Retratos","hall","portrait"],["fragmentArchitect","Reconfira a folha no baú da Ala Leste","hall","discovery-archivists-chest"],["foundationFragmentsDone","Organize o catálogo com Elowen no pátio","court","elowen"]]},
 y1_ch10_review:{steps:[["runeReviewStarted","Inicie a revisão no medalhão do pátio","court","research-medallion"],["runeReviewAel","Confirme Ael com Lumen no medalhão","court","research-medallion"],["runeReviewLun","Confirme Lun com Clarus no medalhão","court","research-medallion"],["runeReviewMor","Confirme Mor com Clarus na Galeria de Retratos","hall","research-mor"],["finalRuneReviewDone","Confirme Vor com Lumen na Galeria de Clubes","hall","research-vor"]]},
 y1_ch10_map:{steps:[["altarMapDone","Registre a posição do altar já confirmado no atlas","academic-basement","academic-info-altar_dos_oito_selos"]]},
 y1_ch08_sources:{steps:[["sourceCompareStarted","Prepare a comparação no índice de cotas","academic-floor-6","archive-index"],["sourceCompareArchitect","Confronte a leitura dos sinais com P-03","academic-floor-6","archive-copy-architect"],["sourceCompareGuardian","Confronte a leitura dos sinais com G-02","academic-floor-6","archive-copy-guardian"],["sourceComparisonDone","Devolva a síntese documentada ao índice","academic-floor-6","archive-index"]]},
 y1_ch08_training:{steps:[["lightReviewLumen","Alinhe-se à marca C e use Lumen","academic-floor-3","defense-review-c"],["lightReviewClarus","Alinhe-se à marca A e use Clarus","academic-floor-3","defense-review-a"],["lightReviewDone","Confira a inscrição neutra B sem conjurar","academic-floor-3","defense-review-check"]]},
 y1_ch09_counsel:{steps:[["counselPrepared","Prepare a nota do percurso no patamar seguro","academic-basement","trail-landing"],["counselDone","Retorne ao retrato da guardiã e revise a hipótese com ela","hall","portrait"]]},
 y1_ch07_notebook:{steps:[["runeGuideSource","Recolha a folha de referência no verso da lousa incompleta","academic-floor-7","rune-correction-feedback"],["runeGuideCopy","Recolha sua reprodução conferida na lousa limpa","academic-floor-7","rune-correction-practice"],["runeGuideDone","Reúna as duas folhas no volume do gabarito","academic-floor-7","rune-correction-reference"]]},
 y1_ch07_correct:{steps:[["correctionObserved","Examine a lousa didática incompleta no Ateliê","academic-floor-7","rune-correction-example"],["correctionFeedback","Consulte a nota da aula no outro lado da mesa; Elias pode orientar presencialmente no horário da agenda","academic-floor-7","rune-correction-feedback"],["correctionTraced","Reproduza a mão livre as duas hastes e a base na lousa limpa","academic-floor-7","rune-correction-practice"],["correctionVerified","Contorne a mesa para conferir com o gabarito, ou procure o professor no horário de aula","academic-floor-7","rune-correction-reference"]]},
 y1_ch06_review:{steps:[["historyReviewStarted","Examine e leve uma ficha da mesa de leitura do mezanino","academic-library-mezzanine","history-review-card-hypothesis"],["historyReviewPlaced","Leve as três fichas aos encaixes de classificação; escolha pelo conteúdo","academic-library-mezzanine","history-review-confirm"],["historyReviewVerified","Contorne a mesa e confira o método; reorganize se necessário","academic-library-mezzanine","history-review-confirm"]]},
 y1_ch06_sources:{steps:[["archiveRequested","Consulte o pedido de cotas no índice da Sala de Estudo Silencioso","academic-floor-6","archive-index"],["archiveArchitect","Localize e confira P-03 nas estantes da Biblioteca","academic-floor-6","archive-copy-architect"],["archiveGuardian","Localize e confira G-02 nas estantes da Biblioteca","academic-floor-6","archive-copy-guardian"],["archiveFiled","Devolva o pedido conferido ao índice","academic-floor-6","archive-index"]]},
 y1_ch04_classmate:{steps:[["coopAccepted","Convide um colega na bancada de clubes (ou peça orientação individual a Elowen)","hall","club-coop-invitation"],["coopA","Alinhe e confira a placa Ael","hall","club-coop-a"],["coopB","Alinhe e confira a placa Lun","hall","club-coop-b"],["coopVerified","Confira ambas as placas junto à referência","hall","club-coop-reference"]]},
 y1_ch04_portraits:{steps:[["portraitA","Escute a primeira moldura na Galeria de Retratos","hall","portrait-account-a"],["portraitB","Escute a segunda moldura na Galeria de Retratos","hall","portrait-account-b"],["portraitSource","Confronte os depoimentos com a folha no baú da Ala Leste","hall","discovery-archivists-chest"],["portraitVerified","Registre a divergência sem inventar uma certeza","hall","discovery-archivists-chest"]]},
 y1_ch03_patrol:{steps:[["patrol:1","Consulte o quadro de circulação na Orientação Acadêmica","academic-floor-2","patrol-circulation-board"],["patrol:2","Confira horário interno e percurso permitido","academic-floor-2","patrol-circulation-board"],["patrol:3","Percorra a saída até o ponto de espera junto ao mural","court","mural"],["patrol:4","Apresente seu pedido a Mestra Elowen","court","elowen"]]},
 y1_ch02_ghost:{steps:[["ghostVoice:1","Solicite autorização ao Guardião da Casa Brumafria","hall","ghost_brumafria"],["ghostVoice:2","Ouça o primeiro fragmento presencialmente","hall","ghost_brumafria"],["ghostVoice:3","Ouça o segundo fragmento presencialmente","hall","ghost_brumafria"],["ghostVoice:4","Confronte os testemunhos com o relevo da guardiã","hall","discovery-guardian-seal"],["ghostVoice:5","Registre somente o que foi sustentado","hall","discovery-guardian-seal"]]},
 y1_ch05_herbarium:{steps:[["herbariumObserved","Examine a calha da Estufa de Ervas","garden","herbarium-observe"],["herbariumDraft","Preencha a ficha na bancada","garden","herbarium-desk"],["herbariumRegistered","Confira e aceite a ficha","garden","herbarium-desk"]]},
 y1_ch09_trail:{steps:[
  ["returnTrail:1","Identifique o patamar de retorno","academic-basement","trail-landing"],
  ["returnTrail:2","Siga a pé até a referência dos depósitos","academic-basement","trail-storage"],
  ["returnTrail:3","Siga pelo corredor até o limiar","academic-basement","trail-threshold"],
  ["returnTrail:4","Retorne à referência dos depósitos a pé","academic-basement","trail-storage"],
  ["returnTrail:5","Volte ao patamar para registrar a trilha","academic-basement","trail-landing"]]},
 y1_ch01_arrival:{steps:[
  ["portal","Chegue ao portal da Academia","court","portal"],
  ["mentor","Converse com Mestra Elowen no pátio","court","elowen"],
  ["notice","Consulte o mural de avisos","court","mural"]]},
 y1_ch01_light:{steps:[
  ["learn","Aprenda Lumen com Mestra Elowen","court","elowen"],
  ["lantern1","Acenda a primeira lanterna com Lumen","court","lantern1"],
  ["lantern2","Acenda a segunda lanterna com Lumen","court","lantern2"],
  ["lantern3","Acenda a terceira lanterna com Lumen","court","lantern3"],
  ["ceremony","Conclua a reflexão e escolha sua casa na Bacia","ceremony-selection","ceremony-basin"]]},
 y1_ch01_registry:{steps:[
  ["materials","Conclua o preparo dos materiais da chegada",null,null],
  ["registry1","Fale com Seraphina na recepção","hall","veyr"],
  ["registry2","Leia o registro na Secretaria","hall","register"],
  ["registry3","Encontre Aldren na Diretoria","hall","director"],
  ["registry4","Use Lumen no selo do salão","hall","seal"],
  ["registry5","Retorne a Seraphina para confirmar matrícula","hall","veyr"],
  ["rest","Encerre a chegada pela ação de descanso autorizada",null,null]]},
 y1_ch01_architects:{steps:[["architectPage","Examine o baú autorizado na Ala Leste","hall",null]]},
 y1_ch01_hidden_note:{steps:[["guardianPage","Use Lumen no relevo da Galeria de Retratos e Estátuas","hall",null]]},
 y1_ch02_guardian_report:{steps:[
  ["guardianAccepted","Converse com o retrato da guardiã","hall","portrait"],
  ["magicDone","Conclua a primeira aula de Magia","academic-floor-4",null],
  ["historyDone","Conclua a primeira aula de História","academic-floor-6",null],
  ["guardianPage","Revele a anotação com Lumen no relevo","hall",null],
  ["guardianReport","Compare a evidência e registre uma leitura provisória com a guardiã","hall","portrait"]]},
 y1_ch02_elowen:{steps:[["elowenConsulted","Apresente a leitura provisória à Mestra Elowen","court","elowen"]]},
 y1_ch02_authorization:{steps:[["researchAuthorized","Demonstre o procedimento seguro autorizado por Elowen","court","elowen"]]},
 y1_ch02_catalog:{steps:[
  ["architectPage","Localize a página dos primeiros arquitetos","hall",null],
  ["guardianPage","Localize a anotação da guardiã","hall",null],
  ["catalogDone","Catalogue as duas fontes com a guardiã","hall","portrait"]]},
 y1_ch03_first_glyph:{steps:[
  ["inspected","Examine o medalhão autorizado do pátio","court","research-medallion"],
  ["aelFound","Use Lumen no medalhão examinado","court","research-medallion"]]},
 y1_ch03_clarus:{steps:Array.from({length:10},(_,i)=>[`lesson:${String(i+1).padStart(2,"0")}`,`Conclua Magia ${String(i+1).padStart(2,"0")}`,"academic-floor-4",null])},
 y1_ch03_glyph:{steps:[["lunFound","Use Clarus no medalhão após dominar o feitiço","court","research-medallion"]]}
});
