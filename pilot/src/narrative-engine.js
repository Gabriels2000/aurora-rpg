import {validForbiddenRecord,coherentForbidden,forbiddenNote} from "./forbidden-library.js";
import {validDissipatioLibrary,dissipatioLibraryCoherent,dissipatioLibraryNote} from "./dissipatio-ambient.js";
import {validSemesterExamShape,validSemesterExam,semesterExamNeedsPractice,semesterExamPracticeAction,semesterExamGrade,cloneSemesterExam} from "./year1-semester-exams.js";
import {verifiedPracticeChallenge} from "./practice-challenge.js";
import {validFundamentalAdmission,fundamentalAdmissionCoherent,fundamentalAdmissionClone,fundamentalNeedsChallenge,fundamentalPracticeProof,fundamentalAdmissionNote} from "./fundamental-admission.js";
import {validYearEncounters,yearEncountersCoherent,yearEncountersClone,yearEncountersDone,yearEncountersNote} from "./year1-encounters.js";
import {validCreatureEncounters,creatureEncountersCoherent,creatureEncountersClone,salvageCreatureEncounters,creatureEncounterNotes} from "./creature-encounter.js";
import {reflectionDone,reflectionNote,validReflection} from "./journey-reflection.js";
import {competencyGuideDone,competencyGuideNote} from "./competency-guide.js";
import {validCorrection,correctionCoherent,salvageCorrection,correctionDone,correctionNote,guideDone,guideNote} from "./lote8-year1-mission-rune-correction.js";
import {validHistoryReview,historyReviewCoherent,salvageHistoryReview,historyReviewDone,historyReviewNote} from "./lote8-year1-mission-history-review.js";
import {validCare,careCoherent,salvageCare,careNote} from "./infirmary-care.js";
import {validArchive,archiveCoherent,salvageArchive,archiveDone,archiveNote,comparisonDone,comparisonNote} from "./lote8-year1-mission-archive.js";
import {validWingTrial,wingTrialCoherent} from "./lote8-wing-trial.js";
import {validBookTrial,bookTrialCoherent} from "./lote8-book-trial.js";
import {validCoop,coopCoherent,salvageCoop,coopDone,coopNote,coopRelationship} from "./lote8-year1-mission-coop.js";
import {validPortraitAccounts,portraitAccountsCoherent,salvagePortraitAccounts,portraitAccountsDone,portraitAccountsNote} from "./lote8-year1-mission-portraits.js";
import {validPatrol,patrolCoherent,salvagePatrol,patrolDone,patrolNote} from "./lote8-year1-mission-patrol.js";
import {validGhostVoice,ghostVoiceCoherent,salvageGhostVoice,ghostVoiceDone,ghostVoiceNote} from "./lote8-year1-mission-ghost-voice.js";
import {validMaintenanceLicense,maintenanceLicenseCoherent} from "./maintenance-license.js";
import {validHerbarium,herbariumCoherent,salvageHerbarium,herbariumDone,herbariumEntry} from "./lote8-year1-mission-herbarium.js";
import {validCastleMagic,castleMagicCoherent,salvageCastleMagic,castleMagicNotes} from "./castle-magic-progress.js";
import {validTrail,trailCoherent,salvageTrail,trailDone,trailEvidence,counselDone,counselNote} from "./lote8-year1-mission-trail.js";
import {validGhostObservations,ghostObservationsCoherent,ghostObservationView} from "./lote8-ghost-canon.js";
import {validPortraitPassage,coherentPortraitPassage} from "./portrait-passage-state.js";
import {validNotebook,notebookCoherent,salvageNotebook,notebookDone,notebookEvidence} from "./lote8-year1-mission-notebook.js";
import {validFieldNotes,fieldNotesCoherent,salvageFieldNotes,fieldNotesAction,fieldNotesView,fragmentsDone} from "./field-notes.js";
import {validContacts,contactsCoherent,knownContacts,meetContact,cloneContacts,salvageContacts,contactMemoryAction} from "./social-progress.js";
import {PRACTICE_STATIONS,validPractice,practiceCoherent,practiceAction} from "./practice-progress.js";
import {FOUNDATION_LESSONS,FOUNDATION_QUESTIONS,validFoundationAssessment,foundationAssessmentCoherent,foundationAssessmentAction} from "./foundation-assessment.js";
import {CASTLE_REVIEW_STEPS,validCastleReview,castleReviewCoherent,castleReviewCount,castleReviewAction,altarMapDone,altarMapNote} from "./castle-review.js";
import {validTranslation,translationCoherent,translationCount,translationAction,runeReviewDone,runeReviewNote} from "./rune-translation.js";
import {validRunicReview,runicReviewCoherent,runicReviewAction} from "./runic-review.js";
import {HISTORY_STEPS,validHistoryInvestigation,historyInvestigationCoherent,historyCount,historyInvestigationAction} from "./history-investigation.js";
import {BOTANY_STEPS,validBotany,botanyCoherent,botanyCount,botanyAction} from "./botany-investigation.js";
import {YEAR1_NARRATIVE_DRAFT} from "./narrative-content.js";
import {arrivalComplete} from "./school-day.js";
import {calendarResearchFacts} from "./lote8-calendar.js";
import {normalizeLessonProgress,completedLessons,LESSONS} from "./lesson-engine.js";
import {emptyResearch,validResearch,researchCoherent,normalizeResearch,researchAction,RESEARCH_RUNES} from "./research-engine.js";
export {YEAR1_NARRATIVE_DRAFT};
const pageArchitect="aurora_page_first_architects",pageGuardian="aurora_page_guardian_secret";
const validLanterns=["lantern1","lantern2","lantern3"];
const missionRequirements=["magicDone","historyDone","guardianPage"];
export function emptyNarrativeProgress(){return {version:1,guardian:{accepted:false,reported:false},research:emptyResearch()};}
export function isValidNarrativeProgress(p){
  return !!p&&p.version===1&&validBookTrial(p.bookTrial)&&validWingTrial(p.wingTrial)&&typeof p.guardian?.accepted==="boolean"&&
    typeof p.guardian.reported==="boolean"&&(!p.guardian.reported||p.guardian.accepted)&&
    (p.research===undefined||validResearch(p.research))&&validBotany(p.botany)&&validHistoryInvestigation(p.historyInvestigation)&&validRunicReview(p.runicReview)&&validTranslation(p.translation)&&validCastleReview(p.castleReview)&&validFoundationAssessment(p.foundationAssessment)&&validPractice(p.spellPractice)&&validContacts(p.contacts)&&validGhostObservations(p.ghostObservations)&&validFieldNotes(p.fieldNotes)&&validPortraitPassage(p.portraitPassage)&&validNotebook(p.signalNotebook)&&validTrail(p.returnTrail)&&validCastleMagic(p.castleMagic)&&validHerbarium(p.herbarium)&&validMaintenanceLicense(p.maintenanceLicense)&&validGhostVoice(p.ghostVoice)&&validPatrol(p.patrolBriefing)&&validPortraitAccounts(p.portraitAccounts)&&validCoop(p.clubCoop)&&validArchive(p.archiveIndex)&&validHistoryReview(p.historyReview)&&validCorrection(p.runeCorrection)&&validCare(p.infirmaryCare)&&validCreatureEncounters(p.creatureEncounters)&&validYearEncounters(p.yearEncounters)&&validFundamentalAdmission(p.fundamentalAdmission)&&validSemesterExamShape(p.semesterMagicExam)&&validDissipatioLibrary(p.dissipatioLibrary)&&validForbiddenRecord(p.forbiddenLibrary);
}
export function narrativeFacts(story,wallet){
  const items=Array.isArray(wallet?.inventory)?wallet.inventory:[];
  const pages=id=>items.some(i=>i?.id===id&&Number.isInteger(i.quantity)&&i.quantity>0);
  const normalizedLessons=normalizeLessonProgress(story?.lessonProgress),ids=new Set(completedLessons(normalizedLessons).map(l=>l.id));
  const prepared=wallet?.cutsceneCompleted===true;
  const foundationMissing=FOUNDATION_LESSONS.filter(([id])=>!ids.has(id)).map(([,title])=>title);
  const intro=Number.isInteger(story?.questStep)&&story.questStep>=3;
  const light=story?.questStep===6&&story.spellUnlocked===true&&
    ["Aurora","Brumafria","Raizalta"].includes(story.selectedHouse)&&
    Array.isArray(story.litLanterns)&&story.litLanterns.length===3&&validLanterns.every(id=>story.litLanterns.includes(id));
  return {...calendarResearchFacts(story,wallet),intro,light,completedLessonIds:[...ids],dissipatioDone:ids.has("y1_defesa_mistica_10")&&normalizedLessons.defenseContinuation?.dissipatio===3,completedTeacherNames:[...new Set(completedLessons(normalizedLessons).map(l=>l.teacher))],
    lumifelisStudy:ids.has("y1_criaturas_intro_04"),corujalumeStudy:ids.has("y1_criaturas_intro_05"),pirilampoStudy:ids.has("y1_criaturas_intro_08"),raposaStudy:ids.has("y1_criaturas_intro_06"),lightReviewCount:normalizedLessons.defenseContinuation?.review??0,lightReviewDone:normalizedLessons.defenseContinuation?.review===3,defenseBarrierDone:ids.has("y1_defesa_mistica_08"),
    registered:story?.arrivalDayClosed===true&&arrivalComplete({...story,prepared}),foundationMissing,foundationAssessmentReady:foundationMissing.length===0,practiceLessons:PRACTICE_STATIONS.filter(s=>ids.has(s.lesson)).map(s=>s.spell),
    architectPage:pages(pageArchitect),guardianPage:pages(pageGuardian),
    magicDone:ids.has("y1_magia_01"),historyDone:ids.has("y1_historia_01"),historySourceDone:ids.has("y1_historia_02"),
    clarusAvailable:LESSONS.some(l=>l.id==="y1_magia_10"),clarusDone:ids.has("y1_magia_10"),herbDone:ids.has("y1_herbologia_01"),herbObservationDone:ids.has("y1_herbologia_02"),runicDone:ids.has("y1_caligrafia_runica_01"),runicMeaningDone:ids.has("y1_caligrafia_runica_02"),runicProtectionDone:ids.has("y1_caligrafia_runica_03"),accessEvents:Array.isArray(story?.academicAccess?.events)?story.academicAccess.events:[],actionBlockIndex:story?.actionBlockIndex,actionDay:story?.actionDay,selectedHouse:story?.selectedHouse};
}
const all=(facts,keys)=>keys.every(key=>facts[key]===true);
export function narrativeProgressCoherent(progress,facts){
  return isValidNarrativeProgress(progress)&&bookTrialCoherent(progress.bookTrial,progress.spellPractice,facts)&&wingTrialCoherent(progress.wingTrial,progress.spellPractice,facts)&&(!progress.guardian.accepted||facts.registered)&&
    (!progress.guardian.reported||all(facts,missionRequirements))&&
    researchCoherent(progress.research??emptyResearch(),progress.guardian.reported,facts)&&
    botanyCoherent(progress.botany,progress.research??emptyResearch(),facts)&&
    historyInvestigationCoherent(progress.historyInvestigation,progress.botany,progress.research??emptyResearch(),facts)&&
    runicReviewCoherent(progress.runicReview,progress.historyInvestigation,progress.research??emptyResearch(),facts)&&
    translationCoherent(progress.translation,progress.runicReview,progress.research??emptyResearch(),facts)&&
    castleReviewCoherent(progress.castleReview,progress.translation,progress.research??emptyResearch(),facts)&&
    foundationAssessmentCoherent(progress.foundationAssessment,progress.castleReview,progress.research??emptyResearch(),facts)&&
    practiceCoherent(progress.spellPractice,facts)&&contactsCoherent(progress.contacts,facts)&&ghostObservationsCoherent(progress.ghostObservations,facts)&&fieldNotesCoherent(progress.fieldNotes,progress.guardian,progress.research??emptyResearch(),facts)&&coherentPortraitPassage(progress.portraitPassage,progress,facts)&&notebookCoherent(progress.signalNotebook,progress.research??emptyResearch(),facts)&&trailCoherent(progress.returnTrail,progress,facts)&&castleMagicCoherent(progress.castleMagic,progress.spellPractice,facts)&&herbariumCoherent(progress.herbarium,progress,facts)&&maintenanceLicenseCoherent(progress.maintenanceLicense,progress,facts)&&ghostVoiceCoherent(progress.ghostVoice,progress,facts)&&patrolCoherent(progress.patrolBriefing,progress,facts)&&portraitAccountsCoherent(progress.portraitAccounts,progress,facts)&&coopCoherent(progress.clubCoop,progress,facts)&&archiveCoherent(progress.archiveIndex,progress,facts)&&historyReviewCoherent(progress.historyReview,progress,facts)&&correctionCoherent(progress.runeCorrection,progress,facts)&&careCoherent(progress.infirmaryCare,progress,facts)&&creatureEncountersCoherent(progress.creatureEncounters,facts)&&yearEncountersCoherent(progress,facts)&&fundamentalAdmissionCoherent(progress,facts)&&validSemesterExam(progress.semesterMagicExam,facts)&&dissipatioLibraryCoherent(progress.dissipatioLibrary,facts)&&coherentForbidden(progress.forbiddenLibrary,facts);
}
export function normalizeNarrativeProgress(p,facts){
  // Portable imports are strictly checked before writing. Local recovery may
  // discard an invalid optional investigation without deleting valid older
  // research, the ten runes, or an already legitimately opened seal.
  if(!narrativeProgressCoherent(p,facts)){
    if(!p)return emptyNarrativeProgress();
    // First discard the latest dependent optional record alone. If its
    // prerequisite field was damaged, discard both while retaining research.
    p={...p};
    if(!practiceCoherent(p.spellPractice,facts))delete p.spellPractice;
    if(!fundamentalAdmissionCoherent(p,facts))delete p.fundamentalAdmission;
    if(!validSemesterExam(p.semesterMagicExam,facts))delete p.semesterMagicExam;
    if(!dissipatioLibraryCoherent(p.dissipatioLibrary,facts))delete p.dissipatioLibrary;
    if(!coherentForbidden(p.forbiddenLibrary,facts))delete p.forbiddenLibrary;
    if(!bookTrialCoherent(p.bookTrial,p.spellPractice,facts))delete p.bookTrial;
    if(!wingTrialCoherent(p.wingTrial,p.spellPractice,facts))delete p.wingTrial;
    p.castleMagic=salvageCastleMagic(p.castleMagic,p.spellPractice,facts);
    p.creatureEncounters=salvageCreatureEncounters(p.creatureEncounters,facts);
    if(!contactsCoherent(p.contacts,facts))p.contacts=salvageContacts(p.contacts,facts);
    if(!ghostObservationsCoherent(p.ghostObservations,facts))delete p.ghostObservations;
    p.ghostVoice=salvageGhostVoice(p.ghostVoice,p,facts);
    p.patrolBriefing=salvagePatrol(p.patrolBriefing,p,facts);
    p.portraitAccounts=salvagePortraitAccounts(p.portraitAccounts,p,facts);
    p.clubCoop=salvageCoop(p.clubCoop,p,facts);
    p.archiveIndex=salvageArchive(p.archiveIndex,p,facts);
    if(p.castleReview?.guide!==undefined&&!castleReviewCoherent(p.castleReview,p.translation,p.research,facts)){const {guide,...prior}=p.castleReview;if(castleReviewCoherent(prior,p.translation,p.research,facts))p.castleReview=prior;}
    if(p.castleReview?.mapReference!==undefined&&!castleReviewCoherent(p.castleReview,p.translation,p.research,facts)){const {mapReference,...prior}=p.castleReview;if(castleReviewCoherent(prior,p.translation,p.research,facts))p.castleReview=prior;}
    if(p.translation?.review!==undefined&&!translationCoherent(p.translation,p.runicReview,p.research,facts)){const {review,...prior}=p.translation;if(translationCoherent(prior,p.runicReview,p.research,facts))p.translation=prior;}
    p.historyReview=salvageHistoryReview(p.historyReview,p,facts);
    p.runeCorrection=salvageCorrection(p.runeCorrection,p,facts);
    p.infirmaryCare=salvageCare(p.infirmaryCare,p,facts);
    p.fieldNotes=salvageFieldNotes(p.fieldNotes,p.guardian,p.research,facts);
    if(!coherentPortraitPassage(p.portraitPassage,p,facts))delete p.portraitPassage;
    p.signalNotebook=salvageNotebook(p.signalNotebook,p.research??emptyResearch(),facts);
    p.returnTrail=salvageTrail(p.returnTrail,p,facts);
    p.herbarium=salvageHerbarium(p.herbarium,p,facts);
    if(!maintenanceLicenseCoherent(p.maintenanceLicense,p,facts))delete p.maintenanceLicense;
    if(p.foundationAssessment?.reflection!==undefined&&(!validReflection(p.foundationAssessment.reflection)||p.castleReview?.guide?.length!==5||!p.foundationAssessment.reported)){const {reflection,...previous}=p.foundationAssessment;p.foundationAssessment=previous;}
    for(const field of ["foundationAssessment","castleReview","translation","runicReview","historyInvestigation","botany"]){
      if(narrativeProgressCoherent(p,facts))break;delete p[field];p.runeCorrection=salvageCorrection(p.runeCorrection,p,facts);p.historyReview=salvageHistoryReview(p.historyReview,p,facts);p.archiveIndex=salvageArchive(p.archiveIndex,p,facts);p.returnTrail=salvageTrail(p.returnTrail,p,facts);p.herbarium=salvageHerbarium(p.herbarium,p,facts);if(!maintenanceLicenseCoherent(p.maintenanceLicense,p,facts))delete p.maintenanceLicense;
    }
    if(!yearEncountersCoherent(p,facts))delete p.yearEncounters;
    if(!fundamentalAdmissionCoherent(p,facts))delete p.fundamentalAdmission;
    if(!validSemesterExam(p.semesterMagicExam,facts))delete p.semesterMagicExam;
    if(!dissipatioLibraryCoherent(p.dissipatioLibrary,facts))delete p.dissipatioLibrary;
    if(!coherentForbidden(p.forbiddenLibrary,facts))delete p.forbiddenLibrary;
    if(!narrativeProgressCoherent(p,facts))return {...emptyNarrativeProgress(),...(practiceCoherent(p.spellPractice,facts)&&p.spellPractice?{spellPractice:{version:1,completed:[...p.spellPractice.completed]}}:{}),...(castleMagicCoherent(p.castleMagic,p.spellPractice,facts)&&p.castleMagic?{castleMagic:{version:1,completed:[...p.castleMagic.completed]}}:{}),...(contactsCoherent(p.contacts,facts)&&p.contacts?{contacts:cloneContacts(p.contacts)}:{}),...(ghostObservationsCoherent(p.ghostObservations,facts)&&p.ghostObservations?{ghostObservations:{version:1,observed:[...p.ghostObservations.observed]}}:{})};
  }
  return {version:1,...(p.forbiddenLibrary?{forbiddenLibrary:{...p.forbiddenLibrary}}:{}),...(p.dissipatioLibrary?{dissipatioLibrary:{...p.dissipatioLibrary}}:{}),...(p.semesterMagicExam&&validSemesterExam(p.semesterMagicExam,facts)?{semesterMagicExam:cloneSemesterExam(p.semesterMagicExam,facts)}:{}),...(fundamentalAdmissionClone(p,facts)?{fundamentalAdmission:fundamentalAdmissionClone(p,facts)}:{}),guardian:{accepted:p.guardian.accepted,reported:p.guardian.reported},research:normalizeResearch(p.research),...(p.botany?{botany:{version:1,evidence:[...p.botany.evidence]}}:{}),...(p.historyInvestigation?{historyInvestigation:{version:1,evidence:[...p.historyInvestigation.evidence]}}:{}),...(p.runicReview?{runicReview:{...p.runicReview}}:{}),...(p.translation?{translation:{version:1,solved:[...p.translation.solved],...(p.translation.review?{review:[...p.translation.review]}:{})}}:{}),...(p.castleReview?{castleReview:{version:1,evidence:[...p.castleReview.evidence],...(p.castleReview.mapReference?{mapReference:p.castleReview.mapReference}:{}),...(p.castleReview.guide?{guide:[...p.castleReview.guide]}:{})}}:{}),...(p.foundationAssessment?{foundationAssessment:{...p.foundationAssessment,answers:[...p.foundationAssessment.answers],...(p.foundationAssessment.reflection?{reflection:[...p.foundationAssessment.reflection]}:{})}}:{}),...(p.spellPractice?{spellPractice:{version:1,completed:[...p.spellPractice.completed]}}:{}),...(p.bookTrial?{bookTrial:{...p.bookTrial}}:{}),...(p.wingTrial?{wingTrial:{...p.wingTrial}}:{}),...(p.contacts?{contacts:cloneContacts(p.contacts)}:{}),...(p.ghostObservations?{ghostObservations:{version:1,observed:[...p.ghostObservations.observed]}}:{}),...(p.fieldNotes?{fieldNotes:{version:1,catalog:p.fieldNotes.catalog,greenhouses:[...p.fieldNotes.greenhouses],...(p.fieldNotes.fragments?{fragments:[...p.fieldNotes.fragments]}:{})}}:{}),...(p.portraitPassage?{portraitPassage:{...p.portraitPassage}}:{}),...(p.signalNotebook?{signalNotebook:salvageNotebook(p.signalNotebook,p.research,facts)}:{}),...(p.returnTrail?{returnTrail:salvageTrail(p.returnTrail,p,facts)}:{}),...(p.castleMagic?{castleMagic:{version:1,completed:[...p.castleMagic.completed]}}:{}),...(p.herbarium?{herbarium:salvageHerbarium(p.herbarium,p,facts)}:{}),...(p.maintenanceLicense?{maintenanceLicense:{...p.maintenanceLicense}}:{}),...(p.ghostVoice?{ghostVoice:salvageGhostVoice(p.ghostVoice,p,facts)}:{}),...(p.patrolBriefing?{patrolBriefing:salvagePatrol(p.patrolBriefing,p,facts)}:{}),...(p.portraitAccounts?{portraitAccounts:salvagePortraitAccounts(p.portraitAccounts,p,facts)}:{}),...(p.clubCoop?{clubCoop:salvageCoop(p.clubCoop,p,facts)}:{}),...(p.archiveIndex?{archiveIndex:salvageArchive(p.archiveIndex,p,facts)}:{}),...(p.historyReview?{historyReview:salvageHistoryReview(p.historyReview,p,facts)}:{}),...(p.runeCorrection?{runeCorrection:salvageCorrection(p.runeCorrection,p,facts)}:{}),...(p.infirmaryCare?{infirmaryCare:salvageCare(p.infirmaryCare,p,facts)}:{}),...(p.creatureEncounters?{creatureEncounters:creatureEncountersClone(p.creatureEncounters,facts)}:{}),...(p.yearEncounters?{yearEncounters:yearEncountersClone(p,facts)}:{})};
}
export function narrativeView(progress,facts){
  const p=normalizeNarrativeProgress(progress,facts);
  const r=p.research,botany=botanyCount(p.botany),history=historyCount(p.historyInvestigation),translation=translationCount(p.translation),castleReview=castleReviewCount(p.castleReview);
  const field=fieldNotesView(p.fieldNotes);
  const effective={...facts,correctionDone:correctionDone(p.runeCorrection),runeGuideDone:guideDone(p.runeCorrection),historyReviewDone:historyReviewDone(p.historyReview),archiveDone:archiveDone(p.archiveIndex),sourceComparisonDone:comparisonDone(p.archiveIndex),coopDone:coopDone(p.clubCoop),portraitAccountsDone:portraitAccountsDone(p.portraitAccounts),patrolDone:patrolDone(p.patrolBriefing),ghostVoiceDone:ghostVoiceDone(p.ghostVoice),herbariumDone:herbariumDone(p.herbarium),signalNotebookDone:notebookDone(p.signalNotebook),returnTrailDone:trailDone(p.returnTrail),counselDone:counselDone(p.returnTrail),catalogDone:field.catalogDone,foundationFragmentsDone:fragmentsDone(p.fieldNotes),gardenRouteDone:field.gardenRouteDone,guardianReport:p.guardian.reported&&all(facts,missionRequirements),
    elowenConsulted:r.consulted,researchAuthorized:r.authorized,aelFound:r.runes.includes("ael"),
    lunFound:r.runes.includes("lun"),ghostConsulted:r.ghostConsulted,hallRunes:r.runes.includes("mor")&&r.runes.includes("vor"),nightObserved:r.night==="observed",tenRunes:r.runes.length===10,runicDone:facts.runicDone,researchReviewed:r.reviewed,firstSeal:r.seal,sylFound:r.runes.includes("syl"),botanyObserved:botany>=1,botanyCompared:botany>=2,botanyVerified:botany>=3,historyConsulted:history>=1,historyCompared:history>=2,historyVerified:history>=3,libraryAuthorized:facts.accessEvents?.includes("orientation-first-year")===true,mezzanineAuthorized:facts.accessEvents?.includes("library-guidance")===true,runicReviewDone:p.runicReview?.verified===true,translationDone:translation===10,finalRuneReviewDone:runeReviewDone(p.translation),serviceAuthorized:facts.accessEvents?.includes("coordination-service-routes")===true,routeVerified:castleReview>=1,entranceVerified:castleReview>=2,altarVerified:castleReview>=3,castleReport:castleReview>=4,altarMapDone:altarMapDone(p.castleReview),competencyGuideDone:competencyGuideDone(p.castleReview),foundationAssessmentDone:p.foundationAssessment?.answers.length===FOUNDATION_QUESTIONS.length,foundationReportDone:p.foundationAssessment?.reported===true,reflectionDone:reflectionDone(p.foundationAssessment),yearEncountersPeer:(p.yearEncounters?.length??0)>=1,yearEncountersDone:yearEncountersDone(p)};
  let predecessorComplete=true;
  const chapters=YEAR1_NARRATIVE_DRAFT.chapters.map(chapter=>{
    const accessible=predecessorComplete;
    const renderMission=mission=>({...mission,
      status:!mission.playable||((mission.id==="y1_ch03_clarus"||mission.id==="y1_ch03_glyph")&&!facts.clarusAvailable)?"planned":
        all(effective,mission.requires)?"complete":!accessible?"locked":!all(effective,mission.gate)?"locked":
        (mission.id==="y1_ch12_classmates"&&!!p.yearEncounters||mission.id==="y1_ch12_reflection"&&!!p.foundationAssessment?.reflection||mission.id==="y1_ch02_guardian_report"&&p.guardian.accepted||mission.id==="y1_ch05_route"&&p.fieldNotes?.greenhouses.length>0||mission.id==="y1_ch03_notebook"&&p.signalNotebook?.completed.length>0||mission.id==="y1_ch11_guide"&&!!p.castleReview?.guide||mission.id==="y1_ch11_foundation"&&!!p.fieldNotes?.fragments||mission.id==="y1_ch10_review"&&!!p.translation?.review||mission.id==="y1_ch08_training"&&facts.lightReviewCount>0||mission.id==="y1_ch09_counsel"&&!!p.returnTrail?.counsel||mission.id==="y1_ch09_trail"&&p.returnTrail?.visits.length>0||mission.id==="y1_ch05_herbarium"&&!!p.herbarium||mission.id==="y1_ch02_ghost"&&!!p.ghostVoice||mission.id==="y1_ch03_patrol"&&!!p.patrolBriefing||mission.id==="y1_ch04_portraits"&&!!p.portraitAccounts||mission.id==="y1_ch04_classmate"&&!!p.clubCoop||mission.id==="y1_ch08_sources"&&!!p.archiveIndex?.comparison||mission.id==="y1_ch06_sources"&&!!p.archiveIndex||mission.id==="y1_ch06_review"&&!!p.historyReview||mission.id==="y1_ch07_notebook"&&!!p.runeCorrection?.guide||mission.id==="y1_ch07_correct"&&!!p.runeCorrection)?"in_progress":"available"
    });
    const main=chapter.main.map(renderMission),side=chapter.side.map(renderMission);
    const complete=accessible&&main.every(m=>m.status==="complete");
    const status=complete?"complete":accessible?"active":"locked";
    predecessorComplete=complete;
    return {...chapter,main,side,status,complete,implementedMain:chapter.main.filter(m=>m.playable).length};
  });
  const current=chapters.find(chapter=>chapter.status==="active")||null;
  const runes=RESEARCH_RUNES.filter(rune=>r.runes.includes(rune.id));
  return {chapters,current,completedChapters:chapters.filter(ch=>ch.complete).length,runes,runeTarget:10,
    placedRuneCount:RESEARCH_RUNES.length,creatureEntries:creatureEncounterNotes(p.creatureEncounters),fieldNotes:[...field.notes,...(forbiddenNote(p.forbiddenLibrary)?[forbiddenNote(p.forbiddenLibrary)]:[]),...(dissipatioLibraryNote(p.dissipatioLibrary)?[dissipatioLibraryNote(p.dissipatioLibrary)]:[]),...(fundamentalAdmissionNote(p,facts)?[fundamentalAdmissionNote(p,facts)]:[]),...(yearEncountersNote(p,facts)?[yearEncountersNote(p,facts)]:[]),...(reflectionNote(p.foundationAssessment)?[reflectionNote(p.foundationAssessment)]:[]),...(competencyGuideNote(p.castleReview)?[competencyGuideNote(p.castleReview)]:[]),...(runeReviewNote(p.translation)?[runeReviewNote(p.translation)]:[]),...(altarMapNote(p.castleReview)?[altarMapNote(p.castleReview)]:[]),...(comparisonNote(p.archiveIndex)?[comparisonNote(p.archiveIndex)]:[]),...(counselNote(p.returnTrail)?[counselNote(p.returnTrail)]:[]),...(guideNote(p.runeCorrection)?[guideNote(p.runeCorrection)]:[]),...(correctionNote(p.runeCorrection)?[correctionNote(p.runeCorrection)]:[]),...(historyReviewNote(p.historyReview)?[historyReviewNote(p.historyReview)]:[]),...(careNote(p.infirmaryCare)?[careNote(p.infirmaryCare)]:[]),...(archiveNote(p.archiveIndex)?[archiveNote(p.archiveIndex)]:[]),...(coopNote(p.clubCoop)?[coopNote(p.clubCoop)]:[]),...(portraitAccountsNote(p.portraitAccounts)?[portraitAccountsNote(p.portraitAccounts)]:[]),...(patrolNote(p.patrolBriefing)?[patrolNote(p.patrolBriefing)]:[]),...(ghostVoiceNote(p.ghostVoice)?[ghostVoiceNote(p.ghostVoice)]:[]),...castleMagicNotes(p.castleMagic),...(herbariumEntry(p.herbarium)?[herbariumEntry(p.herbarium)]:[]),...(notebookEvidence(p.signalNotebook)?[notebookEvidence(p.signalNotebook)]:[]),...(trailEvidence(p.returnTrail)?[trailEvidence(p.returnTrail)]:[])],herbariumEntries:herbariumEntry(p.herbarium)?[herbariumEntry(p.herbarium)]:[],botanyNotes:BOTANY_STEPS.slice(0,botany).map(s=>s.note),historyNotes:HISTORY_STEPS.slice(0,history).map(s=>s.note),translationCount:translation,castleNotes:CASTLE_REVIEW_STEPS.slice(0,castleReview).map(s=>s.note),contacts:knownContacts(p.contacts).map(c=>coopRelationship(c,p.clubCoop)),ghostObservations:ghostObservationView(p.ghostObservations),foundationAssessment:{answered:p.foundationAssessment?.answers.length??0,total:FOUNDATION_QUESTIONS.length,reported:p.foundationAssessment?.reported===true,ready:facts.foundationAssessmentReady===true},runicReviewNote:p.runicReview?.verified?{title:"Leitura contextual de Vor",place:"Galeria de Clubes",detail:"Vor significa proteção. O contorno iluminado foi comparado com o guia; a inscrição não comprova uma proteção ativa."}:null,nightObserved:r.night==="observed",firstSeal:r.seal===true};
}
const missingLabels=Object.freeze({
  magicDone:"Conclua a prática-piloto de Magia no Caderno de aulas.",
  historyDone:"Conclua a prática-piloto de História no Caderno de aulas.",
  guardianPage:"Use Lumen no relevo da guardiã, nesta galeria."
});
export const guardianChoices=Object.freeze([
  {id:"definitive",label:"Afirmar que a inscrição prova toda a história"},
  {id:"provisional",label:"Registrar a inscrição como pista; verificar autoria, data e contexto"}
]);
export function guardianAction(progress,facts,action){
  if(!facts.registered||action?.actor!=="portrait")
    return {handled:false,changed:false,progress,message:""};
  const p=normalizeNarrativeProgress(progress,facts);
  if(p.guardian.reported)return {handled:true,changed:false,progress:p,message:"Retrato da guardiã • A sua leitura provisória já está registrada. Procure Mestra Elowen no pátio para a orientação de pesquisa."};
  const missing=missionRequirements.filter(k=>!facts[k]);
  if(action.type==="interact"){
    if(!p.guardian.accepted)
      return {handled:true,changed:true,progress:{...p,guardian:{accepted:true,reported:false}},
        message:"Retrato da guardiã • Uma anotação à luz. A inscrição é uma pista, não uma certeza. Conclua as práticas-piloto de Magia e História no Caderno de aulas, descubra a anotação com Lumen e volte para comparar o que encontrou."};
    if(missing.length)return {handled:true,changed:false,progress:p,message:"Retrato da guardiã • Ainda precisamos de evidências. "+missing.map(k=>missingLabels[k]).join(" ")};
    return {handled:true,changed:false,progress:p,prompt:true,message:"Retrato da guardiã • Você iluminou a anotação e estudou segurança e fontes. Agora, como devemos registrar a descoberta?"};
  }
  if(action.type!=="answer"||!p.guardian.accepted||missing.length)
    return {handled:true,changed:false,progress:p,message:"Retrato da guardiã • Conclua os preparativos antes de responder."};
  if(action.choice==="definitive")
    return {handled:true,changed:false,progress:p,prompt:true,message:"Retrato da guardiã • Uma inscrição isolada não comprova toda a história. Revise o método de História e escolha novamente."};
  if(action.choice!=="provisional")
    return {handled:true,changed:false,progress:p,prompt:true,message:"Retrato da guardiã • Escolha como documentar a evidência."};
  return {handled:true,changed:true,progress:{...p,guardian:{accepted:true,reported:true}},completed:true,
    message:"Missão concluída: Uma anotação à luz. O retrato aprova sua leitura provisória. Registre a anotação contextualizada no grimório. Procure Mestra Elowen no pátio. As dez runas e o primeiro selo ainda exigirão investigação."};
}

