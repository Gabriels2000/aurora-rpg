// Canonical second-semester control exercises; only already learned and
// supervised spells on their original physical targets. No new spell grants.
import {PRACTICE_STATIONS,practiceActor} from "./practice-progress.js";
import {verifiedPracticeChallenge} from "./practice-challenge.js";
import {castleMagicTarget} from "./castle-magic-progress.js";
export const MAGIC_WORKSHOP_IDS=Object.freeze(Array.from({length:13},(_,i)=>"y1_magia_"+(16+i)));
const phases=[3,4,7],F=Object.freeze;
const cast=(spell,kind,objective)=>F({spell,kind:"cast",profile:"course_"+kind+"_"+spell,objective,pose:kind==="pose"});
const check=(spell,objective)=>F({spell,kind:"inspect",objective});
const field=(spell,target,objective)=>F({spell,kind:"castle",target,objective});
const dailyTarget=F({spell:"refectio_minor",kind:"castle",target:"castle-refectio-reading-disc",objective:"Visite a rosácea do Salão de Convivência. Repare somente os fragmentos autorizados ou confira a conservação já registrada."});
const defs=[
 [[cast("aqua","large","Centralize a abertura ampla do recipiente e controle a dosagem.")],[cast("sphaera","large","Centralize o aro e ajuste as duas dimensões do modelo.")],[cast("refectio_minor","large","Alinhe a bandeja ampla e compare os três encaixes.")]],
 [[cast("motus","small","Alinhe a pequena ficha na faixa estreita de mira e percorra o trilho.")],[cast("aeris_levitas","small","Centre a ficha pequena e eleve até o aro, depois devolva à base.")],[cast("flamma_minor","small","Centralize a marca pequena do indicador fictício e controle a intensidade.")]],
 [[check("ventus","Examine o eixo do cata-vento: o painel está preparado com a mira fora do centro."),cast("ventus","diagnose","Corrija o eixo antes dos dois pulsos de ar.")],[check("motus","Examine o trilho e preveja a falha de saltar a trajetória."),cast("motus","diagnose","Corrija a trajetória da ficha desde o início, sem saltos.")],[cast("aqua","diagnose","Corrija a mira inicial e controle a dosagem sem ultrapassar a marca.")]],
 [[cast("ventus","pose","Volte o corpo para o eixo do aparelho e estabilize a mira.")],[cast("motus","pose","Volte o corpo ao trilho antes de mover a ficha.")],[cast("custodia_minor","pose","Alinhe o corpo à placa antes de iniciar a película limitada.")]],
 [[cast("ventus","integrated","Primeiro controle o cata-vento."),cast("motus","integrated","Depois desloque somente a ficha no próprio trilho.")],[cast("aqua","integrated","Dose água no recipiente."),cast("aeris_levitas","integrated","Eleve a ficha e devolva à base.")],[cast("sphaera","integrated","Estabilize o modelo esférico."),cast("custodia_minor","integrated","Proteja somente a placa."),cast("refectio_minor","integrated","Reúna apenas os três fragmentos autorizados.")]],
 [[cast("aqua","daily","Encha o pequeno recipiente de aferição, sem alterar outras fontes.")],[cast("motus","daily","Ajuste a peça leve de um mecanismo no trilho, sem mover outros objetos.")],[dailyTarget]],
 [[check("custodia_minor","Examine a placa que recebe somente o pulso fictício no próprio suporte."),cast("custodia_minor","safe","Proteja apenas a placa, encerre a película.")],[cast("aeris_levitas","safe","Eleve a ficha e devolva à base, sem deslocar a estrutura.")],[cast("flamma_minor","safe","Controle a faixa arcana do indicador, sem chama externa.")]],
 [[cast("ventus","sequence","Primeira resposta: corrente no cata-vento."),cast("motus","sequence","Segunda resposta: ficha no trilho.")],[cast("sphaera","sequence","Ajuste ambas as dimensões."),cast("refectio_minor","sequence","Em seguida, compare as três bordas.")],[cast("aqua","sequence","Dose no recipiente."),cast("aeris_levitas","sequence","Depois eleve e devolva a ficha.")]],
 [[check("motus","Observe o trilho e a posição do batente antes de retomar Motus."),cast("motus","review","Centralize a mira e percorra o trilho.")],[check("refectio_minor","Examine as bordas independentes do modelo."),cast("refectio_minor","review","Associe cada fragmento ao encaixe correto.")],[cast("aqua","review","Confira dosagem e retorno do indicador.")]],
 [[cast("ventus","independent","Mantenha dois pulsos precisos na janela estreita.")],[cast("sphaera","independent","Ajuste a largura e altura sem ultrapassar o aro.")],[cast("custodia_minor","independent","Observe a perturbação e encerre a película após a passagem.")]],
 [[cast("motus","feedback","Primeira tentativa controlada na faixa ampla.")],[cast("motus","retry","Repita com mira reduzida, conservando a trajetória.")],[cast("ventus","retry","Aplique o feedback de centralização aos dois pulsos de ar.")]],
 [[field("ventus","castle-ventus-vane","Localize o mostrador dos ventos na Galeria de Clubes e registre sua marca de montagem.")],[field("motus","castle-motus-plaque","Registre a marca de encaixe da placa móvel na Galeria da Taça.")],[field("refectio_minor","castle-refectio-reading-disc","Confira a referência de conservação na rosácea do Salão de Convivência, sem duplicar a observação.")]],
 [[cast("flamma_minor","final","Demonstre o controle do indicador fictício."),cast("custodia_minor","final","Proteja exclusivamente a placa.")],[cast("aeris_levitas","final","Demonstre elevação e retorno."),cast("sphaera","final","Estabilize as dimensões do modelo.")],[cast("aqua","final","Dose a quantidade indicada."),cast("refectio_minor","final","Reúna as bordas autorizadas."),cast("ventus","final","Controle os dois pulsos."),cast("motus","final","Ajuste a ficha no trilho.")]]
];
export const MAGIC_WORKSHOP=F(defs.flatMap((items,i)=>items.map((tasks,j)=>F({lesson:MAGIC_WORKSHOP_IDS[i],stage:phases[j],tasks:F(tasks)}))));
const empty=()=>({version:1,steps:Array(18).fill(0)}),stage=(records,id)=>records?.[id]?.stage??0;
export function validMagicWorkshop(record,records={}){
 if(record===undefined)return MAGIC_WORKSHOP.every(s=>stage(records,s.lesson)<=s.stage);
 if(!record||Array.isArray(record)||Object.keys(record).length!==2||record.version!==1||!Array.isArray(record.steps)||![18,MAGIC_WORKSHOP.length].includes(record.steps.length))return false;
 for(const [i,s] of MAGIC_WORKSHOP.entries()){const n=record.steps[i]??0,current=stage(records,s.lesson);
  if(!Number.isInteger(n)||n<0||n>s.tasks.length||current>s.stage&&n!==s.tasks.length||n>0&&(current<s.stage||i>0&&record.steps[i-1]!==MAGIC_WORKSHOP[i-1].tasks.length||stage(records,"y1_magia_15")!==8))return false;}
 return record.steps.some(n=>n>0);
}
export function recoverMagicWorkshop(progress){
 const {magicWorkshop:old,...rest}=progress,records={...rest.records},record=empty();if(old?.steps?.length===MAGIC_WORKSHOP.length)record.steps=Array(MAGIC_WORKSHOP.length).fill(0);
 for(const [i,s] of MAGIC_WORKSHOP.entries()){
  const r=records[s.lesson],n=old?.steps?.[i]??0,prior=i===0?stage(records,"y1_magia_15")===8:record.steps[i-1]===MAGIC_WORKSHOP[i-1].tasks.length;
  if(!r||!prior||r.stage<s.stage||!Number.isInteger(n)||n<0||n>s.tasks.length||r.stage>s.stage&&n!==s.tasks.length){if(r&&r.stage>=s.stage)records[s.lesson]={stage:s.stage,step:0,mistakes:r.mistakes};for(const id of MAGIC_WORKSHOP_IDS.slice(MAGIC_WORKSHOP_IDS.indexOf(s.lesson)+1))delete records[id];break;}
  if(i<record.steps.length)record.steps[i]=n;
 }
 return {...rest,records,...(validMagicWorkshop(record,records)?{magicWorkshop:record}:{})};
}
export function magicWorkshopView(progress,id=null){
 const r=progress?.magicWorkshop??empty(),index=MAGIC_WORKSHOP.findIndex((s,i)=>(!id||s.lesson===id)&&stage(progress?.records,s.lesson)===s.stage&&(r.steps[i]??0)<s.tasks.length);
 if(index<0)return null;const spec=MAGIC_WORKSHOP[index],step=r.steps[index]??0,task=spec.tasks[step],station=PRACTICE_STATIONS.find(s=>s.spell===task.spell);
 return {kind:"magic-workshop",lesson:spec.lesson,stage:spec.stage,index,step,total:spec.tasks.length,task,station,objective:task.objective};
}
export function magicWorkshopAuthorized(progress,events,practice,castle){
 if(!validMagicWorkshop(progress?.magicWorkshop,progress?.records))return false;
 if(!progress?.magicWorkshop)return true;
 return events?.includes("orientation-first-year")===true&&MAGIC_WORKSHOP.every((s,i)=>s.tasks.slice(0,progress.magicWorkshop.steps[i]??0).every(t=>practice?.completed?.includes(t.spell)&& (t.kind!=="castle"||castle?.completed?.includes(t.target))));
}
const facing=(p,target,yaw)=>{const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz);return Number.isFinite(yaw)&&d>.01&&(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d>=Math.cos(Math.PI/6);};
export function applyMagicWorkshopAction(progress,{registered=false,events=[],practice,castle,room,actor,position,isBlocked,supervised=false,type="interact",spell,yaw,receipt}={}){
 const view=magicWorkshopView(progress),fail=(message,extra={})=>({ok:false,changed:false,progress,message,...extra});
 if(!view||!registered||!magicWorkshopAuthorized(progress,events,practice,castle)||!events.includes("orientation-first-year")||!practice?.completed?.includes(view.task.spell))return fail("Conclua a aplicação supervisionada canônica antes do exercício de revisão.");
 const {task,station}=view,isCastle=task.kind==="castle",target=isCastle?castleMagicTarget(task.target):practiceActor(station);
 if(!actor||actor.id!==target.id||room!==(isCastle?target.room:"academic-floor-4")||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||Math.hypot(position.x-target.x,position.z-target.z)>target.radius||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Siga ao ponto autorizado: "+task.objective);
 const distance=Math.hypot(position.x-target.x,position.z-target.z),n=Math.ceil(distance/.12);for(let i=1;i<=n;i++){const t=i/n;if(isBlocked(position.x+t*(target.x-position.x),position.z+t*(target.z-position.z)))return fail("O caminho à marca está obstruído.");}
 if(isCastle){if(!castle?.completed?.includes(task.target)||type!=="verify")return fail("Realize primeiro a aplicação legítima no suporte, ou confira a observação já registrada.");}
 else {
  if(!supervised)return fail("A revisão exige o horário de Magia e a Sala de Prática Supervisionada, conforme a orientação de Celestine.");
  if(task.pose&&!facing(position,station,yaw))return fail("Volte o corpo para o alvo antes de conjurar.");
  if(task.kind==="inspect"){if(type!=="interact")return fail("Examine o suporte antes de preparar a magia.");}
  else{
   if(type==="interact")return fail(task.objective,{challengeRequired:true,station:{...station,spell:task.profile,courseSpell:task.spell,magicWorkshop:true}});
   if(type!=="cast"||spell!==task.spell||!verifiedPracticeChallenge(receipt,task.profile))return fail("Comprove a mira e o controle do exercício autorizado.");
  }
 }
 const record={version:1,steps:[...(progress.magicWorkshop??empty()).steps]};while(record.steps.length<=view.index)record.steps.push(0);if(record.steps.length>18&&record.steps.length<MAGIC_WORKSHOP.length)while(record.steps.length<MAGIC_WORKSHOP.length)record.steps.push(0);record.steps[view.index]++;
 return {changed:true,ok:true,progress:{...progress,magicWorkshop:record},handled:true,...(task.kind==="cast"?{cast:spell,station}:{}),message:task.kind==="inspect"?"Leia a marca do suporte: o próximo desafio exige corrigir o controle, sem força adicional.":isCastle?"Aplicação legítima conferida e registrada no exercício, sem recompensa duplicada.":"Controle verificado. Observe a resposta do objeto antes de continuar."};
}
