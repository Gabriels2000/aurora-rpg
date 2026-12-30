// Fictional didactic specimens only. No real harvesting, treatment, consumable,
// species identification outside the supplied models, or item rewards.
export const HERBOLOGY_IDS=Object.freeze(["y1_herbologia_01","y1_herbologia_02"]);
const prefix="herbology-lab-";
export const HERBOLOGY_ACTORS=Object.freeze(Object.fromEntries(["lumi","bruma","trayG","trayS","unknown","record","root","stem","leaf"].map(k=>[k,prefix+k])));
const A=HERBOLOGY_ACTORS;
const route=Object.freeze([[A.lumi,A.trayG,A.bruma,A.trayS,A.unknown,A.record],[A.root,A.stem,A.leaf,A.unknown,A.record]]);
const objectives=[
 ["Examine a réplica de folha arredondada e confira seu selo.","Compare a etiqueta com as bandejas físicas; registre a bandeja indicada.","Examine a réplica de folha serrilhada e o segundo selo.","Confronte o segundo selo com as bandejas; registre a escolha correta.","Examine o terceiro modelo, sem etiqueta.","Use o fichário para registrar a ausência de identificação. Não toque no modelo."],
 ["Examine o relevo da base do modelo didático, abaixo da linha do solo.","Siga a parte que liga a base às folhas.","Observe a estrutura na extremidade do modelo.","Observe o recipiente opaco sem abrir nem retirar a réplica.","Registre somente as partes efetivamente observadas na ficha incompleta."]
];
export const HERBOLOGY_FIELDS=Object.freeze([
 Object.freeze([{id:"guess",label:"Selecionar uma bandeja provisória até receber confirmação."},{id:"suspend",label:"Suspender o cuidado e solicitar conferência à professora."},{id:"identify",label:"Identificar pela cor e registrar como espécie conhecida."}]),
 Object.freeze([{id:"assume",label:"Registrar folha, caule e raiz como partes observadas."},{id:"leaf",label:"Registrar somente a folha; eliminar o caule da ficha."},{id:"unknown",label:"Registrar folha e caule visíveis; raiz não observada."}])
]);
export const validHerbologyPractice=(r,records={})=>r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.steps)&&r.steps.length===2&&r.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=route[i].length&&(s===0||records[HERBOLOGY_IDS[i]]?.stage>=3))&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999;
export const herbologyPracticeAuthorized=(p,events)=>validHerbologyPractice(p?.herbologyPractice,p?.records)&&(p?.herbologyPractice===undefined||events?.includes("botany-orientation")===true);
export function herbologyPracticeView(p,id){
 const rec=validHerbologyPractice(p?.herbologyPractice,p?.records)&&p?.herbologyPractice?p.herbologyPractice:{version:1,steps:[0,0],mistakes:0};
 let index=HERBOLOGY_IDS.indexOf(id);if(index<0)index=HERBOLOGY_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&p.records[l].stage<8&&rec.steps[i]<route[i].length);
 if(index<0)index=HERBOLOGY_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&rec.steps[i]<route[i].length);
 if(index<0)index=rec.steps[1]===route[1].length?1:0;
 const step=rec.steps[index],done=step===route[index].length,ready=p?.records?.[HERBOLOGY_IDS[index]]?.stage>=3;
 return {...rec,steps:[...rec.steps],index,id:HERBOLOGY_IDS[index],step,total:route[index].length,ready,done,next:done?null:route[index][step],objective:done?"Observação física registrada. Conclua a avaliação acadêmica.":!ready?"Estude as três primeiras etapas da aula de Herbologia.":objectives[index][step]};
}
export function herbologyLayout(planters,blocked){
 const f=(side,z)=>planters.find(p=>Math.abs(p.x-p.side*2.65+15)<.001&&p.side===side&&p.z===z);
 const bench=f(-1,-3.8),trays=f(1,-3.8),folio=f(-1,-.7),anatomy=f(1,-.7);if(!bench||!trays||!folio||!anatomy)return null;
 const actor=(id,label,p,off,r=.43)=>({id,label,x:p.x-p.side*1.45,z:p.z+off,radius:r,kind:"herbology-practice",room:"garden"});
 const actors=[actor(A.lumi,"Réplica didática A",bench,-.45),actor(A.bruma,"Réplica didática B",bench,.45),actor(A.trayG,"Bandeja G",trays,-.45),actor(A.trayS,"Bandeja S",trays,.45),actor(A.unknown,"Réplica sem etiqueta",folio,-.45),actor(A.record,"Fichário de observação",folio,.45),actor(A.root,"Marcador I · relevo",anatomy,-.60,.32),actor(A.stem,"Marcador II · relevo",anatomy,0,.32),actor(A.leaf,"Marcador III · relevo",anatomy,.60,.32)];
 if(actors.some(a=>blocked(a.x,a.z)))return null;
 return {bench,trays,folio,anatomy,actors};
}
export function herbologyActors(layout,p){
 if(!layout)return [];
 const v=herbologyPracticeView(p);
 return layout.actors.filter(a=>v.index===0?![A.root,A.stem,A.leaf].includes(a.id):![A.lumi,A.bruma,A.trayG,A.trayS].includes(a.id));
}
export function applyHerbologyAction(progress,{registered,events,actorId,room,position,layout,isBlocked,type="interact",answer}={}){
 const v=herbologyPracticeView(progress),actor=herbologyActors(layout,progress).find(a=>a.id===actorId),fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("botany-orientation")||room!=="garden"||!herbologyPracticeAuthorized(progress,events))return fail("Conclua a matrícula e receba a orientação da Estufa de Botânica.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da réplica ou do fichário.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let i=1;i<Math.ceil(d/.12);i++){const t=i/Math.ceil(d/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("O obstáculo impede a observação.");}
 if(!v.ready||v.done)return fail(v.objective);
 const record={version:1,steps:[...v.steps],mistakes:v.mistakes};
 const result=(ok,message,extra={})=>({handled:true,ok,changed:true,progress:{...progress,herbologyPractice:record},message,...extra});
 if(actorId!==v.next){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,"A observação ainda não corresponde a esta etapa. Consulte os modelos e o fichário.");}
 if(actorId===A.record){
  const choices=HERBOLOGY_FIELDS[v.index],message=v.index===0?"A réplica não tem etiqueta. Que procedimento será registrado?":"O recipiente era opaco. Que partes podem ser registradas como observadas?";
  if(type==="interact")return {handled:true,changed:false,ok:true,progress,message,choices};
  if(type!=="submit"||!choices.some(c=>c.id===answer))return fail("Escolha um registro disponível.");
  if(answer!==(v.index===0?"suspend":"unknown")){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,"O registro não corresponde completamente à evidência. Revise a observação.",{choices});}
 }else if(type!=="interact")return fail("Examine a bancada antes de registrar.");
 record.steps[v.index]++;
 const clue=actorId===A.lumi?"Folhas arredondadas; selo em forma de gota. ":actorId===A.bruma?"Folhas serrilhadas; selo espiral. ":actorId===A.unknown?"O recipiente é opaco e não possui etiqueta; só a parte aérea é visível. ":actorId===A.root?"O relevo mostra ramificações abaixo da marca de solo. ":actorId===A.stem?"O relevo mostra a ligação entre a base e a extremidade. ":actorId===A.leaf?"O relevo mostra lâminas foliares acima da ligação. ":"";
 const message=record.steps[v.index]===v.total?"Ficha de observação conferida. Nenhuma planta, ingrediente ou propriedade foi coletada.":clue+objectives[v.index][record.steps[v.index]];
 return result(true,message,{completed:record.steps[v.index]===v.total});
}
