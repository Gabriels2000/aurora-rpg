import {year1Report,year1DepartureDone} from "./year1-departure.js";
// Derived campaign state: save authority remains the existing game systems.
// No client-written "missionComplete" switches, rewards, permissions, or clocks.
import {CAMPAIGN_YEAR,CAMPAIGN_COUNTS,CAMPAIGN_GUIDES} from "./lote8-campaign-content.js";
import {narrativeFacts,narrativeView,normalizeNarrativeProgress} from "./narrative-engine.js";
import {normalizeLessonProgress,lessonRecord} from "./lesson-engine.js";
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const allLanterns=["lantern1","lantern2","lantern3"];
const defaultRecord=()=>({version:1,focus:null,acknowledged:[]});
export const emptyCampaignProgress=defaultRecord;
export {CAMPAIGN_COUNTS};

function model(story={},wallet={}){
 story=object(story)?story:{};wallet=object(wallet)?wallet:{};
 const facts=narrativeFacts(story,wallet),p=normalizeNarrativeProgress(story.narrativeProgress,facts),legacy=narrativeView(p,facts);
 const completeChapters=[],available=new Set(),complete=new Set();
 const stages={portal:story.questStep>=1,mentor:story.questStep>=2,notice:facts.intro,
  learn:story.spellUnlocked===true,ceremony:facts.light,materials:wallet.cutsceneCompleted===true,registry:story.registration===5,
  rest:facts.registered,guardianAccepted:p.guardian.accepted,guardianReport:p.guardian.reported,
  elowenConsulted:p.research.consulted,researchAuthorized:p.research.authorized,inspected:p.research.inspected,
  aelFound:p.research.runes.includes("ael"),lunFound:p.research.runes.includes("lun"),
  catalogDone:p.fieldNotes?.catalog===true,herbariumObserved:!!p.herbarium,herbariumDraft:["draft","registered"].includes(p.herbarium?.stage),herbariumRegistered:p.herbarium?.stage==="registered",...facts};
 stages.year1CurriculumReady=p.foundationAssessment?.reported===true&&facts.actionDay>=219&&year1Report(p,facts).ready;stages.year1ReportSigned=!!p.year1Departure?.records.length;stages.year1DepartureDone=year1DepartureDone(p,facts);
 stages.lightReviewLumen=facts.lightReviewCount>=1;stages.lightReviewClarus=facts.lightReviewCount>=2;
 for(const [i,k] of ["runeReviewStarted","runeReviewAel","runeReviewLun","runeReviewMor","finalRuneReviewDone"].entries())stages[k]=(p.translation?.review?.length??0)>i;
 for(const [i,id] of ["competencyMagic","competencyHistory","competencyHerbology","competencyRunic","competencyGuideDone"].entries())stages[id]=(p.castleReview?.guide?.length??0)>i;
 stages.reflectionMagic=(p.foundationAssessment?.reflection?.length??0)>=1;stages.reflectionHistory=(p.foundationAssessment?.reflection?.length??0)>=2;stages.reflectionDone=(p.foundationAssessment?.reflection?.length??0)===3;
 stages.fragmentGuardian=(p.fieldNotes?.fragments?.length??0)>=1;stages.fragmentArchitect=(p.fieldNotes?.fragments?.length??0)>=2;stages.foundationFragmentsDone=p.fieldNotes?.fragments?.length===3;
 stages.altarMapDone=p.castleReview?.mapReference==="altar_dos_oito_selos";
 stages.counselPrepared=!!p.returnTrail?.counsel;stages.counselDone=p.returnTrail?.counsel==="recorded";
 stages.runeGuideSource=(p.runeCorrection?.guide?.length??0)>=1;stages.runeGuideCopy=(p.runeCorrection?.guide?.length??0)>=2;stages.runeGuideDone=(p.runeCorrection?.guide?.length??0)===3;
 stages.correctionObserved=p.runeCorrection?.observed===true;stages.correctionFeedback=!!p.runeCorrection?.feedback;stages.correctionTraced=p.runeCorrection?.traces.length===3;stages.correctionVerified=!!p.runeCorrection?.verification;
 stages.historyReviewStarted=!!p.historyReview;stages.historyReviewPlaced=p.historyReview?.placed.every(Boolean)===true;stages.historyReviewVerified=p.historyReview?.verified===true;
 stages.sourceCompareStarted=(p.archiveIndex?.comparison??0)>=1;stages.sourceCompareArchitect=(p.archiveIndex?.comparison??0)>=2;stages.sourceCompareGuardian=(p.archiveIndex?.comparison??0)>=3;stages.sourceComparisonDone=p.archiveIndex?.comparison===4;
 stages.archiveRequested=!!p.archiveIndex;stages.archiveArchitect=p.archiveIndex?.copies.includes("archive-copy-architect")===true;stages.archiveGuardian=p.archiveIndex?.copies.includes("archive-copy-guardian")===true;stages.archiveFiled=p.archiveIndex?.filed===true;
 stages.coopAccepted=!!p.clubCoop;stages.coopA=["a-verified","b-verified","completed"].includes(p.clubCoop?.stage);stages.coopB=["b-verified","completed"].includes(p.clubCoop?.stage);stages.coopVerified=p.clubCoop?.stage==="completed";
 stages.portraitA=p.portraitAccounts?.heard.includes("portrait-account-a")===true;stages.portraitB=p.portraitAccounts?.heard.includes("portrait-account-b")===true;stages.portraitSource=p.portraitAccounts?.source===true;stages.portraitVerified=!!p.portraitAccounts?.answer;
 for(let i=1;i<=4;i++)stages["patrol:"+i]=(p.patrolBriefing?.events.length??0)>=i;
 for(let i=1;i<=5;i++){stages["returnTrail:"+i]=(p.returnTrail?.visits.length??0)>=i;stages["ghostVoice:"+i]=(p.ghostVoice?.events.length??0)>=i;}
 for(const id of allLanterns)stages[id]=Array.isArray(story.litLanterns)&&story.litLanterns.includes(id);
 for(let i=1;i<=5;i++)stages["registry"+i]=Number.isInteger(story.registration)&&story.registration>=i;
 const lessons=normalizeLessonProgress(story.lessonProgress);
 for(let i=1;i<=10;i++){const nn=String(i).padStart(2,"0");stages["lesson:"+nn]=lessonRecord(lessons,"y1_magia_"+nn)?.completed===true;}
 // Strict display gate. Legacy mechanics may accept actions out of display order;
 // preserve those facts and reveal earned credit when the chapter is unlocked.
 let previous=true;
 const chapters=legacy.chapters.map((chapter,i)=>{
   const unlocked=previous;
   const chapterComplete=unlocked&&chapter.complete===true;
   if(chapterComplete)completeChapters.push(chapter.id);
   previous=chapterComplete;
   const transform=(mission,kind,index)=>{
    const planned=mission.playable!==true||mission.status==="planned";
    const earlySide=kind==="side"&&i===0&&!facts.registered&&mission.status!=="complete";
    const priorMainReady=kind!=="main"||chapter.main.slice(0,index).every(m=>m.status==="complete");
    const hidden=!unlocked||!priorMainReady||mission.status==="locked"||earlySide;
    const status=planned?"planned":hidden?"locked":mission.status;
    // A planned card never presents spoilers or a false actionable target.
    if(hidden||planned)return {id:`concealed-${i+1}-${kind}-${index+1}`,title:planned?"Atividade ainda em produção":"Etapa a descobrir",
      detail:planned?"Ação ainda não entregue neste recorte.":"Continue a investigação e adquira os requisitos legítimos.",status:!unlocked?"locked":status,playable:false,concealed:true};
    const guide=CAMPAIGN_GUIDES[mission.id];
    const checklist=guide?guide.steps.map(([id,label,sector,actor])=>({id,label,sector,actor,done:stages[id]===true})):null;
    const next=checklist?.find(step=>!step.done)??null;
    if(status==="complete")complete.add(mission.id);
    else if(status==="available"||status==="in_progress")available.add(mission.id);
    return {id:mission.id,title:mission.title,detail:mission.detail,status:status==="available"&&checklist?.some(s=>s.done)?"in_progress":status,playable:true,
      ...(checklist?{checklist,next:status==="complete"?null:next}:{})};
   };
   return {id:chapter.id,title:unlocked?chapter.title:`Capítulo ${String(i+1).padStart(2,"0")} · a descobrir`,
     status:chapterComplete?"complete":unlocked?"active":"locked",complete:chapterComplete,implementedMain:chapter.implementedMain,
     main:chapter.main.map((m,index)=>transform(m,"main",index)),side:chapter.side.map((m,index)=>transform(m,"side",index))};
 });
 return {legacy,facts,chapters,completeChapters,available,complete};
}
function validShape(value){
 return object(value)&&Object.keys(value).length===3&&own(value,"version")&&own(value,"focus")&&own(value,"acknowledged")&&value.version===1&&
 (value.focus===null||typeof value.focus==="string")&&Array.isArray(value.acknowledged)&&value.acknowledged.length<=CAMPAIGN_COUNTS.chapters&&
 value.acknowledged.every(x=>typeof x==="string")&&new Set(value.acknowledged).size===value.acknowledged.length;
}
function coherent(value,m){
 // A focus may have just been completed by the authoritative world action;
 // normalize it away, not reject the otherwise legitimate save.
 return validShape(value)&&(value.focus===null||m.available.has(value.focus)||m.complete.has(value.focus))&&
 value.acknowledged.every((id,index)=>m.completeChapters[index]===id);
}
export function isCampaignProgressValid(value,story,wallet){
 return value===undefined||coherent(value,model(story,wallet));
}
function recover(value,m){
 const focus=validShape(value)&&m.available.has(value.focus)?value.focus:null;
 const saved=object(value)&&value.version===1&&Array.isArray(value.acknowledged)?value.acknowledged:[];
 // Preserve only the consecutive complete prefix. Never promote a chapter from
 // the journal, even if a tampered local record claims every chapter.
 const acknowledged=[];for(const id of m.completeChapters){if(saved[acknowledged.length]!==id)break;acknowledged.push(id);}
 return {version:1,focus,acknowledged};
}
export function normalizeCampaignProgress(value,story,wallet){return recover(value,model(story,wallet));}
export function campaignView(story,wallet,value=story?.campaignProgress){
 const m=model(story,wallet),record=recover(value,m),current=m.chapters.find(c=>c.status==="active")??null;
 const shown=m.chapters.flatMap(c=>[...c.main,...c.side]);
 const focus=shown.find(x=>x.id===record.focus)??current?.main.find(x=>["available","in_progress"].includes(x.status))??null;
 // Forward existing observations only as they were actually recorded. Never
 // expose the raw production plan, concealed titles, requirements or gates.
 return {...m.legacy,chapters:m.chapters,current,completedChapters:m.completeChapters.length,
   // "39 structured records" is not proof of functional playability: counts
   // are catalogue reconciliation, not a delivery certification.
   campaign:{version:1,year:1,counts:CAMPAIGN_COUNTS,focus,record,
    visibleCompleted:shown.filter(x=>x.status==="complete").length,
    unacknowledged:m.completeChapters.slice(record.acknowledged.length),yearComplete:m.completeChapters.length===CAMPAIGN_COUNTS.chapters&&m.legacy.chapters.at(-1)?.main.some(m=>m.id==="y1_ch12_departure"&&m.status==="complete"),
    completionNote:"O encerramento anual exige o currículo, as avaliações, o relato da Primeira Luz e o registro com a Diretoria; não é promoção automática."}};
}
export function campaignAction(value,story,wallet,action){
 const m=model(story,wallet),record=recover(value,m);
 const refuse=message=>({ok:false,changed:false,record,message});
 if(!object(action))return refuse("Ação de diário inválida.");
 let next=record;
 if(action.type==="focus"){
  if(typeof action.missionId!=="string"||!m.available.has(action.missionId))return refuse("Missão indisponível; continue por uma etapa autorizada.");
  next={...record,focus:action.missionId};
 }else if(action.type==="clear-focus")next={...record,focus:null};
 else if(action.type==="acknowledge-chapter"){
  if(record.acknowledged.includes(action.chapterId))return {ok:true,changed:false,record,message:"Capítulo já registrado."};
  if(m.completeChapters[record.acknowledged.length]!==action.chapterId)return refuse("Conclua as etapas reais antes de registrar o capítulo.");
  next={...record,acknowledged:[...record.acknowledged,action.chapterId]};
 }else return refuse("Ação de diário não reconhecida.");
 return {ok:true,changed:JSON.stringify(next)!==JSON.stringify(record),record:next,
  message:action.type==="acknowledge-chapter"?"Capítulo verificado registrado, sem recompensa duplicada.":"Diário atualizado."};
}

// Adapter for the one existing Aurora.1 story transaction. The caller owns
// write ordering and error reporting. No localStorage/key, network or timers
// are introduced here. A failed write does not publish or acknowledge progress.
export function createCampaignSession({read,persist}){
 if(typeof read!=="function"||typeof persist!=="function")throw new TypeError("Campanha exige leitura e persistência existentes.");
 return Object.freeze({
  view(){const {story,wallet}=read();return campaignView(story,wallet);},
  dispatch(action){
   const {story,wallet}=read(),before=normalizeCampaignProgress(story?.campaignProgress,story,wallet);
   const result=campaignAction(story?.campaignProgress,story,wallet,action);
   if(!result.ok||!result.changed)return result;
   try{
    if(persist(result.record,{story,wallet})!==true)throw new Error("save");
    return result;
   }catch{
    return {ok:false,changed:false,record:before,message:"Não foi possível salvar o diário. Seu progresso anterior permanece."};
   }
  }
 });
}
