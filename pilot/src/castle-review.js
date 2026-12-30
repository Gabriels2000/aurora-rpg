import {validCompetencyGuide,competencyGuideReady} from "./competency-guide.js";
// Chapter 9–10 route and threshold review. Existing legitimate seal progress
// stays valid; these records never grant permissions or force a second opening.
const stages=Object.freeze([
 Object.freeze({id:"service-route",actor:"academic-info-subsolo_autorizado",room:"academic-basement",
   note:Object.freeze({title:"Rota de serviço conferida",place:"Depósitos autorizados",detail:"A escadaria principal dá acesso ao corredor do subsolo; a passagem de Contrafortes e os Portais continuam fora do percurso autorizado."}),
   question:"Depósitos autorizados • O atlas indica o corredor de serviço e o mecanismo ao fundo. Qual caminho respeita as permissões?",
   choices:Object.freeze([{id:"portal",label:"Atravessar a Estação de Portais Selados"},{id:"corridor",label:"Seguir pelo corredor autorizado até o mecanismo; manter as passagens restritas fechadas"},{id:"contrafortes",label:"Forçar a passagem dos Contrafortes para encurtar o caminho"}]),
   correct:"corridor",success:"Rota registrada. Siga o corredor até o mecanismo da Primeira Luz e identifique o acesso físico."}),
 Object.freeze({id:"entrance-inspected",actor:"research-seal",room:"academic-basement",
   note:Object.freeze({title:"Entrada da Primeira Luz",place:"Mecanismo no subsolo",detail:"A entrada física está no corredor autorizado; suas condições dependem das evidências e da orientação de Elowen."}),
   question:"Mecanismo da Primeira Luz • A entrada está diante de você. Qual afirmação distingue a localização de uma autorização de abertura?",
   choices:Object.freeze([{id:"automatic",label:"Encontrar o corredor permite abrir todos os selos"},{id:"safe-entry",label:"A localização está confirmada; a abertura depende dos requisitos e da orientação autorizada"},{id:"time-only",label:"O avanço do relógio libera qualquer selo"}]),
   correct:"safe-entry",success:"Entrada identificada. O mecanismo responde a Clarus somente nas condições já validadas. Quando o primeiro selo estiver legitimamente aberto, visite o Altar dos Oito Selos."}),
 Object.freeze({id:"altar-inspected",actor:"academic-info-altar_dos_oito_selos",room:"academic-basement",
   note:Object.freeze({title:"Altar dos Oito Selos",place:"Altar autorizado",detail:"O primeiro selo foi aberto; os sete restantes permanecem fechados, sem permissão automática."}),
   question:"Altar dos Oito Selos • Você está na área liberada pelo primeiro selo. Observe os lugares reservados aos demais. O que pode afirmar?",
   choices:Object.freeze([{id:"all-open",label:"Os oito selos estão liberados pela primeira abertura"},{id:"next-year",label:"O próximo ano já foi iniciado automaticamente"},{id:"one-open",label:"O primeiro selo foi aberto; os sete restantes continuam fechados"}]),
   correct:"one-open",success:"O limite da Câmara foi registrado. Retorne a Elowen, no pátio, para confirmar as condições e a leitura."}),
 Object.freeze({id:"report-confirmed",actor:"elowen",room:"court",
   note:Object.freeze({title:"Relato à Mestra Elowen",place:"Pátio da Academia",detail:"As permissões, a observação noturna, as dez runas e a abertura física foram conferidas; os outros selos não se abriram."}),
   question:"Mestra Elowen • Você conferiu a rota, o mecanismo e o altar. Como documentaremos a abertura da Primeira Luz?",
   choices:Object.freeze([{id:"all-mastery",label:"Declarar que todos os anos e todas as aulas foram concluídos"},{id:"confirmed-report",label:"Registrar as competências demonstradas, a abertura do primeiro selo e os limites ainda existentes"},{id:"unrestricted",label:"Registrar acesso irrestrito às câmaras seguintes"}]),
   correct:"confirmed-report",success:"Relato confirmado. A abertura legítima do primeiro selo foi contextualizada e os limites preservados. O restante do ano ainda exige as atividades acadêmicas previstas."})
]);
export const CASTLE_REVIEW_STEPS=stages;
export function validCastleReview(record){
  return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&[2,3,4].includes(Object.keys(record).length)&&Object.keys(record).every(k=>["version","evidence","mapReference","guide"].includes(k))&&record.version===1&&
    Array.isArray(record.evidence)&&record.evidence.length>=1&&record.evidence.length<=stages.length&&record.evidence.every((id,i)=>id===stages[i].id)&&(record.mapReference===undefined||record.evidence.length>=3&&record.mapReference==="altar_dos_oito_selos")&&validCompetencyGuide(record.guide)&&(record.guide===undefined||record.evidence.length===4);
}
export const altarMapDone=r=>validCastleReview(r)&&r?.mapReference==="altar_dos_oito_selos";
export const altarMapNote=r=>altarMapDone(r)?{title:"O ponto de referência",place:"Altar dos Oito Selos",detail:"O altar visitado foi registrado no atlas do subsolo. A marca indica apenas o local do primeiro selo legitimamente aberto; os outros sete permanecem fechados."}:null;
export const castleReviewCount=record=>validCastleReview(record)?record?.evidence.length??0:0;
const ready=(translation,research,facts)=>translation?.solved?.length===10&&research?.reviewed===true&&facts.registered===true&&facts.accessEvents?.includes("coordination-service-routes");
export function castleReviewCoherent(record,translation,research,facts){
  return validCastleReview(record)&&(record===undefined||ready(translation,research,facts)&&(castleReviewCount(record)<3||research.seal===true)&&(record.guide===undefined||competencyGuideReady(record,facts)));
}
export function castleReviewAction(record,translation,research,facts,action){
  const unhandled={handled:false,changed:false,castleReview:record,message:""};
  if(!ready(translation,research,facts)||!castleReviewCoherent(record,translation,research,facts))return unhandled;
  const index=castleReviewCount(record),step=stages[index];
  // Record only the physical altar already inspected; never invent a point,
  // teleport, or reveal a sealed wing. Canonical anchor comes from the plan.
  if(index>=3&&research.seal===true&&action?.actor==="academic-info-altar_dos_oito_selos"&&action.room==="academic-basement"&&["interact","map-record"].includes(action.type)){
   if(altarMapDone(record))return {...unhandled,handled:true,message:"O altar visitado já está registrado no atlas. Os demais selos permanecem fechados."};
   const a=action.anchor,pos=action.position,blocked=action.isBlocked;
   if(a?.id!==action.actor||![a?.x,a?.z,a?.radius,pos?.x,pos?.y,pos?.z].every(Number.isFinite)||Math.abs(pos.y)>.25||typeof blocked!=="function"||Math.hypot(pos.x-a.x,pos.z-a.z)>a.radius||blocked(pos.x,pos.z))return unhandled;
   const n=Math.max(1,Math.ceil(Math.hypot(pos.x-a.x,pos.z-a.z)/.15));for(let i=1;i<=n;i++){const t=i/n;if(blocked(pos.x+(a.x-pos.x)*t,pos.z+(a.z-pos.z)*t))return unhandled;}
   if(action.type==="interact")return {...unhandled,handled:true,mapOffer:true,message:"Você confirmou a situação do altar. Registre a posição observada na planta do subsolo, sem marcar áreas seladas."};
   return {...unhandled,handled:true,changed:true,castleReview:{...record,mapReference:"altar_dos_oito_selos"},message:"Altar registrado como ponto descoberto no atlas do subsolo. Consulte a planta para conferir a marca."};
  }
  // Never intercept the existing real casting/opening action or another NPC.
  if(!step||action?.actor!==step.actor||action.room!==step.room||action.type==="cast"||(index>=2&&!research.seal))return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,castleReview:record,message,...extra});
  if(action.type==="interact")return respond(step.question,{choices:step.choices});
  if(action.type!=="answer"||!step.choices.some(x=>x.id===action.choice))return unhandled;
  if(action.choice!==step.correct)return respond("Ainda não: diferencie a área realmente autorizada do que permanece protegido. "+step.question,{choices:step.choices});
  return {...respond(step.success),changed:true,completed:index===stages.length-1,castleReview:{...record,version:1,evidence:stages.slice(0,index+1).map(x=>x.id)}};
}
