import {validMagicWorkshop,recoverMagicWorkshop,magicWorkshopView} from "./magic-workshop.js";
import {validRunicWorkshop,recoverRunicWorkshop,runicWorkshopView} from "./runic-workshop.js";
import {validCreatureStudy,creatureStudyView,CREATURE_STUDY_IDS,recoverCreatureStudyTheory} from "./creature-study.js";
import {DEFENSE_CONTINUATION_IDS,defenseContinuationView,defenseContinuationRequiredStep,validDefenseContinuation,recoverDefenseContinuationTheory} from "./defense-continuation.js";
import {validVisualRhythm,visualRhythmView,VISUAL_RHYTHM_IDS} from "./visual-rhythm-practice.js";
import {validHistoryStudy,historyStudyView,HISTORY_STUDY_IDS} from "./history-study.js";
import {validHerbologyPractice,herbologyPracticeView,HERBOLOGY_PHYSICAL_IDS,herbologyPracticeTotal,recoverHerbologyTheory} from "./herbology-practice.js";
import {validAstronomyPractice,astronomyPracticeView,ASTRONOMY_IDS,recoverAstronomyTheory} from "./astronomy-practice.js";
import {validTransfigurationPractice,transfigurationPracticeView,TRANSFIG_EXERCISES} from "./transfiguration-practice.js";
import {DEFENSE_LESSON_ID,defenseRequiredStep,defensePracticeView,validDefensePractice,recoverDefenseTheory} from "./defense-practice.js";
import {validPotionPractice,POTION_PHYSICAL_IDS,potionPracticeView,recoverPotionS2Theory} from "./potion-lab.js";
import {lessonGesture,evaluateLessonGesture} from "./lesson-gesture.js";
import {isIndependentStage,independentFeedback} from "./lesson-assessment.js";
import {LESSONS} from "./lesson-content.js";
export {LESSONS};
const find=id=>LESSONS.find(l=>l.id===id);
const plainRecord=v=>v!==null && typeof v==="object" && !Array.isArray(v);
const defaultRecord=()=>({stage:0,step:0,mistakes:0});
export const emptyLessonProgress=()=>({version:1,records:{}});
const validRecord=(l,r)=>{
  if(!l||!plainRecord(r)||!Number.isInteger(r.stage)||r.stage<0||r.stage>l.stages.length||
    !Number.isInteger(r.step)||r.step<0||!Number.isInteger(r.mistakes)||r.mistakes<0||r.mistakes>9999)return false;
  const stage=l.stages[r.stage];return stage?.type==="sequence"?r.step<stage.order.length:r.step===0;
};
const magicWorkshopCopy=p=>({version:1,steps:[...p.steps]});
const runicCopy=p=>({version:1,steps:[...p.steps]});
const transfigurationCopy=p=>({version:1,steps:[...p.steps]});
const recordCopy=r=>({stage:r.stage,step:r.step,mistakes:r.mistakes});
export function isValidLessonProgress(progress){
  if(!plainRecord(progress)||progress.version!==1||!plainRecord(progress.records)||!validPotionPractice(progress.potionPractice,progress.records)||!validDefensePractice(progress.defensePractice,progress.records)||!validDefenseContinuation(progress.defenseContinuation,progress.records)||!validTransfigurationPractice(progress.transfigurationPractice,progress.records)||!validAstronomyPractice(progress.astronomyPractice,progress.records)||!validHerbologyPractice(progress.herbologyPractice,progress.records)||!validHistoryStudy(progress.historyStudy,progress.records)||!validVisualRhythm(progress.visualRhythm,progress.records)||!validCreatureStudy(progress.creatureStudy,progress.records)||!validRunicWorkshop(progress.runicWorkshop,progress.records)||!validMagicWorkshop(progress.magicWorkshop,progress.records))return false;
  return Object.entries(progress.records).every(([id,r])=>{
    const l=find(id);
    return validRecord(l,r)&&l.prerequisites.every(p=>find(p)&&validRecord(find(p),progress.records[p])&&progress.records[p].stage===find(p).stages.length);
  });
}
export function normalizeLessonProgress(progress){
  // Portable imports still require an entirely valid record. Recover local
  // data conservatively: preserve demonstrably valid unrelated lessons and
  // their prerequisite chains instead of deleting the entire school record.
  if(!plainRecord(progress)||progress.version!==1||!plainRecord(progress.records))return emptyLessonProgress();
  if(isValidLessonProgress(progress))return {version:1,records:Object.fromEntries(Object.entries(progress.records).map(([id,r])=>[id,recordCopy(r)])),...(progress.magicWorkshop?{magicWorkshop:magicWorkshopCopy(progress.magicWorkshop)}:{}),...(progress.runicWorkshop?{runicWorkshop:runicCopy(progress.runicWorkshop)}:{}),...(progress.potionPractice?{potionPractice:{...progress.potionPractice}}:{}),...(progress.transfigurationPractice?{transfigurationPractice:transfigurationCopy(progress.transfigurationPractice)}:{}),...(progress.astronomyPractice?{astronomyPractice:{...progress.astronomyPractice,steps:[...progress.astronomyPractice.steps]}}:{}),...(progress.herbologyPractice?{herbologyPractice:{...progress.herbologyPractice,steps:[...progress.herbologyPractice.steps]}}:{}),...(progress.historyStudy?{historyStudy:{...progress.historyStudy,observed:[...progress.historyStudy.observed],verified:[...progress.historyStudy.verified]}}:{}),...(progress.creatureStudy?{creatureStudy:{...progress.creatureStudy,steps:[...progress.creatureStudy.steps]}}:{}),...(progress.visualRhythm?{visualRhythm:{...progress.visualRhythm,steps:[...progress.visualRhythm.steps]}}:{}),...(progress.defensePractice?{defensePractice:{...progress.defensePractice}}:{}),...(progress.defenseContinuation?{defenseContinuation:{...progress.defenseContinuation}}:{})};
  if(!validMagicWorkshop(progress.magicWorkshop,progress.records))progress=recoverMagicWorkshop(progress);
  if(!validRunicWorkshop(progress.runicWorkshop,progress.records))progress=recoverRunicWorkshop(progress);
  if(!validPotionPractice(progress.potionPractice,progress.records))progress=recoverPotionS2Theory(progress);
  if(!validDefensePractice(progress.defensePractice,progress.records))progress=recoverDefenseTheory(progress);
  if(!validDefenseContinuation(progress.defenseContinuation,progress.records))progress=recoverDefenseContinuationTheory(progress);
  if(!validCreatureStudy(progress.creatureStudy,progress.records))progress=recoverCreatureStudyTheory(progress);
  if(!validHerbologyPractice(progress.herbologyPractice,progress.records))progress=recoverHerbologyTheory(progress);
  if(!validAstronomyPractice(progress.astronomyPractice,progress.records))progress=recoverAstronomyTheory(progress);
  const records={};
  // Multiple passes tolerate data reorder; invalid prerequisites can never
  // be skipped. Each successful pass adds a known lesson or terminates.
  for(let pass=0;pass<LESSONS.length;pass++){
    let added=0;
    for(const l of LESSONS){
      const r=progress.records[l.id];
      if(VISUAL_RHYTHM_IDS.slice(3).includes(l.id)&&r?.stage===8&&!validVisualRhythm(progress.visualRhythm,progress.records))continue;
      if(HISTORY_STUDY_IDS.slice(3).includes(l.id)&&r?.stage===8&&!validHistoryStudy(progress.historyStudy,progress.records))continue;
      const herb=HERBOLOGY_PHYSICAL_IDS.indexOf(l.id);if(herb>=8&&r?.stage===8&&(progress.herbologyPractice?.steps?.[herb]!==herbologyPracticeTotal(l.id)||!validHerbologyPractice(progress.herbologyPractice,progress.records)))continue;
      if(TRANSFIG_EXERCISES.slice(5).some(ex=>ex.lesson===l.id)&&r?.stage===8){const index=TRANSFIG_EXERCISES.findIndex(ex=>ex.lesson===l.id),steps=progress.transfigurationPractice?.steps;if(!Array.isArray(steps)||!validTransfigurationPractice({version:1,steps:steps.slice(0,index+1)},{...records,[l.id]:r}))continue;}
      if(l.id===DEFENSE_LESSON_ID&&!validDefensePractice(progress.defensePractice,{[l.id]:r}))continue;
      if(Object.hasOwn(records,l.id)||!validRecord(l,r)||!l.prerequisites.every(id=>find(id)&&records[id]?.stage===find(id).stages.length))continue;
      records[l.id]=recordCopy(r);added++;
    }
    if(!added)break;
  }
  if(progress.transfigurationPractice&&!validTransfigurationPractice(progress.transfigurationPractice,records)){for(let length=TRANSFIG_EXERCISES.length-1;length>=4;length--){const candidate={version:1,steps:Array.isArray(progress.transfigurationPractice.steps)?progress.transfigurationPractice.steps.slice(0,length):[]};if(validTransfigurationPractice(candidate,records)){progress={...progress,transfigurationPractice:candidate};break;}}}
  return {version:1,records,...(progress.magicWorkshop&&validMagicWorkshop(progress.magicWorkshop,records)?{magicWorkshop:magicWorkshopCopy(progress.magicWorkshop)}:{}),...(progress.runicWorkshop&&validRunicWorkshop(progress.runicWorkshop,records)?{runicWorkshop:runicCopy(progress.runicWorkshop)}:{}),...(progress.potionPractice&&validPotionPractice(progress.potionPractice,records)?{potionPractice:{...progress.potionPractice}}:{}),...(progress.transfigurationPractice&&validTransfigurationPractice(progress.transfigurationPractice,records)?{transfigurationPractice:transfigurationCopy(progress.transfigurationPractice)}:{}),...(progress.astronomyPractice&&validAstronomyPractice(progress.astronomyPractice,records)?{astronomyPractice:{...progress.astronomyPractice,steps:[...progress.astronomyPractice.steps]}}:{}),...(progress.herbologyPractice&&validHerbologyPractice(progress.herbologyPractice,records)?{herbologyPractice:{...progress.herbologyPractice,steps:[...progress.herbologyPractice.steps]}}:{}),...(progress.historyStudy&&validHistoryStudy(progress.historyStudy,records)?{historyStudy:{...progress.historyStudy,observed:[...progress.historyStudy.observed],verified:[...progress.historyStudy.verified]}}:{}),...(progress.creatureStudy&&validCreatureStudy(progress.creatureStudy,records)?{creatureStudy:{...progress.creatureStudy,steps:[...progress.creatureStudy.steps]}}:{}),...(progress.visualRhythm&&validVisualRhythm(progress.visualRhythm,records)?{visualRhythm:{...progress.visualRhythm,steps:[...progress.visualRhythm.steps]}}:{}),...(progress.defensePractice&&validDefensePractice(progress.defensePractice,records)?{defensePractice:{...progress.defensePractice}}:{}),...(progress.defenseContinuation&&validDefenseContinuation(progress.defenseContinuation,records)?{defenseContinuation:{...progress.defenseContinuation}}:{})};
}
export function lessonRecord(progress,id){
  const l=find(id);if(!l)return null;
  const r=progress.records[id]||defaultRecord();
  return {...r,completed:r.stage===l.stages.length};
}
export function completedLessons(progress){return isValidLessonProgress(progress)?LESSONS.filter(l=>lessonRecord(progress,l.id).completed):[];}

