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
export const CORUJALUME_ID='corujalume';
const OWL_EVENTS=F(['perch','flight','recorded']);
const recordValid=(r,events)=>Array.isArray(r)&&r.length>=1&&r.length<=events.length&&r.every((id,i)=>id===events[i]);
export const corujalumeEligible=f=>f?.registered===true&&f?.corujalumeStudy===true&&f?.accessEvents?.includes('orientation-first-year')===true&&f?.accessEvents?.includes('library-guidance')===true;
export const PIRILAMPO_ID='pirilampo-real';
const FIREFLY_EVENTS=F(['three-visible','two-visible','recorded']);
export const pirilampoEligible=f=>f?.registered===true&&f?.pirilampoStudy===true&&f?.accessEvents?.includes('botany-orientation')===true;
export const RAPOSA_ID='raposa-de-bruma';
const FOX_EVENTS=F(['crossing','trace-a','trace-b','recorded']);
export const raposaEligible=f=>f?.registered===true&&f?.raposaStudy===true&&f?.accessEvents?.includes('botany-orientation')===true;
const schema=F({raposa:[FOX_EVENTS,raposaEligible],lumifelis:[EVENTS,creatureEncounterEligible],corujalume:[OWL_EVENTS,corujalumeEligible],pirilampo:[FIREFLY_EVENTS,pirilampoEligible]});
export const validCreatureEncounters=r=>r===undefined||plain(r)&&r.version===1&&Object.keys(r).length>=2&&Object.keys(r).every(k=>k==='version'||Object.hasOwn(schema,k)&&recordValid(r[k],schema[k][0]));
export const creatureEncountersCoherent=(r,f)=>validCreatureEncounters(r)&&(r===undefined||Object.entries(schema).every(([k,[,eligible]])=>!r[k]||eligible(f)));
export const creatureEncountersClone=(r,f)=>creatureEncountersCoherent(r,f)&&r?salvageCreatureEncounters(r,f):undefined;
export function salvageCreatureEncounters(r,f){if(!plain(r)||r.version!==1)return undefined;const o={version:1};for(const [k,[events,eligible]] of Object.entries(schema))if(recordValid(r[k],events)&&eligible(f))o[k]=[...r[k]];return Object.keys(o).length>1?o:undefined;}
export const creatureEncounterStage=r=>validCreatureEncounters(r)?r?.lumifelis?.length??0:0;
export const corujalumeStage=r=>validCreatureEncounters(r)?r?.corujalume?.length??0:0;
export const pirilampoStage=r=>validCreatureEncounters(r)?r?.pirilampo?.length??0:0;
export const raposaStage=r=>validCreatureEncounters(r)?r?.raposa?.length??0:0;
export const creatureEncounterNotes=r=>[...(raposaStage(r)===4?[{id:RAPOSA_ID,title:"Raposa-de-Bruma",place:"Reserva Botânica · trilha oriental",detail:"Travessia observada do ponto seguro; dois vestígios conferidos na ordem em que apareceram. Não houve perseguição ou captura."}]:[]),...(creatureEncounterStage(r)===3?[{id:LUMIFELIS_ID,title:'Lumifelis',place:'Reserva Botânica',detail:'Observado nos dois pontos seguros da trilha, com deslocamento registrado. Não houve contato, captura ou identificação de poderes.'}]:[]),...(corujalumeStage(r)===3?[{id:CORUJALUME_ID,title:'Corujalume',place:'Patamar superior do Corujal',detail:'Observado em repouso e em um voo curto com retorno ao poleiro. Não houve captura, favor de correspondência, vínculo ou poder concedido.'}]:[]),...(pirilampoStage(r)===3?[{id:PIRILAMPO_ID,title:'Pirilampo-real',place:'Reserva Botânica · caminho do lago',detail:'Três sinais luminosos observados na primeira marca e dois na segunda. Regiões ocultas não foram contadas; nenhum espécime recolhido.'}]:[])];
const choices=F([{id:'contact',label:'Aproximação e vínculo confirmados.'},{id:'observed',label:'Duas posições e deslocamento observados; sem contato ou vínculo.'},{id:'power',label:'Poder arcano identificado pelo formato.'}]);
function clear(a,b,blocked){const n=Math.max(1,Math.ceil(dist(a,b)/.12));for(let i=0;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;}
export function creatureEncounterAction(record,f,action,{blocked,visible,settled,creaturePosition}={}){
 const no={handled:false,changed:false,record},i=creatureEncounterStage(record),a=LUMIFELIS_MARKS[i],p=action?.position;
 if(!a||!creatureEncounterEligible(f)||!creatureEncountersCoherent(record,f)||action?.room!=='garden'||action.actor!==a.id||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||typeof blocked!=='function'||dist(p,a)>a.radius||!clear(p,a,blocked))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=message=>reply(message,{changed:true,record:{...(record??{version:1}),lumifelis:EVENTS.slice(0,i+1)},completed:i===2});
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

export const CORUJALUME_MARKS=F([
 F({id:'corujalume-perch',kind:'creature-encounter',label:'Corujalume · observação do poleiro',x:5.2,z:-7.8,radius:.75}),
 F({id:'corujalume-flight',kind:'creature-encounter',label:'Corujalume · observar voo e pouso',x:8.8,z:-7.8,radius:.75}),
 F({id:'corujalume-record',kind:'creature-encounter',label:'Anotar voo observado',x:7,z:-10.8,radius:.70})
]);
export function corujalumeAction(record,f,action,{blocked,height,owl,replayLanded,canStart}={}){
 const no={handled:false,changed:false,record},i=corujalumeStage(record),a=CORUJALUME_MARKS[i],p=action?.position;
 if(!a||!corujalumeEligible(f)||!creatureEncountersCoherent(record,f)||action?.room!=='messenger-tower'||action.actor!==a.id||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y-6)>.25||typeof height!=='function'||height(p.x,p.z)<5.95||typeof blocked!=='function'||dist(p,a)>a.radius||!clear(p,a,blocked))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=(message,extra={})=>reply(message,{changed:true,record:{...(record??{version:1}),corujalume:OWL_EVENTS.slice(0,i+1)},completed:i===2,...extra});
 if(i===0){if(action.type!=='observe')return no;if(!owl?.visible||!owl.perched)return reply('Aguarde a coruja retornar ao poleiro.');return change('Corujalume observado em repouso. Caminhe à segunda marca para acompanhar o voo curto e o retorno.',{start:canStart===true});}
 if(i===1){if(action.type!=='observe')return no;if(!replayLanded)return reply(canStart?'Observe a demonstração de voo até retornar ao poleiro.':'Acompanhe o voo autorizado sem ultrapassar a marca.',{start:canStart===true});return change('Voo e retorno ao poleiro observados. Vá ao ponto de registro.');}
 const options=[{id:'flight','label':'Repouso, voo curto e retorno ao poleiro observados.'},{id:'pet','label':'Vínculo e autorização de transporte conquistados.'},{id:'power','label':'Poder mágico e capacidade de transporte comprovados.'}];
 if(action.type==='observe')return reply('O que a observação comprovou?',{choices:options});
 if(action.type!=='answer'||!options.some(c=>c.id===action.choice))return no;
 if(action.choice!=='flight')return reply('Apenas repouso e voo foram demonstrados; não houve vínculo ou uso mágico.',{choices:options});return change('Corujalume registrado no bestiário. Nenhum vínculo ou autorização de correspondência concedidos.');
}

// Two distinct live observation positions, not a timed memory quiz. The
// visible number is derived from the mounted moving group and never from a
// button alone; the hidden region is deliberately not extrapolated.
export const PIRILAMPO_MARKS=F([
 F({id:'pirilampo-first',kind:'creature-encounter',label:'Pirilampo-real · observar sinais A',x:0,z:-41,radius:.72}),
 F({id:'pirilampo-second',kind:'creature-encounter',label:'Pirilampo-real · observar sinais B',x:0,z:-43.1,radius:.72}),
 F({id:'pirilampo-report',kind:'creature-encounter',label:'Pirilampo-real · registrar observação',x:0,z:-45.6,radius:.72})
]);
export const PIRILAMPO_GROUPS=F([F({x:1.3,z:-41,count:3}),F({x:1.15,z:-43.1,count:2})]);
const COUNT_CHOICES=F([F({id:'two',label:'Dois sinais visíveis'}),F({id:'three',label:'Três sinais visíveis'}),F({id:'all',label:'A população inteira foi vista'})]);
const REPORT_CHOICES=F([F({id:'total',label:'São exatamente cinco indivíduos.'}),F({id:'limits',label:'Três sinais em A, dois em B; total da população desconhecido.'}),F({id:'catch',label:'Recolher os indivíduos para confirmar.'})]);
export function pirilampoAction(record,f,action,{blocked,observation}={}){
 const no={handled:false,changed:false,record},i=pirilampoStage(record),a=PIRILAMPO_MARKS[i],p=action?.position;
 if(!a||!pirilampoEligible(f)||!creatureEncountersCoherent(record,f)||action?.room!=='garden'||action.actor!==a.id||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||typeof blocked!=='function'||dist(p,a)>a.radius||!clear(p,a,blocked))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),choices=i<2?COUNT_CHOICES:REPORT_CHOICES;
 if(i<2){const group=PIRILAMPO_GROUPS[i];if(observation?.stage!==i||observation.count!==group.count||!observation.visible||!clear(p,group,blocked))return reply('Permaneça na marca e observe os sinais luminosos antes de anotar.');}
 if(action.type==='observe')return reply(i<2?'Quantos sinais luminosos distintos você observa na marca?':'O que as duas contagens realmente demonstraram?',{choices});
 if(action.type!=='answer'||!choices.some(c=>c.id===action.choice))return no;
 const expected=['three','two','limits'][i];if(action.choice!==expected)return reply('Conte somente os sinais visíveis nesta posição. Não presuma quantos indivíduos existem.',{choices});
 return reply(i===0?'Primeira contagem registrada. Caminhe até a segunda marca.':i===1?'Segunda contagem registrada. Vá à ficha na entrada da ponte.':'Pirilampo-real registrado no bestiário sem captura ou coleta.',{changed:true,record:{...(record??{version:1}),pirilampo:FIREFLY_EVENTS.slice(0,i+1)},completed:i===2});
}

