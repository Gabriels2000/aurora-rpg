import {expeditionTarget,expeditionCount} from "./sanctuary-expedition.js";
import {SANCTUARY_ID,sanctuaryHeight} from "./sanctuary-plan.js";
import {CARE_SECTOR,CARE_STATION,careCount} from "./infirmary-care.js";
import {WING_TARGET} from "./lote8-wing-trial.js";
import {BOOK_TARGET,BOOK_SECTOR} from "./lote8-book-trial.js";
import {defenseInscriptionSpec} from "./defense-continuation.js";
import {castleMagicTarget} from "./castle-magic-progress.js";
// Pure preflight for the implemented spell IDs. It is a
// presentation guard, NEVER a new authority or progress/permission engine.
// The caller still computes and commits the existing canonical action.
import {quickSpellAvailability,quickSpellById} from "./quick-spells.js";
import {PRACTICE_STATIONS,practiceActor} from "./practice-progress.js";
import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./research-data.js";
import {discoveries} from "./exploration.js";
import {stops,errands} from "./reception.js";
export const LOTE8_MAGIC_IDS=Object.freeze(["lumen","clarus","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor"]);
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
const point=(p,y)=>Object.freeze({x:p.x,y:Number.isFinite(p.y)?p.y:y,z:p.z});
const fail=(reason,message)=>Object.freeze({ok:false,reason,message});
const success=(data)=>Object.freeze({ok:true,visualOnly:true,requiresCommit:false,...data});
const radiusOf=(a,fallback)=>Number.isFinite(a?.radius)&&a.radius>0?Math.min(4,a.radius):fallback;
const byId=(list,id)=>list.find(a=>a.id===id);
const near=(origin,anchor,radius)=>finitePoint(origin)&&finitePoint(anchor)&&Math.hypot(origin.x-anchor.x,origin.z-anchor.z)<=radius+.08;
function sameAnchor(a,b){return finitePoint(a)&&finitePoint(b)&&Math.hypot(a.x-b.x,a.z-b.z)<=.10;}
/**
 * A target prop itself may be a collider. End exclusion is ordinarily .55 m; the authored pedestal/lantern support may occupy .96 m;
 * every sample of the intervening route uses the real sector collision query.
 * An absent/throwing collision callback is fail-closed, not a fake clear ray.
 */
export function clearMagicLine(origin,target,isBlocked,{endpointAllowance=.55,step=.10}={}){
 if(!finitePoint(origin)||!finitePoint(target)||typeof isBlocked!=="function")return false;
 const dx=target.x-origin.x,dz=target.z-origin.z,d=Math.hypot(dx,dz);
 if(!Number.isFinite(d)||d>6)return false;
 const allowance=Math.max(0,Math.min(.96,Number.isFinite(endpointAllowance)?endpointAllowance:0)),stride=Math.max(.05,Math.min(.12,Number.isFinite(step)?step:.10));
 const reach=Math.max(0,d-allowance);
 try{
  if(isBlocked(origin.x,origin.z))return false;
  if(d<.001)return true;
  const segments=Math.max(1,Math.ceil(reach/stride));
  for(let i=1;i<=segments;i++){const t=reach*i/segments/d;if(isBlocked(origin.x+dx*t,origin.z+dz*t))return false;}
  return true;
 }catch{return false;}
}
/**
 * The authoritative outcome is produced by applyResearchAction,
 * applyPracticeAction, or the existing field-investigation engine.
 * Neither this module nor the visual controller applies its result.
 */
