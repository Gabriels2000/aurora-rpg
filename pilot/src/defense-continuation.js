// Defense 02/03 build on the same three physical devices. No combat,
// HP penalty, spell unlock, new room or authority is created here.
export const DEFENSE_IDENTIFY="y1_defesa_mistica_02",DEFENSE_STANCE="y1_defesa_mistica_03";
export const DEFENSE_CONTINUATION_IDS=Object.freeze([DEFENSE_IDENTIFY,DEFENSE_STANCE]);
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
export const defenseContinuationRequiredStep=s=>s===3?1:s===4?2:s===7?3:0;
const empty=()=>({version:1,identify:0,stance:0,mistakes:0});
export function validDefenseContinuation(record,records={}){
 const a=stage(records,DEFENSE_IDENTIFY),b=stage(records,DEFENSE_STANCE);
 if(record===undefined)return need(a)===0&&need(b)===0;
 if(!record||typeof record!=="object"||Array.isArray(record)||Object.keys(record).length!==4||record.version!==1||!Number.isInteger(record.identify)||!Number.isInteger(record.stance)||!Number.isInteger(record.mistakes)||record.identify<0||record.identify>3||record.stance<0||record.stance>3||record.mistakes<0||record.mistakes>9999)return false;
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
 return {...rest,records,...(validDefenseContinuation(r,records)?{defenseContinuation:r}:{})};
}
export function defenseContinuationView(progress,id){
 const valid=validDefenseContinuation(progress?.defenseContinuation,progress?.records),r=valid?(progress?.defenseContinuation??empty()):empty();
 const identify=id===DEFENSE_IDENTIFY,known=DEFENSE_CONTINUATION_IDS.includes(id),step=identify?r.identify:r.stance,s=stage(progress?.records,id),items=identify?identification:stances;
 const ready=known&&s>=3&&s<8;
 return {id,ready,step,total:TOTAL,done:step===TOTAL,mistakes:r.mistakes,next:step<TOTAL?items[step].id:null,
 objective:!ready?"Conclua a introdução da aula no caderno.":step===TOTAL?"Prática física confirmada; conclua o caderno.":identify?"Observe o objeto "+String.fromCharCode(65+step)+" e classifique o que realmente foi indicado.":"Posicione-se na marca "+String.fromCharCode(65+step)+" e observe o alvo mantendo a distância."};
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
 return F({room,identify:F(identify),marks:F(marks),actors:F([...identify,...marks])});
}
export function defenseContinuationActors(progress,layout){
 const id=activeDefenseContinuation(progress);if(!id)return null;
 const view=defenseContinuationView(progress,id),actor=layout?.actors.find(a=>a.id===view.next);
 return actor?[actor]:[];
}
export function applyDefenseContinuationAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,type="interact",answer}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const fail=(message,extra={})=>({handled:true,ok:false,changed:false,progress,message,...extra});
 const id=actor.lesson,view=defenseContinuationView(progress,id);
 if(!registered||stage(progress?.records,"y1_defesa_mistica_01")!==8||progress?.defensePractice?.step!==6||id===DEFENSE_STANCE&&(stage(progress?.records,DEFENSE_IDENTIFY)!==8||progress.defenseContinuation?.identify!==3)||!events.includes("defense-orientation")||room!=="academic-floor-3"||!view.ready||activeDefenseContinuation(progress)!==id||!validDefenseContinuation(progress?.defenseContinuation,progress?.records))return fail("Conclua as aulas anteriores e obtenha a orientação de Defesa.");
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
 if(type!=="interact")return fail("Observe a manifestação a partir da marca; não conjure.");
 const distance=Math.hypot(position.x-actor.target.x,position.z-actor.target.z);
 if(distance<actor.minDistance||distance>actor.maxDistance||!lineClear(position,actor.approach,isBlocked))return fail("Mantenha-se inteiramente na marca e observe o aparelho pela linha livre. Não avance até o alvo.");
 record.stance++;return {handled:true,ok:true,changed:true,completed:record.stance===TOTAL,progress:{...progress,defenseContinuation:record},record,message:"Postura e distância verificadas a partir da marca "+String.fromCharCode(64+record.stance)+". Registro "+record.stance+"/3. Nenhuma conjuração ou dano."};
}