// Existing legal east-side path. Do not move garden collision or existing
// anchors: Codex may extend the landscape outward while preserving these.
export const RAPOSA_MARKS=F([
 F({id:'raposa-crossing',kind:'creature-encounter',label:'Raposa-de-Bruma · aguardar travessia',x:8.5,z:-34.15,radius:.72}),
 F({id:'raposa-trace-a',kind:'creature-encounter',label:'Observar primeiro vestígio',x:10.8,z:-35.15,radius:.70}),
 F({id:'raposa-trace-b',kind:'creature-encounter',label:'Observar segundo vestígio',x:10.8,z:-36.85,radius:.70}),
 F({id:'raposa-report',kind:'creature-encounter',label:'Registrar travessia da Raposa-de-Bruma',x:9.2,z:-38.1,radius:.70})
]);
export const RAPOSA_ROUTE=F([F({x:10.8,z:-34.15}),F({x:10.8,z:-38.9})]);
const FOX_CHOICES=F([F({id:'chase',label:'Perseguir a criatura até seu abrigo.'}),F({id:'observed',label:'Travessia observada, dois vestígios na trilha, sem perseguição.'}),F({id:'capture',label:'Confirmar captura do espécime.'})]);
export function raposaAction(record,f,action,{blocked,motion}={}){
 const no={handled:false,changed:false,record},i=raposaStage(record),a=RAPOSA_MARKS[i],p=action?.position;
 if(!a||!raposaEligible(f)||!creatureEncountersCoherent(record,f)||action?.room!=='garden'||action.actor!==a.id||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||typeof blocked!=='function'||dist(p,a)>a.radius||!clear(p,a,blocked))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=message=>reply(message,{changed:true,record:{...(record??{version:1}),raposa:FOX_EVENTS.slice(0,i+1)},completed:i===3});
 if(i<3){if(action.type!=='observe')return no;if(!motion?.completed||!motion.traces?.[Math.max(0,i-1)])return reply('Aguarde a travessia do ponto seguro antes de conferir os vestígios.');if(i===0)return change('Travessia observada. Só agora siga pelo caminho livre até o primeiro vestígio.');if(i===1)return change('Primeiro vestígio registrado. Siga a trilha sem se aproximar da criatura.');return change('Segundo vestígio registrado. Vá à ficha de observação.');}
 if(action.type==='observe')return reply('O que a travessia e os vestígios demonstram?',{choices:FOX_CHOICES});
 if(action.type!=='answer'||!FOX_CHOICES.some(c=>c.id===action.choice))return no;
 if(action.choice!=='observed')return reply('O propósito é registrar a travessia sem seguir a criatura até o abrigo.',{choices:FOX_CHOICES});
 return change('Raposa-de-Bruma registrada no bestiário, sem captura ou novo pet.');
}
export function createRaposaMotion({blocked,stage=0,eligible=false}={}){
 if(typeof blocked!=='function'||!clear(RAPOSA_ROUTE[0],RAPOSA_ROUTE[1],blocked)||RAPOSA_MARKS.some(a=>blocked(a.x,a.z)))return null;
 let position={...RAPOSA_ROUTE[stage>0?1:0]},completed=stage>0,traces=[stage>0,stage>0],now=0,active=false;
 const reset=()=>{position={...RAPOSA_ROUTE[0]};completed=false;traces=[false,false];active=false;};
 const snapshot=()=>({stage,available:eligible,position:{...position},completed,traces:[...traces],moving:active,visible:eligible});
 function refresh(s,e){if(s===0&&stage!==0)reset();stage=s;eligible=e;if(s>0){position={...RAPOSA_ROUTE[1]};completed=true;traces=[true,true];active=false;}}
 function update(p,ms){
  if(!Number.isFinite(ms)||!Number.isFinite(p?.x)||!Number.isFinite(p?.z))return snapshot();
  const dt=now?Math.min(.12,Math.max(0,(ms-now)/1000)):0;now=ms;
  if(!eligible||stage!==0||completed)return snapshot();
  if(dist(p,RAPOSA_MARKS[0])>.95){if(active)reset();return snapshot();}
  active=true;position.z=Math.max(RAPOSA_ROUTE[1].z,position.z-dt*1.8);
  traces=RAPOSA_MARKS.slice(1,3).map(a=>position.z<=a.z);
  if(position.z<=RAPOSA_ROUTE[1].z+.001){completed=true;active=false;}
  return snapshot();
 }
 return {refresh,update,snapshot};
}