export function applyResearchAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=researchAction(p.research,p.guardian.reported,facts,action);
  return {...result,progress:{...p,research:result.research}};
}

export function applyBotanyAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=botanyAction(p.botany,p.research,facts,action);
  return {...result,progress:result.changed?{...p,botany:result.botany}:p};
}

export function applyHistoryInvestigationAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=historyInvestigationAction(p.historyInvestigation,p.botany,p.research,facts,action);
  return {...result,progress:result.changed?{...p,historyInvestigation:result.historyInvestigation}:p};
}

export function applyRunicReviewAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=runicReviewAction(p.runicReview,p.historyInvestigation,p.research,facts,action);
  return {...result,progress:result.changed?{...p,runicReview:result.runicReview}:p};
}

export function applyTranslationAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=translationAction(p.translation,p.runicReview,p.research,facts,action);
  return {...result,progress:result.changed?{...p,translation:result.translation}:p};
}

export function applyCastleReviewAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=castleReviewAction(p.castleReview,p.translation,p.research,facts,action);
  return {...result,progress:result.changed?{...p,castleReview:result.castleReview}:p};
}

export function applyFoundationAssessmentAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=foundationAssessmentAction(p.foundationAssessment,p.castleReview,p.research,facts,action);
  return {...result,progress:result.changed?{...p,foundationAssessment:result.assessment}:p};
}

