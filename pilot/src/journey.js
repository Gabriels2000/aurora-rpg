// A portable save contains only this game's records. Keep a separate recovery copy.
const keys=["aurora-pilot-v1","aurora-rpg-save-v1","aurora-rpg-economy-v1","aurora-rpg-vitals-v1","aurora.schoolEvents.v1"];
const recovery="aurora.beforeImport.v1";
const format="Aurora.1";
function requireValid(ok) {
  if(!ok) throw Error("Cópia incompleta, danificada ou incompatível.");
}
function check(data) {
  requireValid(data?.format===format && Array.isArray(data.records) && data.records.length===keys.length);
  const [pos,story,wallet,hp,school]=data.records;
  requireValid(data.records.every(r=>r===null||r?.version===1));
  requireValid(Number.isFinite(pos?.x)&&Number.isFinite(pos.z)&&Math.abs(pos.x)<=18&&pos.z>=-33&&pos.z<=15.5&&["court","hall"].includes(pos.room));
  requireValid(Number.isInteger(story?.questStep)&&story.questStep>=0&&story.questStep<=6&&typeof story.spellUnlocked==="boolean");
  requireValid([null,"Aurora","Raizalta","Brumafria"].includes(story.selectedHouse));
  requireValid(Array.isArray(story.litLanterns)&&story.litLanterns.every(x=>["lantern1","lantern2","lantern3"].includes(x))&&new Set(story.litLanterns).size===story.litLanterns.length);
  requireValid(Number.isInteger(story.registration)&&story.registration>=0&&story.registration<=5);
  if(story.questStep===6)requireValid(story.selectedHouse&&story.spellUnlocked&&story.litLanterns.length===3);
  if(pos.room==="hall"||story.registration)requireValid(story.questStep===6&&wallet?.cutsceneCompleted);
  if(wallet)requireValid(Number.isFinite(wallet.studentCoins)&&Array.isArray(wallet.inventory)&&wallet.inventory.every(item=>typeof item?.id==="string"&&Number.isInteger(item.quantity)&&item.quantity>0));
  if(hp)requireValid(Number.isFinite(hp.hp)&&Number.isFinite(hp.maxHp)&&hp.maxHp>0&&hp.hp>=0&&hp.hp<=hp.maxHp);
  if(school)requireValid(school.events&&typeof school.events==="object"&&Array.isArray(school.earnedTitles)&&school.completedAt&&Object.values(school.events).every(e=>["active","completed"].includes(e?.status)&&Array.isArray(e.completedObjectives)));
  return data;
}
function snapshot() {
  return check({format,records:keys.map(k=>JSON.parse(localStorage.getItem(k)||"null"))});
}
function write(data) {
  keys.forEach((key,i)=>data.records[i]===null?localStorage.removeItem(key):localStorage.setItem(key,JSON.stringify(data.records[i])));
}
function summary(data) {
  const [p,s]=data.records;
  return (s.selectedHouse||"Sem casa")+" · "+(p.room==="hall"?"Térreo":"Pátio")+" · Jornada "+s.questStep+"/6 · Matrícula "+s.registration+"/5";
}
export function mountJourney({flush,freeze}) {
  const el=id=>document.getElementById(id);
  const modal=el("journey"),report=el("saveReport");
  function refresh(){
    flush();
    const current=snapshot();
    el("currentSave").textContent=summary(current);
    el("undoSave").hidden=!localStorage.getItem(recovery);
    return current;
  }
  function restore(data){
    check(data);
    const current=refresh();
    if(!window.confirm("Carregar esta partida?\n"+summary(data)+"\nA partida atual ficará guardada em Restaurar anterior."))return;
    localStorage.setItem(recovery,JSON.stringify(current));
    freeze(true);
    try {write(data);requireValid(JSON.stringify(snapshot().records)===JSON.stringify(data.records));}
    catch(err){freeze(false);write(current);throw err;}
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
