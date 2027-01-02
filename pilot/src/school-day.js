// The currently playable chapter is the arrival day, not all scheduled lessons.
// Future lessons must explicitly register their actual completion before enabling
// another day. The calendar alone never grants progression or school rewards.
const houses = new Set(["Aurora","Brumafria","Raizalta"]);
const lanterns = ["lantern1","lantern2","lantern3"];
export function arrivalComplete(state) {
  return state.questStep===6 && state.registration===5 && state.prepared===true &&
    state.spellUnlocked===true && houses.has(state.selectedHouse) &&
    Array.isArray(state.litLanterns) && state.litLanterns.length===3 &&
    lanterns.every(id=>state.litLanterns.includes(id));
}
export function endDayStatus(state) {
  if (!state.scheduleReady) return {enabled:false,message:"Carregando a agenda da Academia."};
  if (state.arrivalDayClosed) return {enabled:false,message:"A chegada foi encerrada. As aulas-piloto disponíveis estão no caderno; as demais permanecem planejadas. Você pode continuar explorando."};
  if (!arrivalComplete(state)) return {enabled:false,message:"Conclua a chegada, aprenda Lumen, acenda as três lanternas, escolha sua casa, prepare os materiais e obtenha o selo de matrícula."};
  return {enabled:true,message:"Chegada e matrícula concluídas. Descanse para iniciar a próxima manhã; as aulas futuras permanecem planejadas."};
}
export function nextScheduleBlock(index, count, closed) {
  if (closed || !Number.isInteger(count) || count<1) return index;
  return Math.min(count-1,Math.max(0,index+1));
}
export function nextArrivalDay(state) {
  const status=endDayStatus(state);
  if(!status.enabled)return {...status,ok:false};
  // Old saves could cross days merely by closing repeated dialogs. Reconcile
  // those to their current day rather than inventing more school days.
  const actionDay=Math.max(2,Number.isSafeInteger(state.actionDay) ? state.actionDay : 1);
  return {ok:true,actionDay,actionBlockIndex:0,arrivalDayClosed:true,
    message:"Dia da chegada encerrado. Bem-vindo à próxima manhã! As aulas-piloto disponíveis estão no caderno; as demais permanecem planejadas."};
}

// An internal minute offset never changes the authorized action block or day.
// Movement uses bounded simulation time; no device date or wall-clock catch-up.
export const BLOCK_START_MINUTES=Object.freeze([420,465,480,570,600,690,780,870,900,990,1080,1140,1260,1320]);
export function maxBlockMinute(block){return Number.isInteger(block)&&block>=0&&block<13?BLOCK_START_MINUTES[block+1]-BLOCK_START_MINUTES[block]-1:0;}
export function validBlockMinute(block,minute){return Number.isInteger(minute)&&minute>=0&&minute<=maxBlockMinute(block);}
export function normalizeBlockMinute(block,minute){return validBlockMinute(block,minute)?minute:0;}
export function addBlockMinutes(block,minute,amount){return Math.min(maxBlockMinute(block),normalizeBlockMinute(block,minute)+Math.max(0,Math.floor(Number.isFinite(amount)?amount:0)));}
export function formatGameTime(block,minute=0){const total=(BLOCK_START_MINUTES[block]??480)+normalizeBlockMinute(block,minute);return String(Math.floor(total/60)).padStart(2,"0")+":"+String(total%60).padStart(2,"0");}
export function advanceExplorationClock({block,minute,carry},seconds,active){
  if(!active||!Number.isFinite(seconds)||seconds<=0)return {minute,carry};
  const sum=Math.max(0,carry)+Math.min(seconds,.05); // dropped/hidden frames never fast-forward
  const ticks=Math.floor(sum/3); // three active simulation seconds per game minute
  return {minute:addBlockMinutes(block,minute,ticks),carry:sum%3};
}
