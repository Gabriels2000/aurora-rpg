import {HERBOLOGY_FINAL,finalHerbologyBench} from "./herbology-year1-final-lessons.js";
import {HERBOLOGY_S2_MORE,s2MoreHerbologyBench} from "./herbology-s2-more-lessons.js";
import {HERBOLOGY_ADVANCED,advancedHerbologyBench} from "./herbology-advanced-lessons.js";
import {gardenExpansion} from "./garden-expansion.js";
import {HERBOLOGY_LATER} from "./herbology-later-lessons.js";
import {HERBOLOGY_SPECIES} from "./herbology-more-lessons.js";
// Fictional didactic specimens only. No real harvesting, treatment, consumable,
// species identification outside the supplied models, or item rewards.
export const HERBOLOGY_IDS=Object.freeze(["y1_herbologia_01","y1_herbologia_02"]);
export const HERBOLOGY_PHYSICAL_IDS=Object.freeze([...HERBOLOGY_IDS,"y1_herbologia_03","y1_herbologia_04",...HERBOLOGY_SPECIES.map((_,i)=>"y1_herbologia_0"+(5+i)),...HERBOLOGY_LATER.map(x=>x.id),...HERBOLOGY_ADVANCED.map(x=>x.id),...HERBOLOGY_S2_MORE.map(x=>x.id),...HERBOLOGY_FINAL.map(x=>x.id)]);
const prefix="herbology-lab-";
const modelStudies=Object.freeze([...HERBOLOGY_ADVANCED,...HERBOLOGY_S2_MORE,...HERBOLOGY_FINAL]);
export const HERBOLOGY_ACTORS=Object.freeze(Object.fromEntries(["lumi","bruma","trayG","trayS","unknown","record","root","stem","leaf","foliageA","foliageB","foliageUnknown","foliageRecord","lily","lilyIncomplete","lilyReference","lilyRecord",...HERBOLOGY_SPECIES.flatMap(r=>[r.key+"Full",r.key+"Partial",r.key+"Record"]),...HERBOLOGY_LATER.flatMap(r=>[r.key+"Full",r.key+"Partial",r.key+"Record"]),...modelStudies.flatMap(r=>[r.key+"Full",r.key+"Partial",r.key+"Label",r.key+"Record"])].map(k=>[k,prefix+k])));
const A=HERBOLOGY_ACTORS;
const route=Object.freeze([[A.lumi,A.trayG,A.bruma,A.trayS,A.unknown,A.record],[A.root,A.stem,A.leaf,A.unknown,A.record],[A.foliageA,A.foliageB,A.foliageUnknown,A.foliageRecord],[A.lilyReference,A.lily,A.lilyIncomplete,A.lilyRecord],...HERBOLOGY_SPECIES.map(r=>[A[r.key+"Full"],A[r.key+"Partial"],A[r.key+"Record"]]),...HERBOLOGY_LATER.map(r=>[A[r.key+"Full"],A[r.key+"Partial"],A[r.key+"Record"]]),...modelStudies.map(r=>(r.order??["Full","Partial","Label","Record"]).map(k=>A[r.key+k]))]);
const objectives=[
 ["Examine a réplica de folha arredondada e confira seu selo.","Compare a etiqueta com as bandejas físicas; registre a bandeja indicada.","Examine a réplica de folha serrilhada e o segundo selo.","Confronte o segundo selo com as bandejas; registre a escolha correta.","Examine o terceiro modelo, sem etiqueta.","Use o fichário para registrar a ausência de identificação. Não toque no modelo."],
 ["Examine o relevo da base do modelo didático, abaixo da linha do solo.","Siga a parte que liga a base às folhas.","Observe a estrutura na extremidade do modelo.","Observe o recipiente opaco sem abrir nem retirar a réplica.","Registre somente as partes efetivamente observadas na ficha incompleta."],
 ["Compare a folha arredondada e o selo de gota.","Compare a folha serrilhada e o selo espiral.","Examine o modelo sem etiqueta.","Registre a distinção no fichário."],
 ["Observe a prancha didática do Lírio de Luz.","Compare a réplica de flor inteira sobre a bandeja.","Compare a réplica incompleta na outra bandeja.","Registre o que está confirmado e o que não está."],...HERBOLOGY_SPECIES.map(r=>["Examine o modelo inteiro de "+r.name+": "+r.mark+".","Compare o modelo incompleto: "+r.contrast+".","Registre a diferença no fichário, sem inventar propriedades."]),...HERBOLOGY_LATER.map(r=>["Examine: "+r.first+".","Compare: "+r.second+".","Registre a comparação no fichário."]),...modelStudies.map(r=>(r.order??["Full","Partial","Label","Record"]).map(k=>({Full:"Examine: "+r.first+".",Partial:"Compare: "+r.second+".",Label:"Confira: "+r.label+".",Record:"Registre a evidência no fichário da Botânica."})[k]))
];
export const HERBOLOGY_FIELDS=Object.freeze([
 Object.freeze([{id:"guess",label:"Selecionar uma bandeja provisória até receber confirmação."},{id:"suspend",label:"Suspender o cuidado e solicitar conferência à professora."},{id:"identify",label:"Identificar pela cor e registrar como espécie conhecida."}]),
 Object.freeze([{id:"assume",label:"Registrar folha, caule e raiz como partes observadas."},{id:"leaf",label:"Registrar somente a folha; eliminar o caule da ficha."},{id:"unknown",label:"Registrar folha e caule visíveis; raiz não observada."}]),
 Object.freeze([{id:"shape",label:"Confirmar todas as espécies pelo contorno."},{id:"compare",label:"Confirmar os modelos A e B por forma e etiqueta; deixar o terceiro sem identificação."},{id:"guess",label:"Identificar o terceiro pelo modelo mais parecido."}]),
 Object.freeze([{id:"property",label:"Atribuir poderes ou uso ao modelo de flor."},{id:"observe",label:"Registrar a correspondência da réplica inteira; deixar a incompleta em observação."},{id:"collect",label:"Recolher a réplica incompleta para inventar sua classificação."}]),
 ...HERBOLOGY_SPECIES.map(r=>Object.freeze([{id:"infer",label:"Atribuir a mesma identidade pela cor."},{id:"compare",label:"Registrar "+r.mark+" no modelo inteiro, mantendo o incompleto indeterminado."},{id:"harvest",label:"Retirar o modelo para tentar identificar por experimento."}])),...HERBOLOGY_LATER.map(r=>Object.freeze([{id:"reject1",label:r.wrong1},{id:"compare",label:r.evidence},{id:"reject2",label:r.wrong2}])),...modelStudies.map(r=>Object.freeze([{id:"reject1",label:r.wrong1},{id:"compare",label:r.evidence},{id:"reject2",label:r.wrong2}]))
]);
export const herbologyPracticeTotal=(id)=>route[HERBOLOGY_PHYSICAL_IDS.indexOf(id)]?.length??0;
const proofShape=r=>!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.steps)&&[2,4,8,14,18,24,28].includes(r.steps.length)&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999;
export const validHerbologyPractice=(r,records={})=>HERBOLOGY_PHYSICAL_IDS.slice(8).every((id,i)=>(records[id]?.stage??0)<8||r?.steps?.[i+8]===route[i+8].length)&&(r===undefined||proofShape(r)&&r.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=route[i].length&&(s===0||records[HERBOLOGY_PHYSICAL_IDS[i]]?.stage>=3)));
// Recover only malformed later evidence: retain the exact valid prefix of
// previously-earned observations and unrelated lessons, never invent mastery.
export function recoverHerbologyTheory(progress){
 const records={...progress.records},raw=progress.herbologyPractice,steps=proofShape(raw)?[...raw.steps]:[],mistakes=proofShape(raw)?raw.mistakes:0;
 let blocked=false;
 for(let i=0;i<HERBOLOGY_PHYSICAL_IDS.length;i++){
  const id=HERBOLOGY_PHYSICAL_IDS[i],r=records[id],s=steps[i]??0,valid=Number.isInteger(s)&&s>=0&&s<=route[i].length&&(s===0||(r?.stage??0)>=3);
  if(!valid&&i<steps.length)steps[i]=0;
  if(blocked){delete records[id];if(i<steps.length)steps[i]=0;continue;}
  if(i>=8&&r?.stage===8&&(!valid||steps[i]!==route[i].length)){records[id]={...r,stage:7,step:0};blocked=true;}
 }
 const herbologyPractice=steps.length?{version:1,steps,mistakes}:undefined;
 return {...progress,records,herbologyPractice};
}
export const herbologyPracticeAuthorized=(p,events)=>validHerbologyPractice(p?.herbologyPractice,p?.records)&&(p?.herbologyPractice===undefined||events?.includes("botany-orientation")===true);
export function herbologyPracticeView(p,id){
 const rec=validHerbologyPractice(p?.herbologyPractice,p?.records)&&p?.herbologyPractice?p.herbologyPractice:{version:1,steps:[0,0],mistakes:0};
 let index=HERBOLOGY_PHYSICAL_IDS.indexOf(id);if(index<0)index=HERBOLOGY_PHYSICAL_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&p.records[l].stage<8);
 if(index<0)index=Math.max(0,HERBOLOGY_PHYSICAL_IDS.findLastIndex(l=>p?.records?.[l]?.stage>=3));
 const step=rec.steps[index]??0,done=step===route[index].length,ready=p?.records?.[HERBOLOGY_PHYSICAL_IDS[index]]?.stage>=3;
 return {...rec,steps:[...rec.steps],index,id:HERBOLOGY_PHYSICAL_IDS[index],step,total:route[index].length,ready,done,next:done?null:route[index][step],objective:done?"Observação física registrada. Conclua a avaliação acadêmica.":!ready?"Estude as três primeiras etapas da aula de Herbologia.":objectives[index][step]};
}
export function herbologyLayout(planters,blocked){
 const f=(side,z)=>planters.find(p=>Math.abs(p.x-p.side*2.65+15)<.001&&p.side===side&&p.z===z);
 const bench=f(-1,-3.8),trays=f(1,-3.8),folio=f(-1,-.7),anatomy=f(1,-.7);if(!bench||!trays||!folio||!anatomy)return null;
 const actor=(id,label,p,off,r=.43)=>({id,label,x:p.x-p.side*1.45,z:p.z+off,radius:r,kind:"herbology-practice",room:"garden"});
 const actors=[actor(A.lumi,"Réplica didática A",bench,-.45),actor(A.bruma,"Réplica didática B",bench,.45),actor(A.trayG,"Bandeja G",trays,-.45),actor(A.trayS,"Bandeja S",trays,.45),actor(A.unknown,"Réplica sem etiqueta",folio,-.45),actor(A.record,"Fichário de observação",folio,.45),actor(A.root,"Marcador I · relevo",anatomy,-.60,.32),actor(A.stem,"Marcador II · relevo",anatomy,0,.32),actor(A.leaf,"Marcador III · relevo",anatomy,.60,.32),actor(A.foliageA,"Lumifolha · modelo A",bench,-.45),actor(A.foliageB,"Brumavinco · modelo B",bench,.45),actor(A.foliageUnknown,"Folha sem etiqueta",folio,-.45),actor(A.foliageRecord,"Fichário · identificação",folio,.45),actor(A.lily,"Lírio de Luz · modelo inteiro",trays,-.45),actor(A.lilyIncomplete,"Réplica incompleta",trays,.45),actor(A.lilyReference,"Prancha · Lírio de Luz",anatomy,.60,.32),actor(A.lilyRecord,"Fichário · Lírio de Luz",folio,.45)];
 for(const [i,r] of HERBOLOGY_SPECIES.entries()){
  const side=i<2?-1:1,z=i%2===0?-3.8:-.7,bench=planters.find(p=>Math.abs(p.x-p.side*2.65)<.001&&p.z===z&&p.side===side);
  if(!bench)return null;
  actors.push(actor(A[r.key+"Full"],r.name+" · relevo inteiro",bench,-.43),actor(A[r.key+"Partial"],r.name+" · amostra incompleta",bench,.43),actor(A[r.key+"Record"],"Fichário · "+r.name,folio,.45));
 }
 for(const r of HERBOLOGY_LATER){const b=planters.find(p=>Math.abs(p.x-p.side*2.65-r.bench.center)<.001&&p.z===r.bench.z&&p.side===r.bench.side);if(!b)return null;actors.push(actor(A[r.key+"Full"],r.first,b,-.43),actor(A[r.key+"Partial"],r.second,b,.43),actor(A[r.key+"Record"],"Fichário · "+r.title,folio,.45));}
 for(const spec of modelStudies){const f=gardenExpansion.fixtures.find(p=>(advancedHerbologyBench(p)??s2MoreHerbologyBench(p)??finalHerbologyBench(p))?.id===spec.id);if(!f)return null;const side=spec.bench.side,approachX=f.x-side*(spec.key==="mandrakeReplica"?1.75:1.45),span=(f.d-.34)/2;
  const station=(key,label,z)=>({id:A[spec.key+key],label,x:approachX,z,fixtureX:f.x,radius:.34,kind:"herbology-practice",room:"garden"});
  actors.push(station("Full",spec.first,f.z-span),station("Partial",spec.second,f.z+span),station("Label",spec.label,f.z),actor(A[spec.key+"Record"],"Fichário · "+spec.title,folio,.45));
 }
 if(actors.some(a=>blocked(a.x,a.z)))return null;
 return {bench,trays,folio,anatomy,actors};
}
export function herbologyActors(layout,p){
 if(!layout)return [];
 const v=herbologyPracticeView(p);
 return layout.actors.filter(a=>route[v.index].includes(a.id));
}
export function applyHerbologyAction(progress,{registered,events,actorId,room,position,layout,isBlocked,type="interact",answer,lateAuthorized=false}={}){
 const v=herbologyPracticeView(progress),actor=herbologyActors(layout,progress).find(a=>a.id===actorId),fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("botany-orientation")||room!=="garden"||!herbologyPracticeAuthorized(progress,events))return fail("Conclua a matrícula e receba a orientação da Estufa de Botânica.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da réplica ou do fichário.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(d/.12);i++){const t=i/Math.ceil(d/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("O obstáculo impede a observação.");}
 if(v.index>=24&&!lateAuthorized)return fail("A partir da semana 17, após aprovação presencial de Herbologia no primeiro semestre.");
 if(!v.ready||v.done)return fail(v.objective);
 const record={version:1,steps:[...v.steps],mistakes:v.mistakes};if(v.index>=2&&record.steps.length===2)record.steps.push(0,0);if(v.index>=4&&record.steps.length<8)while(record.steps.length<8)record.steps.push(0);if(v.index>=8&&record.steps.length<14)while(record.steps.length<14)record.steps.push(0);if(v.index>=14&&record.steps.length<18)while(record.steps.length<18)record.steps.push(0);if(v.index>=18&&record.steps.length<24)while(record.steps.length<24)record.steps.push(0);if(v.index>=24&&record.steps.length<28)while(record.steps.length<28)record.steps.push(0);
 const result=(ok,message,extra={})=>({handled:true,ok,changed:true,progress:{...progress,herbologyPractice:record},message,...extra});
 if(actorId!==v.next){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,"A observação ainda não corresponde a esta etapa. Consulte os modelos e o fichário.");}
 if([A.record,A.foliageRecord,A.lilyRecord,...HERBOLOGY_SPECIES.map(r=>A[r.key+"Record"]),...HERBOLOGY_LATER.map(r=>A[r.key+"Record"]),...modelStudies.map(r=>A[r.key+"Record"])].includes(actorId)){
  const choices=HERBOLOGY_FIELDS[v.index],message=["A réplica não tem etiqueta. Que procedimento será registrado?","O recipiente era opaco. Que partes podem ser registradas como observadas?","Que identificação é apoiada pela forma e etiqueta?","O que a comparação das réplicas permite registrar?"][v.index]??"Qual registro está sustentado pelas duas réplicas?";
  if(type==="interact")return {handled:true,changed:false,ok:true,progress,message,choices};
  if(type!=="submit"||!choices.some(c=>c.id===answer))return fail("Escolha um registro disponível.");
  if(answer!==(["suspend","unknown","compare","observe"][v.index]??"compare")){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,"O registro não corresponde completamente à evidência. Revise a observação.",{choices});}
 }else if(type!=="interact")return fail("Examine a bancada antes de registrar.");
 record.steps[v.index]++;
 const advanced=modelStudies.find(r=>[A[r.key+"Full"],A[r.key+"Partial"],A[r.key+"Label"]].includes(actorId));
 const clue=advanced?(actorId===A[advanced.key+"Full"]?advanced.firstClue:actorId===A[advanced.key+"Partial"]?advanced.secondClue:advanced.labelClue)+" ":actorId===A.foliageA?"Contorno arredondado e gota. ":actorId===A.foliageB?"Contorno serrilhado e espiral. ":actorId===A.foliageUnknown?"A etiqueta está ausente. ":actorId===A.lilyReference?"A prancha didática mostra a silhueta da flor e o selo de estrela. ":actorId===A.lily?"A silhueta da flor e o selo de estrela correspondem à prancha didática. ":actorId===A.lilyIncomplete?"Faltam pétalas e etiqueta de identificação. ":actorId===A.lumi?"Folhas arredondadas; selo em forma de gota. ":actorId===A.bruma?"Folhas serrilhadas; selo espiral. ":actorId===A.unknown?"O recipiente é opaco e não possui etiqueta; só a parte aérea é visível. ":actorId===A.root?"O relevo mostra ramificações abaixo da marca de solo. ":actorId===A.stem?"O relevo mostra a ligação entre a base e a extremidade. ":actorId===A.leaf?"O relevo mostra lâminas foliares acima da ligação. ":"";
 const message=record.steps[v.index]===v.total?"Ficha de observação conferida. Nenhuma planta, ingrediente ou propriedade foi coletada.":clue+objectives[v.index][record.steps[v.index]];
 return result(true,message,{completed:record.steps[v.index]===v.total});
}
