import {AERIAL_BRIDGE_ID} from "./aerial-bridge-geometry.js";
import {aerialBridgeById,aerialBridgePlan,canRestoreAerialBridge,isPhysicalAerialBridge} from "./aerial-bridge.js";
import {runicFinalRecordsAuthorized} from "./year1-runic-exam.js";
import {herbologyLateCoherent} from "./year1-herbology-exam.js";
import {potionLateGate,hasPotionLateProgress} from "./potion-late-lessons.js";
import {potionExamGrade} from "./year1-potion-exam.js";
import {historyS2Coherent} from "./year1-history-exam.js";
import {defenseS2Authorized} from "./year1-defense-exam.js";
import {rhythmS2RecordsAuthorized} from "./year1-rhythm-exam.js";
import {astronomyS2Coherent} from "./year1-astronomy-exam.js";
import {creatureS2Authorized} from "./year1-creature-exam.js";
import {transfigurationS2RecordsAuthorized} from "./year1-transfiguration-exam.js";
import {magicWorkshopAuthorized} from "./magic-workshop.js";
import {runicWorkshopAuthorized} from "./runic-workshop.js";
import {detentionCoherent} from "./detention.js";
import {validPlayerName} from "./player-profile.js";
import {creatureStudyAuthorized} from "./creature-study.js";
import {validPortableRecovery} from "./lote8-health-recovery.js";
import {visualRhythmAuthorized} from "./visual-rhythm-practice.js";
import {historyStudyAuthorized} from "./history-study.js";
import {herbologyPracticeAuthorized} from "./herbology-practice.js";
import {astronomyPracticeAuthorized} from "./astronomy-practice.js";
import {transfigurationPracticeAuthorized} from "./transfiguration-practice.js";
import {defensePracticeAuthorized} from "./defense-practice.js";
import {potionPracticeAuthorized} from "./potion-lab.js";
import {housePortalById} from "./house-portals.js";
import {isAtriumPortableRecordValid,isAtriumReturnValid} from "./lote8-atrium-runtime.js";
import {CORUJAL_ID,CORUJAL_LABEL,corujalPlan,canRestoreCorujalPosition} from "./corujal.js";
import {districtById,districtAuthorized,districtBlocked} from "./outdoor-districts.js";
import {CEREMONY_ID,CEREMONY_LABEL,isCeremonyProgressValid} from "./ceremony-state.js";
import {ceremonyPlan,canRestoreCeremonyPosition} from "./ceremony-room.js";
import {passageThreshold} from "./portrait-passage-state.js";
import {CLOISTER_ID,cloisterPlan,cloisterBlocked,cloisterAuthorized} from "./cloister-court.js";
import {ARRIVAL_EXTENSION_BOUNDS,canRestoreAddedArrivalPosition} from "./arrival-court-plan.js";
import {validBlockMinute} from "./school-day.js";
import {calendarProgressValid} from "./lote8-calendar.js";
import {isSchoolEventSaveValid} from "./school-events.js";
import {isValidTemporusBond} from "./temporus-quest.js";
import {narrativeProgressCoherent,narrativeFacts} from "./narrative-engine.js";
import {isCampaignProgressValid} from "./lote8-campaign.js";
import {validHousingWing} from "./residence-wings.js";
import {isValidLessonProgress} from "./lesson-engine.js";
import {academicById,academicPlan,canRestoreAcademicPosition} from "./academic-sectors.js";
import {academicStateFromSave,isAcademicAccessValid} from "./academic-access.js";
import {plan as hallPlan,blocked as hallBlocked} from "./reception.js";
import {gardenPlan,gardenBlocked,gardenAuthorized} from "./greenhouse-garden.js";
import {residenceById,residencePlan,residenceBlocked,canEnterResidence} from "./house-residence.js";
// A portable save contains only this game's records. Keep a separate recovery copy.
const keys=["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1","aurora-rpg-vitals-v1","aurora.schoolEvents.v1"];
const recovery="aurora.beforeImport.v1";
const invalidRecovery="aurora.beforeImport.invalid.v1";
const format="Aurora.1";
const legacyCourtSaveBounds=Object.freeze({minX:-18,maxX:18,minZ:-33,maxZ:15.5});
function requireValid(ok) {
  if(!ok) throw Error("Cópia incompleta, danificada ou incompatível.");
}
function check(data) {
  requireValid(data?.format===format && Array.isArray(data.records) && data.records.length===keys.length);
  const [pos,story,wallet,hp,school]=data.records;
  requireValid(data.records.every(r=>r===null||r?.version===1));
  const residence=typeof pos?.room==="string"&&pos.room.startsWith("residence-")?residenceById(pos.room):null;
  const academic=academicById(pos?.room),academicState=academicStateFromSave(story,wallet);
  const bounds=isPhysicalAerialBridge(pos?.room)?aerialBridgePlan(pos.room,academicState)?.bounds:pos?.room===CORUJAL_ID?corujalPlan.bounds:pos?.room===CEREMONY_ID?ceremonyPlan.bounds:academic?academicPlan(academic.id,academicState).bounds:residence?residencePlan(residence.id,story?.housingWing).bounds:pos?.room==="garden"?gardenPlan.bounds:pos?.room===CLOISTER_ID?cloisterPlan.bounds:districtById(pos?.room)?districtById(pos.room).plan.bounds:pos?.room==="hall"?hallPlan.bounds:pos?.room==="court"?{...legacyCourtSaveBounds,maxZ:ARRIVAL_EXTENSION_BOUNDS.maxZ}:null;
  requireValid(bounds&&Number.isFinite(pos?.x)&&Number.isFinite(pos.z)&&pos.x>=bounds.minX&&pos.x<=bounds.maxX&&pos.z>=bounds.minZ&&pos.z<=bounds.maxZ);
  if(pos.room==="court"&&pos.z>legacyCourtSaveBounds.maxZ)requireValid(canRestoreAddedArrivalPosition(pos.x,pos.z));
  requireValid(Number.isInteger(story?.questStep)&&story.questStep>=0&&story.questStep<=6&&typeof story.spellUnlocked==="boolean");
  requireValid([null,"Aurora","Raizalta","Brumafria"].includes(story.selectedHouse));
  requireValid(Array.isArray(story.litLanterns)&&story.litLanterns.every(x=>["lantern1","lantern2","lantern3"].includes(x))&&new Set(story.litLanterns).size===story.litLanterns.length);
  requireValid(Number.isInteger(story.registration)&&story.registration>=0&&story.registration<=5);
  requireValid(validPlayerName(story.playerName));
  requireValid(detentionCoherent(story.detentionProgress,story));
  if(story.questStep===6)requireValid(story.selectedHouse&&story.spellUnlocked&&story.litLanterns.length===3);
  if(pos.room==="hall"||story.registration)requireValid(story.questStep===6&&wallet?.cutsceneCompleted===true);
  requireValid(isCeremonyProgressValid(story.ceremonyProgress,story));
  if(story.postCeremonyArrivalPending!==undefined){
    requireValid(typeof story.postCeremonyArrivalPending==="boolean");
    if(story.postCeremonyArrivalPending)requireValid(story.questStep===6&&story.registration===0&&story.ceremonyProgress?.answers?.length===3&&(pos.room==="court"||pos.room==="hall"));
  }
  if(isPhysicalAerialBridge(pos.room))requireValid(canRestoreAerialBridge(pos.room,pos.x,pos.z,academicState));
  if(pos.room===CORUJAL_ID)requireValid(canRestoreCorujalPosition(academicState,pos.x,pos.z));
  if(pos.room===CEREMONY_ID)requireValid(canRestoreCeremonyPosition(story,pos.x,pos.z));
  if(pos.room==="hall"&&passageThreshold(pos.x,pos.z))requireValid(story.narrativeProgress?.portraitPassage?.open===true&&!hallBlocked(pos.x,pos.z,true));
  if(districtById(pos.room))requireValid(districtAuthorized(pos.room,story,wallet)&&!districtBlocked(pos.room,pos.x,pos.z));
  if(pos.room===CLOISTER_ID)requireValid(cloisterAuthorized(story,wallet)&&!cloisterBlocked(pos.x,pos.z));
  if(pos.room==="garden")requireValid(gardenAuthorized(story,wallet)&&!gardenBlocked(pos.x,pos.z));
  requireValid(validHousingWing(story.housingWing));
  // A legacy save has no assignment; private positions must be reached using
  // an explicit first-year assignment after registration in the same house.
  if(story.housingWing!=null)requireValid(gardenAuthorized(story,wallet));
  if(residence)requireValid(pos.room===residence.sector&&gardenAuthorized(story,wallet)&&canEnterResidence(residence.id,{selectedHouse:story.selectedHouse,registration:story.registration})&&!residenceBlocked(residence.id,pos.x,pos.z,story.housingWing));
  if(pos.residencePortalReturn!==undefined)requireValid(Boolean(residence&&housePortalById(pos.residencePortalReturn)?.house===residence.id));
  // Arrival-day closure is optional for old Aurora.1 backups, but may not
  // claim completion before the actually implemented story and matrícula.
  if(story.actionMinute!==undefined)requireValid(Number.isInteger(story.actionBlockIndex)&&story.actionBlockIndex>=0&&story.actionBlockIndex<13&&validBlockMinute(story.actionBlockIndex,story.actionMinute));
  if(story.arrivalDayClosed!==undefined)requireValid(typeof story.arrivalDayClosed==="boolean");
  if(story.arrivalDayClosed||story.calendarProgress!==undefined)requireValid(calendarProgressValid(story.calendarProgress,story,wallet));
  if(story.lessonProgress!==undefined){
    requireValid(isValidLessonProgress(story.lessonProgress));
    requireValid(!hasPotionLateProgress(story.lessonProgress)||potionLateGate(story.actionDay,potionExamGrade(story.narrativeProgress?.semesterPotionExam,narrativeFacts(story,wallet))));
    requireValid(herbologyLateCoherent(story.lessonProgress,story.narrativeProgress?.semesterHerbologyExam,narrativeFacts(story,wallet)));
    requireValid(historyS2Coherent(story.lessonProgress,story.narrativeProgress?.semesterHistoryExam,narrativeFacts(story,wallet)));
    requireValid(rhythmS2RecordsAuthorized(story.lessonProgress,story.narrativeProgress?.semesterRhythmExam,narrativeFacts(story,wallet)));
    requireValid(astronomyS2Coherent(story.lessonProgress,story.narrativeProgress?.semesterAstronomyExam,narrativeFacts(story,wallet)));
    requireValid(runicFinalRecordsAuthorized(story.lessonProgress,story.narrativeProgress?.semesterRunicExam,narrativeFacts(story,wallet)));
    requireValid(transfigurationS2RecordsAuthorized(story.lessonProgress,story.narrativeProgress?.semesterTransfigurationExam,narrativeFacts(story,wallet)));
    if(Object.keys(story.lessonProgress.records).length)requireValid(story.arrivalDayClosed===true);
  }
  if(story.narrativeProgress!==undefined)
    requireValid(narrativeProgressCoherent(story.narrativeProgress,narrativeFacts(story,wallet)));
  if(story.academicAccess!==undefined)requireValid(isAcademicAccessValid(story.academicAccess,{...story,prepared:wallet?.cutsceneCompleted===true,cutsceneCompleted:wallet?.cutsceneCompleted===true}));
  requireValid(creatureS2Authorized(story.lessonProgress,story.narrativeProgress?.semesterCreatureExam,narrativeFacts(story,wallet)));
  if(story.lessonProgress?.creatureStudy)requireValid(creatureStudyAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.magicWorkshop)requireValid(magicWorkshopAuthorized(story.lessonProgress,story.academicAccess?.events,story.narrativeProgress?.spellPractice,story.narrativeProgress?.castleMagic));
  if(story.lessonProgress?.runicWorkshop)requireValid(runicWorkshopAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.visualRhythm)requireValid(visualRhythmAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.historyStudy)requireValid(historyStudyAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.herbologyPractice)requireValid(herbologyPracticeAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.astronomyPractice)requireValid(astronomyPracticeAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.transfigurationPractice)requireValid(transfigurationPracticeAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(story.lessonProgress?.potionPractice)requireValid(potionPracticeAuthorized(story.lessonProgress,story.academicAccess?.events));
  requireValid(defenseS2Authorized(story.lessonProgress,story.narrativeProgress?.semesterDefenseExam,narrativeFacts(story,wallet)));
  if(story.lessonProgress?.defensePractice||story.lessonProgress?.defenseContinuation)requireValid(defensePracticeAuthorized(story.lessonProgress,story.academicAccess?.events));
  if(academic)requireValid(canRestoreAcademicPosition(academic.id,pos.x,pos.z,academicState));
  requireValid(isAtriumPortableRecordValid(pos,academicState)&&isAtriumReturnValid(pos,academicState));
  requireValid(isValidTemporusBond(story,wallet));
  if(wallet)requireValid(Number.isFinite(wallet.studentCoins)&&(wallet.cutsceneCompleted===undefined||typeof wallet.cutsceneCompleted==="boolean")&&Array.isArray(wallet.inventory)&&wallet.inventory.every(item=>typeof item?.id==="string"&&Number.isInteger(item.quantity)&&item.quantity>0));
  if(hp)requireValid(Number.isFinite(hp.hp)&&Number.isFinite(hp.maxHp)&&hp.maxHp>0&&hp.hp>=0&&hp.hp<=hp.maxHp&&validPortableRecovery(hp));
  if(school)requireValid(isSchoolEventSaveValid(school));
  requireValid(isCampaignProgressValid(story.campaignProgress,story,wallet));
  return data;
}
export {check as validatePortableJourney};
function snapshot() {
  return check({format,records:keys.map(k=>JSON.parse(localStorage.getItem(k)||"null"))});
}
function rawRecords(){return keys.map(k=>localStorage.getItem(k));}
function restoreRaw(records){keys.forEach((key,i)=>records[i]===null?localStorage.removeItem(key):localStorage.setItem(key,records[i]));}
function write(data) {
  keys.forEach((key,i)=>data.records[i]===null?localStorage.removeItem(key):localStorage.setItem(key,JSON.stringify(data.records[i])));
}
function summary(data) {
  const [p,s]=data.records;
  return (s.selectedHouse||"Sem casa")+" · "+(isPhysicalAerialBridge(p.room)?aerialBridgeById(p.room).label:p.room===CORUJAL_ID?CORUJAL_LABEL:p.room===CEREMONY_ID?CEREMONY_LABEL:academicById(p.room)?.label??residenceById(p.room)?.name??districtById(p.room)?.label??(p.room===CLOISTER_ID?"Claustro dos Arcos":p.room==="garden"?"Jardins":p.room==="hall"?"Térreo":"Pátio"))+" · Jornada "+s.questStep+"/6 · Matrícula "+s.registration+"/5";
}
export function mountJourney({flush,freeze}) {
  const el=id=>document.getElementById(id);
  const modal=el("journey"),report=el("saveReport");
  const validity=document.createElement("p");validity.id="saveValidity";validity.setAttribute("role","status");el("currentSave").after(validity);
  function refresh(){
    // A broken current save must not hide an older valid recovery.
    el("undoSave").hidden=!localStorage.getItem(recovery);
    el("currentSave").textContent="";
    validity.textContent="Validando a cópia local…";
    let current;try{flush();current=snapshot();}catch(error){validity.textContent="Não foi possível validar a partida local. Verifique uma cópia ou a recuperação anterior.";throw error;}
    el("currentSave").textContent=summary(current);
    validity.textContent="Cópia local validada · "+new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});
    return current;
  }
  function restore(data){
    check(data);
    const original=rawRecords();
    let current=null,rollback=original;
    try{current=refresh();rollback=rawRecords();}catch{}
    const message=current?"A partida atual ficará guardada em Restaurar anterior.":"A partida local está incompleta. Os dados originais serão preservados separadamente antes de carregar esta cópia válida.";
    if(!window.confirm("Carregar esta partida?\n"+summary(data)+"\n"+message))return;
    // Never replace an older valid recovery copy with corrupt data. If this
    // preservation fails (quota/storage disabled), stop before writing the save.
    if(current)localStorage.setItem(recovery,JSON.stringify(current));
    else localStorage.setItem(invalidRecovery,JSON.stringify({format,raw:original}));
    freeze(true);
    try {write(data);requireValid(JSON.stringify(snapshot().records)===JSON.stringify(data.records));}
    catch(err){try{restoreRaw(rollback);}finally{freeze(false);}throw err;}
    location.reload();
  }
  function attempt(action){
    return async()=>{try{await action()}catch(err){report.textContent="Não foi possível concluir. "+err.message}};
  }
  el("journeyButton").onclick=attempt(()=>{
    report.textContent="Salvamento automático neste navegador. Para trocar de aparelho, guarde uma cópia no iCloud Drive ou Google Drive e abra o arquivo no outro aparelho.";
    modal.showModal();refresh();
  });
  el("exportSave").onclick=attempt(()=>{
    const data=refresh();
    const link=document.createElement("a");
    link.download="Aurora-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    report.textContent="Download solicitado. Confira o arquivo em Downloads e guarde-o no Drive. Faça uma nova cópia após avançar.";
  });
  el("importSave").onclick=()=>el("saveFile").click();
  el("saveFile").onchange=attempt(async()=>{
    const file=el("saveFile").files[0];el("saveFile").value="";
    if(!file)return;
    requireValid(file.size>0&&file.size<=524288);
    const raw=await file.text();
    let data;
    try{data=JSON.parse(raw)}catch{throw Error("Arquivo inválido. A partida atual foi mantida.")}
    restore(data);
  });
  el("undoSave").onclick=attempt(()=>restore(JSON.parse(localStorage.getItem(recovery))));
}
