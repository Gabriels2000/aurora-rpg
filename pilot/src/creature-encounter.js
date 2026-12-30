// First local encounter lifecycle. The existing school replicas are separate.
// Species name is canonical; the garden route and proxy silhouette are a
// proposed original gameplay implementation, not a rule of world biology.
export const LUMIFELIS_ID='lumifelis';
const F=Object.freeze;
export const LUMIFELIS_MARKS=F([
 F({id:'lumifelis-observe-a',kind:'creature-encounter',label:'Observar Lumifelis · ponto seguro',x:-1.4,z:-35,radius:.85}),
 F({id:'lumifelis-observe-b',kind:'creature-encounter',label:'Observar de novo · ponto seguro',x:-1.4,z:-39,radius:.85}),
 F({id:'lumifelis-record',kind:'creature-encounter',label:'Anotar observação da criatura',x:-.55,z:-33.1,radius:.7})
]);
export const LUMIFELIS_ROUTE=F([F({x:2.65,z:-35}),F({x:2.65,z:-39})]);
const EVENTS=F(['observed-a','observed-b','recorded']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
export const creatureEncounterEligible=f=>f?.registered===true&&f?.lumifelisStudy===true&&f?.accessEvents?.includes('botany-orientation')===true;
export const validCreatureEncounters=r=>r===undefined||plain(r)&&Object.keys(r).length===2&&r.version===1&&Array.isArray(r.lumifelis)&&r.lumifelis.length>=1&&r.lumifelis.length<=3&&r.lumifelis.every((id,i)=>id===EVENTS[i]);
export const creatureEncountersCoherent=(r,f)=>validCreatureEncounters(r)&&(r===undefined||creatureEncounterEligible(f));
export const creatureEncountersClone=(r,f)=>creatureEncountersCoherent(r,f)&&r?{version:1,lumifelis:[...r.lumifelis]}:undefined;
export const creatureEncounterStage=r=>validCreatureEncounters(r)?r?.lumifelis?.length??0:0;
export const creatureEncounterNotes=r=>creatureEncounterStage(r)===3?[{id:LUMIFELIS_ID,title:'Lumifelis',place:'Reserva Botânica',detail:'Observado nos dois pontos seguros da trilha, com deslocamento registrado. Não houve contato, captura ou identificação de poderes.'}]:[];
const choices=F([{id:'contact',label:'Aproximação e vínculo confirmados.'},{id:'observed',label:'Duas posições e deslocamento observados; sem contato ou vínculo.'},{id:'power',label:'Poder arcano identificado pelo formato.'}]);
function clear(a,b,blocked){const n=Math.max(1,Math.ceil(dist(a,b)/.12));for(let i=0;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
export function creatureEncounterAction(record,f,action,{blocked,visible,settled,creaturePosition}={}){
 const no={handled:false,changed:false,record},i=creatureEncounterStage(record),a=LUMIFELIS_MARKS[i],p=action?.position;
 if(!a||!creatureEncounterEligible(f)||!creatureEncountersCoherent(record,f)||action?.room!=='garden'||action.actor!==a.id||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||typeof blocked!=='function'||dist(p,a)>a.radius||!clear(p,a,blocked))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=message=>reply(message,{changed:true,record:{version:1,lumifelis:EVENTS.slice(0,i+1)},completed:i===2});
 if(i<2){if(action.type!=='observe')return no;if(!visible||!settled||!Number.isFinite(creaturePosition?.x)||!Number.isFinite(creaturePosition?.z)||dist(creaturePosition,LUMIFELIS_ROUTE[i])>.16||dist(p,creaturePosition)<2.25||!clear(p,creaturePosition,blocked))return reply('Aguarde a criatura voltar ao ponto de observação e permaneça na marca de segurança.');return change(i===0?'Primeira posição observada. A criatura segue lentamente para outra área da trilha. Caminhe pela margem até a segunda marca.':'Segunda posição observada. Retorne à ficha para registrar apenas o deslocamento que viu.');}
 if(action.type==='observe')return reply('O que as duas observações realmente demonstraram?',{choices});
 if(action.type!=='answer'||!choices.some(c=>c.id===action.choice))return no;
 if(action.choice!=='observed')return reply('O deslocamento e as posições foram observados; não houve contato, vínculo ou estudo de poderes.',{choices});
 return change('Lumifelis registrado no bestiário como observado na Reserva Botânica. Temporus permanece seu único companheiro.');
}
// Local bounded state, no save writes or per-frame allocations of meshes.
export function createLumifelisMotion({blocked,stage=0,eligible=false}={}){
 if(typeof blocked!=='function'||!clear(LUMIFELIS_ROUTE[0],LUMIFELIS_ROUTE[1],blocked))return null;
 let index=Math.min(stage,1),position={...LUMIFELIS_ROUTE[index]},enabled=eligible,now=0,retreat=false,yaw=0;
 const snapshot=()=>({position:{...position},visible:enabled&&!retreat,settled:enabled&&!retreat&&dist(position,LUMIFELIS_ROUTE[index])<.07,yaw,stage,available:enabled});
 function refresh(next,allowed){stage=next;index=Math.min(stage,1);enabled=allowed;}
 function update(player,ms){if(!Number.isFinite(ms)||!Number.isFinite(player?.x)||!Number.isFinite(player?.z))return snapshot();const dt=now?Math.max(0,Math.min(.12,(ms-now)/1000)):0;now=ms;
  if(!enabled||dist(player,position)>13){retreat=false;return snapshot();}
  const close=dist(player,position),anchorDistance=dist(player,LUMIFELIS_ROUTE[index]);if(close<1.8||anchorDistance<1.8)retreat=true;else if(close>2.8&&anchorDistance>2.8)retreat=false;
  // Pause the observable state when approached. The proxy backs away along
  // the SAME legal path and returns once the observer retreats.
  const target=retreat?LUMIFELIS_ROUTE[1-index]:LUMIFELIS_ROUTE[index],d=dist(position,target);if(d>.005&&dt>0){const span=Math.min(d,dt*(retreat?1.65:1.05)),x=position.x+(target.x-position.x)*span/d,z=position.z+(target.z-position.z)*span/d;if(clear(position,{x,z},blocked)){yaw=Math.atan2(x-position.x,z-position.z);position={x,z};}}
  return snapshot();
 }
 return {refresh,update,snapshot};
}
