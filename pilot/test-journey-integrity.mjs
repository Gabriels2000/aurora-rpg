import {MAINTENANCE_SECTOR,MAINTENANCE_ROOM,MAINTENANCE_ISSUER,maintenanceLicenseAction,maintenanceLicenseEligible} from "./src/maintenance-license.js";
import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import assert from "node:assert/strict";
import {writeFileSync} from "node:fs";
import {validatePortableJourney} from "./src/journey.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {RESEARCH_RUNES,emptyResearch} from "./src/research-engine.js";
import {TRANSLATION_SEQUENCE} from "./src/rune-translation.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {FOUNDATION_LESSONS,FOUNDATION_QUESTIONS} from "./src/foundation-assessment.js";
import {emptyNarrativeProgress,normalizeNarrativeProgress,narrativeFacts,applyBotanyAction,applyHistoryInvestigationAction,applyRunicReviewAction,applyTranslationAction,applyCastleReviewAction,applyFoundationAssessmentAction,applyPracticeAction,applyContactAction,applyFieldNotesAction,narrativeView} from "./src/narrative-engine.js";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked,canRestoreAcademicPosition} from "./src/academic-sectors.js";
import {createSchoolEventEngine,isSchoolEventSaveValid} from "./src/school-events.js";
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1}]};
const pos=(room,x,z)=>({version:1,room,x,z});
const backup=(location,story,economy=wallet,school=null)=>({format:"Aurora.1",records:[location,story,economy,{version:1,hp:76,maxHp:100},school]});
let valid=0,invalid=0;
function accepts(name,data){assert.deepEqual(validatePortableJourney(structuredClone(data)),data,name);valid++;}
function rejects(name,data){assert.throws(()=>validatePortableJourney(structuredClone(data)),/incompatível/,name);invalid++;}
const legacy={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]};
accepts("old courtyard",backup(pos("court",0,10),legacy,null));
const legacyHall={...base};delete legacyHall.arrivalDayClosed;delete legacyHall.actionDay;delete legacyHall.actionBlockIndex;
accepts("legacy hall with no new fields",backup(pos("hall",0,-12.1),legacyHall));
const arrivalPending={...legacyHall,registration:0,ceremonyProgress:{version:1,answers:["explore","experiment","knowledge"]},postCeremonyArrivalPending:true};
const unpreparedWallet={version:1,studentCoins:0,cutsceneCompleted:false,inventory:[]};
accepts("pending ceremony arrival before preparation",backup(pos("court",0,-9.35),arrivalPending,unpreparedWallet));
accepts("pending ceremony arrival after preparation",backup(pos("hall",0,-12.1),arrivalPending));
rejects("pending arrival cannot open hall before preparation",backup(pos("hall",0,-12.1),arrivalPending,unpreparedWallet));
rejects("pending arrival cannot grant registration",backup(pos("court",0,-9.35),{...arrivalPending,registration:1}));
rejects("pending arrival requires three valid answers",backup(pos("court",0,-9.35),{...arrivalPending,ceremonyProgress:{version:1,answers:["explore"]}}));
rejects("pending arrival must be boolean",backup(pos("court",0,-9.35),{...arrivalPending,postCeremonyArrivalPending:"true"}));

