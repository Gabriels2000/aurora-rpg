import {fundamentalAdmitted} from "./fundamental-admission.js";
import {hasMaintenanceLicense} from "./maintenance-license.js";
import {narrativeFacts,narrativeProgressCoherent} from "./narrative-engine.js";
// Permanent Year 1 academic circulation permissions, granted only through the
// implemented orientation interactions after admission. No calendar unlocks,
// year advancement, hidden content, or restricted-room authorizations.
import {academicSectors,academicById,academicArrivalComplete,canAccessAcademicSector,canAccessAcademicRoom,academicLockReason} from "./academic-sectors.js";
const first="academic-floor-2";
const rule=(id,source,actor,room,grants,message)=>Object.freeze({id,source,actor,room,grants:Object.freeze(grants),message});
export const ACADEMIC_ACCESS_EVENTS=Object.freeze([
  rule("orientation-first-year",first,"academic-info-orientacao_academica","orientacao_academica",["academic-floor-4","academic-floor-6"],"Orientação Acadêmica • Sua matrícula e Lumen foram confirmados. Autorização de circulação concedida para Magia e Encantamentos e Biblioteca. As salas de anos avançados continuam fechadas."),
  rule("coordination-service-routes",first,"academic-info-coordenacao_academica","coordenacao_academica",["academic-basement","academic-clock-tower"],"Coordenação Acadêmica • Autorização de circulação concedida para o subsolo de serviço e o vestíbulo do Relógio. As câmaras seladas e rotas restritas continuam protegidas."),
  rule("defense-orientation", "academic-floor-4","academic-info-sala_de_magia_i","sala_de_magia_i",["academic-floor-3"],"Orientação de Magia I • Lumen foi demonstrado na chegada. Autorização de circulação concedida para Defesa e Treinamento; duelos regulamentados ainda estão fechados."),
  rule("botany-orientation","garden","greenhouse-1",null,["academic-floor-5"],"Estufa de Botânica • A observação introdutória foi registrada. Com sua matrícula confirmada, a área de Alquimia e Ciências abre para consulta e aulas autorizadas. Nenhuma experiência é concluída apenas pela visita."),
  rule("library-guidance","academic-floor-6","academic-info-biblioteca_central","biblioteca_central",["academic-floor-7","academic-library-mezzanine"],"Biblioteca Central • Autorização de leitura e circulação concedida para o mezanino e Ateliê de Runas. Acervos protegidos permanecem fechados."),
  rule("runes-guidance","academic-floor-7","academic-info-atelie_de_runas_e_artes","atelie_de_runas_e_artes",["academic-floor-8"],"Ateliê de Runas e Artes • A indicação acadêmica de estudos celestes concede acesso de circulação ao Observatório, não domínio de técnicas avançadas."),
  rule("south-tower-base","academic-floor-7","academic-info-base_torre_sul","base_torre_sul",["academic-south-tower"],"Patamar da Torre Sul • A passagem de circulação para a base está autorizada. Os estudos dos anos posteriores permanecem fechados."),
  rule("north-tower-base","academic-floor-8","academic-info-observatorio_da_torre_norte","observatorio_da_torre_norte",["academic-north-tower"],"Observatório da Torre Norte • A passagem para a base da torre está autorizada. O observatório superior exige suas próprias condições acadêmicas.")
]);
const byId=new Map(ACADEMIC_ACCESS_EVENTS.map(e=>[e.id,e]));
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
export const emptyAcademicAccess=()=>({version:1,events:[],permanent:[]});
const stable=(list)=>[...new Set(list)].sort();
function basicAreaIds(id){const d=academicById(id);return d?d.rooms.filter(r=>r.year===1&&!r.permission&&!r.restricted&&!r.seal&&!r.annex).map(r=>r.id):[];}
function derive(events,state){
  if(!Array.isArray(events)||events.length>ACADEMIC_ACCESS_EVENTS.length||new Set(events).size!==events.length)return null;
  if(!academicArrivalComplete(state))return events.length?null:emptyAcademicAccess();
  let permanent=[first,...basicAreaIds(first)];
  for(const id of events){
    const e=byId.get(id);if(!e)return null;
    const context={...state,permissions:permanent,permanentPermissions:permanent,year:1,masteredYear:0,seals:[],temporaryRestrictions:[]};
    if(e.source!=="garden"&&(!canAccessAcademicSector(e.source,context)||!canAccessAcademicRoom(e.source,e.room,context)))return null;
    for(const grant of e.grants){const d=academicById(grant);if(!d)return null;permanent.push(d.id,...basicAreaIds(d.id));}
  }
  return {version:1,events:[...events],permanent:stable(permanent)};
}
export function isAcademicAccessValid(value,state){
  if(!plain(value)||value.version!==1||!Array.isArray(value.permanent)||value.permanent.some(v=>typeof v!=="string"))return false;
  const expected=derive(value.events,state);return !!expected&&JSON.stringify(expected.permanent)===JSON.stringify(value.permanent);
}
export function normalizeAcademicAccess(value,state){
  // Legacy saves and new matriculation receive only the first floor, never a
  // guessed later-year invitation. An invalid event chain loses the invalid grants.
  if(isAcademicAccessValid(value,state))return {version:1,events:[...value.events],permanent:[...value.permanent]};
  return derive([],state)??emptyAcademicAccess();
}
export function academicStateFor(progress,state){
  const safe=normalizeAcademicAccess(progress,state);
  return {...state,year:1,masteredYear:0,seals:state.firstSealEarned===true?[1]:[],permissions:safe.permanent,permanentPermissions:safe.permanent};
}
export function academicStateFromSave(story,wallet){
  const state={...story,prepared:wallet?.cutsceneCompleted===true,cutsceneCompleted:wallet?.cutsceneCompleted===true};
  const academicAccess=normalizeAcademicAccess(story?.academicAccess,state);
  const verifiedStory={...story,academicAccess};
  const coherent=!!story?.narrativeProgress&&narrativeProgressCoherent(story.narrativeProgress,narrativeFacts(verifiedStory,wallet));
  return academicStateFor(academicAccess,{...state,firstSealEarned:story?.narrativeProgress?.research?.seal===true&&coherent,maintenanceLicensed:coherent&&hasMaintenanceLicense(story.narrativeProgress?.maintenanceLicense),fundamentalAdmitted:coherent&&fundamentalAdmitted(story.narrativeProgress,narrativeFacts(verifiedStory,wallet)),forbiddenLibraryOpen:coherent&&!!story.narrativeProgress.forbiddenLibrary});
}
export function grantAcademicAccess(progress,state,{sectorId,actorId}={}){
  const current=normalizeAcademicAccess(progress,state);
  const e=ACADEMIC_ACCESS_EVENTS.find(e=>e.source===sectorId&&e.actor===actorId);
  if(!e||current.events.includes(e.id)||!academicArrivalComplete(state))return {changed:false,progress:current};
  const context=academicStateFor(current,state);
  if(e.source!=="garden"&&(!canAccessAcademicSector(e.source,context)||!canAccessAcademicRoom(e.source,e.room,context)))return {changed:false,progress:current};
  const next=derive([...current.events,e.id],state);
  if(!next)return {changed:false,progress:current};
  return {changed:true,progress:next,message:e.message,event:e.id,grants:[...e.grants]};
}
