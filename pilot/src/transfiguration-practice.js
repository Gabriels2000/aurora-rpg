// Four original Year-1 supervised form exercises from the canonical lessons.
// This practice is deliberately outside the ten-spell curriculum: no spell,
// full lesson, currency, year advancement or permission is awarded here.
export const TRANSFIG_SECTOR="academic-floor-4",TRANSFIG_ROOM="sala_de_demonstracoes";
export const TRANSFIG_ACTORS=Object.freeze({card:"form-study-card",a:"form-study-a",b:"form-study-b",c:"form-study-c",circle:"form-study-circle-a",diamond:"form-study-diamond-b",triangle:"form-study-triangle-b",decoy:"form-study-diamond-c",reverse:"form-study-reverse-b"});
const A=TRANSFIG_ACTORS;
const define=(n,title,target,original,destination,model,material,reverse=false)=>Object.freeze({
 lesson:"y1_transfiguracao_0"+n,title,target,original,destination,model,material,reverse,
 actions:Object.freeze([A.card,A[target],model,...(reverse?[A.reverse]:[]),A[target],A[target],A.card]),
 applyStep:reverse?5:4,restoreStep:reverse?6:5
});
export const TRANSFIG_EXERCISES=Object.freeze([
 define(1,"Limites e responsabilidade","a","square","circle",A.circle,"madeira"),
 define(2,"Forma, matéria e observação","b","triangle","diamond",A.diamond,"pedra"),
 define(3,"Atenção ao objeto-alvo","b","square","diamond",A.diamond,"pedra"),
 define(4,"Correspondência de símbolos","b","square","diamond",A.diamond,"pedra",true),
 Object.freeze({...define(5,"Estabilidade da intenção","a","square","circle",A.circle,"madeira"),stableStep:5,actions:Object.freeze([A.card,A.a,A.circle,A.a,A.reverse,A.a,A.card]),restoreStep:6})
]);
const labels={square:"quadrado",circle:"círculo",triangle:"triângulo",diamond:"losango"};
const ready=(records,id)=>Number.isInteger(records?.[id]?.stage)&&records[id].stage>=3;
export function validTransfigurationPractice(record,records={}){
 if(record===undefined)return true;
 if(!record||typeof record!=="object"||Array.isArray(record)||Object.keys(record).length!==2||record.version!==1||!Array.isArray(record.steps)||![4,5].includes(record.steps.length))return false;
 let started=false;
 for(let i=0;i<record.steps.length;i++){
  const n=record.steps[i],d=TRANSFIG_EXERCISES[i];
  if(!Number.isInteger(n)||n<0||n>d.actions.length||(n>0&&(!ready(records,d.lesson)||i>0&&record.steps[i-1]!==TRANSFIG_EXERCISES[i-1].actions.length)))return false;
  if(n>0)started=true;
 }
 return started;
}
export const transfigurationPracticeAuthorized=(progress,events)=>validTransfigurationPractice(progress?.transfigurationPractice,progress?.records)&&(progress?.transfigurationPractice===undefined||events?.includes("orientation-first-year")===true);
export function transfigurationPracticeView(progress){
 const record=validTransfigurationPractice(progress?.transfigurationPractice,progress?.records)?progress?.transfigurationPractice:undefined;
 const steps=[...(record?.steps??[]),...Array(TRANSFIG_EXERCISES.length-(record?.steps.length??0)).fill(0)];
 const idx=TRANSFIG_EXERCISES.findIndex((d,i)=>steps[i]<d.actions.length),done=idx<0;
 const spec=done?TRANSFIG_EXERCISES.at(-1):TRANSFIG_EXERCISES[idx],step=done?spec.actions.length:steps[idx],lessonReady=!done&&ready(progress?.records,spec.lesson);
 // A new physical training plate is prepared only after the folio is read.
 // B remains its previous original until a subsequent authorized exercise.
 let shapes={a:"square",b:steps[1]>0&&steps[2]===0?"triangle":"square"};
 if(!done&&step>=spec.applyStep&&step<spec.restoreStep)shapes={...shapes,[spec.target]:spec.destination};
 const next=done?null:spec.actions[step],targetLetter=spec.target.toUpperCase(),modelLabel=labels[spec.destination]+" "+targetLetter;
 let objective;
 if(done)objective="Cinco exercícios físicos foram verificados. Nenhum novo feitiço foi concedido.";
 else if(!lessonReady)objective="Conclua as três primeiras etapas de "+spec.title+" antes de manipular as fichas.";
 else if(step===0)objective="Leia a autorização de Thorne na ficha da bancada de demonstração.";
 else if(step===1)objective="Examine a ficha "+targetLetter+" ("+labels[spec.original]+" · "+spec.material+").";
 else if(step===2)objective="Localize o cartão de modelo "+modelLabel+" na mesa de estudo.";
 else if(spec.reverse&&step===3)objective="Confirme o marcador de reversão B, na lateral da mesa de demonstração.";
 else if(step===spec.applyStep-1)objective="Aplique somente à ficha "+targetLetter+". Observe a transformação gradual.";
 else if(spec.stableStep&&step===spec.stableStep-1)objective="Confirme no marcador de retorno que a alteração terminou e permanece estável."; 
 else if(step===spec.restoreStep-1)objective="Restaure a ficha "+targetLetter+" à forma original.";
 else objective="Registre a forma e a matéria conservadas na ficha de autorização.";
 return {ready:lessonReady,done,completed:steps.filter((s,i)=>s===TRANSFIG_EXERCISES[i].actions.length).length,steps:[...steps],index:idx,step,total:spec.actions.length,spec,next,shapes,objective};
}
const within=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
export function transfigurationLabLayout(plan){
 if(plan?.id!==TRANSFIG_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===TRANSFIG_ROOM&&!r.locked);
 if(!room)return null;
 const props=plan.props.filter(f=>within(room,f.x,f.z)),bench=props.find(f=>f.kind==="demo");
 const desks=props.filter(f=>f.kind==="desk").sort((a,b)=>a.x-b.x||a.z-b.z);
 if(!bench||desks.length!==4)return null;
 const [leftNorth,leftSouth,rightNorth,rightSouth]=desks,front=bench.z+bench.d*.5+.58;
 const actor=(id,label,x,z,radius=.56)=>Object.freeze({id,label,x,z,radius,kind:"transfiguration-lab",roomId:TRANSFIG_ROOM});
 const card=(id,label,desk)=>actor(id,label,desk.x,desk.z+desk.d*.5+.59,.8);
 const actors=Object.freeze([
  actor(A.card,"Ficha de autorização · Thorne",bench.x-bench.w*.5-.66,bench.z,.78),
  actor(A.a,"Ficha A · madeira",bench.x-bench.w*.27,front,.48),
  actor(A.b,"Ficha B · pedra",bench.x,front,.48),
  actor(A.c,"Ficha C · tecido (referência)",bench.x+bench.w*.27,front,.48),
  card(A.circle,"Modelo · círculo A",leftNorth),
  card(A.triangle,"Modelo · triângulo B",leftSouth),
  card(A.diamond,"Modelo · losango B",rightNorth),
  card(A.decoy,"Modelo · losango C",rightSouth),
  actor(A.reverse,"Marcador de reversão B",bench.x+bench.w*.5+.66,bench.z,.78)
 ]);
 return {room,bench,desks,actors,models:[{id:A.circle,desk:leftNorth,shape:"circle",marker:"A"},{id:A.triangle,desk:leftSouth,shape:"triangle",marker:"B"},{id:A.diamond,desk:rightNorth,shape:"diamond",marker:"B"},{id:A.decoy,desk:rightSouth,shape:"diamond",marker:"C"}]};
}
export function applyTransfigurationAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,animating=false}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const v=transfigurationPracticeView(progress),fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!registered||!events.includes("orientation-first-year")||room!==TRANSFIG_SECTOR||!transfigurationPracticeAuthorized(progress,events))return fail("Prática indisponível: conclua a matrícula, a chegada e a Orientação Acadêmica.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||!within(layout.room,position.x,position.z,.10)||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da ficha ou do cartão autorizado.");
 const distance=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let n=1;n<Math.ceil(distance/.12);n++){const t=n/Math.ceil(distance/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("Um obstáculo impede o acesso à bancada.");}
 if(v.done)return {handled:true,changed:false,ok:true,completed:true,progress,message:"Cinco práticas de Transfiguração já registradas. Nenhuma recompensa será duplicada."};
 if(!v.ready)return fail(v.objective);
 if(animating)return fail("Observe a ficha até a transformação terminar; então continue a prática.");
 if(actorId!==v.next){
  if(actorId===A.card&&v.step>0)return {handled:true,changed:false,ok:true,progress,message:"Exercício: "+v.spec.title+". "+v.objective};
  return fail(actorId===A.a||actorId===A.b||actorId===A.c?"Esta ficha não está autorizada nesta etapa. Não foi alterada. "+v.objective:"O símbolo e o marcador devem coincidir com a ficha autorizada. "+v.objective);
 }
 const steps=[...v.steps],step=++steps[v.index],spec=v.spec,record={version:1,steps},next={...progress,transfigurationPractice:record};
 const action=step===spec.applyStep?"apply":step===spec.restoreStep?"restore":step===1?"prepare":step===spec.actions.length?"verify":"observe";
 const after=transfigurationPracticeView(next);
 let message=after.objective;
 if(action==="prepare")message="Thorne preparou a ficha "+spec.target.toUpperCase()+" de "+spec.material+" no estado "+labels[spec.original]+". Modelo autorizado: "+labels[spec.destination]+". A outra ficha e a referência não podem ser alteradas. "+after.objective;
 if(action==="apply")message="Observe a alteração gradual de "+labels[spec.original]+" para "+labels[spec.destination]+". A matéria ("+spec.material+") permanece a mesma. "+after.objective;
 if(action==="restore")message="Restauração iniciada: "+labels[spec.original]+", "+spec.material+". "+after.objective;
 if(action==="verify")message="Forma original e matéria verificadas. Exercício "+(v.index+1)+" registrado; nenhum feitiço ou aula integral concedido. "+after.objective;
 return {handled:true,changed:true,ok:true,completed:after.done,practiceCompleted:step===spec.actions.length,progress:next,record,action,target:spec.target,from:action==="restore"?spec.destination:spec.original,to:action==="apply"?spec.destination:spec.original,message};
}
