import {attachReplicaBench} from "./runic-replicas.js";
import {classroomDesk,deskPose,nextMeeting} from "./classroom-desk.js";
import {estimateMeshGeometryBytes} from "./geometry-telemetry.js";
import {FORBIDDEN_SECTOR,FORBIDDEN_ROOM,FORBIDDEN_GHOST,FORBIDDEN_IDS,eligibleForbidden,forbiddenNote,forbiddenAction,forbiddenHeight,inForbidden,detectedByPatrol,mountForbiddenLibrary} from "./forbidden-library.js";
import {DETENTION_ROOM,DETENTION_SECTOR,DETENTION_SUPERVISOR,DETENTION_SUPERVISOR_POINT,emptyDetention,restoreDetention,detentionCoherent,detentionView,detentionSummary,currentDetention,assignDetentionRecord,detentionAction,detentionTaskActor} from "./detention.js";
import {mountDetentionWorld} from "./detention-world.js";
import {DEFAULT_PLAYER_NAME,PLAYER_PORTRAIT,restorePlayerName,mountPlayerNameDialog} from "./player-profile.js";
import {lumenDarkArea,createSustainedLumen} from "./lumen-orb.js";
import {DISSIPATIO_LIBRARY_SECTOR,dissipatioLibraryLayout,dissipatioLibraryAction,mountDissipatioLibrary} from "./dissipatio-ambient.js";
import {semesterExamView,semesterExamTeacherAction,semesterExamGrade} from "./year1-semester-exams.js";
import {createDissipatioSelection} from "./defense-dissipatio-foundation.js";
import {fundamentalTeacherOffer,fundamentalTeacherAction,fundamentalAdmitted} from "./fundamental-admission.js";
import {yearEncounterOffer,yearEncounterAction,yearEncounterTeacherFocus} from "./year1-encounters.js";
import {mountScenicGround} from "./scenic-ground.js";
import {createFloatingCandles} from "./floating-candles.js";
import {scaleCast,canReviewForm} from "./scales/rehearsal.js";
import {galleryHeight} from "./scales/fundamental.js";
import {mountStudentMotion} from "./diorama-motion.js";
import {creatureEncounterEligible,creatureEncounterStage,creatureEncounterAction,corujalumeEligible,corujalumeStage,corujalumeAction,pirilampoEligible,pirilampoStage,pirilampoAction,raposaEligible,raposaStage,raposaAction} from "./creature-encounter.js";
import {mountLumifelisEncounter,mountPirilampoEncounter,mountRaposaEncounter} from "./creature-encounter-world.js";
import {REFLECTION_ACTORS,reflectionReady,reflectionAction} from "./journey-reflection.js";
import {competencyGuideReady,competencyGuideLayout,competencyGuideAction} from "./competency-guide.js";
import {mountCompetencyGuide} from "./competency-guide-world.js";
import {fragmentsEligible,fragmentTarget,fragmentAction} from "./field-notes.js";
import {finalRuneReviewAction,runeReviewEligible,runeReviewDone} from "./rune-translation.js";
import {atriumGuideLeg} from "./lote8-atrium-guide.js";
import {applyCreatureStudyAction,creatureStudyAuthorized} from "./creature-study.js";
import {mountCreatureStudy} from "./creature-study-world.js";
import {CORRECTION_SECTOR,correctionEligible,correctionTeacherReady,correctionDone,correctionLayout,correctionAction} from "./lote8-year1-mission-rune-correction.js";
import {mountRuneCorrection} from "./lote8-rune-correction-world.js";
import {correctionControls} from "./lote8-rune-correction-ui.js";
import {facultyMealActive} from "./lote8-faculty-banquet.js";
import {historyReviewAction,historyReviewLayout,reviewEligible} from "./lote8-year1-mission-history-review.js";
import {mountHistoryReview} from "./lote8-history-review-world.js";
import {CARE_SECTOR,CARE_ACTOR_ID,careAction,infirmaryCareLayout} from "./infirmary-care.js";
import {mountInfirmaryCare} from "./infirmary-care-world.js";
import {archiveAction,archiveLayout,archiveEligible} from "./lote8-year1-mission-archive.js";
import {mountArchiveWorld} from "./lote8-archive-world.js";
import {WING_TRIAL_ACTOR,wingTrialEligible,wingTrialLayout,mountWingTrial} from "./lote8-wing-trial.js";
import {BOOK_TRIAL_ACTOR,bookTrialEligible,bookTrialLayout,mountBookTrial} from "./lote8-book-trial.js";
import {CLUB_REFERENCE_STATION,CLUB_COOP_ACTORS} from "./club-coop-layout.js";
import {coopEligible,coopDone,coopPeerAtStation,coopAction,coopRelationship} from "./lote8-year1-mission-coop.js";
import {mountClubCoop} from "./lote8-club-coop-world.js";
import {clubCoopControls} from "./lote8-club-coop-ui.js";
import {CONTRADICTION_ACTORS,PORTRAIT_SOURCE,portraitsAction} from "./lote8-year1-mission-portraits.js";
import {portraitAccountControls} from "./lote8-portrait-accounts-ui.js";
import {exteriorLinkByActor,exteriorLinkAuthorized,exteriorLinkNear,exteriorLinkCrossing,exteriorLinkContact} from "./exterior-link-routes.js";
import {PATROL_BOARD,PATROL_SECTOR,PATROL_WAIT,PATROL_MENTOR,patrolEligible,patrolDone,patrolAction,patrolBoardActor} from "./lote8-year1-mission-patrol.js";
import {patrolControls} from "./lote8-patrol-ui.js";
import {VOICE_GHOST,VOICE_SOURCE,ghostVoiceAction} from "./lote8-year1-mission-ghost-voice.js";
import {voiceControls} from "./lote8-ghost-voice-ui.js";
import {applyDefenseContinuationAction,DEFENSE_CONTINUATION_IDS} from "./defense-continuation.js";
import {trainingPulseLayout,mountTrainingPulse,PULSE_ACTOR} from "./lote8-training-pulse.js";
import {normalizePlayerVitals,applyDamageToVitals,applyHealToVitals,applyCommittedGameplayDamage,recoveryDestination,finalizeRecovery} from "./lote8-health-recovery.js";
import {mountHealthRecoveryOverlay} from "./ui/lote8-health-recovery.js";
import {maintenanceLicenseEligible,maintenanceLicenseAction,hasMaintenanceLicense} from "./maintenance-license.js";
import {serviceRoutesFor,serviceStaffById,serviceGreeting,serviceTreatment} from "./service-staff.js";
import {herbariumActors,herbariumAction} from "./lote8-year1-mission-herbarium.js";
import {herbariumControls} from "./lote8-herbarium-ui.js";
import {arrivalLumenContext,planArrivalLumenCommit,arrivalLumenObjective} from "./arrival-lumen.js";
import {mountArrivalLumenDemo} from "./arrival-lumen-demo.js";
import {mountArrivalLumenLesson} from "./ui/arrival-lumen-lesson.js";
import {mountPracticeChallenge} from "./ui/practice-challenge-ui.js";
import {castleMagicAction,castleMagicTarget} from "./castle-magic-progress.js";
import {mountCastleMagic} from "./castle-magic-world.js";
import {HOUSE_PORTALS,housePortalByHouse,housePortalById,housePortalAvailable,housePortalAtlasEntries,paintHousePortalPins,syncHousePortalLegend} from "./house-portals.js";
import {trailAction,trailActors,paintTrailAtlas,counselAction} from "./lote8-year1-mission-trail.js";
import {mountTrailLandmarks} from "./lote8-trail-world.js";
import {mountLanternGlass} from "./audit-lantern-glass.js";
import {citizenBodyBlocksStep} from "./audit-citizen-contact.js";
import {resolveRenderPolicy,QUALITY_DPR} from "./audit-render-policy.js";
import {contextualActor,registrationNeedsLumen} from "./audit-interactions.js";
import {nextSectorEdge,findGuidePath,paintGuidePath,clearGuideSegment} from "./mission-guidance.js";
import {buildCastleMasterplan} from "./castle-masterplan.js";
import {createFrameWindow,setUiText,setUiDisplay,setUiHidden,setUiAttribute,gaitRate,settleTravelYaw} from "./lote8-frame-care.js";
import {ATRIUM_BACKUP_FALLBACK,canUseAtriumFirstRoute,isAtriumRuntimeApproach,atriumFirstLocation,atriumFirstHeight,atriumDoorAvailable,atriumRuntimeStep,makeAtriumRuntimeSave,recoverAtriumRuntimeSave,isAtriumReturnValid,atriumPhysicalMaxLevel,atriumReturnTarget,isAtriumReturnAnchor,atriumRuntimeSaveFields,atriumRuntimeRecord,atriumReturnSaveFields,isAtriumPortableRecordValid} from "./lote8-atrium-runtime.js";
import {attachGhostSector} from "./lote8-ghost-runtime.js";
import {observeGhost,GHOST_CATALOG} from "./lote8-ghost-canon.js";
import {calibrateCourtyardSurface} from "./court-surface-calibration.js";
import {RESERVE_ATLAS} from "./garden-reserve-plan.js";
import {CORUJAL_ID,CORUJAL_LABEL,CORUJAL_PARENT,CORUJAL_LINK,corujalPlan,corujalHeight,corujalBlocked,corujalLocation,canEnterCorujal,canRestoreCorujalPosition,makeCorujal,mountCorujalPortal} from "./corujal.js";
import {stripMentorDais} from "./mentor-grounding.js";
import {outdoorDistricts,districtById,districtByGate,districtAuthorized,districtBlocked,districtLocation,districtLockReason,makeOutdoorDistrict} from "./outdoor-districts.js";
import {CEREMONY_ID,CEREMONY_LABEL,CEREMONY_HOUSES,emptyCeremonyProgress,normalizeCeremonyProgress,canEnterCeremony,nextCeremonyQuestion,answerCeremony,canChooseCeremonyHouse} from "./ceremony-state.js";
import {ceremonyPlan,ceremonyBlocked,ceremonyLocation,canRestoreCeremonyPosition,makeCeremonyRoom} from "./ceremony-room.js";
import {quickSpellByKey,learnedQuickSpells} from "./quick-spells.js";
import {mountQuickSpells} from "./ui/quick-spells-ui.js";
import {CLOISTER_ID,cloisterGate,cloisterReturn,cloisterCourtSpawn,cloisterSpawn,cloisterActors,cloisterPlan,cloisterLocation,cloisterBlocked,cloisterAuthorized,makeCloisterCourt,cloisterPopulationRoutes} from "./cloister-court.js";
import {ARRIVAL_EXTENSION_BOUNDS,ARRIVAL_EXTENSION_LABELS,extendArrivalCourtyard,arrivalCourtLocation} from "./arrival-court-plan.js";
import {createArrivalExtensionController} from "./arrival-court-extension.js";
import {gardenExpansion,gardenExpansionAtlas,gardenRearBridges} from "./garden-expansion.js";
import {updateMasterAtlas} from "./ui/castle-master-atlas.js";
import {recordedAtlasDiscoveries,paintLockedAtlasVeil,paintAtlasDiscoveryPins,syncLote8VerticalAtlas} from "./ui/lote8-atlas.js";
import {paintAtlasPaper,paintAtlasCompass,paintAtlasLabels,mountAtlasCartography,mountAtlasGestures,atlasZoomAround} from "./ui/atlas-cartography.js";
import "./ui/atlas-cartography.css";
import {grandStairHeight,grandStairLandingAvailable,grandStairReturn,stairFlightAt} from "./grand-staircase.js";
import {nearestVisibleClue,safeReturnTrail,createTemporusTrailHint} from "./temporus-guidance.js";
import {citizenGreeting,citizenMemoryGreeting,socialActorNearby} from "./school-conversations.js";
import {contactConversation} from "./social-progress.js";
import {PRACTICE_STATIONS} from "./practice-progress.js";
import {mountPracticeStations} from "./practice-stations.js";
import {createLote8CastPresentation,createLote8MagicLightPool} from "./lote8-magic-effects.js";
import {magicLightExperimentPolicy,createMagicMaterialCapacityController,clearMagicLightPool} from "./magic-light-experiment.js";
import {planLote8Magic,canPresentLote8Magic} from "./lote8-magic-intent.js";
import {mountLote8MagicRuntime} from "./cutscenes/lote8-magic-runtime.js";
import {RESEARCH_RUNES} from "./research-data.js";
import "./ui/cast-presentation.css";
import { makeCourtyardFacade } from "./courtyard-facade.js";
import { makeCastleExterior } from "./castle-exterior.js";
import "./ui/castle-panorama.css";
import {createTemporusFollower} from "./temporus-follower.js";
import {TEMPORUS_ENCOUNTER,temporusEligible,restoreTemporusBond,canBondTemporus,findNearbyCharacter,createTemporusSniffHint} from "./temporus-quest.js";
import { cameraHalfHeight, mountCameraControls, mountLote8CameraMenu } from "./camera-controls.js";
import { makeLote8Camera, nearCameraZone } from "./lote8-camera.js";
import {ATRIUM_NEAR_PROFILE,atriumGroundNearZone} from "./lote8-atrium-near.js";
import {panoramaProfile,panoramaHalfHeight,capturePanoramaPose,applyPanoramaPose,restorePanoramaPose} from "./lote8-camera-panorama.js";
import "./ui/camera-controls.css";
import "./ui/technical-hud.css";
import {mountAmbientSettings} from "./ui/ambient-settings.js";
import {mountTechnicalHud} from "./ui/technical-hud.js";
import {mountPremiumDiary,mountPremiumSpeaker} from "./ui/premium-hud.js";
import "./ui/premium-hud.css";
mountTechnicalHud(document,{clearInput:()=>{clearDirectionalInput();if(!storyPanel.classList.contains("is-collapsed"))setStoryCollapsed(true);if(!todayPanel.hidden){todayPanel.hidden=true;todayToggle.setAttribute("aria-expanded","false");}}});
import { mountJourney } from "./journey.js";
import { mountGrimoire } from "./ui/grimoire.js";
import {academicById,academicPlan,academicArrivalPosition,academicBlocked,academicLocation,academicRouteChoices,canAccessAcademicSector,canAccessAcademicRoom,canRestoreAcademicPosition,makeAcademicSector} from "./academic-sectors.js";
import {emptyAcademicAccess,normalizeAcademicAccess,academicStateFor,grantAcademicAccess} from "./academic-access.js";
import {houseResidences,residenceById,residencePlan,residenceBlocked,residenceLocation,makeHouseResidence,
  canEnterResidence,canUseResidenceBed,residenceInteractions} from "./house-residence.js";
import {residenceWings,wingById,wingAssignmentAllowed,canEnterPrivateWing} from "./residence-wings.js";
import {createResidencePoseRig,residencePoseTarget,canStartResidencePose} from "./residence-pose.js";
import {publicSeatTarget,canStartPublicSeat,seatActors} from "./public-seats.js";
import {postArrivalObjective} from "./arrival-objective.js";
import {calendarProgressValid,calendarAction,academicPeriodStatus,academicRestStatus,calendarForNightStart,advanceAcademicExploration} from "./lote8-calendar.js";
import {applyVisualRhythmAction,visualRhythmAuthorized} from "./visual-rhythm-practice.js";
import {mountVisualRhythm} from "./visual-rhythm-world.js";
import {applyHistoryStudyAction,historyStudyAuthorized} from "./history-study.js";
import {mountHistoryStudy} from "./history-study-world.js";
import {applyHerbologyAction,herbologyLayout,herbologyActors,herbologyPracticeView,herbologyPracticeAuthorized} from "./herbology-practice.js";
import {applyAstronomyAction,astronomyPracticeAuthorized} from "./astronomy-practice.js";
import {mountAstronomyPractice} from "./astronomy-practice-world.js";
import { arrivalComplete, endDayStatus, nextScheduleBlock, nextArrivalDay, normalizeBlockMinute, addBlockMinutes, formatGameTime, advanceExplorationClock } from "./school-day.js";
import {applyPotionLabAction,potionPracticeAuthorized,activePotionPracticeView,POTION_LESSON_ID,POTION_MEASURES_ID,POTION_IDENTIFY_ID,POTION_LAVENDER_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID} from "./potion-lab.js";
import {applyTransfigurationAction,transfigurationPracticeAuthorized} from "./transfiguration-practice.js";
import {mountPotionLab} from "./potion-lab-world.js";
import {applyDefensePracticeAction,defensePracticeAuthorized,recoverDefenseTheory} from "./defense-practice.js";
import {mountDefensePractice} from "./defense-practice-world.js";
import {mountDefensePracticeUI} from "./ui/defense-practice-ui.js";
import {LESSONS,emptyLessonProgress,normalizeLessonProgress,completedLessons,isValidLessonProgress,lessonRecord} from "./lesson-engine.js";
import {mountLessonUI} from "./ui/lesson-ui.js";
import {emptyNarrativeProgress,normalizeNarrativeProgress,narrativeProgressCoherent,narrativeFacts,narrativeView,guardianChoices,guardianAction,applyResearchAction,applyBotanyAction,applyHistoryInvestigationAction,applyRunicReviewAction,applyTranslationAction,applyCastleReviewAction,applyFoundationAssessmentAction,applyPracticeAction,applyContactAction,applyFieldNotesAction} from "./narrative-engine.js";
import {researchAuthorizationChoices,runeActorAvailable,researchSpellForActor} from "./research-engine.js";
import {mountResearchGlyphs} from "./research-world.js";
import {mountNarrativeUI} from "./ui/narrative-ui.js";
import {notebookEligible,notebookAction,notebookDone,notebookView} from "./lote8-year1-mission-notebook.js";
import {notebookControls} from "./lote8-year1-mission-notebook-ui.js";
import {emptyCampaignProgress,normalizeCampaignProgress,isCampaignProgressValid,createCampaignSession} from "./lote8-campaign.js";
import { mountHallExploration, readDiscoveryItems } from "./exploration.js";
import {mountSchoolPopulation,academicPopulationRoutes,RESIDENCE_POPULATION_ROUTES,GARDEN_TEACHING_ROUTES,YEAR1_TEACHING_SITES,schoolClock,scheduledTeachingSite} from "./school-population.js";
import { SectorManager } from "./sector-manager.js";
import { stops, errands, plan, blocked, makeHall, hallDialogue, hallLocation, wingRooms, hallPlanWithPassage } from "./reception.js";
import {PORTRAIT_PASSAGE,passageActors,portraitPassageAction,eligiblePortraitPassage} from "./portrait-passage-state.js";
import { gardenPlan, greenhouses, greenhousePlanters, bridges, gardenBlocked, gardenLocation, gardenGate, gardenReturn, gardenActors, gardenSpawn, gardenCourtSpawn, gardenGatewayColliders, recoverGardenGatewayPosition, makeGardenGateway, makeGreenhouseGarden } from "./greenhouse-garden.js";
import "@babylonjs/loaders/glTF";
import { mountAfterCourtyardCutscene } from "./cutscenes/after-courtyard.js";
import { mountCornerHud } from "./ui/corner-hud.js";
import { createSchoolEventEngine } from "./school-events.js";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader.js";
import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  Matrix, Mesh, MeshBuilder, PBRMaterial, PointLight, Scene, ShadowGenerator, TransformNode, Vector3,
  ImageProcessingConfiguration, ParticleSystem, DynamicTexture, Texture
} from "@babylonjs/core";


const statusElement = document.getElementById("status");
let hasFatalError = false;
function setStatus(message) {
  if (!hasFatalError && statusElement) statusElement.textContent = message;
}
function setFatalError(error, context = "Falha inesperada no Aurora RPG") {
  if (hasFatalError) return;
  hasFatalError = true;
  const detail = error?.message || String(error);
  const response = error?.response;
  const url = error?.url || window.location.href;
  const http = error?.status ?? response?.status ?? "não aplicável";
  const contentType = response?.headers?.get?.("content-type") || "não disponível";
  const message = context + "\n" + detail + "\nURL: " + url + "\nHTTP: " + http + "\nContent-Type: " + contentType;
  if (statusElement) {
    statusElement.textContent = message;
    statusElement.classList.add("is-error");
    statusElement.setAttribute("role", "alert");
    statusElement.setAttribute("aria-live", "assertive");
  }
  console.error("[Aurora fatal]", context, error);
}

function detectTouchDevice({ userAgent = "", platform = "", maxTouchPoints = 0, coarsePointer = false } = {}) {
  const iPadDesktopUA = platform === "MacIntel" && maxTouchPoints > 1;
  const coarseTouch = maxTouchPoints > 0 && coarsePointer;
  return /Mobi|iPhone|iPad|Android/i.test(userAgent) || iPadDesktopUA || coarseTouch;
}
const isTouchDevice = detectTouchDevice({
  userAgent: navigator.userAgent || "",
  platform: navigator.platform || "",
  maxTouchPoints: navigator.maxTouchPoints || 0,
  coarsePointer: window.matchMedia?.("(pointer: coarse)").matches === true
});
const quality = document.getElementById("quality");
const qualityStatus = document.getElementById("qualityStatus");
let pendingQuality = quality?.value || "auto";
let rendererReady = false;
function probeSoftwareRenderer() {
  let gl = null;
  try {
    const probeCanvas = document.createElement("canvas");
    gl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|software rasterizer/i.test(renderer);
  } catch {
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return false;
  }
}
const softwareRendererHint = probeSoftwareRenderer();
let softwareRendererDetected = softwareRendererHint;
let integratedGpuDetected = false;
let rendererInfoUnavailable = false;
let detectedRendererName = "";
let activeQualityPreset = "balanced";
const isLowHeadroomRenderer = rendererName => /Intel[^\n]*(?:UHD Graphics 620|HD Graphics 5\d\d|HD Graphics 6\d\d)/i.test(String(rendererName || ""));
window.__auroraDetectIntegratedGpu = isLowHeadroomRenderer;
let autoQualityDowngraded = false;
let emergencyRenderScale = false;
function qualityLabel(mode) {
  const selected = renderPolicy(mode).preset;
  return selected === "low" ? "Baixa" : (selected === "high" ? "Alta" : "Equilibrada");
}
quality?.addEventListener("change", () => {
  pendingQuality = quality.value;
  if(pendingQuality!=="auto"){emergencyRenderScale=false;autoQualityDowngraded=false;}
  if (qualityStatus) qualityStatus.textContent = qualityLabel(pendingQuality);
  if (rendererReady) setQuality(pendingQuality);
});
const canvas = document.getElementById("renderCanvas");
const isMobile = isTouchDevice;
let engine;
try {
  // SwiftShader's multisample path is disproportionately expensive. Detect it
  // before creating the gameplay context so software fallback starts without MSAA.
  engine = new Engine(canvas, !isMobile && !softwareRendererHint, {
    antialias: !isMobile && !softwareRendererHint,
    preserveDrawingBuffer: false,
    stencil: false,
    adaptToDeviceRatio: false,
    powerPreference: "high-performance"
  });
} catch (error) {
  setFatalError(error, "Falha ao inicializar WebGL / Babylon Engine");
  throw error;
}
const DPR_CAPS = QUALITY_DPR;
function renderPolicy(mode){
  return resolveRenderPolicy({mode,mobile:isMobile,software:softwareRendererDetected,integrated:integratedGpuDetected,unknown:rendererInfoUnavailable,downgraded:autoQualityDowngraded,emergency:emergencyRenderScale,deviceDpr:window.devicePixelRatio||1});
}
window.__auroraRenderPolicy=()=>renderPolicy(pendingQuality);
function applyRenderScale(mode) {
  const {effectiveDpr}=renderPolicy(mode);
  engine.setHardwareScalingLevel(1 / effectiveDpr);
}


const scene = new Scene(engine);
const scenicGround=mountScenicGround(scene);
scenicGround.set("court",ARRIVAL_EXTENSION_BOUNDS);
const floatingCandles=createFloatingCandles(scene);
scene.clearColor = new Color4(0.075, 0.13, 0.18, 1);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0038;
scene.fogColor = new Color3(0.10, 0.18, 0.24);
scene.collisionsEnabled = false;

const HERBARIUM_ACTORS=herbariumActors(greenhousePlanters,gardenBlocked);
const HERBOLOGY_LAYOUT=herbologyLayout(greenhousePlanters,gardenBlocked);
const camera = new ArcRotateCamera("isometric-camera", Math.PI / 2 - 0.16, 0.94, 22, new Vector3(0, 2.75, 4.5), scene);
camera.mode = ArcRotateCamera.ORTHOGRAPHIC_CAMERA;
camera.inputs.clear();
// This scene uses four explicit 90-degree camera viewpoints. Keep azimuth
// unrestricted; beta remains constrained separately to preserve the 3/4 view.
camera.lowerAlphaLimit = null;
camera.upperAlphaLimit = null;
camera.inertialAlphaOffset = 0;
camera.lowerBetaLimit = 0.82;
camera.upperBetaLimit = 1.08;
let interiorCamera=false;
let cameraZoomScale=1;
let panoramaMode=null;
let hybridCamera=null,hybridCameraMenu=null,magicReviewRuntime=null;
const setOrtho = () => {
  if(magicReviewRuntime?.active){magicReviewRuntime.resize();return;}
  // Match the visible canvas, not an earlier render buffer. Native evidence
  // and orientation changes can resize the backing buffer between RAFs.
  const aspect = canvas.clientWidth>0&&canvas.clientHeight>0
    ? canvas.clientWidth/canvas.clientHeight
    : engine.getRenderWidth()/Math.max(1,engine.getRenderHeight());
  if(hybridCamera?.ownsProjection){
    // During projection blending preserve the vertical framing while matching
    // the *current* aspect, even when the viewport changes mid-transition.
    if(camera.mode===ArcRotateCamera.ORTHOGRAPHIC_CAMERA&&Number.isFinite(camera.orthoTop)){
      camera.orthoRight=camera.orthoTop*aspect;
      camera.orthoLeft=-camera.orthoRight;
    }
    return;
  }
  const halfH = panoramaMode
    ? panoramaHalfHeight(panoramaMode.profile,aspect)
    : cameraHalfHeight(aspect,interiorCamera,cameraZoomScale);
  camera.orthoTop = halfH;
  camera.orthoBottom = -halfH;
  camera.orthoLeft = -halfH * aspect;
  camera.orthoRight = halfH * aspect;
};
setOrtho();
// Babylon emits this synchronously for actual resolution changes, including
// adaptive scale, native evidence frames and orientation. No per-frame DOM poll.
engine.onResizeObservable.add(setOrtho);
const cameraGestureControls=mountCameraControls({
  nearActive:()=>hybridCamera?.near===true,onNearZoom:value=>hybridCamera?.setZoom(value),onLook:(dx,dy)=>hybridCamera?.look(dx,dy),
  canvas,button:document.getElementById("cameraZoom"),
  zeroReserved:()=>quickSpellState().registered,
  allow:()=>!panoramaMode&&!magicReviewRuntime?.active&&!document.querySelector("dialog[open],#aurora-after-courtyard")&&document.getElementById("storyDialog")?.style.display!=="block",
  onZoom:value=>{cameraZoomScale=value;setOrtho();}
});

scene.ambientColor = new Color3(0.15, 0.22, 0.26);
const skyFill = new HemisphericLight("sky-fill", new Vector3(0.1, 1, -0.15), scene);
skyFill.intensity = .94;
skyFill.diffuse = new Color3(0.38, 0.56, 0.76);
skyFill.groundColor = new Color3(0.045, 0.108, 0.13);
const sun = new DirectionalLight("autumn-twilight", new Vector3(-0.48, -1, 0.32), scene);
sun.position = new Vector3(-12, 9, -8);
sun.diffuse = new Color3(0.84, 0.79, 0.69);
sun.intensity = .72;
// WebKit can reject the PCF sampler array at shader compilation. Keep baked AO and contact shadows there.
const useShadowMap = !(/AppleWebKit/i.test(navigator.userAgent) && !/Chrome\/|Chromium\//i.test(navigator.userAgent));
const shadows = new ShadowGenerator(512, sun);
if (engine.webGLVersion >= 2) {
  shadows.usePercentageCloserFiltering = true;
  shadows.filteringQuality = ShadowGenerator.QUALITY_LOW;
} else {
  shadows.usePoissonSampling = true;
}
scene.imageProcessingConfiguration.toneMappingEnabled = true;
scene.imageProcessingConfiguration.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
scene.imageProcessingConfiguration.exposure = 1.08;
scene.imageProcessingConfiguration.contrast = 1.12;

function material(name, color, roughness = 0.9, metallic = 0) {
  const m = new PBRMaterial(name, scene);
  m.albedoColor = Color3.FromHexString(color);
  m.roughness = roughness;
  m.metallic = metallic;
  return m;
}
const mats = {
  stone: material("courtyard-stone", "#555d58"),
  wall: material("academy-limestone", "#c7bba7"),
  roof: material("slate-roof", "#46596c"),
  trim: material("warm-trim", "#c6a66e", 0.48, 0.22),
  glass: material("blue-glass", "#83b7c4", 0.22, 0.18),
  grass: material("moss-grass", "#263f32"),
  wood: material("wood", "#624c3e"),
  robe: material("student-robe", "#237477"),
  warmTone: material("warm-tone", "#d4a587"),
  hair: material("hair", "#9a5737"),
  path: material("slate-path", "#4b5558", 0.82),
  darkMetal: material("dark-iron", "#293b49", 0.42, 0.68),
  warmGlow: material("warm-lantern-glass", "#f5b85b", 0.24, 0.08)
};

// Poly Haven CC0 albedo maps are local build assets. These are applied only to
// the reusable procedural modular kit; Blender's AO-baked GLB materials remain untouched.
const localKitTextures = [
  [mats.roof, "/assets/materials/slate-stone.webp", 2, 2],
  [mats.grass, "/assets/materials/moss-ground.webp", 3, 3],
  [mats.wood, "/assets/materials/weathered-wood.webp", 2, 2],
  [mats.trim, "/assets/materials/aged-brass.webp", 2, 2]
];
for (const [target, url, uScale, vScale] of localKitTextures) {
  const texture = new Texture(url, scene, false, false, Texture.TRILINEAR_SAMPLINGMODE);
  texture.wrapU = Texture.WRAP_ADDRESSMODE; texture.wrapV = Texture.WRAP_ADDRESSMODE;
  texture.uScale = uScale; texture.vScale = vScale; texture.gammaSpace = true;
  target.albedoTexture = texture;
}

function add(mesh, mat, cast = true, collision = true) {
  mesh.material = mat;
  mesh.checkCollisions = collision;
  mesh.receiveShadows = useShadowMap;
  if (cast && shadows) shadows.addShadowCaster(mesh);
  return mesh;
}
add(MeshBuilder.CreateGround("courtyard-ground", { width: 42, height: 34, subdivisions: 1 }, scene), mats.grass, false, false);

function box(name, w, h, d, x, y, z, mat, collision = true) {
  const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  mesh.position.set(x, y, z);
  return add(mesh, mat, true, collision);
}
function tree(x, z, scale = 1) {
  const trunk = MeshBuilder.CreateCylinder("pine-trunk", { height: 1.2 * scale, diameter: 0.34 * scale }, scene);
  trunk.position.set(x, 0.6 * scale, z);
  add(trunk, mats.wood, true, true);
  for (let i = 0; i < 3; i++) {
    const crown = MeshBuilder.CreateCylinder("pine-crown", {
      height: 2 * scale, diameterTop: 0, diameterBottom: (2 - i * 0.35) * scale, tessellation: 7
    }, scene);
    crown.position.set(x, (1.35 + i * 0.65) * scale, z);
    add(crown, mats.grass, true, false);
  }
}
function building(x, z, w, d, tower = false) {
  box("academy-wing", w, 3.8, d, x, 1.9, z, mats.wall, true);
  const roofA = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofA.position.set(x, 4, z - d / 4);
  roofA.rotation.x = -0.56;
  add(roofA, mats.roof, true, false);
  const roofB = MeshBuilder.CreateBox("roof-slope", { width: w + 0.6, height: 0.22, depth: d / 2 + 0.45 }, scene);
  roofB.position.set(x, 4, z + d / 4);
  roofB.rotation.x = 0.56;
  add(roofB, mats.roof, true, false);
  box("ridge", w + 0.8, 0.24, 0.28, x, 4.62, z, mats.trim, false);
  for (const side of [-1, 1]) {
    for (const offset of [-w * 0.28, 0, w * 0.28]) {
      box("window-frame", 0.95, 1.18, 0.12, x + offset, 2.2, z + side * (d / 2 + 0.07), mats.trim, false);
      box("window-glass", 0.72, 0.94, 0.08, x + offset, 2.2, z + side * (d / 2 + 0.14), mats.glass, false);
    }
  }
  if (tower) {
    const shaft = MeshBuilder.CreateCylinder("academy-tower", { height: 6.2, diameter: 2.2, tessellation: 8 }, scene);
    shaft.position.set(x + w * 0.32, 4.9, z);
    add(shaft, mats.wall, true, true);
    const cap = MeshBuilder.CreateCylinder("tower-spire", { height: 2.4, diameterTop: 0, diameterBottom: 2.8, tessellation: 8 }, scene);
    cap.position.set(x + w * 0.32, 9.2, z);
    add(cap, mats.roof, true, false);
  }
}
building(-7, -8, 8, 5, true);
building(7, -8, 8, 5, false);
for (let x = -12; x <= 12; x += 3) {
  tree(x, -12, 0.9);
  tree(x, 11, 1);
}
for (let z = -6; z <= 7; z += 3) box("stone-path", 5.4, 0.12, 2.8, 0, 0.02, z, mats.stone, false);
for (const x of [-9, -5, 5, 9]) {
  const pole = MeshBuilder.CreateCylinder("lantern-post", { height: 2.6, diameter: 0.12 }, scene);
  pole.position.set(x, 1.3, -1);
  add(pole, mats.trim, true, true);
  const glow = MeshBuilder.CreateBox("lantern-glow", { size: 0.48 }, scene);
  glow.position.set(x, 2.65, -1);
  add(glow, mats.warmGlow, false, false);
  const cap = MeshBuilder.CreateCylinder("lantern-cap", { height: 0.22, diameterTop: 0.28, diameterBottom: 0.62, tessellation: 6 }, scene);
  cap.position.set(x, 2.98, -1); add(cap, mats.darkMetal, true, false);
  const foot = MeshBuilder.CreateCylinder("lantern-foot", { height: 0.2, diameter: 0.42, tessellation: 8 }, scene);
  foot.position.set(x, 0.12, -1); add(foot, mats.darkMetal, true, false);
}


// Main gate and fountain landmark: readable silhouettes in the blockout.
for (const x of [-2.1, 2.1]) {
  box("entrance-pillar", 0.72, 3.8, 0.82, x, 1.9, -5.2, mats.wall, true);
  box("entrance-capital", 0.98, 0.24, 1.02, x, 3.92, -5.2, mats.trim, false);
}
box("entrance-lintel", 4.9, 0.58, 0.9, 0, 4.18, -5.2, mats.roof, false);
box("entrance-crest", 1.05, 0.82, 0.16, 0, 4.82, -5.68, mats.trim, false);
const fountainBase = MeshBuilder.CreateCylinder("fountain-basin", {
  height: 0.48, diameter: 3.2, tessellation: 12
}, scene);
fountainBase.position.set(0, 0.34, 2.3);
add(fountainBase, mats.stone, true, true);
const fountainStem = MeshBuilder.CreateCylinder("fountain-stem", {
  height: 0.9, diameter: 0.72, tessellation: 10
}, scene);
fountainStem.position.set(0, 0.98, 2.3);
add(fountainStem, mats.trim, true, true);
const fountainCrystal = MeshBuilder.CreateCylinder("fountain-crystal", {
  height: 0.9, diameterTop: 0, diameterBottom: 0.9, tessellation: 6
}, scene);
fountainCrystal.position.set(0, 1.85, 2.3);
add(fountainCrystal, mats.glass, true, false);

const blockoutMeshes = [...scene.meshes];

// Low-cost local particle systems: amber leaves and a few warm fireflies.
const particleTexture = new DynamicTexture("aurora-particle-texture", { width: 32, height: 32 }, scene, false);
const particleContext = particleTexture.getContext();
particleContext.clearRect(0, 0, 32, 32);
const particleGradient = particleContext.createRadialGradient(16, 16, 1, 16, 16, 15);
particleGradient.addColorStop(0, "rgba(255,255,255,1)");
particleGradient.addColorStop(1, "rgba(255,255,255,0)");
particleContext.fillStyle = particleGradient;
particleContext.fillRect(0, 0, 32, 32);
particleTexture.update(false);
const autumnLeaves = new ParticleSystem("autumn-golden-leaves", 36, scene);
autumnLeaves.particleTexture = particleTexture;
autumnLeaves.emitter = new Vector3(0, 5.8, 0);
autumnLeaves.minEmitBox = new Vector3(-19, 0, -14);
autumnLeaves.maxEmitBox = new Vector3(19, 0, 14);
autumnLeaves.color1 = new Color4(0.88, 0.58, 0.18, 0.92);
autumnLeaves.color2 = new Color4(0.98, 0.76, 0.34, 0.82);
autumnLeaves.colorDead = new Color4(0.38, 0.24, 0.10, 0);
autumnLeaves.minSize = 0.035; autumnLeaves.maxSize = 0.085;
autumnLeaves.minLifeTime = 5; autumnLeaves.maxLifeTime = 9;
autumnLeaves.emitRate = 8;
autumnLeaves.direction1 = new Vector3(-0.35, -0.65, -0.18);
autumnLeaves.direction2 = new Vector3(0.35, -0.25, 0.18);
autumnLeaves.gravity = new Vector3(0, -0.12, 0);
autumnLeaves.minEmitPower = 0.15; autumnLeaves.maxEmitPower = 0.32;
autumnLeaves.blendMode = ParticleSystem.BLENDMODE_STANDARD;
autumnLeaves.start();
const warmFireflies = new ParticleSystem("warm-fireflies", 12, scene);
warmFireflies.particleTexture = particleTexture;
warmFireflies.emitter = new Vector3(0, 1.8, 0);
warmFireflies.minEmitBox = new Vector3(-14, 0, -10);
warmFireflies.maxEmitBox = new Vector3(14, 3, 10);
warmFireflies.color1 = new Color4(1, 0.72, 0.30, 0.9);
warmFireflies.color2 = new Color4(1, 0.88, 0.56, 0.75);
warmFireflies.colorDead = new Color4(1, 0.6, 0.2, 0);
warmFireflies.minSize = 0.025; warmFireflies.maxSize = 0.055;
warmFireflies.minLifeTime = 2; warmFireflies.maxLifeTime = 4;
warmFireflies.emitRate = 2;
warmFireflies.direction1 = new Vector3(-0.08, 0.02, -0.08);
warmFireflies.direction2 = new Vector3(0.08, 0.18, 0.08);
warmFireflies.minEmitPower = 0.02; warmFireflies.maxEmitPower = 0.08;
warmFireflies.blendMode = ParticleSystem.BLENDMODE_ADD;
warmFireflies.start();
window.__auroraVisualStatus = () => ({ particleSystems: scene.particleSystems.map(system => system.name), palette: "autumn-twilight-moss", audio: false });
const lanternLights = [[-6.8, 2.55, -4.7], [6.8, 2.55, -4.7], [3.8, 2.55, 7.4]].map((position, index) => {
  const light = new PointLight("amber-lantern-pool-" + index, new Vector3(...position), scene);
  light.diffuse = new Color3(1, 0.58, 0.25);
  light.intensity = 0.78;
  light.range = 10;
  light.setEnabled(false);
  return light;
});
// Exact, disabled pool registered BEFORE the imported-light guard. Other
// imported or late lights still cannot enter the gameplay budget.
const magicLightCandidate=new URLSearchParams(location.search).get("auroraMagicLights")==="5";
const experimentalMagicPool=magicLightCandidate?createLote8MagicLightPool(scene):[];
const magicMaterialCapacity=createMagicMaterialCapacityController(scene);
let magicLightPolicy=magicLightExperimentPolicy({candidate:magicLightCandidate});
function currentMagicLightPolicy(){return magicLightPolicy;}
function resolveMagicLightPolicy(){
 return magicLightExperimentPolicy({candidate:magicLightCandidate,requested:pendingQuality,preset:activeQualityPreset,
  webglVersion:engine.webGLVersion,maxFragmentUniformVectors:engine.getCaps()?.maxFragmentUniformVectors,
  webkit:!useShadowMap,integrated:integratedGpuDetected,unknown:rendererInfoUnavailable,
  reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
}
function syncMagicLightPolicy(){
 if(!magicLightCandidate)return magicLightPolicy;
 const policy=magicLightPolicy=resolveMagicLightPolicy();
 if(!policy.enabled)clearMagicLightPool(experimentalMagicPool);
 magicMaterialCapacity.sync(policy.enabled);
 return policy;
}
const gameplayLights = new Set([skyFill, sun, ...lanternLights,...experimentalMagicPool]);
const sustainedLumen=createSustainedLumen(scene,lanternLights,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true});
function lumenDarkNow(){return lumenDarkArea({sector:activeRoom(),area:currentAreaLocation()?.id,night:actionBlockIndex===12});}
function enforceLightBudget() {
  // Imported GLBs may contain KHR_lights_punctual entries. Remove them before
  // any imported PBR material is allowed to compile its first shader.
  for (const light of [...scene.lights]) {
    if (!gameplayLights.has(light)) {
      light.setEnabled(false);
      light.dispose();
    }
  }
  return scene.lights.filter(light => light.isEnabled()).length;
}
// GLTF lights are registered while the loader is still resolving nodes.
// Intercept them at registration time: disposing them only in the import
// promise is too late on WebKit, which may compile a material during import.
const importedLightGuard = scene.onNewLightAddedObservable.add(light => {
  if (!gameplayLights.has(light)) {
    light.setEnabled(false);
    light.dispose();
  }
});

// Visible protagonist is exclusively the Blender-authored rig; no procedural visual fallback.
const player = new TransformNode("player-root", scene);
const NEW_ARRIVAL_SPAWN=Object.freeze({x:0,z:-7.55});
player.position.set(NEW_ARRIVAL_SPAWN.x, 0, NEW_ARRIVAL_SPAWN.z);
player.rotation.y=Math.PI;
// Soft contact on the cobbles even on mobile presets without real-time shadows.
const contact = MeshBuilder.CreateGround("shoe contact", {width:1.55, height:1.15}, scene);
contact.parent = player;
contact.position.y = 0.148;
contact.isPickable = false;
const shade = new DynamicTexture("contact falloff", 64, scene, false);
const ink = shade.getContext();
const gradient = ink.createRadialGradient(32,32,0,32,32,32);
gradient.addColorStop(0, "rgba(0,0,0,0.56)");
gradient.addColorStop(1, "rgba(0,0,0,0)");
ink.fillStyle = gradient;
ink.fillRect(0,0,64,64);
shade.hasAlpha = true;
shade.update();
const contactMaterial = material("ambient contact", "#141828");
contactMaterial.albedoTexture = shade;
contactMaterial.useAlphaFromAlbedoTexture = true;
contactMaterial.transparencyMode = PBRMaterial.PBRMATERIAL_ALPHABLEND;
contact.material = contactMaterial;

// Dedicated invisible body handles collisions against buildings and tree trunks.
const collider = MeshBuilder.CreateCapsule("player-collider", { height: 1.7, radius: 0.34 }, scene);
collider.isVisible = false;
collider.isPickable = false;
collider.checkCollisions = true;
collider.ellipsoid = new Vector3(0.34, 0.82, 0.34);
collider.position.set(NEW_ARRIVAL_SPAWN.x, 0.86, NEW_ARRIVAL_SPAWN.z);


// --- Playable first-arrival slice: interaction, objectives and persistent story state.
let pauseMovement = false, restoring = false;
let questStep = 0;
let actionDay = 1, actionBlockIndex = 2, actionMinute=0, actionMinuteCarry=0, arrivalDayClosed = false, housingWing = null, calendarProgress;
let lessonProgress=emptyLessonProgress(),lessonUI=null,quickSpellUI=null;
let temporusBonded=false,temporusFollower=null,temporusMode=null,temporusRoom=null,temporusSniffHint=null,temporusTrailHint=null;
let narrativeProgress=emptyNarrativeProgress(),narrativeUI=null;
let campaignProgress=emptyCampaignProgress();
let spellUnlocked = false;
let litLanterns = [];
let lanternGlass=null;
let selectedHouse = null;
const sectorManager = new SectorManager();
let atriumSurfaceId=null,atriumReturn=false,residencePortalReturn=null;
let playerName=DEFAULT_PLAYER_NAME;
let detentionProgress=emptyDetention();
let hall = null, inside = false, garden = null, gardenActive = false, residence = null, residenceHouse = null, registration = 0, prepared = false;
let academic=null,academicId=null,academicAccess=emptyAcademicAccess();
let cloister=null,cloisterActive=false,lastCloisterDisposal=null;
let district=null,districtId=null,lastDistrictDisposal=null;
let corujal=null,corujalActive=false,lastCorujalDisposal=null;
let ceremony=null,ceremonyActive=false,ceremonyProgress=emptyCeremonyProgress();
let postCeremonyArrivalPending=false;
let outdoorRoot = null, outdoorDetails = [],courtExterior=null,arrivalExtension=null,gardenGateway=null;
let outdoorResearch=null,ghostResearchCandidate=null;
function narrativeWallet(){
  try{return JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")||"null");}catch{return null;}
}
function getNarrativeFacts(){return narrativeFacts(storySnapshot(),narrativeWallet());}
function getNarrativeView(){return narrativeView(narrativeProgress,getNarrativeFacts());}
// The journal never grants world permission or changes authoritative facts.
const campaignSession=createCampaignSession({
  read:()=>({story:storySnapshot(),wallet:narrativeWallet()}),
  persist:(next,{story,wallet})=>{
    if(restoring||!progressRestoreComplete||!isCampaignProgressValid(next,story,wallet))return false;
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...story,campaignProgress:next}));
    campaignProgress=next;
    return true;
  }
});
function clarusMastered(){return lessonRecord(lessonProgress,"y1_magia_10")?.completed===true;}
function refreshResearchGlyphs(){
  outdoorResearch?.refresh(narrativeProgress.research);
  hall?.research?.refresh(narrativeProgress.research);
  hall?.portraitPassage?.setOpen(narrativeProgress.portraitPassage?.open===true);
  academic?.research?.refresh(narrativeProgress.research);
  academic?.trail?.refresh(narrativeProgress,getNarrativeFacts());
  academic?.infirmaryCare?.refresh(narrativeProgress.infirmaryCare);
  garden?.research?.refresh(narrativeProgress.research);
  hall?.castleMagic?.refresh(narrativeProgress.castleMagic);garden?.castleMagic?.refresh(narrativeProgress.castleMagic);
}
function researchInteractionActors(base,tick){
  if(inside&&atriumSurfaceId)return base;
  const r=narrativeProgress.research;
  if(!r?.authorized)return base;
  const sector=academicId?academic?.research:gardenActive?garden?.research:inside?hall?.research:hasLocalSector()?null:outdoorResearch;
  const actors=(sector?.actors||[]).filter(a=>runeActorAvailable(a.id,r));
  if(inside&&runeActorAvailable("ghost_aurora",r)){
    if(tick%4===0||!ghostResearchCandidate){
      const snapshot=hall?.lifeStatus?.();
      const ghosts=Array.isArray(snapshot)?snapshot:snapshot?.ghost||[];
      ghostResearchCandidate=ghosts.find(a=>a.id==="ghost_aurora")||null;
    }
    if(ghostResearchCandidate?.enabled)actors.push({...ghostResearchCandidate,label:"Guardião da Casa Aurora",radius:2.1});
  }
  return actors.length?[...base,...actors]:base;
}
function canEnter() {
  return questStep === 6 && ["Aurora","Raizalta","Brumafria"].includes(selectedHouse) && prepared && spellUnlocked && litLanterns.length === 3;
}
function canVisitGarden(){return registration===5;}
function ceremonyState(){return {questStep,registration,selectedHouse,spellUnlocked,litLanterns};}
function canVisitCeremony(){return canEnterCeremony(ceremonyState());}
function canVisitCloister(){return cloisterAuthorized(storySnapshot(),narrativeWallet());}
function canVisitDistrict(id){return districtAuthorized(id,storySnapshot(),narrativeWallet());}
function canVisitResidence(house){return canEnter()&&canEnterResidence(house,{selectedHouse,registration});}
function isOwnResidence(house){const target=residenceById(house),own=residenceById(selectedHouse);return !!(target&&own&&target.id===own.id);}
function privateWingFor(house){
  return canVisitResidence(house)&&canEnterPrivateWing(housingWing,{ownHouse:isOwnResidence(house),registration,selectedWing:housingWing})?housingWing:null;
}
function academicBaseState(){return {questStep,registration,selectedHouse,prepared:prepared||narrativeWallet()?.cutsceneCompleted===true,spellUnlocked,litLanterns};}
let fundamentalGateMemo=null;
function liveFundamentalGate(){
 if(narrativeProgress.fundamentalAdmission?.approved!==true)return false;
 const prior=fundamentalGateMemo,key=[narrativeProgress,lessonProgress,academicAccess,registration,questStep,spellUnlocked,selectedHouse,arrivalDayClosed,prepared];
 if(prior&&prior.key.every((v,i)=>v===key[i]))return prior.value;
 const value=fundamentalAdmitted(narrativeProgress,getNarrativeFacts());fundamentalGateMemo={key,value};return value;
}
function getAcademicState(){return academicStateFor(academicAccess,{...academicBaseState(),firstSealEarned:narrativeProgress.research?.seal===true,maintenanceLicensed:hasMaintenanceLicense(narrativeProgress.maintenanceLicense),fundamentalAdmitted:liveFundamentalGate(),forbiddenLibraryOpen:!!narrativeProgress.forbiddenLibrary});}
function canVisitCorujal(){return canEnterCorujal(getAcademicState());}
let cachedPatrolPlan=null,cachedPatrolBoard=null;
function currentPatrolBoard(){if(academicId!==PATROL_SECTOR||!academic?.plan||!arrivalDayClosed||!narrativeProgress.research?.authorized||!academicAccess.events.includes("orientation-first-year"))return null;if(cachedPatrolPlan!==academic.plan){cachedPatrolPlan=academic.plan;cachedPatrolBoard=patrolBoardActor(academic.plan,isMovementBlocked);}return cachedPatrolBoard;}
function academicLocalActors(){const board=currentPatrolBoard(),detention=academicId===DETENTION_SECTOR&&detentionTaskActor(detentionProgress);const base=board?[...(academic?.actors??[]),board]:academic?.actors??[],continuation=academic?.defensePractice?.continuationActors?.(),visible=continuation===null||continuation===undefined?base:[...base.filter(a=>a.kind!=="defense-practice"),...continuation],actors=academic?.trail?.visible?[...visible,...academic.trail.actors]:visible;const all=detention?[...actors,detention]:actors;return academicId===CORUJAL_PARENT?[...all,CORUJAL_LINK]:all;}
function canVisitAcademic(id){return canAccessAcademicSector(id,getAcademicState());}
const academicLessonByActor=Object.freeze({
  "academic-info-sala_de_magia_i":"y1_magia_01",
  "academic-info-sala_de_defesa":"y1_defesa_mistica_01",
  "academic-info-biblioteca_central":"y1_historia_01",
  "academic-info-laboratorio_de_pocoes":"y1_pocoes_01",
  "academic-info-sala_de_demonstracoes":"y1_transfiguracao_01",
  "academic-info-atelie_de_runas_e_artes":"y1_caligrafia_runica_01",
  "academic-info-observatorio_da_torre_norte":"y1_astronomia_01",
  "greenhouse-1":"y1_herbologia_01"
});
function openAcademicLesson(actor){
  const id=academicLessonByActor[actor?.id],intro=LESSONS.find(l=>l.id===id);
  if(!intro)return false;
  const next=LESSONS.find(l=>l.subjectId===intro.subjectId&&!lessonRecord(lessonProgress,l.id).completed&&l.prerequisites.every(p=>lessonRecord(lessonProgress,p)?.completed));
  return !!lessonUI?.open(next?.id||intro.id);
}
function grantAcademicActor(actor){
  if(!actor||restoring)return null;
  const result=grantAcademicAccess(academicAccess,academicBaseState(),{sectorId:activeRoom(),actorId:actor.id});
  if(!result.changed)return null;
  try{
    if(!saveProgress())throw Error("Não foi possível salvar a posição.");
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),academicAccess:result.progress}));
    academicAccess=result.progress;updateStoryUI();return result.message+(result.event==="orientation-first-year"?" O Portão do Claustro dos Arcos, no lado oeste do terraço meridional do Pátio, também está autorizado. A porta oeste desta sala dá acesso à Torre dos Mensageiros (Corujal).":result.event==="defense-orientation"?" O Pátio das Artes Arcanas pode ser visitado pelo portão oeste do Claustro.":result.event==="library-guidance"?" O Pátio dos Fundadores pode ser visitado pelo portão leste do Claustro.":"");
  }catch{return "A permissão ainda não foi registrada. Confira o armazenamento e tente novamente.";}
}
function hasLocalSector(){return !!(inside||gardenActive||cloisterActive||districtId||residenceHouse||academicId||ceremonyActive||corujalActive);}
function isInteriorSector(){return !!(inside||residenceHouse||academicId||ceremonyActive||corujalActive);}
function activeRoom(){return corujalActive?CORUJAL_ID:ceremonyActive?CEREMONY_ID:academicId??residenceById(residenceHouse)?.sector??districtId??(cloisterActive?CLOISTER_ID:gardenActive?"garden":inside?"hall":"court");}
function currentHallPlan(){
 const record=narrativeProgress.portraitPassage,open=hall?hall.portraitPassage?.passable===true:record?.open===true;
 return hallPlanWithPassage(record?.discovered===true,open);
}
function localPlan(){return corujalActive?corujalPlan:ceremonyActive?ceremonyPlan:academicId?(academic?.plan??academicPlan(academicId,getAcademicState())):residenceHouse?residencePlan(residenceHouse,privateWingFor(residenceHouse)):districtId?districtById(districtId).plan:cloisterActive?cloisterPlan:gardenActive?gardenPlan:inside?currentHallPlan():null;}
function areaLabel(){if(inside&&atriumSurfaceId)return "Grande Átrio";return corujalActive?CORUJAL_LABEL:ceremonyActive?CEREMONY_LABEL:academicById(academicId)?.label??residenceById(residenceHouse)?.name??districtById(districtId)?.label??(cloisterActive?"Claustro dos Arcos":gardenActive?"Jardins":inside?"Térreo":"Pátio");}
function currentAreaLocation(){if(inside&&atriumSurfaceId)return atriumFirstLocation(atriumSurfaceId)??hallLocation(player.position.x,player.position.z);return corujalActive?corujalLocation(player.position.x,player.position.z):ceremonyActive?ceremonyLocation():academicId?academicLocation(academicId,player.position.x,player.position.z,localPlan()):residenceHouse?residenceLocation(residenceHouse,player.position.x,player.position.z,privateWingFor(residenceHouse)):
  districtId?districtLocation(districtId,player.position.x,player.position.z):cloisterActive?cloisterLocation(player.position.x,player.position.z):gardenActive?gardenLocation(player.position.x,player.position.z):inside?hallLocation(player.position.x,player.position.z,narrativeProgress.portraitPassage?.discovered===true):arrivalCourtLocation(player.position.x,player.position.z);}
const residenceObjective=Object.freeze({target:"exit",title:"Explore a residência",detail:"Explore o alojamento de acolhimento ou escolha sua ala residencial privada junto às portas laterais. A saída sul retorna ao térreo."});
const gardenObjective=Object.freeze({target:"garden-return",title:"Explore os Jardins",detail:"Visite as três estufas pelas pontes. Ao terminar, volte ao pátio pelo portão central."});
let campaignGuideCache=null;
function currentCampaignGuide(){
  const now=performance.now(),key=[narrativeProgress,lessonProgress,campaignProgress,academicAccess,actionDay,actionBlockIndex,arrivalDayClosed];
  if(!campaignGuideCache||now-campaignGuideCache.time>1200||key.some((v,i)=>v!==campaignGuideCache.key[i]))campaignGuideCache={time:now,key,view:campaignSession.view()};
  return campaignGuideCache.view;
}
function objective() {
  if(corujalActive)return {target:"corujal-perch",title:"Explore o Corujal",detail:"Suba as duas escadarias físicas para observar as corujas. Retorne ao vestíbulo para voltar à Orientação Acadêmica."};
  if(ceremonyActive&&postCeremonyArrivalPending)return {target:"ceremony-basin",title:"Boas-vindas à Academia",detail:"Conclua a preparação inicial para seguir diretamente ao térreo."};
  if(ceremonyActive)return {target:"ceremony-basin",title:"A Bacia da Primeira Luz",detail:"Aproxime-se da Bacia. Reflita sobre "+(3-ceremonyProgress.answers.length)+" pergunta(s) restante(s); depois escolha explicitamente sua casa. Antes da escolha, a saída retorna ao pátio."};
  if(questStep===4&&!hasLocalSector())return {target:"lanterns",...arrivalLumenObjective(litLanterns)};
  if(canVisitCeremony())return {target:"portal",title:"Entre na cerimônia",detail:"As três lanternas foram acesas. Volte ao portal e entre na Câmara da Cerimônia de Seleção, antes da matrícula."};
  const order=detentionProgress.receipts.length?detentionView(detentionProgress).active:null;
  if(order)return {target:detentionTaskActor(detentionProgress)?.id??"school-citizen-"+DETENTION_SUPERVISOR,sector:DETENTION_SECTOR,title:"Detenção · "+order.title,detail:"Sala de Detenção, 2º nível. "+(order.status==="queued"?"Apresente-se ao zelador Breno Fendral.":order.step+"/"+order.total+" · "+order.next)};
  const arrivalState={questStep,registration,prepared,selectedHouse,spellUnlocked,litLanterns,arrivalDayClosed};
  if(arrivalComplete(arrivalState)){const next=postArrivalObjective(arrivalState,arrivalDayClosed?currentCampaignGuide():null);if(next)return next;}
  if(academicId)return {target:"academic-stairs",title:"Explore a Academia",detail:"Visite as salas abertas e converse com os pontos de orientação. Retorne à escadaria para seguir outros andares autorizados."};
  if (residenceHouse) return residenceObjective;
  if (gardenActive) return gardenObjective;
  if(districtId){const d=districtById(districtId);return {target:d.ret.id,title:"Explore "+d.label,detail:"Conheça a arquitetura e os marcos de observação. A saída sul retorna ao Claustro dos Arcos."};}
  if(cloisterActive)return {target:cloisterReturn.id,title:"Explore o Claustro dos Arcos",detail:"Conheça as arcadas, a fonte e os marcos de direção. O arco sul retorna ao Pátio da Academia."};
  if (inside) return errands[registration];
  if (canEnter() && registration === 5) return errands[5];
  if (canEnter()) return {target:"portal", title:"Entre na Academia", detail:"Volte ao portal ao norte e interaja para entrar no térreo."};
  return storySteps[questStep];
}
try {
  const storySave = JSON.parse(localStorage.getItem("aurora-rpg-save-v1") || "null");
  if (storySave && storySave.version === 1 && Number.isInteger(storySave.questStep)) {
    questStep = Math.max(0, Math.min(6, storySave.questStep));
    playerName=restorePlayerName(storySave.playerName);
    if (Number.isSafeInteger(storySave.actionDay) && storySave.actionDay > 0) actionDay = storySave.actionDay;
    if (Number.isInteger(storySave.actionBlockIndex) && storySave.actionBlockIndex >= 0 && storySave.actionBlockIndex < 13) actionBlockIndex = storySave.actionBlockIndex;
    spellUnlocked = Boolean(storySave.spellUnlocked);
    litLanterns = Array.isArray(storySave.litLanterns)
      ? [...new Set(storySave.litLanterns.map(id => ({ west: "lantern1", east: "lantern2", gate: "lantern3" }[id] || id)).filter(id => ["lantern1", "lantern2", "lantern3"].includes(id)))]
      : [];
    if (questStep === 6 && Number.isInteger(storySave.registration))
      registration = Math.max(0, Math.min(errands.length - 1, storySave.registration));
    selectedHouse = ["Aurora","Raizalta","Brumafria"].includes(storySave.selectedHouse) ? storySave.selectedHouse : null;
    if(detentionCoherent(storySave.detentionProgress,storySave))detentionProgress=restoreDetention(storySave.detentionProgress,selectedHouse);
    if(questStep===6&&!selectedHouse){questStep=5;registration=0;}
    ceremonyProgress=normalizeCeremonyProgress(storySave.ceremonyProgress,ceremonyState());
    postCeremonyArrivalPending=storySave.postCeremonyArrivalPending===true&&questStep===6&&registration===0&&!!selectedHouse&&spellUnlocked&&litLanterns.length===3&&ceremonyProgress.answers.length===3;
    const wallet=narrativeWallet();
    const base={questStep,registration,selectedHouse,spellUnlocked,litLanterns,prepared:wallet?.cutsceneCompleted===true};
    const closedReady=storySave.arrivalDayClosed===true&&actionDay>=2&&arrivalComplete(base);
    housingWing=arrivalComplete(base)&&wingById(storySave.housingWing)?storySave.housingWing:null;
    academicAccess=normalizeAcademicAccess(storySave.academicAccess,base);
    // Derive research/night permissions from the checked grants and mastery
    // records, never from unverified event names in a raw local save.
    if(closedReady)lessonProgress=normalizeLessonProgress(storySave.lessonProgress);
    if(!potionPracticeAuthorized(lessonProgress,academicAccess.events)){const {potionPractice,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!visualRhythmAuthorized(lessonProgress,academicAccess.events)){const {visualRhythm,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!creatureStudyAuthorized(lessonProgress,academicAccess.events)){const {creatureStudy,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!historyStudyAuthorized(lessonProgress,academicAccess.events)){const {historyStudy,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!herbologyPracticeAuthorized(lessonProgress,academicAccess.events)){const {herbologyPractice,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!astronomyPracticeAuthorized(lessonProgress,academicAccess.events)){const {astronomyPractice,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!transfigurationPracticeAuthorized(lessonProgress,academicAccess.events)){const {transfigurationPractice,...preserved}=lessonProgress;lessonProgress=preserved;}
    if(!defensePracticeAuthorized(lessonProgress,academicAccess.events))lessonProgress=recoverDefenseTheory(lessonProgress);
    const verifiedStory=()=>({...storySave,...base,actionDay,actionBlockIndex,arrivalDayClosed:closedReady,lessonProgress,academicAccess,calendarProgress});
    if(closedReady&&storySave.calendarProgress&&calendarProgressValid(storySave.calendarProgress,{...verifiedStory(),calendarProgress:storySave.calendarProgress},wallet))calendarProgress={...storySave.calendarProgress};
    const validNight=closedReady&&actionBlockIndex===12&&!!storySave.narrativeProgress?.research?.night&&
      narrativeProgressCoherent({...storySave.narrativeProgress,botany:undefined,herbarium:undefined,historyInvestigation:undefined,runicReview:undefined,translation:undefined,castleReview:undefined,foundationAssessment:undefined,spellPractice:undefined,castleMagic:undefined,archiveIndex:undefined,historyReview:undefined,runeCorrection:undefined,clubCoop:undefined,portraitAccounts:undefined,patrolBriefing:undefined,ghostVoice:undefined,contacts:undefined,ghostObservations:undefined,signalNotebook:undefined,returnTrail:undefined},narrativeFacts(verifiedStory(),wallet));
    if(closedReady&&!calendarProgress&&actionBlockIndex!==0&&!validNight)actionBlockIndex=0;
    actionMinute=actionBlockIndex===storySave.actionBlockIndex?normalizeBlockMinute(actionBlockIndex,storySave.actionMinute):0;
    arrivalDayClosed=closedReady&&(!!calendarProgress||actionBlockIndex===0||validNight);
    temporusBonded=restoreTemporusBond(verifiedStory(),wallet);
    narrativeProgress=normalizeNarrativeProgress(storySave.narrativeProgress,narrativeFacts({...verifiedStory(),arrivalDayClosed},wallet));
    // Reconcile a committed, valid library catch if its subsequent discipline
    // write failed. The authoritative infraction stays in narrative; receipts
    // are idempotent so refreshing cannot add a second five-point penalty.
    const catches=narrativeProgress.forbiddenLibrary?.infraction;
    if(arrivalDayClosed&&registration===5&&selectedHouse&&Number.isInteger(catches)&&catches>=1&&catches<=20){
      for(let n=1;n<=catches;n++){const result=assignDetentionRecord(detentionProgress,{offenseId:"forbidden-library:attempt-"+n,house:selectedHouse,day:actionDay});if(result.changed)detentionProgress=result.record;}
    }
    campaignProgress=normalizeCampaignProgress(storySave.campaignProgress,{...verifiedStory(),arrivalDayClosed,narrativeProgress},wallet);
  }
} catch {}

let playerVitals=normalizePlayerVitals(null);
try{playerVitals=normalizePlayerVitals(JSON.parse(localStorage.getItem("aurora-rpg-vitals-v1")||"null"));}catch{}
const healthRecoveryOverlay=mountHealthRecoveryOverlay();
let healthRecoveryPhase="idle",healthRecoveryDeadline=0,healthRecoveryTarget=null;
const cornerHud = mountCornerHud({
  onPortraitClick:()=>openPlayerProfile(),
  getState: () => ({
    name: playerName,
    portraitUrl: PLAYER_PORTRAIT,
    hp: playerVitals.hp,
    maxHp: playerVitals.maxHp,
    house: selectedHouse || "Academia Aurora",
    houseInitial: selectedHouse ? selectedHouse.slice(0, 1) : "A"
  })
});
function updateCornerHud() {
  cornerHud.update({
    name: playerName,
    portraitUrl: PLAYER_PORTRAIT,
    hp: playerVitals.hp,
    maxHp: playerVitals.maxHp,
    house: selectedHouse || "Academia Aurora",
    houseInitial: selectedHouse ? selectedHouse.slice(0, 1) : "A"
  });
}
let playerProfileDialog=null;
function openPlayerProfile(){
 if(restoring||transitionBusy||dialogOpen||document.querySelector("dialog[open]"))return;
 playerProfileDialog??=mountPlayerNameDialog({getName:()=>playerName,clearInput:clearDirectionalInput,saveName:name=>{
  const prior=playerName;playerName=name;
  if(!saveStory()){playerName=prior;return false;}
  updateCornerHud();return true;
 }});
 playerProfileDialog.open();
}
function savePlayerVitals(next=playerVitals) {
  try{localStorage.setItem("aurora-rpg-vitals-v1",JSON.stringify({version:1,...next,updatedAt:Date.now()}));return true;}catch{return false;}
}
function commitPlayerVitals(next){if(!savePlayerVitals(next))return false;playerVitals={...next};updateCornerHud();return true;}
function damagePlayerDiagnostic(amount){
  // Existing diagnostic API remains for test harnesses. Real future damage
  // is consumed separately only from an authoritative accepted-hit receipt.
  if(restoring||transitionBusy||pauseMovement&&!playerVitals.recovery||!progressRestoreComplete)return playerVitals.hp;
  const result=applyDamageToVitals(playerVitals,Number(amount),"diagnostic");if(result.changed)commitPlayerVitals(result.vitals);return playerVitals.hp;
}
function damagePlayerFromGameplay(receipt){return applyCommittedGameplayDamage(playerVitals,receipt,commitPlayerVitals);}
function healPlayer(amount){const result=applyHealToVitals(playerVitals,Number(amount));if(result.changed)commitPlayerVitals(result.vitals);return playerVitals.hp;}
window.__auroraPlayerVitals={get:()=>({...playerVitals}),damage:damagePlayerDiagnostic,heal:healPlayer,reset:()=>healPlayer(playerVitals.maxHp),recoveryStatus:()=>({phase:healthRecoveryPhase,pending:playerVitals.recovery??null,target:healthRecoveryTarget,overlay:healthRecoveryOverlay.status()})};
savePlayerVitals();

// One recovery step in the main render loop, no independent RAF/timers.
function updateHealthRecovery(now){
  if(healthRecoveryPhase==="explanation")return true;
  if(!playerVitals.recovery)return false;
  if(healthRecoveryPhase==="idle"){
    // Do not call closeDialog, which can advance the arrival flow.
    clearDirectionalInput();releaseResidencePose();arrivalLumenLessonUI.cancel();magicReviewRuntime?.skip();
    document.querySelectorAll("dialog[open]").forEach(d=>d.close());dialogOpen=false;dialog.style.display="none";document.getElementById("narrativeChoices")?.remove();document.getElementById("yearEncounterOptions")?.remove();document.getElementById("fundamentalAdmissionOptions")?.remove();document.getElementById("semesterMagicExam")?.remove();
    academic?.releaseCitizen?.();hall?.releaseCitizen?.();residence?.releaseCitizen?.();cloister?.releaseCitizen?.();district?.releaseCitizen?.();garden?.releaseCitizen?.();
    pauseMovement=true;healthRecoveryOverlay.show("Seus pontos de vida chegaram a zero. Preparando um local seguro para retomar a jornada.");healthRecoveryPhase="waiting";
  }
  if(healthRecoveryPhase==="waiting"){
    if(!progressRestoreComplete||!courtyardLoaded||!protagonistLoaded||!courtyardMeta||restoring||transitionBusy)return true;
    healthRecoveryPhase="fade";healthRecoveryDeadline=now+(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:320);
  }
  if(healthRecoveryPhase!=="fade"||now<healthRecoveryDeadline)return true;
  healthRecoveryPhase="committing";
  const allowed=registration===5&&canVisitAcademic("academic-floor-2"),plan=allowed?academicPlan("academic-floor-2",getAcademicState()):null;
  const target=recoveryDestination({infirmaryAuthorized:allowed,plan,academicBlocked,academicLocation,courtPlan:courtyardMeta});
  const result=finalizeRecovery(playerVitals,{placeAndSave:()=>{
    if(!target||target.kind==="infirmary"&&(!canVisitAcademic(target.room)||registration!==5))return false;
    atriumSurfaceId=null;atriumReturn=false;residencePortalReturn=null;
    showRoom(false,false,null,target.kind==="infirmary"?target.room:null);
    if(activeRoom()!==target.room||isMovementBlocked(target.x,target.z))return false;
    player.position.set(target.x,0,target.z);collider.position.set(target.x,.86,target.z);camera.target.set(target.x,1.84,target.z);clearDirectionalInput();
    renderMiniMap();updateHallLocation(now,true);
    return saveProgress()===true;
  },persist:commitPlayerVitals});
  if(!result.ok){
    healthRecoveryPhase="error";healthRecoveryOverlay.show("Não foi possível confirmar a recuperação. Seu progresso foi preservado; tente salvar novamente.",()=>{healthRecoveryPhase="waiting";healthRecoveryOverlay.show("Preparando a recuperação novamente…");});return true;
  }
  healthRecoveryTarget=target;healthRecoveryPhase="explanation";
  healthRecoveryOverlay.show(target.kind==="infirmary"?"Você retomou a jornada ao lado de um leito da Enfermaria. Seus pontos de vida foram recuperados. Suas missões, itens e permissões permanecem como estavam.":"Você retomou a jornada no ponto seguro do Pátio. A Enfermaria ainda não está autorizada; seus pontos de vida foram recuperados sem abrir novas áreas.",()=>{
    healthRecoveryPhase="idle";healthRecoveryOverlay.hide();pauseMovement=false;clearDirectionalInput();
    if(postCeremonyArrivalPending)startAfterCourtyardCutscene();
  },{complete:true});
  return true;
}
const storySteps = [
  { title: "Chegue ao portal", detail: "Caminhe até as portas da Academia à sua frente. Ao chegar, a missão avançará; E/toque permite examinar o portal.", target: "portal" },
  { title: "Conheça a Mestra Elowen", detail: "Siga o caminho de volta até Mestra Elowen. Aproxime-se e pressione E ou toque em Conversar.", target: "elowen" },
  { title: "Consulte o mural", detail: "Aproxime-se do mural de avisos e pressione E ou toque em Ler.", target: "mural" },
  { title: "Aprenda Lumen", detail: "Volte à Mestra Elowen; observe a demonstração e pratique o gesto do primeiro feitiço.", target: "elowen" },
  { title: "Ilumine o pátio", detail: "Use Lumen (tecla 1) perto das três lanternas apagadas.", target: "lanterns" },
  { title: "Cerimônia de seleção", detail: "As lanternas se acenderam. Volte ao portal para entrar na Câmara Cerimonial.", target: "portal" },
  { title: "Primeiro dia concluído", detail: "Você chegou à Aurora, dominou Lumen e encontrou seu lugar na Academia. Sua jornada está salva.", target: null }
];
let schoolEventEngine = null;
let schoolEventData = null;
const pendingSchoolEventActions = [];
function renderSchoolEventPanel() {
  const list = document.getElementById("schoolEventList");
  if (!list) return;
  if (!schoolEventEngine) { list.textContent = "Carregando eventos…"; return; }
  const state = schoolEventEngine.getState();
  list.replaceChildren();
  for (const event of schoolEventEngine.getEventList()) {
    const progress = state.events[event.id];
    if (!progress && event.id !== "year1_arrival_ceremony") continue;
    const card = document.createElement("article");
    card.className = "school-event-card" + (progress?.status === "completed" ? " is-complete" : "");
    const heading = document.createElement("div");
    heading.className = "school-event-heading";
    const name = document.createElement("strong"); name.textContent = event.title;
    const status = document.createElement("span");
    status.textContent = progress?.status === "completed" ? "CONCLUÍDO" : progress?.status === "active" ? "EM ANDAMENTO" : "DISPONÍVEL";
    heading.append(name, status);
    const description = document.createElement("p"); description.textContent = event.description || "";
    const objectiveList = document.createElement("ul");
    for (const objective of event.objectives) {
      const item = document.createElement("li");
      const complete = progress?.completedObjectives?.includes(objective.id) === true;
      item.textContent = (complete ? "✓ " : "○ ") + objective.title;
      if (complete) item.className = "is-objective-complete";
      objectiveList.appendChild(item);
    }
    const reward = document.createElement("small");
    reward.textContent = progress?.status === "completed" && event.completionTitle
      ? "Título conquistado: " + event.completionTitle
      : "Título: " + (event.completionTitle || "sem título");
    card.append(heading, description, objectiveList, reward);
    list.appendChild(card);
  }
}
function startSchoolEvent(id) {
  if (!schoolEventEngine) { pendingSchoolEventActions.push({ type: "start", id }); return null; }
  const state = schoolEventEngine.getState();
  if (state.events[id]?.status === "completed") return state;
  const next = schoolEventEngine.start(id);
  renderSchoolEventPanel();
  return next;
}
function completeSchoolEventObjective(eventId, objectiveId) {
  if (!schoolEventEngine) { pendingSchoolEventActions.push({ type: "complete", eventId, objectiveId }); return null; }
  const state = schoolEventEngine.getState();
  if (state.events[eventId]?.status !== "active") return state;
  const next = schoolEventEngine.completeObjective(eventId, objectiveId);
  const definition = schoolEventEngine.getEventList().find(event => event.id === eventId);
  const progress = next.events[eventId];
  if (definition && definition.objectives.every(objective => progress.completedObjectives.includes(objective.id))) {
    schoolEventEngine.finish(eventId);
  }
  renderSchoolEventPanel();
  return schoolEventEngine.getState();
}
const storyActors = [
  { id: "portal", label: "Portal da Academia", x: 0, z: -10.8, radius: 2.3,
    message: "As portas da Academia Aurora se erguem diante de você. A inscrição dourada diz: ‘Toda jornada começa com uma escolha’. O frio parece menos intenso aqui." },
  { id: "elowen", label: "Mestra Elowen", x: 0, z: -1.5, radius: 2.2,
    message: "Mestra Elowen sorri ao reconhecer o novo estudante. ‘Bem-vindo à Aurora. Observe, pergunte e nunca tenha medo de aprender. A magia começa com atenção.’" },
  { id: "mural", label: "Mural de avisos", x: 8.6, z: -.2, radius: 1.5, approach:true,
    message: "No mural há um aviso: ‘Novos estudantes: apresentação no Salão Central. Fundamentos Arcanos com Mestra Elowen. Tragam curiosidade — e um caderno.’" },
  gardenGate,cloisterGate
];
// Visible landmarks for the three first-arrival interactions. These are authored
// after the technical blockout list so the imported Blender scene does not hide them.
const portalPlaque = MeshBuilder.CreateBox("arrival-portal-plaque", { width: 1.5, height: 0.9, depth: 0.12 }, scene);
portalPlaque.position.set(0, 2.25, -10.8);
add(portalPlaque, mats.trim, true, false);
const portalPlaqueFace = MeshBuilder.CreateBox("arrival-portal-plaque-face", { width: 1.25, height: 0.66, depth: 0.04 }, scene);
portalPlaqueFace.position.set(0, 2.25, -10.72);
add(portalPlaqueFace, mats.roof, false, false);

const noticeBoard = MeshBuilder.CreateBox("arrival-notice-board", { width: 1.9, height: 1.55, depth: 0.16 }, scene);
noticeBoard.position.set(8.6, 1.55, 1.8);
add(noticeBoard, mats.wood, true, false);
const noticeBoardFace = MeshBuilder.CreateBox("arrival-notice-board-face", { width: 1.62, height: 1.27, depth: 0.05 }, scene);
noticeBoardFace.position.set(8.6, 1.55, 1.7);
add(noticeBoardFace, mats.wall, false, false);

const lanternTargets = [
  { id: "lantern1", x: -6.8, z: -4.7 },
  { id: "lantern2", x: 6.8, z: -4.7 },
  { id: "lantern3", x: 3.8, z: 7.4 }
].map((target, index) => {
  const isLit = litLanterns.includes(target.id);
  const glowLight = lanternLights[index];
  glowLight.intensity = isLit ? 1.05 : 0;
  return { ...target, glowLight, lit: isLit, radius: 2.4 };
});

// --- Environmental storytelling pass: foreground architecture, garden beds,
// carved paths, house banners, benches and restrained magical light accents.
function detailBox(name, w, h, d, x, y, z, mat, rotY = 0) {
  const m = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  m.position.set(x, y, z); m.rotation.y = rotY;
  add(m, mat, true, false); m.isPickable = false; return m;
}
function planter(x, z, width = 2.2) {
  detailBox("granite planter", width, 0.42, 0.9, x, 0.22, z, mats.stone);
  for (let i = 0; i < 5; i++) {
    const shrub = MeshBuilder.CreateSphere("amber shrub", { diameter: 0.58, segments: 6 }, scene);
    shrub.position.set(x - width * 0.38 + i * width * 0.19, 0.68, z);
    shrub.scaling.y = 0.72; add(shrub, mats.grass, true, false); shrub.isPickable = false;
  }
}
function bench(x, z, angle = 0) {
  detailBox("cedar bench seat", 2.0, 0.16, 0.58, x, 0.62, z, mats.wood, angle);
  detailBox("cedar bench back", 2.0, 0.9, 0.14, x, 1.08, z + Math.cos(angle) * 0.27, mats.wood, angle);
  for (const side of [-0.72, 0.72]) {
    const leg = MeshBuilder.CreateBox("bench iron leg", { width: 0.12, height: 0.58, depth: 0.48 }, scene);
    leg.position.set(x + side * Math.cos(angle), 0.3, z - side * Math.sin(angle));
    leg.rotation.y = angle; add(leg, mats.trim, true, false);
  }
}
planter(-14.2, 2.8, 2.6); planter(14.2, 2.8, 2.6);
planter(-12.8, -4.0, 2.0); planter(12.8, -4.0, 2.0);
bench(-8.2, 5.0, Math.PI / 2); bench(8.2, 5.0, -Math.PI / 2);
for (const x of [-3.1, 3.1]) {
  const bannerPole = MeshBuilder.CreateCylinder("academy banner pole", { height: 4.6, diameter: 0.09, tessellation: 8 }, scene);
  bannerPole.position.set(x, 2.3, -5.0); add(bannerPole, mats.trim, true, false);
  const banner = MeshBuilder.CreateBox("academy house banner", { width: 0.95, height: 1.75, depth: 0.07 }, scene);
  banner.position.set(x + (x < 0 ? 0.46 : -0.46), 3.0, -5.0);
  add(banner, x < 0 ? mats.robe : mats.grass, true, false);
}
const fountainWater = MeshBuilder.CreateCylinder("fountain enchanted water", { height: 0.045, diameter: 2.55, tessellation: 32 }, scene);
fountainWater.position.set(0, 0.61, 2.3);
const waterMat = material("fountain-water", "#477e91", 0.18, 0.24);
waterMat.emissiveColor = new Color3(0.035, 0.12, 0.16);
add(fountainWater, waterMat, false, false);
const runeRing = MeshBuilder.CreateTorus("fountain rune inlay", { diameter: 4.5, thickness: 0.055, tessellation: 48 }, scene);
runeRing.position.set(0, 0.11, 2.3); add(runeRing, mats.trim, false, false);
for (let i = 0; i < 8; i++) {
  const angle = i * Math.PI / 4;
  const rune = MeshBuilder.CreateBox("fountain rune marker", { width: 0.16, height: 0.035, depth: 0.62 }, scene);
  rune.position.set(Math.cos(angle) * 2.05, 0.14, 2.3 + Math.sin(angle) * 2.05);
  rune.rotation.y = -angle; add(rune, mats.trim, false, false);
}
for (const x of [-15.5, 15.5]) {
  const plinth = MeshBuilder.CreateCylinder("crystal plinth", { height: 0.42, diameter: 1.05, tessellation: 8 }, scene);
  plinth.position.set(x, 0.21, -2.0); add(plinth, mats.darkMetal, true, false);
  const crystal = MeshBuilder.CreateCylinder("twilight medallion obelisk", { height: 2.1, diameterTop: 0, diameterBottom: 0.85, tessellation: 6 }, scene);
  crystal.position.set(x, 1.35, -2.0); crystal.rotation.z = 0.08; add(crystal, mats.glass, true, false);
}

const transitionOverlay = document.getElementById("sceneTransition");
let transitionBusy = false;
function runSceneTransition(change, duration = 220) {
  if (transitionBusy) { change?.(); return; }
  transitionBusy = true;
  transitionOverlay.classList.add("is-active");
  window.setTimeout(() => {
    try { change?.(); } finally {
      window.setTimeout(() => { transitionOverlay.classList.remove("is-active"); transitionBusy = false; }, duration);
    }
  }, duration);
}
window.__auroraTransition = runSceneTransition;
const cameraRotateButton = document.getElementById("cameraRotate");
const exteriorAzimuth = camera.alpha;
// The atrium wings need a shallower horizontal angle for their cutaway.
const classicAzimuth = () => (interiorCamera ? Math.PI/2-.16 : exteriorAzimuth) + cameraQuarterTurn*Math.PI/2;
let cameraQuarterTurn = 0;
cameraRotateButton?.addEventListener("click", () => {
  if(hybridCamera?.near){hybridCamera.recenter();cameraGestureControls.refresh({resetNear:true});return;}
  cameraQuarterTurn = (cameraQuarterTurn + 1) % 4;
  // Apply the quarter-turn synchronously: a busy render loop must not defer or
  // swallow the camera command behind a transition timer.
  camera.inertialAlphaOffset = 0;
  camera.alpha = classicAzimuth();
  cameraRotateButton.setAttribute("aria-label", "Girar câmera; orientação " + (cameraQuarterTurn * 90) + " graus");
  runSceneTransition(null, 140);
});

const storyPanel = document.createElement("section");
storyPanel.id = "storyPanel";
storyPanel.innerHTML = '<div class="story-mobile-bar"><strong id="storySummary">Chegue ao portal</strong><span id="storyProgressCount" aria-label="Chegada: 0 de 6 etapas">0/6</span><span id="scheduleChip">Dia 1 · 08:00 · Pátio</span><button id="storyToggle" type="button" aria-expanded="false" aria-label="Expandir missão">＋</button></div><div class="story-kicker">CAPÍTULO 1 · A CHEGADA</div><strong id="questTitle"></strong><p id="questDetail"></p><div id="questProgress" aria-label="Progresso da missão"></div><button id="resetProgress" type="button">↺ Reiniciar jornada</button><div id="spellState"></div><div id="houseChoices"></div><section id="schoolEventPanel" aria-live="polite" aria-label="Eventos escolares"><div class="event-panel-title">EVENTOS DO 1º ANO</div><div id="schoolEventList">Carregando eventos…</div></section><div id="interactHint">Explore o pátio · WASD / setas · E para interagir</div>';
document.body.appendChild(storyPanel);
const updatePremiumDiary=mountPremiumDiary(storyPanel);
function refreshPremiumDiary(){if(!storyPanel.classList.contains("is-collapsed"))updatePremiumDiary({optionalText:document.getElementById("todaySideQuest")?.textContent,discoveries:[...readDiscoveryItems(localStorage),...(narrativeProgress.portraitPassage?.discovered===true?[{title:PORTRAIT_PASSAGE.label}]:[])],view:getNarrativeView()});}
const scheduleChip = document.getElementById("scheduleChip");
let actionSchedule = null;

function renderClockChip() {
  const blocks = actionSchedule?.schoolWeek?.dailyBlocks || [];
  const block = blocks[actionBlockIndex] || blocks[2];
  if (scheduleChip && block) scheduleChip.textContent = "Dia " + actionDay + " · " + formatGameTime(actionBlockIndex,actionMinute) + (" · "+areaLabel());
  const todayDay=document.getElementById("todayDay");
  if(todayDay&&!document.getElementById("todayPanel")?.hidden&&actionSchedule){
    const dayName=actionSchedule.schoolWeek.days?.[(actionDay-1)%7]||("Dia "+actionDay);
    todayDay.textContent=dayName+" · Dia "+actionDay+" · "+formatGameTime(actionBlockIndex,actionMinute);
  }

}
function renderScheduleBlock(){
  renderClockChip();
  renderTodayPanel();
}
const todayPanel = document.getElementById("todayPanel");
const todayToggle = document.getElementById("todayToggle");
const todayClasses = document.getElementById("todayClasses");
const todayCompleted=document.createElement("p");todayCompleted.id="todayCompleted";todayClasses.after(todayCompleted);
const todayAgenda = document.getElementById("todayAgenda");
const endDayButton=document.getElementById("endDayButton");
const endDayMessage=document.getElementById("endDayStatus");
const nextPeriodButton=document.createElement("button");nextPeriodButton.type="button";nextPeriodButton.id="academicNextPeriod";nextPeriodButton.textContent="Aguardar próximo período";nextPeriodButton.hidden=true;endDayButton.after(nextPeriodButton);
function getDayState(){
  return {scheduleReady:!!actionSchedule,actionDay,actionBlockIndex,arrivalDayClosed,
    questStep,registration,prepared,selectedHouse,spellUnlocked,litLanterns};
}
function renderEndDayStatus(){
  const state=endDayStatus(getDayState());
  endDayButton.hidden=arrivalDayClosed;endDayButton.disabled=!state.enabled;document.getElementById("endDayHeading").textContent=arrivalDayClosed?"ROTINA ESCOLAR":"DESCANSO";
  const period=arrivalDayClosed?academicPeriodStatus(storySnapshot(),narrativeWallet()):null;nextPeriodButton.hidden=!arrivalDayClosed;nextPeriodButton.disabled=!period?.enabled;
  endDayMessage.textContent=arrivalDayClosed?(period?.message??"Rotina acadêmica") :state.message;
}
function renderTodayPanel() {
  if (!actionSchedule || !todayPanel) return;
  const days = actionSchedule.schoolWeek.days || [];
  const dayIndex = (actionDay - 1) % 7;
  const dayName = days[dayIndex] || ("Dia " + actionDay);
  const dayPlan = actionSchedule.schoolWeek.weeklyGrid?.find(day => day.day === dayName);
  const step = objective();
  document.getElementById("todayDay").textContent = dayName + " · Dia " + actionDay + " · " + formatGameTime(actionBlockIndex,actionMinute);
  document.getElementById("todayMissionTitle").textContent = step?.title || "Jornada concluída";
  document.getElementById("todayMissionDetail").textContent = step?.detail || "Você concluiu as atividades disponíveis nesta etapa.";
  todayClasses.replaceChildren(...(dayPlan?.lessons || []).map((name,index) => {
    const item=document.createElement("li"),scheduled=schoolClock({actionDay,actionBlockIndex:[2,4,6][index]}),site=arrivalDayClosed?YEAR1_TEACHING_SITES.find(s=>s.subject===scheduled.subject):null;
    const permitted=site&&(site.sector==="garden"?canVisitGarden():canAccessAcademicRoom(site.sector,site.room,getAcademicState()));
    const label=document.createElement("span");label.textContent=site?site.subject+" · "+site.teacher+" · "+site.label+(site.introductory?" (estação introdutória do Ano 1)":"")+(permitted?"":" · acesso requer autorização"):name;item.append(label);
    if(site){const go=document.createElement("button");go.type="button";go.className="today-go-class";go.textContent=permitted?"Ir para a sala":"Ver rota";go.setAttribute("aria-label","Acompanhar aula de "+site.subject+" em "+site.label);go.addEventListener("click",()=>{startClassRoute(site);});item.append(go);}
    return item;
  }));
  const blocks = actionSchedule.schoolWeek.dailyBlocks || [];
  todayCompleted.textContent=completedLessons(lessonProgress).length+" aulas efetivamente concluídas · registro no grimório";
  todayAgenda.replaceChildren(...blocks.map((block, index) => {
    const item = document.createElement("li");
    if (index === actionBlockIndex) item.className = "is-current";
    else if(index<actionBlockIndex)item.className="is-past";
    else if(index===actionBlockIndex+1)item.className="is-next";
    const time = document.createElement("time"); time.textContent = block.start + "–" + block.end;
    const activity = document.createElement("span"); activity.textContent = block.activity;
    item.append(time, activity); return item;
  }));
  document.getElementById("todaySideQuest").textContent = narrativeProgress.forbiddenLibrary&&narrativeProgress.forbiddenLibrary.stage<5?"Missão opcional · O Índice Desaparecido: "+(narrativeProgress.forbiddenLibrary.retreat?"Retorne à Biblioteca Central pela escadaria.":forbiddenNote(narrativeProgress.forbiddenLibrary).detail):canVisitGarden()?"Exploração opcional: Jardins e três estufas, acesso pelo pátio.":"Missões secundárias: ainda não há tarefas extras desbloqueadas nesta etapa.";
  refreshPremiumDiary();
  renderEndDayStatus();
  lessonUI?.refresh();
  narrativeUI?.refresh();
}
todayToggle?.addEventListener("click", () => {
  todayPanel.hidden = !todayPanel.hidden;
  clearDirectionalInput();
  if(!todayPanel.hidden)renderTodayPanel();
  todayToggle.setAttribute("aria-expanded", String(!todayPanel.hidden));
});
document.getElementById("todayClose")?.addEventListener("click", () => {
  todayPanel.hidden = true;clearDirectionalInput(); todayToggle?.setAttribute("aria-expanded", "false");
});
function advanceScheduleBlock() {
  if (!actionSchedule || pauseMovement || restoring) return;
  const next=nextScheduleBlock(actionBlockIndex,actionSchedule.schoolWeek.dailyBlocks.length,arrivalDayClosed);
  if(next!==actionBlockIndex){actionBlockIndex=next;actionMinute=0;actionMinuteCarry=0;}
  applyResearchNight();
  renderScheduleBlock();
}
// Reused by the agenda and, when a physical bed is implemented, its interaction.
// Store the authoritative story record before announcing the new day.
function requestAcademicCalendar(action,{quiet=false}={}){
  if(pauseMovement||dialogOpen||restoring||transitionBusy||document.querySelector("dialog[open]"))return {ok:false,message:"Conclua a interação atual."};
  const story=storySnapshot(),wallet=narrativeWallet(),result=calendarAction(story,wallet,{...action,expectedDay:actionDay,expectedPeriod:actionBlockIndex});
  if(!result.ok)return result;
  const next={...story,actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:0,calendarProgress:result.calendarProgress};
  if(!calendarProgressValid(result.calendarProgress,next,wallet)||!narrativeProgressCoherent(narrativeProgress,narrativeFacts(next,wallet)))return {ok:false,message:"O próximo período não é coerente com o registro da investigação."};
  try{if(!saveProgress())throw Error("position");localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(next));}catch{return {ok:false,message:"Não foi possível guardar a rotina. Tente novamente."};}
  actionDay=result.actionDay;actionBlockIndex=result.actionBlockIndex;actionMinute=0;actionMinuteCarry=0;calendarProgress=result.calendarProgress;updateStoryUI();renderScheduleBlock();applyResearchNight();if(!quiet)setStatus(result.message);return result;
}
function requestEndDay(bed=null){
  if(arrivalDayClosed){if(!bed)return {ok:false,message:academicRestStatus(storySnapshot(),narrativeWallet()).message};return requestAcademicCalendar({type:"rest",...bed});}
  const result=nextArrivalDay(getDayState());
  if(!result.ok)return result;
  if(pauseMovement || dialogOpen || restoring || transitionBusy || document.querySelector("dialog[open]"))
    return {ok:false,message:"Conclua a interação atual antes de descansar."};
  clearDirectionalInput();
  try{
    if(!saveProgress())throw Error("position");
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({
      ...storySnapshot(),actionDay:result.actionDay,actionBlockIndex:result.actionBlockIndex,actionMinute:0,arrivalDayClosed:true
    }));
  }catch{
    return {ok:false,message:"Não foi possível salvar a jornada. Confira o armazenamento e tente novamente."};
  }
  actionDay=result.actionDay;actionBlockIndex=result.actionBlockIndex;actionMinute=0;actionMinuteCarry=0;arrivalDayClosed=true;
  renderScheduleBlock();
  updateStoryUI();
  setStatus(result.message);
  runSceneTransition(null,260);
  return result;
}
nextPeriodButton.addEventListener("click",()=>{const result=requestAcademicCalendar({type:"next-period"});if(!result.ok)endDayMessage.textContent=result.message;});
endDayButton.addEventListener("click",()=>{
  const result=requestEndDay();
  if(!result.ok)endDayMessage.textContent=result.message;
});
fetch("/data/schedule.json").then(response => {
  if (!response.ok) throw new Error("schedule.json HTTP " + response.status);
  return response.json();
}).then(data => { actionSchedule = data; renderScheduleBlock(); }).catch(error => console.warn("[Aurora schedule]", error));
const storyToggle = document.getElementById("storyToggle");
const compactStoryLayout=window.matchMedia("(max-width: 760px), (orientation: landscape) and (max-height: 600px)");
function setStoryCollapsed(collapsed) {
  // Choosing a house is required to progress; neither a delayed resize event
  // nor the compact toggle may hide this choice before the player selects.
  // The Bacia choice is independent of the mission-panel collapse.
  if(!collapsed){const options=document.getElementById("technicalHud");if(options)options.open=false;}
  if(!collapsed&&!todayPanel.hidden){todayPanel.hidden=true;todayToggle.setAttribute("aria-expanded","false");clearDirectionalInput();}
  storyPanel.classList.toggle("is-collapsed",collapsed);
  document.body.classList.toggle("story-journal-open",!collapsed);
  storyToggle.textContent = collapsed ? "＋" : "−";
  storyToggle.setAttribute("aria-expanded", String(!collapsed));
  storyToggle.setAttribute("aria-label", collapsed ? "Expandir missão" : "Recolher missão");
  storyToggle.disabled = false;
}
function collapseStoryForCompactLayout() {
  if (compactStoryLayout.matches) setStoryCollapsed(compactStoryLayout.matches);
}
setStoryCollapsed(true);
compactStoryLayout.addEventListener?.("change",collapseStoryForCompactLayout);
storyToggle.addEventListener("click", () => {setStoryCollapsed(!storyPanel.classList.contains("is-collapsed"));clearDirectionalInput();refreshPremiumDiary();});
storyToggle.parentElement.addEventListener("click",event=>{if(!event.target.closest("button"))storyToggle.click();});
window.addEventListener("keydown",event=>{if(event.key==="Escape"&&document.body.classList.contains("story-journal-open")&&!dialogOpen&&!document.querySelector("dialog[open]")){setStoryCollapsed(true);clearDirectionalInput();}});
const dialog = document.createElement("div");
dialog.id = "storyDialog";
dialog.setAttribute("role", "dialog");
dialog.setAttribute("aria-live", "polite");
dialog.innerHTML = '<p class="spell-result-label" id="spellResultLabel" hidden></p><p id="dialogText" aria-live="polite"></p><button id="dialogClose" type="button">Continuar</button>';
document.body.appendChild(dialog);
mountPremiumSpeaker(dialog);
const touchInteract = document.createElement("button");
touchInteract.id = "touchInteract";
touchInteract.type = "button";
touchInteract.textContent = "INTERAGIR";
document.body.appendChild(touchInteract);
const houseChoices = document.getElementById("houseChoices");
// The final choice remains an explicit button per house, but exists only
// in the physical Bacia interaction, not in the courtyard story panel.
dialog.insertBefore(houseChoices,document.getElementById("dialogClose"));
for(const house of CEREMONY_HOUSES){
  const button=document.createElement("button");button.type="button";button.dataset.house=house.id;
  button.textContent=house.name+" — "+house.values+" · "+house.head;
  button.addEventListener("click",()=>finishCeremony(house));
  houseChoices.appendChild(button);
}
function clearCeremonyChoices(){
  document.getElementById("ceremonyQuestionChoices")?.remove();
  houseChoices.style.display="none";dialog.classList.remove("ceremony-dialog");document.body.classList.remove("ceremony-active");
}
function saveCeremonyAnswer(next){
  if(restoring||!ceremonyActive||!canVisitCeremony()||!saveProgress())return false;
  try{
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),ceremonyProgress:next}));
    ceremonyProgress=next;return true;
  }catch{return false;}
}
function showCeremonyQuestion(){
  if(!ceremonyActive||!canVisitCeremony())return;
  const question=nextCeremonyQuestion(ceremonyProgress);
  if(!question){
    speak("A Bacia refletiu suas três respostas. Elas são perguntas originais de reflexão didática, não um teste de pontuação. A decisão final é sua: escolha a casa que deseja representar.");
    dialog.classList.add("ceremony-dialog");document.body.classList.add("ceremony-active");houseChoices.style.display="grid";return;
  }
  speak("Bacia da Primeira Luz · Reflexão "+(ceremonyProgress.answers.length+1)+"/3. "+question.prompt);
  dialog.classList.add("ceremony-dialog");document.body.classList.add("ceremony-active");
  const choices=document.createElement("div");choices.id="ceremonyQuestionChoices";
  for(const answer of question.choices){
    const button=document.createElement("button");button.type="button";button.dataset.ceremonyAnswer=answer.id;button.textContent=answer.label;
    button.addEventListener("click",()=>{
      if(!ceremonyActive||nearbyActor?.id!=="ceremony-basin"||!dialogOpen)return;
      const next=answerCeremony(ceremonyProgress,ceremonyState(),answer.id);
      if(!next.changed)return;
      if(!saveCeremonyAnswer(next.progress)){speak("Não foi possível guardar sua resposta. Aproxime-se da Bacia e tente novamente.");return;}
      ceremony?.setProgress(ceremonyProgress,{pulse:true,now:performance.now()});
      updateStoryUI();renderMiniMap();showCeremonyQuestion();
    });choices.append(button);
  }
  dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function finishCeremony(house){
  if(!ceremonyActive||nearbyActor?.id!=="ceremony-basin"||pauseMovement||!dialogOpen||
     !canChooseCeremonyHouse(ceremonyProgress,ceremonyState(),house.id))return;
  // Store a coherent post-choice position/story first. If writing either
  // record fails, restore the original raw records and leave choice open.
  let oldPos,oldStory;
  try{oldPos=localStorage.getItem("aurora-pilot-v1");oldStory=localStorage.getItem("aurora-rpg-save-v1");}
  catch{speak("Não foi possível acessar o salvamento. Tente novamente junto à Bacia.");return;}
  try{
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",...ceremonyPlan.courtReturn,savedAt:Date.now()}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),questStep:6,selectedHouse:house.id,ceremonyProgress,postCeremonyArrivalPending:true}));
  }catch{
    try{for(const [key,value] of [["aurora-pilot-v1",oldPos],["aurora-rpg-save-v1",oldStory]])value===null?localStorage.removeItem(key):localStorage.setItem(key,value);}catch{}
    speak("Não foi possível guardar a escolha da casa. Confira o armazenamento e volte à Bacia para tentar novamente.");return;
  }
  ceremony?.announce(house.id,performance.now());clearDirectionalInput();document.body.classList.add("ceremony-feedback");
  clearCeremonyChoices();dialogOpen=false;dialog.style.display="none";pauseMovement=true;restoring=true;
  // Keep the ceremonial view for the announcement and preparation. The
  // persisted position remains a safe exterior fallback until admission.
  // The modal announcement/preparation prevent free movement in this sealed sector.
  selectedHouse=house.id;questStep=6;postCeremonyArrivalPending=true;restoring=false;
  completeSchoolEventObjective("year1_arrival_ceremony","choose_house");updateCornerHud();
  pauseMovement=false;advanceScheduleBlock();saveStory();updateStoryUI();
  speak("A cerimônia anuncia sua casa: "+house.name+". "+house.values+" · "+house.head+". Conclua a preparação inicial para seguir ao térreo da Academia.");
}
let nearbyActor = null;
let dialogOpen = false;
let afterCourtyardCutsceneStarted = false;
function updateStoryUI() {
  campaignGuideCache=null;
  lanternGlass?.sync(litLanterns);
  for(const target of lanternTargets){target.lit=litLanterns.includes(target.id);}
  const step = objective();
  document.getElementById("questTitle").textContent = step.title;
  document.getElementById("questDetail").textContent =
    questStep === 4 ? step.detail + " (" + litLanterns.length + "/3)" : step.detail;
  document.getElementById("spellState").textContent =
    (spellUnlocked ? "✦ Feitiço aprendido: LUMEN · tecla 1" : "Feitiços: ainda não aprendidos") +
    (selectedHouse ? " · Casa: " + selectedHouse : "") + (selectedHouse&&detentionSummary(detentionProgress).housePointAdjustment[selectedHouse]<0?" · Pontos retirados em detenções: "+(-detentionSummary(detentionProgress).housePointAdjustment[selectedHouse]):"");
  const progress = document.getElementById("questProgress");
  // Arrival and enrollment use independent progress counters. The completed
  // enrollment remains the displayed phase even when returning outdoors.
  const enrollment = (hasLocalSector()&&!ceremonyActive) || registration > 0;
  const academicJourney=arrivalDayClosed&&arrivalComplete(getDayState()),chapterProgress=academicJourney?currentCampaignGuide():null;
  const phase = academicJourney?"CAPÍTULOS":ceremonyActive?"REFLEXÕES":enrollment ? "MATRÍCULA" : "CHEGADA";
  const total = academicJourney?chapterProgress.chapters.length:ceremonyActive?3:enrollment ? errands.length - 1 : storySteps.length - 1;
  const completed = academicJourney?chapterProgress.completedChapters:ceremonyActive?ceremonyProgress.answers.length:enrollment ? registration : Math.min(questStep, total);
  document.getElementById("storySummary").textContent = step.title;
  const counter = document.getElementById("storyProgressCount");
  counter.textContent = completed + "/" + total;
  counter.setAttribute("aria-label", phase + ": " + completed + " de " + total + " etapas");
  progress.innerHTML = '<div class="progress-track"><span style="width:' + (completed / total * 100) + '%"></span></div><div class="progress-caption">' + phase + ' · ' + completed + ' / ' + total + (academicJourney?' CAPÍTULOS':' ETAPAS')+'</div>' +
    (questStep === 4 ? '<div class="lantern-pips">' + [0,1,2].map(i => '<i class="' + (i < litLanterns.length ? 'lit' : '') + '"></i>').join('') + '</div>' : '');
  if(!ceremonyActive||!canVisitCeremony()||ceremonyProgress.answers.length!==3)houseChoices.style.display="none";
  if(storyToggle.disabled)setStoryCollapsed(compactStoryLayout.matches);
  renderTodayPanel();
  renderSchoolEventPanel();
}
let progressRestoreComplete = false;
function storySnapshot(){
  const normalizedAcademic=normalizeAcademicAccess(academicAccess,academicBaseState());
  return {version:1,playerName,detentionProgress,questStep,spellUnlocked,litLanterns,selectedHouse,registration,actionDay,actionBlockIndex,actionMinute,arrivalDayClosed,...(calendarProgress?{calendarProgress}:{}),housingWing,lessonProgress,narrativeProgress,academicAccess:normalizedAcademic,ceremonyProgress,temporusBonded,campaignProgress,...(postCeremonyArrivalPending?{postCeremonyArrivalPending:true}:{}),updatedAt:Date.now()};
}
function saveLessonProgress(next){
  if(restoring||!arrivalDayClosed||!arrivalComplete(getDayState())||!isValidLessonProgress(next)||!potionPracticeAuthorized(next,academicAccess.events)||!defensePracticeAuthorized(next,academicAccess.events)||!transfigurationPracticeAuthorized(next,academicAccess.events)||!astronomyPracticeAuthorized(next,academicAccess.events)||!herbologyPracticeAuthorized(next,academicAccess.events)||!historyStudyAuthorized(next,academicAccess.events)||!visualRhythmAuthorized(next,academicAccess.events)||!creatureStudyAuthorized(next,academicAccess.events))return false;
  try{
    if(!saveProgress())return false;
    const mastered=completedLessons(next).length>completedLessons(lessonProgress).length;
    const minute=mastered?addBlockMinutes(actionBlockIndex,actionMinute,2):actionMinute;
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),lessonProgress:next,actionMinute:minute}));
    const priorPotion=activePotionPracticeView(lessonProgress).lesson;
    const defenseChanged=DEFENSE_CONTINUATION_IDS.some(id=>next.records?.[id]?.stage!==lessonProgress.records?.[id]?.stage)||next.defenseContinuation!==lessonProgress.defenseContinuation;
    actionMinute=minute;lessonProgress=next;
    academic?.visualRhythm?.refresh(next);
    academic?.historyStudy?.refresh(next);
    academic?.creatureStudy?.refresh(next);
    garden?.lumifelis?.refresh(creatureEncounterStage(narrativeProgress.creatureEncounters),creatureEncounterEligible(getNarrativeFacts()));garden?.pirilampo?.refresh(pirilampoStage(narrativeProgress.creatureEncounters),pirilampoEligible(getNarrativeFacts()));garden?.raposa?.refresh(raposaStage(narrativeProgress.creatureEncounters),raposaEligible(getNarrativeFacts()));
    corujal?.refreshEncounter(corujalumeStage(narrativeProgress.creatureEncounters),corujalumeEligible(getNarrativeFacts()));
    if(garden?.interactionActors)garden.interactionActors=[...garden.interactionActors.filter(a=>a.kind!=="herbology-practice"),...herbologyActors(HERBOLOGY_LAYOUT,next)];
    academic?.astronomyPractice?.refresh(next,next.astronomyPractice?.quarter!==undefined&&next.astronomyPractice.quarter!==academic.astronomyPractice.status().practice.quarter);
    if(academic?.astronomyPractice)academic.actors=[...academic.actors.filter(a=>a.kind!=="astronomy-practice"),...academic.astronomyPractice.actors];
    if(priorPotion!==activePotionPracticeView(next).lesson)academic?.potionLab?.refresh(next);
    if(defenseChanged)academic?.defensePractice?.refresh(next);renderClockChip();
    updateStoryUI();narrativeUI?.refresh();
    return true;
  }catch{return false;}
}
function saveNarrativeProgress(next,block=actionBlockIndex){
  if(restoring)return false;const old=storySnapshot(),wallet=narrativeWallet();let nextCalendar=calendarProgress;
  if(block===12&&actionBlockIndex!==12){const night=calendarForNightStart(old,wallet,next.research);if(!night.ok)return false;nextCalendar=night.record;}
  const nextStory={...old,narrativeProgress:next,actionBlockIndex:block,calendarProgress:nextCalendar};
  if(!calendarProgressValid(nextCalendar,nextStory,wallet)||!narrativeProgressCoherent(next,narrativeFacts(nextStory,wallet)))return false;
  try{
    if(!saveProgress())return false;
    const minute=block===actionBlockIndex?actionMinute:0;
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...nextStory,actionMinute:minute}));
    if(block!==actionBlockIndex)actionMinuteCarry=0;actionMinute=minute;
    narrativeProgress=next;actionBlockIndex=block;calendarProgress=nextCalendar;garden?.lumifelis?.refresh(creatureEncounterStage(next.creatureEncounters),creatureEncounterEligible(getNarrativeFacts()));garden?.pirilampo?.refresh(pirilampoStage(next.creatureEncounters),pirilampoEligible(getNarrativeFacts()));garden?.raposa?.refresh(raposaStage(next.creatureEncounters),raposaEligible(getNarrativeFacts()));corujal?.refreshEncounter(corujalumeStage(next.creatureEncounters),corujalumeEligible(getNarrativeFacts()));refreshResearchGlyphs();refreshArchiveWorld(academic);narrativeUI?.refresh();renderScheduleBlock();applyResearchNight();updateStoryUI();return true;
  }catch{return false;}
}
function saveStory() {
  if (restoring || !progressRestoreComplete) return false;
  try {
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(storySnapshot()));
    return saveProgress();
  } catch { return false; }
}
function continuePostCeremonyArrival(){
  if(!postCeremonyArrivalPending||!progressRestoreComplete||!canEnter())return false;
  if(inside){
    postCeremonyArrivalPending=false;
    if(!saveStory())postCeremonyArrivalPending=true;
    return true;
  }
  if(hasLocalSector()&&!ceremonyActive)return false;
  pauseMovement=true;clearDirectionalInput();
  runSceneTransition(()=>{
    // Recheck the normal admission gate. Do not grant matrícula or later access.
    if(!canEnter()){pauseMovement=false;return;}
    placeAtEntrance(true);
    showRoom(true);
    pauseMovement=false;
    // Commit the legal interior position first. A failed write keeps recovery pending.
    if(saveProgress()){
      postCeremonyArrivalPending=false;
      if(!saveStory())postCeremonyArrivalPending=true;
    }
    setStatus("Bem-vindo à Academia Aurora. Siga a orientação de matrícula no térreo.");
  });
  return true;
}
function startAfterCourtyardCutscene() {
  if (afterCourtyardCutsceneStarted) return;
  afterCourtyardCutsceneStarted = true;
  pauseMovement = true;
  cornerHud.setVisible(false);
  let economy = { studentCoins: 12, inventory: [], cutsceneCompleted: false };
  try {
    const saved = JSON.parse(localStorage.getItem("aurora-rpg-economy-v1") || "null");
    if (saved && saved.version === 1) {
      economy.studentCoins = Math.max(0, Math.min(500, Math.floor(Number(saved.studentCoins) || 0)));
      economy.inventory = Array.isArray(saved.inventory) ? saved.inventory : [];
      economy.cutsceneCompleted = saved.cutsceneCompleted===true;
    }
  } catch {}
  if (economy.cutsceneCompleted) {
    prepared = true; updateStoryUI();
    pauseMovement = false;
    cornerHud.setVisible(true);
    setStatus("Sua preparação inicial já foi concluída.");
    continuePostCeremonyArrival();
    return;
  }
  mountAfterCourtyardCutscene({
    balance: economy.studentCoins,
    completionLabel:postCeremonyArrivalPending?"Seguir ao térreo da Academia":"Voltar ao pátio",
    onComplete: ({ items, spent, remaining }) => {
      const existing = new Set(economy.inventory.map(item => item.id));
      const inventory = [...economy.inventory, ...items.filter(item => !existing.has(item.id))];
      const next = { version: 1, studentCoins: remaining, inventory, cutsceneCompleted: true, updatedAt: Date.now() };
      try { localStorage.setItem("aurora-rpg-economy-v1", JSON.stringify(next)); }
      catch {
        afterCourtyardCutsceneStarted=false;pauseMovement=false;cornerHud.setVisible(true);
        speak("Não foi possível guardar sua preparação. Confira o armazenamento e tente novamente.");
        return;
      }
      prepared=true;updateStoryUI();
      window.__auroraEconomyStatus = () => ({ studentCoins: next.studentCoins, inventory: next.inventory.map(item => item.id), spent });
      pauseMovement = false;
      cornerHud.setVisible(true);
      if (!pauseMovement) advanceScheduleBlock();
      saveStory();
      if(continuePostCeremonyArrival())return;
      setStatus(items.length
        ? "Materiais guardados. Volte a explorar a Academia Aurora."
        : "Você concluiu a preparação sem comprar materiais.");
    },
    onCancel: () => {
      pauseMovement = false;
      cornerHud.setVisible(true);
      afterCourtyardCutsceneStarted = false;
      if(postCeremonyArrivalPending)speak("Conclua a preparação inicial para seguir ao térreo.");
    }
  });
}
let residencePoseRig=null;
function releaseResidencePose(){
  const ended=residencePoseRig?.end(),choices=document.getElementById("residencePoseChoices");
  if(ended){
    clearDirectionalInput();
    for(const key of ["bottom","padding","z-index"])dialog.style.removeProperty(key);
    document.getElementById("touch").style.removeProperty("visibility");
  }
  if(ended||choices)document.getElementById("dialogClose").textContent="Continuar";
  choices?.remove();
}
function closeDialog() {
  document.body.classList.remove("ceremony-feedback");
  clearCeremonyChoices();
  releaseResidencePose();
  document.getElementById("residenceChoices")?.remove();
  document.getElementById("temporusChoices")?.remove();
  document.getElementById("narrativeChoices")?.remove();document.getElementById("yearEncounterOptions")?.remove();document.getElementById("fundamentalAdmissionOptions")?.remove();document.getElementById("semesterMagicExam")?.remove();
  if(!dialogOpen)return;
  academic?.releaseCitizen?.();hall?.releaseCitizen?.();residence?.releaseCitizen?.();cloister?.releaseCitizen?.();district?.releaseCitizen?.();garden?.releaseCitizen?.();
  dialogOpen = false;
  dialog.style.display = "none";
  dialog.removeAttribute("data-tone");document.getElementById("spellResultLabel").hidden=true;
  if (questStep === 6 && selectedHouse && !afterCourtyardCutsceneStarted) {
    startAfterCourtyardCutscene();
    return;
  }
}
let nearbyLantern = null;
let arrivalLumenDemo=null;
let lumenFx=null,lumenHand=null,lumenLearning=false,lumenPlayCount=0,clarusPlayCount=0,practiceFacing=null,castEndObserver=null;
function playLumen(learning=false,variant="lumen",target=null,intent=null,committed=false){
  if(intent&&!canPresentLote8Magic(intent,{committed}))return false;
  practiceFacing=null;
  protagonistWalkGroup?.stop();
  protagonistIdleGroup?.stop();
  if(protagonistCastGroup){
    if(castEndObserver)protagonistCastGroup.onAnimationGroupEndObservable.remove(castEndObserver);
    protagonistCastGroup.stop();
    protagonistCastGroup.start(false);
    castEndObserver=protagonistCastGroup.onAnimationGroupEndObservable.addOnce(()=>{
      castEndObserver=null;
      if(!protagonistCastGroup.isPlaying)protagonistIdleGroup?.start(true);
    });
  }
  syncMagicLightPolicy();
  if(!lumenFx)lumenFx=createLote8CastPresentation(scene,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true,
    getQuality:()=>activeQualityPreset,maxActiveLights:()=>currentMagicLightPolicy().cap,allowMagicLights:()=>currentMagicLightPolicy().enabled,
    allowExperimentalFiveLights:()=>currentMagicLightPolicy().enabled,useLightPool:experimentalMagicPool.length>0,externalLightPool:experimentalMagicPool});
  lumenLearning=learning;
  if(variant==="clarus")clarusPlayCount++;else if(variant==="lumen")lumenPlayCount++;
  const now=performance.now();
  if(intent)lumenFx.playAuthorized(now,intent,{committed,learning,target});else lumenFx.play(now,{spell:variant,learning,target});
  if(learning)document.getElementById("spellLearnedNotice").hidden=false;
}
function updateLumen(now,dt){
  if(!lumenFx||!lumenFx.root.isEnabled()){academic?.defensePractice?.syncInscriptionImpact?.(null);if(academic?.bookTrial?.isAnimating())academic.bookTrial.syncImpact(null);if(academic?.wingTrial?.isAnimating())academic.wingTrial.syncImpact(null);practiceFacing=null;return;}
  if(practiceFacing!==null){
    if(!dialogOpen&&(keys.size||joystickPointerId!==null))practiceFacing=null;
    else{
      const angle=Math.atan2(Math.sin(practiceFacing-facingYaw),Math.cos(practiceFacing-facingYaw));
      facingYaw+=angle*(1-Math.exp(-Math.min(.05,dt)*14));
      player.rotation.y=facingYaw;
    }
  }
  const hand=lumenHand?.getAbsolutePosition?.()??new Vector3(player.position.x+Math.sin(player.rotation.y)*.43,1.4,player.position.z+Math.cos(player.rotation.y)*.43);
  if(!lumenFx.update(now,hand))document.getElementById("spellLearnedNotice").hidden=true;
  if(academic?.defensePractice?.hasPendingInscription?.())academic.defensePractice.syncInscriptionImpact(lumenFx.status());
  if(academic?.bookTrial?.isAnimating())academic.bookTrial.syncImpact(lumenFx.status());
  if(academic?.wingTrial?.isAnimating())academic.wingTrial.syncImpact(lumenFx.status());
}
function researchCastTarget(action,result){
  const rune=RESEARCH_RUNES.find(r=>r.id===result.rune);
  if(rune)return {x:rune.x,y:rune.y+.06,z:rune.z};
  if(action.actor==="research-medallion")return {x:0,y:.38,z:-8.4};
  if(action.actor==="research-seal")return {x:0,y:.10,z:-35};
  return null;
}
let lastHallDisposal=null, lastGardenDisposal=null, lastResidenceDisposal=null,lastAcademicDisposal=null,lastCeremonyDisposal=null;
let exteriorLights=null, currentHallLocation=null, roomNoticeUntil=0;
let forbiddenDarkLights=false;
function applyForbiddenLighting(dark){if(dark===forbiddenDarkLights)return;forbiddenDarkLights=dark;if(!exteriorLights)return;skyFill.intensity=dark?.46:.93;sun.intensity=dark?.22:.53;scene.ambientColor=dark?new Color3(.11,.135,.18):new Color3(.17,.215,.27);}
const roomNotice=document.getElementById("roomNotice");
function updateHallLocation(now,force=false){
  const location=currentAreaLocation();
  if(!hasLocalSector()&&location.id==="court"){if(currentHallLocation!==null)document.getElementById("miniMapCoords").textContent=location.label;currentHallLocation=null;setUiHidden(roomNotice,true);return;}
  if(force || currentHallLocation!==location.id){
    currentHallLocation=location.id;
    document.getElementById("miniMapCoords").textContent=location.label;
    roomNotice.textContent=location.label;
    roomNoticeUntil=now+2400;
  }
  setUiHidden(roomNotice,dialogOpen||pauseMovement||now>=roomNoticeUntil);
}
function applyInteriorLights(enabled){
  const focal=lanternLights[0];
  if(enabled&&!exteriorLights){
    exteriorLights={ambient:scene.ambientColor.clone(),skyDiffuse:skyFill.diffuse.clone(),skyGround:skyFill.groundColor.clone(),skyIntensity:skyFill.intensity,
      sunDiffuse:sun.diffuse.clone(),sunIntensity:sun.intensity,lights:lanternLights.map(l=>({enabled:l.isEnabled(),position:l.position.clone(),diffuse:l.diffuse.clone(),intensity:l.intensity,range:l.range}))};
    scene.ambientColor=new Color3(.17,.215,.27);skyFill.diffuse=new Color3(.50,.65,.83);
    skyFill.groundColor=new Color3(.105,.16,.215);skyFill.intensity=.93;
    sun.diffuse=new Color3(1,.80,.59);sun.intensity=.53;
    lanternLights.forEach(l=>l.setEnabled(l===focal));
    focal.diffuse=new Color3(1,.59,.25);focal.intensity=1.08;focal.range=13;
  }else if(!enabled&&exteriorLights){
    scene.ambientColor=exteriorLights.ambient;
    skyFill.diffuse=exteriorLights.skyDiffuse;skyFill.groundColor=exteriorLights.skyGround;skyFill.intensity=exteriorLights.skyIntensity;
    sun.diffuse=exteriorLights.sunDiffuse;sun.intensity=exteriorLights.sunIntensity;
    lanternLights.forEach((l,i)=>{const saved=exteriorLights.lights[i];l.position.copyFrom(saved.position);l.diffuse=saved.diffuse;l.intensity=saved.intensity;l.range=saved.range;l.setEnabled(saved.enabled);});
    exteriorLights=null;
  }
}
function placeAtEntrance(enabled,gardenEnabled=false,residenceEnabled=null,academicEnabled=null,hallLanding=null,cloisterEnabled=false,ceremonyEnabled=false,districtEnabled=null,exteriorLink=null){
  const state=getAcademicState(),verticalReturn=enabled&&isAtriumReturnAnchor(hallLanding,state);
  const houseReturn=enabled&&residenceHouse&&hallLanding===housePortalByHouse(residenceHouse)&&canVisitResidence(residenceHouse);
  residencePortalReturn=residenceEnabled&&hallLanding===housePortalByHouse(residenceEnabled)?hallLanding.id:null;
  atriumSurfaceId=verticalReturn?hallLanding.surfaceId:null;
  atriumReturn=!enabled&&!!academicEnabled&&hallLanding===atriumReturnTarget(academicEnabled,state)&&!!hallLanding;
  const p=exteriorLink?exteriorLink.to.spawn:houseReturn?hallLanding:verticalReturn?hallLanding:academicEnabled===CORUJAL_ID?corujalPlan.entry:corujalActive&&academicEnabled===CORUJAL_PARENT?CORUJAL_LINK:ceremonyEnabled?ceremonyPlan.entry:districtEnabled?districtById(districtEnabled).spawn:ceremonyActive&&!enabled?ceremonyPlan.courtReturn:cloisterEnabled?(districtId?districtById(districtId).returnSpawn:cloisterSpawn):cloisterActive&&!enabled&&!gardenEnabled&&!residenceEnabled&&!academicEnabled?cloisterCourtSpawn:enabled&&hallLanding===grandStairReturn?hallLanding:academicEnabled?academicArrivalPosition(academicEnabled,academicId,getAcademicState()):residenceEnabled?residencePlan(residenceEnabled).anchors.entrance:(residenceHouse||academicId)&&enabled?{x:0,z:-53.2}:gardenEnabled?gardenSpawn:gardenActive?gardenCourtSpawn:{x:0,z:enabled?-12.1:-9.35};
  const height=verticalReturn?hallLanding.y:enabled?grandStairHeight(p.x,p.z):0;
  player.position.set(p.x,height,p.z);collider.position.set(p.x,height+.86,p.z);
  camera.target.set(p.x,2.25+height,p.z);
}

function selectNightLantern(){
  if(sustainedLumen.borrowed)return;
  let nearest=null,best=Infinity;
  for(const light of lanternLights){if(!lanternTargets.some(t=>t.glowLight===light&&t.lit))continue;const d=Math.hypot(light.position.x-player.position.x,light.position.z-player.position.z);if(d<best){best=d;nearest=light;}}
  for(const light of lanternLights){const enabled=light===nearest;if(light.isEnabled()!==enabled)light.setEnabled(enabled);}
}
function applyResearchNight(){
  if(hasLocalSector()||actionBlockIndex!==12||!narrativeProgress.research?.night)return;
  skyFill.intensity=.72;sun.intensity=.28;sun.diffuse=new Color3(.44,.57,.82);
  scene.clearColor=new Color4(.035,.075,.14,1);scene.ambientColor=new Color3(.12,.17,.25);
  selectNightLantern();
}
function showRoom(enabled,gardenEnabled=false,residenceEnabled=null,academicEnabled=null,cloisterEnabled=false,ceremonyEnabled=false,districtEnabled=null) {
  sustainedLumen.beforeSectorChange();
  if(forbiddenDarkLights)applyForbiddenLighting(false);
  magicReviewRuntime?.skip();
  if(panoramaMode)closePanorama();
  hybridCamera?.relinquish("sector-transition");
  lumenFx?.stop();quickSpellUI?.clearFeedback();document.getElementById("spellLearnedNotice").hidden=true;
  const corujalEnabled=academicEnabled===CORUJAL_ID;
  if(corujal&&!corujalEnabled){lastCorujalDisposal=sectorManager.unload();corujal=null;}
  const academicDestination=academicById(academicEnabled);
  if(academic&&academic.id!==academicDestination?.id){lastAcademicDisposal=sectorManager.unload();academic=null;}
  const destination=residenceById(residenceEnabled),privateWing=privateWingFor(destination?.id);
  if(residence&&(residence.stats.house!==destination?.id||residence.stats.privateWing!==privateWing)){lastResidenceDisposal=sectorManager.unload();residence=null;}
  if(garden&&!gardenEnabled){lastGardenDisposal=sectorManager.unload();garden=null;}
  if(ceremony&&!ceremonyEnabled){lastCeremonyDisposal=sectorManager.unload();ceremony=null;}
  if(cloister&&!cloisterEnabled){lastCloisterDisposal=sectorManager.unload();cloister=null;}
  if(district&&district.id!==districtEnabled){lastDistrictDisposal=sectorManager.unload();district=null;}
  if(hall&&!enabled){lastHallDisposal=sectorManager.unload();hall=null;}
  if(districtEnabled&&!district)district=sectorManager.load(districtEnabled,()=>{
    const def=districtById(districtEnabled),sector=makeOutdoorDistrict(scene,districtEnabled),population=mountSchoolPopulation(scene,sector.root,{area:"academic",routes:def.routes,blocked:(x,z)=>districtBlocked(def.id,x,z),getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),includeGhost:false,includeFloatingTome:false});
    const dispose=sector.dispose.bind(sector),update=sector.updateView.bind(sector);
    sector.lifeStatus=()=>population.snapshot();sector.socialActors=()=>population.socialActors();sector.engageCitizen=(id,pos)=>population.engageCitizen(id,pos);sector.releaseCitizen=()=>population.releaseCitizen();
    sector.updateView=(position,camera)=>{update(position,camera);population.update(position,performance.now()*.001);};sector.dispose=()=>{population.dispose();return dispose();};return sector;
  });
  if(cloisterEnabled&&!cloister)cloister=sectorManager.load(CLOISTER_ID,()=>{
    const sector=makeCloisterCourt(scene,{exteriorLinkAuthorized:canVisitCloister()&&canVisitGarden()}),population=mountSchoolPopulation(scene,sector.root,{area:"academic",routes:cloisterPopulationRoutes,blocked:cloisterBlocked,getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),includeGhost:false,includeFloatingTome:false});
    const dispose=sector.dispose.bind(sector),update=sector.updateView.bind(sector);
    sector.lifeStatus=()=>population.snapshot();sector.socialActors=()=>population.socialActors();sector.engageCitizen=(id,pos)=>population.engageCitizen(id,pos);sector.releaseCitizen=()=>population.releaseCitizen();
    sector.updateView=(position,camera)=>{update(position,camera);population.update(position,performance.now()*.001);};sector.dispose=()=>{population.dispose();return dispose();};return sector;
  });
  if(gardenEnabled&&!garden)garden=sectorManager.load("garden-greenhouses",()=>{
    const sector=makeGreenhouseGarden(scene,{exteriorLinkAuthorized:canVisitCloister()&&canVisitGarden()});
    sector.research=mountResearchGlyphs(scene,sector.root,"garden");sector.research.refresh(narrativeProgress.research);
    sector.exterior=makeCastleExterior(scene,{sector:"garden",parent:sector.root});
    sector.castleMagic=mountCastleMagic(scene,sector.root,"garden",{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
    sector.lumifelis=mountLumifelisEncounter(scene,sector.root,gardenBlocked,creatureEncounterStage(narrativeProgress.creatureEncounters),creatureEncounterEligible(getNarrativeFacts()),window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true);
    sector.pirilampo=mountPirilampoEncounter(scene,sector.root,gardenBlocked,pirilampoStage(narrativeProgress.creatureEncounters),pirilampoEligible(getNarrativeFacts()),window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true);
    sector.raposa=mountRaposaEncounter(scene,sector.root,gardenBlocked,raposaStage(narrativeProgress.creatureEncounters),raposaEligible(getNarrativeFacts()),window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true);
    sector.castleMagic.refresh(narrativeProgress.castleMagic);sector.interactionActors=[...gardenActors,...sector.castleMagic.actors,...HERBARIUM_ACTORS,...herbologyActors(HERBOLOGY_LAYOUT,lessonProgress)];
    const services=mountSchoolPopulation(scene,sector.root,{area:"garden",routes:canVisitGarden()?GARDEN_TEACHING_ROUTES:[],serviceRoutes:serviceRoutesFor({sector:"garden",blocked:gardenBlocked,authorized:canVisitGarden()}),blocked:gardenBlocked,getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),includeGhost:false,includeFloatingTome:false});
    sector.serviceStatus=()=>services.snapshot();sector.lifeStatus=()=>services.snapshot();sector.socialActors=()=>services.socialActors();sector.engageCitizen=(id,pos)=>services.engageCitizen(id,pos);sector.releaseCitizen=()=>services.releaseCitizen();sector.updateServices=(position,now)=>services.update(position,now*.001);
    const dispose=sector.dispose.bind(sector);sector.dispose=()=>{services.dispose();sector.lumifelis?.dispose();sector.pirilampo?.dispose();sector.raposa?.dispose();sector.castleMagic.dispose();sector.exterior.dispose();sector.research.dispose();return dispose();};return sector;
  });
  if(destination&&!residence)residence=sectorManager.load(destination.sector,()=>{
    const sector=makeHouseResidence(scene,destination.id,privateWing),blocked=(x,z)=>residenceBlocked(destination.id,x,z,privateWing);
    const population=mountSchoolPopulation(scene,sector.root,{area:destination.sector,routes:RESIDENCE_POPULATION_ROUTES,blocked,getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),includeGhost:false,includeFloatingTome:false});
    const dispose=sector.dispose.bind(sector);sector.lifeStatus=()=>population.snapshot();sector.socialActors=()=>population.socialActors();sector.engageCitizen=(id,pos)=>population.engageCitizen(id,pos);sector.releaseCitizen=()=>population.releaseCitizen();
    sector.updateView=position=>population.update(position,performance.now()*.001);sector.dispose=()=>{population.dispose();return dispose();};return sector;
  });
  if(corujalEnabled&&!corujal)corujal=sectorManager.load(CORUJAL_ID,()=>{const sector=makeCorujal(scene,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});sector.refreshEncounter(corujalumeStage(narrativeProgress.creatureEncounters),corujalumeEligible(getNarrativeFacts()));return sector;});
  if(academicDestination&&!academic)academic=sectorManager.load(academicDestination.id,()=>{
    const sector=makeAcademicSector(scene,academicDestination.id,getAcademicState());
    if(academicDestination.id===CORUJAL_PARENT){const portal=mountCorujalPortal(scene,sector.root),dispose=sector.dispose.bind(sector);sector.dispose=()=>{portal.dispose();return dispose();};}
    const populationBlocked=(x,z)=>academicBlocked(sector.id,x,z,sector.plan),populationRoutes=academicPopulationRoutes(sector.plan,populationBlocked);
    const serviceRoutes=serviceRoutesFor({sector:sector.id,plan:sector.plan,blocked:populationBlocked,authorized:canVisitAcademic(sector.id),detentionDuty:!!currentDetention(detentionProgress)});
    if(academicDestination.id===DETENTION_SECTOR){
      const manualWorld=mountDetentionWorld(scene,sector.root,sector.plan),dispose=sector.dispose.bind(sector),update=sector.updateView?.bind(sector);
      manualWorld.refresh(detentionProgress);sector.detentionWorld=manualWorld;
      sector.dispose=()=>{manualWorld.dispose();return dispose();};
      sector.updateView=(pos,cam)=>{manualWorld.setVisible(pos.x<2&&pos.z>=-8&&pos.z<=8);manualWorld.updateHand(lumenHand?.getAbsolutePosition?.(),player.rotation.y);return update?.(pos,cam);};
    }
    if(populationRoutes.length||serviceRoutes.length){
      const population=mountSchoolPopulation(scene,sector.root,{area:"academic",routes:populationRoutes,serviceRoutes,facultyFixture:sector.plan.props.find(f=>f.facultyCrescent),blocked:populationBlocked,getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),includeGhost:false,includeFloatingTome:false});
      const dispose=sector.dispose.bind(sector),update=sector.updateView?.bind(sector);sector.lifeStatus=()=>population.snapshot();sector.socialActors=()=>population.socialActors();sector.engageCitizen=(id,pos)=>population.engageCitizen(id,pos);sector.releaseCitizen=()=>population.releaseCitizen();
      sector.updateView=(position,...args)=>{update?.(position,...args);population.update(position,performance.now()*.001);};
      sector.dispose=()=>{population.dispose();return dispose();};
    }
    refreshArchiveWorld(sector);
    attachReplicaBench(scene,sector);
    if(sector.plan.forbidden){
      const forbidden=mountForbiddenLibrary(scene,sector.root,sector.plan.forbidden,narrativeProgress.forbiddenLibrary);sector.forbiddenLibrary=forbidden;
      const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
      sector.updateView=(position,camera)=>{update?.(position,camera);forbidden.update(position,scene.activeCamera,performance.now(),narrativeProgress.forbiddenLibrary);};
      sector.dispose=()=>{forbidden.dispose();return dispose();};
    }
    if(sector.id===DISSIPATIO_LIBRARY_SECTOR){
      const world=mountDissipatioLibrary(scene,sector.root,dissipatioLibraryLayout(sector.plan,populationBlocked),narrativeProgress.dissipatioLibrary);
      if(world){sector.dissipatioLibrary=world;sector.actors=[...sector.actors,world.actor];
        const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
        sector.updateView=(...args)=>{update?.(...args);world.update(performance.now());};sector.dispose=()=>{world.dispose();return dispose();};}
    }

    if(sector.id==="academic-library-mezzanine"&&reviewEligible(narrativeProgress,getNarrativeFacts())){
      const review=mountHistoryReview(scene,sector.root,historyReviewLayout(sector.plan,populationBlocked));
      if(review){sector.historyReview=review;review.snap(narrativeProgress.historyReview);sector.actors=[...sector.actors,...review.actors];
        const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
        sector.updateView=(position,...args)=>{update?.(position,...args);review.update(position,lumenHand?.getAbsolutePosition?.(),player.rotation.y);};sector.dispose=()=>{review.dispose();return dispose();};}
    }
    if(sector.id===CARE_SECTOR){
      const care=mountInfirmaryCare(scene,sector.root,infirmaryCareLayout(sector.plan,populationBlocked),{initialRecord:narrativeProgress.infirmaryCare});
      if(care){sector.infirmaryCare=care;sector.actors=[...sector.actors,...care.actors];const dispose=sector.dispose.bind(sector),update=sector.updateView?.bind(sector);sector.updateView=(...args)=>{update?.(...args);care.update(performance.now());};sector.dispose=()=>{care.dispose();return dispose();};}
    }
    if(sector.id==="academic-floor-4"){
      const practice=mountPracticeStations(scene,sector.root,sector.plan,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      sector.practice=practice;sector.actors=[...sector.actors,...practice.actors];
      if(sector.transfigurationLab){sector.actors=[...sector.actors,...sector.transfigurationLab.actors];sector.transfigurationLab.refresh(lessonProgress);}
      const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
      sector.updateView=(...args)=>{update?.(...args);const now=performance.now();practice.update(now);sector.transfigurationLab?.update(now);};
      sector.dispose=()=>{practice.dispose();return dispose();};
    }
    if(sector.id==="academic-floor-2"&&competencyGuideReady(narrativeProgress.castleReview,getNarrativeFacts())){
      const guide=mountCompetencyGuide(scene,sector.root,competencyGuideLayout(sector.plan,populationBlocked));
      if(guide){sector.competencyGuide=guide;guide.refresh(narrativeProgress.castleReview,narrativeProgress.foundationAssessment);sector.actors=[...sector.actors,...guide.actors];const dispose=sector.dispose.bind(sector);sector.dispose=()=>{guide.dispose();return dispose();};}
    }
    if(sector.id==="academic-floor-3"){
      const pulseLayout=trainingPulseLayout(sector.plan,(x,z)=>academicBlocked(sector.id,x,z,sector.plan));
      const pulse=mountTrainingPulse(scene,sector.root,pulseLayout,{blocked:(x,z)=>academicBlocked(sector.id,x,z,sector.plan),onStatus:setStatus,onHit:receipt=>damagePlayerFromGameplay(receipt).changed===true});
      if(pulse){sector.trainingPulse=pulse;sector.actors=[...sector.actors,...pulse.actors];const disposePulse=sector.dispose.bind(sector);sector.dispose=()=>{pulse.dispose();return disposePulse();};}
      const book=mountBookTrial(scene,sector.root,bookTrialLayout(sector.plan,(x,z)=>academicBlocked(sector.id,x,z,sector.plan)),{blocked:(x,z)=>academicBlocked(sector.id,x,z,sector.plan),onStatus:setStatus,onHit:receipt=>damagePlayerFromGameplay(receipt).changed===true,initialRecord:narrativeProgress.bookTrial,reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      if(book){sector.bookTrial=book;sector.actors=[...sector.actors,...book.actors];const disposeBook=sector.dispose.bind(sector);sector.dispose=()=>{book.dispose();return disposeBook();};}
      const wing=mountWingTrial(scene,sector.root,wingTrialLayout(sector.plan,(x,z)=>academicBlocked(sector.id,x,z,sector.plan)),{blocked:(x,z)=>academicBlocked(sector.id,x,z,sector.plan),onStatus:setStatus,onHit:receipt=>damagePlayerFromGameplay(receipt).changed===true,initialRecord:narrativeProgress.wingTrial,reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      if(wing){sector.wingTrial=wing;sector.actors=[...sector.actors,...wing.actors];const disposeWing=sector.dispose.bind(sector);sector.dispose=()=>{wing.dispose();return disposeWing();};}
      const defense=mountDefensePractice(scene,sector.root,sector.plan,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      if(defense){sector.defensePractice=defense;sector.actors=[...sector.actors,...defense.actors];defense.refresh(lessonProgress);
        const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
        sector.updateView=(...args)=>{update?.(...args);defense.update(performance.now());};
        sector.dispose=()=>{defense.dispose();return dispose();};
      }
    }
    if(sector.id==="academic-floor-5"){
      const potionLab=mountPotionLab(scene,sector.root,sector.plan,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      if(potionLab){sector.potionLab=potionLab;sector.actors=[...sector.actors,...potionLab.actors];potionLab.refresh(lessonProgress);
        const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
        sector.updateView=(...args)=>{update?.(...args);potionLab.update(performance.now(),player.position,lumenHand?.getAbsolutePosition?.(),player.rotation.y);};
        sector.dispose=()=>{potionLab.dispose();return dispose();};
      }
    }
    if(sector.id==="academic-floor-6"){
      const creatures=mountCreatureStudy(scene,sector.root,sector.plan);
      if(creatures){sector.creatureStudy=creatures;creatures.refresh(lessonProgress);sector.actors=[...sector.actors,...creatures.actors];const dispose=sector.dispose.bind(sector);sector.dispose=()=>{creatures.dispose();return dispose();};}
      const study=mountHistoryStudy(scene,sector.root,sector.plan);
      if(study){sector.historyStudy=study;study.refresh(lessonProgress);sector.actors=[...sector.actors,...study.actors];
        const dispose=sector.dispose.bind(sector);sector.dispose=()=>{study.dispose();return dispose();};
      }
    }
    if(sector.id===CORRECTION_SECTOR&&correctionEligible(narrativeProgress,getNarrativeFacts())){
      const correction=mountRuneCorrection(scene,sector.root,correctionLayout(sector.plan,populationBlocked));
      if(correction){sector.runeCorrection=correction;correction.refresh(narrativeProgress.runeCorrection);sector.actors=[...sector.actors,...correction.actors];const dispose=sector.dispose.bind(sector);sector.dispose=()=>{correction.dispose();return dispose();};}
    }
    if(sector.id==="academic-floor-7"){
      const rhythm=mountVisualRhythm(scene,sector.root,sector.plan);
      if(rhythm){sector.visualRhythm=rhythm;rhythm.refresh(lessonProgress);sector.actors=[...sector.actors,...rhythm.actors];
        const dispose=sector.dispose.bind(sector);sector.dispose=()=>{rhythm.dispose();return dispose();};
      }
    }
    if(sector.id==="academic-floor-8"){
      const astronomy=mountAstronomyPractice(scene,sector.root,sector.plan,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
      if(astronomy){sector.astronomyPractice=astronomy;astronomy.refresh(lessonProgress);sector.actors=[...sector.actors,...astronomy.actors];
        const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);
        sector.updateView=(...args)=>{update?.(...args);astronomy.update();};
        sector.dispose=()=>{astronomy.dispose();return dispose();};
      }
    }
    if(sector.id==="academic-basement"){
      sector.trail=mountTrailLandmarks(scene,sector.root,sector.plan,academicBlocked,academicLocation);
      sector.trail.refresh(narrativeProgress,getNarrativeFacts());
      const dispose=sector.dispose.bind(sector);sector.dispose=()=>{sector.trail.dispose();return dispose();};
    }
    sector.research=mountResearchGlyphs(scene,sector.root,academicDestination.id);sector.research.refresh(narrativeProgress.research);
    const dispose=sector.dispose.bind(sector);sector.dispose=()=>{sector.research.dispose();return dispose();};
    return sector;
  });
  if(ceremonyEnabled&&!ceremony)ceremony=sectorManager.load(CEREMONY_ID,()=>{
    const sector=makeCeremonyRoom(scene,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
    sector.setProgress(ceremonyProgress);return sector;
  });
  if (enabled && !hall) hall = sectorManager.load("ground-floor-main",()=>{
    const sector=makeHall(scene,{wood:mats.wood.albedoTexture,slate:mats.roof.albedoTexture,brass:mats.trim.albedoTexture},{getClock:()=>({actionDay,actionBlockIndex,registered:arrivalDayClosed&&registration===5}),getClubPartner:()=>coopDone(narrativeProgress.clubCoop)?null:narrativeProgress.clubCoop?.partner??null,portraitPassageOpen:narrativeProgress.portraitPassage?.open===true,exteriorLinkAuthorized:canVisitCloister()});
    sector.exploration=mountHallExploration(scene,sector.root,localStorage);
    sector.research=mountResearchGlyphs(scene,sector.root,"hall");
    sector.research.refresh(narrativeProgress.research);
    sector.castleMagic=mountCastleMagic(scene,sector.root,"hall",{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
    sector.castleMagic.refresh(narrativeProgress.castleMagic);
    sector.clubCoop=narrativeProgress.research?.runes?.includes("lun")?mountClubCoop(scene,sector.root,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true}):null;sector.clubCoop?.snap(narrativeProgress.clubCoop);
    sector.interactionActors=[...stops,...sector.exploration.actors,...passageActors,...sector.castleMagic.actors,...CONTRADICTION_ACTORS,...(sector.clubCoop?.actors??[])];
    const dispose=sector.dispose.bind(sector);
    sector.dispose=()=>{sector.clubCoop?.dispose();sector.castleMagic.dispose();sector.research.dispose();sector.exploration.dispose();return dispose();};
    return sector;
  });
  inside = enabled;
  gardenActive = gardenEnabled;
  cloisterActive=cloisterEnabled;
  ceremonyActive=ceremonyEnabled;
  corujalActive=corujalEnabled;
  districtId=districtEnabled;
  residenceHouse = destination?.id??null;
  academicId=academicDestination?.id??null;
  interiorCamera=isInteriorSector();
  camera.alpha=classicAzimuth();
  camera.upperBetaLimit=interiorCamera?1.23:1.08;
  camera.beta=interiorCamera?1.16:.94;
  setOrtho();
  applyInteriorLights(interiorCamera);
  if(interiorCamera)lanternLights[0].position.set(player.position.x,4.1+player.position.y,player.position.z-1.8);
  hall?.root.setEnabled(inside);
  hall?.light(registration >= 4);
  garden?.root.setEnabled(gardenActive);
  if(gardenActive)garden?.updateReserve?.(player.position);
  cloister?.root.setEnabled(cloisterActive);
  ceremony?.root.setEnabled(ceremonyActive);
  corujal?.root.setEnabled(corujalActive);
  district?.root.setEnabled(!!districtId);
  residence?.root.setEnabled(!!residenceHouse);
  academic?.root.setEnabled(!!academicId);
  outdoorRoot?.setEnabled(!hasLocalSector());
  outdoorResearch?.root.setEnabled(!hasLocalSector());
  ghostResearchCandidate=null;
  for (const mesh of outdoorDetails) mesh.setEnabled(!hasLocalSector());
  if(gardenGateway){gardenGateway.close();gardenGateway.root.setEnabled(!hasLocalSector());}
  arrivalExtension?.update(!hasLocalSector(),player.position.z);
  for (const system of [autumnLeaves, warmFireflies]) {
    if (hasLocalSector() || activeQualityPreset === "low") { system.stop(); system.reset(); }
    else system.start();
  }
  scenicGround.set(academic?.plan.forbidden?"academic-floor-6-forbidden-depth":activeRoom(),localPlan()?.bounds??ARRIVAL_EXTENSION_BOUNDS,isInteriorSector());
  floatingCandles.set(activeRoom(),localPlan()??{walkable:[ARRIVAL_EXTENSION_BOUNDS]},{interior:isInteriorSector(),blocked:(x,z)=>isMovementBlocked(x,z),floorY:0});
  scene.fogMode = hasLocalSector() || activeQualityPreset==="low" ? Scene.FOGMODE_NONE : Scene.FOGMODE_EXP2;
  scene.clearColor = isInteriorSector() ? new Color4(.042,.066,.102,1) : (gardenActive||cloisterActive||districtId)?new Color4(.065,.14,.17,1):new Color4(.075,.13,.18,1);
  applyResearchNight();
  syncMagicLightPolicy();
  document.querySelector("#miniMapPanel strong").textContent = corujalActive?"CORUJAL":ceremonyActive?"CERIMÔNIA":academicId?(academicId.startsWith("academic-floor-")?"NÍVEL "+academicById(academicId).floor:academicId==="academic-basement"?"SUBSOLO":academicId.includes("tower")?"TORRE":"MEZANINO"):residenceHouse?"RESIDÊNCIA":districtId?"PÁTIO":cloisterActive?"CLAUSTRO":gardenActive?"JARDINS":inside?"TÉRREO":"PÁTIO";
  document.getElementById("miniMapCoords").textContent = activeRoom()==="court"?"Pátio central":areaLabel();
  document.getElementById("miniMapPanel").setAttribute("aria-label","Abrir mapa · "+areaLabel());
  document.getElementById("miniMapCanvas").setAttribute("aria-label",areaLabel()+" e objetivo atual");
  document.querySelector(".story-kicker").textContent = corujalActive?"TORRE DOS MENSAGEIROS · CORUJAL":ceremonyActive?"CAPÍTULO 1 · CERIMÔNIA DE SELEÇÃO":academicId?"ACADEMIA · "+areaLabel().toUpperCase():residenceHouse?"RESIDÊNCIA · "+areaLabel().toUpperCase():districtId?areaLabel().toUpperCase()+" · EXPLORAÇÃO":cloisterActive?"CLAUSTRO · EXPLORAÇÃO":gardenActive?"JARDINS · EXPLORAÇÃO":inside?"TÉRREO · O SELO DE MATRÍCULA":"CAPÍTULO 1 · A CHEGADA";
  nearbyActor = null;
  nearbyLantern = null;
  updateStoryUI(); renderScheduleBlock(); renderMiniMap();
  updateHallLocation(performance.now(),true);
}
function changeRoom(enabled,gardenEnabled=false,residenceEnabled=null,academicEnabled=null,hallLanding=null,cloisterEnabled=false,ceremonyEnabled=false,districtEnabled=null,exteriorLink=null) {
  if(exteriorLink&&(!exteriorLinkAuthorized(exteriorLink,exteriorLinkRoomAllowed)||exteriorLink.from.room!==activeRoom()||exteriorLink.to.room!==(enabled?"hall":gardenEnabled?"garden":cloisterEnabled?CLOISTER_ID:null)))return;
  if (pauseMovement || (districtEnabled&&!canVisitDistrict(districtEnabled)) || (ceremonyEnabled&&!canVisitCeremony()) || (cloisterEnabled&&!canVisitCloister()) || (residenceEnabled&&!canVisitResidence(residenceEnabled)) || (academicEnabled&&!(academicEnabled===CORUJAL_ID?canVisitCorujal():canVisitAcademic(academicEnabled)))) return;
  releaseResidencePose();
  pauseMovement = true;
  clearDirectionalInput();
  runSceneTransition(()=>{
    placeAtEntrance(enabled,gardenEnabled,residenceEnabled,academicEnabled,hallLanding,cloisterEnabled,ceremonyEnabled,districtEnabled,exteriorLink);
    showRoom(enabled,gardenEnabled,residenceEnabled,academicEnabled,cloisterEnabled,ceremonyEnabled,districtEnabled);
    pauseMovement = false;
    saveProgress();
  });
}
function exteriorLinkRoomAllowed(room){return room==="garden"?canVisitGarden():room===CLOISTER_ID?canVisitCloister():room==="hall"?canEnter():false;}
function moveThroughExteriorLink(link){
  if(!exteriorLinkAuthorized(link,exteriorLinkRoomAllowed)||link.from.room!==activeRoom())return false;
  const target=link.to.room;changeRoom(target==="hall",target==="garden",null,null,null,target===CLOISTER_ID,false,null,link);return true;
}
function speak(text,tone=null,label=null) {
  clearCeremonyChoices();
  releaseResidencePose();
  document.getElementById("residenceChoices")?.remove();
  document.getElementById("temporusChoices")?.remove();
  document.getElementById("narrativeChoices")?.remove();document.getElementById("yearEncounterOptions")?.remove();document.getElementById("fundamentalAdmissionOptions")?.remove();document.getElementById("semesterMagicExam")?.remove();
  dialogOpen = true;
  const resultLabel=document.getElementById("spellResultLabel");
  if(tone)dialog.dataset.tone=tone;else dialog.removeAttribute("data-tone");
  resultLabel.hidden=!label;resultLabel.textContent=label||"";
  document.getElementById("dialogText").textContent = text;
  dialog.style.display = "block";
}
function temporusWallet(){
  try{return JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")||"null");}catch{return null;}
}
function temporusContext(){return {room:activeRoom(),bonded:temporusBonded,story:storySnapshot(),wallet:temporusWallet(),playerPosition:player.position};}
function temporusRuntimeEligible(){return !!canVisitGarden()&&["Aurora","Brumafria","Raizalta"].includes(selectedHouse);}
function temporusInteractionActors(base){return gardenActive&&!temporusBonded&&temporusRuntimeEligible()?[...base,TEMPORUS_ENCOUNTER]:base;}
function populationSocialActors(){return (academicId?academic?.socialActors?.():residenceHouse?residence?.socialActors?.():districtId?district?.socialActors?.():cloisterActive?cloister?.socialActors?.():gardenActive?garden?.socialActors?.():inside?hall?.socialActors?.():[])||[];}
function activeHallInteractionActors(){const actors=hall?.interactionActors||stops;return facultyMealActive({registered:arrivalDayClosed&&registration===5,actionDay,actionBlockIndex})?actors.filter(a=>!["director","veyr"].includes(a.id)):actors;}
function currentTemporusActors(){if(inside&&atriumSurfaceId)return [];return [...temporusInteractionActors(researchInteractionActors((corujalActive?corujalPlan.actors:ceremonyActive?ceremonyPlan.actors:academicId?academicLocalActors():residenceHouse?residenceInteractions(residenceHouse,privateWingFor(residenceHouse)):districtId?districtById(districtId).actors:cloisterActive?cloisterActors:gardenActive?(garden?.interactionActors||gardenActors):inside?activeHallInteractionActors():storyActors),frameCount)),...populationSocialActors()];}
function updateTemporus(dt,now){
  // Temporus cannot yet resolve stacked surfaces. Cull only while traversing
  // the new vertical route, retaining bond and resetting on return to ground.
  if(inside&&atriumSurfaceId){temporusFollower?.setEnabled(false);temporusMode=null;temporusRoom=null;return;}
  const room=activeRoom(),eligible=temporusRuntimeEligible(),mode=temporusBonded&&eligible?"follow":gardenActive&&garden&&!temporusBonded&&eligible?"encounter":null;
  temporusSniffHint?.update(now,room);temporusTrailHint?.update(now,room);
  if(!mode){if(temporusFollower){temporusFollower.dispose();temporusFollower=null;}temporusMode=null;temporusRoom=null;return;}
  if(!temporusFollower)temporusFollower=createTemporusFollower(scene);
  if(mode!==temporusMode||room!==temporusRoom){
    temporusMode=mode;temporusRoom=room;temporusFollower.setEnabled(true);
    if(mode==="encounter")temporusFollower.placeEncounter({position:TEMPORUS_ENCOUNTER,isBlocked:isMovementBlocked});
    else temporusFollower.reset({playerPosition:player.position,playerYaw:player.rotation.y,isBlocked:isMovementBlocked,heightAt:corujalActive?corujalHeight:inside?grandStairHeight:undefined});
  }
  if(mode==="encounter"){if(!temporusFollower.getStatus().positioned)temporusFollower.placeEncounter({position:TEMPORUS_ENCOUNTER,isBlocked:isMovementBlocked});temporusFollower.updateEncounter({dt,playerPosition:player.position,cameraPosition:camera.position});}
  else temporusFollower.update({dt,playerPosition:player.position,playerYaw:player.rotation.y,cameraPosition:camera.position,isBlocked:isMovementBlocked,heightAt:corujalActive?corujalHeight:inside?grandStairHeight:undefined});
}
function offerTemporusBond(){
  if(!canBondTemporus(temporusContext()))return speak("O pequeno coelho permanece nos Jardins. Conclua sua matrícula e aproxime-se com calma.");
  speak("Um coelho branco observa você com as orelhas erguidas. Um brilho azul desaparece na grama. É Temporus. Ele se aproxima por vontade própria; você pode acolhê-lo ou deixá-lo explorar os Jardins.");
  const choices=document.createElement("div");choices.id="temporusChoices";choices.style.cssText="display:flex;gap:7px;flex-wrap:wrap;margin:0 0 10px";
  const accept=document.createElement("button");accept.type="button";accept.id="temporusBondAccept";accept.textContent="Acolher Temporus";accept.style.cssText="min-height:44px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;padding:8px 10px";
  accept.addEventListener("click",()=>{
    if(restoring||!canBondTemporus(temporusContext()))return speak("A companhia ainda não pode ser registrada.");
    try{if(!saveProgress())throw Error("save");localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),temporusBonded:true}));temporusBonded=true;}
    catch{return speak("Não foi possível registrar a companhia. Tente novamente; o coelho continuará aguardando nos Jardins.");}
    speak("Temporus se aconchega perto de você. Ele acompanhará sua jornada. No Grimório, você pode pedir que fareje personagens próximos, ou use T no teclado. Ele não altera o tempo, nem abre caminhos bloqueados.");
  });
  const later=document.createElement("button");later.type="button";later.id="temporusBondLater";later.textContent="Depois";later.style.cssText=accept.style.cssText;later.addEventListener("click",closeDialog);
  choices.append(accept,later);dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function askTemporusToSniff(mode="person"){
  if(dialogOpen||pauseMovement||restoring||document.querySelector("dialog[open]"))return;
  if(!temporusBonded||!temporusEligible(storySnapshot(),temporusWallet()))return;
  if(!temporusFollower?.getStatus().visible)return speak("Temporus ficou para trás por segurança. Aproxime-se dele para que possa farejar.");
  const room=activeRoom(),actors=currentTemporusActors(),now=performance.now();
  const blocked=(x,z)=>isMovementBlocked(x,z)||(inside&&hall?.doors?.blocked(x,z,player.position)===true);
  if(mode==="trail"){
    if(!narrativeProgress.research?.seal||!canVisitAcademic("academic-basement"))return speak("Temporus só pode marcar a trilha da Câmara da Primeira Luz depois de sua abertura legítima.");
    const targetId=room==="court"?"portal":room==="hall"?"grand-stairs":room==="garden"?"garden-return":room===CLOISTER_ID?cloisterReturn.id:districtId?districtById(districtId).ret.id:residenceHouse?"residence-exit":room==="academic-basement"?"academic-info-camara_da_primeira_luz":"academic-stairs";
    const target=actors.find(a=>a.id===targetId);if(!target||target.locked)return speak("Temporus não encontrou um acesso autorizado neste setor.");
    const bounds=localPlan()?.bounds??{minX:-19.2,maxX:19.2,minZ:-15.2,maxZ:15.5};
    const markers=safeReturnTrail({start:player.position,target,bounds,blocked});
    if(!markers.length)return speak("Temporus não encontrou um trecho seguro daqui. Volte ao corredor autorizado e tente de novo.");
    if(!temporusTrailHint)temporusTrailHint=createTemporusTrailHint(scene);
    temporusSniffHint?.hide();temporusTrailHint.show(markers,now,room);
    return speak("Temporus marcou o trecho seguro até "+target.label+". Siga as marcas e repita o pedido ao mudar de setor. Nenhuma porta foi aberta.");
  }
  let found=null,message="";
  if(mode==="clue"){
    const facts=getNarrativeFacts(),r=narrativeProgress.research;
    const relevant=actors.filter(a=>{
      if(a.id==="discovery-guardian-seal")return inside&&spellUnlocked&&narrativeProgress.guardian.accepted&&!hall?.exploration?.isClaimed(a.id);
      const spell=researchSpellForActor(a.id,r,clarusMastered());
      return RESEARCH_RUNES.some(g=>g.actor===a.id&&g.spell===spell&&!r.runes.includes(g.id)&&(!g.requires||facts[g.requires])&&(!g.event||facts.accessEvents?.includes(g.event)));
    }).map(a=>({...a,available:true}));
    found=nearestVisibleClue({player:player.position,clues:relevant,blocked,bonded:true,visible:true});
    if(!found)return speak("Temporus não encontrou uma pista autorizada e acessível por perto. Nenhum segredo bloqueado foi revelado.");
    message="Temporus fareja uma pista da investigação que você já tem autorização para examinar: "+found.label+".";
  }else if(mode==="patrol"){
    if(actionBlockIndex!==12)return speak("Ainda não é o período de ronda noturna no relógio da academia.");
    found=findNearbyCharacter({playerPosition:player.position,actors:actors.filter(a=>a.kind==="teacher"&&a.routine==="patrol"),isBlocked:blocked,bonded:true,petVisible:true});
    if(!found)return speak("Temporus fareja o corredor; nenhuma ronda visível está por perto. Respeite as áreas autorizadas.");
    message="Temporus percebeu a ronda de "+found.label+" por perto. Mantenha-se nos caminhos permitidos.";
  }else{
    found=findNearbyCharacter({playerPosition:player.position,actors,isBlocked:isMovementBlocked,bonded:true,petVisible:true});
    if(!found)return speak("Temporus fareja o ar, mas não encontra nenhum personagem acessível por perto.");
    message="Temporus fareja o ar. Uma pequena fenda luminosa indica "+found.label+" por perto.";
  }
  if(!temporusSniffHint)temporusSniffHint=createTemporusSniffHint(scene);
  temporusTrailHint?.hide();temporusSniffHint.show(found,now,room);
  speak(message+" Siga o brilho; nenhum caminho foi desbloqueado.");
}
function chooseHousingWing(){
  if(!wingAssignmentAllowed({ownHouse:isOwnResidence(residenceHouse),registration,selectedWing:housingWing}))return speak("A atribuição da ala privada só pode ser feita após a matrícula na sua casa.");
  speak("Escolha sua ala de alojamento: feminina ou masculina. Esta é uma preferência de residência, não altera o protagonista. Apenas a ala escolhida fica aberta no 1º ano. Você também pode cancelar e permanecer no alojamento de acolhimento.");
  const choices=document.createElement("div");choices.id="residenceChoices";
  choices.style.cssText="display:flex;flex-wrap:wrap;gap:7px;margin:0 0 10px";
  for(const wing of residenceWings){
    const button=document.createElement("button");button.type="button";
    button.dataset.housingWing=wing.id;button.textContent="Atribuir "+wing.label.toLowerCase();
    button.style.cssText="min-height:44px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;padding:8px 10px";
    button.addEventListener("click",()=>{
      // Validate again at selection time and never silently reassign a resident.
      if(!wingAssignmentAllowed({ownHouse:isOwnResidence(residenceHouse),registration,selectedWing:housingWing}))return speak("A atribuição já foi registrada.");
      const currentHouse=residenceHouse;
      try{
        if(!saveProgress())throw Error("position");
        localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),housingWing:wing.id}));
      }catch{return speak("Não foi possível salvar a atribuição. Tente novamente.");}
      housingWing=wing.id;
      closeDialog();clearDirectionalInput();pauseMovement=true;
      runSceneTransition(()=>{
        showRoom(false,false,currentHouse);
        pauseMovement=false;
        speak(wing.label+" · A porta desta ala foi aberta. O dormitório do 1º ano está pronto; os outros anos permanecem fechados.");
      });
    });
    choices.append(button);
  }
  dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function appendAcademicRoutes(choices,includeGround=false){
  const add=(id,label,allowed,reason)=>{
    const button=document.createElement("button");button.type="button";button.dataset.academicSector=id;
    button.textContent=label+(allowed?" · Entrar":" · Selado");
    button.style.cssText="min-height:44px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;padding:8px 10px;text-align:left";
    if(!allowed){button.dataset.locked="true";button.setAttribute("aria-label",label+" · Selado. "+reason);}
    button.addEventListener("click",()=>{
      if(id==="hall"){closeDialog();changeRoom(true);return;}
      if(!canVisitAcademic(id)){document.getElementById("dialogText").textContent=label+" • "+reason;return;}
      if(id===academicId){closeDialog();return;}
      closeDialog();changeRoom(false,false,null,id);
    });choices.append(button);
  };
  if(includeGround)add("hall","1º nível · Térreo",true,"");
  for(const sector of academicRouteChoices(getAcademicState())){
    if(academicById(sector.id).parent)continue; // linked annexes are reached from their actual parent rooms
    add(sector.id,sector.label,sector.allowed,sector.reason);
  }
}
function academicStairChoices(){
  speak("Escadaria principal • As permissões conquistadas continuam válidas. Os setores selados abrem apenas por orientação e condições narrativas.");
  const choices=document.createElement("div");choices.id="residenceChoices";choices.style.cssText="display:flex;flex-direction:column;gap:7px;margin:0 0 10px;max-height:42vh;overflow:auto";
  appendAcademicRoutes(choices,true);dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function enterHousePortal(id){
  if(!inside||atriumSurfaceId||pauseMovement||restoring||transitionBusy)return;
  const state=housePortalAvailable(id,player.position,{selectedHouse,registration},isMovementBlocked);
  if(!state.ok){
    if(state.reason==="approach")return speak("Aproxime-se da entrada da comunal.");
    return speak(state.portal.label+" • Entrada selada. Para visitar esta casa, é necessário obter uma senha válida, convite ou acompanhamento autorizado de professor.","blocked","Acesso protegido");
  }
  const a=state.portal;
  if(!canVisitResidence(a.house))return speak("Entrada selada. Conclua primeiro a matrícula.","blocked","Acesso protegido");
  const enteringHall=hall;
  if(!enteringHall?.housePortals?.open(a.house))return;
  pauseMovement=true;clearDirectionalInput();
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true;
  // Let the paired leaves visibly part before the ordinary sector transition.
  setTimeout(()=>{
    pauseMovement=false;
    if(!inside||hall!==enteringHall||restoring||transitionBusy||!canVisitResidence(a.house))return;
    changeRoom(false,false,a.house,null,a);
  },reduced?0:700);
}
function residenceEntranceChoice(){
  speak("Grande escadaria • Sua matrícula abre a residência de sua casa e o nível de Vida Acadêmica. As demais alas exigem autorização; as permissões já conquistadas permanecem válidas.");
  const choices=document.createElement("div");choices.id="residenceChoices";
  choices.style.cssText="display:flex;flex-wrap:wrap;gap:7px;margin:0 0 10px;max-height:42vh;overflow:auto";
  for(const house of houseResidences){
    const allowed=canVisitResidence(house.id);
    const button=document.createElement("button");
    button.type="button";button.dataset.residence=house.id;
    button.textContent=house.name+(allowed?" · Entrar":" · Bloqueada");
    button.style.cssText="min-height:44px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;padding:8px 10px";
    button.addEventListener("click",()=>{
      if(!canVisitResidence(house.id)){
        document.getElementById("dialogText").textContent=house.name+" • Acesso bloqueado. É necessário um convite, senha válida ou acompanhamento de professor.";
        return;
      }
      closeDialog();changeRoom(false,false,house.id);
    });
    choices.append(button);
  }
  appendAcademicRoutes(choices);
  dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function journeyReflectionDialogue(actor,type="interact",choice=null){
 const world=academic?.competencyGuide;if(!world)return false;
 const r=reflectionAction(narrativeProgress.foundationAssessment,narrativeProgress.castleReview,getNarrativeFacts(),{actor:actor.id,type,choice,room:activeRoom(),position:player.position},world.layout,isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,foundationAssessment:r.record}))return speak("Não foi possível guardar a reflexão."),true;
 if(r.changed)world.refresh(narrativeProgress.castleReview,r.record);
 speak(r.message,r.completed?"success":null,"O caderno da jornada");
 if(r.choices){const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;gap:7px";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.journeyReflection=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.competencyGuide===world)journeyReflectionDialogue(actor,"record",c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}return true;
}
function competencyGuideDialogue(actor,type="interact",choice=null){
 const world=academic?.competencyGuide;if(!world)return false;
 const r=competencyGuideAction(narrativeProgress.castleReview,getNarrativeFacts(),{actor:actor.id,type,choice,room:activeRoom(),position:player.position},world.layout,isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,castleReview:r.record}))return speak("Não foi possível guardar a ficha de competência."),true;
 if(r.changed)world.refresh(r.record,narrativeProgress.foundationAssessment);
 speak(r.message,r.completed?"success":null,"O guia de competências");
 if(type==="interact"&&r.record?.guide?.length===5&&reflectionReady(narrativeProgress.foundationAssessment)&&REFLECTION_ACTORS[narrativeProgress.foundationAssessment.reflection?.length??0]===actor.id){const group=document.createElement("div"),b=document.createElement("button");group.id="narrativeChoices";b.id="journeyReflectionOpen";b.type="button";b.textContent="Registrar reflexão no caderno";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.competencyGuide===world)journeyReflectionDialogue(actor);};group.append(b);dialog.insertBefore(group,document.getElementById("dialogClose"));}
 if(r.choices||r.bind){const group=document.createElement("div");group.id="narrativeChoices";for(const c of r.bind?[{id:"bind",label:"Encadernar o guia"}]:r.choices){const b=document.createElement("button");b.type="button";b.dataset.competencyGuide=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.competencyGuide===world)competencyGuideDialogue(actor,r.bind?"bind":"answer",c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}
 return true;
}
function foundationFragmentsDialogue(id,choice=null){
 const r=fragmentAction(narrativeProgress,getNarrativeFacts(),{type:choice?"answer":"collect",choice,actor:id,room:activeRoom(),position:player.position},isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,fieldNotes:r.record}))return speak("Não foi possível guardar a conferência."),true;
 speak(r.message,r.completed?"success":null,"Fragmentos da fundação");
 if(r.choices){const choices=document.createElement("div");choices.id="narrativeChoices";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.fragmentChoice=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id===id)foundationFragmentsDialogue(id,c.id);};choices.append(b);}dialog.insertBefore(choices,document.getElementById("dialogClose"));}
 return true;
}
function appendFoundationFragments(id){
 const a=fragmentTarget(narrativeProgress.fieldNotes);
 if(!a||a.id!==id||a.room!==activeRoom()||!fragmentsEligible(narrativeProgress.guardian,narrativeProgress.research,getNarrativeFacts()))return;
 const choices=document.getElementById("narrativeChoices")??document.createElement("div"),b=document.createElement("button");if(document.getElementById("foundationFragments"))return;choices.id="narrativeChoices";b.id="foundationFragments";b.type="button";b.textContent=id==="elowen"?"Catalogar os fragmentos":id==="portrait"?"Reexaminar a anotação da guardiã":"Reexaminar a folha dos arquitetos";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id===id)foundationFragmentsDialogue(id);};choices.append(b);if(!choices.parentNode)dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function guardianCounsel(choice){
 const result=counselAction(narrativeProgress.returnTrail,narrativeProgress,getNarrativeFacts(),{type:choice?"answer":"interact",choice,room:activeRoom(),actor:"portrait",position:player.position},isMovementBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,returnTrail:result.record}))return speak("Não foi possível guardar o conselho."),true;
 speak(result.message,result.completed?"success":null,"O conselho do guardião");
 if(result.choices){const group=document.createElement("div");group.id="narrativeChoices";for(const option of result.choices){const b=document.createElement("button");b.type="button";b.dataset.counselChoice=option.id;b.textContent=option.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(inside&&dialogOpen&&nearbyActor?.id==="portrait")guardianCounsel(option.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}
 return true;
}
function portraitNarrative(action){
  const result=guardianAction(narrativeProgress,getNarrativeFacts(),action);
  if(!result.handled)return false;
  if(result.changed&&!saveNarrativeProgress(result.progress)){
    speak("Não foi possível registrar a missão. Verifique o armazenamento e tente novamente.");return true;
  }
  speak(result.message+(action.type==="interact"&&eligiblePortraitPassage(narrativeProgress,getNarrativeFacts())?" Você já possui os registros e a autorização necessários para o atalho local de circulação: observe o quadro articulado junto à divisa com a Galeria da Taça.":""));
  if(action.type==="interact"&&narrativeProgress.guardian.reported&&getNarrativeFacts().architectPage&&getNarrativeFacts().guardianPage){
    const choices=document.createElement("div");choices.id="narrativeChoices";
    const b=document.createElement("button");b.type="button";b.id="catalogFieldNotes";b.textContent="Catalogar a procedência das páginas";
    b.style.cssText="min-height:44px;width:100%;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    b.addEventListener("click",()=>{if(inside&&nearbyActor?.id==="portrait"&&dialogOpen)catalogFieldDialogue();});
    choices.append(b);
    if(narrativeProgress.returnTrail?.counsel==="prepared"){const counsel=document.createElement("button");counsel.id="guardianCounsel";counsel.type="button";counsel.textContent="Pedir conselho sobre a rota";counsel.style.cssText=b.style.cssText;counsel.onclick=()=>{if(inside&&nearbyActor?.id==="portrait"&&dialogOpen)guardianCounsel();};choices.append(counsel);}
    dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  if(result.prompt){
    const choices=document.createElement("div");choices.id="narrativeChoices";
    choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
    for(const option of guardianChoices){
      const button=document.createElement("button");button.type="button";button.dataset.narrativeAnswer=option.id;
      button.textContent=option.label;
      button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
      button.addEventListener("click",()=>{
        if(!inside||nearbyActor?.id!=="portrait"||!dialogOpen)return;
        portraitNarrative({type:"answer",actor:"portrait",choice:option.id});
      });
      choices.append(button);
    }
    dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  if(action.type==="interact")appendFoundationFragments("portrait");
  return true;
}
function catalogFieldDialogue(choice){
 const result=applyFieldNotesAction(narrativeProgress,getNarrativeFacts(),{type:"catalog",room:activeRoom(),actor:"portrait",choice});
 if(!result.handled)return;
 if(result.changed&&!saveNarrativeProgress(result.progress))return speak("Não foi possível guardar o registro. Tente novamente sem perder as páginas.");
 speak(result.message,result.completed?"success":null,result.completed?"Notas de procedência · concluída":null);
 if(result.choices){const choices=document.createElement("div");choices.id="narrativeChoices";choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
  for(const option of result.choices){const b=document.createElement("button");b.type="button";b.dataset.catalogAnswer=option.id;b.textContent=option.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";b.addEventListener("click",()=>{if(inside&&nearbyActor?.id==="portrait"&&dialogOpen)catalogFieldDialogue(option.id);});choices.append(b);}
  dialog.insertBefore(choices,document.getElementById("dialogClose"));
 }
}
function recordGreenhouseFieldNote(actor){
 if(!actor?.id?.startsWith("greenhouse-"))return null;
 const result=applyFieldNotesAction(narrativeProgress,getNarrativeFacts(),{type:"observe",room:activeRoom(),actor:actor.id});
 if(!result.changed)return null;
 return saveNarrativeProgress(result.progress)?result.message:"Não foi possível guardar esta observação. Você pode repeti-la depois.";
}
function signalNotebookDialogue(action){
  const context={...action,room:activeRoom(),actor:nearbyActor?.id,position:{x:player.position.x,z:player.position.z}};
  if(!dialogOpen||restoring||transitionBusy)return false;
  const result=notebookAction(narrativeProgress.signalNotebook,narrativeProgress.research,getNarrativeFacts(),context);
  if(!result.handled)return false;
  if(result.changed&&!saveNarrativeProgress({...narrativeProgress,signalNotebook:result.record})){
    speak("Não foi possível guardar o caderno. Retorne ao medalhão para tentar novamente.");return true;
  }
  speak(result.message,result.completed?"success":null,result.completed?"O desenho do sinal · concluída":"Caderno de observação");
  if(result.exercise){
    const controls=notebookControls({result,onAction:next=>{
      if(!dialogOpen||activeRoom()!=="court"||nearbyActor?.id!=="research-medallion"||notebookView(narrativeProgress.signalNotebook).completed!==result.progress)return;
      signalNotebookDialogue(next);
    }});
    dialog.insertBefore(controls,document.getElementById("dialogClose"));
  }
  return true;
}
function magicIntent(spell,kind,actor=nearbyActor,authority=null,extraState={}){
  return planLote8Magic({spell,kind,state:{...quickSpellState(),questStep,registration,prepared,...extraState},room:activeRoom(),origin:player.position,actor,authority,isBlocked:isMovementBlocked});
}
function blockMagicIntent(intent){return speak(intent.message,"blocked","Conjuração não aplicada");}
// Persist story + block before committing any new lantern or matrícula state.
// The rest of the story snapshot, including campaign progression, is retained.
function persistMagicStoryPatch(patch){
  if(restoring||!progressRestoreComplete)return null;
  const block=actionSchedule&&!pauseMovement?nextScheduleBlock(actionBlockIndex,actionSchedule.schoolWeek.dailyBlocks.length,arrivalDayClosed):actionBlockIndex;
  const minute=block===actionBlockIndex?actionMinute:0;
  try{
    if(!saveProgress())return null;
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),...patch,actionBlockIndex:block,actionMinute:minute}));
    return {block,minute};
  }catch{return null;}
}
function applyMagicStoryBlock(saved){
  if(saved.block!==actionBlockIndex)actionMinuteCarry=0;
  actionBlockIndex=saved.block;actionMinute=saved.minute;applyResearchNight();renderScheduleBlock();
}
function patrolDialogue(actorId,action={type:"interact"}){
 if(restoring||transitionBusy||atriumSurfaceId)return false;
 const room=activeRoom(),a=actorId===PATROL_BOARD&&room===PATROL_SECTOR?patrolBoardActor(academic?.plan,isMovementBlocked):room==="court"?storyActors.find(a=>a.id===actorId):null;
 if(!a)return false;
 const result=patrolAction(narrativeProgress.patrolBriefing,narrativeProgress,getNarrativeFacts(),{...action,actor:a,room,position:player.position},isMovementBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,patrolBriefing:result.record})){speak("Não foi possível guardar o registro. Tente novamente.");return true;}
 speak(result.message,result.completed?"success":null,result.completed?"As regras da ronda · concluída":null);
 const controls=patrolControls(result,next=>{if(dialogOpen&&nearbyActor?.id===actorId&&!patrolDialogue(actorId,next))speak("Aproxime-se de novo para retomar a consulta.");});
 if(controls)dialog.insertBefore(controls,document.getElementById("dialogClose"));
 return true;
}
function finalRuneReviewDialogue(action){
 const r=finalRuneReviewAction(narrativeProgress,getNarrativeFacts(),{...action,room:activeRoom(),position:player.position},isMovementBlocked);
 if(!r.handled)return false;
 const intent=r.cast?magicIntent(r.cast,"research",nearbyActor,r):null;
 if(intent&&!intent.ok)return blockMagicIntent(intent),true;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,translation:r.record}))return speak("Não foi possível guardar a revisão."),true;
 if(r.cast)playLumen(false,r.cast,intent.target,intent,true);
 speak(r.message,r.completed?"success":r.cast??null,"Última revisão de símbolos");return true;
}
function researchDialogue(action){
  if(finalRuneReviewDialogue(action))return true;
  if(action.actor==="research-vor"&&fieldInvestigationDialogue("runic",action))return true;
  if((action.actor==="research-seal"||action.actor==="elowen")&&fieldInvestigationDialogue("castle",action))return true;
  const result=applyResearchAction(narrativeProgress,getNarrativeFacts(),action);
  if(!result.handled)return false;
  const intent=result.cast?magicIntent(result.cast,"research",nearbyActor,result):null;
  if(intent&&!intent.ok){blockMagicIntent(intent);return true;}
  if(result.changed&&!saveNarrativeProgress(result.progress,result.nightStart?12:actionBlockIndex)){
    speak("Não foi possível guardar a evidência. Verifique o armazenamento e tente novamente.");return true;
  }
  if(result.sealOpened&&academicId==="academic-basement"){
    const id=academicId;lastAcademicDisposal=sectorManager.unload();academic=null;
    showRoom(false,false,null,id);
  }
  if(result.cast)playLumen(false,result.cast,intent.target,intent,true);
  speak(result.message,result.sealOpened?"success":result.cast??(action.type==="cast"?"blocked":null),
    result.sealOpened?"Primeiro selo conquistado":result.cast?(result.rune?"Runa registrada":result.cast==="clarus"?"Clarus · observação":"Lumen · observação"):action.type==="cast"?"Conjuração não aplicada":null);
  if(action.type==="interact"&&action.actor==="research-medallion"&&activeRoom()==="court"&&nearbyActor?.id==="research-medallion"&&notebookEligible(narrativeProgress.research,getNarrativeFacts())){
    // Keep the canonical medallion dialogue and all casts intact. Explicit
    // optional entry avoids competing with the nighttime observation gate.
    const controls=document.createElement("div"),button=document.createElement("button");
    controls.id="narrativeChoices";button.type="button";button.id="signalNotebookOpen";
    button.textContent=notebookDone(narrativeProgress.signalNotebook)?"Revisar cópia registrada":"Copiar sinais no caderno";
    button.style.cssText="min-height:44px;padding:8px 14px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.addEventListener("click",()=>signalNotebookDialogue({type:"interact"}));
    controls.append(button);dialog.insertBefore(controls,document.getElementById("dialogClose"));
  }
  if(action.type==="interact"&&action.actor==="research-medallion"&&activeRoom()==="court"&&runeReviewEligible(narrativeProgress,getNarrativeFacts())&&!narrativeProgress.translation?.review&&!runeReviewDone(narrativeProgress.translation)){
    const choices=document.getElementById("narrativeChoices")??document.createElement("div"),b=document.createElement("button");choices.id="narrativeChoices";b.id="finalRuneReviewStart";b.type="button";b.textContent="Iniciar revisão dos quatro símbolos";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&nearbyActor?.id==="research-medallion")finalRuneReviewDialogue({type:"review-start",actor:"research-medallion"});};choices.append(b);if(!choices.parentNode)dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  if(result.prompt){
    const choices=document.createElement("div");choices.id="narrativeChoices";
    choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
    for(const option of result.choices??researchAuthorizationChoices){
      const button=document.createElement("button");button.type="button";button.dataset.researchAnswer=option.id;button.textContent=option.label;
      button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
      button.addEventListener("click",()=>{
        if(hasLocalSector()||nearbyActor?.id!=="elowen"||!dialogOpen)return;
        researchDialogue({type:"answer",actor:"elowen",choice:option.id});
      });
      choices.append(button);
    }
    dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  if(action.type==="interact"&&action.actor==="elowen"&&coopEligible(narrativeProgress,getNarrativeFacts())&&!coopDone(narrativeProgress.clubCoop)){
    appendCoopOffer("elowen",narrativeProgress.clubCoop?"Recomeçar as placas em estudo individual":"Pedir orientação para praticar as placas individualmente","solo");
  }
  if(action.type==="interact"&&action.actor===PATROL_MENTOR&&narrativeProgress.patrolBriefing?.events.length===3&&patrolEligible(narrativeProgress,getNarrativeFacts())){
    const choices=document.getElementById("narrativeChoices")??document.createElement("div"),button=document.createElement("button");
    choices.id="narrativeChoices";button.type="button";button.id="patrolReview";button.textContent="Revisar pedido da ronda";button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.addEventListener("click",()=>{if(dialogOpen&&nearbyActor?.id===PATROL_MENTOR)patrolDialogue(PATROL_MENTOR);});choices.append(button);if(!choices.parentNode)dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  if(action.type==="interact"&&action.actor==="elowen")appendFoundationFragments("elowen");
  return true;
}
function corujalumeDialogue(actor,choice=null){
 const world=corujal;if(!corujalActive||!world||actor?.kind!=="creature-encounter"||nearbyActor?.id!==actor.id)return false;
 const status=world.encounterStatus(),r=corujalumeAction(narrativeProgress.creatureEncounters,getNarrativeFacts(),{actor:actor.id,room:activeRoom(),position:player.position,type:choice?"answer":"observe",choice},{blocked:corujalBlocked,height:corujalHeight,owl:status.owl,replayLanded:status.landed,canStart:status.canStart||status.stage===0&&status.owl.perched});
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,creatureEncounters:r.record}))return speak("Não foi possível guardar a observação."),true;
 if(r.start)world.requestObservationFlight(player.position);
 speak(r.message,r.completed?"success":null,"Observação · Corujalume");
 if(r.choices){const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;gap:7px";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.corujalumeAnswer=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&corujal===world&&nearbyActor?.id===actor.id)corujalumeDialogue(actor,c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}return true;
}
function lumifelisDialogue(actor,choice=null){
 const world=garden?.lumifelis;if(!gardenActive||!world||actor?.kind!=="creature-encounter"||nearbyActor?.id!==actor.id)return false;
 const status=world.status(),r=creatureEncounterAction(narrativeProgress.creatureEncounters,getNarrativeFacts(),{actor:actor.id,room:activeRoom(),position:player.position,type:choice?"answer":"observe",choice},{blocked:gardenBlocked,visible:status.visible,settled:status.settled,creaturePosition:status.position});
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,creatureEncounters:r.record}))return speak("Não foi possível guardar a observação."),true;
 speak(r.message,r.completed?"success":null,"Observação · Lumifelis");
 if(r.choices){const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;gap:7px";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.creatureEncounterAnswer=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&garden?.lumifelis===world&&nearbyActor?.id===actor.id)lumifelisDialogue(actor,c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}return true;
}
function pirilampoDialogue(actor,choice=null){
 const world=garden?.pirilampo;if(!gardenActive||!world||actor?.kind!=="creature-encounter"||nearbyActor?.id!==actor.id)return false;
 const status=world.status(),r=pirilampoAction(narrativeProgress.creatureEncounters,getNarrativeFacts(),{actor:actor.id,room:activeRoom(),position:player.position,type:choice?"answer":"observe",choice},{blocked:gardenBlocked,observation:status});
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,creatureEncounters:r.record}))return speak("Não foi possível guardar a observação."),true;
 speak(r.message,r.completed?"success":null,"Observação · Pirilampo-real");
 if(r.choices){const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;gap:7px";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.pirilampoAnswer=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&garden?.pirilampo===world&&nearbyActor?.id===actor.id)pirilampoDialogue(actor,c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}return true;
}
function raposaDialogue(actor,choice=null){
 const world=garden?.raposa;if(!gardenActive||!world||actor?.kind!=="creature-encounter"||nearbyActor?.id!==actor.id)return false;
 const status=world.status(),r=raposaAction(narrativeProgress.creatureEncounters,getNarrativeFacts(),{actor:actor.id,room:activeRoom(),position:player.position,type:choice?"answer":"observe",choice},{blocked:gardenBlocked,motion:status});
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,creatureEncounters:r.record}))return speak("Não foi possível guardar a observação."),true;
 speak(r.message,r.completed?"success":null,"Observação · Raposa-de-Bruma");
 if(r.choices){const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;gap:7px";for(const c of r.choices){const b=document.createElement("button");b.type="button";b.dataset.raposaAnswer=c.id;b.textContent=c.label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&garden?.raposa===world&&nearbyActor?.id===actor.id)raposaDialogue(actor,c.id);};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}return true;
}
function creatureStudyDialogue(actor,action={type:"interact"}){
 const world=academic?.creatureStudy;
 if(!world||actor?.kind!=="creature-study"||nearbyActor?.id!==actor.id||action.type!=="interact"&&!dialogOpen)return false;
 const result=applyCreatureStudyAction(lessonProgress,{...action,registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.layout,isBlocked:isMovementBlocked});
 if(!result.handled)return false;
 if(result.changed&&!saveLessonProgress(result.progress)){speak("Não foi possível registrar a consulta. Tente novamente.");return true;}
 if(result.changed&&result.ok){const desk=world.layout.desk;player.rotation.y=Math.atan2(desk.x-player.position.x,desk.z-player.position.z);}
 speak(result.message,result.completed?"success":result.ok?null:"blocked","Introdução às Criaturas · Morgana Whitethorn");
 if(result.choices){
   const controls=document.createElement("div");controls.id="narrativeChoices";controls.style.cssText="display:grid;gap:7px;margin:0 0 10px";
   for(const c of result.choices){const button=document.createElement("button");button.type="button";button.dataset.creatureStudyAnswer=c.id;button.textContent=c.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.addEventListener("click",()=>{if(dialogOpen&&academic?.creatureStudy===world&&nearbyActor?.id===actor.id)creatureStudyDialogue(actor,{type:"submit",answer:c.id});});controls.append(button);}
   dialog.insertBefore(controls,document.getElementById("dialogClose"));
 }
 return true;
}
function historyStudyDialogue(actor,action={type:"interact"}){
 const world=academic?.historyStudy;
 if(!world||actor?.kind!=="history-study"||nearbyActor?.id!==actor.id||action.type!=="interact"&&!dialogOpen)return false;
 const result=applyHistoryStudyAction(lessonProgress,{...action,registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.layout,isBlocked:isMovementBlocked});
 if(!result.handled)return false;
 if(result.changed&&!saveLessonProgress(result.progress)){speak("Não foi possível registrar a consulta. Tente novamente.");return true;}
 if(result.changed&&result.ok){const i=world.layout.actors.findIndex(a=>a.id===actor.id),desk=world.layout.desks[i];player.rotation.y=Math.atan2(desk.x-player.position.x,desk.z-player.position.z);}
 speak(result.message,result.completed?"success":result.ok?null:"blocked","História · Magnus Everhart");
 if(result.choices){
   const controls=document.createElement("div");controls.id="narrativeChoices";controls.style.cssText="display:grid;gap:7px;margin:0 0 10px";
   for(const c of result.choices){const button=document.createElement("button");button.type="button";button.dataset.historyStudyAnswer=c.id;button.textContent=c.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.addEventListener("click",()=>{if(dialogOpen&&academic?.historyStudy===world&&nearbyActor?.id===actor.id)historyStudyDialogue(actor,{type:"submit",answer:c.id});});controls.append(button);}
   dialog.insertBefore(controls,document.getElementById("dialogClose"));
 }
 return true;
}
function herbologyDialogue(action={type:"interact"}){
 if(!gardenActive||activeRoom()!=="garden"||nearbyActor?.kind!=="herbology-practice")return false;
 const id=nearbyActor.id;
 if(action.type!=="interact"&&!dialogOpen)return false;
 const result=applyHerbologyAction(lessonProgress,{...action,registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:id,room:activeRoom(),position:player.position,layout:HERBOLOGY_LAYOUT,isBlocked:gardenBlocked});
 if(!result.handled)return false;
 if(result.changed&&!saveLessonProgress(result.progress)){speak("Não foi possível guardar a observação. Tente novamente.");return true;}
 if(result.changed&&result.ok){const a=HERBOLOGY_LAYOUT.actors.find(a=>a.id===id),fixture=HERBOLOGY_LAYOUT[["lumi","bruma","foliageA","foliageB"].some(k=>id.endsWith(k))?"bench":["trayG","trayS","lily","lilyIncomplete"].some(k=>id.endsWith(k))?"trays":["root","stem","leaf","lilyReference"].some(k=>id.endsWith(k))?"anatomy":"folio"];player.rotation.y=Math.atan2(fixture.x-player.position.x,a.z-player.position.z);}
 speak(result.message,result.completed?"success":result.ok?null:"blocked","Herbologia · Lysandra Florent");
 if(result.choices){
  const controls=document.createElement("div");controls.id="narrativeChoices";controls.style.cssText="display:grid;gap:7px;margin:0 0 10px";
  for(const c of result.choices){const button=document.createElement("button");button.type="button";button.dataset.herbologyAnswer=c.id;button.textContent=c.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
   button.addEventListener("click",()=>{if(dialogOpen&&gardenActive&&nearbyActor?.id===id)herbologyDialogue({type:"submit",answer:c.id});});controls.append(button);}
  dialog.insertBefore(controls,document.getElementById("dialogClose"));
 }
 return true;
}
function herbariumDialogue(action){
 if(!gardenActive||activeRoom()!=="garden"||nearbyActor?.kind!=="herbarium")return false;
 const id=nearbyActor.id;
 if(action.type!=="interact"&&!dialogOpen)return false;
 const result=herbariumAction(narrativeProgress.herbarium,narrativeProgress,getNarrativeFacts(),{...action,actor:id,room:activeRoom(),position:player.position},HERBARIUM_ACTORS,gardenBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,herbarium:result.record})){speak("Não foi possível guardar a ficha. Tente novamente.");return true;}
 speak(result.message,result.completed?"success":null,result.completed?"Herbário · registro conferido":"Herbário de consulta");
 if(result.form||result.review){
   const controls=herbariumControls({result,onAction:next=>{if(gardenActive&&activeRoom()==="garden"&&dialogOpen&&nearbyActor?.id===id)herbariumDialogue(next);}});
   dialog.insertBefore(controls,document.getElementById("dialogClose"));
 }
 return true;
}
function fieldInvestigationDialogue(kind,action){
  const room=activeRoom(),history=kind==="history",runic=kind==="runic",translation=kind==="translation",castle=kind==="castle",assessment=kind==="assessment",apply=history?applyHistoryInvestigationAction:runic?applyRunicReviewAction:translation?applyTranslationAction:castle?applyCastleReviewAction:assessment?applyFoundationAssessmentAction:applyBotanyAction;
  const result=apply(narrativeProgress,getNarrativeFacts(),{...action,room,...(castle?{anchor:nearbyActor,position:player.position,isBlocked:isMovementBlocked}:{})});
  if(!result.handled)return false;
  const intent=result.cast?magicIntent(result.cast,"research",nearbyActor,result):null;
  if(intent&&!intent.ok){blockMagicIntent(intent);return true;}
  if(result.changed&&!saveNarrativeProgress(result.progress)){
    speak("Não foi possível guardar a observação. Verifique o armazenamento e tente novamente.");return true;
  }
  if(assessment&&result.changed)academic?.competencyGuide?.refresh(narrativeProgress.castleReview,narrativeProgress.foundationAssessment);
  if(result.cast)playLumen(false,result.cast,intent.target,intent,true);
  speak(result.message,result.completed?"success":result.cast??null,result.completed?(history?"Registros da fundação · concluído":runic?"O traçado das runas · concluído":translation?"Dez runas · leitura conferida":castle?"Relato da Primeira Luz · confirmado":assessment?"Relatório de fundamentos · registrado":"Ecos nas Estufas · concluído"):result.cast?"Lumen · observação":null);
  if(result.mapOffer){const group=document.createElement("div"),b=document.createElement("button");group.id="narrativeChoices";b.id="altarMapRecord";b.type="button";b.textContent="Registrar ponto no atlas";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(dialogOpen&&activeRoom()===room&&nearbyActor?.id===action.actor)fieldInvestigationDialogue("castle",{type:"map-record",actor:action.actor});};group.append(b);dialog.insertBefore(group,document.getElementById("dialogClose"));}
  if(result.choices){
    const choices=document.createElement("div");choices.id="narrativeChoices";
    choices.style.cssText="display:grid;gap:7px;margin:0 0 10px;max-height:42vh;overflow:auto";
    if(result.glyph){
      const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
      svg.setAttribute("viewBox","-.36 -.36 .72 .72");svg.setAttribute("role","img");svg.setAttribute("aria-label",result.glyphLabel??"Sinal rúnico "+result.glyphIndex+" de dez");
      svg.dataset[assessment?"assessmentGlyph":"translationGlyph"]=String(result.glyphIndex);svg.style.cssText="width:96px;height:96px;margin:0 auto;border:1px solid #b9a575;border-radius:12px;background:#102535";
      for(const [x1,y1,x2,y2] of result.glyph){
        const stroke=document.createElementNS(ns,"line");for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:"#f2d99a","stroke-width":.042,"stroke-linecap":"round"}))stroke.setAttribute(k,String(v));svg.append(stroke);
      }
      choices.append(svg);
    }
    for(const option of result.choices){
      const button=document.createElement("button");button.type="button";button.dataset[history?"historyAnswer":runic?"runicAnswer":translation?"translationAnswer":castle?"castleAnswer":assessment?"assessmentAnswer":"botanyAnswer"]=option.id;
      button.textContent=option.label;
      button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
      button.addEventListener("click",()=>{
        if(activeRoom()!==room||nearbyActor?.id!==action.actor||!dialogOpen)return;
        fieldInvestigationDialogue(kind,{type:"answer",actor:action.actor,choice:option.id});
      });
      choices.append(button);
    }
    dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  // Optional service permit alongside the existing foundation evaluation;
  // never steals its answers or grants a licence merely by opening dialogue.
  if(assessment&&action.type==="interact"&&maintenanceLicenseEligible(narrativeProgress,getNarrativeFacts())&&nearbyActor?.id===action.actor){
    const controls=document.getElementById("narrativeChoices")??document.createElement("div");controls.id="narrativeChoices";
    const button=document.createElement("button");button.type="button";button.id="maintenanceLicenseRequest";button.textContent=hasMaintenanceLicense(narrativeProgress.maintenanceLicense)?"Consultar licença de serviço":"Solicitar licença de manutenção";button.style.cssText="min-height:44px;padding:8px 14px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.addEventListener("click",()=>maintenanceLicenseDialogue("interact"));controls.append(button);if(!controls.parentNode)dialog.insertBefore(controls,document.getElementById("dialogClose"));
  }
  return true;
}
function maintenanceLicenseDialogue(type){
  if(!dialogOpen||academicId!=="academic-floor-2"||nearbyActor?.id!=="academic-info-coordenacao_academica"||isMovementBlocked(player.position.x,player.position.z))return false;
  const result=maintenanceLicenseAction(narrativeProgress,getNarrativeFacts(),{room:activeRoom(),actor:nearbyActor.id,type,choice:type==="answer"?"accept-maintenance-license":undefined,position:player.position});
  if(!result.handled)return false;
  if(result.changed&&!saveNarrativeProgress({...narrativeProgress,maintenanceLicense:result.record}))return speak("Não foi possível guardar a licença. Tente novamente.");
  speak(result.message,result.changed?"success":null,"Licença de serviço · Torre do Relógio");
  if(result.prompt){const controls=document.createElement("div"),button=document.createElement("button");controls.id="narrativeChoices";button.id="maintenanceLicenseAccept";button.type="button";button.textContent="Aceitar licença restrita";button.style.cssText="min-height:44px;padding:8px 14px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.addEventListener("click",()=>maintenanceLicenseDialogue("answer"));controls.append(button);dialog.insertBefore(controls,document.getElementById("dialogClose"));}
  return true;
}
function practiceDialogue(action){
  const result=applyPracticeAction(narrativeProgress,getNarrativeFacts(),{...action,room:activeRoom()});
  if(!result.handled)return false;
  if(result.challengeRequired){
    if(!practiceChallengeUI?.open(result.station))speak("Não foi possível iniciar o desafio. Tente novamente.");
    return true;
  }
  const intent=result.cast?magicIntent(result.cast,"practice",nearbyActor,result):null;
  if(intent&&!intent.ok){blockMagicIntent(intent);return true;}
  if(result.changed&&!saveNarrativeProgress(result.progress)){
    speak("Não foi possível registrar a prática. Confira o armazenamento e tente novamente.");return true;
  }
  if(result.cast){
    academic?.practice?.cast(result.cast,performance.now());
    playLumen(false,result.cast,intent.target,intent,true);
    practiceFacing=Math.atan2(result.station.x-player.position.x,result.station.z-player.position.z);
  }
  speak(result.message,result.cast?result.cast:action.type==="cast"?"blocked":null,result.cast?result.station.name+" · aplicação supervisionada":action.type==="cast"?"Conjuração não aplicada":null);return true;
}
function contextualPractice(actorId){
  if(academicId!=="academic-floor-4")return null;
  const station=PRACTICE_STATIONS.find(s=>s.id===actorId);
  return station&&lessonRecord(lessonProgress,station.lesson)?.completed?station:null;
}
function premiumPanelOpen(){return document.body.classList.contains("story-journal-open")||document.getElementById("technicalHud")?.open===true;}
// The agenda is a read-only companion panel rather than a modal. It may
// remain open during walking, but never authorizes spells or interactions.
// The mission journal is a companion, not a modal for locomotion. Keep actual
// dialogues, settings, transitions and native modals blocking world movement.
function movementBlockedByUI(){return !!playerVitals.recovery||healthRecoveryPhase==="explanation"||hybridCamera?.transitionBusy||pauseMovement||dialogOpen||restoring||transitionBusy||document.getElementById("technicalHud")?.open===true||Boolean(document.querySelector("dialog[open]"));}

function canCastSpell(){if(detentionSummary(detentionProgress).serving){quickSpellUI?.feedback("Detenção: as tarefas devem ser feitas à mão.","blocked");return false;}return !playerVitals.recovery&&healthRecoveryPhase!=="explanation"&&!dialogOpen&&!pauseMovement&&!transitionBusy&&!restoring&&todayPanel.hidden&&!document.getElementById("technicalHud")?.open&&!document.querySelector("dialog[open]");}
function freeWandCast(spell,message){
  if(lumenFx?.status().active){quickSpellUI?.feedback("Aguarde o gesto anterior terminar.","blocked");return false;}
  const intent=magicIntent(spell,"free",null);if(!intent.ok){quickSpellUI?.feedback(intent.message,"blocked");return false;}
  if(spell==="lumen"&&lumenDarkNow()){
    const on=sustainedLumen.toggle(true,spellUnlocked);playLumen(false,spell,null,intent,false);quickSpellUI?.feedback(on?"Lumen sustentado · luz na varinha e três orbes. Nenhum objeto foi alterado. Conjure de novo para apagar.":"Lumen sustentado apagado.");return true;
  }
  playLumen(false,spell,null,intent,false);quickSpellUI?.feedback(message);return true;
}
function castPractice(spell){
  if(!canCastSpell())return;
  const station=PRACTICE_STATIONS.find(s=>s.spell===spell);
  if(!station)return;
  if(!spellUnlocked||!quickSpellState().registered||!lessonRecord(lessonProgress,station.lesson)?.completed)return speak(station.name+" ainda não foi dominado. Conclua a aula canônica e suas anteriores.","blocked","Feitiço ainda bloqueado");
  const target=academicId==="academic-floor-4"?PRACTICE_STATIONS.find(s=>s.id===nearbyActor?.id):null;
  if(!target){quickSpellUI?.feedback("Aproxime-se do alvo supervisionado de "+station.name+". Nenhum efeito foi aplicado.","blocked");return;}
  if(!practiceDialogue({type:"cast",actor:target.id,spell}))quickSpellUI?.feedback("Este alvo ainda não está autorizado para a prática.","blocked");
}
function castleMagicDialogue(type,spell=null){
 const actor=nearbyActor,target=castleMagicTarget(actor?.id),room=activeRoom();
 if(!target||target.room!==room||inside&&atriumSurfaceId)return false;
 if(type==="cast"&&(!canCastSpell()||lumenFx?.status().active))return true;
 const result=castleMagicAction(narrativeProgress.castleMagic,narrativeProgress.spellPractice,getNarrativeFacts(),{type,spell,actor:actor.id,room,position:player.position});
 if(!result.handled)return false;
 if(!result.changed){speak(result.message,type==="cast"&&!result.target?"blocked":null,target.label);return true;}
 const intent=magicIntent(spell,"castle-target",actor,result);
 if(!intent.ok){blockMagicIntent(intent);return true;}
 if(!saveNarrativeProgress({...narrativeProgress,castleMagic:result.record})){speak("Não foi possível guardar a observação. Nada foi alterado.","blocked",target.label);return true;}
 const world=room==="hall"?hall?.castleMagic:garden?.castleMagic;
 world?.animate(target.id,performance.now());
 practiceFacing=Math.atan2(target.target.x-player.position.x,target.target.z-player.position.z);
 playLumen(false,spell,intent.target,intent,true);
 speak(result.message,spell,target.label);return true;
}
function defenseInscriptionCast(spell){
  const actor=nearbyActor,world=academic?.defensePractice;
  if(actor?.kind!=="defense-continuation"||!world||!world.continuationLayout?.actors.some(a=>a.id===actor.id&&typeof a.spell!=="undefined"))return false;
  if(!canCastSpell()||lumenFx?.status().active)return true;
  const result=applyDefenseContinuationAction(lessonProgress,{registered:quickSpellState().registered,events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.continuationLayout,isBlocked:isMovementBlocked,type:"cast",spell,spellUnlocked,yaw:player.rotation.y});
  if(!result.changed)return speak(result.message,"blocked","Theron Voss · inscrição"),true;
  const intent=magicIntent(spell,"defense-inscription",actor,result);
  if(!intent.ok)return blockMagicIntent(intent),true;
  const prior=lessonProgress;
  if(!saveLessonProgress(result.progress))return speak("Não foi possível guardar o exercício. Nenhuma alteração aplicada.","blocked"),true;
  world.animateInscription(prior,result.progress,spell);
  playLumen(false,spell,intent.target,intent,true);
  practiceFacing=Math.atan2(intent.target.x-player.position.x,intent.target.z-player.position.z);
  speak(result.message,spell,"Theron Voss · inscrição verificada");return true;
}
function bookTrialCast(spell){
 const wing=academic?.wingTrial?.isActive(),book=wing?academic.wingTrial:academic?.bookTrial;if(!book?.isActive())return false;
 if(!canCastSpell()||lumenFx?.status().active)return true;
 const result=book.prepareCast(player.position,spell,wing?wingTrialAuthorized():bookTrialAuthorized());
 if(!result.changed){quickSpellUI?.feedback(result.message,"blocked");return true;}
 const intent=magicIntent(spell,wing?"wing-training":"book-training",result.target,result);
 if(!intent.ok){quickSpellUI?.feedback(intent.message,"blocked");return true;}
 if(!saveNarrativeProgress({...narrativeProgress,[wing?"wingTrial":"bookTrial"]:result.record})){quickSpellUI?.feedback("Não foi possível guardar o dano. Nenhuma alteração aplicada.","blocked");return true;}
 if(!book.commitCast(result))return true;
 playLumen(false,spell,intent.target,intent,true);practiceFacing=Math.atan2(intent.target.x-player.position.x,intent.target.z-player.position.z);
 quickSpellUI?.feedback(result.message);return true;
}
function infirmaryCareActionFor(actor,type,spell){return careAction(narrativeProgress.infirmaryCare,narrativeProgress,getNarrativeFacts(),{type,spell,actor,room:activeRoom(),position:player.position,layout:academic?.infirmaryCare?.layout,isBlocked:isMovementBlocked,settled:academic?.infirmaryCare?.settled()===true});}
function infirmaryCareDialogue(type="interact",spell=null){
  const actor=nearbyActor,world=academic?.infirmaryCare;if(actor?.id!==CARE_ACTOR_ID||!world||activeRoom()!==CARE_SECTOR)return false;
  if(type==="cast"&&(!canCastSpell()||lumenFx?.status().active))return true;
  const result=infirmaryCareActionFor(actor,type,spell);if(!result.handled)return false;
  if(type==="cast"&&result.cast){const intent=magicIntent(spell,"infirmary-care",actor,result);if(!intent.ok)return blockMagicIntent(intent),true;
    if(!saveNarrativeProgress({...narrativeProgress,infirmaryCare:result.record}))return speak("Não foi possível registrar a proteção. Nada foi alterado.","blocked"),true;
    world.animate(performance.now());practiceFacing=Math.atan2(intent.target.x-player.position.x,intent.target.z-player.position.z);playLumen(false,spell,intent.target,intent,true);speak(result.message,spell,"O cuidado da Primeira Luz");return true;}
  if(result.changed&&!saveNarrativeProgress({...narrativeProgress,infirmaryCare:result.record}))return speak("Não foi possível guardar a preparação. Tente novamente."),true;
  speak(result.message,type==="cast"?"blocked":null,"O cuidado da Primeira Luz");
  if(result.offer==="prepare"){const controls=document.createElement("div"),button=document.createElement("button");controls.id="narrativeChoices";button.type="button";button.id="infirmaryCarePrepare";button.textContent="Conferir estação fictícia";button.style.cssText="min-height:44px;padding:8px 14px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.addEventListener("click",()=>{if(dialogOpen&&nearbyActor?.id===CARE_ACTOR_ID)infirmaryCareDialogue("prepare");});controls.append(button);dialog.insertBefore(controls,document.getElementById("dialogClose"));}
  return true;
}
function dispatchLearnedSpell(spell){
  if(academicId==="academic-floor-4"&&nearbyActor?.kind==="scale-station"){
    if(!canCastSpell()||lumenFx?.status().active)return;
    const action=scaleCast(academic.plan.fundamental,nearbyActor,player.position,spell,quickSpellState(),isMovementBlocked);
    if(!action)return speak("Aproxime-se e use a técnica correspondente já dominada.","blocked");
    const {review,target}=action;playLumen(false,spell,target,review);
    practiceFacing=Math.atan2(target.x-player.position.x,target.z-player.position.z);
    academic.fundamental.trigger(spell,performance.now()+420);return;
  }
  if(infirmaryCareDialogue("cast",spell))return;
  if(bookTrialCast(spell))return;
  if(defenseInscriptionCast(spell))return;
  if(castleMagicDialogue("cast",spell))return;
  if(spell==="lumen")return castLume();
  if(spell==="clarus")return castClarus();
  return castPractice(spell);
}
function quickSpellState(){
  return {spellUnlocked,lessonProgress,spellPractice:narrativeProgress.spellPractice,
    registered:arrivalDayClosed&&arrivalComplete(getDayState()),accessEvents:academicAccess?.events};
}
function localPortraitPassageDialogue(actor){
  if(!inside||!hall?.portraitPassage||!passageActors.some(a=>a.id===actor?.id))return false;
  const action=()=>portraitPassageAction(narrativeProgress,getNarrativeFacts(),{room:activeRoom(),actor:actor.id,type:"toggle",position:player.position});
  const before=action();
  if(!before.changed){speak(before.message);return true;}
  const state=hall.portraitPassage.snapshot();
  if((state.open&&!state.passable)||(!state.open&&state.amount>0)){speak("A passagem está em movimento. Aguarde os painéis terminarem de abrir ou fechar.");return true;}
  speak(narrativeProgress.portraitPassage?.discovered===true?"Atalho de circulação • acesso local entre as duas galerias comuns.":"Quadro articulado • A guardiã reconhece os registros e a autorização de pesquisa já obtidos. Este painel liga duas galerias comuns; não desvenda nenhum segredo nem concede acesso a alas privadas.");
  const choices=document.createElement("div"),button=document.createElement("button");
  choices.id="narrativeChoices";button.type="button";button.id="portraitPassageToggle";button.textContent=before.progress.portraitPassage.open?"Abrir atalho":"Fechar atalho";
  button.style.cssText="min-height:44px;width:100%;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
  button.addEventListener("click",()=>{
    if(!inside||activeRoom()!=="hall"||!dialogOpen||nearbyActor?.id!==actor.id)return;
    const result=action();
    if(!result.changed){speak(result.message);return;}
    if(!saveNarrativeProgress(result.progress)){speak("Não foi possível registrar a passagem. A posição dos painéis permanece inalterada.");return;}
    hall?.portraitPassage?.setOpen(narrativeProgress.portraitPassage.open);
    renderMiniMap();speak(result.message);
  });
  choices.append(button);dialog.insertBefore(choices,document.getElementById("dialogClose"));return true;
}
function clubCoopDialogue(id,action={type:"interact"}){
 if(restoring||transitionBusy||atriumSurfaceId)return false;
 const room=activeRoom(),peerId=narrativeProgress.clubCoop?.partner,actor=room==="hall"?(CLUB_COOP_ACTORS.find(a=>a.id===id)??(id.startsWith("school-citizen-")?hall?.engageCitizen?.(id.slice("school-citizen-".length),player.position):null)):room==="court"&&id==="elowen"?storyActors.find(a=>a.id===id):null;
 if(!actor)return false;
 const peer=room==="hall"&&peerId?hall?.socialActors?.().find(a=>a.personId===peerId):null;
 const result=coopAction(narrativeProgress.clubCoop,narrativeProgress,getNarrativeFacts(),{...action,actor,peer,room,position:player.position,busy:hall?.clubCoop?.busy()},isMovementBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,clubCoop:result.record})){speak("Não foi possível guardar a prática. Tente novamente.");return true;}
 if(result.changed){if(result.rotate)hall?.clubCoop?.apply(result.record,performance.now());else hall?.clubCoop?.snap(result.record);}
 speak(result.message,result.completed?"success":null,result.completed?"Uma ajuda de confiança · concluída":null);
 const controls=clubCoopControls(result,next=>{if(dialogOpen&&nearbyActor?.id===id&&!clubCoopDialogue(id,next))speak("Aproxime-se novamente das placas.");});
 if(controls)dialog.insertBefore(controls,document.getElementById("dialogClose"));
 return true;
}
function appendCoopOffer(id,label,type){
 const choices=document.getElementById("narrativeChoices")??document.createElement("div"),b=document.createElement("button");
 choices.id="narrativeChoices";b.type="button";b.id=type==="accept"?"clubCoopAccept":"clubCoopSolo";b.textContent=label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
 b.addEventListener("click",()=>{if(dialogOpen&&nearbyActor?.id===id&&!clubCoopDialogue(id,{type}))speak("A prática não está disponível nesta aproximação. Retorne quando estiver preparado.");});
 choices.append(b);if(!choices.parentNode)dialog.insertBefore(choices,document.getElementById("dialogClose"));
}
function refreshArchiveWorld(sector){
 if(sector?.id!=="academic-floor-6"||sector.archiveIndex||!archiveEligible(narrativeProgress,getNarrativeFacts()))return;
 const layout=archiveLayout(sector.plan,(x,z)=>academicBlocked(sector.id,x,z,sector.plan)),world=mountArchiveWorld(scene,sector.root,layout);
 if(world){sector.archiveIndex=world;sector.actors=[...sector.actors,...world.actors];const update=sector.updateView?.bind(sector),dispose=sector.dispose.bind(sector);sector.updateView=(position,...args)=>{update?.(position,...args);world.update(position,performance.now());};sector.dispose=()=>{world.dispose();return dispose();};}
}
function runeCorrectionDialogue(actor,action={type:"interact"}){
 const world=academic?.runeCorrection;if(!world)return false;
 const r=correctionAction(narrativeProgress.runeCorrection,narrativeProgress,getNarrativeFacts(),{...action,actor,room:activeRoom(),position:player.position},world.layout,isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed){if(!saveNarrativeProgress({...narrativeProgress,runeCorrection:r.record})){speak("Não foi possível registrar a revisão do traçado.");return true;}world.refresh(r.record);}
 speak(r.message,r.completed?"success":null,"Ateliê · correção de Vor");
 if(r.verify){const choices=document.createElement("div"),button=document.createElement("button");choices.id="narrativeChoices";button.id="runeCorrectionReferenceVerify";button.type="button";button.textContent="Conferir com o gabarito";button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.onclick=()=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.runeCorrection===world)runeCorrectionDialogue(actor,{type:"verify-reference"});};choices.append(button);dialog.insertBefore(choices,document.getElementById("dialogClose"));}
 if(r.guideAction){const choices=document.createElement("div"),button=document.createElement("button");choices.id="narrativeChoices";button.id="runeGuideCollect";button.type="button";button.textContent=r.guideAction.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.onclick=()=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.runeCorrection===world)runeCorrectionDialogue(actor,{type:"guide-collect",index:r.guideAction.index});};choices.append(button);dialog.insertBefore(choices,document.getElementById("dialogClose"));}
 if(r.exercise){const controls=correctionControls(r.exercise,points=>{if(dialogOpen&&nearbyActor?.id===actor.id&&academic?.runeCorrection===world)runeCorrectionDialogue(actor,{type:"trace",points});});dialog.insertBefore(controls,document.getElementById("dialogClose"));}
 return true;
}
function historyReviewDialogue(id,type="interact"){
 const world=academic?.historyReview;if(!world||!world.actors.some(a=>a.id===id))return false;
 const r=historyReviewAction(narrativeProgress.historyReview,narrativeProgress,getNarrativeFacts(),{type,actor:id,room:activeRoom(),position:player.position},world.layout,isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed){if(!saveNarrativeProgress({...narrativeProgress,historyReview:r.record})){speak("Não foi possível registrar a classificação.");return true;}world.snap(r.record);world.update(player.position,lumenHand?.getAbsolutePosition?.(),player.rotation.y);}
 speak(r.message,r.completed?"success":null,"Mezanino · revisão de História");
 const options=[[r.take,"historyReviewTake","Levar ficha","take"],[r.returnCard,"historyReviewReturn","Devolver à mesa de origem","return"],[r.place,"historyReviewPlace","Colocar no encaixe","place"],[r.takeSlot,"historyReviewRetrieve","Retirar ficha para corrigir","take-slot"],[r.verify,"historyReviewVerify","Conferir a classificação","verify"]];
 if(options.some(o=>o[0])){const controls=document.createElement("div");controls.id="narrativeChoices";for(const [show,buttonId,label,next] of options){if(!show)continue;const button=document.createElement("button");button.id=buttonId;button.type="button";button.textContent=label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.onclick=()=>{if(dialogOpen&&nearbyActor?.id===id&&academic?.historyReview===world)historyReviewDialogue(id,next);};controls.append(button);}dialog.insertBefore(controls,document.getElementById("dialogClose"));}
 return true;
}
function archiveDialogue(id,type="interact",choice=null){
 const world=academic?.archiveIndex;if(!world||!world.actors.some(a=>a.id===id))return false;
 const r=archiveAction(narrativeProgress.archiveIndex,narrativeProgress,getNarrativeFacts(),{type,choice,actor:id,room:activeRoom(),position:player.position},world.actors,isMovementBlocked);
 if(!r.handled)return false;
 if(r.changed&&!saveNarrativeProgress({...narrativeProgress,archiveIndex:r.record})){speak("Não foi possível registrar a consulta.");return true;}
 if(r.inspect)world.inspect(id,performance.now());
 speak(r.message,r.completed?"success":null,"Biblioteca · índice de cotas");
 if(r.compareStart||r.compareChoices){const controls=document.createElement("div");controls.id="narrativeChoices";const options=r.compareStart?[{id:"start",label:"Preparar comparação das pistas"}]:r.compareChoices;for(const c of options){const button=document.createElement("button");button.type="button";button.dataset.sourceCompare=c.id;button.textContent=c.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.onclick=()=>{if(dialogOpen&&nearbyActor?.id===id&&academic?.archiveIndex===world)archiveDialogue(id,r.compareStart?"compare-start":"compare-answer",c.id);};controls.append(button);}dialog.insertBefore(controls,document.getElementById("dialogClose"));}
 if(r.collate||r.file){const controls=document.createElement("div"),button=document.createElement("button");
 controls.id="narrativeChoices";button.id=r.file?"archiveFile":"archiveCollate";button.type="button";button.textContent=r.file?"Devolver o pedido conferido":"Cotejar esta cota com o pedido";button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
 button.onclick=()=>{if(dialogOpen&&nearbyActor?.id===id)archiveDialogue(id,r.file?"file":"collate");};controls.append(button);dialog.insertBefore(controls,document.getElementById("dialogClose"));}
 return true;
}
function portraitAccountsDialogue(id,action={type:"interact"}){
 if(activeRoom()!=="hall"||atriumSurfaceId||restoring||transitionBusy)return false;
 const actor=CONTRADICTION_ACTORS.find(a=>a.id===id)??hall?.exploration?.actors.find(a=>a.id===id&&id===PORTRAIT_SOURCE&&hall.exploration.isClaimed(a.id));
 if(!actor)return false;
 const result=portraitsAction(narrativeProgress.portraitAccounts,narrativeProgress,getNarrativeFacts(),{...action,actor,room:activeRoom(),position:player.position},isMovementBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,portraitAccounts:result.record})){speak("Não foi possível registrar a comparação. Tente novamente.");return true;}
 speak(result.message,result.completed?"success":null,result.completed?"Retratos contraditórios · concluída":actor.label);
 const controls=portraitAccountControls(result,next=>{if(dialogOpen&&nearbyActor?.id===id&&!portraitAccountsDialogue(id,next))speak("Aproxime-se novamente para conferir a fonte.");});
 if(controls)dialog.insertBefore(controls,document.getElementById("dialogClose"));
 if(action.type==="interact")appendFoundationFragments(id);
 return true;
}
function visit(useLight = false) {
  const id = nearbyActor?.id;
  if(!useLight&&researchDialogue({type:"interact",actor:id}))return;
  if(!useLight&&hall?.clubCoop&&CLUB_COOP_ACTORS.some(a=>a.id===id)&&clubCoopDialogue(id))return;
  if(!useLight&&id==="portrait"&&portraitNarrative({type:"interact",actor:id}))return;
  if(!useLight&&(CONTRADICTION_ACTORS.some(a=>a.id===id)||id===PORTRAIT_SOURCE&&narrativeProgress.portraitAccounts?.heard.length===2)&&portraitAccountsDialogue(id))return;
  if(!useLight&&localPortraitPassageDialogue(nearbyActor))return;
  if(!useLight&&nearbyActor?.kind==="grand-stair-landing"){
    if(!grandStairLandingAvailable(nearbyActor,player.position.x,player.position.z))return speak("Suba até o patamar e aproxime-se da porta.");
    return canVisitAcademic(nearbyActor.destination)?changeRoom(false,false,null,nearbyActor.destination):speak("Porta selada • Conclua a matrícula e Lumen antes de entrar no 2º nível.");
  }
  if(!useLight&&housePortalById(id))return enterHousePortal(id);
  if(id==="grand-stairs"&&!useLight&&canVisitResidence(selectedHouse))return residenceEntranceChoice();
  if (id === "exit" && !useLight) return changeRoom(false);
  const discovery=hall?.exploration?.actors.find(actor=>actor.id===id);
  if(!useLight&&id===VOICE_SOURCE&&narrativeProgress.ghostVoice?.events.length>=3&&ghostVoiceDialogue(id))return;
  if(discovery){
    const lightDiscovery=useLight&&discovery.requiresLight&&!hall.exploration.isClaimed(id);
    const intent=lightDiscovery?magicIntent("lumen","discovery",nearbyActor,null,{discoveryClaimed:false}):null;
    if(intent&&!intent.ok)return blockMagicIntent(intent);
    const result=hall.exploration.interact(id,useLight);
    if(result.status==="collected"){
      narrativeUI?.refresh();
      if(useLight&&intent)playLumen(false,"lumen",intent.target,intent,true);
      return speak("Descoberta registrada no grimório! "+discovery.item.name+" • "+discovery.item.detail);
    }
    if(result.status==="claimed"){speak("Você já registrou esta descoberta no grimório.");if(!useLight)appendFoundationFragments(id);return;}
    if(result.status==="light-needed")return speak("O relevo esconde uma anotação. Use Lumen para revelar o que está gravado.");
    if(result.status==="interact-needed")return speak("Aproxime-se e interaja para abrir o baú.");
    return speak("Não foi possível guardar a descoberta agora. Confira o armazenamento e tente novamente.");
  }
  const goal = errands[registration];
  if (!useLight && hallDialogue[id]) return speak(hallDialogue[id]);
  if (!id || id !== goal.target || (useLight && id !== "seal"))
    return speak((nearbyActor ? nearbyActor.label + " • " : "") + goal.detail);
  if (id === "seal" && !useLight) return speak("O disco tem um encaixe vazio. Use Lumen aqui para recuperar sua matrícula.");
  if (useLight) {
    const intent=magicIntent("lumen","registration");if(!intent.ok)return blockMagicIntent(intent);
    const saved=persistMagicStoryPatch({registration:registration+1});
    if(!saved)return speak("Não foi possível guardar o selo de matrícula. Tente novamente.","blocked","Conjuração não aplicada");
    registration++;applyMagicStoryBlock(saved);hall.light(registration>=4);
    playLumen(false,"lumen",intent.target,intent,true);updateStoryUI();renderMiniMap();return speak(goal.line);
  }
  const saved=persistMagicStoryPatch({registration:registration+1});
  if(!saved)return speak("Não foi possível guardar a matrícula. Tente novamente.");
  registration++;applyMagicStoryBlock(saved);
  hall.light(registration>=4);
  updateStoryUI(); renderMiniMap();
  speak(goal.line);
  if(id==="register"){
    const group=document.createElement("div");group.id="narrativeChoices";
    const b=document.createElement("button");b.id="registrationPlayerName";b.type="button";b.textContent="Conferir nome: "+playerName;
    b.style.cssText="min-height:44px;padding:8px;border:1px solid #d8bd80;border-radius:8px;background:#193d4d;color:#f4e7cf";
    b.onclick=()=>{closeDialog();openPlayerProfile();};group.append(b);dialog.insertBefore(group,document.getElementById("dialogClose"));
  }
}
function castLume() {
  if(nearbyActor?.id===FORBIDDEN_IDS.lamp&&academic?.forbiddenLibrary&&canCastSpell()&&spellUnlocked)return forbiddenIndexDialogue(nearbyActor,"lumen");
  if(inside&&atriumSurfaceId){if(!canCastSpell()||!spellUnlocked)return;return freeWandCast("lumen","Lumen · luz na varinha, sem alvo neste patamar.");}
  if(!canCastSpell())return;
  if(!spellUnlocked)return speak("Lumen ainda não foi aprendido. Converse com Mestra Elowen.","blocked","Feitiço ainda bloqueado");
  if(corujalActive)return freeWandCast("lumen","Lumen · luz na varinha. Observe as corujas sem perturbar os poleiros.");
  if(ceremonyActive)return freeWandCast("lumen","Lumen · luz na varinha. A Bacia responde às reflexões, não ao feitiço.");
  if(researchDialogue({type:"cast",actor:nearbyActor?.id,spell:"lumen"}))return;
  if(academicId==="academic-floor-4"&&PRACTICE_STATIONS.some(s=>s.id===nearbyActor?.id)&&practiceDialogue({type:"cast",actor:nearbyActor.id,spell:"lumen"}))return;
  // Existing valid environmental uses only: secret/discovery or matrícula.
  if(inside&&(hall?.exploration?.actors.some(a=>a.id===nearbyActor?.id)||(nearbyActor?.id==="seal"&&errands[registration]?.target==="seal")))return visit(true);
  if(!hasLocalSector()&&questStep===4&&nearbyLantern&&!nearbyLantern.lit){
    const lantern=nearbyLantern,intent=magicIntent("lumen","arrival-lantern",lantern);
    if(!intent.ok)return blockMagicIntent(intent);
    const nextLanterns=[...new Set([...litLanterns,lantern.id])],nextQuest=nextLanterns.length===3?5:questStep;
    const saved=persistMagicStoryPatch({litLanterns:nextLanterns,questStep:nextQuest});
    if(!saved)return speak("Não foi possível guardar a lanterna. Tente novamente.","blocked","Conjuração não aplicada");
    litLanterns=nextLanterns;questStep=nextQuest;lantern.lit=true;lantern.glowLight.intensity=.85;
    // Existing genuine lantern light remains authoritative. The VFX pool
    // sees sky + sun + this lantern and uses emissive-only in this frame.
    lanternLights.forEach(light=>light.setEnabled(light===lantern.glowLight));
    playLumen(false,"lumen",intent.target,intent,true);
    try{completeSchoolEventObjective("year1_first_light","light_"+lantern.id);}catch{setStatus("Lanterna guardada. O registro complementar do evento será reconciliado ao recarregar.");}
    applyMagicStoryBlock(saved);updateStoryUI();
    document.getElementById("dialogText").textContent =
      litLanterns.length === 3 ? "As três lanternas responderam à sua magia. Você demonstrou Lumen na prática, sem ajuda. Volte ao portal: a Câmara da Cerimônia de Seleção espera por você." :
      litLanterns.length===1 ? "Prática acompanhada concluída: a chama dourada respondeu! Experimente Lumen nas duas lanternas restantes por conta própria. (1/3)" : "Exercício individual: Lumen iluminou a segunda lanterna. Encontre a última. (2/3)";
    dialogOpen = true;
    dialog.style.display = "block";
    return;
  }
  // A true wand-light animation, not a fabricated environmental interaction.
  return freeWandCast("lumen",questStep===4&&!hasLocalSector()?"Lumen · luz na varinha. Aproxime-se de uma lanterna apagada.":"Lumen · luz na varinha. Nenhum objeto foi alterado.");
}
function castClarus(){
  if(inside&&atriumSurfaceId){if(!canCastSpell()||!spellUnlocked||!quickSpellState().registered||!clarusMastered())return;return freeWandCast("clarus","Clarus · luz azul na varinha, sem alvo neste patamar.");}
  if(!canCastSpell())return;
  if(!spellUnlocked||!quickSpellState().registered||!clarusMastered())return speak("Clarus ainda não foi dominado. Conclua a décima aula canônica de Magia e as anteriores.","blocked","Feitiço ainda bloqueado");
  if(researchDialogue({type:"cast",actor:nearbyActor?.id,spell:"clarus"}))return;
  if(academicId==="academic-floor-4"&&PRACTICE_STATIONS.some(s=>s.id===nearbyActor?.id)&&practiceDialogue({type:"cast",actor:nearbyActor.id,spell:"clarus"}))return;
  return freeWandCast("clarus","Clarus · luz azul na varinha. Nenhuma inscrição autorizada ao alcance.");
}
function currentGhostController(){
  const room=activeRoom();
  if(!["hall","garden","residence-raizalta","academic-floor-6","academic-clock-tower"].includes(room))return null;
  const sector=academicId?academic:residenceHouse?residence:gardenActive?garden:inside?hall:null;
  if(!sector)return null;
  if(!sector.ghostManifestations)attachGhostSector(scene,sector,{sector:room,blocked:isMovementBlocked,getPlan:()=>academicId?sector.plan:null,
    getFacts:()=>({registered:arrivalDayClosed&&arrivalComplete(getDayState()),selectedHouse,accessEvents:academicAccess?.events??[]}),
    reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
  return sector.ghostManifestations;
}
function ghostVoiceDialogue(actorId,action={type:"interact"}){
 if(activeRoom()!=="hall"||atriumSurfaceId||restoring||transitionBusy)return false;
 const actor=actorId===VOICE_GHOST?currentGhostController()?.interaction(player.position):hall?.exploration?.actors.find(a=>a.id===VOICE_SOURCE&&hall.exploration.isClaimed(a.id));
 if(!actor||actor.id!==actorId)return false;
 const result=ghostVoiceAction(narrativeProgress.ghostVoice,narrativeProgress,getNarrativeFacts(),{...action,actor,room:activeRoom(),position:player.position},isMovementBlocked);
 if(!result.handled)return false;
 if(result.changed&&!saveNarrativeProgress({...narrativeProgress,ghostVoice:result.record})){speak("Não foi possível guardar o testemunho. Tente novamente.");return true;}
 speak(result.message,result.completed?"success":null,result.completed?"Uma voz na galeria · concluída":null);
 const choices=voiceControls(result,next=>{if(dialogOpen&&!ghostVoiceDialogue(actorId,next))speak("Aproxime-se novamente para retomar a consulta.");});
 if(choices)dialog.insertBefore(choices,document.getElementById("dialogClose"));
 return true;
}
function ghostDialogue(actor){
  if(actor?.kind!=="lote8-ghost")return false;
  const current=currentGhostController()?.interaction(player.position);
  if(!current||current.id!==actor.id){speak("A manifestação se afastou. Aproxime-se para conversar.");return true;}
  const result=observeGhost(narrativeProgress.ghostObservations,getNarrativeFacts(),{type:"observe-ghost",actor:current,room:activeRoom()});
  if(result.changed&&!saveNarrativeProgress({...narrativeProgress,ghostObservations:result.observations})){speak("Não foi possível registrar o relato. Tente novamente.");return true;}
  if(current.id===FORBIDDEN_GHOST&&eligibleForbidden(getNarrativeFacts())&&forbiddenGhostDialogue(current))return true;
  if(current.id===VOICE_GHOST&&getNarrativeFacts().guardianPage&&ghostVoiceDialogue(current.id))return true;
  speak((result.message||"O relato não está disponível nesta etapa.")+(result.changed?" Relato observado registrado.":""));return true;
}
function trainingPulseAuthorized(){return academicId==="academic-floor-3"&&canVisitAcademic(academicId)&&arrivalDayClosed&&arrivalComplete(getDayState())&&academicAccess.events.includes("defense-orientation");}
function bookTrialLiveAuthorized(){return academicId==="academic-floor-3"&&arrivalDayClosed&&registration===5&&spellUnlocked&&!playerVitals.recovery&&playerVitals.hp>0&&academicAccess.events.includes("defense-orientation")&&lessonProgress.records.y1_magia_07?.stage===8&&narrativeProgress.spellPractice?.completed.includes("ventus");}
function bookTrialAuthorized(){return bookTrialLiveAuthorized()&&trainingPulseAuthorized()&&!playerVitals.recovery&&playerVitals.hp>0&&bookTrialEligible(narrativeProgress.spellPractice,getNarrativeFacts());}
function bookTrialDialogue(actor){
 if(actor?.id!==BOOK_TRIAL_ACTOR||!academic?.bookTrial)return false;
 const book=academic.bookTrial,record=narrativeProgress.bookTrial,active=book.isActive();
 if(!bookTrialAuthorized()){speak("Livro de treino: conclua Magia VII, demonstre Ventus na Sala de Prática e obtenha a orientação de Defesa.");return true;}
 if(record?.remaining===0&&!active){speak("Livro neutralizado (0/3 HP arcano). A observação já está registrada; nenhuma recompensa adicional.");return true;}
 if(academic.trainingPulse?.isActive()||academic.wingTrial?.isActive()){speak("Encerre o outro treino antes de iniciar o livro encantado.");return true;}
 speak(active?"Treino em curso. Encerre sem nova penalidade.":"Livro encantado voluntário: "+(record?.remaining??3)+"/3 HP arcano. Use Ventus aprendido: −1 HP arcano por impacto. O avanço anunciado pode causar −6 HP ao seu personagem. Esquive-se para o lado; saia do aro para interromper. Nenhuma obrigação de missão.");
 const choices=document.createElement("div"),button=document.createElement("button");choices.id="narrativeChoices";button.type="button";button.id=active?"cancelBookTrial":"startBookTrial";button.textContent=active?"Encerrar treino":"Iniciar treino (risco de 6 HP)";button.style.cssText="min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #d9b677;background:#18344a;color:#ffe8bf";
 button.addEventListener("click",()=>{if(!dialogOpen||academic?.bookTrial!==book||!bookTrialAuthorized())return;if(active){book.cancel();closeDialog();return;}if(academic.trainingPulse?.isActive()||academic.wingTrial?.isActive()||!book.start(player.position,true,record)){speak("Aproxime-se do ponto de treino ou encerre a outra prática.");return;}closeDialog();});
 choices.append(button);dialog.insertBefore(choices,document.getElementById("dialogClose"));return true;
}
function wingTrialLiveAuthorized(){return academicId==="academic-floor-3"&&arrivalDayClosed&&registration===5&&spellUnlocked&&!playerVitals.recovery&&playerVitals.hp>0&&academicAccess.events.includes("defense-orientation")&&lessonProgress.records.y1_magia_08?.stage===8&&narrativeProgress.spellPractice?.completed.includes("motus");}
function wingTrialAuthorized(){return wingTrialLiveAuthorized()&&trainingPulseAuthorized()&&wingTrialEligible(narrativeProgress.spellPractice,getNarrativeFacts());}
function wingTrialDialogue(actor){
 if(actor?.id!==WING_TRIAL_ACTOR||!academic?.wingTrial)return false;
 const wing=academic.wingTrial,record=narrativeProgress.wingTrial,active=wing.isActive();
 if(!wingTrialAuthorized()){speak("Simulacro alado: conclua Magia VIII, demonstre Motus e obtenha orientação de Defesa.");return true;}
 if(record?.remaining===0&&!active){speak("Simulacro neutralizado (0/4 HP arcano). Prática registrada; nenhuma recompensa adicional.");return true;}
 if(academic.trainingPulse?.isActive()||academic.bookTrial?.isActive()){speak("Encerre o outro treino antes de iniciar o simulacro.");return true;}
 speak(active?"Treino do simulacro em curso. Encerre sem nova penalidade.":"Simulacro alado de pergaminho e latão, não é animal: "+(record?.remaining??4)+"/4 HP arcano. Use Motus aprendido para desestabilizar: −1 HP arcano por impacto. O mergulho anunciado custa 7 HP por contato. Esquive-se da marca e saia do aro para interromper. Nenhuma obrigação de missão.");
 const choices=document.createElement("div"),button=document.createElement("button");choices.id="narrativeChoices";button.type="button";button.id=active?"cancelWingTrial":"startWingTrial";button.textContent=active?"Encerrar treino":"Iniciar treino (risco de 7 HP)";button.style.cssText="min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #d9b677;background:#18344a;color:#ffe8bf";
 button.addEventListener("click",()=>{if(!dialogOpen||academic?.wingTrial!==wing||!wingTrialAuthorized())return;if(active){wing.cancel();closeDialog();return;}if(academic.trainingPulse?.isActive()||academic.bookTrial?.isActive()||!wing.start(player.position,true,record)){speak("Aproxime-se do ponto de treino ou encerre a outra prática.");return;}closeDialog();});
 choices.append(button);dialog.insertBefore(choices,document.getElementById("dialogClose"));return true;
}
function trainingPulseDialogue(actor){
 if(actor?.id!==PULSE_ACTOR||!academic?.trainingPulse)return false;
 const pulse=academic.trainingPulse,active=pulse.snapshot().active;
 if(academic.bookTrial?.isActive()||academic.wingTrial?.isActive()){speak("Encerre o outro treino antes do pulso.");return true;}
 if(!trainingPulseAuthorized()){speak("Treino voluntário disponível após a orientação autorizada de Defesa.");return true;}
 speak(active?"O treino está em andamento. Você pode encerrá-lo sem penalidade antes da colisão.":"Treino de esquiva voluntário. Entre no centro do aro e, ao aviso, caminhe para fora antes da expansão. Se o pulso visível atingir o personagem, perde 8 HP. Não é prova, duelo, missão ou requisito de progressão.");
 const choice=document.createElement("div"),button=document.createElement("button");choice.id="narrativeChoices";button.type="button";button.id=active?"cancelTrainingPulse":"startTrainingPulse";button.textContent=active?"Encerrar treino":"Iniciar treino (risco de 8 HP)";button.style.cssText="min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #d9b677;background:#18344a;color:#ffe8bf";
 button.addEventListener("click",()=>{if(!dialogOpen||!trainingPulseAuthorized()||academic?.trainingPulse!==pulse)return;
  if(active){pulse.cancel();closeDialog();return;}
  if(!pulse.start(player.position,true)){speak("Aproxime-se do ponto de treino autorizado.");return;}
  closeDialog();
 });choice.append(button);dialog.insertBefore(choice,document.getElementById("dialogClose"));return true;
}
function saveDetentionProgress(next){
 if(restoring||transitionBusy||!detentionCoherent(next,storySnapshot()))return false;
 try{if(!saveProgress())return false;localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({...storySnapshot(),detentionProgress:next}));}catch{return false;}
 detentionProgress=next;academic?.detentionWorld?.refresh(next);updateStoryUI();return true;
}
// Called only by a committed, physically detected narrative infraction.
// Stable offense receipt means a reload or repeated guard interaction never
// deducts house points twice. No debug/DOM action can assign a penalty.
function assignDetention(offenseId,type){
 if(!arrivalDayClosed||registration!==5||!selectedHouse)return {ok:false,changed:false,message:"Detenção disponível após matrícula."};
 const result=assignDetentionRecord(detentionProgress,{offenseId,type,house:selectedHouse,day:actionDay});
 if(result.changed&&!saveDetentionProgress(result.record))return {ok:false,changed:false,message:"Não foi possível guardar a consequência disciplinar."};
 return result;
}
function detentionDialogue(actor){
 const current=actor?.id==="school-citizen-"+DETENTION_SUPERVISOR&&academicId===DETENTION_SECTOR?academic?.engageCitizen?.(DETENTION_SUPERVISOR,player.position):actor;
 const result=detentionAction(detentionProgress,{actor:current,position:player.position,blocked:isMovementBlocked,room:activeRoom(),registered:arrivalDayClosed&&registration===5});
 if(!result.handled)return false;if(result.changed&&!saveDetentionProgress(result.record)){speak("Não foi possível guardar a tarefa. Tente novamente.","blocked","Sala de Detenção");return true;}
 speak(result.message,result.ok?"success":"blocked","Sala de Detenção · Breno Fendral");
 return true;
}
function staffSector(){return gardenActive?garden:academicId?academic:null;}
function serviceStaffDialogue(actor){
  const staff=serviceStaffById(actor?.personId);if(!staff||actor.kind!=="service")return false;
  const sector=staffSector(),room=activeRoom(),authorized=()=>!restoring&&!transitionBusy&&activeRoom()===staff.sector&&(room==="garden"?canVisitGarden():canVisitAcademic(room));
  const current=authorized()?sector?.engageCitizen?.(staff.id,player.position):null;
  if(!current){speak("Aproxime-se deste funcionário na área autorizada.");return true;}
  speak(serviceGreeting(actor));
  if(staff.role!=="Enfermeira")return true;
  const choice=document.createElement("div"),button=document.createElement("button");choice.id="narrativeChoices";button.type="button";button.id="serviceRecoverHP";button.textContent="Recuperar pontos de vida";button.style.cssText="min-height:44px;padding:8px 14px;border-radius:8px;border:1px solid #d9b677;background:#18344a;color:#ffe8bf";
  button.addEventListener("click",()=>{
    if(!dialogOpen||!authorized()||playerVitals.recovery)return;
    const current=sector.engageCitizen(staff.id,player.position),result=serviceTreatment({actor:current,room,vitals:playerVitals,authorized:!!current});
    if(!result.ok||!result.changed){speak(result.message);return;}
    try{localStorage.setItem("aurora-rpg-vitals-v1",JSON.stringify({version:1,...result.vitals,updatedAt:Date.now()}));}catch{speak("Não foi possível salvar a recuperação. Tente novamente.");return;}
    playerVitals={...result.vitals};updateCornerHud();speak(result.message,"success","Enfermaria");
  });choice.append(button);
  const optional=infirmaryCareActionFor(current,"interact");
  if(optional.handled&&optional.offer){const careButton=document.createElement("button");careButton.type="button";careButton.id=optional.offer==="briefing"?"infirmaryCareAccept":"infirmaryCareObserve";careButton.textContent=optional.offer==="briefing"?"O cuidado da Primeira Luz":"Registrar observação do simulacro";careButton.style.cssText=button.style.cssText;
    careButton.addEventListener("click",()=>{if(!dialogOpen||!authorized())return;const actual=sector.engageCitizen(staff.id,player.position);if(!actual)return speak("A enfermeira se afastou. Aproxime-se novamente.");const result=infirmaryCareActionFor(actual,optional.offer);if(!result.handled||!result.changed)return speak(result.message||"A atividade ainda não está disponível.");if(!saveNarrativeProgress({...narrativeProgress,infirmaryCare:result.record}))return speak("Não foi possível guardar a observação. Tente novamente.");speak(result.message,result.completed?"success":null,"O cuidado da Primeira Luz");});choice.append(careButton);
  }else if(optional.handled&&optional.message)document.getElementById("dialogText").textContent+="\n\n"+optional.message;
  dialog.insertBefore(choice,document.getElementById("dialogClose"));return true;
}
function socialDialogue(actor){
  if(!actor?.personId||actor.kind==="service"||!actor.id?.startsWith("school-citizen-"))return false;
  const sector=academicId?academic:residenceHouse?residence:districtId?district:cloisterActive?cloister:gardenActive?garden:inside?hall:null,person=sector?.engageCitizen?.(actor.personId,player.position);
  if(!person){speak("O estudante ou professor se afastou. Aproxime-se para iniciar a conversa.");return true;}
  const result=applyContactAction(narrativeProgress,getNarrativeFacts(),{type:"meet",personId:person.personId,room:activeRoom()});
  const saved=!result.changed||saveNarrativeProgress(result.progress);
  const room=activeRoom(),offer=saved?contactConversation(narrativeProgress.contacts,getNarrativeFacts(),person,room):null;
  const co=narrativeProgress.clubCoop,known=coopDone(co)&&co.mode==="peer"&&co.partner===person.personId;
  const enriched=offer&&known?{...offer,summary:coopRelationship({id:person.personId,relationship:offer.summary},co).relationship}:offer;
  speak(citizenMemoryGreeting(person,enriched)+(known?" Lembro do nosso trabalho conjunto na bancada de clubes.":"")+(result.changed&&saved?" Pessoa conhecida registrada no grimório.":result.changed?" Não foi possível guardar o encontro; converse novamente depois.":""));
  if(offer?.choices.length){
    const choices=document.createElement("div");choices.id="narrativeChoices";choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
    for(const option of offer.choices){
      const button=document.createElement("button");button.type="button";button.dataset.socialAnswer=option.id;button.textContent=option.label;
      button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
      button.addEventListener("click",()=>{
        if(!dialogOpen||activeRoom()!==room)return;
        const current=sector?.engageCitizen?.(person.personId,player.position);
        if(!current){speak("O colega se afastou. Aproxime-se e tente novamente.");return;}
        const answer=applyContactAction(narrativeProgress,getNarrativeFacts(),{type:"social-answer",actor:current,room,episode:offer.episode,choice:option.id});
        if(answer.changed&&!saveNarrativeProgress(answer.progress)){speak("Não foi possível guardar a conversa. Tente novamente.");return;}
        speak(answer.message||"Este momento já passou. Você pode conversar novamente quando houver algo novo.");
      });
      choices.append(button);
    }
    dialog.insertBefore(choices,document.getElementById("dialogClose"));
  }
  const encounter=yearEncounterOffer(narrativeProgress,getNarrativeFacts(),person,room);
  if(encounter){const group=document.createElement("div");group.id="yearEncounterOptions";group.style.cssText="display:grid;gap:7px;margin-bottom:10px";const label=document.createElement("p");label.textContent=encounter.prompt;group.append(label);
    for(const option of encounter.choices){const button=document.createElement("button");button.type="button";button.dataset.yearEncounter=option.id;button.textContent=option.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";button.onclick=()=>{if(!dialogOpen||activeRoom()!==room)return;const current=sector?.engageCitizen?.(person.personId,player.position);if(!current)return speak("Aproxime-se novamente.");const r=yearEncounterAction(narrativeProgress,getNarrativeFacts(),{actor:current,room,choice:option.id,confirmed:true});if(r.changed&&saveNarrativeProgress({...narrativeProgress,yearEncounters:r.record}))speak(r.message,"success","Os encontros do ano");};group.append(button);}
    dialog.insertBefore(group,document.getElementById("dialogClose"));
  }
  // Only the currently rendered, reachable, scheduled instructor can
  // initiate a presencial class. The notebook remains available for study.
  const teaching=()=>{
    if(activeRoom()!==room||!arrivalDayClosed||!arrivalComplete(getDayState()))return null;
    const current=sector?.engageCitizen?.(person.personId,player.position);
    const permitted=room==="garden"?canVisitGarden():!!current?.roomId&&canAccessAcademicRoom(room,current.roomId,getAcademicState());
    return scheduledTeachingSite(current,room,schoolClock({actionDay,actionBlockIndex}),permitted);
  };
  const admission=person.teaching&&teaching()?fundamentalTeacherOffer(narrativeProgress,getNarrativeFacts(),person,room):null;
  if(admission){
    const group=document.createElement("div"),button=document.createElement("button");group.id="fundamentalAdmissionOptions";button.id="fundamentalAdmissionAction";button.type="button";button.textContent=admission.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
    button.onclick=()=>{
      if(!dialogOpen||activeRoom()!==room||!teaching())return;
      const current=sector?.engageCitizen?.(person.personId,player.position);
      const r=fundamentalTeacherAction(narrativeProgress,getNarrativeFacts(),{actor:current,where:room,type:admission.type,confirmed:true});
      if(r.changed&&!saveNarrativeProgress({...narrativeProgress,fundamentalAdmission:r.record}))return speak("Não foi possível guardar a autorização. Tente novamente.");
      if(r.changed&&r.record.approved){
        const previous=player.position.clone(),id=academicId;
        closeDialog();lastAcademicDisposal=sectorManager.unload();academic=null;showRoom(false,false,null,id);
        player.position.copyFrom(previous);collider.position.set(previous.x,previous.y+.86,previous.z);camera.target.set(previous.x,previous.y+2.25,previous.z);saveProgress();
      }
      if(r.message)speak(r.message,r.changed?"success":null,"Escala Fundamental · ingresso");
    };group.append(button);dialog.insertBefore(group,document.getElementById("dialogClose"));
  }
  if(person.label==="Celestine Arvand"&&person.roomId==="sala_de_magia_i"&&person.teaching&&teaching()){
    const title="Magia · avaliação do primeiro semestre";
    function showExam(){
      const view=semesterExamView(narrativeProgress.semesterMagicExam,getNarrativeFacts());
      const old=document.getElementById("semesterMagicExam");old?.remove();
      const group=document.createElement("div");group.id="semesterMagicExam";group.style.cssText="display:grid;gap:7px;margin:0 0 10px";
      const label=document.createElement("p");label.textContent=!view.available?(view.awaitingWeek?"Avaliação semestral a partir da semana 15. ":"")+("Aulas pendentes: "+view.missing.length+"/14."):view.state==="ready"?"Prova teórica: 40 pontos; prática supervisionada: 60 pontos.":view.state==="theory"?"Questão "+view.number+" de "+view.total+" · "+view.question.prompt:view.state==="practice"?"Prossiga até a Sala de Prática Supervisionada. Prova "+view.number+"/3: "+view.spell:view.state==="return"?"Três provas práticas conferidas. Apresente o resultado à professora.":"Melhor nota: "+view.grade.total+"/100 · teoria "+view.grade.theory+"/40 e prática "+view.grade.practice+"/60.";
      group.append(label);
      function action(text,type,question,answer){
        const b=document.createElement("button");b.type="button";b.dataset.semesterExamAction=type;b.textContent=text;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
        b.onclick=()=>{if(!dialogOpen||activeRoom()!==room||!teaching())return;const current=sector?.engageCitizen?.(person.personId,player.position);const r=semesterExamTeacherAction(narrativeProgress.semesterMagicExam,getNarrativeFacts(),{actor:current,room,type,question,answer,confirmed:true});
          if(!r.changed)return;
          if(!saveNarrativeProgress({...narrativeProgress,semesterMagicExam:r.record}))return speak("Não foi possível registrar a avaliação.",null,title);
          speak(type==="submit"?"Avaliação entregue e registrada no caderno.":"Avaliação semestral · registro guardado.",type==="submit"?"success":null,title);showExam();
        };group.append(b);
      }
      if(view.available){if(view.state==="ready")action("Iniciar avaliação","start");if(view.state==="theory")for(const option of view.question.options)action(option.label,"answer",view.question.id,option.id);if(view.state==="return")action("Entregar avaliação","submit");if(view.state==="graded")action("Iniciar recuperação (preserva a melhor nota)","recover");}
      dialog.insertBefore(group,document.getElementById("dialogClose"));
    }
    showExam();
  }
  const site=person.teaching?teaching():null;
  if(site){
    const nextLesson=LESSONS.find(l=>l.teacher===site.teacher&&l.discipline===site.subject&&!lessonRecord(lessonProgress,l.id).completed&&l.prerequisites.every(p=>lessonRecord(lessonProgress,p)?.completed));
    if(nextLesson){
      const choices=document.getElementById("narrativeChoices")??document.createElement("div"),button=document.createElement("button");
      choices.id="narrativeChoices";choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
      button.id="scheduledLessonStart";button.type="button";button.dataset.lessonId=nextLesson.id;button.textContent="Sentar na carteira · "+site.subject+(site.introductory?" (estação introdutória)":"");
      button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
      button.addEventListener("click",()=>{
        const confirmed=dialogOpen&&teaching();if(!confirmed||confirmed.subject!==site.subject)return speak("A aula presencial não está disponível neste local e horário. Consulte a agenda ou o caderno de estudo.");
        const teacher=sector.engageCitizen(person.personId,player.position);
        if(!teacher||currentAreaLocation().id!==confirmed.room){closeDialog();setStatus("Entre na sala e aproxime-se do professor.");return;}
        const gardenSite=confirmed.sector==="garden";
        const routes=gardenSite?GARDEN_TEACHING_ROUTES:academicPopulationRoutes(sector.plan,isMovementBlocked);
        const mark=routes.find(r=>r.roomId===confirmed.room&&r.teachingSubject===confirmed.subject)?.idle;
        const inside=(x,z)=>(gardenSite?gardenLocation(x,z):academicLocation(confirmed.sector,x,z,sector.plan))?.id===confirmed.room;
        const chairs=seatActors(confirmed.sector,sector.plan).map(a=>publicSeatTarget(confirmed.sector,a.id)).filter(Boolean);
        const people=(sector.socialActors?.()??[]).filter(a=>a.personId!==person.personId);
        const approach={x:player.position.x,z:player.position.z};
        const pose=deskPose(player.position,teacher,isMovementBlocked,{mark,inside,chairs,people});
        if(!pose){closeDialog();setStatus("Aproxime-se da estação de aula, um passo à frente ou atrás do docente.");return;}
        closeDialog();
        if(!residencePoseRig?.begin(pose))return setStatus("Aguarde o fim da animação antes de sentar.");
        try{
          const dispose=classroomDesk(scene,pose);
          seatedClass={site:confirmed,lesson:nextLesson.id,approach,dispose,personId:person.personId,sector};
          if(!lessonUI.open(nextLesson.id,{teacherName:confirmed.teacher,place:confirmed.label,introductory:confirmed.introductory}))finishClass();
        }catch(error){finishClass();releaseResidencePose();throw error;}
      });
      if(site.introductory){const note=document.createElement("small");note.textContent="Estação de introdução no Ano 1: "+site.label+". A sala especializada permanece reservada aos anos seguintes.";choices.append(note);}
      choices.append(button);if(!choices.parentElement)dialog.insertBefore(choices,document.getElementById("dialogClose"));
    }
  }
  if(site&&academic?.runeCorrection&&saved&&correctionTeacherReady(person,getNarrativeFacts())&&correctionEligible(narrativeProgress,getNarrativeFacts())&&!correctionDone(narrativeProgress.runeCorrection)){
    const record=narrativeProgress.runeCorrection,type=record&&!record.feedback?"feedback":record?.traces.length===3?"verify":null;
    if(type){const choices=document.getElementById("narrativeChoices")??document.createElement("div"),button=document.createElement("button");
      choices.id="narrativeChoices";button.id=type==="feedback"?"runeCorrectionFeedback":"runeCorrectionVerify";button.type="button";button.textContent=type==="feedback"?"Pedir feedback sobre a lousa incompleta":"Pedir conferência do traçado de Vor";button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
      button.addEventListener("click",()=>{const confirmed=dialogOpen&&teaching(),current=confirmed&&sector?.engageCitizen?.(person.personId,player.position);if(!current||!runeCorrectionDialogue(current,{type}))speak("Runehart está indisponível agora. Consulte a agenda e retome no Ateliê.");});choices.append(button);if(!choices.parentElement)dialog.insertBefore(choices,document.getElementById("dialogClose"));
    }
  }
  if(room==="hall"&&saved&&coopEligible(narrativeProgress,getNarrativeFacts())&&!coopDone(narrativeProgress.clubCoop)&&coopPeerAtStation(person)){
    const existing=narrativeProgress.clubCoop;
    appendCoopOffer(person.id,existing&&existing.partner!==person.personId?"Recomeçar placas com este colega (reinicia só a prática)":"Praticar placas juntos","accept");
  }
  return true;
}
function residenceRestDialogue(actor){
  const room=activeRoom(),wing=privateWingFor(residenceHouse),publicTarget=publicSeatTarget(room,actor?.id),target=publicTarget??residencePoseTarget(actor?.id,wing);
  if(!target)return false;
  const permitted=()=>!pauseMovement&&!restoring&&!transitionBusy&&activeRoom()===room&&(publicTarget?canStartPublicSeat({
    room,actor,target,position:player.position,authorized:actor?.kind==="seat"?true:cloisterActive?canVisitCloister():districtId?canVisitDistrict(districtId):false
  }):residenceHouse&&canStartResidencePose({
    actor,target,position:player.position,authorized:canVisitResidence(residenceHouse),ownHouse:canUseResidenceBed(residenceHouse,selectedHouse),wing:privateWingFor(residenceHouse),blocked:(x,z)=>residenceBlocked(residenceHouse,x,z,privateWingFor(residenceHouse))
  }));
  if(!permitted()){speak(target.kind==="lie"?"Somente moradores autorizados podem deitar nesta cama.":"Aproxime-se do assento para descansar.");return true;}
  const choices=document.createElement("div"),button=document.createElement("button");
  speak(publicTarget?actor.message+" Você pode sentar sem avançar o relógio.":target.kind==="sit"?"Um lugar tranquilo para ler e observar a vida da casa. Você pode sentar sem avançar o relógio.":"Sua cama está pronta. Você pode deitar sem avançar o relógio ou, quando quiser, encerrar o dia explicitamente.");
  document.getElementById("dialogClose").textContent="Cancelar";
  choices.id="residencePoseChoices";choices.style.cssText="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0";
  button.type="button";button.id="residencePoseStart";button.textContent=target.kind==="sit"?"Sentar":"Deitar";
  button.style.cssText="min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid #d9b677;background:#18344a;color:#ffe8bf";
  button.addEventListener("click",()=>{
    if(activeRoom()!==room||!dialogOpen||nearbyActor?.id!==actor.id||!permitted()||!residencePoseRig?.begin(target)){
      closeDialog();speak("Não foi possível usar este móvel agora. Tente novamente ao se aproximar.");return;
    }
    clearDirectionalInput();
    // Move the small rest controls out of the character's line of sight on
    // touch screens. A resting player cannot use the joystick.
    dialog.style.bottom="calc(14px + env(safe-area-inset-bottom))";
    dialog.style.padding="10px 14px";
    dialog.style.zIndex="90";
    document.getElementById("touch").style.visibility="hidden";
    document.getElementById("dialogText").textContent=target.kind==="sit"?"Você está sentado. O relógio escolar permanece como estava.":"Você está deitado. O dia só termina se escolher Encerrar o dia.";
    document.getElementById("dialogClose").textContent="Levantar";
    button.remove();
  });
  choices.append(button);
  if(target.kind==="lie"){
    const end=document.createElement("button");end.type="button";end.id="residencePoseEndDay";end.textContent="Encerrar o dia";end.style.cssText=button.style.cssText;
    end.addEventListener("click",()=>{
      if(activeRoom()!==room||!dialogOpen||!permitted())return;
      closeDialog();const result=requestEndDay({ownBed:true,room,actor:actor.id});speak(result?.message||"Seu descanso foi registrado.");
    });
    choices.append(end);
  }
  dialog.insertBefore(choices,document.getElementById("dialogClose"));return true;
}
function completePortalArrival(){
  if(questStep!==0||hasLocalSector()||!courtyardMeta||!progressRestoreComplete||
    isMovementBlocked(player.position.x,player.position.z))return false;
  const portal=storyActors.find(a=>a.id==="portal");
  if(!portal||Math.hypot(player.position.x-portal.x,player.position.z-portal.z)>portal.radius)return false;
  questStep=1;
  advanceScheduleBlock();
  completeSchoolEventObjective("year1_arrival_ceremony", "arrive_at_portal");
  saveStory();saveProgress();updateStoryUI();

  return true;
}
function forbiddenContext(actor,type,extra={}){
 return {type,actor,position:player.position,room:activeRoom(),layout:academic?.forbiddenLibrary?.layout,blocked:isMovementBlocked,...extra};
}
function saveForbidden(result){return !result.changed||saveNarrativeProgress({...narrativeProgress,forbiddenLibrary:result.record});}
function forbiddenGhostDialogue(actor){
 const facts=getNarrativeFacts(),result=forbiddenAction(narrativeProgress.forbiddenLibrary,facts,forbiddenContext(actor,"interact"));
 speak(result.message,null,"O Índice Desaparecido · Guardião");
 if(result.offer){const group=document.createElement("div"),button=document.createElement("button");group.id="narrativeChoices";button.type="button";button.id="forbidden-index-"+result.offer;button.textContent=result.offer==="accept"?"Aceitar a investigação clandestina":"Relatar a cota N-17";button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
 button.onclick=()=>{const current=currentGhostController()?.interaction(player.position);if(!dialogOpen||current?.id!==FORBIDDEN_GHOST||activeRoom()!==FORBIDDEN_SECTOR)return;
   const next=forbiddenAction(narrativeProgress.forbiddenLibrary,getNarrativeFacts(),forbiddenContext(current,result.offer));if(!next.changed||!saveForbidden(next))return speak("Não foi possível registrar a investigação.");
   if(result.offer==="accept"){closeDialog();lastAcademicDisposal=sectorManager.unload();academic=null;showRoom(false,false,null,FORBIDDEN_SECTOR);}
   speak(next.message,"success","O Índice Desaparecido");
 };group.append(button);dialog.insertBefore(group,document.getElementById("dialogClose"));}
 return true;
}
function forbiddenIndexDialogue(actor,type="interact"){
 const world=academic?.forbiddenLibrary;if(!world||!actor)return false;
 const facts=getNarrativeFacts(),result=forbiddenAction(narrativeProgress.forbiddenLibrary,facts,forbiddenContext(actor,type));
 if(!result.handled)return false;
 if(result.changed){if(type==="lumen"&&!freeWandCast("lumen","Lumen revelou a cota N-17."))return true;if(!saveForbidden(result))return speak("Não foi possível salvar a investigação.");world.refresh(result.record);}
 if(result.ok&&type==="interact")world.inspectRelic(actor.id);
 if(!result.dissipatio){speak(result.message,result.ok?"success":"blocked",result.title??"O Índice Desaparecido");return true;}
 const selection=createDissipatioSelection(),title="Dissipatio Minor · Índice N-17";
 function render(message){speak(message,null,title);const group=document.createElement("div");group.id="narrativeChoices";group.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px";
 const snapshot=selection.snapshot(),ref=document.createElement("p");ref.style.gridColumn="1/-1";ref.textContent="Referência "+(snapshot.round+1)+"/2: "+snapshot.definition.reference;group.append(ref);
 for(const n of snapshot.definition.nodes){const b=document.createElement("button");b.type="button";b.dataset.forbiddenEcho=n.id;b.textContent=n.glyph;b.disabled=snapshot.cleared.includes(n.id);b.style.cssText="min-height:48px;font-size:22px;color:#ffe8bf;background:#18344a;border:1px solid #d9b677;border-radius:8px";b.onclick=()=>{if(!dialogOpen||academic?.forbiddenLibrary!==world)return;
 const pick=selection.select(n.id);if(!pick.receipt){render(pick.message);return;}closeDialog();queueMicrotask(()=>defensePracticeUI.open(result.pattern,points=>{
 if(academic?.forbiddenLibrary!==world)return {ok:false,message:"Retorne ao suporte."};const next=forbiddenAction(narrativeProgress.forbiddenLibrary,getNarrativeFacts(),forbiddenContext(actor,"dissipatio",{points,selectionReceipt:pick.receipt}));if(next.changed&&!saveForbidden(next))return {ok:false,message:"Não foi possível salvar."};if(next.changed){world.animateEcho(pick.receipt,performance.now(),next.record);queueMicrotask(()=>speak(next.message,"success",title));}return next;
 }));};group.append(b);}dialog.insertBefore(group,document.getElementById("dialogClose"));}
 render(result.message);return true;
}
function updateForbiddenPatrol(){
 const world=academic?.forbiddenLibrary,r=narrativeProgress.forbiddenLibrary;if(!world||!r||movementBlockedByUI())return;
 const f=world.layout;
 if(r.retreat&&player.position.z>=f.north+.4){const next=forbiddenAction(r,getNarrativeFacts(),forbiddenContext(null,"retreat"));if(next.changed&&saveForbidden(next))setStatus(next.message);return;}
 if(r.retreat||player.position.y>-2.85||!inForbidden(f,player.position.x,player.position.z))return;
 const guard=detectedByPatrol(player.position,world.guards,isMovementBlocked);if(!guard)return;
 const next=forbiddenAction(r,getNarrativeFacts(),forbiddenContext(null,"caught",{guards:world.guards}));if(next.changed&&saveForbidden(next)){
  clearDirectionalInput();
  if(next.record.infraction>r.infraction&&typeof assignDetention==="function")assignDetention("forbidden-library:attempt-"+next.record.infraction);
  speak(guard.name+" viu Gabriel. "+next.message,"blocked","Advertência · Biblioteca Proibida");
 }
}
function dissipatioLibraryDialogue(actor){
 const world=academic?.dissipatioLibrary;if(!world)return false;
 const context=()=>({layout:world.layout,position:player.position,room:activeRoom(),actorId:actor.id,blocked:isMovementBlocked});
 const result=dissipatioLibraryAction(narrativeProgress.dissipatioLibrary,getNarrativeFacts(),{...context(),type:"interact"});
 if(!result.handled)return false;
 if(!result.challengeRequired){speak(result.message,result.ok?"success":"blocked","Biblioteca · Dissipatio Minor");return true;}
 const selection=createDissipatioSelection(),title="Biblioteca · Dissipatio Minor";
 function render(message){
  speak(message,null,title);const controls=document.createElement("div");controls.id="narrativeChoices";controls.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px";
  const snap=selection.snapshot(),ref=document.createElement("p");ref.style.gridColumn="1/-1";ref.textContent="Referência "+(snap.round+1)+"/2: "+snap.definition.reference;controls.append(ref);
  for(const n of snap.definition.nodes){const b=document.createElement("button");b.type="button";b.dataset.dissipatioLibraryNode=n.id;b.textContent=n.glyph;b.disabled=snap.cleared.includes(n.id);b.style.cssText="min-height:48px;font-size:22px;color:#ffe8bf;background:#18344a;border:1px solid #d9b677;border-radius:8px";b.onclick=()=>{
   if(!dialogOpen||academic?.dissipatioLibrary!==world)return;
   const pick=selection.select(n.id);if(!pick.receipt){render(pick.message);return;}
   closeDialog();queueMicrotask(()=>defensePracticeUI.open(result.pattern,points=>{
    if(academic?.dissipatioLibrary!==world)return {ok:false,message:"Retorne ao suporte de leitura."};
    const outcome=dissipatioLibraryAction(narrativeProgress.dissipatioLibrary,getNarrativeFacts(),{...context(),type:"apply",selectionReceipt:pick.receipt,points});
    if(outcome.changed&&!saveNarrativeProgress({...narrativeProgress,dissipatioLibrary:outcome.record}))return {ok:false,message:"Não foi possível registrar o efeito."};
    if(outcome.changed){world.animate(outcome.receipt,performance.now());queueMicrotask(()=>speak(outcome.message,"success",title));}
    return outcome;
   }));
  };controls.append(b);}dialog.insertBefore(controls,document.getElementById("dialogClose"));
 }
 render(result.message);return true;
}
function interact() {
  if (playerVitals.recovery||healthRecoveryPhase==="explanation"||dialogOpen || pauseMovement || restoring || transitionBusy || hybridCamera?.transitionBusy || !todayPanel.hidden || document.getElementById("technicalHud")?.open || document.querySelector("dialog[open]")) return;
  const exteriorLink=exteriorLinkByActor(activeRoom(),nearbyActor?.id);
  if(exteriorLink&&exteriorLinkNear(exteriorLink,activeRoom(),player.position)){
    if(!moveThroughExteriorLink(exteriorLink))speak("Passagem interditada • Receba a Orientação Acadêmica antes de circular por este acesso.");return;
  }
  if(inside&&atriumSurfaceId){
    const state=getAcademicState(),door=atriumDoorAvailable(atriumSurfaceId,player.position.x,player.position.z,state);
    if(door&&nearbyActor?.id===door.id)return changeRoom(false,false,null,door.destination,atriumReturnTarget(door.destination,state));
    return speak("Grande Átrio • Siga pelos patamares. Os níveis seguintes exigem as permissões correspondentes; retorne pela mesma escada.");
  }
  if(nearbyActor?.kind==="seat"&&publicSeatTarget(activeRoom(),nearbyActor.id))return residenceRestDialogue(nearbyActor);
  if(corujalActive){
    if(corujalumeDialogue(nearbyActor))return;
    if(nearbyActor?.id==="corujal-exit")return changeRoom(false,false,null,CORUJAL_PARENT);
    return speak(nearbyActor?.message||"Torre dos Mensageiros • Suba os patamares e observe as corujas. A correspondência permanece indisponível.");
  }
  if(ceremonyActive){
    if(nearbyActor?.id==="ceremony-exit")return changeRoom(false);
    if(nearbyActor?.id==="ceremony-basin")return showCeremonyQuestion();
    return speak("Câmara da Cerimônia de Seleção • Aproxime-se da Bacia da Primeira Luz para refletir e escolher sua casa. A saída sul retorna ao pátio.");
  }
  if(infirmaryCareDialogue("interact"))return;
  if(castleMagicDialogue("interact"))return;
  if(ghostDialogue(nearbyActor))return;
  if(wingTrialDialogue(nearbyActor))return;
  if(bookTrialDialogue(nearbyActor))return;
  if(trainingPulseDialogue(nearbyActor))return;
  if(detentionDialogue(nearbyActor))return;
  if(serviceStaffDialogue(nearbyActor))return;
  if(socialDialogue(nearbyActor))return;
  if(academicId){
    const actor=nearbyActor;
    if(actor?.kind==="replica-bench"&&academic?.replicas){
      const stand=academic.replicas;
      const allowed=()=>academic?.replicas===stand&&currentAreaLocation().id===actor.roomId&&
        canAccessAcademicRoom(academicId,actor.roomId,getAcademicState())&&Math.hypot(player.position.x-actor.x,player.position.z-actor.z)<=actor.radius;
      if(!allowed())return;
      const show=()=>{
        const [,label,action,hint]=stand.entry;
        speak(hint,null,"Réplica de estudo · "+label);
        const group=document.createElement("div");group.id="narrativeChoices";
        for(const [text,run] of [[action,()=>{document.getElementById("dialogText").textContent=stand.advance()??hint;}],
          ["Próxima peça",()=>{stand.step();show();}]]){
          const b=document.createElement("button");b.type="button";b.textContent=text;
          b.style.cssText="min-height:44px;margin:4px;border-radius:9px;background:#21384a;color:#ffdfa0;border:1px solid #c5a467;padding:8px";
          b.onclick=()=>{if(dialogOpen&&allowed())run();};group.append(b);
        }
        dialog.insertBefore(group,document.getElementById("dialogClose"));
      };
      show();return;
    }
    if(actor?.kind==="scale-form"&&academicId==="academic-floor-4"){if(!canReviewForm(quickSpellState()))return speak("Conclua a primeira prática de Transfiguração com Thorne antes de rever a forma.");academic.fundamental.trigger("form",performance.now());return;}
    if(actor?.kind==="rune-correction"&&runeCorrectionDialogue(actor))return;
    if(actor&&historyReviewDialogue(actor.id))return;
    if(actor&&archiveDialogue(actor.id))return;
    if(actor?.id===PATROL_BOARD&&patrolDialogue(PATROL_BOARD))return;
    if(actor?.kind==="visual-rhythm"&&academic?.visualRhythm){
      const world=academic.visualRhythm,result=applyVisualRhythmAction(lessonProgress,{registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.layout,isBlocked:isMovementBlocked});
      if(result.handled){
        if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível registrar o padrão. Tente novamente.");
        if(result.changed&&result.ok){const desk=world.layout.desk;player.rotation.y=Math.atan2(desk.x-player.position.x,desk.z-player.position.z);}
        return speak(result.message,result.completed?"success":result.ok?null:"blocked","Música Arcana visual · Lucien Bellamy");
      }
    }
    if(actor?.kind==="creature-study"&&academic?.creatureStudy){creatureStudyDialogue(actor);return;}
    if(actor?.kind==="history-study"&&academic?.historyStudy){
      historyStudyDialogue(actor);return;
    }
    if(actor?.kind==="astronomy-practice"&&academic?.astronomyPractice){
      const world=academic.astronomyPractice;
      const result=applyAstronomyAction(lessonProgress,{registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.layout,isBlocked:isMovementBlocked,animating:world.status().animating});
      if(result.handled){
        if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível guardar a observação. Tente novamente.");
        return speak(result.message,result.ok?null:"blocked","Astronomia · Isolde Ravenshade");
      }
    }
    if(actor?.kind==="transfiguration-lab"&&academic?.transfigurationLab){
      const lab=academic.transfigurationLab;
      const result=applyTransfigurationAction(lessonProgress,{registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:lab.layout,isBlocked:isMovementBlocked,animating:lab.busy()});
      if(result.handled){
        if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível registrar a prática. Confira o armazenamento e tente novamente.");
        if(result.changed){
          if(result.action==="apply"||result.action==="restore"){
            const bench=lab.layout.bench,targetX=result.target==="a"?bench.x-bench.w*.27:bench.x;
            player.rotation.y=Math.atan2(targetX-player.position.x,bench.z-player.position.z);
          }
          lab.apply(result,performance.now());
        }
        return speak(result.message,result.practiceCompleted?"success":result.ok?null:"blocked",result.practiceCompleted?"Transfiguração · prática física verificada":result.ok?null:"Prática de Transfiguração");
      }
    }
    if(actor?.kind==="forbidden-index"&&forbiddenIndexDialogue(actor))return;
    if(actor?.kind==="dissipatio-library"&&dissipatioLibraryDialogue(actor))return;
    if(actor?.kind==="defense-continuation"&&academic?.defensePractice){
      const world=academic.defensePractice,context=()=>({registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.continuationLayout,isBlocked:isMovementBlocked,spellUnlocked,settled:world.barrierSettled(),dissipatioSettled:world.dissipatioSettled()});
      const result=applyDefenseContinuationAction(lessonProgress,context());
      if(result.dissipatioRequired){
        const selection=createDissipatioSelection();
        const title="Theron Voss · Dissipatio Minor";
        const renderSelection=(message)=>{
          speak(message,null,title);
          const choices=document.createElement("div");choices.id="narrativeChoices";choices.style.cssText="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:0 0 10px";
          const snapshot=selection.snapshot(),reference=document.createElement("p");reference.style.gridColumn="1/-1";reference.textContent="Referência "+(snapshot.round+1)+"/2: "+snapshot.definition.reference+" · preserve as demais marcas.";choices.append(reference);
          for(const node of snapshot.definition.nodes){
            const button=document.createElement("button");button.type="button";button.dataset.dissipatioNode=node.id;button.textContent=node.glyph;button.setAttribute("aria-label","Marca "+node.id+" "+node.glyph);button.disabled=snapshot.cleared.includes(node.id);button.style.cssText="min-height:48px;font-size:22px;color:#ffe8bf;background:#18344a;border:1px solid #d9b677;border-radius:8px";
            button.onclick=()=>{
              if(!dialogOpen||restoring||transitionBusy||academic?.defensePractice!==world)return;
              const selected=selection.select(node.id);
              if(!selected.receipt){renderSelection(selected.message);return;}
              const receipt=selected.receipt;
              if(result.pattern){
                closeDialog();queueMicrotask(()=>{
                  defensePracticeUI.open(result.pattern,points=>{
                    if(restoring||transitionBusy||academic?.defensePractice!==world)return {ok:false,message:"O aparelho mudou; volte à bandeja."};
                    const attempt=applyDefenseContinuationAction(lessonProgress,{...context(),type:"dissipatio-gesture",selectionReceipt:receipt,points});
                    if(attempt.changed&&!saveLessonProgress(attempt.progress))return {ok:false,message:"Não foi possível salvar o gesto."};
                    if(attempt.ok){world.animateDissipatio(attempt.dissipatioEffect,performance.now());queueMicrotask(()=>speak(attempt.message,"success",title));}
                    return attempt;
                  });
                });return;
              }
              const attempt=applyDefenseContinuationAction(lessonProgress,{...context(),type:"dissipatio-select",selectionReceipt:receipt});
              if(attempt.changed&&!saveLessonProgress(attempt.progress))return speak("Não foi possível guardar a seleção.");
              speak(attempt.message,attempt.ok?"success":"blocked",title);
            };choices.append(button);
          }dialog.insertBefore(choices,document.getElementById("dialogClose"));
        };
        renderSelection(result.message);return;
      }
      if(result.intensityRequired){
        if(!practiceChallengeUI?.open(result.station))speak("Não foi possível iniciar o controle de intensidade.");
        return;
      }
      if(result.gestureRequired){
        const opened=defensePracticeUI.open(result.pattern,points=>{
          if(restoring||transitionBusy||academic?.defensePractice!==world)return {ok:false,message:"O alvo mudou. Retorne à placa."};
          const attempt=applyDefenseContinuationAction(lessonProgress,{...context(),type:"gesture",points});
          if(attempt.changed&&!saveLessonProgress(attempt.progress))return {ok:false,message:"Não foi possível guardar o exercício. Tente novamente."};
          if(attempt.ok){world.animateBarrier(attempt,performance.now());queueMicrotask(()=>speak(attempt.message,"success","Theron Voss · gesto didático verificado"));}
          return attempt;
        });
        if(!opened)return speak("Não foi possível abrir a placa didática.");
        return;
      }
      if(result.choices){
        speak(result.message,null,"Theron Voss · identificação");
        const choices=document.createElement("div");choices.id="narrativeChoices";choices.style.cssText="display:grid;gap:7px;margin:0 0 10px";
        for(const option of result.choices){const button=document.createElement("button");button.type="button";button.dataset.defenseClassify=option.id;button.textContent=option.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";
          button.addEventListener("click",()=>{
            if(!dialogOpen||restoring||transitionBusy||academic?.defensePractice!==world)return;
            const answer=applyDefenseContinuationAction(lessonProgress,{...context(),type:"classify",answer:option.id});
            if(answer.changed&&!saveLessonProgress(answer.progress)){speak("Não foi possível guardar a observação. Tente novamente.");return;}
            if(answer.ok){speak(answer.message,"success","Defesa · observação verificada");return;}
            document.getElementById("dialogText").textContent=answer.message+" "+result.message;
          });choices.append(button);}
        dialog.insertBefore(choices,document.getElementById("dialogClose"));return;
      }
      if(result.handled){if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível guardar a observação. Tente novamente.");
        return speak(result.message,result.ok?"success":null,result.completed?"Defesa · prática física verificada":"Theron Voss · observação");}
    }
    if(actor?.kind==="defense-practice"&&academic?.defensePractice){
      const world=academic.defensePractice,context=()=>({registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:world.layout,isBlocked:isMovementBlocked});
      const result=applyDefensePracticeAction(lessonProgress,context());
      if(result.gestureRequired){
        const opened=defensePracticeUI.open(result.pattern,points=>{
          if(restoring||transitionBusy||academic?.defensePractice!==world)return {ok:false,message:"O alvo mudou. Retorne à bancada."};
          const attempt=applyDefensePracticeAction(lessonProgress,{...context(),type:"gesture",points});
          if(attempt.changed&&!saveLessonProgress(attempt.progress))return {ok:false,message:"Não foi possível guardar o exercício. Tente novamente."};
          if(attempt.ok){world.applied(attempt,performance.now());queueMicrotask(()=>speak(attempt.message,"success","Theron Voss · gesto didático verificado"));}
          return attempt;
        });
        if(!opened)return speak("Não foi possível abrir a placa didática. Tente novamente.");
        return;
      }
      if(result.handled){
        if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível guardar o exercício. Tente novamente.");
        if(result.changed)world.applied(result,performance.now());
        return speak(result.message,result.completed?"success":result.ok?null:"blocked",result.completed?"Defesa · prática física verificada":"Theron Voss · Defesa");
      }
    }
    if(actor?.kind==="potion-lab"&&academic?.potionLab){
      const result=applyPotionLabAction(lessonProgress,{registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:actor.id,room:activeRoom(),position:player.position,layout:academic.potionLab.layout,isBlocked:isMovementBlocked});
      if(result.handled){
        if(result.changed&&!saveLessonProgress(result.progress))return speak("Não foi possível registrar a prática. Confira o armazenamento e tente novamente.");
        if(result.changed){
          if(result.lesson===POTION_LESSON_ID&&(result.step===3||result.step===5)){const target=academic.potionLab.layout.impact;facingYaw=Math.atan2(target.x-player.position.x,target.z-player.position.z);player.rotation.y=facingYaw;lumenHand?.computeWorldMatrix?.(true);}
          academic.potionLab.applied(result,lumenHand?.getAbsolutePosition?.(),performance.now(),{handNode:lumenHand,player,groups:{idle:protagonistIdleGroup,walk:protagonistWalkGroup,cast:protagonistCastGroup}});
        }
        return speak(result.message,result.completed?"success":result.ok?null:"blocked",result.completed?(result.lesson===POTION_GLOW_ID?"Brilho Suave · prática física verificada":result.lesson===POTION_INFUSION_ID?"Infusão Calmante · prática física verificada":result.lesson===POTION_TIME_ID?"Temperatura e tempo · prática física verificada":result.lesson===POTION_MIX_ID?"Mistura e consistência · prática física verificada":result.lesson===POTION_ORDER_ID?"Ordem de adição · prática física verificada":result.lesson===POTION_SOLAR_ID?"Margarida Solar · prática física verificada":result.lesson===POTION_LAVENDER_ID?"Lavanda Lunar · prática física verificada":result.lesson===POTION_IDENTIFY_ID?"Identificação · prática física verificada":result.lesson===POTION_MEASURES_ID?"Medidas · prática física verificada":"Mistura-luz · prática física verificada"):result.ok?null:"Prática de Poções");
      }
    }
    if(actor?.kind==="competency-guide"&&competencyGuideDialogue(actor))return;
    if(actor?.kind==="return-trail"){
      const result=trailAction(narrativeProgress.returnTrail,narrativeProgress,getNarrativeFacts(),{type:"interact",actor:actor.id,room:activeRoom(),position:{x:player.position.x,z:player.position.z}},academic.plan,academicBlocked,academicLocation);
      if(!result.handled)return speak("Aproxime-se da marca por uma rota autorizada.");
      if(result.changed&&!saveNarrativeProgress({...narrativeProgress,returnTrail:result.record}))return speak("Não foi possível guardar a marca. Tente novamente.");
      speak(result.message,result.completed?"success":null,result.completed?"A trilha de retorno · concluída":null);
      if(result.counselOffer){const group=document.createElement("div"),b=document.createElement("button");group.id="narrativeChoices";b.id="prepareCounsel";b.type="button";b.textContent="Anotar o limite do percurso";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.onclick=()=>{if(!dialogOpen||nearbyActor?.id!==actor.id||activeRoom()!=="academic-basement")return;const r=trailAction(narrativeProgress.returnTrail,narrativeProgress,getNarrativeFacts(),{type:"prepare-counsel",actor:actor.id,room:activeRoom(),position:player.position},academic.plan,academicBlocked,academicLocation);if(r.changed&&saveNarrativeProgress({...narrativeProgress,returnTrail:r.record}))speak(r.message,"success");};group.append(b);dialog.insertBefore(group,document.getElementById("dialogClose"));}
      return;
    }
    if(actor?.id===CORUJAL_LINK.id)return canVisitCorujal()?changeRoom(false,false,null,CORUJAL_ID):speak("A Torre dos Mensageiros está selada. Conclua a Orientação Acadêmica nesta sala.");
    const station=contextualPractice(actor?.id);if(station)return castPractice(station.spell);
    if(practiceDialogue({type:"interact",actor:actor?.id}))return;
    if(researchDialogue({type:"interact",actor:actor?.id}))return;
    if(actor?.kind==="return"){
      if(actor.destination==="hall")return changeRoom(true,false,null,null,atriumReturn?atriumReturnTarget(academicId,getAcademicState()):academicId==="academic-floor-2"?grandStairReturn:null);
      if(canVisitAcademic(actor.destination))return changeRoom(false,false,null,actor.destination);
      return speak("A passagem está temporariamente selada. Use a escadaria principal para retornar ao térreo.");
    }
    if(actor?.kind==="stairs")return academicStairChoices();
    if(actor?.kind==="link")return canVisitAcademic(actor.destination)?changeRoom(false,false,null,actor.destination):speak("A escadaria está selada. Consulte a orientação acadêmica deste setor.");
    const granted=grantAcademicActor(actor);if(granted)return speak(granted);
    if(fieldInvestigationDialogue("history",{type:"interact",actor:actor?.id}))return;
    if(fieldInvestigationDialogue("translation",{type:"interact",actor:actor?.id}))return;
    if(fieldInvestigationDialogue("castle",{type:"interact",actor:actor?.id}))return;
    if(fieldInvestigationDialogue("assessment",{type:"interact",actor:actor?.id}))return;
    if(openAcademicLesson(actor))return;
    return speak(actor?.message||"Explore as salas abertas. A escadaria principal leva aos demais níveis autorizados.");
  }
  if(residenceHouse){
    const id=nearbyActor?.id;
    if(id==="residence-exit")return changeRoom(true,false,null,null,housePortalById(residencePortalReturn));
    if(id?.startsWith("residence-wing-")){
      const wing=nearbyActor.wing;
      if(!isOwnResidence(residenceHouse))return speak("Portas privadas exclusivas dos moradores desta residência.");
      if(privateWingFor(residenceHouse)===wing)return speak(wingById(wing).label+" · Entrada autorizada. Atravesse a porta para o dormitório do 1º ano.");
      if(housingWing)return speak("Acesso bloqueado: esta não é a sua ala residencial. As portas privadas exigem atribuição da academia.");
      return chooseHousingWing();
    }
    if(id==="residence-future-years")return speak("Dormitórios do 2º ao 8º ano • Fechados. As alas dos anos futuros serão construídas e liberadas com a progressão acadêmica.");
    if(residencePoseTarget(id,privateWingFor(residenceHouse)))return residenceRestDialogue(nearbyActor);
    if(id==="residence-private-rest")return speak("Acesso privado bloqueado.");
    if(id==="residence-chest"||id==="residence-private-chest")return speak("Baú pessoal • Couro escuro e fechos de metal preservam as malas dos estudantes. Confira seus materiais e registros no inventário do grimório; este móvel não concede itens novos.");
    if(id==="residence-books")return speak("Estante de estudos • Cadernos, tratados de história e coleções botânicas acompanham o estudo de primeiro ano. As atividades e conquistas reais ficam no caderno e no grimório.");
    return speak("Residência • Explore o salão comunal e o dormitório pela porta central.");
  }
  if(districtId){
    const def=districtById(districtId);
    if(nearbyActor?.id===def.ret.id)return changeRoom(false,false,null,null,null,true,false,null);
    if(publicSeatTarget(activeRoom(),nearbyActor?.id))return residenceRestDialogue(nearbyActor);
    return speak(nearbyActor?.message||def.label+" • o arco sul retorna ao Claustro.");
  }
  if(cloisterActive){
    const def=districtByGate(nearbyActor?.id);
    if(def)return canVisitDistrict(def.id)?changeRoom(false,false,null,null,null,false,false,def.id):speak("Portão selado • "+districtLockReason(def.id));
    if(nearbyActor?.id===cloisterReturn.id)return changeRoom(false);
    if(publicSeatTarget(activeRoom(),nearbyActor?.id))return residenceRestDialogue(nearbyActor);
    return speak(nearbyActor?.message||"Claustro dos Arcos • Siga as galerias ou volte pelo arco sul.");
  }
  if(gardenActive){
    if(lumifelisDialogue(nearbyActor)||pirilampoDialogue(nearbyActor)||raposaDialogue(nearbyActor))return;
    if(herbologyDialogue({type:"interact"}))return;
    if(herbariumDialogue({type:"interact"}))return;
    const fieldNote=recordGreenhouseFieldNote(nearbyActor);
    if(researchDialogue({type:"interact",actor:nearbyActor?.id}))return;
    if(fieldInvestigationDialogue("botany",{type:"interact",actor:nearbyActor?.id})){if(fieldNote)document.getElementById("dialogText").textContent+=" "+fieldNote;return;}
    if(nearbyActor?.id===TEMPORUS_ENCOUNTER.id)return offerTemporusBond();
    if(nearbyActor?.id===gardenReturn.id)return changeRoom(false);
    const granted=grantAcademicActor(nearbyActor);if(granted)return speak(granted);
    if(fieldNote)return speak(fieldNote);
    if(openAcademicLesson(nearbyActor))return;
    return speak(nearbyActor?.message||"Jardins da Academia • atravesse as pontes e entre nas estufas. O portão central leva de volta ao pátio.");
  }
  if (inside) return visit();
  if(nearbyActor?.id===PATROL_WAIT&&narrativeProgress.patrolBriefing?.events.length>=2&&!patrolDone(narrativeProgress.patrolBriefing)&&patrolDialogue(PATROL_WAIT))return;
  if(researchDialogue({type:"interact",actor:nearbyActor?.id}))return;
  if(nearbyActor?.id===cloisterGate.id){
    if(canVisitCloister())return changeRoom(false,false,null,null,null,true);
    return speak("Portão do Claustro selado • Após a matrícula e a demonstração de Lumen, procure a Orientação Acadêmica no segundo nível para receber permissão.");
  }
  if(nearbyActor?.id===gardenGate.id){
    if(canVisitGarden()){
      if(!gardenGateway)return changeRoom(false,true);
      if(!gardenGateway.open(performance.now(),()=>{
        pauseMovement=false;
        if(canVisitGarden()&&!hasLocalSector())changeRoom(false,true);
        else gardenGateway.close();
      }))return;
      pauseMovement=true;clearDirectionalInput();return;
    }
    return speak("Portão rúnico dos Jardins • Conclua a matrícula com Seraphina Veyr e a lição de Lumen para receber acesso às três estufas.");
  }
  if(nearbyActor?.id==="portal"&&canVisitCeremony())return changeRoom(false,false,null,null,null,false,true);
  if (nearbyActor?.id === "portal" && canEnter()) return changeRoom(true);
  if(nearbyActor?.id==="portal"&&questStep<=1){
    if(questStep===0&&!completePortalArrival())return speak("Aproxime-se das portas pelo caminho de pedra.");
    return speak(nearbyActor.message+" Agora procure Mestra Elowen no pátio.");
  }

  if (!nearbyActor) {
    document.getElementById("dialogText").textContent =
      "Você está no pátio da Academia Aurora. Caminhe até o portal, a Mestra Elowen ou o mural; quando estiver perto, pressione E ou toque em INTERAGIR.";
    dialogOpen = true;
    dialog.style.display = "block";
    return;
  }
  const completedStoryStep = questStep;
  const expected = storySteps[questStep]?.target;
  if (!expected || nearbyActor.id !== expected) {
    document.getElementById("dialogText").textContent =
      nearbyActor.id === "portal" ? "O portal está silencioso. Talvez haja alguém esperando por você no pátio." :
      "Você ainda precisa concluir a etapa anterior da sua chegada.";
  } else if (expected === "lanterns") {
    document.getElementById("dialogText").textContent = "Você aprendeu Lumen. Aproxime-se de cada uma das três lanternas apagadas e pressione 1 para acendê-las.";
  } else {
    if(questStep===3&&!spellUnlocked){return arrivalLumenLessonUI.open()||speak("Aproxime-se de Mestra Elowen pelo caminho livre para observar Lumen.");}
    document.getElementById("dialogText").textContent = nearbyActor.message;
    questStep = Math.min(5, questStep + 1);
    if (!pauseMovement) advanceScheduleBlock();
    if (completedStoryStep === 1) completeSchoolEventObjective("year1_arrival_ceremony", "meet_elowen");
    if (completedStoryStep === 2) completeSchoolEventObjective("year1_arrival_ceremony", "read_noticeboard");
    saveStory();
    updateStoryUI();
  }
  saveProgress(); saveStory();
  dialogOpen = true;
  dialog.style.display = "block";
}
document.getElementById("dialogClose").addEventListener("click", closeDialog);
function getArrivalLumenContext(){
 return {room:activeRoom(),questStep,spellUnlocked,position:player.position,mentor:storyActors.find(a=>a.id==="elowen"),blocked:isMovementBlocked};
}
function disposeArrivalLumenDemo(){arrivalLumenDemo?.dispose();arrivalLumenDemo=null;}
const arrivalLumenLessonUI=mountArrivalLumenLesson({clearInput:()=>clearDirectionalInput(),
 onOpenDemo(){
  const context=getArrivalLumenContext();
  if(!arrivalLumenContext(context)||nearbyActor?.id!=="elowen"||!courtyardLoaded||restoring||transitionBusy)return false;
  disposeArrivalLumenDemo();
  arrivalLumenDemo=mountArrivalLumenDemo(scene,context.mentor,{reducedMotion:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
  return arrivalLumenDemo.start(performance.now());
 },
 onCancel:disposeArrivalLumenDemo,
 onComplete(proof){
  const plan=planArrivalLumenCommit(getArrivalLumenContext(),{...proof,responseObserved:proof.responseObserved&&arrivalLumenDemo?.status().observed===true});
  if(!plan.ok)return plan;
  const saved=persistMagicStoryPatch(plan.patch);if(!saved)return {ok:false,message:"Não foi possível guardar a prática. Tente novamente."};
  spellUnlocked=true;questStep=4;disposeArrivalLumenDemo();applyMagicStoryBlock(saved);
  playLumen(true);try{startSchoolEvent("year1_first_light");completeSchoolEventObjective("year1_first_light","learn_lumen");}catch{setStatus("A prática foi guardada; o evento será reconciliado ao recarregar.");}
  updateStoryUI();speak(plan.message,"success","Lumen · aprendido");return {ok:true};
 }
});

const defensePracticeUI=mountDefensePracticeUI({clearInput:()=>clearDirectionalInput()});
const practiceChallengeUI=mountPracticeChallenge({clearInput:()=>clearDirectionalInput(),onComplete:(station,receipt)=>{
  if(station.defenseIntensity){
    const world=academic?.defensePractice;if(!world||!canCastSpell()||activeRoom()!=="academic-floor-3"||nearbyActor?.id!==station.id)return speak("Retorne à placa autorizada; controle não registrado.");
    const attempt=applyDefenseContinuationAction(lessonProgress,{registered:arrivalDayClosed&&arrivalComplete(getDayState()),events:academicAccess.events,actorId:station.id,room:activeRoom(),position:player.position,layout:world.continuationLayout,isBlocked:isMovementBlocked,type:"intensity",challengeReceipt:receipt});
    if(attempt.changed&&!saveLessonProgress(attempt.progress))return speak("Não foi possível salvar o exercício.");
    if(attempt.ok)world.animateBarrier(attempt,performance.now());
    return speak(attempt.message,attempt.ok?"success":"blocked","Theron Voss · intensidade defensiva");
  }

  if(!canCastSpell()||activeRoom()!=="academic-floor-4"||nearbyActor?.id!==station.id){speak("O alvo de prática mudou. Aproxime-se novamente; nenhum domínio foi registrado.","blocked","Desafio interrompido");return;}
  practiceDialogue({type:"cast",actor:station.id,spell:station.spell,challengeReceipt:receipt});
}});
quickSpellUI=mountQuickSpells({getState:quickSpellState,cast:dispatchLearnedSpell,
  canOpen:()=>canCastSpell(),clearInput:()=>clearDirectionalInput()});
document.getElementById("missions").addEventListener("click",()=>document.getElementById("storyToggle").click());
const book = document.getElementById("book");
function openMagicReview(spell){
  book.close();queueMicrotask(()=>{
    if(!magicReviewRuntime)magicReviewRuntime=mountLote8MagicRuntime({scene,engine,camera,getState:quickSpellState,
      canStart:()=>canCastSpell()&&!panoramaMode&&!hybridCamera?.transitionBusy&&!lumenFx?.status().active,
      captureInput:()=>({paused:pauseMovement}),
      freezeInput:()=>{pauseMovement=true;clearDirectionalInput();hybridCamera?.suspend(true);},
      restoreInput:s=>{pauseMovement=s?.paused===true;hybridCamera?.suspend(false);clearDirectionalInput();},
      onProjectionRestore:setOrtho,onFeedback:m=>quickSpellUI?.feedback(m,"blocked"),
      focusReturn:()=>document.getElementById("compass")?.focus({preventScroll:true}),
      reducedMotion:()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
    magicReviewRuntime.start(spell);
  });
}
const grimoire=mountGrimoire(book,{onArrivalAgenda:()=>{book.close();queueMicrotask(()=>{todayPanel.hidden=false;todayToggle.setAttribute("aria-expanded","true");renderTodayPanel();endDayButton.scrollIntoView({block:"nearest"});});},onMissionFocus:id=>{const result=campaignSession.dispatch({type:"focus",missionId:id});if(!result.ok){setStatus(result.message);return;}guidedClass=null;guidedSector=null;guideCache=null;book.close();updateStoryUI();setStatus("Missão acompanhada. Siga a orientação do objetivo.");},onSpellReview:openMagicReview,onLessonOpen:id=>{book.close();queueMicrotask(()=>lessonUI?.open(id));},onTemporusOpen:(mode="person")=>{book.close();queueMicrotask(()=>askTemporusToSniff(mode));}});
function openBook() {
  if (dialogOpen || pauseMovement || premiumPanelOpen() || document.querySelector("dialog[open]")) return;
  clearDirectionalInput();
  let inventory=[];
  try { inventory=JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")||"{}").inventory||[]; } catch {}
  const schoolState=schoolEventEngine?.getState();
  const narrative=campaignSession.view();
  const journalEntries=narrative.chapters.flatMap(chapter=>[...chapter.main,...chapter.side]
    .filter(mission=>mission.status==="complete")
    .map(mission=>({title:mission.title,description:mission.id==="y1_ch02_guardian_report"?"leitura provisória contextualizada":"Missão registrada.",chapter:chapter.id})));
  if(narrativeProgress.portraitPassage?.discovered===true)journalEntries.push({title:PORTRAIT_PASSAGE.label,description:"Passagem física local registrada entre a Galeria de Retratos e Estátuas e a Galeria da Taça das Casas. Nenhuma nova área restrita foi autorizada."});
  grimoire.render({
    selectedHouse,actionDay,questStep,registration,arrivalDayClosed,spellUnlocked,temporusBonded,
    reviewSpells:learnedQuickSpells(quickSpellState()).map(s=>({id:s.id,name:s.name})),
    learnedSpells:[...(getNarrativeFacts().dissipatioDone?["Dissipatio Minor"]:[]),...(clarusMastered()?["Clarus"]:[]),...PRACTICE_STATIONS.filter(s=>narrativeProgress.spellPractice?.completed.includes(s.spell)).map(s=>s.name)],spellDetails:{"Dissipatio Minor":"Selecione os ecos autorizados e trace o feitiço no suporte da Biblioteca Central. Não altera selos, portas, personagens ou acervos protegidos.",Clarus:"Nitidez e observação. Use a tecla 2 ou o botão contextual da inscrição.",Ventus:"Corrente de ar; após a prática, examine mecanismos compatíveis no castelo.",Motus:"Deslocamento leve; procure peças móveis autorizadas e seus trilhos.","Aqua Minor":"Água em pequena escala; examine recipientes compatíveis nos jardins.","Flamma Minor":"Indicador arcano fictício; após a prova, observe a placa didática autorizada da Galeria de Clubes. Não produz calor ou chama ambiental.","Aeris Levitas":"Elevação limitada e retorno de ficha inanimada. Depois da prática supervisionada, confira o aferidor da Galeria de Clubes.",Sphaera:"Estabiliza modelos didáticos autorizados no aro de treino e no aferidor da Galeria de Clubes; nenhum objeto livre.","Custodia Minor":"Película temporária somente nas placas didáticas autorizadas de treino e conservação; nenhum efeito sobre combate, travessias ou personagens.","Refectio Minor":"Reúne fragmentos inanimados autorizados. Após a prova, observe a rosácea fragmentada do Salão de Convivência; não modifica selos, portas nem pessoas."},
    lanternCount:litLanterns.length,inventory,discoveries:readDiscoveryItems(localStorage),
    earnedTitles:[...(schoolState?.earnedTitles||[]),...(narrative.firstSeal?["Primeiro selo da Câmara da Primeira Luz"]:[])],
    events:(schoolEventEngine?.getEventList()||[]).map(e=>({...e,...schoolState?.events?.[e.id]})),
    semesterMagicGrade:semesterExamGrade(narrativeProgress.semesterMagicExam,getNarrativeFacts()),lessonProgress,lessonsAvailable:arrivalDayClosed&&arrivalComplete(getDayState()),
    storySteps,nextObjective:objective(),narrativeView:narrative,journalEntries,
    academicAreas:academicRouteChoices(getAcademicState()).filter(r=>r.allowed).map(r=>r.label),gardenAvailable:canVisitGarden()
  });
  book.showModal();
}
document.getElementById("compass").addEventListener("click",openBook);
book.addEventListener("close",clearBookInput);
function clearBookInput(){ clearDirectionalInput(); }
window.addEventListener("keydown",event=>{
  if (!event.repeat && event.key.toLowerCase()==="g" && !event.ctrlKey && !event.metaKey) openBook();
});
function contextualResearchSpell(actorId){
  if(actorId==="research-vor"&&inside&&!academicId&&!narrativeProgress.runicReview&&narrativeProgress.historyInvestigation?.evidence.length===3&&narrativeProgress.research?.runes.includes("vor")&&lessonRecord(lessonProgress,"y1_caligrafia_runica_02")?.completed&&lessonRecord(lessonProgress,"y1_caligrafia_runica_03")?.completed)return "lumen";
  return researchSpellForActor(actorId,narrativeProgress.research,clarusMastered());
}
touchInteract.addEventListener("click", () => {
  const station=contextualPractice(nearbyActor?.id);if(station)return castPractice(station.spell);
  const researchSpell=contextualResearchSpell(nearbyActor?.id);
  if(researchSpell==="clarus")return castClarus();
  if(researchSpell==="lumen")return castLume();
  if (registrationNeedsLumen(inside,registration,nearbyActor) || (questStep === 4 && nearbyLantern) ||
      (inside && nearbyActor?.requiresLight && !hall?.exploration?.isClaimed(nearbyActor.id))) castLume();
  else interact();
});
window.addEventListener("keydown", event => {
  if(magicReviewRuntime?.active){if(event.key==="Escape")magicReviewRuntime.skip();event.preventDefault();return;}
  if(event.defaultPrevented)return; // Camera or another focused control consumed this key.
  if(quickSpellUI?.handleSelectorKey(event))return;
  if (document.getElementById("technicalHud")?.open || !todayPanel.hidden || document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName??"")) return;
  if(event.key.toLowerCase()==="q"&&!event.repeat&&!event.ctrlKey&&!event.metaKey){event.preventDefault();quickSpellUI?.open();return;}
  const hotkey=quickSpellByKey(event.key);
  if(hotkey&&!event.repeat&&!event.ctrlKey&&!event.metaKey){
    event.preventDefault();
    if(canCastSpell()){quickSpellUI?.select(hotkey.id);dispatchLearnedSpell(hotkey.id);}
    return;
  }
  if (event.key.toLowerCase() === "e" && !event.repeat) {
    event.preventDefault();
    interact();
  }
  if(event.key.toLowerCase()==="t"&&!event.repeat&&temporusBonded){event.preventDefault();askTemporusToSniff();}
  if (event.key === "Escape") closeDialog();
});
function startClassRoute(site){
  guidedSector=site.sector;guidedClass=site;guideCache=null;
  todayPanel.hidden=true;todayToggle.setAttribute("aria-expanded","false");
  clearDirectionalInput();renderMiniMap();
  const scheduled=schoolClock({actionDay,actionBlockIndex}).subject===site.subject;
  setStatus(site.label+" · "+(scheduled?"Fale com "+site.teacher+" e sente-se.":nextMeeting(site.subject,actionDay,actionBlockIndex,schoolClock)+" · "+site.teacher));
}
let seatedClass=null;
function finishClass(){
  if(!seatedClass)return;
  const {dispose,sector}=seatedClass;seatedClass=null;
  dispose();sector.releaseCitizen?.();releaseResidencePose();clearDirectionalInput();
}
function attending(id){
  const session=seatedClass;
  if(!session||session.lesson!==id||!residencePoseRig?.active||!arrivalDayClosed||!arrivalComplete(getDayState()))return false;
  const {site,sector,personId,approach}=session;
  if(activeRoom()!==site.sector||currentAreaLocation().id!==site.room||Math.hypot(player.position.x-approach.x,player.position.z-approach.z)>.05)return false;
  const permitted=site.sector==="garden"?canVisitGarden():canAccessAcademicRoom(site.sector,site.room,getAcademicState());
  return scheduledTeachingSite(sector.engageCitizen(personId,player.position),activeRoom(),schoolClock({actionDay,actionBlockIndex}),permitted)===site;
}
lessonUI=mountLessonUI({
  attending,onLeave:finishClass,
  routeForLesson:lesson=>{
    const site=YEAR1_TEACHING_SITES.find(s=>s.subject===lesson.discipline&&s.teacher===lesson.teacher);
    return site?{label:site.label+" · "+nextMeeting(site.subject,actionDay,actionBlockIndex,schoolClock),start:()=>startClassRoute(site)}:null;
  },
  getProgress:()=>lessonProgress,saveProgress:saveLessonProgress,
  available:()=>arrivalDayClosed&&arrivalComplete(getDayState()),
  canOpen:()=>!detentionSummary(detentionProgress).serving&&!pauseMovement&&!dialogOpen&&!restoring&&!transitionBusy&&!document.querySelector("dialog[open]"),
  clearInput:()=>clearDirectionalInput()
});
narrativeUI=mountNarrativeUI({
  getView:getNarrativeView,
  campaignSession,
  onFocus:()=>{guidedClass=null;guidedSector=null;guideCache=null;campaignGuideCache=null;updateStoryUI();renderMiniMap();},
  canOpen:()=>!pauseMovement&&!dialogOpen&&!restoring&&!transitionBusy&&!document.querySelector("dialog[open]"),
  clearInput:()=>clearDirectionalInput()
});
updateStoryUI();
saveStory();
if (questStep === 6 && selectedHouse) {
  if(postCeremonyArrivalPending)pauseMovement=true; // wait for authoritative spawn and sector assets
  else startAfterCourtyardCutscene();
}
document.getElementById("resetProgress")?.addEventListener("click", () => {
  if (!window.confirm("Reiniciar a jornada da Academia Aurora? O progresso salvo será apagado.")) return;
  localStorage.removeItem("aurora-pilot-v1"); localStorage.removeItem("aurora-rpg-save-v1"); localStorage.removeItem("aurora-rpg-economy-v1"); window.location.reload();
});

const keys = new Set();
const movementKeys = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
const codeMap = Object.freeze({KeyW:"w",KeyA:"a",KeyS:"s",KeyD:"d",ArrowUp:"arrowup",ArrowDown:"arrowdown",ArrowLeft:"arrowleft",ArrowRight:"arrowright"});
const normalizeMovementKey = event => codeMap[event.code] || event.key.toLowerCase();
let lastKeyEvent = null, lastPointerEvent = null;
const joystickElement = document.getElementById("touch"), joystickKnob = document.getElementById("joystickKnob");
const joystickVector = {x:0,y:0}, JOYSTICK_DEAD_ZONE = 0.18;
let joystickPointerId = null, joystickCenter = {x:0,y:0}, joystickOrigin = {x:0,y:0}, joystickRadius = 1;
function updateJoystick(clientX,clientY) {
 // Floating origin: wherever the thumb lands is neutral, so a tablet corner
 // touch never starts at high magnitude. Origin follows beyond the radius.
 let dx=clientX-joystickOrigin.x, dy=clientY-joystickOrigin.y, distance=Math.hypot(dx,dy);
 if(distance>joystickRadius){const excess=distance-joystickRadius;joystickOrigin.x+=dx/distance*excess;joystickOrigin.y+=dy/distance*excess;dx=clientX-joystickOrigin.x;dy=clientY-joystickOrigin.y;distance=joystickRadius;}
 const clamped=Math.min(1,distance/joystickRadius);
 const dead=clamped<=JOYSTICK_DEAD_ZONE?0:Math.pow((clamped-JOYSTICK_DEAD_ZONE)/(1-JOYSTICK_DEAD_ZONE),1.3);
 const scale=distance>0?dead/distance:0;
 joystickVector.x=dx*scale; joystickVector.y=dy*scale;
 if(joystickKnob){const vx=clientX-joystickCenter.x,vy=clientY-joystickCenter.y,vd=Math.hypot(vx,vy),limit=joystickRadius*.68,k=vd>limit?limit/vd:1;joystickKnob.style.transform="translate("+vx*k+"px,"+vy*k+"px)";}
}
let canvasTouchId=null,canvasTouchStart=null;
function resetJoystick(){
 canvasTouchId=null;canvasTouchStart=null;
 const pointerId=joystickPointerId;
 joystickPointerId=null;
 joystickVector.x=0;
 joystickVector.y=0;
 if(pointerId!==null&&joystickElement?.hasPointerCapture(pointerId)){
  try{joystickElement.releasePointerCapture(pointerId);}catch{}
 }
 if(joystickKnob)joystickKnob.style.transform="translate(0,0)";
 joystickElement?.classList.remove("is-active");
}
let lastMovementDebug = {dt:0,paused:pauseMovement,keys:[],input:{right:0,down:0},forward:{x:-Math.SQRT1_2,z:Math.SQRT1_2},right:{x:Math.SQRT1_2,z:Math.SQRT1_2},desired:null,blocked:null,position:{x:player.position.x,z:player.position.z}};
let lastFrameDebug = {frameCount:0,dt:0,rawDt:0,paused:pauseMovement,dialogOpen:false,visibilityState:document.visibilityState,focused:document.hasFocus(),input:{right:0,down:0},position:{x:player.position.x,z:player.position.z}};
window.addEventListener("keydown",event=>{const target=event.target;const editing=target instanceof HTMLElement&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));if(editing)return;const key=normalizeMovementKey(event);if(key===" "&&target instanceof HTMLElement&&target.closest("button,summary,a[href],[role=button]"))return;lastKeyEvent={type:"keydown",code:event.code,key:event.key,normalized:key,repeat:event.repeat,at:performance.now()};if(movementKeys.includes(key)||key===" ")event.preventDefault();if(movementKeys.includes(key)&&movementBlockedByUI())return;keys.add(key);},{capture:true});
window.addEventListener("keyup",event=>{const key=normalizeMovementKey(event);lastKeyEvent={type:"keyup",code:event.code,key:event.key,normalized:key,repeat:event.repeat,at:performance.now()};keys.delete(key);},{capture:true});
const clearDirectionalInput=()=>{keys.clear();resetJoystick();};
window.addEventListener("blur",clearDirectionalInput);
document.addEventListener("visibilitychange",()=>{if(document.hidden){arrivalLumenLessonUI.cancel();magicReviewRuntime?.skip();clearDirectionalInput();}});
window.addEventListener("pagehide",()=>{arrivalLumenLessonUI.cancel();magicReviewRuntime?.skip();clearDirectionalInput();});
window.addEventListener("resize",()=>{if(joystickPointerId!==null)resetJoystick();});
joystickElement?.addEventListener("pointerdown",event=>{if(event.pointerType==="mouse"&&event.button!==0)return;event.preventDefault();if(joystickPointerId!==null||movementBlockedByUI())return;const rect=joystickElement.getBoundingClientRect();joystickCenter={x:rect.left+rect.width/2,y:rect.top+rect.height/2};joystickRadius=Math.max(1,Math.min(rect.width,rect.height)*.38);joystickOrigin={x:event.clientX,y:event.clientY};joystickPointerId=event.pointerId;joystickElement.classList.add("is-active");try{joystickElement.setPointerCapture(event.pointerId);}catch{}updateJoystick(event.clientX,event.clientY);lastPointerEvent={type:"pointerdown",pointerId:event.pointerId,pointerType:event.pointerType,at:performance.now()};},{passive:false});
joystickElement?.addEventListener("pointermove",event=>{if(event.pointerId!==joystickPointerId)return;event.preventDefault();updateJoystick(event.clientX,event.clientY);},{passive:false});
function releaseJoystickPointer(event){if(event.pointerId!==joystickPointerId)return;lastPointerEvent={type:event.type,pointerId:event.pointerId,pointerType:event.pointerType,at:performance.now()};resetJoystick();}
joystickElement?.addEventListener("pointerup",releaseJoystickPointer);
joystickElement?.addEventListener("pointercancel",releaseJoystickPointer);
joystickElement?.addEventListener("lostpointercapture",releaseJoystickPointer);
joystickElement?.addEventListener("contextmenu",event=>event.preventDefault());
// Whole-screen touch movement: drag anywhere on the scene (not only the
// left analog) drives the same floating-origin vector. Short taps stay taps
// for interaction; a second finger cancels movement for pinch zoom.

canvas.addEventListener("pointerdown",event=>{
 if(event.pointerType!=="touch"||movementBlockedByUI())return;
 if(canvasTouchId!==null){canvasTouchId=null;canvasTouchStart=null;resetJoystick();return;}
 if(joystickPointerId!==null)return;
 canvasTouchId=event.pointerId;canvasTouchStart={x:event.clientX,y:event.clientY};
 joystickCenter={x:event.clientX,y:event.clientY};joystickOrigin={x:event.clientX,y:event.clientY};
 joystickRadius=64;joystickPointerId=event.pointerId;
},{passive:true});
canvas.addEventListener("pointermove",event=>{
 if(event.pointerId!==canvasTouchId||!canvasTouchStart)return;
 if(movementBlockedByUI()){resetJoystick();return;}
 if(Math.hypot(event.clientX-canvasTouchStart.x,event.clientY-canvasTouchStart.y)<10){
   joystickOrigin={...canvasTouchStart};updateJoystick(canvasTouchStart.x,canvasTouchStart.y);return;
 }
 event.preventDefault();updateJoystick(event.clientX,event.clientY);
},{passive:false});
const releaseCanvasTouch=event=>{if(event.pointerId!==canvasTouchId)return;canvasTouchId=null;canvasTouchStart=null;resetJoystick();};
for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,releaseCanvasTouch);
let saved = null;
try { saved = JSON.parse(localStorage.getItem("aurora-pilot-v1") || "null"); } catch {}
if (saved && saved.version === 1 && Number.isFinite(saved.x) && Number.isFinite(saved.z)) {
  const oldPosition={x:saved.x,z:saved.z};
  const place=position=>player.position.set(position.x,0,position.z);
  // A denied or unknown saved sector recovers at the original safe courtyard
  // anchor, never the fresh-game arrival-only spawn near the portal.
  place({x:0,z:10});
  if(saved.room===CORUJAL_ID){
    if(canVisitCorujal()){corujalActive=true;place(canRestoreCorujalPosition(getAcademicState(),saved.x,saved.z)?oldPosition:corujalPlan.entry);}
    else if(canVisitAcademic(CORUJAL_PARENT)){academicId=CORUJAL_PARENT;place(CORUJAL_LINK);}
  } else if(saved.room===CEREMONY_ID){
    if(canVisitCeremony()){ceremonyActive=true;place(canRestoreCeremonyPosition(ceremonyState(),saved.x,saved.z)?oldPosition:ceremonyPlan.entry);}
    else place(ceremonyPlan.courtReturn);
  } else if(academicById(saved.room)&&canVisitAcademic(saved.room)){
    academicId=saved.room;
    const academicState=getAcademicState();
    atriumReturn=['atriumReturn','atriumReturnLevel','atriumReturnHighLevel'].some(k=>saved[k]!==undefined)&&isAtriumReturnValid(saved,academicState);
    place(canRestoreAcademicPosition(saved.room,saved.x,saved.z,academicState)?oldPosition:academicPlan(saved.room,academicState).entry);
  } else if(typeof saved.room==="string"&&saved.room.startsWith("residence-")&&canVisitResidence(saved.room)){
    residenceHouse=residenceById(saved.room).id;
    residencePortalReturn=housePortalById(saved.residencePortalReturn)?.house===residenceHouse?saved.residencePortalReturn:null;
    const wing=privateWingFor(saved.room);
    place(residenceBlocked(saved.room,saved.x,saved.z,wing)?residencePlan(saved.room,wing).anchors.entrance:oldPosition);
  } else if(districtById(saved.room)&&canVisitDistrict(saved.room)){
    districtId=saved.room;const def=districtById(districtId);place(districtBlocked(districtId,saved.x,saved.z)?def.spawn:oldPosition);
  } else if(saved.room===CLOISTER_ID&&canVisitCloister()){
    cloisterActive=true;place(cloisterBlocked(saved.x,saved.z)?cloisterSpawn:oldPosition);
  } else if(saved.room==="garden"&&canVisitGarden()){
    gardenActive=true;
    place(gardenBlocked(saved.x,saved.z)?gardenSpawn:oldPosition);
  } else if (saved.room === "hall" && canEnter()) {
    inside = true;
    if(['atrium','atriumUpper','atriumHigh'].some(k=>saved[k]!==undefined)){
      const state=getAcademicState(),v=recoverAtriumRuntimeSave(atriumRuntimeRecord(saved),state);
      if(v.ok&&isAtriumPortableRecordValid(saved,state)){atriumSurfaceId=v.surfaceId;place(v);}
      else place(ATRIUM_BACKUP_FALLBACK);
    }else place(blocked(saved.x,saved.z,narrativeProgress.portraitPassage?.open===true)?{x:0,z:-12.1}:oldPosition);
  } else if (!saved.room || saved.room === "court") {
    player.position.set(Math.max(-19.2, Math.min(19.2, saved.x)), 0, Math.max(-15.2, Math.min(ARRIVAL_EXTENSION_BOUNDS.maxZ, saved.z)));
  }
  player.position.y=academicId===FORBIDDEN_SECTOR?forbiddenHeight(academic?.plan,player.position.x,player.position.z):academicId==="academic-floor-4"?galleryHeight(academic?.plan.fundamental,player.position.x,player.position.z):corujalActive?corujalHeight(player.position.x,player.position.z):inside?(atriumSurfaceId?atriumFirstHeight(atriumSurfaceId,player.position.x,player.position.z)??0:grandStairHeight(player.position.x,player.position.z)):0;
  collider.position.set(player.position.x,player.position.y+.86,player.position.z);
}
// Start centered on the authoritative spawn/restored position; subsequent
// movement is followed smoothly by the render-loop camera controller.
camera.target.set(player.position.x, 1.05+player.position.y, player.position.z);
// The restored position (or a fresh-game spawn) is now authoritative.
progressRestoreComplete = true;
const cameraModeAllowed=()=>!panoramaMode&&!pauseMovement&&!dialogOpen&&!restoring&&!transitionBusy&&!document.querySelector("dialog[open],#aurora-after-courtyard");
hybridCamera=makeLote8Camera({
 camera,getPlayer:()=>({x:player.position.x,y:player.position.y,z:player.position.z,yaw:player.rotation.y}),getRoom:activeRoom,
 getZone:(room,p)=>nearCameraZone(room,p,localPlan()??courtyardMeta),getNearProfile:(room,p)=>room==="hall"&&atriumGroundNearZone(p,localPlan(),hall?.atrium?.nearReady()===true)?ATRIUM_NEAR_PROFILE:null,
 isBlocked:(x,z,y)=>isMovementBlocked(x,z)||!!(academicId&&y>3.56&&localPlan()?.doors?.some(d=>
   Math.abs(x-d.x)<(d.axis==="x"?.38:d.width/2+.16)&&Math.abs(z-d.z)<(d.axis==="z"?.38:d.width/2+.16))),
 storage:localStorage,onClassicProjection:setOrtho,clearInput:clearDirectionalInput,
 reducedMotion:()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true,
 allow:()=>cameraModeAllowed()&&!document.getElementById("technicalHud")?.open,recoverObstructed:true,
 onChange:s=>{cameraGestureControls.refresh({resetNear:s.mode==="near"&&s.reason==="manual"&&s.transition==="enter"});hybridCameraMenu?.refresh();}
});
hybridCameraMenu=mountLote8CameraMenu({controller:hybridCamera,canvas,allow:cameraModeAllowed,refreshZoom:opts=>cameraGestureControls.refresh(opts)});
mountJourney({flush:()=>{ clearDirectionalInput(); if (!saveStory()) throw Error("Sem espaço ou armazenamento indisponível."); },freeze:value=>{restoring=value;}});
document.getElementById("journey").addEventListener("close",clearDirectionalInput);
function saveProgress() {
  if (!progressRestoreComplete || restoring) return;
  try {
    if(postCeremonyArrivalPending&&ceremonyActive){
      localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",...ceremonyPlan.courtReturn,savedAt:Date.now()}));
      return true;
    }
    const room=activeRoom(),atr=inside&&atriumSurfaceId?makeAtriumRuntimeSave(atriumSurfaceId,player.position.x,player.position.z,getAcademicState()):null;
    if(inside&&atriumSurfaceId&&!atr)return false;
    localStorage.setItem("aurora-pilot-v1", JSON.stringify({
      version: 1, room, x: atr?ATRIUM_BACKUP_FALLBACK.x:player.position.x, z: atr?ATRIUM_BACKUP_FALLBACK.z:player.position.z, savedAt: Date.now(),
      ...(atr?atriumRuntimeSaveFields(atr):{}),...(atriumReturn?atriumReturnSaveFields(room,getAcademicState()):{}),
      ...(residenceHouse&&housePortalById(residencePortalReturn)?.house===residenceHouse?{residencePortalReturn}:{})
    }));
    return true;
  } catch { return false; }
}
window.__auroraDeviceProfile = { isTouchDevice, isMobile, userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints || 0 };
window.__auroraDetectTouchDevice = detectTouchDevice;
// Ambient context follows the same actual area/sector/clock as the HUD.
const gardenWater= gardenExpansion.fixtures.filter(f=>f.kind==="fountain");
const cloisterFountain=cloisterPlan.obstacles.find(o=>o.id==="cloister-fountain");
const ambient=mountAmbientSettings({getState:()=>{
  const sector=activeRoom(),area=currentAreaLocation()?.id??"",population=(academic?.lifeStatus?.()??residence?.lifeStatus?.()??district?.lifeStatus?.()??cloister?.lifeStatus?.()??hall?.lifeStatus?.())?.active??[];
  const occupancy=population.filter(a=>Math.hypot(a.x-player.position.x,a.z-player.position.z)<12).length;
  const hour=Number(formatGameTime(actionBlockIndex,actionMinute).split(":")[0]);
  const sources=sector==="garden"?gardenWater:sector===CLOISTER_ID&&cloisterFountain?[{x:(cloisterFountain.minX+cloisterFountain.maxX)/2,z:(cloisterFountain.minZ+cloisterFountain.maxZ)/2}]:
    sector===CEREMONY_ID?[ceremonyPlan.basin]:sector==="court"&&fountainBase.isEnabled()?[fountainBase.position]:[];
  const distanceToRect=r=>Math.hypot(Math.max(r.minX-player.position.x,0,player.position.x-r.maxX),Math.max(r.minZ-player.position.z,0,player.position.z-r.maxZ));
  // Rectangles come from both real water surfaces in the loaded garden
  // chunk. Distance is to the shoreline, not an invented map point.
  const lakeAreas=sector==="garden"&&garden?.reserveStatus?.().chunks.some(c=>c.id==="lake")?(gardenPlan.waterAreas??[]):[];
  const waterDistance=lakeAreas.reduce((min,r)=>Math.min(min,distanceToRect(r)),sources.reduce((min,p)=>Math.min(min,Math.hypot(p.x-player.position.x,p.z-player.position.z)),Infinity));
  const activeOwls=sector===CORUJAL_ID&&area==="corujal-perches"?(corujal?.stats?.().activeOwls??0):0;
  const owlDistance=activeOwls?corujalPlan.obstacles.filter(o=>o.id.startsWith("perch-")).reduce((min,r)=>Math.min(min,distanceToRect(r)),Infinity):Infinity;
  return {sector,area,hour,occupancy,waterDistance,activeOwls,owlDistance};
},clearInput:()=>clearDirectionalInput()});
window.__auroraDebug = {
  getAmbientStatus(){return ambient?.status()??null;}, getDetentionStatus(){return {...detentionView(detentionProgress),visual:academic?.detentionWorld?.status()??null};}, player, collider, camera, keys, scene, saveProgress, saveStory, cornerHud,
  get schoolEvents() { return schoolEventEngine; },
  setStoryStateForTest(state = {}) {
    questStep = Math.max(0, Math.min(6, Number.isInteger(state.questStep) ? state.questStep : questStep));
    spellUnlocked = state.spellUnlocked ?? spellUnlocked;
    litLanterns = Array.isArray(state.litLanterns) ? [...state.litLanterns] : litLanterns;
    if (questStep === 0) { actionDay = 1; actionBlockIndex = 2; actionMinute=0;actionMinuteCarry=0; arrivalDayClosed=false; calendarProgress=undefined; housingWing=null; temporusBonded=false; registration = 0; lessonProgress=emptyLessonProgress(); narrativeProgress=emptyNarrativeProgress(); campaignProgress=emptyCampaignProgress(); academicAccess=emptyAcademicAccess();ceremonyProgress=emptyCeremonyProgress(); }
    selectedHouse = state.selectedHouse ?? null;
    if(questStep===5&&!selectedHouse)ceremonyProgress=emptyCeremonyProgress();
    if(questStep!==6||!selectedHouse)postCeremonyArrivalPending=false;
    updateStoryUI();
    saveStory();
    return { questStep, spellUnlocked, litLanterns: [...litLanterns], selectedHouse };
  },
  getCameraModeStatus(){return hybridCamera?.snapshot()??null;},
  cameraFollowStatus() {
    return {
      zoom:cameraZoomScale,
      target: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      player: { x: player.position.x, z: player.position.z },
      lag: Math.hypot(camera.target.x - player.position.x, camera.target.z - player.position.z),
      bounds: localPlan()?{...localPlan().bounds}:{ minX: CAMERA_FOLLOW.minX, maxX: CAMERA_FOLLOW.maxX, minZ: CAMERA_FOLLOW.minZ, maxZ: CAMERA_FOLLOW.maxZ }
    };
  },
  telemetry() {
    const samples=frameTimeSamples.snapshot().sort((a,b)=>a-b);
    const percentile=p=>samples.length?samples[Math.min(samples.length-1,Math.floor((samples.length-1)*p))]:null;
    let estimatedGeometryBytes=0, estimatedTextureBytes=0;
    for(const mesh of scene.meshes){
      if(!mesh.isEnabled())continue;
      estimatedGeometryBytes+=estimateMeshGeometryBytes(mesh);
    }
    for(const texture of scene.textures){
      const size=texture.getSize?.();
      if(size?.width&&size?.height)estimatedTextureBytes+=size.width*size.height*4*1.34;
    }
    return {
      fps:engine.getFps(),frameTimeMedianMs:percentile(.5),frameTimeP95Ms:percentile(.95),frameTimeP99Ms:percentile(.99),frameTimePeakMs:samples.length?samples[samples.length-1]:null,frameSamples:samples.length,
      drawCalls:engine._drawCalls?.current==null?null:Math.round(engine._drawCalls.current/Math.max(1,frameCount)),drawCallsMeasurement:"average_per_rendered_frame_since_startup",activeTriangles:Math.round(scene.getActiveIndices()/3),activeMeshes:scene.getActiveMeshes().length,activeLights:scene.lights.filter(light=>light.isEnabled()).length,
      estimatedGeometryMiB:+(estimatedGeometryBytes/1048576).toFixed(2),estimatedTextureMiB:+(estimatedTextureBytes/1048576).toFixed(2),
      estimatedSceneResourceMiB:+((estimatedGeometryBytes+estimatedTextureBytes)/1048576).toFixed(2),
      vramMeasurement:"estimate only; browser does not expose physical GPU VRAM",
      effectiveDpr:1/engine.getHardwareScalingLevel(),softwareRendererDetected,integratedGpuDetected,rendererInfoUnavailable,
      rendererName:detectedRendererName,qualityPreset:activeQualityPreset,renderPolicy:renderPolicy(pendingQuality),shadowsEnabled:scene.shadowsEnabled,
      renderWidth:engine.getRenderWidth(),renderHeight:engine.getRenderHeight()
    };
  },
  getVisualRhythmStatus(){return academic?.visualRhythm?.status()??null;},
  getRuneCorrectionStatus(){return academic?.runeCorrection?.status()??null;},
  getHistoryReviewStatus(){return academic?.historyReview?.status()??null;},
  getCreatureStudyStatus(){return academic?.creatureStudy?.status()??null;},
  getRaposaStatus(){return gardenActive?garden?.raposa?.status()??null:null;},
  getPirilampoStatus(){return gardenActive?garden?.pirilampo?.status()??null:null;},
  getLumifelisStatus(){return gardenActive?garden?.lumifelis?.status()??null:null;},
  getCorujalumeStatus(){return corujalActive?corujal?.encounterStatus()??null:null;},
  getHistoryStudyStatus(){return academic?.historyStudy?.status()??null;},
  getAstronomyPracticeStatus(){return academic?.astronomyPractice?.status()??null;},
  getTransfigurationLabStatus(){const lab=academic?.transfigurationLab;return lab?{...lab.status(),actors:lab.actors}:null;},
  get frameCount() { return frameCount; }, get lastFrameAt() { return lastFrameAt; },
  get frameTimeSamples() { return frameTimeSamples.snapshot(); },
  get frameTimeSampleTotal() { return frameTimeSamples.total; },
  get paused() { return pauseMovement; },
  get input() { const x=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"))+joystickVector.x; const y=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"))+joystickVector.y; const n=Math.hypot(x,y); return {right:n>1?x/n:x,down:n>1?y/n:y}; },
  get lastKeyEvent() { return lastKeyEvent; }, get lastPointerEvent() { return lastPointerEvent; }, get activePointers() { return joystickPointerId===null?[]:[[joystickPointerId,{...joystickVector}]]; },
  get room() { return activeRoom(); },
  get registration() { return registration; },
  getLumenVisual(){return {plays:lumenPlayCount,learning:lumenLearning,visible:!!lumenFx?.root.isEnabled(),orb:sustainedLumen.status()};},
  getArrivalLumenTeaching(){return arrivalLumenDemo?.status()??{active:false};},
  getClarusVisual(){return {plays:clarusPlayCount,mastered:clarusMastered()};},
  getCastPresentation(){return lumenFx?.status()??null;},
  getMagicLightExperiment(){return {...currentMagicLightPolicy(),ambient:scene.lights.filter(l=>!experimentalMagicPool.includes(l)&&l.isEnabled()).length,
    pool:experimentalMagicPool.map(l=>({enabled:l.isEnabled(),intensity:l.intensity,shadowEnabled:l.shadowEnabled,present:scene.lights.includes(l)}))};},
  getMagicReviewStatus(){return magicReviewRuntime?.status()??{active:false};},
  getHerbologyPracticeStatus(){return gardenActive?{practice:herbologyPracticeView(lessonProgress),actors:herbologyActors(HERBOLOGY_LAYOUT,lessonProgress)}:null;},
  getHerbariumStatus(){return {record:narrativeProgress.herbarium??null,actors:gardenActive?HERBARIUM_ACTORS:[]};},
  getCastleMagicStatus(){return {record:narrativeProgress.castleMagic??null,geometry:(inside?hall?.castleMagic:gardenActive?garden?.castleMagic:null)?.snapshot()??null};},
  getQuickSpells(){return quickSpellUI?.status()??{active:null,learned:[],open:false};},
  get lastMovement() { return lastMovementDebug; },
  get lastFrame() { return lastFrameDebug; },
  get dialogOpen() { return dialogOpen; },
  get residencePose(){return residencePoseRig?.status()??null;},
  get facing() { return protagonistRoot ? { rootYaw: player.rotation.y, modelYaw: protagonistRoot.rotation.y, worldYaw: player.rotation.y + protagonistRoot.rotation.y } : null; },
  get visualFaceDirection() {
    if (!protagonistRoot) return null;
    const face = visualFront();
    return { x: face.x, z: face.z };
  },
  get facingDot() {
    const delta = lastMovementDebug?.displacement;
    if (!protagonistRoot || !delta) return null;
    const forward = visualFront();
    return forward.x * delta.x + forward.z * delta.z;
  },
  get facingAlignment() {
    const delta = lastMovementDebug?.displacement;
    if (!protagonistRoot || !delta) return null;
    const distance = Math.hypot(delta.x, delta.z);
    if (distance <= 1e-6) return null;
    const front = visualFront();
    return front.x * (delta.x / distance) + front.z * (delta.z / distance);
  },
  get spawnCollision() { const {x,z}=NEW_ARRIVAL_SPAWN;return { blocked: isMovementBlocked(x,z), xProbe: isMovementBlocked(x+.1,z), zProbe: isMovementBlocked(x,z+.1), clear: courtyardMeta !== null && !isMovementBlocked(x,z) }; },
  getHallProbe(x,z) { return { blocked: inside ? (blocked(x,z,hall?.portraitPassage?.passable===true)||hall?.portraitPassage?.blocksSwing(x,z)===true) : true, bounds: plan.bounds }; },
  getHousePortalStatus(){return {returnAnchor:residencePortalReturn,geometry:hall?.housePortals?.snapshot()??null};},
  getVerticalGuideStatus(){return lastGuidePresentation?{...lastGuidePresentation,path:lastGuidePresentation.path.map(p=>({...p}))}:null;},
  getAtriumRuntimeStatus(){return {surfaceId:atriumSurfaceId,firstRouteOpen:canUseAtriumFirstRoute(getAcademicState()),height:player.position.y,returnFromPhysical:atriumReturn,geometry:hall?.atrium?.snapshot()??null};},
  getPortraitPassageStatus(){return {record:narrativeProgress.portraitPassage??null,geometry:hall?.portraitPassage?.snapshot()??null,atlasVisible:!!currentHallPlan().anchors[PORTRAIT_PASSAGE.id]};},
  getWingDoorStatus(){return hall?.doors?.snapshot()??[];},
  getGardenProbe(x,z){return {blocked:!gardenActive||gardenBlocked(x,z),bounds:gardenPlan.bounds};},
  getBotanicalReserveStatus(){return garden?.reserveStatus?.()??null;},
  getOutdoorDetailStatus(){return garden?.detailStatus?.()??null;},
  getResidenceProbe(x,z){const wing=privateWingFor(residenceHouse);return {blocked:!residenceHouse||residenceBlocked(residenceHouse,x,z,wing),bounds:residencePlan(residenceHouse,wing)?.bounds??null,housingWing:wing};},
  getTemporusStatus(){return {bonded:temporusBonded,mode:temporusMode,room:temporusRoom,follower:temporusFollower?.getStatus()??null,sniff:temporusSniffHint?.getStatus()??null,trail:temporusTrailHint?.getStatus()??null};},
  getEnchantedAmbientStatus(){return academic?.ambientStatus?.()??(inside?hall?.ambientStatus?.():null)??null;},
  getGhostManifestations(){return currentGhostController()?.snapshot()??null;},
  getClubCoopStatus(){return {world:hall?.clubCoop?.snapshot()??null,peers:hall?.socialActors?.().filter(coopPeerAtStation)??[]};},
  getPopulationStatus(){return academic?.lifeStatus?.()??residence?.lifeStatus?.()??district?.lifeStatus?.()??cloister?.lifeStatus?.()??garden?.lifeStatus?.()??hall?.lifeStatus?.()??null;},
  getInfirmaryCareStatus(){return {record:narrativeProgress.infirmaryCare?structuredClone(narrativeProgress.infirmaryCare):null,world:academic?.infirmaryCare?.snapshot()??null};},
  getCloisterStatus(){return {active:cloisterActive,authorized:canVisitCloister(),stats:cloister?.stats??null,lastDisposal:lastCloisterDisposal,roofs:cloister?.roofs.map(r=>({id:r.id,visible:r.m.isVisible}))??[]};},
  getDistrictStatus(){return {active:districtId,authorizations:Object.fromEntries(outdoorDistricts.map(d=>[d.id,canVisitDistrict(d.id)])),stats:district?.stats??null,lastDisposal:lastDistrictDisposal,occluders:district?.occluders.map(o=>({id:o.id,visible:o.m.isVisible}))??[]};},
  getDistrictProbe(id,x,z){return {blocked:districtBlocked(id,x,z),bounds:districtById(id)?.plan.bounds??null};},
  getCloisterProbe(x,z){return {blocked:cloisterBlocked(x,z),bounds:cloisterPlan.bounds};},
  getArrivalExtensionStatus(){return arrivalExtension?.snapshot()??null;},
  getForbiddenLibrary(){const w=academic?.forbiddenLibrary;return {record:narrativeProgress.forbiddenLibrary??null,layout:w?.layout??null,guards:w?.guards.map(g=>({name:g.name,x:g.x,z:g.z,fx:g.fx,fz:g.fz}))??[],flying:w?.flyingStatus?.()??null,relics:w?.relicStatus?.()??[],height:player.position.y};},
  getAcademicProbe(x,z){return {blocked:!academicId||academicBlocked(academicId,x,z,localPlan()),bounds:academicId?localPlan().bounds:null};},
  getAcademicAccess(){return normalizeAcademicAccess(academicAccess,academicBaseState());},
  getCorujalStatus(){return {active:corujalActive,allowed:canVisitCorujal(),visual:corujal?.stats()??null,height:corujalActive?corujalHeight(player.position.x,player.position.z):null};},
  getCorujalProbe(x,z){return {blocked:!corujalActive||corujalBlocked(x,z),height:corujalHeight(x,z),bounds:corujalActive?corujalPlan.bounds:null};},
  getCeremonyStatus(){return {active:ceremonyActive,allowed:canVisitCeremony(),progress:normalizeCeremonyProgress(ceremonyProgress,ceremonyState()),visual:ceremony?.stats()??null};},
  getCeremonyProbe(x,z){return {blocked:!ceremonyActive||ceremonyBlocked(x,z),bounds:ceremonyActive?ceremonyPlan.bounds:null};},
  getPracticeStatus(){return academic?.practice?.snapshot()??[];},
  getPotionLabStatus(){return academic?.potionLab?.snapshot()??null;},
  getDefensePracticeStatus(){return academic?.defensePractice?.snapshot()??null;},
  getTrainingPulseStatus(){return academic?.trainingPulse?.snapshot()??null;},
  getBookTrialStatus(){return academic?.bookTrial?.snapshot()??null;},
  getWingTrialStatus(){return academic?.wingTrial?.snapshot()??null;},
  getSectorStatus() { return {...sectorManager.getStatus(),loaded:!!(hall||garden||residence||academic||cloister||ceremony||district||corujal),childMeshes:(hall||garden||residence||academic||cloister||ceremony||district||corujal)?.root.getChildMeshes(false).length??0,lastDisposal:corujalActive?lastCorujalDisposal:ceremonyActive?lastCeremonyDisposal:districtId?lastDistrictDisposal:cloisterActive?lastCloisterDisposal:academicId?lastAcademicDisposal:residenceHouse?lastResidenceDisposal:gardenActive?lastGardenDisposal:lastHallDisposal,lastGardenDisposal,lastResidenceDisposal,lastAcademicDisposal,lastCeremonyDisposal,lastCloisterDisposal,lastDistrictDisposal,lastCorujalDisposal}; },
  getGardenGatewayStatus(){return {...(gardenGateway?.status()??{state:"unloaded",progress:0,hinges:[]}),authorized:canVisitGarden(),visible:!!gardenGateway?.root.isEnabled()};},
 getCollisionProbe(x, z) {
    const obstacle = courtyardMeta?.obstacles?.find(r => x >= r.minX - 0.34 && x <= r.maxX + 0.34 && z >= r.minZ - 0.34 && z <= r.maxZ + 0.34);
    return { blocked: isMovementBlocked(x, z), obstacleId: obstacle?.id ?? null };
  },
  setPaused(value) { pauseMovement = Boolean(value); },
  getNearbyActor() { return nearbyActor?.id ?? null; }, getNearbyLantern() { return nearbyLantern?.id ?? null; }, getQuestStep() { return questStep; } };
fetch("/data/school-events-year1.json").then(response => {
  if (!response.ok) throw new Error("school-events-year1.json HTTP " + response.status);
  return response.json();
}).then(data => {
  schoolEventData = data;
  schoolEventEngine = createSchoolEventEngine({ events: data.events });
  window.__auroraSchoolEvents = schoolEventEngine;
  const savedState = schoolEventEngine.getState();
  if (!Object.keys(savedState.events).length) startSchoolEvent("year1_arrival_ceremony");
  if (questStep >= 3 && savedState.events.year1_first_light?.status !== "completed") startSchoolEvent("year1_first_light");
  if(spellUnlocked&&questStep>=4){completeSchoolEventObjective("year1_first_light","learn_lumen");for(const id of litLanterns)completeSchoolEventObjective("year1_first_light","light_"+id);}
  if(questStep===6&&selectedHouse&&ceremonyProgress.answers.length===3){
    const ev=schoolEventEngine.getState().events.year1_arrival_ceremony;
    if(ev?.status==="active")completeSchoolEventObjective("year1_arrival_ceremony","choose_house");
  }
  for (const action of pendingSchoolEventActions.splice(0)) {
    if (action.type === "start") startSchoolEvent(action.id);
    else completeSchoolEventObjective(action.eventId, action.objectiveId);
  }
  renderSchoolEventPanel();
}).catch(error => setFatalError(error, "Falha ao inicializar eventos escolares"));

window.addEventListener("pagehide", () => { saveProgress(); saveStory(); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { saveProgress(); saveStory(); }
  else { saveProgress(); saveStory(); }
});
window.addEventListener("beforeunload", () => { saveProgress(); saveStory(); });
// Babylon owns WebGL restoration; preserve the save and input state before
// recovery or a manual reload if the browser cannot restore the context.
engine.onContextLostObservable.add(()=>{
  clearDirectionalInput();const saved=saveStory();
  if(!hasFatalError){setStatus(saved?"Conexão gráfica interrompida. Sua jornada foi preservada neste navegador. Aguarde a recuperação ou recarregue a página.":"Conexão gráfica interrompida. Não foi possível confirmar o último salvamento; aguarde a recuperação.");
    statusElement?.classList.add("is-error");statusElement?.setAttribute("role","alert");}
});
engine.onContextRestoredObservable.add(()=>{
  clearDirectionalInput();
  if(!hasFatalError){statusElement?.classList.remove("is-error");statusElement?.setAttribute("role","status");setStatus("Contexto gráfico restaurado. Continue explorando.");}
});

// A wall-clock autosave remains reliable even when the render loop is throttled.
window.setInterval(() => { saveStory(); }, 1000);

// courtyard_meta.json is the sole source of collision geometry.
let courtyardMeta = null;
const miniMapCanvas = document.getElementById("miniMapCanvas");
const miniMapContext = miniMapCanvas?.getContext("2d") || null;
let miniMapRenderCount = 0;
const miniMapBase=document.createElement("canvas");
const miniMapBaseContext=miniMapBase.getContext("2d");
let miniMapBaseKey="",miniMapBaseBuilds=0;
const mapDialog=document.getElementById("castleMap"),atlasCanvas=document.getElementById("atlasCanvas");
let atlasSector="court",atlasZoom=1,atlasPan={x:0,y:0},atlasLogical={w:1,h:1},atlasDiscoveryRecords=[];
let guidedClass=null,guidedSector=null,guideMaster=null,guideMasterKey="",guideCache=null,verticalLegCache=null,lastGuidePresentation=null;
const guideIdentity=Matrix.Identity(),worldGuide=document.getElementById("worldGuide");
const guideButton=document.getElementById("atlasGuideSector"),clearGuideButton=document.getElementById("atlasClearGuide");
function liveGuideMaster(){
 const key=[Boolean(courtyardMeta),activeRoom(),atriumSurfaceId,atriumReturn,residencePortalReturn,questStep,registration,selectedHouse,actionDay,spellUnlocked,JSON.stringify(getAcademicState())].join("|");
 if(!guideMaster||key!==guideMasterKey){
  guideMaster=buildCastleMasterplan({courtyard:courtyardMeta,academicState:getAcademicState(),canEnterHall:canEnter(),canEnterCeremony:canVisitCeremony(),canEnterGarden:canVisitGarden(),canEnterCloister:canVisitCloister(),canEnterDistrict:canVisitDistrict,canEnterResidence:canVisitResidence,privateWingFor,currentSector:activeRoom(),atriumSurfaceId,atriumReturn,residencePortalReturn,currentPosition:player.position});guideMasterKey=key;
 }
 return guideMaster;
}
function currentVerticalGuide(level){
 const pos=player.position,state=getAcademicState(),key=JSON.stringify([level,atriumSurfaceId,state,pos.x,pos.y,pos.z]);
 if(verticalLegCache?.key===key)return verticalLegCache.leg;
 const leg=atriumGuideLeg({surfaceId:atriumSurfaceId,x:pos.x,y:pos.y,z:pos.z},level,state,isMovementBlocked);
 verticalLegCache={key,leg};return leg;
}
function activeGuideTarget(map){
 const step=objective(),destination=guidedSector??step.sector;
 if(destination&&destination!==activeRoom()){
  const master=liveGuideMaster(),edge=nextSectorEdge(master,activeRoom(),destination);
  if(edge){
    const level=edge.mode==="atrium-physical-route"?Number(edge.to.split("-").at(-1)):edge.mode==="physical-stair"?2:null;
    if(inside){
      const pos=player.position,leg=currentVerticalGuide(level);
      if(leg){const tip=leg.path.at(-1);return {...tip,id:edge.fromActor??edge.to,label:leg.label,manual:true,mode:edge.mode,verticalPath:leg.path,verticalInteraction:leg.interaction===true};}
      // Never display a ground-level pointer as though it were an upper
      // gallery door if a validated physical leg is temporarily unavailable.
      if(atriumSurfaceId||Math.abs(pos.y)>.4)return null;
    }
    const a=edge.mode==="atrium-physical-route"?{x:7.7,z:-48.4,radius:.55}:edge.mode==="physical-stair"?{x:player.position.x>0?7.7:-7.7,z:-48.4,radius:.55}:edge.fromAnchor;
    return {...a,id:edge.fromActor??edge.to,label:master.sectors.find(s=>s.id===edge.to)?.label??edge.to,manual:true,mode:edge.mode};
  }
  return null;
 }
 if(guidedClass&&guidedSector===activeRoom()){
   const {room,teacher,label}=guidedClass;
   const door=map.anchors?.["academic-door-"+room];
   const allowed=activeRoom()==="garden"?canVisitGarden():canAccessAcademicRoom(guidedSector,room,getAcademicState());
   const instructor=allowed&&populationSocialActors().find(a=>a.roomId===room&&a.label===teacher&&a.teaching);
   const goal=instructor||(allowed&&(map.anchors?.["academic-info-"+room]??map.anchors?.[room]))||door;
   if(goal)return {...goal,manual:true,label:instructor?teacher:label};
   return null;
 }
 if(guidedSector===activeRoom()){guidedClass=null;guidedSector=null;guideCache=null;}
 const id=step.target;
 if(activeRoom()===DETENTION_SECTOR&&currentDetention(detentionProgress)){
  const next=detentionTaskActor(detentionProgress);
  if(next&&id===next.id)return {...next};
  if(id==="school-citizen-"+DETENTION_SUPERVISOR){
   const visible=populationSocialActors().find(a=>a.personId===DETENTION_SUPERVISOR&&a.roomId===DETENTION_ROOM);
   return visible?{...visible,label:"Breno Fendral · supervisor"}:{id,x:DETENTION_SUPERVISOR_POINT.x-1.35,z:DETENTION_SUPERVISOR_POINT.z,radius:.55,label:"Breno Fendral · supervisor"};
  }
 }
 if(inside&&(atriumSurfaceId||Math.abs(player.position.y)>.4)&&id){
   const leg=currentVerticalGuide(null);
   if(leg){return {...leg.path.at(-1),id:"atrium-guide-descent",label:leg.label,verticalPath:leg.path,verticalInteraction:leg.interaction===true};}
   return null;
 }
 if(activeRoom()==="hall"&&id==="club-coop-invitation")return {...CLUB_REFERENCE_STATION,id,radius:1.6,label:"Bancada de clubes · colega em estudo"};
 if(activeRoom()==="hall"){const plate=CLUB_COOP_ACTORS.find(a=>a.id===id);if(plate)return plate;}
 if(activeRoom()==="hall"){const portrait=CONTRADICTION_ACTORS.find(a=>a.id===id);if(portrait)return portrait;if(id===PORTRAIT_SOURCE){const source=hall?.exploration?.actors.find(a=>a.id===id);if(source)return source;}}
 if(activeRoom()===PATROL_SECTOR&&id===PATROL_BOARD){const board=patrolBoardActor(academic?.plan,isMovementBlocked);if(board)return board;}
 if(activeRoom()==="hall"&&id===VOICE_GHOST){const g=GHOST_CATALOG.find(g=>g.id===VOICE_GHOST),pt=g?.waypoints?.[0];if(pt)return {id,x:pt[0],z:pt[1],radius:1.7,label:"Percurso do Guardião na Ala Oeste"};}
 if(activeRoom()==="hall"&&id===VOICE_SOURCE){const source=hall?.exploration?.actors.find(a=>a.id===id);if(source)return {...source};}
 const ids=hasLocalSector()?[id]:id==="portal"?["portal"]:id==="elowen"?["elowen"]:id==="mural"?["noticeboard"]:id==="lanterns"?lanternTargets.filter(l=>!l.lit).map(l=>l.id):[];
 // After leaving the hall mid-registration, direct the student to its real portal.
 const fallback=!hasLocalSector()&&id&&["veyr","register","director","seal"].includes(id)?["portal"]:[];
 const anchors=activeRoom()==="garden"&&id?.startsWith("herbarium-")?Object.fromEntries(HERBARIUM_ACTORS.map(a=>[a.id,a])):map.id==="academic-basement"&&academic?.trail?.visible&&id?.startsWith("trail-")?Object.fromEntries(trailActors(map,academicBlocked,academicLocation).map(a=>[a.id,a])):map.anchors??{};
 return [...ids,...fallback].map(k=>anchors[k]&&({...anchors[k],id:k})).filter(a=>Number.isFinite(a?.x)&&Number.isFinite(a?.z)).sort((a,b)=>Math.hypot(a.x-player.position.x,a.z-player.position.z)-Math.hypot(b.x-player.position.x,b.z-player.position.z))[0]??null;
}
function guidePath(map,target){
 if(target?.verticalPath){guideCache=null;return target.verticalPath;}
 if(!target||Math.abs(player.position.y)>.4){guideCache=null;return null;}
 const pos={x:player.position.x,z:player.position.z},now=performance.now(),key=[activeRoom(),target.id,target.x,target.z].join("|");
 if(!guideCache||guideCache.key!==key||now-guideCache.time>1800||Math.hypot(pos.x-guideCache.start.x,pos.z-guideCache.start.z)>1.5){
  const path=findGuidePath(pos,target,map.bounds,isMovementBlocked,{radius:Math.min(2.8,(target.radius??1.4)*.9)});
  guideCache={key,time:now,start:pos,path};
 }
 const path=guideCache.path;
 // Never show a stale first leg through a door that has changed.
 if(!path||path.length<2||!clearGuideSegment(pos,path[1],isMovementBlocked))return null;
 return [pos,...path.slice(1)];
}
function updateWorldGuide(path){
 // Cheap HTML marker for a validated nearby segment; no second camera, mesh or light.
 if(!guidedSector||!path||path.length<2||Math.hypot(path[1].x-player.position.x,path[1].z-player.position.z)<1.5||pauseMovement||panoramaMode||dialogOpen||restoring||transitionBusy||document.querySelector("dialog[open],#aurora-after-courtyard")||document.getElementById("technicalHud")?.open){
  setUiHidden(worldGuide,true);return;
 }
 const pos=path[1],w=engine.getRenderWidth(),h=engine.getRenderHeight();
 const projected=Vector3.Project(new Vector3(pos.x,Number.isFinite(pos.y)?pos.y+.2:.2,pos.z),guideIdentity,scene.getTransformMatrix(),camera.viewport.toGlobal(w,h));
 const x=projected.x/w*100,y=projected.y/h*100;
 if(!Number.isFinite(x)||!Number.isFinite(y)||projected.z<0||projected.z>1||x<5||x>95||y<8||y>92){setUiHidden(worldGuide,true);return;}
 worldGuide.style.left=x.toFixed(2)+"%";worldGuide.style.top=y.toFixed(2)+"%";setUiHidden(worldGuide,false);
}
function syncGuideButtons(){
 const master=guideMaster,s=master?.sectors.find(s=>s.id===atlasSector);
 guideButton.disabled=!s||s.status!=="accessible"||atlasSector===activeRoom()||!nextSectorEdge(master,activeRoom(),atlasSector);
 clearGuideButton.hidden=!guidedSector;
}
guideButton.addEventListener("click",()=>{
 const master=liveGuideMaster();if(!nextSectorEdge(master,activeRoom(),atlasSector))return;
 guidedClass=null;guidedSector=atlasSector;guideCache=null;syncGuideButtons();mapDialog.close();renderMiniMap();
});
clearGuideButton.addEventListener("click",()=>{guidedClass=null;guidedSector=null;guideCache=null;syncGuideButtons();updateWorldGuide(null);drawAtlas();});
const atlasCartography=mountAtlasCartography(mapDialog,{selectSector:selectAtlasSector,canvas:atlasCanvas});
const atlasLabels={
  [CORUJAL_ID]:corujalPlan.rooms.map(r=>[r.label,r.x,r.z,r.bounds.maxX-r.bounds.minX]),
  [CEREMONY_ID]:[[CEREMONY_LABEL,0,5.5],["Bacia da Primeira Luz",ceremonyPlan.basin.x,ceremonyPlan.basin.z],["Pátio",0,11.1]],
  court:[["Portal da Academia",0,-10.8],["Mestra Elowen",0,-1.5],["Mural",8.6,-.2],["Pátio central",0,9],[gardenGate.label,gardenGate.x,gardenGate.z],...ARRIVAL_EXTENSION_LABELS,[cloisterGate.label,cloisterGate.x,cloisterGate.z]],
  [CLOISTER_ID]:[...cloisterPlan.rooms.map(r=>[r.label,r.x,r.z]),...cloisterActors.map(a=>[a.label,a.x,a.z])],
  ...Object.fromEntries(outdoorDistricts.map(d=>[d.id,[...d.rooms.map(r=>[r.label,r.x,r.z]),...d.actors.map(a=>[a.label,a.x,a.z])]])),
  hall:[["Recepção",0,-12.3],["Secretaria",-7,-18],["Diretoria",7,-18],["Atendimento",-20,-17],["Gabinete",20,-17],["Salão de cerimônias",0,-25],
    ["Galeria central",0,-41],["Grande escadaria",0,-54],["Ala Oeste",-18.9,-45],["Ala Leste",18.9,-45],
    ...wingRooms.map(r=>[r.label,r.centerX,r.centerZ])],
  garden:[...greenhouses.map((r,i)=>[["Estufa 1\nBotânica","Estufa 2\nErvas","Estufa 3\nColeções"][i],r.x,-1]),...bridges.map(r=>["Ponte",r.x,r.z]),...gardenExpansionAtlas,...gardenRearBridges.map(r=>["Ponte",r.x,r.z]),...RESERVE_ATLAS,[gardenReturn.label,gardenReturn.x,gardenReturn.z]]
};
function drawAtlas(){
  if(!mapDialog.open)return;
  const map=atlasSector===CORUJAL_ID?corujalPlan:atlasSector===CEREMONY_ID?ceremonyPlan:academicById(atlasSector)?academicPlan(atlasSector,getAcademicState()):atlasSector==="court"?courtyardMeta:atlasSector==="hall"?currentHallPlan():atlasSector==="garden"?gardenPlan:atlasSector===CLOISTER_ID?cloisterPlan:districtById(atlasSector)?districtById(atlasSector).plan:residencePlan(atlasSector,privateWingFor(atlasSector));
  if(!map?.bounds)return;
  const ctx=atlasCanvas.getContext("2d"),rect=atlasCanvas.getBoundingClientRect();
  const ratio=Math.min(2,window.devicePixelRatio||1),w=Math.max(260,rect.width),h=Math.max(220,rect.height);
  atlasCanvas.width=Math.round(w*ratio);atlasCanvas.height=Math.round(h*ratio);ctx.scale(ratio,ratio);
  atlasLogical={w,h};paintAtlasPaper(ctx,w,h);
  if(atlasSector===CEREMONY_ID&&!canVisitCeremony()){
    ctx.fillStyle="#324954";ctx.textAlign="center";ctx.font="bold 15px Georgia";ctx.fillText(questStep===6?"Cerimônia já concluída":"Selado · acenda as três lanternas",w/2,h/2);atlasCartography.setPlaces([],w,h);paintAtlasCompass(ctx,w);return;
  }
  if(liveGuideMaster().sectors.find(s=>s.id===atlasSector)?.status!=="accessible"){ctx.fillStyle="#324954";ctx.textAlign="center";ctx.font="bold 15px Georgia";ctx.fillText("Setor selado · autorização necessária",w/2,h/2);atlasCartography.setPlaces([],w,h);paintAtlasCompass(ctx,w);return;}
  if(residenceById(atlasSector)&&!canVisitResidence(atlasSector)){
    ctx.fillStyle="#324954";ctx.textAlign="center";ctx.font="bold 15px Georgia";ctx.fillText("Residência bloqueada",w/2,h/2);atlasCartography.setPlaces([],w,h);paintAtlasCompass(ctx,w);return;
  }
  const b=map.bounds,pad=24,sc=Math.min((w-2*pad)/(b.maxX-b.minX),(h-2*pad)/(b.maxZ-b.minZ))*atlasZoom;
  const project=(x,z)=>({x:w/2+((b.minX+b.maxX)/2-x)*sc+atlasPan.x,y:h/2+(z-(b.minZ+b.maxZ)/2)*sc+atlasPan.y});
  const area=r=>{const p=project(r.maxX,r.minZ);return [p.x,p.y,(r.maxX-r.minX)*sc,(r.maxZ-r.minZ)*sc];};
  // Ink outlines and warm paper; all floor/collision rectangles remain
  // projected from their authoritative sector geometry.
  ctx.fillStyle=atlasSector==="garden"?"#a1b793":"#f4e8c9";ctx.strokeStyle="#68765b";ctx.lineWidth=1.1;
  for(const r of map.walkable??[]){ctx.fillRect(...area(r));ctx.strokeRect(...area(r));}
  ctx.fillStyle="#58635b";for(const r of map.obstacles??[])ctx.fillRect(...area(r));
  if(map.waterAreas){ctx.fillStyle="#709da9";for(const r of map.waterAreas)ctx.fillRect(...area(r));}
  if(atlasSector==="hall"){
    ctx.fillStyle="#a38d5277";for(const r of wingRooms)ctx.fillRect(...area(r));
  }
  if(academicById(atlasSector))paintLockedAtlasVeil(ctx,map.rooms,area);
  const labels=academicById(atlasSector)?map.rooms.flatMap(r=>{
    const door=r.locked?map.actors?.find(a=>a.id==="academic-door-"+r.id):null;
    const entries=r.locked?(door?[["Porta selada",door.x,door.z]]:[]):[[r.label,r.x,r.z,r.maxX-r.minX]];
    // A north-wing label is informational atlas artwork, not an actor
    // or a new destination. Preserve the original room/interaction label.
    if(r.monumental&&!r.locked){
      const wing=r.kind==="banquet"?"Mesas das casas":r.kind==="library"?"Acervo e leitura":"Galeria norte";
      entries.push([wing,r.x,(r.monumental.minZ+r.monumental.legacyMinZ)/2,r.maxX-r.minX]);
    }
    return entries;
  }):atlasLabels[atlasSector]??Object.values(map.anchors).filter(a=>a.label).map(a=>[a.label,a.x,a.z]);
  if(map.forbidden)labels.push(["Biblioteca Proibida · subnível",0,(map.forbidden.lower+map.forbidden.back)/2,18]);
  const corujalLabel=atlasSector===CORUJAL_PARENT?[["Corujal",CORUJAL_LINK.x,CORUJAL_LINK.z]]:[];
  const passageLabel=atlasSector==="hall"&&map.anchors?.[PORTRAIT_PASSAGE.id]?[ [PORTRAIT_PASSAGE.label,PORTRAIT_PASSAGE.x,(PORTRAIT_PASSAGE.portraitZ+PORTRAIT_PASSAGE.trophyZ)/2] ]:[];
  const playerPoint=activeRoom()===atlasSector?project(player.position.x,player.position.z):null;
  atlasCartography.setPlaces(paintAtlasLabels(ctx,[...labels,...passageLabel,...corujalLabel],project,w,h,sc,atlasZoom,playerPoint),w,h);
  paintAtlasDiscoveryPins(ctx,atlasDiscoveryRecords,atlasSector,project,w,h,playerPoint);
  if(atlasSector==="hall")paintHousePortalPins(ctx,housePortalAtlasEntries(canVisitResidence),project,w,h);
  if(atlasSector==="academic-basement")paintTrailAtlas(ctx,narrativeProgress.returnTrail,map,academicBlocked,academicLocation,project);
  if(activeRoom()===atlasSector){
    const p=playerPoint;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI+player.rotation.y);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,2);ctx.lineTo(-5,5);ctx.closePath();ctx.fillStyle="#167c7a";ctx.fill();ctx.strokeStyle="#fff5d6";ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
    const anchor=activeGuideTarget(map);paintGuidePath(ctx,guidePath(map,anchor),project);if(anchor){const a=project(anchor.x,anchor.z);ctx.beginPath();ctx.arc(a.x,a.y,5.5,0,Math.PI*2);ctx.strokeStyle="#b87525";ctx.lineWidth=2.5;ctx.stroke();}
  }
  paintAtlasCompass(ctx,w);
}
function selectAtlasSector(id){
  atlasSector=id;atlasZoom=1;atlasPan={x:0,y:0};atlasCartography.setActive(id);
  const current=currentAreaLocation().label,shown=liveGuideMaster().sectors.find(s=>s.id===id)?.label??id;document.getElementById("castleMapLocation").textContent="Você está em: "+current;document.getElementById("atlasSelectedSector").textContent=(id===activeRoom()?"Planta atual · ":"Consultando · ")+shown;syncLote8VerticalAtlas(mapDialog,id);
  for(const btn of mapDialog.querySelectorAll("[data-map-sector]"))btn.setAttribute("aria-pressed",String(btn.dataset.mapSector===id));
  for(const node of mapDialog.querySelectorAll("[data-academic-state]"))node.textContent=canVisitAcademic(node.dataset.academicState)?"Aberto":"Selado";
  document.getElementById("atlasLegend").textContent=id===CORUJAL_ID&&!canVisitCorujal()?"Torre dos Mensageiros selada: conclua a Orientação Acadêmica.":id===CEREMONY_ID&&!canVisitCeremony()?(questStep===6?"Cerimônia concluída: não precisa repetir.":"Câmara selada: domine Lumen e acenda as três lanternas."):academicById(id)&&!canVisitAcademic(id)?"Setor ainda selado: siga a orientação acadêmica e a narrativa.":residenceById(id)&&!canVisitResidence(id)?"Residência bloqueada: é necessário autorização da casa.":districtById(id)&&!canVisitDistrict(id)?"Pátio selado: "+districtLockReason(id):id===CLOISTER_ID&&!canVisitCloister()?"Claustro selado: conclua a matrícula, Lumen e a Orientação Acadêmica do segundo nível.":id==="garden"&&!canVisitGarden()?"Jardins fechados: conclua a matrícula e Lumen. Acesso ainda bloqueado pelo portão no pátio.":id==="hall"&&!canEnter()?"Térreo selado: conclua o prólogo e a cerimônia.":"Seta verde: você • círculo dourado: objetivo • traços escuros: paredes e obstáculos. Use a pinça para aproximar ou consulte Todos os locais.";
  syncHousePortalLegend(document,atlasCanvas,id==="hall"&&canEnter()?housePortalAtlasEntries(canVisitResidence):[]);
  syncGuideButtons();drawAtlas();
}
function getPanoramaProfile(){
  const room=activeRoom();return panoramaProfile(room,{exteriorReady:room==="court"?!!courtExterior:room==="garden"?!!garden?.exterior:false,atriumReady:room==="hall"&&!!hall?.atrium,position:player.position});
}
function panoramaAvailable(){return !!getPanoramaProfile();}
function openPanorama(){
  if(!panoramaAvailable()||panoramaMode||pauseMovement||dialogOpen||restoring||transitionBusy||
      !todayPanel.hidden||document.querySelector("dialog[open],#aurora-after-courtyard"))return false;
  hybridCamera?.relinquish("panorama");
  clearDirectionalInput();
  const profile=getPanoramaProfile();if(!profile)return false;
  panoramaMode={room:profile.room,profile,pose:capturePanoramaPose(camera)};
  pauseMovement=true;
  applyPanoramaPose(camera,profile);
  setOrtho();
  document.body.classList.add("castle-panorama");
  const caption=document.getElementById("castleVistaCaption");caption.textContent="✦ "+profile.title;caption.hidden=false;
  const exit=document.getElementById("castleVistaExit");exit.hidden=false;exit.focus({preventScroll:true});
  return true;
}
function closePanorama(){
  if(!panoramaMode)return;
  const previous=panoramaMode;panoramaMode=null;
  restorePanoramaPose(camera,previous.pose);
  setOrtho();pauseMovement=false;clearDirectionalInput();
  document.body.classList.remove("castle-panorama");
  document.getElementById("castleVistaCaption").hidden=true;
  document.getElementById("castleVistaExit").hidden=true;
  canvas.focus({preventScroll:true});
}
function openAtlas(){
  if(pauseMovement||dialogOpen||book.open||document.getElementById("journey").open||mapDialog.open||lessonUI?.dialog.open||narrativeUI?.dialog.open)return;
  clearDirectionalInput();
  document.getElementById("castleMapLocation").textContent="Você está em: "+currentAreaLocation().label;
  atlasDiscoveryRecords=recordedAtlasDiscoveries({items:readDiscoveryItems(localStorage),portraitPassage:narrativeProgress.portraitPassage,fieldNotes:narrativeProgress.fieldNotes,castleMagic:narrativeProgress.castleMagic,herbarium:narrativeProgress.herbarium,castleReview:narrativeProgress.castleReview,altarAnchor:narrativeProgress.research?.seal&&canVisitAcademic("academic-basement")?academicPlan("academic-basement",getAcademicState()).anchors["academic-info-altar_dos_oito_selos"]:null});
  const master=updateMasterAtlas(mapDialog,{ceremonyCompleted:questStep===6,atlasDiscoveryRecords,courtyard:courtyardMeta,academicState:getAcademicState(),canEnterHall:canEnter(),canEnterCeremony:canVisitCeremony(),canEnterGarden:canVisitGarden(),canEnterCloister:canVisitCloister(),canEnterDistrict:canVisitDistrict,canEnterResidence:canVisitResidence,privateWingFor,currentSector:activeRoom(),atriumSurfaceId,atriumReturn,residencePortalReturn,currentPosition:player.position});
  atlasCartography.setInventory(master);guideMaster=master;guideMasterKey="";
  const panoramaButton=document.getElementById("castleVistaButton"),profile=getPanoramaProfile();panoramaButton.hidden=!profile||!todayPanel.hidden;if(profile)panoramaButton.textContent=profile.button;
  mapDialog.showModal();selectAtlasSector(activeRoom());requestAnimationFrame(drawAtlas);
}
const miniMapTrigger=document.getElementById("miniMapPanel");
miniMapTrigger.addEventListener("click",openAtlas);
miniMapTrigger.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openAtlas();}});
document.getElementById("closeCastleMap").addEventListener("click",()=>mapDialog.close());
mapDialog.addEventListener("close",()=>{atlasGestures.reset();clearDirectionalInput();});
document.getElementById("castleVistaButton").addEventListener("click",()=>{
  if(!panoramaAvailable()||!todayPanel.hidden||transitionBusy)return;
  mapDialog.close();openPanorama();
});
document.getElementById("castleVistaExit").addEventListener("click",closePanorama);
window.addEventListener("keydown",event=>{
  if(panoramaMode&&event.key==="Escape"){event.preventDefault();event.stopImmediatePropagation();closePanorama();}
  else if(!panoramaMode&&event.key.toLowerCase()==="v"&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&
    !(event.target instanceof HTMLElement&&(event.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)))){
    if(openPanorama())event.preventDefault();
  }
},{capture:true});
mapDialog.querySelectorAll("[data-map-sector]").forEach(btn=>btn.addEventListener("click",()=>selectAtlasSector(btn.dataset.mapSector)));
document.getElementById("atlasPlus").addEventListener("click",()=>{atlasZoom=Math.min(3,atlasZoom*1.25);drawAtlas();});
document.getElementById("atlasMinus").addEventListener("click",()=>{atlasZoom=Math.max(.72,atlasZoom/1.25);drawAtlas();});
document.getElementById("atlasReset").addEventListener("click",()=>{atlasGestures.reset();atlasZoom=1;atlasPan={x:0,y:0};drawAtlas();requestAnimationFrame(drawAtlas);});
const atlasGestures=mountAtlasGestures(atlasCanvas,{point:atlasCartography.point,pick:atlasCartography.pick,
  pan:(dx,dy)=>{atlasPan.x+=dx;atlasPan.y+=dy;drawAtlas();},
  zoom:(factor,center,previous)=>{const next=atlasZoomAround(atlasZoom,atlasPan,factor,center,previous,atlasLogical.w,atlasLogical.h);atlasZoom=next.zoom;atlasPan=next.pan;drawAtlas();}
});
window.addEventListener("resize",drawAtlas);
function renderMiniMap() {
  if (!miniMapContext || !courtyardMeta?.bounds) return;
  const ctx = miniMapContext, width = miniMapCanvas.width, height = miniMapCanvas.height;
  const map = localPlan()??courtyardMeta;
  const bounds = map.bounds, pad = 10;
  const sx = Math.min((width-pad*2)/(bounds.maxX-bounds.minX),(height-pad*2)/(bounds.maxZ-bounds.minZ)),sz=sx;
  const offsetX=(width-(bounds.maxX-bounds.minX)*sx)/2,offsetY=(height-(bounds.maxZ-bounds.minZ)*sz)/2;
  const point = (x,z) => ({ x: offsetX + (bounds.maxX - x) * sx, y: offsetY + (z - bounds.minZ) * sz });
  // Static plan is rasterized once per actual geometry/permission change.
  // Moving arrow, objective and path remain live on the original canvas.
  const baseKey=JSON.stringify([activeRoom(),width,height,map.bounds,map.walkable,map.obstacles,map.waterAreas,(map.rooms??[]).map(r=>[r.id,r.locked,r.minX,r.maxX,r.minZ,r.maxZ])]);
  const bctx=miniMapBaseContext;
  if(bctx&&baseKey!==miniMapBaseKey){
    miniMapBase.width=width;miniMapBase.height=height;miniMapBaseKey=baseKey;miniMapBaseBuilds++;
    const rect=area=>{const tl=point(area.minX,area.maxZ),br=point(area.maxX,area.minZ);bctx.fillRect(tl.x,tl.y,br.x-tl.x,br.y-tl.y);};
    bctx.fillStyle="#0b1926";bctx.fillRect(0,0,width,height);
    bctx.strokeStyle="#91aab455";bctx.lineWidth=1;bctx.strokeRect(pad,pad,width-pad*2,height-pad*2);
    bctx.fillStyle="#527b6b66";(map.walkable||[]).forEach(rect);
    bctx.fillStyle="#53636c";(map.obstacles||[]).forEach(rect);
    if(map.waterAreas){bctx.fillStyle="#477f8e";map.waterAreas.forEach(rect);}
    if(academicId)paintLockedAtlasVeil(bctx,map.rooms,r=>{const p=point(r.maxX,r.minZ);return [p.x,p.y,(r.maxX-r.minX)*sx,(r.maxZ-r.minZ)*sz];},{mini:true});
  }
  ctx.clearRect(0,0,width,height);
  if(bctx)ctx.drawImage(miniMapBase,0,0);
  const destination=activeGuideTarget(map),path=guidePath(map,destination);
  lastGuidePresentation=destination?.verticalPath?{room:activeRoom(),target:guidedSector,label:destination.label,path:destination.verticalPath}:null;
  paintGuidePath(ctx,path,point);updateWorldGuide(path);
  if(destination){const p=point(destination.x,destination.z);ctx.beginPath();ctx.arc(p.x,p.y,4.5,0,Math.PI*2);ctx.fillStyle="#efbd6c";ctx.fill();}
  const guidance=document.getElementById("objectiveDirection");
  if(guidance){
    let msg="";
    if(destination){
      const dist=Math.hypot(destination.x-player.position.x,destination.z-player.position.z);
      msg=destination.verticalPath?(destination.verticalInteraction?"Acesso próximo · interaja":destination.label):dist<Math.min(2.8,(destination.radius??1.4)*.9)?(destination.manual?"Acesso próximo · interaja":"Objetivo próximo · interaja"):destination.manual?(destination.mode==="stairs-menu"?"Escadaria → ":"Siga para ")+destination.label:path?"Siga a trilha":"Objetivo marcado · "+Math.round(dist)+" m em linha reta";
    }else if(guidedSector)msg="Sem conexão autorizada";
    if(guidance.textContent!==msg)guidance.textContent=msg;guidance.hidden=!msg;
  }
  const playerPoint = point(player.position.x,player.position.z);
  ctx.save(); ctx.translate(playerPoint.x,playerPoint.y); ctx.rotate(Math.PI + player.rotation.y);
  ctx.beginPath(); ctx.moveTo(0,-6); ctx.lineTo(-4.5,4); ctx.lineTo(4.5,4); ctx.closePath();
  ctx.fillStyle = "#8fe0dc"; ctx.strokeStyle = "#102431"; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#d8e5e8"; ctx.font = "bold 8px system-ui"; ctx.fillText("N",width-13,9);
  miniMapRenderCount++;
}
window.__auroraMiniMapStatus = () => ({ ready: Boolean(miniMapContext && courtyardMeta), renderCount: miniMapRenderCount, baseBuilds:miniMapBaseBuilds,
  anchorCount: Object.keys(courtyardMeta?.anchors || {}).length, player: { x: player.position.x, z: player.position.z } });
fetch("/assets/courtyard_meta.json").then(response => {
  if (!response.ok) throw new Error("courtyard_meta.json HTTP " + response.status);
  return response.json();
}).then(meta => {
  // Body footprints in Blender coordinates. Keep interaction radii outside solids.
  for (const [id,x,z,rx,rz] of [
    ["benchWest",-8,7,1.3,.34],["benchEast",8,7,1.3,.34],
    ["pineWest",-11,9,.22,.22],["pineEast",11,9,.22,.22],
    ["lantern1",-6.8,-4.7,.14,.14],["lantern2",6.8,-4.7,.14,.14],
    ["elowen",0,-1.5,.57,.57]
  ]) meta.obstacles.push({id,minX:x-rx,maxX:x+rx,minZ:z-rz,maxZ:z+rz});
  meta.anchors.noticeboard={...meta.anchors.noticeboard,x:8.6,z:-.2,radius:1.5};
  meta.obstacles.push(...gardenGatewayColliders);
  meta.anchors[gardenGate.id]=gardenGate;
  meta.anchors[cloisterGate.id]=cloisterGate;
  courtyardMeta = extendArrivalCourtyard(meta);
  // A stale court coordinate may be beyond the new walkable area or in a
  // newly solid obstacle. Recover at the verified spawn without resetting story.
  if(!hasLocalSector()&&isMovementBlocked(player.position.x,player.position.z)){
    const spawn=recoverGardenGatewayPosition(player.position.x,player.position.z,isMovementBlocked)??meta.anchors?.spawn??{x:0,z:10};
    if(!isMovementBlocked(spawn.x,spawn.z)){
      player.position.set(spawn.x,0,spawn.z);collider.position.set(spawn.x,.86,spawn.z);
      camera.target.set(spawn.x,2.25,spawn.z);saveProgress();
    }
  }
  renderMiniMap();
}).catch(error => setFatalError(error, "Falha ao carregar colisões do pátio"));
function blocksStep(x,z,nx,nz) {
  if (!isMovementBlocked(nx,nz)) return false;
  if (hasLocalSector() || !courtyardMeta || !isMovementBlocked(x,z)) return true;
  const depth=(r,a,b)=>Math.min(a-r.minX+.34,r.maxX+.34-a,b-r.minZ+.34,r.maxZ+.34-b);
  const prior=courtyardMeta.obstacles.find(r=>depth(r,x,z)>=0);
  if (!prior || depth(prior,nx,nz)<0) return true;
  const distance=(a,b)=>Math.hypot(a-(prior.minX+prior.maxX)/2,b-(prior.minZ+prior.maxZ)/2);
  return distance(nx,nz)<=distance(x,z);
}
function isMovementBlocked(px, pz) {
  if(corujalActive)return !corujal||corujalBlocked(px,pz);
  if(ceremonyActive)return !ceremony||ceremonyBlocked(px,pz);
  if(academicId)return !academic||academicBlocked(academicId,px,pz,academic.plan);
  if(residenceHouse)return !residence||residenceBlocked(residenceHouse,px,pz,privateWingFor(residenceHouse));
  if(districtId)return !district||districtBlocked(districtId,px,pz);
  if(cloisterActive)return !cloister||cloisterBlocked(px,pz);
  if(gardenActive)return !garden||gardenBlocked(px,pz);
  if (inside) return blocked(px,pz,hall?.portraitPassage?.passable===true)||hall?.portraitPassage?.blocksSwing(px,pz)===true||hall?.doors?.blocked(px,pz,player.position)===true;
  if (!courtyardMeta) return true;
  if (courtyardMeta) {
    const b = courtyardMeta.bounds;
    if (px < b.minX + 0.34 || px > b.maxX - 0.34 || pz < b.minZ + 0.34 || pz > b.maxZ - 0.34) return true;
    const walkable = (courtyardMeta.walkable || []).some(r => px >= r.minX + 0.34 && px <= r.maxX - 0.34 && pz >= r.minZ + 0.34 && pz <= r.maxZ - 0.34);
    if (!walkable) return true;
    if ((courtyardMeta.obstacles || []).some(r => px >= r.minX - 0.34 && px <= r.maxX + 0.34 && pz >= r.minZ - 0.34 && pz <= r.maxZ + 0.34)) return true;
  }
  return false;
}

const CAMERA_FOLLOW = Object.freeze({ smoothing: 12, ...ARRIVAL_EXTENSION_BOUNDS, targetY: 2.25 });
function updateCameraFollow(dt) {
  if(panoramaMode)return;
  if(hybridCamera?.update(dt))return;
  const restTarget=residencePoseRig?.active;
  const desiredX = hasLocalSector() ? restTarget?.x??player.position.x : Math.max(CAMERA_FOLLOW.minX, Math.min(CAMERA_FOLLOW.maxX, player.position.x));
  const desiredZ = hasLocalSector() ? restTarget?.z??player.position.z : Math.max(CAMERA_FOLLOW.minZ, Math.min(CAMERA_FOLLOW.maxZ, player.position.z));
  const blend = 1 - Math.exp(-CAMERA_FOLLOW.smoothing * Math.max(0, Math.min(dt, 0.05)));
  camera.target.x += (desiredX - camera.target.x) * blend;
  camera.target.z += (desiredZ - camera.target.z) * blend;
  camera.target.y = (isInteriorSector() ? 1.84 : CAMERA_FOLLOW.targetY)+player.position.y;
}
let lastTime = performance.now();
let facingYaw = player.rotation.y;
let travelFacingYaw = null;
let protagonistRoot = null;
let noseMesh, headMesh;
// Diagnostic only. Read deformed vertices because the quantized GLB stores
// the offsets of the nose and head in the inverse bind matrices, not the node translations.
function skinCenter(mesh) {
  const points = mesh.getPositionData(true);
  const center = Vector3.Zero();
  for (let i = 0; i < points.length; i += 3) {
    center.x += points[i];
    center.y += points[i + 1];
    center.z += points[i + 2];
  }
  return Vector3.TransformCoordinates(center.scaleInPlace(3 / points.length), mesh.getWorldMatrix());
}
function visualFront() {
  const front = skinCenter(noseMesh).subtract(skinCenter(headMesh));
  front.y = 0;
  return front.normalize();
}
let fpsFrames = 0;
let fpsElapsed = 0;
let lowFpsSamples = 0;
let criticalFpsSamples = 0;
let recoveryFpsSamples = 0;
let frameCount = 0;
let lastFrameAt = performance.now();
const frameTimeSamples=createFrameWindow(600);
let currentGaitRate=1;
const frameHint=document.getElementById("interactHint"),frameActions=document.getElementById("actions");
scene.onBeforeRenderObservable.add(() => {
  const now = performance.now();
  frameCount++;
  lastFrameAt = now;
  const rawDt = (now - lastTime) / 1000;
  const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(rawDt, 0.05)) : 0;
  if (Number.isFinite(rawDt) && rawDt > 0) {
    frameTimeSamples.push(rawDt * 1000);
  }
  lastTime = now;
  if(updateHealthRecovery(now))return;
  if(movementBlockedByUI()&&(keys.size||joystickPointerId!==null))clearDirectionalInput();
  const keyboardRight=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"));
  const keyboardDown=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"));
  const combinedX=keyboardRight+joystickVector.x, combinedY=keyboardDown+joystickVector.y, combinedLength=Math.hypot(combinedX,combinedY);
  const inputRight=combinedLength>1?combinedX/combinedLength:combinedX;
  const inputDown=combinedLength>1?combinedY/combinedLength:combinedY;
  // Keep an unconditional per-frame trace so a held input can be distinguished
  // from a stalled/hidden render loop even when no movement branch executes.
  lastFrameDebug = { frameCount, at: now, dt, rawDt, paused: pauseMovement, dialogOpen,
    visibilityState: document.visibilityState, focused: document.hasFocus(),
    input: { right: inputRight, down: inputDown },
    joystick: { ...joystickVector, deadZone: JOYSTICK_DEAD_ZONE }, lastPointerEvent,
    position: { x: player.position.x, z: player.position.z } };
  if(magicReviewRuntime?.active){magicReviewRuntime.update(now);return;}
  // Project movement onto the current camera basis (Babylon left-handed coordinates).
  const nearBasis=hybridCamera?.basis;
  const forward = nearBasis?new Vector3(nearBasis.forward.x,0,nearBasis.forward.z):camera.target.subtract(camera.position); forward.y = 0; forward.normalize();
  const right = Vector3.Cross(Vector3.Up(), forward).normalize();
  const movement = right.scale(inputRight).add(forward.scale(-inputDown));
  let x = movement.x, z = movement.z;
  const length = Math.hypot(x, z);
  const movementUiBlocked=movementBlockedByUI();
  if(movementUiBlocked||practiceFacing!==null||Math.abs(player.rotation.y-facingYaw)>.005){travelFacingYaw=null;facingYaw=player.rotation.y;}
  if (!movementUiBlocked && length > 0) {

    // Analog deflection controls speed; digital diagonal input stays normalized.
    if(length>1){x/=length;z/=length;}
    const speed = (corujalActive&&corujalLocation(player.position.x,player.position.z).id==="corujal-stair"||inside&&(atriumSurfaceId||stairFlightAt(player.position.x,player.position.z)!==null))?3.7:5.6;
    // Deterministic low-cost movement: the previous collision coordinator could
    // swallow input on devices where no active collision meshes were registered.
    // Resolve the intended position explicitly, then mirror it to the visual root.
    const movementPlan=localPlan()??courtyardMeta;
    const nextX = movementPlan
      ? Math.max(movementPlan.bounds.minX + 0.7, Math.min(movementPlan.bounds.maxX - 0.7, player.position.x + x * speed * dt))
      : Math.max(-19.2, Math.min(19.2, player.position.x + x * speed * dt));
    const nextZ = movementPlan
      ? Math.max(movementPlan.bounds.minZ + 0.7, Math.min(movementPlan.bounds.maxZ - 0.7, player.position.z + z * speed * dt))
      : Math.max(-15.2, Math.min(15.2, player.position.z + z * speed * dt));
    // A legacy save may be inside a newly solid prop. Allow only motion out
    // of its footprint until clear, without snapping or moving the spawn.
    let blockedX,blockedZ,tryX,tryZ;
    if(inside&&(atriumSurfaceId||isAtriumRuntimeApproach(player.position))){
      const state=getAcademicState(),pose={surfaceId:atriumSurfaceId,x:player.position.x,z:player.position.z,y:player.position.y};
      const first=atriumRuntimeStep(pose,nextX,pose.z,state,isMovementBlocked);
      const afterX=first.ok?first:pose;blockedX=!first.ok;tryX=afterX.x;
      const second=atriumRuntimeStep(afterX,tryX,nextZ,state,isMovementBlocked);
      const afterZ=second.ok?second:afterX;blockedZ=!second.ok;tryZ=afterZ.z;atriumSurfaceId=afterZ.surfaceId??null;
    }else{
      const citizens=hasLocalSector()?populationSocialActors():[];
      const from={x:player.position.x,z:player.position.z};
      const link=exteriorLinkCrossing(activeRoom(),from,{x:nextX,z:nextZ},exteriorLinkRoomAllowed),contact=link?exteriorLinkContact(link,from,{x:nextX,z:nextZ}):null;
      if(link&&!blocksStep(from.x,from.z,contact.x,contact.z)&&!citizenBodyBlocksStep(from,contact,citizens)&&moveThroughExteriorLink(link)){blockedX=blockedZ=true;tryX=from.x;tryZ=from.z;}
      else{blockedX=blocksStep(from.x,from.z,nextX,from.z)||citizenBodyBlocksStep(from,{x:nextX,z:from.z},citizens);tryX=blockedX?from.x:nextX;
      blockedZ=blocksStep(tryX,from.z,tryX,nextZ)||citizenBodyBlocksStep({x:tryX,z:from.z},{x:tryX,z:nextZ},citizens);tryZ=blockedZ?from.z:nextZ;}
    }
    lastMovementDebug = {
      dt, paused: pauseMovement, keys: [...keys],
      input: { right: inputRight, down: inputDown },
      forward: { x: forward.x, z: forward.z },
      right: { x: right.x, z: right.z },
      desired: { x: nextX, z: nextZ }, blocked: { x: blockedX, z: blockedZ },
      position: { x: player.position.x, z: player.position.z },
      resolved: { x: tryX, z: tryZ },
      displacement: { x: tryX - player.position.x, z: tryZ - player.position.z }
    };
    player.position.x = tryX;
    player.position.z = tryZ;
    collider.position.x = player.position.x;
    collider.position.z = player.position.z;
    const travel = lastMovementDebug.displacement;
    const moving = Math.hypot(travel.x, travel.z) > 1e-6;
    if(moving&&questStep===0)completePortalArrival();
    if(moving&&actionSchedule&&progressRestoreComplete&&!restoring&&!transitionBusy&&!document.hidden&&!document.querySelector("dialog[open]")){
      const clock=advanceAcademicExploration({block:actionBlockIndex,minute:actionMinute,carry:actionMinuteCarry},dt,true,arrivalDayClosed&&actionBlockIndex<11);
      actionMinuteCarry=clock.carry;
      if(clock.minute!==actionMinute){actionMinute=clock.minute;renderClockChip();}
      if(clock.boundary)requestAcademicCalendar({type:"next-period"},{quiet:true});
    }
    if(moving&&protagonistWalkGroup){
      const actualDistance=Math.hypot(travel.x,travel.z);
      currentGaitRate=gaitRate(protagonistWalkGroup.isPlaying?currentGaitRate:undefined,actualDistance,dt);
      if(Math.abs(protagonistWalkGroup.speedRatio-currentGaitRate)>.015)protagonistWalkGroup.speedRatio=currentGaitRate;
    }
    if (moving && protagonistWalkGroup && !protagonistWalkGroup.isPlaying) {
      protagonistCastGroup?.stop();
      protagonistIdleGroup?.stop();
      protagonistWalkGroup.start(true,currentGaitRate);
    } else if (!moving && protagonistWalkGroup?.isPlaying) {
      protagonistWalkGroup.stop();
      protagonistIdleGroup?.start(true);
    }
    if(moving)travelFacingYaw=Math.atan2(travel.x,travel.z);
  } else if (protagonistWalkGroup?.isPlaying) {
    protagonistWalkGroup.stop();
    if (protagonistIdleGroup && !protagonistIdleGroup.isPlaying) protagonistIdleGroup.start(true);
  }
  // Complete the turn even if the input was released before the character
  // reached its heading. Modal actions and spell poses own their orientation.
  if(!movementUiBlocked&&practiceFacing===null&&travelFacingYaw!==null){
    facingYaw=settleTravelYaw(facingYaw,travelFacingYaw,dt);player.rotation.y=facingYaw;
  }
  // Only the explicit, authorized first vertical surface can select a non-
  // legacy height. Unexpected permission revocation safely restores the real
  // ground-level stair landing, instead of leaving a player in a closed shaft.
  if(inside&&atriumSurfaceId&&!makeAtriumRuntimeSave(atriumSurfaceId,player.position.x,player.position.z,getAcademicState())){
    atriumSurfaceId=null;player.position.x=ATRIUM_BACKUP_FALLBACK.x;player.position.z=ATRIUM_BACKUP_FALLBACK.z;collider.position.x=player.position.x;collider.position.z=player.position.z;
    clearDirectionalInput();
  }
  player.position.y=academicId===FORBIDDEN_SECTOR?forbiddenHeight(academic?.plan,player.position.x,player.position.z):academicId==="academic-floor-4"?galleryHeight(academic?.plan.fundamental,player.position.x,player.position.z):corujalActive?corujalHeight(player.position.x,player.position.z):inside?(atriumSurfaceId?atriumFirstHeight(atriumSurfaceId,player.position.x,player.position.z)??0:grandStairHeight(player.position.x,player.position.z)):0;
  collider.position.y=player.position.y+.86;
  // Smoothly keep the protagonist in frame without changing camera rotation,
  // input basis, collision resolution, action-block time, or render quality.
  updateCameraFollow(dt);floatingCandles.update(player.position,now);
  if(!hasLocalSector()){courtExterior?.updateVisibility(camera.position,player.position);gardenGateway?.update(now);}
  if(arrivalLumenDemo?.update(now)&&arrivalLumenDemo.status().observed)arrivalLumenLessonUI.responseObserved();
  updateLumen(now,dt);
  updateTemporus(pauseMovement||dialogOpen?0:dt,now);
  if (frameCount % 6 === 0) {renderMiniMap();hybridCameraMenu?.refresh();}
  if(gardenActive){garden?.lumifelis?.update(player.position,now);garden?.pirilampo?.update(player.position,now);garden?.raposa?.update(player.position,now);}
  nearbyActor = null;
  const verticalActor=inside&&atriumSurfaceId?atriumDoorAvailable(atriumSurfaceId,player.position.x,player.position.z,getAcademicState()):null;
  const baseActors=inside&&atriumSurfaceId?(verticalActor?[verticalActor]:[]):corujalActive?[...corujalPlan.actors,...(corujal?.encounterActors??[])]:ceremonyActive?ceremonyPlan.actors:academicId?academicLocalActors():residenceHouse?residenceInteractions(residenceHouse,privateWingFor(residenceHouse)):districtId?districtById(districtId).actors:cloisterActive?cloisterActors:gardenActive?[...(garden?.interactionActors||gardenActors),...(garden?.lumifelis?.actors??[]),...(garden?.pirilampo?.actors??[]),...(garden?.raposa?.actors??[])]:inside?activeHallInteractionActors():storyActors;
  const preferredId=inside&&!atriumSurfaceId&&registration<5?errands[registration]?.target:null;
  nearbyActor=contextualActor(temporusInteractionActors(researchInteractionActors([...baseActors,...seatActors(activeRoom(),localPlan())],frameCount)),player.position,{
    preferredId,blocked:isMovementBlocked,eligible:actor=>actor.kind!=="grand-stair-landing"||grandStairLandingAvailable(actor,player.position.x,player.position.z)
  });
  nearbyLantern = null;
  let lanternDistance = Infinity;
  for (const lantern of hasLocalSector() ? [] : lanternTargets) {
    const distance = Math.hypot(player.position.x - lantern.x, player.position.z - lantern.z);
    if (!lantern.lit && distance <= lantern.radius && distance < lanternDistance) {
      nearbyLantern = lantern;
      lanternDistance = distance;
    }
  }
  if(inside){
    if(frameCount%6===0||atriumSurfaceId)hall?.atrium?.setVerticalAccessLevel(atriumPhysicalMaxLevel(getAcademicState()));
    hall?.updateView(player.position,camera.position,{nearMode:hybridCamera?.near===true});hall?.castleMagic?.update(now);hall?.clubCoop?.update(now,player.position);
    lanternLights[0].position.set(player.position.x,4.1+player.position.y,player.position.z-1.8);
    updateHallLocation(now);
  } else if(corujalActive){corujal?.updateView(player.position,now,camera.position,{nearMode:hybridCamera?.near===true});lanternLights[0].position.set(player.position.x,4.1+player.position.y,player.position.z-1.8);updateHallLocation(now);}
  else if(ceremonyActive){ceremony?.updateView(camera,now,{nearMode:hybridCamera?.near===true});lanternLights[0].position.set(player.position.x,4.1,player.position.z-1.8);updateHallLocation(now);}
  else if(academicId||residenceHouse){academic?.updateView(player.position,camera.position);if(academic?.forbiddenLibrary)applyForbiddenLighting(inForbidden(academic.forbiddenLibrary.layout,player.position.x,player.position.z));if(frameCount%8===0&&academic?.forbiddenLibrary)updateForbiddenPatrol();if(academic?.trainingPulse?.isActive())academic.trainingPulse.update(player.position,dt,trainingPulseAuthorized(),movementBlockedByUI());if(academic?.bookTrial?.isActive())academic.bookTrial.update(player.position,dt,bookTrialLiveAuthorized(),movementBlockedByUI());if(academic?.wingTrial?.isActive())academic.wingTrial.update(player.position,dt,wingTrialLiveAuthorized(),movementBlockedByUI());residence?.updateView?.(player.position,camera.position);residence?.updateCanopy?.(hybridCamera?.near===true);lanternLights[0].position.set(player.position.x,4.1+player.position.y,player.position.z-1.8);updateHallLocation(now);}
  else if(districtId){district?.updateView(player.position,camera.position);updateHallLocation(now);}
  else if(cloisterActive){cloister?.updateView(player.position,camera.position);updateHallLocation(now);}
  else if(gardenActive){garden?.updateReserve?.(player.position);garden?.castleMagic?.update(now);garden?.updateServices?.(player.position,now);updateHallLocation(now);}
  else {arrivalExtension?.update(true,player.position.z);updateHallLocation(now);}
  const ghostController=currentGhostController();ghostController?.update(player.position,now*.001,camera);
  const ghostActor=atriumSurfaceId?null:ghostController?.interaction(player.position);
  if(ghostActor&&!(preferredId&&nearbyActor?.id===preferredId)&&(!nearbyActor||Math.hypot(ghostActor.x-player.position.x,ghostActor.z-player.position.z)<Math.hypot(nearbyActor.x-player.position.x,nearbyActor.z-player.position.z)))nearbyActor=ghostActor;
  if(!nearbyActor&&!atriumSurfaceId&&(inside||academicId||residenceHouse||cloisterActive||districtId||gardenActive))nearbyActor=socialActorNearby(populationSocialActors(),player.position,isMovementBlocked);
  // When reporting for or finishing detention, favor the actual visible
  // supervising caretaker over unrelated social/door interactions. The tutor
  // must still be physically nearby, inside the mapped workroom and in sight.
  if(academicId===DETENTION_SECTOR&&detentionProgress.receipts.length&&currentAreaLocation()?.id===DETENTION_ROOM){
   const order=currentDetention(detentionProgress);
   if(order&&!detentionTaskActor(detentionProgress)){
    const supervisor=socialActorNearby(populationSocialActors().filter(a=>a.personId===DETENTION_SUPERVISOR&&a.roomId===DETENTION_ROOM),player.position,isMovementBlocked);
    if(supervisor)nearbyActor=supervisor;
   }
  }
  if(nearbyActor?.kind==="info"&&!atriumSurfaceId&&(narrativeProgress.yearEncounters?.length===1||academicId==="academic-floor-4")){const candidates=populationSocialActors().filter(actor=>actor.kind==="teacher");const facts=candidates.length?getNarrativeFacts():null;const teacher=socialActorNearby(candidates.filter(actor=>yearEncounterTeacherFocus(narrativeProgress,facts,actor)||fundamentalTeacherOffer(narrativeProgress,facts,actor,activeRoom())),player.position,isMovementBlocked);if(teacher&&teacher.distance<=1.35&&teacher.distance<Math.hypot(nearbyActor.x-player.position.x,nearbyActor.z-player.position.z))nearbyActor=teacher;}
  if(!hasLocalSector()&&actionBlockIndex===12&&narrativeProgress.research?.night){
    if(!sustainedLumen.borrowed){if(frameCount%12===0)selectNightLantern();
    const pulse=.9+.25*Math.sin(now*.004);
    lanternLights.forEach((light,i)=>light.intensity=lanternTargets[i]?.lit?pulse+.12*i:0);}
    outdoorResearch?.pulse(now);
  }
  sustainedLumen.update({dark:sustainedLumen.active&&lumenDarkNow(),authorized:spellUnlocked&&!(sustainedLumen.active&&detentionSummary(detentionProgress).serving),player:player.position,now,blocked:isMovementBlocked,suspended:restoring||transitionBusy||!!playerVitals.recovery});
  const hint=frameHint;
  const promptBlocked=movementBlockedByUI()||!todayPanel.hidden;
  if (promptBlocked) {setUiText(hint,"");setUiDisplay(touchInteract,"none");}
  else if (questStep === 4 && nearbyLantern) {
    setUiText(hint,"1 / LUMEN · " + nearbyLantern.id.toUpperCase());
    setUiText(touchInteract,"LUMEN ✦");
    setUiDisplay(touchInteract,"block");
  } else if (nearbyActor && !dialogOpen) {
    const station=contextualPractice(nearbyActor.id);
    const researchSpell=contextualResearchSpell(nearbyActor.id);
    const needsLight=registrationNeedsLumen(inside,registration,nearbyActor)||researchSpell==="lumen"||(inside && nearbyActor.requiresLight && !hall?.exploration?.isClaimed(nearbyActor.id));
    setUiText(hint,(nearbyActor.kind==="castle-magic"?"E / OBSERVAR · ":station?station.name.toUpperCase()+" · ":researchSpell==="clarus"?"2 / CLARUS · ":needsLight ? "1 / LUMEN · " : "E / INTERAGIR · ") + nearbyActor.label);
    setUiText(touchInteract,station?station.name.toUpperCase()+" ✦":researchSpell==="clarus"?"CLARUS ✦":needsLight ? "LUMEN ✦" : nearbyActor.id==="academic-return"?(nearbyActor.destination==="hall"?"TÉRREO":"VOLTAR"):nearbyActor.kind==="grand-stair-landing"?"SUBIR":nearbyActor.kind==="stairs"?"ESCADARIA":nearbyActor.id==="residence-exit"?"TÉRREO":(nearbyActor.id==="residence-rest"||nearbyActor.id==="residence-private-rest")?"CAMA":(nearbyActor.id==="residence-chair"||nearbyActor.id==="residence-bench"||publicSeatTarget(activeRoom(),nearbyActor.id))?"SENTAR":(nearbyActor.id === "exit"||nearbyActor.id===gardenReturn.id||nearbyActor.id===cloisterReturn.id) ? "PÁTIO" :
      districtId&&nearbyActor.id===districtById(districtId).ret.id?"CLAUSTRO":nearbyActor.id==="corujal-exit"?"VOLTAR":nearbyActor.id===CORUJAL_LINK.id?"CORUJAL":nearbyActor.id==="ceremony-exit"?"PÁTIO":nearbyActor.id==="ceremony-basin"?"BACIA":nearbyActor.id === "portal" ? ((canEnter()||canVisitCeremony())?"ENTRAR":"EXAMINAR PORTAL") : nearbyActor.id==="elowen"?"Conversar · Mestra Elowen":nearbyActor.id==="mural"?"Ler mural":nearbyActor.label || "INTERAGIR");
    setUiAttribute(touchInteract,"aria-label","Interagir: "+nearbyActor.label);
    setUiDisplay(touchInteract,"block");
  } else {
    setUiText(hint,"");
    setUiDisplay(touchInteract,"none");
  }
  setUiHidden(frameActions,pauseMovement||dialogOpen);
  quickSpellUI?.refresh();
  const windTime = now * 0.00035;
  // ParticleSystem updates its own lightweight leaf and firefly particles.

  // Camera follows the player smoothly; alpha/beta remain fixed to preserve
  // the isometric orientation while the map stays inside its world bounds.
  fpsFrames++;
  // Report real render cadence, not the clamped simulation timestep.
  fpsElapsed += Math.max(0, rawDt);
  if (frameCount === 1) document.getElementById("fps").textContent = "FPS 0";
  if (fpsElapsed >= 0.5) {
    const sampledFps = fpsFrames / Math.max(0.001, fpsElapsed);
    document.getElementById("fps").textContent = "FPS " + Math.round(sampledFps);
    // Auto mode protects weaker integrated GPUs with hysteresis: lower render
    // scale/shadows only after sustained slow frames, restore only after a
    // longer stable window. Explicit user quality choices are never overridden.
    if (pendingQuality === "auto") {
      lowFpsSamples = sampledFps < (isTouchDevice ? 30 : 48) ? lowFpsSamples + 1 : 0;
      criticalFpsSamples = sampledFps < 15 ? criticalFpsSamples + 1 : 0;
      recoveryFpsSamples = sampledFps > (isTouchDevice ? 40 : 56) ? recoveryFpsSamples + 1 : 0;
      // A 0–8 FPS interval is already a severe stall. Switch immediately;
      // waiting for a second sample leaves integrated GPUs unusable for seconds.
      if (softwareRendererDetected && !emergencyRenderScale && (sampledFps < 8 || criticalFpsSamples >= 2)) {
        emergencyRenderScale = true;
        autoQualityDowngraded = true;
        lowFpsSamples = 0;
        criticalFpsSamples = 0;
        recoveryFpsSamples = 0;
        setQuality("auto");
      }
      if (!autoQualityDowngraded && lowFpsSamples >= 3) {
        autoQualityDowngraded = true;
        lowFpsSamples = 0;
        recoveryFpsSamples = 0;
        setQuality("auto");
      } else if (autoQualityDowngraded && recoveryFpsSamples >= 12) {
        autoQualityDowngraded = false;
        emergencyRenderScale = false;
        lowFpsSamples = 0;
        recoveryFpsSamples = 0;
        setQuality("auto");
      }
    }
    fpsFrames = 0;
    fpsElapsed = 0;
  }
});

// Suppress procedural substitutes: a GLB failure must be explicit, never look like a successful fallback.
blockoutMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
// Disable initial blockout while retaining imported courtyard/character and batched mentor refinement.
// Keep the invisible collision capsule, disable every other procedural visual mesh.
const proceduralDecorMeshes = [...scene.meshes].filter(mesh => mesh !== collider);
proceduralDecorMeshes.forEach(mesh => { mesh.setEnabled(false); mesh.isPickable = false; });
// Load the real Blender-exported courtyard and the fixed protagonist rig.
let courtyardLoaded = false;
let protagonistLoaded = false;
let courtyardTriangles = 0;
let mentorDaisAudit={status:"pending",removed:0};
let courtyardSurfaceCalibration=[];
let courtyardDrawCalls = 0;
let courtyardStaticMeshesFrozen = 0;
let courtyardStaticMaterialsFrozen = 0;
window.__auroraAssetStatus = () => ({ courtyardLoaded, protagonistLoaded, metadataLoaded: Boolean(courtyardMeta), fatal: hasFatalError, colliderIds: courtyardMeta?.obstacles?.map(item => item.id) || [], courtyardTriangles, courtyardDrawCalls, courtyardStaticMeshesFrozen, courtyardStaticMaterialsFrozen, mentorDaisAudit, courtyardSurfaceCalibration, lanternGlass:lanternGlass?.stats()??null });
window.__auroraHasFatalError = () => hasFatalError;
let protagonistWalkGroup = null;
let protagonistIdleGroup = null;
let protagonistCastGroup = null;
function refreshAssetStatus() {
  const status = document.getElementById("status");
  if (courtyardLoaded && protagonistLoaded) {
    setStatus("Pátio + protagonista rigged carregados. WASD / setas / toque para explorar.");
  } else if (courtyardLoaded) {
    setStatus("Pátio importado do Blender 4.2.9. Carregando o protagonista.");
  } else if (protagonistLoaded) {
    setStatus("Protagonista rigged carregado. Carregando o pátio.");
  }
}
const glbDiagnostics = new Map();
function reportGlbFailure(error, url, context) {
  const info = glbDiagnostics.get(url) || {};
  const detail = error?.message || String(error);
  const diagnostic = new Error(detail + "\nURL: " + url + "\nHTTP: " + (info.status ?? "não verificado") + "\nContent-Type: " + (info.mime || "indisponível"));
  diagnostic.cause = error;
  setFatalError(diagnostic, context);
}
async function preflightGlb(url) {
  let response;
  try { response = await fetch(url, { method: "HEAD", cache: "no-store" }); }
  catch (error) { glbDiagnostics.set(url, { status: "falha de rede", mime: "indisponível" }); throw error; }
  const mime = response.headers.get("content-type") || "ausente";
  const size = Number(response.headers.get("content-length") || 0);
  glbDiagnostics.set(url, { status: response.status, mime, size });
  if (response.status !== 200) throw new Error(url + " HTTP " + response.status + " | content-type: " + mime);
  if (/text\/html/i.test(mime) || (size > 0 && size < 20)) throw new Error(url + " resposta GLB inválida | HTTP " + response.status + " | content-type: " + mime + " | bytes: " + size);
}
function addMentorDetails(importedMeshes) {
  const mentor=storyActors.find(actor=>actor.id==="elowen");
  // The two dedicated original cylindrical meshes overlap the head/collar.
  // Only the precisely certified existing dais may be removed from its shared material.
  for(const m of importedMeshes){
    const name=m.material?.name||"";
    // The two old cylindrical robes were already invisible, fully replaced
    // by the fitted mentor mesh. Free their geometry/draw groups rather than
    // silently increasing the courtyard's strict 25-group budget.
    if(name==="Elowen layered robe"||name==="Elowen teal mantle"){
      shadows?.removeShadowCaster(m);m.dispose(false,false);continue;
    }
    if(name==="Teal rune glass"){
      mentorDaisAudit=stripMentorDais(m,mentor);
      console.info("AURORA_MENTOR_DAIS_AUDIT",JSON.stringify(mentorDaisAudit));
    }
    // Keep Elowen's original baked face, swept hair, book and all other shared runes.
    if(name.startsWith("Elowen warm ")){
      m.position.y+=.08;m.position.z-=.115;
      m.useVertexColors=false;
    }
    if(name==="Elowen chestnut hair"){
      m.position.y+=.08;m.position.z-=.085;
      m.material.albedoColor=Color3.FromHexString("#623d2b");
      m.material.emissiveColor=new Color3(.025,.012,.007);
    }
    if(name==="Elowen illuminated amber book"){
      m.material.emissiveIntensity=.30;
      m.material.emissiveColor=new Color3(.34,.13,.025);
    }
  }
  const gold=material("Elowen | filigree","#b99045",.5,.15);
  gold.emissiveColor=new Color3(.13,.065,.012);
  const dark=material("Elowen | eyes and braid","#27201e",.94);
  const jade=material("Elowen | embroidered stole","#286566",.94);
  jade.emissiveColor=new Color3(.023,.044,.041);
  const porcelain=material("Elowen | warm features","#ae7857",.9);
  porcelain.emissiveColor=new Color3(.045,.025,.018);
  // Reuse the original baked face geometry, but match the complexion to one color
  // without its old dark baked ambient occlusion multiplying twice.
  for(const m of importedMeshes)if((m.material?.name||"").startsWith("Elowen warm "))m.material=porcelain;
  const groups=new Map();
  function add(mesh,mat,x,y,z,tilt=0){
    mesh.position.set(mentor.x+x,y,mentor.z+z);mesh.rotation.z=tilt;mesh.material=mat;
    if(!groups.has(mat))groups.set(mat,[]);groups.get(mat).push(mesh);
  }
  const bead=(mat,x,y,z,w,h,d,tilt=0)=>add(MeshBuilder.CreateSphere("mentor detail",{segments:6,diameterX:w,diameterY:h,diameterZ:d},scene),mat,x,y,z,tilt);
  const cylinder=(mat,x,y,z,h,top,bottom,tilt=0)=>add(MeshBuilder.CreateCylinder("mentor fabric",{height:h,diameterTop:top,diameterBottom:bottom,tessellation:16},scene),mat,x,y,z,tilt);
  const box=(mat,x,y,z,w,h,d,tilt=0)=>add(MeshBuilder.CreateBox("mentor fabric detail",{width:w,height:h,depth:d},scene),mat,x,y,z,tilt);
  // A single coherent tapered body with rounded shoulder yoke and waist.
  const grounded=mentorDaisAudit.status==="removed";
  const profile=[...(grounded?[[.50,.025],[.53,.14]]:[[.53,.18]]),[.52,.26],[.47,.57],[.39,.89],[.31,1.15],[.32,1.29],[.39,1.46],[.37,1.55],[.25,1.67],[.16,1.70]].map(([radius,y])=>new Vector3(radius,y,0));
  const robe=MeshBuilder.CreateLathe("mentor continuous robe",{shape:profile,tessellation:20,cap:Mesh.CAP_ALL},scene);
  robe.scaling.z=.76;add(robe,jade,0,0,0);
  // Old cap is retained only if the certified removal cannot be proven.
  // Natural robe hem now reaches the ground, without the artificial platform.
  if(!grounded)cylinder(dark,0,.157,0,.064,3.25,3.25);
  bead(porcelain,0,1.82,.055,.24,.35,.25);
  cylinder(gold,0,1.66,.025,.055,.39,.41);
  const hem=MeshBuilder.CreateCylinder("mentor fitted hem",{height:.035,diameterTop:1.05,diameterBottom:1.06,tessellation:20},scene);
  hem.scaling.z=.76;add(hem,gold,0,.215,0);
  for(const side of [-1,1]){
    // Face is the original baked sphere. Only small readable eyes and brows
    // are placed on its approach side; no second face or detached fringe.
    bead(dark,side*.105,2.08,.348,.045,.060,.028);
    bead(dark,side*.107,2.146,.333,.087,.020,.026,-side*.12);
    bead(porcelain,side*.243,1.99,.145,.079,.13,.09);
    bead(gold,side*.255,1.94,.165,.047,.065,.045);
    // Rounded tapered sleeves, cuff and hands (a quiet, neutral pose).
    bead(jade,side*.37,1.42,.015,.26,.65,.30,side*.24);
    if(side<0){
      bead(jade,-.46,1.12,.040,.20,.44,.23,-.14);
      bead(gold,-.47,1.00,.055,.19,.055,.20);
      bead(porcelain,-.49,.92,.070,.15,.19,.17,-.06);
    }else{
      // The original amber field book is on her right, just behind the forearm.
      const arm=MeshBuilder.CreateSphere("mentor bent sleeve",{segments:6,diameterX:.22,diameterY:.41,diameterZ:.23},scene);
      arm.rotation.x=.96;add(arm,jade,.47,1.23,-.16,.08);
      bead(gold,.51,1.16,-.32,.18,.12,.12);
      bead(porcelain,.54,1.17,-.365,.16,.18,.15);
    }
    box(gold,side*.125,1.55,.248,.035,.31,.027,-side*.56);
    // Short, inset ornamental embroidery instead of large floating blobs.
    box(gold,side*.16,.28,.404,.022,.23,.021,-side*.18);
  }
  bead(porcelain,0,2.025,.375,.075,.085,.076);
  bead(dark,0,1.943,.337,.083,.021,.025);
  bead(gold,0,1.49,.279,.16,.19,.053);
  bead(jade,0,1.49,.308,.095,.11,.036);
  const batches=[];
  for(const [mat,parts] of groups){
    const batch=Mesh.MergeMeshes(parts,true);
    batch.name=mat.name;batch.isPickable=false;batch.freezeWorldMatrix();batches.push(batch);
  }
  return batches;
}
preflightGlb("/assets/aurora_academy_courtyard.glb").then(() => SceneLoader.ImportMeshAsync(null, "/assets/", "aurora_academy_courtyard.glb", scene))
  .then(result => {
    // Blender (x,y,height) -> glTF (x,height,-y) -> metadata (x,height,y).
    // Keep the Z reflection but remove the loader's half-turn on the static scene.
    const courtyardRoot = result.meshes.find(mesh => mesh.name === "__root__");
    if (!courtyardRoot) throw new Error("Courtyard import root missing");
    courtyardRoot.rotationQuaternion = null;
    courtyardRoot.rotation.set(0, 0, 0);
    courtyardRoot.scaling.z = -1;
    courtyardRoot.computeWorldMatrix(true);
    const remainingLights = enforceLightBudget();
    if (remainingLights > 3) throw new Error("Imported GLB exceeded the three-light runtime budget: " + remainingLights);
    // Limit every imported material explicitly as a second line of defense
    // against driver-specific light selection during shader compilation.
    scene.materials.forEach(material => {
      if ("maxSimultaneousLights" in material) material.maxSimultaneousLights = 3;
    });
    blockoutMeshes.forEach(mesh => { mesh.visibility = 0; mesh.isPickable = false; });
    result.meshes.forEach(mesh => {
      if (mesh.getTotalVertices && mesh.getTotalVertices() > 0) {
        mesh.checkCollisions = false;
        mesh.receiveShadows = useShadowMap;
        if (shadows) shadows.addShadowCaster(mesh);
      }
    });
    // Warm emissive lanterns/windows add depth without an expensive bloom pass.
    const courtyardMaterials = new Set(result.meshes.map(m => m.material).filter(Boolean));
    courtyardMaterials.forEach(material => {
      const name = (material.name || "").toLowerCase();
      if (/snow|ice|frost|winter/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.22, 0.31, 0.24);
        material.roughness = 0.94;
      }
      if (/ground|grass|terrain|moss/i.test(name) && "albedoColor" in material) {
        material.albedoColor = material.albedoTexture ? new Color3(0.72, 0.80, 0.68) : new Color3(0.34, 0.47, 0.31);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.035, 0.055, 0.03);
      } else if (/path|paving|walkway|slate/i.test(name) && "albedoColor" in material) {
        material.albedoColor = material.albedoTexture ? new Color3(0.82, 0.85, 0.87) : new Color3(0.44, 0.50, 0.53);
      } else if (/academy stone|facade|limestone|academy wall/i.test(name) && "albedoColor" in material) {
        material.albedoColor = material.albedoTexture ? new Color3(0.86, 0.86, 0.80) : new Color3(0.58, 0.61, 0.57);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.055, 0.06, 0.05);
      }
      if (/pine|evergreen|conifer/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.08, 0.19, 0.14);
      } else if (/leaf|foliage|canopy|deciduous|autumn/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.68, 0.39, 0.13);
      }
      if (/medallion|emblem|crest/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.10, 0.54, 0.55);
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.52, 0.34, 0.10);
      }
      if (/coat|robe|jacket|uniform|mantle|student.?cloth/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.12, 0.43, 0.45);
      } else if (/scarf|gold|trim|collar/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.78, 0.55, 0.22);
      } else if (/hair/i.test(name) && "albedoColor" in material) {
        material.albedoColor = new Color3(0.48, 0.24, 0.14);
      }
      if (name.includes("lantern") || name.includes("glowing core") || /amber.*(glass|light|glow)|emissive/.test(name)) {
        if ("emissiveColor" in material) material.emissiveColor = new Color3(0.95, 0.43, 0.12);
      }
      const calibration=calibrateCourtyardSurface(material);
      if(calibration)courtyardSurfaceCalibration.push(calibration);
    });
    const glass=result.meshes.find(m=>m.material?.name==="Amber window glass");
    lanternGlass=mountLanternGlass(glass,scene,litLanterns);
    console.info("AURORA_COURTYARD_LANTERN_GLASS",lanternGlass?.stats()??"unverified");
    console.info("AURORA_COURTYARD_SURFACE_CALIBRATION",JSON.stringify(courtyardSurfaceCalibration));
    // Details on the approach side of the baked teacher. Keep her original
    // silhouette and interaction anchor. Merge matching pieces into static batches.
    const details = addMentorDetails(result.meshes);
    details.push(...makeCourtyardFacade(scene));
    courtExterior=makeCastleExterior(scene,{sector:"court"});
    details.push(...courtExterior.batches);
    gardenGateway=makeGardenGateway(scene);details.push(gardenGateway.batch);
    outdoorRoot = courtyardRoot;
    outdoorDetails = details;
    outdoorResearch=mountResearchGlyphs(scene,null,"court");
    outdoorResearch.refresh(narrativeProgress.research);
    applyResearchNight();
    outdoorResearch.root.setEnabled(!hasLocalSector());
    if (hasLocalSector()) showRoom(inside,gardenActive,residenceHouse,corujalActive?CORUJAL_ID:academicId,cloisterActive,ceremonyActive,districtId);
    contact.setEnabled(true);
    const staticMeshes = result.meshes.filter(mesh => !mesh.isDisposed?.() && mesh.getTotalVertices?.() > 0).concat(details);
    // Courtyard geometry never moves after import. Freeze static transforms and
    // PBR material state once, instead of recalculating them every render frame.
    for (const mesh of staticMeshes) {
      mesh.computeWorldMatrix(true);
      mesh.freezeWorldMatrix();
      courtyardStaticMeshesFrozen++;
    }
    const staticMaterials = new Set(staticMeshes.map(mesh => mesh.material).filter(Boolean));
    for (const staticMaterial of staticMaterials) staticMaterial.freeze();
    courtyardStaticMaterialsFrozen = staticMaterials.size;
    courtyardTriangles = staticMeshes.reduce((sum, mesh) => sum + Math.round((mesh.getTotalIndices?.() || mesh.getIndices?.()?.length || 0) / 3), 0);
    courtyardDrawCalls = staticMeshes.reduce((sum, mesh) => sum + Math.max(1, mesh.subMeshes?.length || 0), 0);
    // The original courtyard static gate above is unchanged. The new south
    // landscape has its own streamed chunk budgets and explicit full disposal.
    arrivalExtension=createArrivalExtensionController(scene,{groundTexture:mats.grass.albedoTexture});
    arrivalExtension.update(!hasLocalSector(),player.position.z);
    courtyardLoaded = true;
    refreshAssetStatus();
    if(postCeremonyArrivalPending&&!playerVitals.recovery)startAfterCourtyardCutscene();
  })
  .catch(error => reportGlbFailure(error, "/assets/aurora_academy_courtyard.glb", "Falha ao carregar o cenário GLB (aurora_academy_courtyard.glb)"));

preflightGlb("/assets/aurora_protagonist_rig.glb").then(() => SceneLoader.ImportMeshAsync(null, "/assets/", "aurora_protagonist_rig.glb", scene))
  .then(result => {
    const characterRoot = result.transformNodes?.find(node => node.name === "Aurora Student | Rig");
    if (!characterRoot) throw new Error("Armature root not found in protagonist GLB");
    protagonistIdleGroup = result.animationGroups?.find(group => group.name === "Idle") || null;
    protagonistWalkGroup = result.animationGroups?.find(group => group.name === "Walk") || null;
    protagonistCastGroup = result.animationGroups?.find(group => group.name === "CastLume") || null;
    if (!protagonistIdleGroup || !protagonistWalkGroup || !protagonistCastGroup) throw new Error("Protagonist GLB missing Idle/Walk/CastLume clips");
    if (!result.meshes.some(mesh => mesh.getTotalVertices?.() > 0)) throw new Error("Protagonist GLB imported without geometry");
    window.__auroraWalkCycle = protagonistWalkGroup;
    window.__auroraAnimations = { Idle: protagonistIdleGroup, Walk: protagonistWalkGroup, CastLume: protagonistCastGroup };
    characterRoot.parent = player;
    characterRoot.position.set(0, 0, 0);
    characterRoot.rotationQuaternion = null;
    noseMesh = result.meshes.find(m => m.name === "Student nose");
    headMesh = result.meshes.find(m => m.name === "Student clean stylized face");
    if (!noseMesh || !headMesh) throw new Error("Missing face geometry in student rig");
    // Reparenting removes the glTF import conversion. The nose is already on +Z.
    characterRoot.rotation.y = 0;
    protagonistRoot = characterRoot;
    lumenHand=result.transformNodes?.find(node=>node.name==="hand.R") ||
      result.skeletons?.[0]?.bones?.find(bone=>bone.name==="hand.R")?.getTransformNode?.() || null;
    const characterMeshes = result.meshes.filter(mesh => mesh.getTotalVertices?.() > 0 && mesh.getBoundingInfo);
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const beforeBounds = characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox);
    const minY = Math.min(...beforeBounds.map(bounds => bounds.minimumWorld.y));
    const maxY = Math.max(...beforeBounds.map(bounds => bounds.maximumWorld.y));
    const sourceHeight = maxY - minY;
    if (!Number.isFinite(sourceHeight) || sourceHeight < 0.5) throw new Error("Protagonist GLB has invalid world bounds: " + sourceHeight);
    const uniformScale = 2.15 / sourceHeight;
    characterRoot.scaling.setAll(uniformScale);
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const scaledMinY = Math.min(...characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox.minimumWorld.y));
    characterRoot.position.y -= scaledMinY - player.position.y;
    characterRoot.computeWorldMatrix(true);
    characterMeshes.forEach(mesh => mesh.computeWorldMatrix(true));
    const finalBounds = characterMeshes.map(mesh => mesh.getBoundingInfo().boundingBox);
    const worldMin = new Vector3(
      Math.min(...finalBounds.map(b => b.minimumWorld.x)),
      Math.min(...finalBounds.map(b => b.minimumWorld.y)),
      Math.min(...finalBounds.map(b => b.minimumWorld.z))
    );
    const worldMax = new Vector3(
      Math.max(...finalBounds.map(b => b.maximumWorld.x)),
      Math.max(...finalBounds.map(b => b.maximumWorld.y)),
      Math.max(...finalBounds.map(b => b.maximumWorld.z))
    );
    const viewWidth = engine.getRenderWidth(), viewHeight = engine.getRenderHeight();
    const screenViewport = camera.viewport.toGlobal(viewWidth, viewHeight);
    const worldCorners = [
      new Vector3(worldMin.x, worldMin.y, worldMin.z), new Vector3(worldMin.x, worldMin.y, worldMax.z),
      new Vector3(worldMin.x, worldMax.y, worldMin.z), new Vector3(worldMin.x, worldMax.y, worldMax.z),
      new Vector3(worldMax.x, worldMin.y, worldMin.z), new Vector3(worldMax.x, worldMin.y, worldMax.z),
      new Vector3(worldMax.x, worldMax.y, worldMin.z), new Vector3(worldMax.x, worldMax.y, worldMax.z)
    ];
    const screenCorners = worldCorners.map(point => Vector3.Project(point, Matrix.Identity(), scene.getTransformMatrix(), screenViewport));
    window.__auroraCharacterInfo = {
      sourceHeight, uniformScale,
      worldMin: { x: worldMin.x, y: worldMin.y, z: worldMin.z },
      worldMax: { x: worldMax.x, y: worldMax.y, z: worldMax.z },
      screenBounds: {
        minX: Math.min(...screenCorners.map(point => point.x)) / viewWidth,
        maxX: Math.max(...screenCorners.map(point => point.x)) / viewWidth,
        minY: Math.min(...screenCorners.map(point => point.y)) / viewHeight,
        maxY: Math.max(...screenCorners.map(point => point.y)) / viewHeight
      },
      facingYaw: characterRoot.rotation.y,
      cameraTarget: { x: camera.target.x, y: camera.target.y, z: camera.target.z },
      cameraRadius: camera.radius
    };
    result.meshes.forEach(mesh => {
      mesh.checkCollisions = false;
      mesh.receiveShadows = useShadowMap;
      mesh.isPickable = false;
    });
    mountStudentMotion(scene,player,result.transformNodes,{walk:protagonistWalkGroup,idle:protagonistIdleGroup,cast:protagonistCastGroup,gesture:bend=>lumenFx?.pose?.(bend)},window.matchMedia("(prefers-reduced-motion: reduce)"));
    residencePoseRig=createResidencePoseRig({root:characterRoot,player,nodes:result.transformNodes||[],groups:{idle:protagonistIdleGroup,walk:protagonistWalkGroup,cast:protagonistCastGroup}});
    protagonistLoaded = true;
    if (protagonistIdleGroup) protagonistIdleGroup.start(true);
    refreshAssetStatus();
  })
  .catch(error => reportGlbFailure(error, "/assets/aurora_protagonist_rig.glb", "Falha ao carregar o personagem GLB (aurora_protagonist_rig.glb)"));

function setQuality(mode) {
  // Software WebGL (CI/headless and unsupported GPU fallback) cannot sustain
  // the desktop shadow pipeline. Auto-select the low-cost path there rather
  // than reporting an unusable frame rate; real Intel/AMD/NVIDIA GPUs retain
  // the balanced desktop preset and the user can still override it manually.
  const gl = engine._gl;
  detectedRendererName = (() => {
    try {
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "") : "";
    } catch { return ""; }
  })();
  softwareRendererDetected = softwareRendererHint || /swiftshader|llvmpipe|software rasterizer/i.test(detectedRendererName);
  // The reference PC uses Intel UHD 620 (8th-gen i5). Start it on the
  // genuinely low-cost path instead of making the user endure 0–3 FPS first.
  integratedGpuDetected = isLowHeadroomRenderer(detectedRendererName);
  // Safari/WebKit may hide WEBGL_debug_renderer_info. Unknown renderer means
  // start conservatively; the user can still raise quality explicitly.
  rendererInfoUnavailable = !detectedRendererName || /WebKit WebGL|unknown/i.test(detectedRendererName);
  const selected = renderPolicy(mode).preset;
  const preset = DPR_CAPS[selected] ? selected : "balanced";
  activeQualityPreset = preset;
  syncMagicLightPolicy();
  applyRenderScale(mode);
  scene.shadowsEnabled = useShadowMap && preset !== "low" && Boolean(shadows);
  scene.fogMode = preset === "low" || hasLocalSector() ? Scene.FOGMODE_NONE : Scene.FOGMODE_EXP2;
  const particleScale = preset === "low" ? 0 : (preset === "balanced" ? 0.65 : 1);
  autumnLeaves.emitRate = Math.round(8 * particleScale);
  warmFireflies.emitRate = Math.round(2 * particleScale);
  if (preset === "low") {
    // Low is a real GPU-saving preset, not only a resolution change:
    // disable particle passes and tone mapping while preserving gameplay.
    autumnLeaves.stop();
    warmFireflies.stop();
    scene.imageProcessingConfiguration.isEnabled = false;
  } else {
    if(!hasLocalSector()){autumnLeaves.start();warmFireflies.start();}
    scene.imageProcessingConfiguration.isEnabled = true;
  }
  if (qualityStatus) qualityStatus.textContent =
    preset === "low" ? "Baixa" : (preset === "balanced" ? "Equilibrada" : "Alta");
}
rendererReady = true;
setQuality(pendingQuality);

let resizeQueued = false;
function resizeRenderer() {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(() => {
    resizeQueued = false;
    if (engine.isDisposed) return;
    engine.resize();
    setOrtho();
  });
}
window.addEventListener("resize", resizeRenderer, { passive: true });
window.addEventListener("orientationchange", resizeRenderer, { passive: true });
window.visualViewport?.addEventListener("resize", resizeRenderer, { passive: true });

// The lesson dialog is a full modal: rendering the 3D scene behind its
// backdrop only burns GPU/CPU (on software WebGL it starves the very taps
// and traces the lesson needs). Freeze the canvas while it is open; the
// scene resumes untouched on close. Other dialogs that show the world
// (practice, demos) keep rendering.
let lessonDialogEl = null;
const renderFrame = () => {
  if (document.hidden || engine.isDisposed) return;
  lessonDialogEl ??= document.getElementById("lessonDialog");
  if(lessonDialogEl?.open&&(!seatedClass||lessonDialogEl.classList.contains("gesture-active")))return;
  try { scene.render(); }
  catch (error) { window.__auroraRenderError = String(error?.stack || error); setFatalError(error, "Falha durante a renderização do cenário"); }
};
engine.runRenderLoop(renderFrame);
document.addEventListener("visibilitychange", () => {
  if (document.hidden){if(experimentalMagicPool.length)clearMagicLightPool(experimentalMagicPool);engine.stopRenderLoop(renderFrame);}
  else engine.runRenderLoop(renderFrame);
});
setStatus("Piloto técnico Babylon.js · WASD/setas ou controles táteis · progresso salvo automaticamente. Arte final e testes em dispositivos reais ainda pendentes.");
