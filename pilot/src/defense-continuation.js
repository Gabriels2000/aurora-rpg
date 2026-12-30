// Defense 02/03 build on the same three physical devices. No combat,
// HP penalty, spell unlock, new room or authority is created here.
import {evaluateLessonGesture} from "./lesson-gesture.js";
export const DEFENSE_PROTECTION="y1_defesa_mistica_04";
export const DEFENSE_IDENTIFY="y1_defesa_mistica_02",DEFENSE_STANCE="y1_defesa_mistica_03";
export const DEFENSE_CONTINUATION_IDS=Object.freeze([DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION]);
const TOTAL=3,stage=(records,id)=>records?.[id]?.stage??0,need=s=>s>=8?3:s>=5?2:s>=4?1:0;
const F=Object.freeze;
const classes=F([{id:"source",label:"Fonte"},{id:"manifestation",label:"Manifestação"},{id:"effect",label:"Efeito"}].map(F));
const identification=F([
 F({id:"defense-identify-a",fixture:"demo",label:"Objeto A · observar",answer:"source",prompt:"Examine a peça cristalina que alimenta o fenômeno neste aparelho. Como classificá-la?",correct:"A peça é a fonte: de onde parte o fenômeno."}),
 F({id:"defense-identify-b",fixture:"cue",label:"Objeto B · observar",answer:"manifestation",prompt:"Observe o brilho oscilante do alvo. A peça está no suporte, mas o sinal muda. Como classificar essa oscilação?",correct:"A oscilação é a manifestação: o sinal perceptível, não a fonte."}),
 F({id:"defense-identify-c",fixture:"ward",label:"Objeto C · observar",answer:"effect",prompt:"Observe o aro estável em torno da projeção após a guarda didática. Como classificar a alteração observada?",correct:"A contenção observada é o efeito: a alteração produzida no alvo."})
]);
const stances=F([
 F({id:"defense-stance-a",fixture:"demo",label:"Marca A · distância",offset:3.05}),
 F({id:"defense-stance-b",fixture:"cue",label:"Marca B · distância",offset:3.28}),
 F({id:"defense-stance-c",fixture:"ward",label:"Marca C · distância",offset:3.28})
]);
const protectionShape=F([[.17,.72],[.34,.30],[.50,.46],[.66,.30],[.83,.72]].map(F));
const protectionPattern=guide=>F({id:guide?"defense-protection-guide":"defense-protection-solo",action:"ward",labels:F(["A","B","C","D","E"]),points:protectionShape,waypoints:protectionShape,guide,heading:"Voss · gesto de proteção inicial"});
const protection=F([
 F({id:"defense-protection-a",fixture:"demo",label:"Placa A · gesto guiado",pattern:protectionPattern(true)}),
 F({id:"defense-protection-b",fixture:"ward",label:"Placa C · gesto individual",pattern:protectionPattern(false)}),
 F({id:"defense-protection-return",fixture:"ward",label:"Marca C · retorno seguro"})
]);
export const defenseContinuationRequiredStep=s=>s===3?1:s===4?2:s===7?3:0;
const empty=()=>({version:1,identify:0,stance:0,mistakes:0});
export function validDefenseContinuation(record,records={}){
 const a=stage(records,DEFENSE_IDENTIFY),b=stage(records,DEFENSE_STANCE),c=stage(records,DEFENSE_PROTECTION);
 if(record===undefined)return need(a)===0&&need(b)===0&&need(c)===0;
 if(!record||typeof record!=="object"||Array.isArray(record)||(Object.keys(record).length!==4&&Object.keys(record).length!==5)||Object.keys(record).some(k=>!["version","identify","stance","mistakes","protection"].includes(k))||record.version!==1||!Number.isInteger(record.identify)||!Number.isInteger(record.stance)||!Number.isInteger(record.mistakes)||record.identify<0||record.identify>3||record.stance<0||record.stance>3||record.mistakes<0||record.mistakes>9999)return false;
 const p=Object.hasOwn(record,"protection")?record.protection:0;
 if(!Number.isInteger(p)||p<0||p>3||p<need(c)||p>0&&(c<3||b!==8||record.stance!==3))return false;
 return a>=3&&record.identify>=need(a)&&record.stance>=need(b)&&(record.stance===0||b>=3&&a===8&&record.identify===3)&&(record.identify>0||record.stance>0||record.mistakes>0);
}
export function recoverDefenseContinuationTheory(progress){
 const {defenseContinuation:old,...rest}=progress,records={...rest.records},r=empty();
 const count=n=>Number.isInteger(n)&&n>=0&&n<=3?n:0;
 r.identify=count(old?.identify);r.stance=count(old?.stance);r.mistakes=Number.isInteger(old?.mistakes)&&old.mistakes>=0&&old.mistakes<=9999?old.mistakes:0;
 const a=stage(records,DEFENSE_IDENTIFY);
 if(a<3)r.identify=0;
 else if(r.identify<need(a)){records[DEFENSE_IDENTIFY]={stage:3,step:0,mistakes:records[DEFENSE_IDENTIFY].mistakes};r.identify=0;}
 if(records[DEFENSE_IDENTIFY]?.stage!==8||r.identify!==3){delete records[DEFENSE_STANCE];r.stance=0;}
 else{const b=stage(records,DEFENSE_STANCE);if(b<3)r.stance=0;else if(r.stance<need(b)){records[DEFENSE_STANCE]={stage:3,step:0,mistakes:records[DEFENSE_STANCE].mistakes};r.stance=0;}}
 if(records[DEFENSE_STANCE]?.stage!==8||r.stance!==3)delete records[DEFENSE_PROTECTION];
 else{const c=stage(records,DEFENSE_PROTECTION);if(c>=3){r.protection=count(old?.protection);if(r.protection<need(c)){records[DEFENSE_PROTECTION]={stage:3,step:0,mistakes:records[DEFENSE_PROTECTION].mistakes};r.protection=0;}}}
 return {...rest,records,...(validDefenseContinuation(r,records)?{defenseContinuation:r}:{})};
}
export function defenseContinuationView(progress,id){
 const valid=validDefenseContinuation(progress?.defenseContinuation,progress?.records),r=valid?(progress?.defenseContinuation??empty()):empty();
 const identify=id===DEFENSE_IDENTIFY,known=DEFENSE_CONTINUATION_IDS.includes(id),protect=id===DEFENSE_PROTECTION,step=identify?r.identify:protect?(r.protection??0):r.stance,s=stage(progress?.records,id),items=identify?identification:protect?protection:stances;
 const ready=known&&s>=3&&s<8;
 return {id,ready,step,total:TOTAL,done:step===TOTAL,mistakes:r.mistakes,next:step<TOTAL?items[step].id:null,
 objective:!ready?"Conclua a introdução da aula no caderno.":step===TOTAL?"Prática física confirmada; conclua o caderno.":protect?["Trace o gesto guiado na placa A.","Reproduza o gesto sem guia na placa C.","Retorne à marca C e confirme a postura de repouso."][step]:identify?"Observe o objeto "+String.fromCharCode(65+step)+" e classifique o que realmente foi indicado.":"Posicione-se na marca "+String.fromCharCode(65+step)+" e observe o alvo mantendo a distância."};
}
export function activeDefenseContinuation(progress){
 return DEFENSE_CONTINUATION_IDS.find(id=>defenseContinuationView(progress,id).ready)??null;
}
const inside=(room,p,margin=.14)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=room.minX+margin&&p.x<=room.maxX-margin&&p.z>=room.minZ+margin&&p.z<=room.maxZ-margin;
const lineClear=(a,b,blocked)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.14));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
export function defenseContinuationLayout(defenseLayout,isBlocked){
 if(!defenseLayout||typeof isBlocked!=="function")return null;
 const {room}=defenseLayout,identify=[],marks=[];
 for(const d of identification){const f=defenseLayout[d.fixture];if(!f)return null;const p={x:f.x,z:f.z+f.d*.5+.66};if(!inside(room,p)||isBlocked(p.x,p.z))return null;
  identify.push(F({...p,id:d.id,kind:"defense-continuation",label:d.label,roomId:room.id,radius:1.0,lesson:DEFENSE_IDENTIFY,fixture:d.fixture}));}
 for(const d of stances){const f=defenseLayout[d.fixture],p={x:f.x,z:f.z+d.offset},target={x:f.x,z:f.z},approach={x:f.x,z:f.z+f.d*.5+.66};
  if(!inside(room,p,.5)||isBlocked(p.x,p.z)||!lineClear(p,approach,isBlocked))return null;
  marks.push(F({...p,id:d.id,kind:"defense-continuation",label:d.label,roomId:room.id,radius:.58,lesson:DEFENSE_STANCE,fixture:d.fixture,target:F(target),approach:F(approach),minDistance:d.offset-.52,maxDistance:d.offset+.52}));}
 const guards=protection.map((d,i)=>F({...((i===2?marks:identify)[i===0?0:2]),id:d.id,lesson:DEFENSE_PROTECTION,label:d.label,pattern:d.pattern}));
 return F({room,identify:F(identify),marks:F(marks),guards:F(guards),actors:F([...identify,...marks,...guards])});
}
export function defenseContinuationActors(progress,layout){
 const id=activeDefenseContinuation(progress);if(!id)return null;
 const view=defenseContinuationView(progress,id),actor=layout?.actors.find(a=>a.id===view.next);
 return actor?[actor]:[];
}
export function applyDefenseContinuationAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,type="interact",answer,points}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const fail=(message,extra={})=>({handled:true,ok:false,changed:false,progress,message,...extra});
 const id=actor.lesson,view=defenseContinuationView(progress,id);
 if(!registered||stage(progress?.records,"y1_defesa_mistica_01")!==8||progress?.defensePractice?.step!==6||id===DEFENSE_STANCE&&(stage(progress?.records,DEFENSE_IDENTIFY)!==8||progress.defenseContinuation?.identify!==3)||id===DEFENSE_PROTECTION&&(stage(progress?.records,DEFENSE_STANCE)!==8||progress.defenseContinuation?.stance!==3)||!events.includes("defense-orientation")||room!=="academic-floor-3"||!view.ready||activeDefenseContinuation(progress)!==id||!validDefenseContinuation(progress?.defenseContinuation,progress?.records))return fail("Conclua as aulas anteriores e obtenha a orientação de Defesa.");
 if(!inside(layout.room,position)||typeof isBlocked!=="function"||isBlocked(position.x,position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius||!lineClear(position,actor,isBlocked))return fail("Aproxime-se fisicamente do ponto autorizado.");
 if(view.done)return fail("Prática já verificada. Retorne ao caderno.");
 if(actorId!==view.next)return fail("Siga a ordem da prática: "+view.objective);
 const record={...(progress.defenseContinuation??empty())};
 if(id===DEFENSE_IDENTIFY){
  const task=identification[view.step];
  if(type==="interact")return fail(task.prompt,{choices:classes});
  if(type!=="classify"||!classes.some(c=>c.id===answer))return fail("Escolha uma classificação da prática.");
  if(answer!==task.answer){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:"Observe novamente o objeto: fonte, manifestação e efeito não são equivalentes. Não há penalidade de HP."};}
  record.identify++;return {handled:true,ok:true,changed:true,completed:record.identify===TOTAL,progress:{...progress,defenseContinuation:record},record,message:task.correct+" Registro "+record.identify+"/3."};
 }
 if(id===DEFENSE_PROTECTION){
  const task=protection[view.step];
  if(task.pattern){
   if(type==="interact")return fail("Trace o gesto de proteção nesta placa autorizada.",{gestureRequired:true,pattern:task.pattern});
   if(type!=="gesture")return fail("Use a placa didática.");
   const judged=evaluateLessonGesture(task.pattern,points);
   if(!judged.ok){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:judged.reason+" Precisão: "+judged.score+"%. Sem dano."};}
  }else if(type!=="interact"||Math.hypot(position.x-actor.target.x,position.z-actor.target.z)<actor.minDistance||Math.hypot(position.x-actor.target.x,position.z-actor.target.z)>actor.maxDistance||!lineClear(position,actor.approach,isBlocked))return fail("Retorne à marca de recuperação com a passagem livre.");
  record.protection=view.step+1;return {handled:true,ok:true,changed:true,completed:record.protection===TOTAL,progress:{...progress,defenseContinuation:record},record,message:task.pattern?"Gesto de proteção verificado na placa. Registro "+record.protection+"/3.":"Postura de repouso verificada. Nenhum feitiço desbloqueado."};
 }
 if(type!=="interact")return fail("Observe a manifestação a partir da marca; não conjure.");
 const distance=Math.hypot(position.x-actor.target.x,position.z-actor.target.z);
 if(distance<actor.minDistance||distance>actor.maxDistance||!lineClear(position,actor.approach,isBlocked))return fail("Mantenha-se inteiramente na marca e observe o aparelho pela linha livre. Não avance até o alvo.");
 record.stance++;return {handled:true,ok:true,changed:true,completed:record.stance===TOTAL,progress:{...progress,defenseContinuation:record},record,message:"Postura e distância verificadas a partir da marca "+String.fromCharCode(64+record.stance)+". Registro "+record.stance+"/3. Nenhuma conjuração ou dano."};
}