export function applyPracticeAction(progress,facts,action){
  const p=normalizeNarrativeProgress(progress,facts);
  const result=practiceAction(p.spellPractice,facts,action);
  if(result.cast&&(fundamentalNeedsChallenge(p,facts,action.spell)||semesterExamNeedsPractice(p.semesterMagicExam,facts,action.spell))&&!verifiedPracticeChallenge(action.challengeReceipt,action.spell))return {...result,cast:undefined,challengeRequired:true,changed:false,progress:p};
  let next=result.changed?{...p,spellPractice:result.practice}:p;
  let changed=result.changed,message=result.message;
  if(result.cast){
    const proof=fundamentalPracticeProof(next,facts,action);
    if(proof.changed){changed=true;message+=" "+proof.message;next={...next,fundamentalAdmission:proof.record};}
    const exam=semesterExamPracticeAction(next.semesterMagicExam,facts,action);
    if(exam.changed){changed=true;message+=" Prova semestral prática registrada: "+exam.record.proofs.length+"/3.";next={...next,semesterMagicExam:exam.record};}
  }
  return {...result,changed,message,progress:next};
}

export function applyContactAction(progress,facts,action){
 const p=normalizeNarrativeProgress(progress,facts),result=action?.type==="social-answer"?contactMemoryAction(p.contacts,facts,action):meetContact(p.contacts,facts,action);
 return {...result,progress:result.changed?{...p,contacts:result.contacts}:p};
}

export function applyFieldNotesAction(progress,facts,action){
 const p=normalizeNarrativeProgress(progress,facts),result=fieldNotesAction(p.fieldNotes,p.guardian,p.research,facts,action);
 return {...result,progress:result.changed?{...p,fieldNotes:result.record}:p};
}