accepts("expanded hall wings",backup(pos("hall",26.1,-51.4),legacyHall));
accepts("legacy room before assignment",backup(pos("residence-aurora",0,-6.75),legacyHall));
const privateState={...base,housingWing:"masculina",temporusBonded:true};
accepts("private dorm assignment",backup(pos("residence-aurora",14.3,2.02),privateState));
rejects("opposite dorm wing",backup(pos("residence-aurora",-14.3,2.02),privateState));
rejects("another house",backup(pos("residence-brumafria",14.3,2.02),privateState));
rejects("unassigned private wing",backup(pos("residence-aurora",14.3,2.02),{...base,housingWing:null}));
rejects("housing before matriculation",backup(pos("court",0,10),{...legacy,housingWing:"masculina"},null));
accepts("garden and pet",backup(pos("garden",0,5.25),privateState));
rejects("garden before matriculation",backup(pos("garden",0,5.25),legacy,null));
rejects("pet before enrollment",backup(pos("court",0,10),{...legacy,temporusBonded:true},null));
rejects("invalid pet flag",backup(pos("court",0,10),{...base,temporusBonded:"true"}));
let access=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){
 const a=grantAcademicAccess(access,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});
 assert(a.changed);access=a.progress;
}
const storyWithAccess={...base,academicAccess:access};
accepts("floor2 auto permission legacy",backup(pos("academic-floor-2",0,5.9),base));
accepts("authorized floor4",backup(pos("academic-floor-4",0,5.9),storyWithAccess));
rejects("forged floor4 access",backup(pos("academic-floor-4",0,5.9),base));
rejects("forged permanent room",backup(pos("academic-floor-4",0,5.9),{...storyWithAccess,academicAccess:{...access,permanent:[...access.permanent,"sala_de_magia_ii"]}}));
rejects("locked center with legitimate grant",backup(pos("academic-floor-4",12.15,-21.8),storyWithAccess));
rejects("forged lesson10 without ancestors",backup(pos("court",0,10),{...base,lessonProgress:{version:1,records:{y1_magia_10:{stage:8,step:0,mistakes:0}}}}));
let progress=emptyLessonProgress();
for(const l of LESSONS.filter(l=>(l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15)||["y1_historia_01","y1_herbologia_01","y1_caligrafia_runica_01"].includes(l.id))){
 for(const stage of l.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const r=applyLessonAction(progress,l.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed,l.id);progress=r.progress;
 }
}
const guardian={accepted:true,reported:true};
const gathered={...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true};
const preNight={...storyWithAccess,lessonProgress:progress,narrativeProgress:{version:1,guardian,research:gathered}};
accepts("ten runes before night",backup(pos("court",0,-8.4),preNight));
accepts("internal minute offset within the morning",backup(pos("court",0,-8.4),{...preNight,actionMinute:17}));
rejects("minute offset cannot advance another block",backup(pos("court",0,-8.4),{...preNight,actionMinute:45}));
rejects("clock minute malformed",backup(pos("court",0,-8.4),{...preNight,actionMinute:"21:00"}));
const night={...preNight,actionBlockIndex:12,narrativeProgress:{version:1,guardian,research:{...gathered,night:"authorized"}}};
accepts("authorized night, seal still closed",backup(pos("court",0,-8.4),night));
rejects("fake night time without authorization",backup(pos("court",0,-8.4),{...preNight,actionBlockIndex:12}));
rejects("night authorization inconsistent time",backup(pos("court",0,-8.4),{...night,actionBlockIndex:0}));
const sealed={...night,narrativeProgress:{version:1,guardian,research:{...gathered,night:"observed",seal:true}}};
const state=academicStateFromSave(sealed,wallet);
const room=academicPlan("academic-basement",state).rooms.find(r=>r.id==="camara_da_primeira_luz");
assert(!room.locked);
const point=[[room.x,room.z],[room.x+1,room.z],[room.x,room.z+1]].find(([x,z])=>!academicBlocked("academic-basement",x,z,state));
assert(point);
accepts("first seal legitimate room",backup(pos("academic-basement",...point),sealed));
// Real chapter 5 progression must preserve existing saves and never grant a
// seal, new room, or mastery when an interaction is performed out of order.
const herb2=LESSONS.find(l=>l.id==="y1_herbologia_02");
let botanyLessons=progress;
for(const stage of herb2.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
 const result=applyLessonAction(botanyLessons,herb2.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(result.ok);botanyLessons=result.progress;
}
const botanist={...sealed,lessonProgress:botanyLessons},botanyFacts=narrativeFacts(botanist,wallet);
const noHerbFacts=narrativeFacts(sealed,wallet);
const fieldWallet={...wallet,inventory:[...wallet.inventory,{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
const fieldFacts=narrativeFacts(botanist,fieldWallet);let field=botanist.narrativeProgress;
let cat=applyFieldNotesAction(field,fieldFacts,{type:"catalog",room:"hall",actor:"portrait",choice:"sources"});assert(cat.changed);field=cat.progress;
accepts("legitimate catalogue with both pages",backup(pos("hall",0,-12.1),{...botanist,narrativeProgress:field},fieldWallet));
rejects("catalogue missing architects page",backup(pos("hall",0,-12.1),{...botanist,narrativeProgress:field},wallet));
for(const id of ["greenhouse-2","greenhouse-3","greenhouse-1"]){const r=applyFieldNotesAction(field,fieldFacts,{type:"observe",room:"garden",actor:id});assert(r.changed);field=r.progress;}
assert.equal(narrativeView(field,fieldFacts).chapters[4].side[1].status,"complete");
accepts("legitimate optional route",backup(pos("garden",0,-2.1),{...botanist,narrativeProgress:field},fieldWallet));
rejects("forged optional route without herbology",backup(pos("garden",0,-2.1),{...sealed,narrativeProgress:field},fieldWallet));
rejects("duplicate field record",backup(pos("garden",0,-2.1),{...botanist,narrativeProgress:{...field,fieldNotes:{...field.fieldNotes,greenhouses:["greenhouse-1","greenhouse-1"]}}},fieldWallet));
assert.deepEqual(normalizeNarrativeProgress(field,narrativeFacts(botanist,wallet)).research,field.research);
assert.equal(normalizeNarrativeProgress(field,narrativeFacts(botanist,wallet)).fieldNotes.catalog,false);
assert.equal(normalizeNarrativeProgress(field,narrativeFacts(botanist,wallet)).fieldNotes.greenhouses.length,3);

let botany=sealed.narrativeProgress;
assert.equal(narrativeView(botany,botanyFacts).current.id,"y1_ch05");
assert(!applyBotanyAction(botany,noHerbFacts,{room:"garden",actor:"greenhouse-2",type:"answer",choice:"visible-parts"}).changed);
assert(!applyBotanyAction(botany,botanyFacts,{room:"court",actor:"greenhouse-2",type:"answer",choice:"visible-parts"}).handled);
assert(!applyBotanyAction(botany,botanyFacts,{room:"garden",actor:"greenhouse-3",type:"answer",choice:"compare-visible"}).changed);
assert(!applyBotanyAction(botany,botanyFacts,{room:"garden",actor:"greenhouse-2",type:"answer",choice:"harvest"}).changed);
const path=[["greenhouse-2","visible-parts"],["greenhouse-3","compare-visible"],["greenhouse-2","verified-context"]];
for(const [actor,choice] of path){
 const r=applyBotanyAction(botany,botanyFacts,{room:"garden",actor,type:"answer",choice});assert(r.changed);
 botany=r.progress;assert.deepEqual(botany.research,sealed.narrativeProgress.research);
 accepts("botany staged evidence "+choice,backup(pos("garden",0,-2.1),{...botanist,narrativeProgress:botany}));
 assert.deepEqual(normalizeNarrativeProgress(botany,botanyFacts),botany);
}
assert.equal(narrativeView(botany,botanyFacts).chapters[4].status,"complete");
assert.equal(narrativeView(botany,botanyFacts).botanyNotes.length,3);
assert.equal(narrativeView(botany,botanyFacts).current.id,"y1_ch06");
assert(!applyBotanyAction(botany,botanyFacts,{room:"garden",actor:"greenhouse-2",type:"answer",choice:"verified-context"}).changed);
rejects("botany forged without second Herbology lesson",backup(pos("garden",0,-2.1),{...sealed,narrativeProgress:botany}));
const invalidBotany={...botany,botany:{version:1,evidence:["verify-syl"]}};
rejects("botany forged by skipping evidence order",backup(pos("garden",0,-2.1),{...botanist,narrativeProgress:invalidBotany}));
assert.deepEqual(normalizeNarrativeProgress(invalidBotany,botanyFacts),sealed.narrativeProgress,"Local recovery must preserve valid prior seal");
const history2=LESSONS.find(l=>l.id==="y1_historia_02");
let historianLessons=botanyLessons;
for(const stage of history2.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
 const result=applyLessonAction(historianLessons,history2.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(result.ok);historianLessons=result.progress;
}
const historian={...botanist,lessonProgress:historianLessons,narrativeProgress:botany};
const twoPages={...wallet,inventory:[...wallet.inventory,{id:"aurora_page_first_architects",quantity:1}]};
const historyFacts=narrativeFacts(historian,twoPages),missingSourceFacts=narrativeFacts(historian,wallet);
let history=botany;
const archivePath=[["academic-floor-6","academic-info-sala_de_estudo_silencioso","index-sources"],["academic-library-mezzanine","academic-info-mezanino_leitura","separate-evidence"],["academic-floor-6","academic-info-biblioteca_central","context-only"]];
assert(!applyHistoryInvestigationAction(sealed.narrativeProgress,historyFacts,{room:archivePath[0][0],actor:archivePath[0][1],type:"answer",choice:archivePath[0][2]}).handled);
assert(!applyHistoryInvestigationAction(history,botanyFacts,{room:archivePath[0][0],actor:archivePath[0][1],type:"answer",choice:archivePath[0][2]}).changed);
assert(!applyHistoryInvestigationAction(history,historyFacts,{room:"court",actor:archivePath[0][1],type:"answer",choice:archivePath[0][2]}).handled);
for(const [index,[room,actor,choice]] of archivePath.entries()){
 if(index===1)assert(!applyHistoryInvestigationAction(history,missingSourceFacts,{room,actor,type:"answer",choice}).changed);
 const r=applyHistoryInvestigationAction(history,historyFacts,{room,actor,type:"answer",choice});assert(r.changed);history=r.progress;
 assert.deepEqual(history.research,sealed.narrativeProgress.research);assert.deepEqual(history.botany,botany.botany);
 accepts("historical source evidence "+choice,backup(pos(room,0,5.9),{...historian,narrativeProgress:history},twoPages));
}
assert.equal(narrativeView(history,historyFacts).chapters[5].status,"complete");
assert.equal(narrativeView(history,historyFacts).current.id,"y1_ch07");
assert.equal(narrativeView(history,historyFacts).historyNotes.length,3);
rejects("historical investigation forged without architects page",backup(pos("academic-floor-6",0,5.9),{...historian,narrativeProgress:history},wallet));
rejects("historical investigation forged with only last evidence",backup(pos("academic-floor-6",0,5.9),{...historian,narrativeProgress:{...history,historyInvestigation:{version:1,evidence:["verify-note"]}}},twoPages));
const brokenHistory={...history,historyInvestigation:{version:1,evidence:["verify-note"]}};
assert.deepEqual(normalizeNarrativeProgress(brokenHistory,historyFacts),botany,"Recovery must retain valid botanical and first-seal records");
let runicLessons=historianLessons;
for(const id of ["y1_caligrafia_runica_02","y1_caligrafia_runica_03"]){
 const l=LESSONS.find(l=>l.id===id);
 for(const stage of l.stages)for(const action of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const outcome=applyLessonAction(runicLessons,l.id,{type:stage.type==="dialogue"?"continue":"select",id:action});assert(outcome.ok);runicLessons=outcome.progress;
 }
}
const runicStory={...historian,lessonProgress:runicLessons,narrativeProgress:history},runicFacts=narrativeFacts(runicStory,twoPages);
let runic=history;
const vor=(type,extra={})=>({room:"hall",actor:"research-vor",type,...extra});
assert(!applyRunicReviewAction(runic,historyFacts,vor("cast",{spell:"lumen"})).handled);
assert(!applyRunicReviewAction(runic,runicFacts,vor("answer",{choice:"vor-context"})).changed);
assert(!applyRunicReviewAction(runic,runicFacts,vor("cast",{spell:"clarus"})).changed);
const lit=applyRunicReviewAction(runic,runicFacts,vor("cast",{spell:"lumen"}));assert(lit.changed);runic=lit.progress;
accepts("Vor review illuminated, no new unlock",backup(pos("hall",25.8,-49.5),{...runicStory,narrativeProgress:runic},twoPages));
assert(!applyRunicReviewAction(runic,runicFacts,vor("answer",{choice:"active-protection"})).changed);
const reviewed=applyRunicReviewAction(runic,runicFacts,vor("answer",{choice:"vor-context"}));assert(reviewed.changed&&reviewed.completed);runic=reviewed.progress;
accepts("Vor review verified",backup(pos("hall",25.8,-49.5),{...runicStory,narrativeProgress:runic},twoPages));
assert.deepEqual(runic.research,sealed.narrativeProgress.research);
assert.equal(narrativeView(runic,runicFacts).chapters[6].status,"complete");assert.equal(narrativeView(runic,runicFacts).current.id,"y1_ch08");
assert(narrativeView(runic,runicFacts).runicReviewNote);
rejects("Vor review forged without lesson Vor",backup(pos("hall",25.8,-49.5),{...historian,narrativeProgress:runic},twoPages));
const forgedReview={...runic,runicReview:{version:1,observed:false,verified:true}};
rejects("Vor review skips actual illumination",backup(pos("hall",25.8,-49.5),{...runicStory,narrativeProgress:forgedReview},twoPages));
assert.deepEqual(normalizeNarrativeProgress(forgedReview,runicFacts),history);
const atRunic=(type,extra={})=>({room:"academic-floor-7",actor:"academic-info-atelie_de_runas_e_artes",type,...extra});
let translated=runic;
assert(!applyTranslationAction(history,runicFacts,atRunic("interact")).handled);
for(const [index,id] of TRANSLATION_SEQUENCE.entries()){
 const prompt=applyTranslationAction(translated,runicFacts,atRunic("interact"));assert(prompt.handled&&prompt.choices.length===3&&prompt.glyph.length>1);
 assert.equal(prompt.glyphIndex,index+1);assert.deepEqual(prompt.glyph,RESEARCH_RUNES.find(r=>r.id===id).strokes);
 const wrong=prompt.choices.find(c=>c.id!==id);assert(!applyTranslationAction(translated,runicFacts,atRunic("answer",{choice:wrong.id})).changed);
 const r=applyTranslationAction(translated,runicFacts,atRunic("answer",{choice:id}));assert(r.changed);translated=r.progress;
 if([0,4,9].includes(index))accepts("rune visual translation step "+(index+1),backup(pos("academic-floor-7",0,5.9),{...runicStory,narrativeProgress:translated},twoPages));
}
assert.equal(narrativeView(translated,runicFacts).chapters[7].status,"complete");assert.equal(narrativeView(translated,runicFacts).current.id,"y1_ch09");
const brokenTranslation={...translated,translation:{version:1,solved:["ignis"]}};
rejects("rune sequence skipped",backup(pos("academic-floor-7",0,5.9),{...runicStory,narrativeProgress:brokenTranslation},twoPages));
assert.deepEqual(normalizeNarrativeProgress(brokenTranslation,runicFacts),runic);
const castlePath=[["academic-basement","academic-info-subsolo_autorizado","corridor"],["academic-basement","research-seal","safe-entry"],["academic-basement","academic-info-altar_dos_oito_selos","one-open"],["court","elowen","confirmed-report"]];
let route=translated;
assert(!applyCastleReviewAction(runic,runicFacts,{room:castlePath[0][0],actor:castlePath[0][1],type:"answer",choice:castlePath[0][2]}).handled);
assert(!applyCastleReviewAction(route,runicFacts,{room:"court",actor:castlePath[0][1],type:"answer",choice:castlePath[0][2]}).handled);
assert(!applyCastleReviewAction(route,runicFacts,{room:castlePath[2][0],actor:castlePath[2][1],type:"answer",choice:castlePath[2][2]}).handled);
let beforeSeal={...translated,research:{...translated.research,seal:false}};
for(const [index,[room,actor,choice]] of castlePath.entries()){
 const r=applyCastleReviewAction(route,runicFacts,{room,actor,type:"answer",choice});assert(r.changed);route=r.progress;
 if(index<2){const before=applyCastleReviewAction(beforeSeal,runicFacts,{room,actor,type:"answer",choice});assert(before.changed);beforeSeal=before.progress;}
 if(index===2)assert(!applyCastleReviewAction(beforeSeal,runicFacts,{room,actor,type:"answer",choice}).handled,"A post-seal review cannot open the altar");
 accepts("castle review evidence "+choice,backup(pos(room,0,room==="court"?10:5.9),{...runicStory,narrativeProgress:route},twoPages));
 assert.deepEqual(route.research,sealed.narrativeProgress.research);
}
assert(narrativeView(route,runicFacts).chapters.slice(8,11).every(ch=>ch.complete));
assert.equal(narrativeView(route,runicFacts).current.id,"y1_ch12");assert.equal(narrativeView(route,runicFacts).castleNotes.length,4);
const badRoute={...route,castleReview:{version:1,evidence:["report-confirmed"]}};
rejects("castle route skipped",backup(pos("court",0,10),{...runicStory,narrativeProgress:badRoute},twoPages));
assert.deepEqual(normalizeNarrativeProgress(badRoute,runicFacts),translated);
// Dedicated Year 1 service license after actual first-seal/review chain.
const issuerState=academicStateFromSave({...runicStory,narrativeProgress:route},twoPages),issuer=academicPlan(MAINTENANCE_ISSUER.room,issuerState).anchors[MAINTENANCE_ISSUER.actor];
assert(Math.hypot(issuer.x-MAINTENANCE_ISSUER.x,issuer.z-MAINTENANCE_ISSUER.z)<1e-8&&issuer.radius===MAINTENANCE_ISSUER.radius);
const action={room:MAINTENANCE_ISSUER.room,actor:MAINTENANCE_ISSUER.actor,position:{x:issuer.x,z:issuer.z},type:"answer",choice:"accept-maintenance-license"};
if(process.env.AURORA_MAINTENANCE_FIXTURE){const fixture=backup(pos(MAINTENANCE_ISSUER.room,issuer.x,issuer.z),{...runicStory,narrativeProgress:route},twoPages);assert.deepEqual(validatePortableJourney(fixture),fixture);writeFileSync(process.env.AURORA_MAINTENANCE_FIXTURE,JSON.stringify(fixture));}
assert(!maintenanceLicenseEligible(translated,runicFacts));assert(!maintenanceLicenseAction(translated,runicFacts,action).changed);
assert(!maintenanceLicenseAction({...route,research:{...route.research,seal:false}},runicFacts,action).changed);
assert(!maintenanceLicenseAction(route,{...runicFacts,accessEvents:[]},action).changed);
assert(!maintenanceLicenseAction(route,runicFacts,{...action,position:{x:0,z:5.9}}).changed);
assert(!maintenanceLicenseAction(route,runicFacts,{...action,room:"court"}).changed);
assert(!maintenanceLicenseAction(route,runicFacts,{...action,choice:"force"}).changed);
assert(maintenanceLicenseAction(route,runicFacts,{...action,type:"interact"}).prompt);
const issued=maintenanceLicenseAction(route,runicFacts,action);assert(issued.changed);
const licensed={...route,maintenanceLicense:issued.record},licensedStory={...runicStory,narrativeProgress:licensed};
assert(!maintenanceLicenseAction(licensed,runicFacts,action).changed);
assert.deepEqual(normalizeNarrativeProgress(licensed,runicFacts),licensed);
assert.deepEqual(normalizeNarrativeProgress({...translated,maintenanceLicense:issued.record},runicFacts),translated);
const openState=academicStateFromSave(licensedStory,twoPages),lockedState=academicStateFromSave({...runicStory,narrativeProgress:route},twoPages),lockedPlan=academicPlan(MAINTENANCE_SECTOR,lockedState),openPlan=academicPlan(MAINTENANCE_SECTOR,openState);
const gate=lockedPlan.doors.find(d=>d.roomId===MAINTENANCE_ROOM),dest=openPlan.rooms.find(r=>r.id===MAINTENANCE_ROOM);assert(gate.locked);assert(!openPlan.doors.find(d=>d.roomId===MAINTENANCE_ROOM).locked);
assert(academicBlocked(MAINTENANCE_SECTOR,gate.x,gate.z,lockedPlan));assert(!academicBlocked(MAINTENANCE_SECTOR,gate.x,gate.z,openPlan));
for(const r of openPlan.rooms.filter(r=>r.id!==MAINTENANCE_ROOM))assert.equal(r.locked,lockedPlan.rooms.find(q=>q.id===r.id).locked);
assert(academicPlan("academic-floor-6",openState).rooms.find(r=>r.id==="broken_seals_archive_section").locked);
assert(academicPlan(MAINTENANCE_SECTOR,{...openState,temporaryRestrictions:[MAINTENANCE_ROOM]}).rooms.find(r=>r.id===MAINTENANCE_ROOM).locked);
assert(academicPlan(MAINTENANCE_SECTOR,{...lockedState,permanentPermissions:[...lockedState.permanentPermissions,MAINTENANCE_ROOM]}).rooms.find(r=>r.id===MAINTENANCE_ROOM).locked);
// Sample a real physical corridor → threshold → room → corridor path, no teleport/menu inside the sector.
const waypoints=[[0,openPlan.entry.z],[0,gate.z],[dest.x,gate.z],[0,gate.z],[0,openPlan.entry.z]];let steps=0;
for(let i=1;i<waypoints.length;i++){const a=waypoints[i-1],b=waypoints[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.10);for(let j=0;j<=n;j++){assert(!academicBlocked(MAINTENANCE_SECTOR,a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,openPlan),`maintenance route ${i}/${j}`);steps++;}}
assert(steps>100);assert(canRestoreAcademicPosition(MAINTENANCE_SECTOR,dest.x,dest.z,openState));assert(!canRestoreAcademicPosition(MAINTENANCE_SECTOR,dest.x,dest.z,lockedState));
accepts("licensed maintenance room legitimate restore",backup(pos(MAINTENANCE_SECTOR,dest.x,dest.z),licensedStory,twoPages));
rejects("maintenance restore before license",backup(pos(MAINTENANCE_SECTOR,dest.x,dest.z),{...runicStory,narrativeProgress:route},twoPages));
rejects("maintenance forged license before completed review",backup(pos(MAINTENANCE_SECTOR,dest.x,dest.z),{...runicStory,narrativeProgress:{...translated,maintenanceLicense:issued.record}},twoPages));
rejects("maintenance forged licence issuer",backup(pos(MAINTENANCE_SECTOR,dest.x,dest.z),{...licensedStory,narrativeProgress:{...licensed,maintenanceLicense:{version:1,issuedBy:"player"}}},twoPages));
console.log("MAINTENANCE_LICENSE_REAL_ROUTE_SAVE_UNRELATED_GATES_PASS",JSON.stringify({steps,sector:MAINTENANCE_SECTOR,room:MAINTENANCE_ROOM,gate:{x:gate.x,z:gate.z},center:{x:dest.x,z:dest.z}}));
const examAction=(type,extra={})=>({room:"academic-floor-2",actor:"academic-info-coordenacao_academica",type,...extra});
assert(!applyFoundationAssessmentAction(route,runicFacts,examAction("interact")).changed);
assert(applyFoundationAssessmentAction(route,runicFacts,examAction("interact")).message.includes("Poções"));
let assessmentLessons=runicLessons;
for(const [id] of FOUNDATION_LESSONS){
 if(assessmentLessons.records[id]?.stage===8)continue;
 const lesson=LESSONS.find(l=>l.id===id);
 for(const stage of lesson.stages)for(const action of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){
  const outcome=applyLessonAction(assessmentLessons,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id:action});assert(outcome.ok);assessmentLessons=outcome.progress;
 }
}
const assessedStory={...runicStory,lessonProgress:assessmentLessons,narrativeProgress:route},examFacts=narrativeFacts(assessedStory,twoPages);
assert(examFacts.foundationAssessmentReady);
let exam=route;
for(const [index,q] of FOUNDATION_QUESTIONS.entries()){
 let prompt=applyFoundationAssessmentAction(exam,examFacts,examAction("interact"));assert(prompt.choices?.length>=3);
 const wrong=q.choices.find(c=>c.id!==q.order[0]);const failure=applyFoundationAssessmentAction(exam,examFacts,examAction("answer",{choice:wrong.id}));
 assert(failure.changed);exam=failure.progress;assert.equal(exam.foundationAssessment.answers.length,index);assert.equal(exam.foundationAssessment.step,0);
 for(const answer of q.order){const attempt=applyFoundationAssessmentAction(exam,examFacts,examAction("answer",{choice:answer}));assert(attempt.changed);exam=attempt.progress;}
 if([0,3,8].includes(index))accepts("partial exam stage "+(index+1),backup(pos("academic-floor-2",0,5.9),{...assessedStory,narrativeProgress:exam},twoPages));
}
assert.equal(exam.foundationAssessment.answers.length,9);assert.equal(exam.foundationAssessment.reported,false);
assert(!applyFoundationAssessmentAction(exam,examFacts,examAction("answer",{choice:"full-year"})).changed);
const report=applyFoundationAssessmentAction(exam,examFacts,examAction("answer",{choice:"foundation-report"}));assert(report.changed&&report.completed);exam=report.progress;
accepts("partial foundations report without year advancement",backup(pos("academic-floor-2",0,5.9),{...assessedStory,narrativeProgress:exam},twoPages));
const year1=narrativeView(exam,examFacts);assert.equal(year1.current.id,"y1_ch12");assert.equal(year1.chapters[11].main[0].status,"complete");assert.equal(year1.chapters[11].main[1].status,"complete");assert.equal(year1.chapters[11].main[2].status,"available");
assert.equal(year1.completedChapters,11);rejects("partial report cannot forge year closure",backup(pos("academic-floor-2",0,5.9),{...assessedStory,narrativeProgress:{...exam,year1Departure:{version:1,records:[{actor:"academic-info-coordenacao_academica",room:"academic-floor-2",day:219},{actor:"director",room:"hall",day:219}]}}},twoPages));assert.deepEqual(exam.research,sealed.narrativeProgress.research);
rejects("partial exam forged before actual academic requirements",backup(pos("academic-floor-2",0,5.9),{...runicStory,narrativeProgress:exam},twoPages));
const badAssessment={...exam,foundationAssessment:{...exam.foundationAssessment,answers:["runic"]}};
rejects("partial exam skipped ordered prerequisites",backup(pos("academic-floor-2",0,5.9),{...assessedStory,narrativeProgress:badAssessment},twoPages));
assert.deepEqual(normalizeNarrativeProgress(badAssessment,examFacts),route);
let practice=exam;
for(const s of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
 const action={type:"cast",actor:s.id,room:"academic-floor-4",spell:s.spell};
 assert(!applyPracticeAction(practice,narrativeFacts(base,wallet),action).changed);
 assert(!applyPracticeAction(practice,examFacts,{...action,room:"court"}).handled);
 assert(!applyPracticeAction(practice,examFacts,{...action,spell:"lumen"}).changed);
 const pending=applyPracticeAction(practice,examFacts,action);assert(pending.challengeRequired&&!pending.changed&&!pending.cast);
 const result=applyPracticeAction(practice,examFacts,{...action,challengeReceipt:earnedPracticeReceipt(s.spell)});assert(result.changed&&result.cast===s.spell);practice=result.progress;
 assert(!applyPracticeAction(practice,examFacts,action).changed);assert.deepEqual(practice.research,exam.research);
 accepts("supervised spell "+s.spell,backup(pos("academic-floor-4",s.approachX,s.z),{...assessedStory,narrativeProgress:practice},twoPages));
}
assert.deepEqual(practice.spellPractice.completed,["ventus","motus","aqua","flamma_minor"]);
const corruptedPractice={...practice,spellPractice:{version:1,completed:["ventus","ventus"]}};
rejects("duplicate spell practice forged",backup(pos("academic-floor-4",0,5.9),{...assessedStory,narrativeProgress:corruptedPractice},twoPages));
assert.deepEqual(normalizeNarrativeProgress(corruptedPractice,examFacts),exam,"Invalid optional practice cannot erase valid assessment or chapter progress");
const social=applyContactAction(practice,examFacts,{type:"meet",room:"hall",personId:"student-lyra"});assert(social.changed);
assert.deepEqual(social.progress.contacts.met,["student-lyra"]);assert.equal(narrativeView(social.progress,examFacts).contacts[0].name,"Lyra Monteverde");
assert(!applyContactAction(social.progress,examFacts,{type:"meet",room:"hall",personId:"student-lyra"}).changed);
assert(!applyContactAction(social.progress,examFacts,{type:"meet",room:"hall",personId:"invented-unavailable"}).changed);
assert(!applyContactAction(social.progress,examFacts,{type:"meet",room:"court",personId:"student-cassian"}).changed);
accepts("real contact independently recorded",backup(pos("hall",0,-40),{...assessedStory,narrativeProgress:social.progress},twoPages));
const forgedContact={...social.progress,contacts:{version:1,met:["invented-unavailable"]}};
rejects("unknown contact",backup(pos("hall",0,-40),{...assessedStory,narrativeProgress:forgedContact},twoPages));
assert.deepEqual(normalizeNarrativeProgress(forgedContact,examFacts),practice,"Invalid contact must not erase legitimate magic or story");







rejects("same room before seal",backup(pos("academic-basement",...point),night));
rejects("seal before observed night",backup(pos("academic-basement",0,5.9),{...sealed,narrativeProgress:{...sealed.narrativeProgress,research:{...sealed.narrativeProgress.research,night:"authorized"}}}));
const broken={...sealed,academicAccess:{...access,permanent:[]}};
assert(!academicStateFromSave(broken,wallet).seals.includes(1),"raw event names cannot open seal without checked academic grants");
rejects("seal with forged academic access",backup(pos("academic-basement",0,5.9),broken));
const noRunic=structuredClone(sealed);delete noRunic.lessonProgress.records.y1_caligrafia_runica_01;
rejects("seal without runic foundation",backup(pos("academic-basement",0,5.9),noRunic));
const noClarus=structuredClone(sealed);delete noClarus.lessonProgress.records.y1_magia_09;
rejects("seal with broken Clarus chain",backup(pos("academic-basement",0,5.9),noClarus));
rejects("seal without guardian evidence",backup(pos("academic-basement",0,5.9),sealed,{...wallet,inventory:[]}));
rejects("portable malformed unrelated lesson still rejected",backup(pos("academic-basement",...point),{...sealed,lessonProgress:{version:1,records:{...sealed.lessonProgress.records,y1_pocoes_01:{stage:99,step:0,mistakes:0}}}}));
// The legacy physical-practice format contained completed lesson stages
// but no physical receipt or sector authorization. Preserve that exact legacy
// fixture; the new receipt WITH absent authorization must remain rejected.
const legacyGuardianLessons=structuredClone(progress);
delete legacyGuardianLessons.herbologyPractice;
delete legacyGuardianLessons.historyStudy;
delete legacyGuardianLessons.creatureStudy;
accepts("legacy guardian report without research field",backup(pos("hall",0,-12.1),{...base,lessonProgress:legacyGuardianLessons,narrativeProgress:{version:1,guardian}}));
rejects("new history study receipt without legitimate academic orientation",backup(pos("hall",0,-12.1),{...base,lessonProgress:{...legacyGuardianLessons,historyStudy:progress.historyStudy},narrativeProgress:{version:1,guardian}}));
rejects("new herbology practice receipt without legitimate botany orientation",backup(pos("hall",0,-12.1),{...base,lessonProgress:progress,narrativeProgress:{version:1,guardian}}));
rejects("truthy forged preparation",backup(pos("hall",0,-12.1),base,{...wallet,cutsceneCompleted:"yes"}));
const events=[{id:"event",objectives:[{id:"o"}],completionTitle:"Title"}];
let raw=null;const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
const engine=createSchoolEventEngine({events,storage});
engine.start("event");engine.completeObjective("event","o");engine.finish("event");
const school=JSON.parse(raw);assert(isSchoolEventSaveValid(school));
accepts("school event proper state",backup(pos("court",0,10),legacy,null,school));
rejects("school record malformed completion map",backup(pos("court",0,10),legacy,null,{...school,completedAt:1}));
rejects("school record array map",backup(pos("court",0,10),legacy,null,{...school,events:[]}));
rejects("school record malformed objective",backup(pos("court",0,10),legacy,null,{...school,events:{event:{status:"active",completedObjectives:[{}]}}}));
raw=JSON.stringify({...school,completedAt:1});
const repaired=createSchoolEventEngine({events,storage});
repaired.start("event");repaired.completeObjective("event","o");assert.equal(repaired.finish("event").events.event.status,"completed");
console.log("PORTABLE_LEGACY_GARDEN_RESIDENCE_ACADEMIC_RESEARCH_NIGHT_SEAL_INVALID_STATE_PASS",JSON.stringify({valid,invalid}));