export function planLote8Magic({spell,state={},mode="live",kind="free",room,origin,actor,authority,isBlocked}={}){
 if(!LOTE8_MAGIC_IDS.includes(spell)||!quickSpellById(spell))return fail("unknown","Feitiço não implementado.");
 const available=quickSpellAvailability(state).find(s=>s.id===spell)?.status;
 if(mode==="review"){
  if(available!=="learned")return fail("locked","A revisão exige domínio registrado, inclusive a aplicação supervisionada correspondente.");
  return success({spell,mode,kind:"review",message:"Revisão visual; não altera a jornada."});
 }
 if(mode!=="live")return fail("mode","Modo de conjuração inválido.");
 if(available!=="learned"&&!(kind==="practice"&&available==="practice_pending"))return fail("locked","Aprenda e demonstre este feitiço primeiro.");
 if(kind==="free"){
  return spell==="lumen"||spell==="clarus"?success({spell,mode,kind,message:"Luz na varinha; nenhum objeto foi alterado."}):fail("target","Este feitiço exige um objeto compatível: observe um mecanismo no castelo ou o alvo supervisionado.");
 }
 if(!actor||!finitePoint(actor))return fail("missing","Aproxime-se do alvo autorizado.");
 let anchor,destination,radius,requiresCommit=false;
 if(kind==="practice"){
  const s=byId(PRACTICE_STATIONS,actor.id);
  if(room!=="academic-floor-4"||!s||s.spell!==spell||!sameAnchor(actor,practiceActor(s))||!authority?.handled||authority.cast!==spell||authority.station?.id!==s.id)
   return fail("target","Este alvo não está autorizado para essa aplicação supervisionada.");
  anchor=practiceActor(s);destination=point(s,2.06);radius=s.radius;requiresCommit=authority.changed===true;
 }else if(kind==="sanctuary-expedition"){
  const s=expeditionTarget(actor.id);
  if(room!==SANCTUARY_ID||!s||s.spell!==spell||available!=="learned"||!state.registered||!state.accessEvents?.includes("orientation-first-year")||!state.accessEvents?.includes("coordination-service-routes")||!sameAnchor(actor,s.anchor)||authority?.handled!==true||authority.changed!==true||authority.cast!==spell||authority.target!==s||expeditionCount(authority.record)!==s.count||!Number.isFinite(origin?.y)||Math.abs(origin.y-sanctuaryHeight(origin.x,origin.z))>.18)return fail("target","Evidência do Santuário não autorizada.");
  anchor=s.anchor;destination=s.target;radius=anchor.radius;requiresCommit=true;
 }else if(kind==="castle-target"){
  const t=castleMagicTarget(actor.id);
  if(!t||t.room!==room||t.spell!==spell||!sameAnchor(actor,t)||!authority?.handled||authority.cast!==spell||authority.target?.id!==t.id||authority.changed!==true||!Number.isFinite(origin?.y)||Math.abs(origin.y)>.25)return fail("target","Este objeto não está autorizado para essa aplicação.");
  if(!near(origin,t,t.radius)||!clearMagicLine(origin,t,isBlocked,{endpointAllowance:0}))return fail("approach","Aproxime-se pelo corredor autorizado, sem obstáculos.");
  anchor=t;destination=t.target;radius=t.radius;requiresCommit=true;
 }else if(kind==="infirmary-care"){
  if(room!==CARE_SECTOR||spell!=="custodia_minor"||available!=="learned"||!state.registered||!state.accessEvents?.includes("orientation-first-year")||actor.id!==CARE_STATION.id||actor.kind!==CARE_STATION.kind||!sameAnchor(actor,CARE_STATION)||!sameAnchor(actor.target,CARE_STATION.target)||Math.abs((actor.target?.y??Infinity)-CARE_STATION.target.y)>.02||authority?.changed!==true||authority.cast!==spell||authority.target?.id!==CARE_STATION.id||careCount(authority.record)!==3||!Number.isFinite(origin?.y)||Math.abs(origin.y)>.25)return fail("target","Somente o simulacro fictício autorizado pode receber Custodia Minor.");
  anchor=CARE_STATION;destination=CARE_STATION.target;radius=CARE_STATION.radius;requiresCommit=true;
 }else if(kind==="book-training"||kind==="wing-training"){
  const wing=kind==="wing-training",targetId=wing?WING_TARGET:BOOK_TARGET,spellId=wing?"motus":"ventus",targetKind=wing?"training-wing-target":"training-book-target",maxRemaining=wing?3:2;
  const t=authority?.target;
  if(room!==BOOK_SECTOR||spell!==spellId||available!=="learned"||actor.id!==targetId||actor.kind!==targetKind||!state.registered||!state.accessEvents?.includes("defense-orientation")||authority?.changed!==true||authority.cast!==spell||t?.id!==targetId||!sameAnchor(actor,t)||!sameAnchor(actor,actor.target)||!sameAnchor(actor.target,t.target)||!Number.isFinite(actor.target?.y)||Math.abs(actor.target.y-(wing?1.65:1.25))>(wing?.17:.15)||authority.record?.remaining<0||authority.record?.remaining>maxRemaining||!Number.isFinite(origin?.y)||Math.abs(origin.y)>.25)return fail("target","Objeto de treino não autorizado.");
  anchor=actor;destination=point(actor.target,wing?1.65:1.25);radius=3.2;requiresCommit=true;
 }else if(kind==="defense-inscription"){
  const spec=defenseInscriptionSpec(actor.id),t=authority?.target;
  if(room!=="academic-floor-3"||!state.registered||!spec?.spell||spec.spell!==spell||actor.kind!=="defense-continuation"||actor.spell!==spell||!authority?.handled||!authority.changed||authority.cast!==spell||t?.id!==actor.id||!sameAnchor(actor,t)||!sameAnchor(actor.target,t.target)||Math.abs((actor.target?.y??Infinity)-(t.target?.y??0))>.01||!Number.isFinite(origin?.y)||Math.abs(origin.y)>.25||!state.accessEvents?.includes("defense-orientation"))return fail("target","Inscrição de Defesa não autorizada.");
  if(!near(origin,actor,actor.radius)||!clearMagicLine(origin,actor,isBlocked,{endpointAllowance:0}))return fail("approach","Aproxime-se da inscrição autorizada.");
  anchor=actor;destination=point(actor.target,.95);radius=actor.radius;requiresCommit=true;
 }else if(kind==="research"){
  const a=byId(RESEARCH_ACTORS,actor.id),r=authority?.rune?byId(RESEARCH_RUNES,authority.rune):null;
  if(!a||a.room!==room||!sameAnchor(actor,a)||!authority?.handled||authority.cast!==spell)return fail("target","A pesquisa não autorizou este efeito.");
  if(r&&(r.actor!==a.id||r.room!==room||r.spell!==spell))return fail("rune","O resultado não corresponde à inscrição física.");
  if(!r&&!(a.id==="research-medallion"&&(spell==="lumen"||spell==="clarus")||a.id==="research-seal"&&spell==="clarus"||a.id==="research-vor"&&spell==="lumen"))return fail("rune","O efeito não corresponde ao ponto de observação.");
  anchor=a;destination=r?point({...r,y:r.y+.06},.10):point(a,a.id==="research-medallion"?.38:.10);radius=a.radius;requiresCommit=authority.changed===true;
 }else if(kind==="arrival-lantern"){
  if(room!=="court"||spell!=="lumen"||state.questStep!==4||!["lantern1","lantern2","lantern3"].includes(actor.id)||actor.lit!==false)return fail("target","Lanterna indisponível para a etapa de Lumen.");
  anchor=actor;destination=point(actor,2.55);radius=radiusOf(actor,1.85);requiresCommit=true;
 }else if(kind==="registration"){
  const a=byId(stops,"seal");
  if(room!=="hall"||spell!=="lumen"||state.prepared!==true||errands[state.registration]?.target!=="seal"||actor.id!=="seal"||!sameAnchor(actor,a))return fail("target","Selo de matrícula ainda indisponível.");
  anchor=a;destination=point(a,.22);radius=a.radius;requiresCommit=true;
 }else if(kind==="discovery"){
  const a=byId(discoveries,actor.id);
  if(room!=="hall"||spell!=="lumen"||state.prepared!==true||!a?.requiresLight||state.discoveryClaimed!==false||!sameAnchor(actor,a))return fail("target","Esta descoberta não responde a Lumen ou já foi registrada.");
  anchor=a;destination=point(a,.25);radius=a.radius;requiresCommit=true;
 }else return fail("target","Objeto sem função canônica para este feitiço.");
 if(!near(origin,anchor,radius))return fail("range","Aproxime-se do alvo autorizado antes de conjurar.");
 // Supervised support half-size .425 + player capsule .34 (diagonal .941);
 // lantern3 has half-size .45 + capsule. Only these authored target types
 // get the bounded terminal support exclusion; unrelated targets do not.
 if(!clearMagicLine(origin,destination,isBlocked,{endpointAllowance:kind==="practice"||kind==="arrival-lantern"||kind==="castle-target"||kind==="defense-inscription"||kind==="infirmary-care"||kind==="sanctuary-expedition"?.96:kind==="book-training"||kind==="wing-training"?0:.55}))return fail("obstacle","Um obstáculo bloqueia o trajeto da magia.");
 return success({spell,mode,kind,room,actorId:actor.id,target:destination,requiresCommit,message:"Trajeto livre e alvo correspondente. A resolução permanece no motor existente."});
}
// To display an effect that represents a new saved achievement, the original
// owner must confirm its storage succeeded. Review/free have no commit.
export const canPresentLote8Magic=(plan,{committed=false}={})=>plan?.ok===true&&(!plan.requiresCommit||committed===true);
