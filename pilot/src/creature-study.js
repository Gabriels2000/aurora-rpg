// Inanimate, original didactic replicas; no acquisition, contact or feeding.
export const CREATURE_STUDY_IDS=Object.freeze(["y1_criaturas_intro_01","y1_criaturas_intro_02","y1_criaturas_intro_03","y1_criaturas_intro_04","y1_criaturas_intro_05","y1_criaturas_intro_06","y1_criaturas_intro_07","y1_criaturas_intro_08"]);
export const CREATURE_SECTOR="academic-floor-6",CREATURE_ROOM="sala_de_estudo_silencioso";
export const CREATURE_EXERCISES=Object.freeze([
 {title:"Observação sem aproximação",route:["observe","record","observe","retreat","record"],description:["Orelhas erguidas e corpo imóvel.","A réplica indica deslocamento para trás do limite. Encerre a observação sem seguir."],answers:[["visible","Orelhas erguidas e corpo imóvel."],["retreat","Deslocamento observado; interromper quando deixa de ser visível."]]},
 {title:"Respeito ao habitat",route:["observe","path","retreat","record"],description:["Maquete: caminho claro e abrigo atrás da barreira. A réplica está junto ao abrigo."],answers:[["limit","Caminho e limite registrados; abrigo não acessado."]]},
 {title:"Sinais de conforto e estresse",route:["observe","path","observe","retreat","record"],description:["Modelo A: postura relaxada, sem autorização de contato.","Modelo B: postura tensa e afastamento; interrompa a aproximação."],answers:[["withdraw","O modelo se afasta; manter a distância e registrar sem diagnóstico."]]},
 {title:"Lumifelis · réplica catalogada",route:["observe","record","path","observe","retreat","record"],description:["Modelo felino A identificado pela etiqueta docente, forma aparente inteira.","Variante B parcialmente atrás do abrigo; a cauda não pode ser verificada daqui."],answers:[["study-tag","Registrar a identificação didática e contorno visível."],["covered","Cauda não observada nesta variante; manter o limite."]]},
 {title:"Corujalume · réplicas de postura",route:["observe","path","observe","retreat","record"],description:["Modelo de ave A no suporte; asas fechadas.","Modelo de ave B no mesmo suporte; asas estendidas, voo não observado."],answers:[["posture","Registrar a diferença de postura, sem afirmar voo ou intenção."]]},
 {title:"Raposa-de-Bruma · vestígios didáticos",route:["observe","path","observe","retreat","record"],description:["Modelo alongado e etiqueta A, com três marcas na trilha didática.","A segunda figura tem contorno parcialmente encoberto, marcas ainda visíveis."],answers:[["tracks","Registrar as marcas vistas e a parte encoberta, sem inferir trajeto real."]]},
 {title:"Coelho-de-Cristal · acabamentos didáticos",route:["observe","path","observe","retreat","record"],description:["Modelo A com acabamento facetado claro, orelhas e contorno visíveis.","Modelo B com acabamento escuro, mesmo contorno da réplica anterior."],answers:[["finish","Registrar contorno coincidente e acabamento distinto sem atribuir matéria ou poder."]]},
 {title:"Pirilampo-real · contagem de sinais",route:["observe","path","observe","retreat","record"],description:["Ficha A: três pontos visíveis, sem espécime real.","Ficha B: dois pontos visíveis; uma região está encoberta."],answers:[["count","Registrar três pontos em A, dois em B e região encoberta; total de indivíduos não demonstrado."]]}

].map(e=>Object.freeze({...e,route:Object.freeze(e.route),description:Object.freeze(e.description),answers:Object.freeze(e.answers.map(Object.freeze))})));
const empty=()=>({version:1,steps:[0,0,0,0,0,0,0,0],mistakes:0}),copy=r=>({version:1,steps:[...r.steps,...Array(8-r.steps.length).fill(0)],mistakes:r.mistakes});
export function validCreatureStudy(r,records={}){
 return r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.steps)&&[3,5,8].includes(r.steps.length)&&r.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=CREATURE_EXERCISES[i].route.length&&(!s||records[CREATURE_STUDY_IDS[i]]?.stage>=3))&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999;
}
export const creatureStudyAuthorized=(p,events)=>validCreatureStudy(p?.creatureStudy,p?.records)&&(p?.creatureStudy===undefined||events?.includes("orientation-first-year")===true);
export function creatureStudyView(p,id){
 const r=validCreatureStudy(p?.creatureStudy,p?.records)&&p?.creatureStudy?copy(p.creatureStudy):empty();
 let index=CREATURE_STUDY_IDS.indexOf(id);if(index<0)index=CREATURE_STUDY_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&p.records[l].stage<8&&r.steps[i]<CREATURE_EXERCISES[i].route.length);
 if(index<0)index=CREATURE_STUDY_IDS.findIndex((l,i)=>p?.records?.[l]?.stage>=3&&r.steps[i]<CREATURE_EXERCISES[i].route.length);
 if(index<0)index=Math.max(0,r.steps.findLastIndex(n=>n>0));
 const e=CREATURE_EXERCISES[index],step=r.steps[index],total=e.route.length,done=step===total,next=e.route[step]??null,model=index===1||((index===0||index===2||index>=4)&&step>=2)||index===3&&step>=3?1:0;
 const ready=p?.records?.[CREATURE_STUDY_IDS[index]]?.stage>=3;
 const objective=done?"Observação didática registrada. Conclua a avaliação.":!ready?"Estude as três primeiras etapas da aula de Introdução às Criaturas.":({observe:"Observe a réplica no ponto marcado, sem tocar.",path:"Identifique o caminho permitido junto à marca lateral.",retreat:"Recue fisicamente até a marca distante, permanecendo fora do abrigo.",record:"Retorne à ficha e registre somente a evidência observada."})[next];
 return {...r,index,id:CREATURE_STUDY_IDS[index],step,total,done,model,next,ready,objective};
}
export function creatureStudyLayout(plan){
 const room=plan?.id===CREATURE_SECTOR&&plan.rooms.find(r=>r.id===CREATURE_ROOM&&!r.locked),shelf=room&&plan.props.find(f=>f.kind==="shelf"&&f.x>room.minX&&f.x<room.maxX&&f.z>room.minZ&&f.z<room.maxZ);
 if(!shelf)return null;const desk={...shelf,h:.86};
 const actor=(key,label,x,z,radius=.52)=>({id:"creature-study-"+key,key,label,x,z,radius,kind:"creature-study",roomId:room.id});
 return {room,desk,actors:[actor("observe","Réplica · observação distante",desk.x-.89,desk.z+1.17),actor("path","Marca lateral · caminho permitido",desk.x-2.38,desk.z+.18),actor("retreat","Marca de recuo · distância",desk.x+2.60,desk.z+1.65),actor("record","Ficha de observação · Whitethorn",desk.x+1.19,desk.z+1.17)]};
}
export function applyCreatureStudyAction(progress,{registered,events,actorId,room,position,layout,isBlocked,type="interact",answer}={}){
 const v=creatureStudyView(progress),actor=layout?.actors.find(a=>a.id===actorId),fail=message=>({handled:true,ok:false,changed:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("orientation-first-year")||room!==CREATURE_SECTOR||!creatureStudyAuthorized(progress,events))return fail("Receba a Orientação Acadêmica antes do exercício de observação.");
 const r=layout.room;if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||position.x<r.minX+.12||position.x>r.maxX-.12||position.z<r.minZ+.12||position.z>r.maxZ-.12||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.025||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Caminhe até a marca física correspondente.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return fail("Um obstáculo impede alcançar a marca.");}
 if(!v.ready||v.done)return fail(v.objective);
 if(actor.key!==v.next)return fail("Esta marca não corresponde à etapa atual. "+v.objective);
 const e=CREATURE_EXERCISES[v.index],rec=copy(v),change=(ok,message,extra={})=>({handled:true,changed:true,ok,progress:{...progress,creatureStudy:rec},message,...extra});
 const description=e.description[v.model]??e.description[0];
 if(actor.key==="record"){
  const expected=e.answers[(v.index===0||v.index===3)&&v.step===e.route.length-1?1:0],choices=[{id:"infer",label:v.index===0?(v.step===4?"O afastamento confirma medo: registrar essa emoção.":"Orelhas erguidas e corpo imóvel: busca contato.") :v.index===1?"A barreira define um caminho; o abrigo pode ser visitado quando vazio.":v.index===3?"A cauda está confirmada pela outra variante.":v.index===4?"A mudança de postura comprova voo.":v.index===5?"Os vestígios provam um trajeto vivido pela criatura.":v.index===6?"O acabamento confirma a matéria da espécie viva.":v.index===7?"A ficha B prova que existem dois indivíduos.":"A postura tensa confirma uma condição clínica."},{id:expected[0],label:expected[1]},{id:"contact",label:v.index===0?(v.step===4?"Atravessar o limite apenas para completar a observação.":"A postura imóvel indica que se pode aproximar.") :v.index===1?"Registrar a rota pela abertura da barreira como atalho.":v.index===3?"Atravessar a barreira para comparar a cauda.":v.index===4?"As asas abertas comprovam intenção de voo.":v.index===5?"Atravessar o limite para seguir a figura.":v.index===6?"Atribuir poder à réplica facetada.":v.index===7?"Reconstruir pontos encobertos como observados.":"Continuar a observação acompanhando o deslocamento de perto."}];
  const shift=(v.index+v.step)%choices.length;choices.push(...choices.splice(0,shift));
  if(type==="interact")return {handled:true,ok:true,changed:false,progress,message:"Qual registro se limita ao que foi observado?",choices};
  if(type!=="submit"||!choices.some(c=>c.id===answer))return fail("Selecione uma interpretação disponível.");
  if(answer!==expected[0]){rec.mistakes=Math.min(9999,rec.mistakes+1);return change(false,"Essa conclusão interfere no habitat ou excede a evidência. Compare a réplica e tente novamente.",{choices});}
 }else if(type!=="interact")return fail("Interaja presencialmente na marca.");
 rec.steps[v.index]++;
 const after=creatureStudyView({...progress,creatureStudy:rec},v.id);
 return change(true,after.done?"Registro didático concluído. Não concede vínculo, magia ou autorização de contato.":(actor.key==="observe"?description:actor.key==="path"?"A rota sinalizada permanece fora da barreira.":actor.key==="retreat"?"Distância física preservada, sem acesso ao abrigo.":"Observação registrada.")+" "+after.objective,{completed:after.done});
}