// Final assessment requires the physical laboratory record for unfinished
// students. Preserve previously earned mastery and all partially saved work.
export function lessonPhysicalRequirement(progress,id){
  const record=lessonRecord(progress,id);
  const magic=magicWorkshopView(progress,id);if(magic)return magic;
  const runic=runicWorkshopView(progress,id);if(runic)return runic;
  if(!record||record.completed||record.stage!==7)return null;
  if(POTION_PHYSICAL_IDS.includes(id)){const physical=potionPracticeView(progress,id);return physical.done?null:{...physical,kind:"potion"};}
  if(CREATURE_STUDY_IDS.includes(id)){const physical=creatureStudyView(progress,id);return physical.done?null:{...physical,kind:"creature-study"};}
  if(VISUAL_RHYTHM_IDS.includes(id)){const physical=visualRhythmView(progress,id);return physical.done?null:{...physical,kind:"visual-rhythm"};}
  if(HISTORY_STUDY_IDS.includes(id)){const physical=historyStudyView(progress,id);return physical.done?null:{...physical,kind:"history-study"};}
  if(HERBOLOGY_PHYSICAL_IDS.includes(id)){const physical=herbologyPracticeView(progress,id);return physical.done?null:{...physical,kind:"herbology"};}
  if(ASTRONOMY_IDS.includes(id)){const physical=astronomyPracticeView(progress,id);return physical.done?null:{...physical,kind:"astronomy"};}
  const index=TRANSFIG_EXERCISES.findIndex(ex=>ex.lesson===id);
  if(index<0)return null;
  const physical=transfigurationPracticeView(progress),total=TRANSFIG_EXERCISES[index].actions.length;
  return physical.steps[index]===total?null:{kind:"transfiguration",step:physical.steps[index],total,objective:physical.index===index?physical.objective:"Conclua primeiro as práticas físicas anteriores."};
}

