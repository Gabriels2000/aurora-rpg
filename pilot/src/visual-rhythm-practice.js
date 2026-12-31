// Original academic visual patterns supplied by the Aurora Year 1 lessons.
// No notes, sound, musical recording, audio clock, tempo, or external service.
export const VISUAL_RHYTHM_IDS=Object.freeze(["y1_musica_arcana_01","y1_musica_arcana_02","y1_musica_arcana_03","y1_musica_arcana_04","y1_musica_arcana_05","y1_musica_arcana_06","y1_musica_arcana_07","y1_musica_arcana_08"]);
export const VISUAL_RHYTHM_SECTOR="academic-floor-7",VISUAL_RHYTHM_ROOM="atelie_de_runas_e_artes";
export const RHYTHM_SYMBOLS=Object.freeze(["circle","double","pause","diamond"]);
export const RHYTHM_ACTORS=Object.freeze(Object.fromEntries(["panel",...RHYTHM_SYMBOLS].map(k=>[k,"visual-rhythm-"+k])));
export const VISUAL_RHYTHM_EXERCISES=Object.freeze([
 Object.freeze({title:"Ritmo como sequência visual",patterns:[["circle","circle","pause","diamond"],["diamond","pause","circle","diamond"]]}),
 Object.freeze({title:"Pulsação por formas",patterns:[["circle","pause","double"],["double","pause","circle"]]}),
 Object.freeze({title:"Padrões de luz",patterns:[["circle","pause","diamond"],["diamond","circle","pause","circle"]]}),
 Object.freeze({title:"Símbolos de duração",patterns:[["circle","double","pause","diamond"],["double","pause","circle","diamond"]]}),
 Object.freeze({title:"Repetição e pausa visual",patterns:[["circle","diamond","pause","circle","diamond"],["double","pause","double","pause","diamond"]]}),
 Object.freeze({title:"Sequências de dois sinais",patterns:[["circle","diamond"],["double","pause"]]}),
 Object.freeze({title:"Sequências de três sinais",patterns:[["double","pause","diamond"],["diamond","circle","double"]]}),
 Object.freeze({title:"Reconhecer padrão",patterns:[["circle","diamond","circle","diamond"],["double","pause","double","pause"]]})
].map(e=>Object.freeze({...e,patterns:Object.freeze(e.patterns.map(Object.freeze))})));
const routes=VISUAL_RHYTHM_EXERCISES.map(e=>Object.freeze(e.patterns.flatMap(p=>["panel",...p,"panel"])));
const empty=()=>({version:1,steps:VISUAL_RHYTHM_IDS.map(()=>0),mistakes:0});
const copy=p=>({version:1,steps:VISUAL_RHYTHM_IDS.map((_,i)=>p.steps[i]??0),mistakes:p.mistakes});
const symbols={circle:"○",double:"○○",pause:"—",diamond:"◇"};
export const rhythmGlyph=s=>symbols[s]??"";
export function validVisualRhythm(r,records={}){
 const newMastery=VISUAL_RHYTHM_IDS.slice(3).every((id,i)=>(records[id]?.stage??0)<8||r?.steps?.[i+3]===routes[i+3].length);
 return newMastery&&(r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.steps)&&[3,5,VISUAL_RHYTHM_IDS.length].includes(r.steps.length)&&r.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=routes[i].length&&(!s||records[VISUAL_RHYTHM_IDS[i]]?.stage>=3))&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999);
}
export const visualRhythmAuthorized=(p,events)=>validVisualRhythm(p?.visualRhythm,p?.records)&&(p?.visualRhythm===undefined||events?.includes("library-guidance")===true);
export function visualRhythmView(p,id){
 const rec=validVisualRhythm(p?.visualRhythm,p?.records)&&p?.visualRhythm?copy(p.visualRhythm):empty();
 let index=VISUAL_RHYTHM_IDS.indexOf(id);if(index<0)index=VISUAL_RHYTHM_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&p.records[l].stage<8);
 if(index<0)index=VISUAL_RHYTHM_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&rec.steps[i]<routes[i].length);
 if(index<0)index=Math.max(0,rec.steps.findLastIndex((n,i)=>n===routes[i].length));
 const exercise=VISUAL_RHYTHM_EXERCISES[index],step=rec.steps[index],total=routes[index].length,done=step===total,ready=p?.records?.[VISUAL_RHYTHM_IDS[index]]?.stage>=3;
 const split=exercise.patterns[0].length+2,patternIndex=step>=split?1:0,pattern=exercise.patterns[patternIndex],local=step-(patternIndex?split:0),filled=Math.min(pattern.length,Math.max(0,local-1)),next=routes[index][step]??null;
 const objective=done?"Os dois padrões foram comparados. Conclua a avaliação acadêmica.":!ready?"Estude as três primeiras etapas da aula de Música Arcana.":local===0?"Consulte o painel físico para iniciar o padrão "+(patternIndex+1)+".":next==="panel"?"Retorne ao painel e compare todas as posições do registro.":"Selecione a próxima ficha física conforme o modelo. A ordem, não a velocidade, é o critério.";
 return {...rec,index,id:VISUAL_RHYTHM_IDS[index],step,total,done,ready,patternIndex,pattern:[...pattern],record:pattern.slice(0,filled),filled,next,objective,phase:done?"done":local===0?"prepare":next==="panel"?"verify":"select"};
}
export function visualRhythmLayout(plan){
 if(plan?.id!==VISUAL_RHYTHM_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===VISUAL_RHYTHM_ROOM&&!r.locked);if(!room)return null;
 // Existing non-hero rune desk, west side closer to the entrance. Three
 // other engraving stations and their narrative access remain unmodified.
 const desk=plan.props.filter(f=>f.kind==="rune"&&f.x>room.minX&&f.x<room.maxX&&f.z>room.minZ&&f.z<room.maxZ).sort((a,b)=>a.x-b.x||b.z-a.z)[0];if(!desk)return null;
 const actor=(key,label,x,z,radius)=>({id:RHYTHM_ACTORS[key],key,label,x,z,radius,kind:"visual-rhythm",roomId:room.id});
 const tokens=RHYTHM_SYMBOLS.map((s,i)=>({symbol:s,x:desk.x+(i-1.5)*.56,z:desk.z+.40}));
 const actors=[actor("panel","Painel visual · Bellamy",desk.x-desk.w/2-.66,desk.z,.72),...tokens.map(t=>actor(t.symbol,({circle:"Ficha ○ · círculo/disco",double:"Ficha ○○ · grupo duplo",pause:"Ficha — · pausa visual",diamond:"Ficha ◇ · losango"})[t.symbol],t.x,desk.z+desk.d/2+.64,.38))];
 return {room,desk,tokens,actors};
}
const inside=(r,p)=>p.x>=r.minX+.12&&p.x<=r.maxX-.12&&p.z>=r.minZ+.12&&p.z<=r.maxZ-.12;
export function applyVisualRhythmAction(progress,{registered,events,actorId,room,position,layout,isBlocked}={}){
 const v=visualRhythmView(progress),actor=layout?.actors.find(a=>a.id===actorId),fail=message=>({handled:true,ok:false,changed:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("library-guidance")||room!==VISUAL_RHYTHM_SECTOR||!visualRhythmAuthorized(progress,events))return fail("Receba a orientação da Biblioteca Central para acessar o Ateliê de Runas e Artes.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||!inside(layout.room,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.025||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da ficha ou do painel.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return fail("Um obstáculo impede o acesso ao painel.");}
 if(!v.ready||v.done)return fail(v.objective);
 const record=copy(v),change=(ok,message,extra={})=>({handled:true,changed:true,ok,progress:{...progress,visualRhythm:record},message,...extra});
 if(actor.key!==v.next){
  if(actor.key==="panel"&&v.phase==="select")return {handled:true,changed:false,ok:true,progress,message:"Modelo: "+v.pattern.map(rhythmGlyph).join(" ")+" · Registro: "+v.record.map(rhythmGlyph).join(" ")+" · "+v.objective};
  if(v.phase!=="select")return fail(v.objective);
  record.mistakes=Math.min(9999,record.mistakes+1);return change(false,"Essa ficha não coincide com a posição atual. Compare o modelo e o registro antes de tentar novamente.");
 }
 record.steps[v.index]++;
 const after=visualRhythmView({...progress,visualRhythm:record},v.id);
 const message=after.done?"Dois padrões visuais conferidos, sem som e sem conceder nova magia.":v.phase==="prepare"?"Modelo "+(v.patternIndex+1)+": "+v.pattern.map(rhythmGlyph).join(" ")+". Reproduza as posições na bancada, sem pressa.":v.phase==="verify"?"Padrão conferido. "+after.objective:"Ficha registrada: "+after.record.map(rhythmGlyph).join(" ")+" · "+after.objective;
 return change(true,message,{completed:after.done,action:v.phase==="select"?"token":v.phase,target:actor.key});
}