export function applyLessonAction(progress,id,action){
  if(!isValidLessonProgress(progress))return {changed:false,ok:false,progress,message:"O progresso da aula está indisponível."};
  const l=find(id),r=l?lessonRecord(progress,id):null;
  if(!l||!r)return {changed:false,ok:false,progress,message:"Aula ainda não disponível."};
  if(r.completed)return {changed:false,ok:true,completed:true,progress,message:"Domínio já registrado no grimório."};
  if(l.prerequisites.some(p=>!lessonRecord(progress,p)?.completed))return {changed:false,ok:false,progress,message:"Complete primeiro a aula anterior."};
  const physical=lessonPhysicalRequirement(progress,id);
  if(physical)return {changed:false,ok:false,progress,message:physical.kind==="magic-workshop"?"Conclua o exercício físico indicado por Celestine.":physical.kind==="runic-workshop"?"Conclua os segmentos na bancada de réplicas do Ateliê de Runas e Artes.":physical.kind==="visual-rhythm"?"Compare os dois padrões físicos na bancada temporária do Ateliê de Runas e Artes (7º nível).":physical.kind==="history-study"?"Consulte as fontes físicas da Sala de Estudo Silencioso (6º nível) e registre a comparação.":physical.kind==="herbology"?"Conclua as observações físicas nos suportes indicados nas estufas.":physical.kind==="astronomy"?"Conclua a observação física no Observatório da Torre Norte (8º nível).":physical.kind==="transfiguration"?"Conclua a prática física na Sala de Demonstrações (4º nível), restaurando e verificando a ficha.":"Conclua a prática física no Laboratório de Poções (5º nível). A aplicação final espera a verificação dos instrumentos da prática correspondente."};
  const stage=l.stages[r.stage];
  let next={stage:r.stage,step:r.step,mistakes:r.mistakes};
  const advance=()=>{next.stage++;next.step=0;};
  let message="",ok=true;
  if(stage.type==="dialogue"){
    if(action?.type!=="continue")return {changed:false,ok:false,progress,message:"Continue o diálogo do professor antes de praticar."};
    advance();
  }else{
    const expected=stage.type==="choice"?stage.correct:stage.order[r.step];
    if(l.id===DEFENSE_LESSON_ID&&action?.type==="select"&&action.id===expected&&defensePracticeView(progress).step<defenseRequiredStep(r.stage)){
      return {changed:false,ok:false,progress,message:"A etapa exige a prática física na Sala de Defesa do terceiro nível. "+defensePracticeView(progress).objective};
    }
    if(DEFENSE_CONTINUATION_IDS.includes(l.id)&&["select","gesture"].includes(action?.type)&&action.id===expected&&defenseContinuationView(progress,l.id).step<defenseContinuationRequiredStep(r.stage)){
      return {changed:false,ok:false,progress,message:"A etapa exige a observação física na Sala de Defesa do terceiro nível. "+defenseContinuationView(progress,l.id).objective};
    }
    const gesture=lessonGesture(l.id,r.stage,r.step,expected);
    if(gesture&&action?.type==="gesture"&&action.id===expected){
      const judged=evaluateLessonGesture(gesture,action.points);
      ok=judged.ok;
      if(ok){message=judged.reason+" Precisão: "+judged.score+"%.";if(r.step+1===stage.order.length)advance();else next.step++;}
      else {next.mistakes=Math.min(9999,r.mistakes+1);message=judged.reason+" Precisão: "+judged.score+"%.";}
    }else{
    if(action?.type!=="select")return {changed:false,ok:false,progress,message:"Escolha uma ação para continuar."};
    const option=stage.options.find(o=>o.id===action.id);
    if(!option)return {changed:false,ok:false,progress,message:"Ação indisponível nesta etapa."};
    if(gesture&&option.id===expected)return {changed:false,ok:false,progress,message:"Execute o traçado na placa antes de registrar."};
    if(option.id!==expected){
      ok=false;next.mistakes=Math.min(9999,r.mistakes+1);message=isIndependentStage(stage)?independentFeedback(stage):option.feedback;
    }else{
      message=stage.type==="choice"?option.feedback:(stage.simulation?.states[r.step+1]||"Ação correta.");
      if(stage.type==="choice"||r.step+1===stage.order.length)advance();else next.step++;
    }
    }
  }
  const completed=next.stage===l.stages.length;
  if(completed)message="Domínio registrado no grimório: "+l.title+".";
  return {changed:true,ok,completed,message,progress:{version:1,records:{...progress.records,[id]:next},...(progress.magicWorkshop?{magicWorkshop:magicWorkshopCopy(progress.magicWorkshop)}:{}),...(progress.runicWorkshop?{runicWorkshop:runicCopy(progress.runicWorkshop)}:{}),...(progress.potionPractice?{potionPractice:{...progress.potionPractice}}:{}),...(progress.transfigurationPractice?{transfigurationPractice:transfigurationCopy(progress.transfigurationPractice)}:{}),...(progress.astronomyPractice?{astronomyPractice:{...progress.astronomyPractice,steps:[...progress.astronomyPractice.steps]}}:{}),...(progress.herbologyPractice?{herbologyPractice:{...progress.herbologyPractice,steps:[...progress.herbologyPractice.steps]}}:{}),...(progress.historyStudy?{historyStudy:{...progress.historyStudy,observed:[...progress.historyStudy.observed],verified:[...progress.historyStudy.verified]}}:{}),...(progress.creatureStudy?{creatureStudy:{...progress.creatureStudy,steps:[...progress.creatureStudy.steps]}}:{}),...(progress.visualRhythm?{visualRhythm:{...progress.visualRhythm,steps:[...progress.visualRhythm.steps]}}:{}),...(progress.defensePractice?{defensePractice:{...progress.defensePractice}}:{}),...(progress.defenseContinuation?{defenseContinuation:{...progress.defenseContinuation}}:{})}};
}
