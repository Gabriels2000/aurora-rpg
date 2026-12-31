import {AERIAL_PORTALS,aerialPortalWallSegments,cutAerialPortals} from "./aerial-bridge-geometry.js";
import {ACADEMIC_MATERIAL_SIZE,academicPaintPixels} from "./academic-material-paint.js";
import {atelierWallParts,ATELIER_ID} from "./atelier-wall-art.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {galleryDepth,galleryFixtures,furnishGallery} from "./academic-galleries.js";
import {appendForbiddenLibrary,inForbidden,forbiddenLevel,FORBIDDEN_ROOM} from "./forbidden-library.js";
import {DETENTION_SECTOR,DETENTION_ROOM} from "./detention.js";
import {stripCoveredBoxContacts} from "./opaque-box-contact-culling.js";
import {academicDensityArt} from "./academic-density-art.js";
import {studyShelf} from "./study-objects.js";
import {appendFundamental,mountFundamental} from "./scales/fundamental.js";
import {trainingFittings,trainingBench,workshopStations} from "./training-fittings.js";
import studyModels from "./defense-cast.json" with {type:"json"};
import {mountAcademicVaults,vaultNeutralUV} from "./academic-vaults.js";
import {facultyArc} from "./lote8-faculty-banquet.js";
import {MAINTENANCE_ROOM} from "./maintenance-license.js";
import {mountPotionLabEnvelope} from "./potion-lab-envelope.js";
import {mountBasementEnvelope} from "./lote8-basement-envelope.js";
import {PRACTICE_STATIONS} from "./practice-progress.js";
import {mountMagicClassroomEnvelope} from "./magic-classroom-envelope.js";
import {createClassroomFormSpecimens} from "./lote8-form-specimen.js";
import {transfigurationLabLayout,TRANSFIG_ACTORS} from "./transfiguration-practice.js";
import {basementCounterParts,basementHearthParts,basementRackParts,basementCrateParts,basementWallParts,renderBasementArt} from "./lote8-basement-art.js";
import {grandHallFurniture,grandHallWindowParts,grandHallProfileData,renderGrandHallParts} from "./lote8-grand-hall.js";
import {libraryShelfParts,libraryWritingSurface,potionStationParts,potionCabinetParts,renderLote8RoomArt} from "./lote8-room-art.js";
import {potionRingData} from "./potion-art-profile.js";
import {observationDeskParts} from "./academic-observation-detail.js";
import {createAmbientGovernor,createAmbientObjects} from "./enchanted-ambient.js";
// Original modular castle architecture. Only an authorized sector is constructed.
// The existing ground floor remains the first of eight main levels. All positions
// here are coordinates local to the lazily loaded sector; stairs are transitions.
import {Color3,Mesh,MeshBuilder,RawTexture,StandardMaterial,Texture,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {disciplineParts,renderDisciplineParts} from "./discipline-furnishings.js";
const R=(id,label,kind,year=1,extra={})=>Object.freeze({id,label,kind,year,...extra});
const F=(id,label,floor,rooms,extra={})=>Object.freeze({id,label,floor,rooms:Object.freeze(rooms),...extra});
const ID=n=>"academic-floor-"+n;
const stairsLabel="Escadaria · circulação";
export const academicSectors=Object.freeze([
  F(ID(2),"2º nível · Vida acadêmica e convivência",2,[
    R("orientacao_academica","Orientação Acadêmica","guidance"),R("sala_dos_professores","Sala dos Professores","staff",1,{permission:true}),
    R("enfermaria","Enfermaria","health"),R("coordenacao_academica","Coordenação Acadêmica","guidance"),
    R("grande_salao_e_refeitorio","Grande Salão e Refeitório","banquet",1,{wide:true}),R(DETENTION_ROOM,"Sala de Detenção","detention",1,{annex:true})],{arrivalAccess:true}),
  F(ID(3),"3º nível · Combate e treinamento",3,[
    R("sala_de_defesa","Sala de Defesa Contra as Artes Místicas","classroom"),R("sala_de_defesa_teorica","Sala de Defesa Teórica","classroom"),
    R("patio_de_treinamento","Pátio de Treinamento","training"),R("circuito_de_obstaculos","Circuito de Obstáculos","obstacles",2),
    R("arena_de_duelos","Arena de Duelos","arena",2,{wide:true})]),
  F(ID(4),"4º nível · Magia e encantamentos",4,[
    R("sala_de_magia_i","Sala de Magia I","classroom"),R("sala_de_demonstracoes","Sala de Demonstrações","demonstration"),
    R("sala_de_pratica_supervisionada","Sala de Prática Supervisionada","practice"),R("sala_de_magia_ii","Sala de Magia II","classroom",2),
    R("sala_de_encantamentos","Sala de Encantamentos","runes",2),R("sala_de_transfiguracao","Sala de Transfiguração","demonstration",2)]),
  F(ID(5),"5º nível · Alquimia e ciências naturais",5,[
    R("laboratorio_de_pocoes","Laboratório de Poções","lab"),R("deposito_ashcombe","Depósito de Reagentes","storage",1,{annex:true}),R("observatorio_de_criaturas","Observatório de Criaturas","study",2),
    R("laboratorio_de_alquimia","Laboratório de Alquimia","lab",3),R("sala_de_minerais_e_cristais","Sala de Minerais e Cristais","minerals",3)]),
  F(ID(6),"6º nível · Biblioteca e pesquisa",6,[
    R("sala_de_estudo_silencioso","Sala de Estudo Silencioso","study"),R("arquivo_historico","Arquivo Histórico","archive",2),
    R("laboratorio_de_pesquisa_em_grupo","Laboratório de Pesquisa em Grupo","study",3),
    R("broken_seals_archive_section","Acervo dos Selos Partidos","archive",8,{restricted:true,permission:true}),
    R("biblioteca_central","Biblioteca Central","library",1,{wide:true,link:"academic-library-mezzanine"})]),
  F(ID(7),"7º nível · Artes arcanas e runas",7,[
    R("atelie_de_runas_e_artes","Ateliê de Runas e Artes","runes"),R("sala_de_musica_arcana_visual","Sala de Música Arcana Visual","runes",2),
    R("sala_de_composicao_visual","Sala de Composição Visual","runes",2,{permission:true}),R("arquivo_partituras_visuais","Arquivo de Partituras Visuais","archive",2,{permission:true}),
    R("base_torre_sul","Acesso à Torre Sul","landing",1,{wide:true,link:"academic-south-tower"})]),
  F(ID(8),"8º nível · Observatório e conhecimento avançado",8,[
    R("cartografia_celeste","Sala de Cartografia Celeste","observatory",2),R("camara_instrumentos","Câmara de Instrumentos Astronômicos","observatory",2),
    R("cartografia_rotas","Sala de Cartografia de Rotas","study",6),R("observatorio_da_torre_norte","Observatório da Torre Norte","observatory",1,{wide:true,link:"academic-north-tower"})]),
  F("academic-basement","Subsolo autorizado",0,[
    R("cozinha_central_do_castelo","Cozinha Central do Castelo","kitchen"),R("subsolo_autorizado","Depósitos autorizados","storage"),
    R("passagem_contrafortes","Passagem dos Contrafortes","landing",4),R("estacao_portais","Estação de Portais Selados","practice",6),
    R("camara_da_primeira_luz","Câmara da Primeira Luz","seal",1,{permission:true,seal:1}),R("altar_dos_oito_selos","Altar dos Oito Selos","seal",1,{permission:true,seal:1})]),
  F("academic-library-mezzanine","Mezanino da Biblioteca",6,[R("mezanino_leitura","Mezanino de leitura","mezzanine",1,{wide:true})],{parent:ID(6),compact:true}),
  F("academic-clock-tower","Torre do Relógio",8,[
    R("vestibulo_relogio","Vestíbulo do Relógio","clock"),R("escada_manutencao_relogio","Escada de Manutenção","landing",1,{permission:true}),
    R("terraco_do_relogio","Terraço do Relógio","observatory",2),R("cupula_relogio","Cúpula Interna do Relógio","clock",8),
    R("mirante_fundadores","Mirante dos Fundadores","landing",8,{wide:true})],{compact:true}),
  F("academic-north-tower","Torre Norte",8,[R("base_torre_norte","Base de Acesso","landing"),R("patamar_observacao","Patamar de Observação","observatory",1,{permission:true}),R("observatorio_superior","Observatório Superior","observatory",2,{wide:true,permission:true})],{parent:ID(8),compact:true}),
  F("academic-south-tower","Torre Sul",7,[R("base_acesso_torre_sul","Base da Torre Sul","landing"),R("atelie_visual_torre_sul","Ateliê Visual","runes",2,{permission:true}),R("mirante_protegido_torre_sul","Mirante Protegido","landing",2,{wide:true,permission:true})],{parent:ID(7),compact:true})
]);
const defs=new Map(academicSectors.map(s=>[s.id,s]));
export const academicById=id=>defs.get(id)??null;
const perms=state=>Array.isArray(state?.permissions)?state.permissions:[];
const permanent=state=>Array.isArray(state?.permanentPermissions)?state.permanentPermissions:[];
const hasPermanent=(state,id)=>permanent(state).includes(id);
const hasPermission=(state,id)=>perms(state).includes(id)||hasPermanent(state,id);
const restrictedNow=(state,id)=>Array.isArray(state?.temporaryRestrictions)&&state.temporaryRestrictions.includes(id);
const year=state=>Number.isInteger(state?.year)?Math.max(1,Math.min(8,state.year)):1;
const mastered=state=>Number.isInteger(state?.masteredYear)?Math.max(0,Math.min(8,state.masteredYear)):0;
const hasFirstSeal=(state,n)=>Array.isArray(state?.seals)&&state.seals.includes(n);
export function academicArrivalComplete(state){
  return state?.questStep===6&&state.registration===5&&state.spellUnlocked===true&&
    ["Aurora","Brumafria","Raizalta"].includes(state.selectedHouse)&&
    (state.prepared===true||state.cutsceneCompleted===true)&&Array.isArray(state.litLanterns)&&
    state.litLanterns.length===3&&["lantern1","lantern2","lantern3"].every(i=>state.litLanterns.includes(i));
}
export function canAccessAcademicSector(id,state){
  const d=academicById(id);if(!d||!academicArrivalComplete(state)||restrictedNow(state,id))return false;
  if(d.arrivalAccess)return true;
  if(d.parent&&!canAccessAcademicSector(d.parent,state))return false;
  return hasPermission(state,d.id); // A calendar date or academic year alone never grants entry.
}
export function canAccessAcademicRoom(sectorId,roomId,state){
  if(sectorId==="academic-floor-6"&&roomId===FORBIDDEN_ROOM)return canAccessAcademicSector(sectorId,state)&&state?.forbiddenLibraryOpen===true&&!restrictedNow(state,roomId);
  const s=academicById(sectorId),r=s?.rooms.find(r=>r.id===roomId);
  if(!r||!canAccessAcademicSector(sectorId,state)||r.restricted||restrictedNow(state,roomId))return false; // protected archive has no public route
  if(r.id===MAINTENANCE_ROOM)return state?.maintenanceLicensed===true; // explicit narrative service permit, never a generic permanent grant
  if(r.seal)return hasFirstSeal(state,r.seal);
  if(hasPermanent(state,roomId))return true; // Previously earned explicit permission survives subsequent years/schedule changes.
  if(r.year>1&&(year(state)<r.year||mastered(state)<r.year-1))return false;
  return !(r.permission||r.year>1)||hasPermission(state,r.id);
}
export function academicLockReason(id,roomId,state){
  const s=academicById(id),r=s?.rooms.find(r=>r.id===roomId);
  if(!academicArrivalComplete(state))return "Conclua a matrícula e demonstre Lumen antes de subir.";
  if(restrictedNow(state,id)||restrictedNow(state,roomId))return "Acesso temporariamente restrito por uma condição narrativa explícita.";
  if(!canAccessAcademicSector(id,state))return "A escadaria está selada: é necessária autorização acadêmica ou descoberta narrativa.";
  if(!r)return "";
  if(r.id===MAINTENANCE_ROOM&&!state?.maintenanceLicensed)return "Área de serviço interditada. Somente a Coordenação Acadêmica pode emitir a licença específica após a conferência narrativa.";
  if(r.restricted)return "Acervo protegido. Acesso público proibido; não há passagem disponível.";
  if(r.seal&&!hasFirstSeal(state,r.seal))return "O portal exige o primeiro selo conquistado na narrativa.";
  if(!hasPermanent(state,roomId)&&r.year>1&&(year(state)<r.year||mastered(state)<r.year-1))return "Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.";
  return canAccessAcademicRoom(id,roomId,state)?"":"Acesso condicionado à autorização de um responsável.";
}
export function academicRouteChoices(state){return academicSectors.map(s=>({id:s.id,label:s.label,allowed:canAccessAcademicSector(s.id,state),reason:academicLockReason(s.id,null,state)}));}
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
const boxRect=(x,z,w,d)=>rect(x-w/2,x+w/2,z-d/2,z+d/2);
const contain=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
const fixture=(kind,x,z,w,d,h,solid=true)=>({kind,x,z,w,d,h,solid});
const MESSAGE={guidance:"A orientação acadêmica reúne avisos, responsáveis e registros do estudante. Fale com a equipe quando as atividades escolares estiverem disponíveis.",staff:"Espaço reservado aos professores e à preparação das aulas.",health:"Enfermaria • Leitos e materiais de apoio. Converse com Ivena Salgueiral ou Noemi Alvarenga para recuperar os pontos de vida do jogo.",banquet:"O grande salão serve às refeições e aos atos coletivos das casas. As mesas e o caminho central permanecem livres para circulação.",classroom:"Sala de aula • Bancadas, quadro e espaço de demonstração. As lições jogáveis seguem o currículo da Academia.",demonstration:"Demonstrações acadêmicas • Área de observação e exercícios supervisionados quando o professor os autorizar.",practice:"Área de prática supervisionada. Os desafios mágicos serão liberados pela orientação do professor.",training:"Espaço de treinamento e preparação; as provas e exercícios dependem de autorização docente.",obstacles:"Circuito de obstáculos • Observe o percurso e as marcas do chão.",arena:"Arena de Duelos • As disputas dependem de supervisão acadêmica; não há combate livre nesta sala.",lab:"Laboratório • Bancadas, frascos e registros de estudo. Não recolha materiais nem realize experiências sem a aula correspondente.",minerals:"Minerais e cristais • Vitrines de observação e cadernos acadêmicos.",study:"Espaço de leitura e investigação. As atividades correspondentes dependem do currículo.",archive:"Arquivo de consulta controlada. Os registros protegidos continuam inacessíveis sem autorização.",library:"Biblioteca Central • Estantes, mesas de leitura e acesso ao mezanino quando autorizado.",mezzanine:"Mezanino • Galeria de leitura com guarda-corpos e acesso pela escadaria.",runes:"Ateliê arcano • Diagramas e estudos visuais silenciosos; exercícios e técnicas dependem da disciplina.",observatory:"Observação celeste • Instrumentos e cartas para contemplação; as atividades práticas dependem das lições.",kitchen:"Cozinha Central • Área de serviço da Academia. Não oferece atividades interativas de preparo de alimentos.",storage:"Depósitos autorizados • Estantes de materiais e rotas de serviço.",seal:"O selo permanece protegido pela narrativa. Ver o recinto não ativa o mecanismo.",landing:"Patamar de circulação. As demais rotas são abertas apenas com a autorização correspondente.",clock:"Torre do Relógio • Engrenagens e manutenção arquitetônica. Os mecanismos históricos exigem autorização."};

function furnishings(room){
  const x=(room.minX+room.maxX)/2,z=(room.minZ+room.maxZ)/2, w=room.maxX-room.minX,d=room.maxZ-room.minZ;
  const out=[];
  const f=(kind,dx,dz,fw,fd,h,solid=true)=>out.push(fixture(kind,x+dx,z+dz,fw,fd,h,solid));
  const side=(scale=.28)=>w*scale;
  const back=-d/2+1.1,front=d/2-1.3;
  const shelves=(kind="shelf")=>{for(const dz of [-d*.25,d*.25])for(const sign of [-1,1])f(kind,sign*(w/2-.8),dz,.85,Math.min(3.1,d*.24),2.05);};
  const desks=(kind="desk")=>{for(const sign of [-1,1])for(const dz of [-d*.23,d*.24])f(kind,sign*side(),dz,Math.min(2.5,w*.19),1.4,.83);};
  switch(room.kind){
    case "banquet":
      for(const sign of [-1,1])for(const dx of [w*.18,w*.36])f("banquet",sign*dx,0,1.65,d*.62,.84);
      f("dais",0,back,Math.min(13,w*.48),1.45,.68);break;
    case "health":
      for(const sign of [-1,1])for(const dz of [-d*.24,d*.24])f("bed",sign*side(),dz,1.7,2.65,.52);
      f("cabinet",0,back,2.5,.75,1.75);break;
    case "guidance":case "staff":
      desks();f("shelf",-w*.28,back,2.2,.55,1.9);f("board",w*.28,back,2.6,.28,1.8);break;
    case "classroom":case "demonstration":
      desks();f("board",0,back,Math.min(4.6,w*.58),.30,2.1);f("demo",0,back+1.6,2.6,1.15,.84);break;
    case "lab":case "minerals":
      desks(room.kind==="lab"?"lab":"mineral");f("cabinet",0,back,2.7,.72,1.9);break;
    case "archive":case "library":case "mezzanine":case "storage":
      shelves();if(room.kind==="storage")desks("crate");else desks("reading");
      if(room.kind==="library"||room.kind==="mezzanine")f("rail",0,back,Math.min(w*.55,10),.18,1.02);break;
    case "study":desks("reading");f("shelf",0,back,3.1,.67,1.9);break;
    case "training":case "practice":case "arena":case "obstacles":
      for(const sign of [-1,1])for(const dz of [-d*.25,d*.25])f(room.kind==="obstacles"?"block":"dummy",sign*side(),dz,.85,.85,1.65);
      if(room.id==="sala_de_pratica_supervisionada"){f("dummy",0,-d*.25,.85,.85,1.65);f("dummy",0,d*.25,.85,.85,1.65);f("dummy",0,-d*.41,.85,.85,1.65);f("dummy",0,d*.41,.85,.85,1.65);}
      f("ring",0,0,Math.min(5.2,w*.52),Math.min(5.2,d*.45),.035,false);break;
    case "runes":desks("rune");f("rune-board",0,back,3.1,.3,1.9);break;
    case "observatory":
      for(const sign of [-1,1])f("telescope",sign*side(),-d*.24,1.8,1.8,2.2);for(const sign of [-1,1])f("reading",sign*side(),d*.24,2.2,1.25,.83);
      f("ring",0,0,Math.min(4.5,w*.43),Math.min(4.5,d*.4),.025,false);break;
    case "kitchen":
      f("counter",room.side*(w/2-1.0),0,1.45,d*.58,.87);
      f("counter",-room.side*(w/2-1.0),d*.32,1.45,d*.20,.87);
      f("hearth",0,back,3.4,1.35,2.1);break;
    case "clock":
      f("gear",0,back,4.4,1.2,3.05);desks("counter");break;
    case "seal":f("ring",0,0,Math.min(w*.6,6),Math.min(d*.5,6),.035,false);f("pedestal",0,back,2.5,1.8,1.1);break;
    case "landing":for(const sign of [-1,1])f("rail",sign*side(),back,2.3,.18,1.1);break;
  }
  return out;
}
// Lote 7: only these existing wide rooms extend northward. The old
// circulation, door, actor and fixture coordinates are permanent.
const MONUMENTAL_ROOMS=new Set(["grande_salao_e_refeitorio","biblioteca_central","mezanino_leitura"]);
function monumentalFixtures(room){
  const e=room.monumental;if(!e)return [];
  const props=[], north=e.minZ,old=e.legacyMinZ;
  function add(kind,x,z,w,d,h,extra={}){props.push(Object.freeze({...fixture(kind,x,z,w,d,h),extension:true,...extra}));}
  if(room.kind==="banquet"){
    // Three canon houses, with a clear central promenade and side aisles.
    for(const [house,x] of [["Aurora",-12.8],["Brumafria",-5.0],["Raizalta",10.5]])
      add("house-banquet",x,old-16.0,3.0,18.5,.87,{house});
    add("faculty-banquet",0,north+4.7,30.8,6.0,.90,{facultyCrescent:true});
    // The old four tables remain as common ceremonial/visitor seating.
    for(const x of [-16.5,15.7])add("banquet-buffet",x,old-28.5,3.0,3.4,.86);
  }else if(room.kind==="library"){
    // Paired book-stack aisles on each side; the axis x=0 remains
    // walkable through the old reading room and the new north wing.
    for(const x of [-14.0,-7.4,7.4,14.0])for(const z of [old-8.5,old-24.5])
      add("monumental-stack",x,z,3.6,1.65,2.65);
    for(const x of [-9.5,9.5])for(const z of [old-16,old-31])
      add("monumental-reading",x,z,3.5,1.8,.86);
  }else{
    for(const x of [-7.4,7.4])for(const z of [old-6.2,old-18.0])
      add("monumental-stack",x,z,3.4,1.55,2.35);
    for(const x of [-5.8,5.8])for(const z of [old-12.0,old-22.1])
      add("monumental-reading",x,z,2.7,1.5,.85);
  }
  return props;
}
const layoutCache=new Map();
function fingerprint(id,state){return JSON.stringify([id,academicArrivalComplete(state),year(state),mastered(state),[...perms(state)].filter(s=>typeof s==="string").sort(),[...permanent(state)].filter(s=>typeof s==="string").sort(),[...(Array.isArray(state?.temporaryRestrictions)?state.temporaryRestrictions:[])].sort(),[...(Array.isArray(state?.seals)?state.seals:[])].sort(),state?.maintenanceLicensed===true,state?.fundamentalAdmitted===true,state?.forbiddenLibraryOpen===true]);}
export function academicPlan(id,state={}){
  const def=academicById(id);if(!def)return null;
  const key=fingerprint(id,state);if(layoutCache.has(key))return layoutCache.get(key);
  const half=def.compact?12.4:20.4,hallHalf=3.9,depth=def.compact?10.8:13.2;
  const sideRooms=def.rooms.filter(r=>!r.wide&&!r.annex),wideRoom=def.rooms.find(r=>r.wide),rows=Math.ceil(sideRooms.length/2);
  const corridorEnd=-2-rows*depth,legacyWideDepth=wideRoom?(def.compact?13.0:18.0):0;
  const wideDepth=wideRoom&&MONUMENTAL_ROOMS.has(wideRoom.id)?legacyWideDepth*3:legacyWideDepth+galleryDepth(wideRoom?.id);
  const north=corridorEnd-wideDepth,walkable=[rect(-hallHalf-.65,hallHalf+.65,corridorEnd-.85,7.6)],obstacles=[],walls=[],rooms=[],props=[],doors=[],actors=[],anchors={};
  const wallKeys=new Set();
  const addWall=(x,z,w,d,h=1.5)=>{const k=[x.toFixed(4),z.toFixed(4),w.toFixed(4),d.toFixed(4)].join(",");if(wallKeys.has(k))return;wallKeys.add(k);walls.push({x,z,w,d,h});obstacles.push({...boxRect(x,z,w,d),id:"wall"});};
  const actor=(id,label,x,z,extra={})=>{const a={id,label,x,z,radius:1.65,...extra};actors.push(a);anchors[id]=a;return a;};
  const entry={id:"entrance",x:0,z:5.9};anchors.entrance=entry;
  actor("academic-stairs","Escadaria principal",0,6.7,{radius:1.9,kind:"stairs",message:stairsLabel});
  const parentLabel=def.parent?academicById(def.parent).rooms.find(r=>r.link===id)?.label:null;
  actor("academic-return",parentLabel?"Voltar · "+parentLabel:"Voltar ao térreo",-2.25,5.6,{radius:1.35,kind:"return",destination:def.parent??"hall"});
  actor("academic-up","Outros andares",2.25,5.6,{radius:1.35,kind:"stairs"});
  // Outside the side-room clusters, the stair vestibule has its own continuous walls.
  for(const side of [-1,1])addWall(side*hallHalf,-.5,.34,3.0);
  addWall(0,7.75,2*hallHalf+.35,.32);
  const available=canAccessAcademicSector(id,state);
  function addRoom(r,side,minZ,maxZ,wide=false){
    const a=wide?-half:side<0?-half:hallHalf,b=wide?half:side<0?-hallHalf:half;
    const gallery=wide?galleryDepth(r.id):0;
    const extended=wide&&MONUMENTAL_ROOMS.has(r.id),legacyMinZ=extended||gallery?maxZ-legacyWideDepth:minZ;
    const legacyRoom={...r,side,wide,minX:a,maxX:b,minZ:legacyMinZ,maxZ,x:(a+b)/2,z:(legacyMinZ+maxZ)/2,locked:!canAccessAcademicRoom(id,r.id,state)};
    const room=extended?{...legacyRoom,minZ,monumental:Object.freeze({minZ,legacyMinZ,legacyMaxZ:maxZ,areaRatio:(maxZ-minZ)/(maxZ-legacyMinZ),centerZ:(minZ+maxZ)/2})}:{...legacyRoom};
    const workshop=r.id==="patio_de_treinamento";
    if(gallery)Object.assign(room,{minZ,gallery});
    if(workshop)room.minX-=10;
    rooms.push(room);
    walkable.push(rect(room.minX-(wide?0:side>0?.85:0),b+(wide?0:side<0?.85:0),minZ,maxZ+(wide?.85:0)));
    const doorWidth=wide?5.6:3.05;
    if(wide){
      const doorZ=maxZ,wallZ=(minZ+maxZ)/2;addWall(-half,wallZ,.34,maxZ-minZ);addWall(half,wallZ,.34,maxZ-minZ);if(r.id==="biblioteca_central"&&canAccessAcademicRoom(id,FORBIDDEN_ROOM,state)){for(const sign of [-1,1])addWall(sign*(half+2.05)/2,minZ,half-2.05,.34);}else addWall(0,minZ,2*half+.34,.34);
      addWall((-half-doorWidth/2)/2,doorZ,half-doorWidth/2,.36);addWall((half+doorWidth/2)/2,doorZ,half-doorWidth/2,.36);
      doors.push({roomId:r.id,locked:room.locked,axis:"z",x:0,z:doorZ,width:doorWidth});
      if(room.locked)obstacles.push({...boxRect(0,doorZ,doorWidth,.42),id:"locked-"+r.id});
      actor("academic-door-"+r.id,r.label,0,doorZ+1.25,{kind:"door",roomId:r.id,locked:room.locked,message:academicLockReason(id,r.id,state)||("Entrada de "+r.label)});
    }else{
      const doorX=side*hallHalf;const outer=workshop?room.minX:side*half;addWall(outer,room.z,.34,maxZ-minZ);
      addWall(room.x,minZ,half-hallHalf+.34,.34);addWall(room.x,maxZ,half-hallHalf+.34,.34);
      if(workshop)for(const zz of [minZ,maxZ])addWall(a-5,zz,10,.34);
      const len=(maxZ-minZ-doorWidth)/2;addWall(doorX,minZ+len/2,.36,len);addWall(doorX,maxZ-len/2,.36,len);
      doors.push({roomId:r.id,locked:room.locked,axis:"x",x:doorX,z:room.z,width:doorWidth});
      if(room.locked)obstacles.push({...boxRect(doorX,room.z,.42,doorWidth),id:"locked-"+r.id});
      actor("academic-door-"+r.id,r.label,side*(hallHalf-1.2),room.z,{kind:"door",roomId:r.id,locked:room.locked,message:academicLockReason(id,r.id,state)||("Entrada de "+r.label)});
    }
    const roomProps=[...furnishings(legacyRoom),...monumentalFixtures(room),...(gallery?galleryFixtures(room):[]),...(workshop?workshopStations(room):[])];props.push(...roomProps);
    for(const p of roomProps)if(p.solid){if(p.facultyCrescent){for(const seg of facultyArc(p).segments)obstacles.push({...rect(seg.minX,seg.maxX,seg.minZ,seg.maxZ),id:p.kind+"-"+r.id});}else obstacles.push({...boxRect(p.x,p.z,p.w,p.d),id:p.kind+"-"+r.id});}
    if(!room.locked){
      for(const f of roomProps.filter(p=>p.kind==="training-bench"))actor("observe-"+f.key,f.label,f.x,f.z+Math.sign(room.z-f.z)*1.52,{kind:"observation",roomId:r.id,message:f.message,radius:1.14});
      for(const f of roomProps.filter(p=>p.kind.startsWith("gallery-")&&p.label)){
        actor("observe-"+r.id+"-gallery",f.label,f.x,f.z+1.54,{kind:"observation",roomId:r.id,message:f.message});
      }
      if(r.id==="atelie_de_runas_e_artes"){
        const desk=roomProps.filter(f=>f.kind==="rune")[3];
        actor("runic-replica-bench","Bancada de réplicas",desk.x,desk.z-1.56,{
          kind:"replica-bench",roomId:r.id,radius:1.15,display:{x:desk.x,y:desk.h+.57,z:desk.z,yaw:Math.PI}
        });
      }
      // Every room has an explicit interaction anchor on the clear central axis.
      actor("academic-info-"+r.id,r.label,room.x,room.z,{kind:"info",roomId:r.id,message:r.id===MAINTENANCE_ROOM?"Entrada de manutenção • Confira as placas de serviço e os guardas da passagem. Sua licença permite apenas esta sala; Terraço, Cúpula e Mirante continuam interditados.":MESSAGE[room.kind],radius:1.9});
      if(r.link)actor("academic-link-"+r.link,"Escadaria · "+academicById(r.link).label,room.x,room.z+2.4,{kind:"link",destination:r.link,radius:1.45});
    }
  }
  for(let row=0;row<rows;row++){
    const maxZ=-2-row*depth,minZ=maxZ-depth;
    for(const side of [-1,1]){
      const j=row*2+(side<0?0:1),r=sideRooms[j];
      if(r)addRoom(r,side,minZ,maxZ);else addWall(side*hallHalf,(minZ+maxZ)/2,.34,depth);
    }
  }
  let fundamental=null;
  if(id==="academic-floor-4"&&available&&canAccessAcademicRoom(id,"sala_de_magia_i",state)&&state.fundamentalAdmitted===true){
    for(const side of [-1,1])addWall(side*(hallHalf+2.28)/2,north-.05,hallHalf-2.28,.34);
    fundamental=appendFundamental(north,walkable,obstacles,actor);
  }else if(id==="academic-floor-4"&&available&&canAccessAcademicRoom(id,"sala_de_magia_i",state)){
    addWall(0,corridorEnd-.05,2*hallHalf+.34,.34);
    actor("fundamental-locked","Escala Fundamental · acesso reservado",0,corridorEnd+1.3,{kind:"info",radius:1.2,message:"Escala Fundamental • Procure Celestine Arvand na Sala de Magia I e conclua as três provas supervisionadas de ingresso."});
  }else if(wideRoom)addRoom(wideRoom,0,north,corridorEnd,true);
  else addWall(0,corridorEnd-.05,2*hallHalf+.34,.34);
  // Sala de Detenção: west annex of the existing level-2 entrance, beside
  // the Orientation office. No existing classroom/banquet coordinates move.
  if(id===DETENTION_SECTOR){
    const defRoom=def.rooms.find(r=>r.id===DETENTION_ROOM);
    const r={...defRoom,side:-1,wide:false,minX:-20.4,maxX:-4.95,minZ:-2,maxZ:7.75,x:-12.675,z:2.875,locked:!available};
    rooms.push(r);walkable.push(rect(r.minX,r.maxX+1.20,r.minZ,r.maxZ));
    addWall(r.minX,r.z,.34,r.maxZ-r.minZ);
    addWall(r.x,r.maxZ,r.maxX-r.minX+.34,.34);
    // The shared Orientation wall at z=-2 is already present.
    const doorZ=4.0,doorWidth=3.0;
    addWall(r.maxX,.25,.34,4.50);addWall(r.maxX,6.625,.34,2.25);
    doors.push({roomId:r.id,locked:false,axis:"x",x:r.maxX,z:doorZ,width:doorWidth});
    actor("academic-door-"+r.id,r.label,-3.3,doorZ,{kind:"door",roomId:r.id,message:"Sala de Detenção • entrada junto à Orientação. Procure o zelador quando houver uma detenção atribuída."});
    // Existing low-cost furniture kit, separate shelves and physical manual stations.
    const annexProps=[
      fixture("desk",-9,-.70,2.15,1.10,.84),fixture("reading",-13.2,-.70,2.45,1.10,.84),
      fixture("cabinet",-19.40,.45,.82,1.01,1.80),fixture("shelf",-19.40,1.66,.82,1.01,1.80),fixture("crate",-19.40,2.87,.82,1.01,.86),
      fixture("desk",-9,6.45,2.35,1.05,.84),fixture("desk",-13.2,6.45,2.35,1.05,.84),fixture("desk",-16.6,6.45,2.35,1.05,.84),
      fixture("board",-6.2,-.70,2.3,.28,1.75),fixture("crate",-19.1,6.25,1.2,1.1,.88)
    ];props.push(...annexProps.map(f=>({...f,detentionFurniture:true})));for(const f of annexProps)if(f.solid)obstacles.push({...boxRect(f.x,f.z,f.w,f.d),id:f.kind+"-"+r.id});
  }
  // Depósito de Ashcombe: east annex of the level-5 vestibule. Existing
  // potion benches, doors and saved coordinates stay where they are.
  if(id==="academic-floor-5"){
    const defRoom=def.rooms.find(r=>r.id==="deposito_ashcombe");
    const open=available&&canAccessAcademicRoom(id,defRoom.id,state);
    const r={...defRoom,side:1,wide:false,minX:4.95,maxX:20.4,minZ:-2,maxZ:7.75,x:12.675,z:2.875,locked:!open};
    rooms.push(r);
    if(open){
      walkable.push(rect(r.minX-1.2,r.maxX,r.minZ,r.maxZ));
      addWall(r.maxX,r.z,.34,r.maxZ-r.minZ,2.8);
      addWall(r.x,r.maxZ,r.maxX-r.minX+.34,.34,2.8);
      const doorZ=4.0,doorWidth=3.0;
      addWall(r.minX,.25,.34,4.50,2.8);addWall(r.minX,6.625,.34,2.25,2.8);
      doors.push({roomId:r.id,locked:false,axis:"x",x:r.minX,z:doorZ,width:doorWidth});
      actor("academic-door-"+r.id,r.label,3.3,doorZ,{kind:"door",roomId:r.id,message:"Depósito de Reagentes • anexo do Laboratório de Poções. Ashcombe libera o kit aqui."});
      actor("academic-info-"+r.id,r.label,r.x,r.z,{kind:"info",roomId:r.id,message:"Prateleiras de frascos, cristais e raízes. O preparo curto repõe Infusão Calmante e Foco Leve, sem repetir a aula.",radius:1.9});
      const depot=[
        fixture("shelf",19.15,1.4,.72,2.2,2.05),fixture("shelf",19.15,5.3,.72,2.2,2.05)
      ];
      props.push(...depot);
      for(const f of depot)if(f.solid)obstacles.push({...boxRect(f.x,f.z,f.w,f.d),id:f.kind+"-deposito_ashcombe"});
    }
  }
  const forbidden=id==="academic-floor-6"&&available&&canAccessAcademicRoom(id,FORBIDDEN_ROOM,state)?appendForbiddenLibrary(north,walkable,obstacles,actor):null;
  const bounds=rect(Math.min(-half,...rooms.map(r=>r.minX))-.6,Math.max(half,forbidden?.bounds.maxX??half)+.6,(forbidden?.back??fundamental?.minZ??north)-.6,8.15);
  const result={id,fundamental,forbidden,definition:def,accessible:available,bounds,walkable,obstacles,walls,doors,rooms,props,anchors,actors,entry};
  // One authoritative immutable plan per set of permissions; render and collision share it.
  for(const items of [walkable,obstacles,walls,doors,rooms,props,actors]){items.forEach(Object.freeze);Object.freeze(items);}
  Object.freeze(bounds);Object.freeze(entry);Object.freeze(anchors);Object.freeze(result);
  if(layoutCache.size>=24)layoutCache.delete(layoutCache.keys().next().value);layoutCache.set(key,result);return result;
}
const resolved=(id,stateOrPlan)=>stateOrPlan?.id===id&&Array.isArray(stateOrPlan.walkable)?stateOrPlan:academicPlan(id,stateOrPlan);
export function academicBlocked(id,x,z,stateOrPlan={}){
  const p=resolved(id,stateOrPlan);if(!p?.accessible||!Number.isFinite(x)||!Number.isFinite(z))return true;
  return !p.walkable.some(r=>contain(r,x,z,.34))||p.obstacles.some(r=>contain(r,x,z,-.34));
}
export function academicLocation(id,x,z,stateOrPlan={}){
  const p=resolved(id,stateOrPlan),r=p?.rooms.find(r=>!r.locked&&contain(r,x,z,.38));
  if(inForbidden(p?.forbidden,x,z))return {id:FORBIDDEN_ROOM,label:forbiddenLevel(p.forbidden,x,z)==="upper"?"Biblioteca Proibida · galeria superior":"Biblioteca Proibida · subnível antigo"};
  if(p?.fundamental&&contain(p.fundamental,x,z))return {id:p.fundamental.id,label:p.fundamental.label};
  if(r)return {id:r.id,label:r.label};return {id:"academic-corridor",label:p?.definition.label??"Escadaria"};
}
export function academicActors(id,stateOrPlan={}){const p=resolved(id,stateOrPlan);return p?.accessible?p.actors:[];}
export function canRestoreAcademicPosition(id,x,z,state){
  // A closed door blocks walking, but an imported coordinate could otherwise
  // spawn beyond that door on a valid floor tile of an unauthorized room.
  const p=academicPlan(id,state);
  return !!p?.accessible&&!p.rooms.some(r=>r.locked&&contain(r,x,z))&&!academicBlocked(id,x,z,p);
}
// Returning from a linked annex uses its actual parent-room stair landing;
// arriving from the principal staircase still uses the normal vestibule.
export function academicArrivalPosition(destination,origin,state){
  const plan=academicPlan(destination,state);
  if(!plan?.accessible)return null;
  if(academicById(origin)?.parent===destination){
    const link=plan.actors.find(a=>a.kind==="link"&&a.destination===origin);
    if(link&&!academicBlocked(destination,link.x,link.z,plan))return {x:link.x,z:link.z};
  }
  return plan.entry;
}


export function makeAcademicSector(scene,id,state={}){
  const base=academicPlan(id,state);if(!base?.accessible)throw new Error("Setor acadêmico não autorizado: "+String(id));
  const bridgePortal=AERIAL_PORTALS[id],portals=state.aerialPortals??(bridgePortal?[{...bridgePortal,open:state.aerialBridgeOpen===true}]:[]),p=portals.length?{...base,aerialBridgeOpen:state.aerialBridgeOpen===true,aerialPortals:portals}:base;
  const root=new TransformNode(p.definition.label,scene),groups=new Map();
  const ambient=createAmbientGovernor({scene,maxActive:1}),ambientObjects=createAmbientObjects(scene,root,{prefix:id+" • ambiente",governor:ambient});
  let globeMounted=false,formSpecimen=null,formLayout=null;
  function finish(name,hex,glow=0){const m=new StandardMaterial(id+"-"+name,scene);const c=Color3.FromHexString(hex);m.diffuseColor=c;m.specularColor=new Color3(.11,.10,.09);m.specularPower=36;if(glow)m.emissiveColor=c.scale(glow);groups.set(m,[]);return m;}
  const [stoneTone,clothTone,woodTone,brassTone]=styleColorsFor(id);
  const stone=finish("cantaria",stoneTone),slate=finish("ardosia","#4b646a"),warm=finish("piso","#b0a48e"),dark=finish("sombra","#374854"),wood=finish("nogueira",woodTone),brass=finish("latao",brassTone),cloth=finish("veludo",clothTone),ivory=finish("pergaminho","#d9c9ad"),wine=finish("vinho","#754955"),leaf=finish("folha","#59817d"),glow=finish("luz-dourada","#dbaf63",.22);
  brass.specularColor=new Color3(.36,.264,.13);
  brass.specularPower=58;
  wood.specularColor=new Color3(.115,.082,.055);
  stone.specularColor=new Color3(.047,.051,.055);
  const tones=[wine,cloth,leaf,brass,ivory];
  // A small authored, seamless material kit. Raw pixels are generated once per
  // lazy sector, no browser canvas, remote download, or extra draw calls.
  const textures=[],physicalUV=new Map(),cutawayStone=[],cutawayPigment=[];let ashlarNeutralUV=[.5,.5];
  const wovenMaterials=new Set([cloth,wine,leaf]);
  let backdrop=false,activeDetail=null;const contactBoxes=[];
  function surface(name,kind,materials,scale){
    const size=ACADEMIC_MATERIAL_SIZE,pixels=academicPaintPixels(kind);
    if(kind==="ashlar")ashlarNeutralUV=vaultNeutralUV(pixels,size);
    const texture=RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
    texture.name=id+"-surface-"+name;texture.wrapU=texture.wrapV=Texture.WRAP_ADDRESSMODE;
    texture.anisotropicFilteringLevel=2;textures.push(texture);
    for(const material of materials){material.diffuseTexture=texture;physicalUV.set(material,scale);}
  }
  surface("ashlar","ashlar",[stone],.62);
  surface("flagstone","flagstone",[slate,warm],.46);
  surface("oak","oak",[wood],.54);
  surface("woven","woven",[cloth,wine,leaf],1.5);
  // The academy's forged fittings reuse the exact already-resident
  // fine neutral grain as subtle brushed-metal microtexture. No fifth
  // texture, new shader, material slot or dependency is introduced.
  brass.diffuseTexture=cloth.diffuseTexture;dark.diffuseTexture=cloth.diffuseTexture;
  physicalUV.set(brass,2.6);physicalUV.set(dark,2.1);physicalUV.set(ivory,1.4);
  ivory.diffuseTexture=cloth.diffuseTexture;
  function scaledUV(mesh,m,x,y,z){
    const s=physicalUV.get(m);if(!s)return;
    const pos=mesh.getVerticesData(VertexBuffer.PositionKind),normal=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind);
    if(!pos||!normal||!uv)return;
    for(let i=0,j=0;i<pos.length;i+=3,j+=2){
      const ax=Math.abs(normal[i]),ay=Math.abs(normal[i+1]),az=Math.abs(normal[i+2]);
      const px=pos[i]+x,py=pos[i+1]+y,pz=pos[i+2]+z;
      if(ay>=ax&&ay>=az){uv[j]=px*s;uv[j+1]=pz*s;}
      else if(ax>az){uv[j]=pz*s;uv[j+1]=py*s;}
      else{uv[j]=px*s;uv[j+1]=py*s;}
    }
    mesh.setVerticesData(VertexBuffer.UVKind,uv,false);
  }
  function vertexTint(mesh,material){
    const rgba=new Float32Array(mesh.getTotalVertices()*4),c=material.diffuseColor;
    const normals=material===brass?mesh.getVerticesData(VertexBuffer.NormalKind):null;
    for(let i=0,j=0;i<rgba.length;i+=4,j+=3){
      const shine=normals?.length ? .96+.18*normals[j+1]+.07*normals[j]:1;
      rgba[i]=c.r*shine;rgba[i+1]=c.g*shine;rgba[i+2]=c.b*shine;rgba[i+3]=1;
    }
    mesh.setVerticesData(VertexBuffer.ColorKind,rgba,false);
  }
  function collect(o,m,y,h){
    if(activeDetail){activeDetail.parts++;activeDetail.triangles+=o.getTotalIndices()/3;}
    if(backdrop&&y+h*.5>1.50){
      if(m===stone){cutawayStone.push(o);}
      else{vertexTint(o,m);cutawayPigment.push(o);}
    }else{
      if(wovenMaterials.has(m))vertexTint(o,m);
      groups.get(m).push(o);
    }
  }
  function box(m,x,y,z,w,h,d,rz=0,ry=0,rx=0){
    const o=MeshBuilder.CreateBox("elemento",{width:w,height:h,depth:d},scene);
    // A solid prop resting flush on the complete floor has an unseen underside.
    // Remove only that face; keep all side/top detail, bounds and collision.
    const bottom=y-h/2;
    if(bottom>=-.005&&bottom<=.026&&y+h/2>.10&&Math.abs(rx)<.001&&Math.abs(rz)<.001){const n=o.getVerticesData(VertexBuffer.NormalKind),idx=o.getIndices();if(n&&idx){const kept=[];for(let i=0;i<idx.length;i+=3){const [a,b,c]=[idx[i],idx[i+1],idx[i+2]];if(n[a*3+1]<-.99&&n[b*3+1]<-.99&&n[c*3+1]<-.99)continue;kept.push(a,b,c);}o.setIndices(kept);}}
    scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.material=m;collect(o,m,y,h);
    if(id==="academic-floor-4"&&Math.abs(rx)+Math.abs(ry)+Math.abs(rz)<.00001)contactBoxes.push({mesh:o,min:[x-w/2,y-h/2,z-d/2],max:[x+w/2,y+h/2,z+d/2],visibility:backdrop&&y+h*.5>1.50?"cutaway":"static",detail:activeDetail});
    return o;
  }
  // A floor-4 upright pedestal or circular inlay whose whole base is
  // embedded in an opaque room slab cannot expose its lower cap. Keep
  // its side silhouette and top intact even in classic/near cutaways.
  // Do not apply this to elevated props, angled cylinders, gaps or
  // cylinders that overhang a room footprint.
  let hiddenFloorCapTriangles=0;
  function floorCoversCylinder(x,y,z,d,h,rx,rz){
    if(id!=="academic-floor-4"||Math.abs(rx)+Math.abs(rz)>1e-8)return false;
    const bottom=y-h/2,r=d/2;
    return bottom>=-.005&&bottom<=.0255-1e-6&&p.rooms.some(q=>x-r>=q.minX&&x+r<=q.maxX&&z-r>=q.minZ&&z+r<=q.maxZ);
  }
  function cyl(m,x,y,z,d,h,tess=8,rx=0,rz=0){
    const covered=floorCoversCylinder(x,y,z,d,h,rx,rz);
    const o=MeshBuilder.CreateCylinder("elemento",{diameter:d,height:h,tessellation:tess,...(covered?{cap:Mesh.CAP_END}:{})},scene);
    if(covered)hiddenFloorCapTriangles+=tess;
    scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.material=m;collect(o,m,y,h);return o;
  }
  // Shallow book-spine reliefs on the rear wall are painted panels,
  // not invisible back-face boxes. Preserve their visible color and scale
  // while spending four triangles instead of twelve per book.
  function panel(m,x,y,z,w,h,sideOrientation=Mesh.DOUBLESIDE){
    const o=MeshBuilder.CreatePlane("elemento",{width:w,height:h,sideOrientation},scene);
    scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.material=m;collect(o,m,y,h);return o;
  }
  // Painted enamel/inlay on existing furniture, four triangles per shape.
  // It shares the exact parent material and never contributes a collider.
  function foil(m,x,y,z,w,h,rx=0,ry=0,rz=0){
    const o=panel(m,x,y,z,w,h);o.rotation.set(rx,ry,rz);return o;
  }
  // Shared, merged custom primitives for the new banquet vessels and panes.
  // All attributes present, no independent material, light or texture.
  const banquetPalette={stone,slate,warm,dark,wood,brass,cloth,ivory,wine,leaf,glow};
  function hallArtMesh(m,positions,indices,x,y,z,height){
    const normals=[],uv=[];VertexData.ComputeNormals(positions,indices,normals);
    for(let i=0;i<positions.length;i+=3)uv.push(positions[i],positions[i+2]);
    const o=new Mesh("elemento",scene),vd=new VertexData();vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=uv;vd.applyToMesh(o);
    scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.material=m;collect(o,m,y,height);return o;
  }
  function hallProfile(m,a){const v=grandHallProfileData(a.type,a.radius,a.h,a.tess);return hallArtMesh(m,v.positions,v.indices,a.x,a.y,a.z,a.h*2);}
  function hallPolygon(m,a){
    const points=a.points,cy=points.reduce((n,q)=>n+q[1],0)/points.length,cx=points.reduce((n,q)=>n+q[0],0)/points.length;
    const positions=points.flatMap(q=>[q[0]-cx,q[1]-cy,0]),indices=[];
    // Match Babylon BACKSIDE plane winding for +Z facing the hall.
    const signed=points.reduce((sum,q,i)=>{const k=points[(i+1)%points.length];return sum+q[0]*k[1]-k[0]*q[1];},0);
    for(let j=1;j<points.length-1;j++)if(signed>0)indices.push(j+1,j,0);else indices.push(0,j,j+1);
    return hallArtMesh(m,positions,indices,cx,cy,a.z,Math.max(...points.map(q=>q[1]))-Math.min(...points.map(q=>q[1])));
  }
  function hallArt(parts){renderGrandHallParts(parts,{palette:banquetPalette,box,profile:hallProfile,polygon:hallPolygon,mesh:(m,a)=>hallArtMesh(m,a.positions,a.indices,a.x,a.y,a.z,a.h),
    face:(m,x,y,z,w,h,rx,ry)=>{const o=panel(m,x,y,z,w,h,Mesh.BACKSIDE);o.rotation.set(rx,ry,0);return o;}
  });}
  function taper(m,x,y,z,dt,db,h,tess=8,rx=0,rz=0){
    const o=MeshBuilder.CreateCylinder("elemento",{diameterTop:dt,diameterBottom:db,height:h,tessellation:tess},scene);
    scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.material=m;collect(o,m,y,h);return o;
  }
  function slab(m,r,y,h){box(m,(r.minX+r.maxX)/2,y,(r.minZ+r.maxZ)/2,r.maxX-r.minX,h,r.maxZ-r.minZ);}
  // Hall slabs and decorative mosaic border. Cutaway walls preserve the mobile 3/4 view.
  for(const r of p.walkable)if(!r.forbidden&&(!p.fundamental||r.minZ>p.fundamental.minZ))slab(slate,r,-.19,.38);
  for(const r of p.rooms)slab(r.kind==="library"||r.kind==="archive"||r.kind==="mezzanine"?wood:r.kind==="lab"||r.kind==="health"?stone:warm,r,.013,.025);
  const hall=p.walkable[0];for(const side of [-1,1])box(brass,side*2.95,.028,(hall.minZ+hall.maxZ)/2,.07,.025,hall.maxZ-hall.minZ);
  for(let z=hall.minZ+1;z<hall.maxZ-1;z+=3.4)box(dark,0,.032,z,.72,.026,.72,0,Math.PI/4);
  for(const w of cutAerialPortals(p.walls,portals.filter(g=>g.open))){
    const balconyEdge=p.definition.id==="academic-library-mezzanine"&&w.z===p.rooms[0].minZ;
    const h=balconyEdge?.35:w.h;
    box(stone,w.x,h/2,w.z,w.w,h,w.d);box(dark,w.x,.08,w.z,w.w+.05,.15,w.d+.05);box(warm,w.x,h+.06,w.z,w.w+.06,.12,w.d+.06);
  }
  for(const g of portals){
    for(const d of [-1,1]){box(stone,g.x,1.45,g.z+d*(g.halfWidth+.17),.43,2.90,.29);box(brass,g.x,2.86,g.z+d*(g.halfWidth+.17),.52,.19,.40);}
    box(wood,g.x,3.03,g.z,.46,.26,g.halfWidth*2+.62);
    if(!g.open){box(dark,g.x+.18,1.4,g.z,.13,2.8,g.halfWidth*2);box(brass,g.x+.27,1.4,g.z,.08,.20,.28);}
  }
  // Contextual art lives wholly inside this renderer. All navigation, locks,
  // collision footprints and saved coordinates still use the original plan.
  function band(m,x,z,w,d,y=.047){box(m,x,y,z,w,.024,d);}
  function bar(m,x1,y1,x2,y2,z,width=.12,depth=.18){
    const dx=x2-x1,dy=y2-y1;box(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(dx,dy),width,depth,Math.atan2(dy,dx));
  }
  function border(r,m,inset=1.0,y=.053){
    const w=r.maxX-r.minX-2*inset,d=r.maxZ-r.minZ-2*inset;
    if(w<=1||d<=1)return;
    for(const sign of [-1,1]){
      const rz=(r.minZ+r.maxZ)/2;
      band(m,r.x+sign*w/2,rz,.12,d,y);band(m,r.x,rz+sign*d/2,w,.12,y);
    }
  }
  function medallion(x,z,size,m,y=.066){
    box(m,x,y,z,size*.72,.02,size*.72,0,Math.PI/4);
    box(brass,x,y+.018,z,size*.35,.018,size*.35,0,Math.PI/4);
    box(dark,x,y+.034,z,size*.16,.015,size*.16,0,Math.PI/4);
  }
  // Floors have masonry, a shadow-line border and a recurring eight-point
  // academy motif. All remain flat geometry, never collision obstacles.
  for(const r of p.rooms){
    if(r.kind==="mezzanine"||r.kind==="detention")continue;
    const frame={patio_de_treinamento:1.35,sala_de_pratica_supervisionada:1.15,circuito_de_obstaculos:1.45,arena_de_duelos:1.5,observatorio_de_criaturas:1.05,cartografia_celeste:1.2,camara_instrumentos:1.1,observatorio_da_torre_norte:1.3,cartografia_rotas:1.15,sala_de_estudo_silencioso:.48,arquivo_historico:.42,laboratorio_de_pesquisa_em_grupo:.6}[r.id];
    border(r,dark,frame??.73);border(r,brass,(frame??.73)+.18,.065);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      medallion(r.x+sx*((r.maxX-r.minX)*.5-1.16),(r.minZ+r.maxZ)/2+sz*((r.maxZ-r.minZ)*.5-1.16),.58,slate,.076);
    }
  }
  for(let z=hall.minZ+1.75;z<hall.maxZ-1.6;z+=3.4){
    for(const side of [-1,1])medallion(side*2.42,z,.68,wood,.052);
  }
  function pennant(x,y,z,m,w=1.25,h=2.15){
    box(brass,x,y+h*.53,z,w+.24,.10,.13);
    box(m,x,y,z,w,h,.09);box(brass,x,y-h*.42,z,w,.08,.11);
    box(ivory,x,y+.05,z+.065,.31,.31,.07,Math.PI/4);
  }
  function pilaster(x,z,h){
    box(dark,x,.17,z,.49,.34,.31);box(stone,x,h*.5,z,.32,h,.28);
    box(brass,x,h-.12,z,.42,.2,.32);box(dark,x,h+.07,z,.48,.13,.33);
  }
  function buttress(x,z,h){
    // Stepped plinth, shaft and impost visually carry the monumental wall.
    // Everything projects within the existing wall/player-clearance envelope.
    box(dark,x,.18,z,.95,.36,.52);
    box(stone,x,.49,z,.80,.26,.47);
    box(stone,x,h*.51,z,.64,h*.86,.40);
    box(warm,x,h-.31,z,.78,.25,.47);
    box(stone,x,h-.12,z,.92,.16,.54);
  }
  // Original leaded, pointed architectural motif; opaque colored inlays
  // share existing materials, never add lights or alpha/texture dependencies.
  function lancet(x,z,w,h,bottom){
    const spring=bottom+h*.68,apex=bottom+h,frameZ=z+.13;
    box(dark,x,bottom+h*.34,z,w+.28,h*.70,.19);
    box(stone,x,bottom+h*.34,z+.10,w+.10,h*.67,.06);
    box(cloth,x,bottom+h*.34,z+.15,w*.80,h*.63,.05);
    for(const sign of [-1,1]){
      box(leaf,x+sign*w*.19,bottom+h*.34,z+.19,w*.30,h*.57,.04);
      // Two original segmented curves meet at a pointed crown.
      let xx=x+sign*w*.49,yy=spring;
      for(let n=1;n<=5;n++){
        const t=n/5,nx=x+sign*w*.49*(1-t),ny=spring+(apex-spring)*Math.sin(t*Math.PI/2);
        bar(stone,xx,yy,nx,ny,frameZ,.22,.20);
        bar(brass,xx,yy,nx,ny,frameZ+.13,.075,.06);xx=nx;yy=ny;
      }
      box(brass,x+sign*w*.43,bottom+h*.33,z+.21,.105,h*.68,.09);
      box(brass,x+sign*w*.18,bottom+h*.35,z+.21,.055,h*.61,.04);
      // Colored diamonds and small quatrefoil-like leaded facets.
      box(wine,x+sign*w*.18,bottom+h*.48,z+.22,w*.16,w*.16,.05,Math.PI/4);
      box(ivory,x+sign*w*.20,bottom+h*.23,z+.22,w*.11,w*.11,.04,Math.PI/4);
    }
    box(brass,x,bottom+h*.34,z+.22,w*.81,.065,.04);
    box(glow,x,bottom+h*.58,z+.22,w*.26,w*.26,.05,Math.PI/4);
    box(brass,x,bottom+h*.05,z+.22,w+.24,.13,.19);
  }
  for(const r of p.rooms){
    const w=r.maxX-r.minX,d=r.maxZ-r.minZ,north=r.minZ-.01,centerZ=(r.minZ+r.maxZ)/2;
    const legacyD=r.monumental?r.maxZ-r.monumental.legacyMinZ:d;
    if(r.kind==="detention")continue;
    if(r.kind==="banquet"){
      // Principal facing is the outer north wall, so the near cutaway
      // remains low and the walking space is visible from the normal camera.
      backdrop=true;
      box(stone,r.x,2.95,north,w,2.9,.30);
      box(dark,r.x,4.46,north,w,.20,.34);
      box(warm,r.x,4.58,north,w,.16,.47);
      for(const [i,dx] of [-.38,-.19,0,.19,.38].entries()){
        hallArt(grandHallWindowParts(r.x+w*dx,north+.20,2.55,2.95,1.30,i));
      }
      for(const dx of [-.47,-.285,-.095,.095,.285,.47])buttress(r.x+w*dx,north+.14,4.50);
      // Three original house-color pennants above the ceremonial dais.
      for(const [dx,m] of [[-.12,brass],[0,cloth],[.12,leaf]])pennant(r.x+w*dx,2.5,north+.44,m,1.37,2.1);
      backdrop=false;
      // Four aisle carpets frame the actual four table/bench colliders.
      for(const side of [-1,1])for(const dx of [w*.18,w*.36]){
        band(dark,r.x+side*dx,r.z,3.45,legacyD*.80,.045);
        band(wine,r.x+side*dx,r.z,3.15,legacyD*.76,.063);
        for(const edge of [-1,1])band(brass,r.x+side*dx+edge*1.49,r.z,.08,legacyD*.76,.079);
      }
      band(wine,r.x,centerZ,4.65,d*.88);for(const side of [-1,1])band(brass,r.x+side*2.18,centerZ,.1,d*.88,.066);
      for(const side of [-1,1])for(let n=0;n<8;n++)band(slate,r.x+side*w*.12,r.minZ+1.8+n*(d-3.6)/7,.55,.55);
      cyl(brass,r.x,.069,r.z,2.5,.025,16);cyl(wine,r.x,.086,r.z,2.24,.02,16);
      box(brass,r.x,.105,r.z,.68,.022,.68,0,Math.PI/4);
    }else if(r.kind==="library"){
      // Decorative gallery above the ground-level walk mesh. Existing
      // mezzanine remains a separately loaded, authorized stair transition.
      backdrop=true;
      if(p.forbidden){for(const sign of [-1,1])box(stone,r.x+sign*(w/2+2.05)/2,3.2,north,w/2-2.05,3.4,.30);box(stone,r.x,4.03,north,4.10,1.75,.30);box(brass,r.x,3.13,north+.15,4.3,.15,.38);for(const sign of [-1,1])box(wood,r.x+sign*1.95,1.54,north+.12,.25,3.08,.38);}else box(stone,r.x,3.2,north,w,3.4,.30);
      for(const side of [-1,1]){
        // The upper walkway is carried by the existing exterior wall and
        // visible, overhead timber ribs; no columns project into navigation.
        for(const dz of [-d*.33,0,d*.33]){
          const x=r.x+side*(w*.5-.13),zz=centerZ+dz;
          box(stone,x,1.52,zz,.25,3.05,.49);
          box(brass,x,2.98,zz,.35,.14,.60);
          box(wood,x-side*w*.02,2.86,zz,w*.045,.29,.45);
        }
      }
      box(dark,r.x,5.0,north,w,.23,.34);
      for(const dx of [-.42,-.28,-.14,0,.14,.28,.42])lancet(r.x+w*dx,north+.17,1.65,1.72,3.03);
      for(const dx of [-.47,-.35,-.21,-.07,.07,.21,.35,.47])buttress(r.x+w*dx,north+.14,4.82);
      // Shallow bookcase relief stays within the north wall collision
      // envelope and gives the lower library a readable archival identity.
      for(const dx of [-.425,-.29,-.155,.155,.29,.425]){
        const x=r.x+w*dx,span=w*.105;
        box(dark,x,1.29,north+.13,span,2.54,.18);
        for(const side of [-1,1])box(wood,x+side*span*.48,1.29,north+.24,.12,2.54,.36);
        for(let i=0;i<4;i++){
          const y=.22+i*.55;box(wood,x,y,north+.24,span,.09,.32);
          for(let j=0;j<6;j++)panel(tones[(i+j)%tones.length],x+span*.83*(j/5-.5),y+.23,north+.38,span*.11,.29+.075*((i+j)%3),Mesh.BACKSIDE);
        }
        box(brass,x,2.56,north+.20,span,.08,.31);
      }
      // Original hidden index hinged shelf. Its closed face occupies the
      // already-solid rear wall; after the Guardian clue the shelf is parked
      // beside the traversable opening (no fabricated collision passage).
      const hiddenShelfX=p.forbidden?4.3:0;
      box(dark,hiddenShelfX,1.38,north+.13,3.9,2.7,.20);
      for(const sx of [-1,1])box(wood,hiddenShelfX+sx*1.87,1.37,north+.26,.14,2.7,.27);
      for(let level=0;level<4;level++){const y=.20+level*.63;box(wood,hiddenShelfX,y,north+.29,3.85,.10,.27);for(let i=0;i<9;i++)panel(tones[(i+level)%tones.length],hiddenShelfX-1.64+.41*i,y+.32,north+.44,.32,.45,Mesh.BACKSIDE);}
      box(brass,hiddenShelfX,2.76,north+.25,4.07,.12,.34);
      box(wood,r.x,3.04,north+.93,w-.6,.26,1.56);
      box(brass,r.x,4.09,north+1.69,w-.64,.12,.12);
      for(let n=0;n<30;n++)box(brass,r.minX+.55+n*(w-1.1)/29,3.58,north+1.69,.08,.96,.08);
      for(const side of [-1,1]){
        const x=r.x+side*w*.445;
        box(wood,x,3.04,centerZ,w*.09,.26,d*.88);
        box(brass,x-side*w*.042,4.09,centerZ,.12,.12,d*.88);
        for(let n=0;n<14;n++)box(brass,x-side*w*.042,3.58,r.minZ+1+n*(d-2)/13,.08,.96,.08);
      }
      backdrop=false;
      band(cloth,r.x,centerZ,5.6,d*.83);for(const side of [-1,1])band(brass,r.x+side*2.66,centerZ,.08,d*.83,.065);
      for(let n=0;n<7;n++)band(wood,r.x,r.minZ+2+n*(d-4)/6,2.8,.06,.068);
    }else if(r.kind==="mezzanine"){
      // Same oak/brass gallery language and upper clerestory. The visual
      // lower shelf strip lies OUTSIDE the blocked north edge, not a pit
      // cut into the playable walkway or a new navigable floor.
      box(wood,r.x,-3.36,north-1.1,w-.2,.32,2.2);
      backdrop=true;
      box(stone,r.x,.12,north-2.05,w,6.8,.26);
      box(brass,r.x,1.13,north,w-.2,.14,.16);
      for(let n=0;n<21;n++)box(brass,r.minX+.45+n*(w-.9)/20,.75,north,.08,.78,.08);
      for(const dx of [-.4,-.2,0,.2,.4]){
        const x=r.x+w*dx; box(wood,x,-1.8,north-1.4,w*.145,2.8,.48);
        for(let i=0;i<4;i++){box(brass,x,-2.84+i*.68,north-1.13,w*.14,.08,.15);
          for(let j=0;j<5;j++)box(tones[(i+j)%tones.length],x+w*.125*(j/4-.5),-2.52+i*.68,north-1.07,w*.019,.48,.12);}
        lancet(x,north-1.87,1.5,1.9,.65);
      }
      backdrop=false;
      band(cloth,r.x,centerZ,4.7,d*.80);for(const side of [-1,1])band(brass,r.x+side*2.23,centerZ,.08,d*.80,.065);
    }
    if(r.monumental){
      const e=r.monumental,old=e.legacyMinZ,extra=old-e.minZ;
      const palette=r.kind==="banquet"?wine:cloth;
      // A visible transverse threshold, dividing original wing from new wing.
      for(const zz of [old-.7,old-extra*.49,old-extra*.92]){
        band(dark,0,zz,w-1.25,.25,.055);
        for(const sign of [-1,1])band(brass,sign*(w*.25),zz,w*.40,.07,.076);
        medallion(0,zz,.95,palette,.083);
      }
      // Masonry bays on both long side walls, warm ornamental panels and
      // capital rhythm. Only low cutaway walls on the player's near side.
      for(const sign of [-1,1])for(const fraction of [.16,.43,.70,.91]){
        const zz=old-extra*fraction,xx=sign*(w/2-.08);
        box(stone,xx,.85,zz,.35,1.7,.72);box(warm,xx,1.68,zz,.43,.17,.82);
        box(dark,xx-sign*.08,1.00,zz+.88,.16,.78,.92);
        box(palette,xx-sign*.17,1.00,zz+.88,.08,.59,.73);
        box(brass,xx-sign*.22,1.0,zz+.88,.06,.26,.26,0,Math.PI/4);
      }
      // Selective open vault ribs, never a roof over the player's view.
      // They sit in the existing two upper-shell cutaway batches. Each
      // rib begins against a genuine outer wall, and the centre stays open.
      backdrop=true;
      for(const fraction of (r.kind==="mezzanine"?[.53]:[.29,.76])){
        const zz=old-extra*fraction;
        for(const sign of [-1,1]){
          // Retain the middle third as a real open cutaway; long thin
          // overhead ribs must not cross the player's central sightline.
          const edge=sign*(w/2-.11),inner=sign*(w*.23);
          box(stone,edge,2.46,zz,.28,1.48,.55);
          let lx=edge,ly=3.20;
          for(let n=1;n<=3;n++){
            const t=n/3,nx=edge+(inner-edge)*t,ny=3.20+2.5*Math.sin(t*Math.PI/2);
            bar(stone,lx,ly,nx,ny,zz,.19,.34);
            if(r.kind==="banquet")bar(brass,lx,ly-.055,nx,ny-.055,zz+.16,.045,.045);
            lx=nx;ly=ny;
          }
        }
      }
      backdrop=false;
      // Ground-level aisle carpets under real fixture rectangles in the
      // extension must not imply extra collision or cover stairs.
      for(const f of p.props.filter(f=>f.extension&&contain(r,f.x,f.z))){
        if(f.kind==="house-banquet"){
          const houseTone=f.house==="Aurora"?brass:f.house==="Brumafria"?cloth:leaf;
          band(dark,f.x,f.z,f.w+1.0,f.d+1.35,.045);
          band(houseTone,f.x,f.z,f.w+.68,f.d+1.0,.066);
        }else if(f.kind==="faculty-banquet"){
          band(wine,f.x,f.z,f.w+.8,f.d+1.0,.058);
        }else if(f.kind==="monumental-reading"){
          band(palette,f.x,f.z,f.w+.5,f.d+.55,.057);
        }
      }
    }
    if(!r.monumental&&!r.locked&&!["banquet","library","mezzanine"].includes(r.kind)){
      // Floor inlays give each academic discipline a distinct, readable
      // palette/silhouette without occupying any navigable space.
      const tint={classroom:cloth,demonstration:wine,lab:leaf,health:leaf,guidance:wine,study:cloth,runes:wine,observatory:dark,kitchen:wood,clock:dark}[r.kind];
      let face=0;for(const c of r.id)face=(face+c.charCodeAt(0))%5;
      const yearTint={sala_de_defesa:wine,sala_de_defesa_teorica:dark,patio_de_treinamento:leaf,sala_de_magia_i:ivory,sala_de_pratica_supervisionada:leaf,laboratorio_de_pocoes:leaf,deposito_ashcombe:wood,enfermaria:wine,orientacao_academica:ivory,coordenacao_academica:dark,sala_dos_professores:wood,atelie_de_runas_e_artes:wine,sala_de_estudo_silencioso:ivory,observatorio_de_criaturas:leaf,sala_de_demonstracoes:wine}[r.id];
      const pigment=yearTint??tint;
      const shell={sala_de_defesa:"lane",sala_de_defesa_teorica:"lectern",sala_de_magia_i:"well",sala_de_demonstracoes:"plinths",sala_de_transfiguracao:"plinths",atelie_de_runas_e_artes:"desk",sala_de_musica_arcana_visual:"score",sala_de_composicao_visual:"score",laboratorio_de_pocoes:"lab",laboratorio_de_alquimia:"lab",sala_de_estudo_silencioso:"archive",arquivo_historico:"archive",observatorio_de_criaturas:"field",cartografia_celeste:"sky",camara_instrumentos:"sky",observatorio_da_torre_norte:"sky",observatorio_superior:"sky",enfermaria:"ward",orientacao_academica:"folio",coordenacao_academica:"folio",patio_de_treinamento:"yard",sala_de_pratica_supervisionada:"yard"}[r.id];
      const carpetShape={lane:[.1,.74],lectern:[.24,.26],well:[.3,.3],plinths:[.12,.58],desk:[.18,.24],score:[.08,.66],lab:[.14,.64],ward:[.22,.34],folio:[.16,.42],archive:[.11,.72],field:[.26,.28],sky:[.08,.16],yard:[.06,.82]};
      if(pigment){const [cw,cd]=carpetShape[shell]??[.16+face*.045,.40+face*.07];const carpet=Math.min(5.2,w*cw);
        band(pigment,r.x,r.z,carpet,(d-(r.gallery||0))*cd);
        for(const side of [-1,1])band(brass,r.x+side*Math.min(2.0,w*.12),r.z,.055,(d-(r.gallery||0))*cd,.067);}
      if(["classroom","demonstration","runes","guidance","health","lab"].includes(r.kind)){
        const opening={well:[.62,1.48,1.62,2.45],lectern:[1.32,.58,2.08,1.52],lane:[.74,1.22,.82,2.2],plinths:[1.08,.88,1.4,1.95],desk:[.66,1.12,1.28,2.05],score:[1.2,.5,2.2,1.7],lab:[1.38,.52,1.02,1.65],ward:[.9,.78,1.45,1.72],folio:[.78,1.18,1.15,2.02]}[shell];
        for(const sign of [-1,1]){
          const x=r.x+sign*w*.34;pilaster(x,north+.02,opening?opening[3]:1.86+face*.12);
          lancet(x,north+.19,opening?opening[0]:.86+face*.08,opening?opening[1]:1.02+face*.08,opening?opening[2]:1.12);
        }
      }
      if(["classroom","demonstration","runes"].includes(r.kind)){
        const y=.08,x=r.x,z=r.z,span=Math.min(1.65,Math.max(.9,w*.2)),tone=pigment??cloth;
        if(shell==="lane"){
          box(brass,x,y,z-span*.42,.1,.03,span*1.7);box(brass,x,y,z+span*.42,.1,.03,span*1.7);
          box(dark,x-span*.8,y,z,.08,.05,span*.95);box(dark,x+span*.8,y,z,.08,.05,span*.95);
          cyl(tone,x-span*.8,y+.02,z,.22,.02,12);cyl(brass,x+span*.8,y+.02,z,.22,.02,8);
        }else if(shell==="lectern"){
          box(tone,x,y+.05,z,span*2.2,.05,.62);box(dark,x-span*.85,y,z,.1,.08,.48);box(dark,x+span*.85,y,z,.1,.08,.48);
          box(brass,x,y+.09,z,span*1.5,.018,.06);cyl(brass,x-span*.4,y+.1,z,.12,.04,12);cyl(dark,x+span*.4,y+.1,z,.1,.035,8);
        }else if(shell==="well"){
          for(const [dx,dz] of [[span*.55,0],[-span*.55,0],[0,span*.55],[0,-span*.55]])box(brass,x+dx,y+.04,z+dz,.07,.09,.07);
          cyl(tone,x,y+.02,z,.55,.03,12);cyl(brass,x,y+.045,z,.22,.02,8);
        }else if(shell==="plinths"){
          box(wine,x-span*.7,y,z,.42,.035,.42);box(ivory,x,y,z,.5,.04,.5);box(leaf,x+span*.7,y,z,.36,.03,.36);
          box(brass,x,y,z+span*.55,span*2.1,.018,.05);cyl(brass,x-span*.7,y+.04,z,.16,.025,12);cyl(dark,x+span*.7,y+.04,z,.12,.02,8);
        }else if(shell==="desk"){
          box(wood,x,y+.04,z,span*2,.045,.7);box(dark,x-span*.75,y,z,.08,.07,.55);box(dark,x+span*.75,y,z,.08,.07,.55);
          box(brass,x,y+.08,z-.12,span*1.4,.016,.04);cyl(wine,x-span*.35,y+.09,z+.18,.14,.03,12);cyl(brass,x+span*.45,y+.09,z+.18,.1,.025,8);
        }else if(shell==="score"){
          for(let i=0;i<4;i++)box(i%2?ivory:dark,x,y,z-span*.3+i*span*.2,span*1.8,.016,.035);
          cyl(wine,x-span*.4,y+.03,z,.14,.03,12);cyl(brass,x+span*.5,y+.03,z+.1,.1,.025,8);
        }else{
          const span0=1.05+face*.32;
          for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4])box(brass,x,y,z,.07,.022,span0,0,a);
          cyl(tone,x,y+.016,z,.30+face*.07,.025,12);cyl(brass,x,y+.033,z,.16+face*.03,.015,8);
        }
      }
    }
  }
  // Room-specific iconography and original signage reliefs: each stable room
  // id seeds its own combination while subject-specific shapes remain readable.
  // All are fixed on walls or planar floors; no new path/actor/permission.
  const iconSet={guidance:"folio",staff:"folio",health:"cross",classroom:"star",demonstration:"diamond",practice:"target",training:"target",obstacles:"steps",arena:"target",lab:"flask",minerals:"diamond",study:"folio",archive:"folio",library:"folio",mezzanine:"folio",runes:"rune",observatory:"orbit",kitchen:"flask",storage:"steps",seal:"diamond",landing:"steps",clock:"orbit",banquet:"star"};
  const iconTint={folio:cloth,cross:leaf,star:wine,diamond:cloth,target:wine,steps:wood,flask:leaf,rune:wine,orbit:cloth};
  function glyph(icon,x,y,z,m,span=.68){
    const k=span/1.0;const stroke=(x1,y1,x2,y2)=>bar(brass,x+x1*k,y+y1*k,x+x2*k,y+y2*k,z,.065*k,.07);
    if(icon==="folio"){
      for(const side of [-1,1]){box(ivory,x+side*k*.23,y,z,k*.40,k*.57,.075,side*.15);stroke(side*.07,-.12,side*.37,-.16);stroke(side*.07,.05,side*.37,.08);}
      stroke(0,-.30,0,.32);
    }else if(icon==="cross"){
      box(ivory,x,y,z,k*.26,k*.67,.075);box(ivory,x,y,z,k*.67,k*.26,.078);
    }else if(icon==="flask"){
      for(const side of [-1,1]){stroke(side*.12,.34,side*.12,.07);stroke(side*.12,.07,side*.33,-.28);}
      stroke(-.33,-.28,.33,-.28);stroke(-.18,.34,.18,.34);
      box(leaf,x,y-k*.16,z+.02,k*.42,k*.15,.08);
    }else if(icon==="orbit"||icon==="target"){
      cyl(brass,x,y,z,k*.83,.07,16,Math.PI/2);
      cyl(m,x,y,z+.05,k*.65,.07,16,Math.PI/2);
      box(ivory,x,y,z+.10,k*.21,k*.21,.04,Math.PI/4);
      for(const a of [Math.PI/4,Math.PI*.75])box(brass,x,y,z+.13,k*.76,.05,.035,a);
    }else if(icon==="steps"){
      for(let i=0;i<3;i++)box(ivory,x+k*(i-1)*.22,y+k*(i-1)*.18,z,k*.26,k*.14,.065);
    }else if(icon==="rune"){
      stroke(-.27,-.32,-.27,.32);stroke(-.27,.30,.27,.03);stroke(.27,.03,-.27,-.12);stroke(-.27,-.12,.27,-.32);
    }else if(icon==="diamond"){
      box(ivory,x,y,z,k*.56,k*.56,.065,Math.PI/4);box(m,x,y,z+.052,k*.34,k*.34,.063,Math.PI/4);
    }else{
      for(const a of [0,Math.PI/4,Math.PI/2,Math.PI*.75])box(ivory,x,y,z,k*.78,.064,.045,a);
      box(brass,x,y,z+.04,k*.24,k*.24,.05,Math.PI/4);
    }
  }
  for(const r of p.rooms){
    if(["banquet","library","mezzanine","detention"].includes(r.kind))continue;
    const icon=({sala_de_defesa:"cross",sala_de_defesa_teorica:"diamond",sala_de_magia_i:"star",sala_de_pratica_supervisionada:"target"}[r.id])??iconSet[r.kind]??"diamond",m=({sala_de_defesa:wine,sala_de_defesa_teorica:dark,sala_de_magia_i:ivory,enfermaria:wine,orientacao_academica:ivory,coordenacao_academica:dark,atelie_de_runas_e_artes:wine,laboratorio_de_pocoes:leaf}[r.id])??iconTint[icon]??cloth;
    let signature=0;for(const c of r.id)signature=(Math.imul(signature,31)+c.charCodeAt(0))>>>0;
    // Low wall is preserved. Signboard pigmented inset projects no more than
    // player margin; each room has a uniquely seeded edge ornament.
    const w=r.maxX-r.minX,z=r.minZ+.18;
    const x=r.x+w*(signature%2?.26:-.26);
    box(dark,x,.97,z,1.45,.96,.14);box(brass,x,1.47,z,1.55,.11,.20);box(wood,x,.97,z+.08,1.22,.78,.06);box(m,x,.97,z+.12,1.04,.64,.04);
    glyph(icon,x,.97,z+.15,m,.68);
    for(let n=0;n<3;n++)box((signature>>(n*3))&1?ivory:brass,x-.45+n*.45,.57,z+.14,.12,.11,.04,Math.PI/4);
    const d=r.maxZ-r.minZ;
    if(["lab","minerals","runes","observatory","clock","seal"].includes(r.kind)){
      // Subject-specific wall instruments: engraved sections / orbital chart
      // on the opposite side, not floating floor objects.
      const xx=r.x-(x-r.x);
      box(dark,xx,.87,z,1.85,1.22,.11);
      glyph(icon,xx,.87,z+.09,m,.90);
      for(const side of [-1,1])box(brass,xx+side*.82,.87,z+.08,.07,1.04,.05);
    }
    if(["study","archive","staff","guidance"].includes(r.kind)){
      // Scroll/paper filing rail fixed to the rear wall.
      const xx=r.x-(x-r.x);
      const ledgers=r.id==="sala_de_estudo_silencioso"||r.id==="arquivo_historico",field=r.id==="observatorio_de_criaturas";
      box(wood,xx,ledgers?1.2:field?.78:.92,z,ledgers?2.35:field?1.7:2.0,ledgers?.86:field?.36:.48,.13);
      for(let n=0;n<5;n++)box(field?leaf:ivory,xx-.77+n*.38,ledgers?1.28:field?.82:.96,z+.075,field?.18:.25,ledgers?.48:field?.22:.32,.07,(n%2?.06:-.06));
    }
  }
  // Every doorway has a tall pilaster-and-lintel portal and an actual gate if locked.
  for(const d of p.doors){const vx=d.axis==="z"?1:0,vz=d.axis==="x"?1:0;
    for(const sign of [-1,1]){const x=d.x+sign*vx*(d.width/2+.14),z=d.z+sign*vz*(d.width/2+.14);box(dark,x,.16,z,.68,.32,.68);box(stone,x,1.48,z,.42,2.7,.42);box(brass,x,2.86,z,.65,.15,.65);}
    box(stone,d.x,3.0,d.z,d.axis==="z"?d.width+.6:.42,.34,d.axis==="x"?d.width+.6:.42);
    box(brass,d.x,3.22,d.z,d.axis==="z"?d.width+.45:.49,.10,d.axis==="x"?d.width+.45:.49);
    // Crown springs from the original lintel ends rather than floating.
    // Its stone voussoirs span the full portal and do not reduce headroom.
    if(d.roomId!==DETENTION_ROOM)for(const side of [-1,1])for(let n=0;n<4;n++){
      const a=n*Math.PI/8,b=(n+1)*Math.PI/8,rad=d.width*.50,archH=d.width>4?.86:.55;
      const q=(Math.cos(a)+Math.cos(b))*.5*rad*side,y=3.23+(Math.sin(a)+Math.sin(b))*.5*archH;
      const span=Math.hypot((Math.cos(a)-Math.cos(b))*rad,(Math.sin(a)-Math.sin(b))*archH);
      const rot=Math.atan2((Math.sin(b)-Math.sin(a))*archH,side*(Math.cos(b)-Math.cos(a))*rad);
      if(d.axis==="z")box(stone,d.x+q,y,d.z,span+.09,.24,.43,rot);
      else box(stone,d.x,y,d.z+q,.43,.24,span+.09,0,0,-rot);
    }
    if(d.locked){box(wood,d.x,1.32,d.z,d.axis==="z"?d.width:.22,2.64,d.axis==="x"?d.width:.22);box(brass,d.x,1.30,d.z,.36,.20,.36);}
    else{box(brass,d.x,.04,d.z,d.axis==="z"?d.width:.30,.06,d.axis==="x"?d.width:.30);}
    if(d.roomId===MAINTENANCE_ROOM){
      // Service-only placard is bolted to the existing corridor-facing door
      // or lintel, not a new solid occupying the threshold. Claret for the
      // restricted leaf, warm brass on the authorized lintel.
      const sign=d.axis==="x"?Math.sign(d.x):1,xx=d.axis==="x"?d.x-sign*.125:d.x,zz=d.axis==="z"?d.z+.125:d.z;
      if(d.locked){box(wine,xx,2.05,zz,d.axis==="x"?.035:1.25,.46,d.axis==="x"?1.25:.035);box(ivory,xx-(d.axis==="x"?sign*.025:0),2.05,zz+(d.axis==="z"?.025:0),d.axis==="x"?.022:.85,.06,d.axis==="x"?.85:.022);}
      else{box(brass,d.x,3.03,d.z,d.axis==="x"?.46:1.25,.18,d.axis==="x"?1.25:.46);}
    }
    // Wall sconces are emissive geometry only, never extra active lights.
    box(dark,d.x+vx*(d.width/2+.7),1.85,d.z+vz*(d.width/2+.7),.26,.42,.26);box(glow,d.x+vx*(d.width/2+.7),2.14,d.z+vz*(d.width/2+.7),.22,.36,.22);
  }
  // Visible stair treads at the entrance vestibule indicate a sector transition,
  // not a seamless physical ascent. Their floor boundary is deliberately closed.
  for(let n=0;n<6;n++)box(stone,0,.105+n*.19,8.0+n*.36,3.4,.21+n*.38,.38);
  for(const side of [-1,1]){box(brass,side*1.85,.80,8.85,.12,.12,2.6,-.0,0,-.4);for(let n=0;n<3;n++)box(brass,side*1.85,.76+n*.25,8.0+n*.85,.10,1.2+n*.12,.10);}
  const shelfObjects={};
  function table(p,m=wood){
    const limit={"academic-floor-2":1,"academic-floor-4":1,"academic-floor-6":2}[id]??Infinity;
    const renderShelf=Object.values(shelfObjects).reduce((n,a)=>n+a.length,0)<limit*5;
    for(const item of renderShelf?studyShelf(p):[]){
      const {x,y,z,w,h,d,mat,type}=item;
      (shelfObjects[roomFor(p)?.id]??=[]).push(type);
      box({wood,dark,brass}[mat],x,y,z,w,h,d);
      if(type==="volume")box(ivory,x,y+h*.23,z,w+.003,.031,d+.008);
      if(type==="arquivo"||type==="estojo")box(brass,x,y,z,w*.13,h+.01,d+.01);
    }
    box(m,p.x,p.h-.09,p.z,p.w,.18,p.d);for(const sx of [-1,1])for(const sz of [-1,1])box(dark,p.x+sx*(p.w*.4),p.h*.42,p.z+sz*(p.d*.4),.13,p.h*.84,.13);}
  function shelf(p){
    const alongZ=p.d>p.w,span=alongZ?p.d:p.w,base=alongZ?p.w:p.d;
    const tall=p.kind==="shelf"&&p.h>=2;
    const height=tall?p.h*1.45:p.h,levels=tall?5:3;
    const inward=p.x<0?1:-1;
    const shelfBox=(offset,y,depth,spanWidth,h,m,front=0)=>box(m,p.x+(alongZ?front*inward:offset),y,p.z+(alongZ?offset:front),alongZ?depth:spanWidth,h,alongZ?spanWidth:depth);
    shelfBox(0,height/2,.12,span,height,wood,-base*.39);
    for(const e of [-1,1])shelfBox(e*span*.47,height/2,base,.08,height,wood);
    shelfBox(0,height-.07,base,span,.14,wood);
    const count=Math.max(3,Math.min(6,Math.floor(span/.36)));
    for(let i=0;i<levels;i++){
      const y=.12+i*(height-.21)/levels;shelfBox(0,y,base,span,.10,dark);
      for(let j=0;j<count;j++)shelfBox(-span*.40+j*span*.80/(count-1),y+.24,base*.62,Math.min(.34,span*.81/count),.30+.075*((i+j)%3),tones[(i+j)%tones.length],base*.08);
    }
    shelfBox(0,height+.02,base,span,.06,brass);
  }
  const artByRoom=Object.fromEntries(p.rooms.map(r=>[r.id,new Set()]));
  const mark=(r,kind)=>{if(r)artByRoom[r.id].add(kind);};
  const roomFor=f=>p.rooms.find(r=>contain(r,f.x,f.z));
  for(const r of p.rooms.filter(r=>r.kind==="detention")){box(wood,r.x,.99,r.minZ+.23,2.6,1.1,.14);box(ivory,r.x,.99,r.minZ+.32,2.35,.88,.035);mark(r,"manual-discipline-rules-plaque");}
  for(const r of p.rooms.filter(r=>r.kind==="banquet")){mark(r,"l8-leaded-five-lancet-glass");mark(r,"l8-open-vault-rib-brass-trim");}
  const propCount=new Map();
  const disciplinePalette={stone,slate,warm,dark,wood,brass,cloth,ivory,wine,leaf,glow};
  const detailByRoom=Object.fromEntries(p.rooms.map(r=>[r.id,{parts:0,triangles:0,compositions:[]} ]));
  function detail(r,identity,draw){
    const d=detailByRoom[r.id];activeDetail=d;
    try{draw();}finally{activeDetail=null;}
    if(!d.compositions.includes(identity))d.compositions.push(identity);mark(r,identity);
  }
  // Fine place settings lie on the existing tabletop, not on the bench or
  // walking lane. Thin plane inlays buy readable silhouettes for 8 triangles.
  function placeSetting(f,r,side,zz,plateOffset){
    const xx=f.x+side*f.w*plateOffset;
    detail(r,"folded-linen-and-cutlery",()=>{
      foil(ivory,xx-side*.20,f.h+.026,zz,.11,.21,Math.PI/2,0,side*.11);
      foil(brass,xx-side*.125,f.h+.030,zz+.24,.035,.25,Math.PI/2);
    });
  }
  // Linen and service supplies are still only decorative; no inventory.
  function supplyRack(f,r){
    const alongZ=f.d>f.w,span=alongZ?f.d:f.w,base=alongZ?f.w:f.d;
    const at=(u,v,y,a,b,h,m)=>box(m,f.x+(alongZ?v:u),y,f.z+(alongZ?u:v),alongZ?b:a,h,alongZ?a:b);
    const height=f.h*1.34;at(0,0,height*.49,span,.14,height,wood);
    for(const side of [-1,1])at(side*span*.47,0,height*.49,.09,base*.93,height,wood);
    for(let row=0;row<4;row++){
      const y=.12+row*(height-.2)/4;at(0,0,y,span,base*.92,.10,dark);
      for(const side of [-1,1]){
        const u=side*span*.26,ww=span*.39;
        if(row%2){at(u,0,y+.26,ww,base*.66,.41,wood);at(u,0,y+.49,ww*.94,base*.68,.06,brass);}
        else{at(u,0,y+.15,ww,base*.66,.21,wine);at(u,0,y+.29,ww*.92,base*.60,.09,ivory);}
      }
    }
    at(0,0,height,span,base*.93,.11,wood);mark(r,"wooden-service-racks-and-linen");
  }
  // Wall-attached details sit behind the room's old navigation margin. They
  // are low and intentionally not a new tall occluder or additional light.
  function rearAccents(r){
    const w=r.maxX-r.minX,z=r.minZ+.19;
    if(["landing","observatory","clock"].includes(r.kind)){
      detail(r,r.kind==="observatory"?"etched-celestial-wall-charts":r.kind==="clock"?"brass-mechanism-wall-plates":"carved-tower-wall-bays",()=>{
        for(const side of [-1,1]){
          const x=r.x+side*w*.38;
          box(stone,x,.76,z,.82,1.42,.13);box(dark,x,.79,z+.08,.61,1.11,.045);
          box(brass,x,1.45,z+.08,.95,.14,.21);box(warm,x,.15,z+.08,.95,.16,.19);
          if(r.kind==="observatory"){
            for(const a of [-.63,.63])foil(brass,x,.78,z+.116,.49,.045,0,0,a);
            for(const [dx,dy] of [[-.15,.20],[.15,-.18],[0,.01]])foil(ivory,x+dx,.78+dy,z+.122,.08,.08,0,0,Math.PI/4);
          }else if(r.kind==="clock"){
            for(const dy of [-.31,.0,.31])foil(brass,x,.79+dy,z+.117,.33,.06);
            foil(ivory,x,.79,z+.122,.06,.81);
          }else{
            for(const dy of [-.30,0,.30])foil(brass,x,.79+dy,z+.117,.28,.28,0,0,Math.PI/4);
          }
        }
      });
    }
  }

  function observationComposition(kind,f,r){
    detail(r,kind,()=>{for(const a of observationDeskParts(kind,f)){
      const m=disciplinePalette[a.mat];
      if(a.shape==="foil")foil(m,a.x,a.y,a.z,a.w,a.d,Math.PI/2,a.ry??0);
      else if(a.shape==="cylinder")cyl(m,a.x,a.y,a.z,a.w,a.h,a.tess);
      else box(m,a.x,a.y,a.z,a.w,a.h,a.d,0,a.ry??0);
    }});
  }
  function basementComposition(name,parts,r,aliases=[]){
    detail(r,name,()=>renderBasementArt(parts,{palette:disciplinePalette,box,cyl,taper}));
    for(const label of aliases){if(!detailByRoom[r.id].compositions.includes(label))detailByRoom[r.id].compositions.push(label);mark(r,label);}
  }
  function lote8Composition(name,parts,r,aliases=[]){
    detail(r,name,()=>renderLote8RoomArt(parts,{palette:disciplinePalette,box,cyl,taper,
      ring:(m,a)=>{const v=potionRingData(a.diameter,a.thickness,a.tess,a.rx,a.ry);return hallArtMesh(m,v.positions,v.indices,a.x,a.y,a.z,a.rx? a.w:a.h);},
      face:(m,x,y,z,w,h,rx,ry)=>{const o=panel(m,x,y,z,w,h,Mesh.BACKSIDE);o.rotation.set(rx,ry,0);return o;}
    }));
    // A previous named detail remains physically represented by the replaced
    // composition (e.g. brass labels among the new book faces).
    for(const label of aliases){if(!detailByRoom[r.id].compositions.includes(label))detailByRoom[r.id].compositions.push(label);mark(r,label);}
  }
  function disciplineComposition(kind,f,r){
    let parts=disciplineParts(kind,f);
    // Substitute just one existing wood shape, only in the authorized first
    // demonstration room. Static supports, materials and collider are intact.
    if(kind==="transfiguration-forms"&&!r.locked&&!formSpecimen){
      const a=parts.find(p=>p.shape==="box"&&p.mat==="wood"),b=parts.find(p=>p.shape==="taper"&&p.mat==="leaf");
      formLayout=transfigurationLabLayout(p);
      if(a&&b&&formLayout){
        // Two matching target plates share a single updatable batch. The
        // third original textile reference remains an inert independent prop.
        formSpecimen=createClassroomFormSpecimens(scene,{parent:root,a:{x:a.x,y:a.y,z:a.z},b:{x:b.x,y:a.y,z:b.z},paper:formLayout.paper,token:formLayout.token,reducedMotion:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true});
        formSpecimen.mesh.name=id+" • ficha de forma reversível";parts=parts.filter(q=>q!==a&&q!==b&&!(q.shape==="box"&&q.mat==="dark"&&q.w===.15&&q.h===.012)).map(q=>q.shape==="cylinder"&&q.mat==="brass"?{...q,diameter:.48,w:.48,d:.48}:q);
        // The previous decorative observation entry is retained for discovery
        // and budgeting. It no longer conjures automatically on proximity:
        // only the supervised physical action may transform a specimen.
        ambient.register({id:"ficha-forma-reversivel",kind:"form-study",x:a.x,y:a.y,z:a.z,
          tick:()=>{},reset:()=>{},status:()=>formSpecimen.status()});
        mark(r,"reversible-form-study");mark(r,"supervised-transfiguration-targets");
      }
    }
    renderDisciplineParts(parts,{box,cyl,taper,palette:disciplinePalette});mark(r,kind);
    if(kind==="transfiguration-forms"&&formSpecimen&&formLayout)formPracticeFixtures(formLayout,r);
  }
  // The symbols themselves are physical, raised wooden/stone cards on
  // the actual furniture tops. No duplicate props, colliders or DOM quiz.
  function formPracticeFixtures(layout,r){
    const {bench,models}=layout;
    function glyph(marker,x,y,z,scale=.13){
      // The engraved/pigmented symbol is a surface detail, not a solid obstruction.
      // Keep its top height, color and footprint, without concealed box faces.
      const bar=(xx,zz,w,d,ry=0)=>foil(dark,x+xx*scale,y+.0125,z+zz*scale,w*scale,d*scale,Math.PI/2,ry);
      if(marker==="A"){bar(-.28,0,.18,1.05,-.34);bar(.28,0,.18,1.05,.34);bar(0,.08,.52,.13);}
      else if(marker==="B"){bar(-.35,0,.15,1.04);for(const zz of [-.43,0,.43])bar(.04,zz,.62,.14);for(const zz of [-.22,.22])bar(.34,zz,.14,.36);}
      else{bar(-.34,0,.15,.78);bar(0,-.43,.63,.15);bar(0,.43,.63,.15);}
    }
    for(const [i,marker] of ["A","B","C"].entries()){
      const x=bench.x+(i-1)*bench.w*.27,z=bench.z+bench.d*.32;
      glyph(marker,x,bench.h+.245,z,.14);
    }
    for(const model of models){
      const {desk:f,shape,marker}=model,x=f.x+f.w*.28,z=f.z-f.d*.23,y=f.h+.065;
      box(wood,x,y-.02,z,.72,.105,.53);
      box(ivory,x,y+.045,z,.66,.04,.47);
      if(shape==="circle")cyl(cloth,x-.11,y+.086,z,.255,.044,16);
      else if(shape==="triangle")cyl(cloth,x-.11,y+.086,z,.30,.044,3);
      else box(cloth,x-.11,y+.086,z,.22,.044,.22,0,Math.PI/4);
      glyph(marker,x+.20,y+.094,z,.21);
      // Thin brass edge keeps the cards recognizable in either camera mode.
      for(const side of [-1,1])box(brass,x,y+.072,z+side*.218,.64,.018,.025);
    }
    // Folio on the actual left end of the demonstration table; B reversal
    // marker on the opposite end, separate from the specimens themselves.
    const c=bench.x-bench.w*.41,z=bench.z-bench.d*.35,y=bench.h+.10;
    box(wood,c,y,z,.32,.09,.28);box(ivory,c,y+.055,z,.29,.027,.25);
    for(const off of [-.06,0,.06])box(dark,c,y+.075,z+off,.18,.012,.013);
    const rev=bench.x+bench.w*.41;box(wood,rev,y,z,.32,.09,.28);box(ivory,rev,y+.055,z,.29,.027,.25);
    glyph("B",rev,y+.081,z,.18);mark(r,"form-cards-and-reversal");
  }
  function book(x,y,z,w=.62,d=.45,paintedBands=false){
    box(wood,x,y,z,w,.11,d);box(ivory,x,y+.08,z,w*.94,.065,d*.93);
    box(dark,x,y+.13,z,.035,.035,d*.90);
    for(const side of [-1,1])for(let i=0;i<2;i++){
      // In the demonstration room these tiny .018m decorative bands become
      // actual gilded leaf inlays on the unchanged page. No object removed.
      if(paintedBands)foil(brass,x+side*w*.23,y+.114,z-d*.18+i*d*.27,w*.30,.026,Math.PI/2);
      else box(brass,x+side*w*.23,y+.125,z-d*.18+i*d*.27,w*.30,.018,.026);
    }
  }
  function bottle(x,y,z,size,m=leaf){
    taper(m,x,y+size*.30,z,size*.36,size*.76,size*.60,7);
    cyl(m,x,y+size*.67,z,size*.25,size*.18,7);
    cyl(ivory,x,y+size*.79,z,size*.31,size*.10,7);
  }
  function cauldron(x,y,z,dia,m=dark){
    // Blackened pot and clear rim, fully within the tabletop/counter.
    taper(dark,x,y+.13,z,dia*.69,dia*.52,.22,10);
    taper(m,x,y+.35,z,dia*.88,dia*.69,.28,10);
    taper(dark,x,y+.55,z,dia,dia*.88,.15,10);
    cyl(brass,x,y+.635,z,dia*.99,.07,10);
    cyl(leaf,x,y+.679,z,dia*.78,.035,10);
    for(const side of [-1,1])box(brass,x+side*dia*.45,y+.43,z,.12,.15,.20);
  }
  function mapDesk(f,r,registry=false){
    const {x,z,w,d,h}=f;
    box(wood,x,h*.47,z,w*.96,h*.86,d*.94);
    if(registry){
      for(const dz of [-.26,.20])for(const side of [-1,1]){box(dark,x+side*w*.24,h*.47,z+dz*d,w*.42,h*.25,d*.19);box(brass,x+side*w*.24,h*.47,z+dz*d+.10,w*.15,.045,.10);}
      box(ivory,x-.30,h+.035,z,w*.47,.08,d*.62);book(x+w*.24,h+.05,z,w*.37,d*.55);
      for(let i=0;i<3;i++)box(wine,x-w*.23+i*w*.14,h+.20,z-d*.29,w*.11,.36,.23);
      mark(r,"registry-bureau");
    }else{
      // Large raised school map on the actual existing desk; no new route data.
      box(dark,x,h+.12,z,w*.90,.20,d*.79,0,0,-.13);
      box(ivory,x,h+.25,z,w*.85,.055,d*.70,0,0,-.13);
      for(const side of [-1,1])for(const dz of [-.20,.20])box(cloth,x+side*w*.27,h+.31,z+dz*d,w*.27,.065,d*.23,0,0,-.13);
      box(wine,x,h+.32,z,w*.12,.055,d*.53,0,0,-.13);box(brass,x,h+.32,z,w*.70,.05,.07,0,0,-.13);
      mark(r,"academy-map-desk");
    }
  }
  function shield(x,y,z,w,h,m=cloth){
    box(dark,x,y,z,w,h,.16);
    box(m,x,y+h*.11,z+.09,w*.88,h*.47,.075);
    box(m,x,y-h*.22,z+.09,w*.64,h*.21,.075);
    box(m,x,y-h*.37,z+.09,w*.38,h*.14,.075);
    box(brass,x,y+h*.15,z+.14,w*.72,.085,.065);
    box(ivory,x,y,z+.12,w*.25,w*.25,.06,Math.PI/4);
  }
  function armillary(x,y,z,size,animated=false){
    cyl(dark,x,y+.08,z,size*.63,.16,8);cyl(brass,x,y+size*.35,z,.12,size*.55,8);
    cyl(brass,x,y+size*.69,z,size*.82,.10,12,Math.PI/2);
    cyl(dark,x,y+size*.69,z+.07,size*.65,.11,12,Math.PI/2);
    if(animated&&!globeMounted){
      ambientObjects.globe(x,y+size*.69,z+.14,size);globeMounted=true;
    }else cyl(glow,x,y+size*.69,z+.14,size*.20,.10,10,Math.PI/2);
    for(const a of [-Math.PI/4,Math.PI/4])box(brass,x,y+size*.69,z+.16,size*.82,.08,.08,a);
    box(brass,x,y+size*.69,z+.17,.08,size*.82,.07);
  }
  function boardMap(x,y,z,w,h,m){
    box(m,x,y,z,w*.74,h*.65,.055);
    for(const sx of [-1,1])for(const sy of [-1,1])box(ivory,x+sx*w*.18,y+sy*h*.13,z+.039,w*.23,h*.20,.04);
    box(brass,x,y,z+.07,w*.62,.05,.04);
    box(brass,x,y,z+.08,.05,h*.49,.04);
  }
  for(const r of p.rooms){
    if(r.locked||!["training","arena"].includes(r.kind))continue;
    detail(r,"range-markings-and-equipment",()=>trainingFittings(r.gallery?{...r,z:(r.minZ+r.maxZ)/2}:r,p.props.filter(f=>roomFor(f)===r),{box,cyl,taper,foil,shield,palette:disciplinePalette}));
  }
  // In each room, choose hero furniture by its existing prop index rather
  // than by an added interaction/collider. The rest remain functional.
  for(const f of p.props){
    if(f.detentionFurniture)continue; // independently culled, manually modelled fixture kit
    const {x,z,w,d,h}=f,r=roomFor(f),rid=r?.id??"",kind=r?.kind??"";
    const key=rid+":"+f.kind,i=propCount.get(key)??0;propCount.set(key,i+1);
    if(f.kind.startsWith("gallery-")){
      furnishGallery(f,{box,cyl,foil,wood,brass,dark,cloth,wine,leaf,ivory,glow});
      mark(r,f.kind);continue;
    }
    switch(f.kind){
      case "training-bench":trainingBench(f,{box,cyl,shield,palette:disciplinePalette});break;
      case "desk":case "reading":case "rune":case "lab":case "mineral":case "counter":case "demo":{
        if(f.kind==="desk"&&(kind==="guidance"||kind==="staff")){
          if(kind==="staff"){
            table(f);book(x,h+.045,z-d*.11,.72,.47);
            box(wood,x,.48,z+d*.37,w*.48,.16,d*.18);
            box(wine,x,.86,z+d*.43,w*.45,.60,.10);
            box(brass,x,1.18,z+d*.43,w*.48,.075,.11);
            for(const sx of [-1,1])box(wood,x+sx*w*.31,h+.20,z-.21,.31,.31,.30);
            mark(r,"faculty-writing-station");
          }else mapDesk(f,r,rid!=="orientacao_academica"||i>1);
          break;
        }
        if(f.kind==="counter"&&kind==="kitchen"){
          basementComposition("l8-kitchen-preparation-and-cookware",basementCounterParts(f,i),r,["cookstove-counter"]);break;
        }
        if(f.kind==="counter"&&kind==="clock"){
          table(f);box(wood,x,h+.13,z,w*.83,.22,d*.76);
          for(const side of [-1,1]){cyl(brass,x+side*w*.23,h+.28,z,.43,.10,10);cyl(dark,x+side*w*.23,h+.35,z,.24,.12,8);}
          box(dark,x,h+.34,z+.28,w*.33,.12,.13);mark(r,"clockwork-bench");break;
        }
        if(f.kind==="reading"&&kind==="library"&&(i===0||i===2)){
          lote8Composition("l8-library-dense-spines",libraryShelfParts({...f,kind:"shelf",h:1.80,d:d*.84},{variant:i}),r);
          mark(r,"interior-library-bookshelves");break;
        }
        table(f,f.kind==="lab"?dark:wood);
        if(f.kind==="reading"&&["library","archive","mezzanine"].includes(kind))lote8Composition("l8-library-writing-inlay",libraryWritingSurface(f),r);
        if(f.kind==="lab"){
          if(rid==="laboratorio_de_pocoes"){
            lote8Composition("l8-potion-station-"+i,potionStationParts(f,i),r);
            mark(r,"potion-workbench");mark(r,"potion-cauldron");
          }else{
            // Distilling column and original retort above alchemy bench.
            taper(cloth,x-w*.24,h+.25,z,.58,.76,.48,9);
            cyl(brass,x-w*.24,h+.58,z,.22,.27,8);
            cyl(brass,x-w*.02,h+.76,z,.10,w*.46,8,0,Math.PI/2);
            cyl(dark,x+w*.20,h+.59,z,.11,.90,8);
            taper(leaf,x+w*.21,h+.21,z,.32,.55,.42,8);
            bottle(x+w*.37,h,z+.35,.34,wine);mark(r,"alchemy-retort");
          }
        }else if(f.kind==="mineral"){
          box(dark,x,h+.06,z,w*.85,.10,d*.78);
          for(const side of [-1,1]){
            const sx=x+side*w*.23,m=side<0?cloth:wine;
            taper(m,sx,h+.23,z,.40,.29,.27,5);
            taper(m,sx,h+.48,z,.03,.40,.26,5);
            taper(leaf,x+side*w*.32,h+.24,z+.30,.30,.23,.23,5);
            taper(leaf,x+side*w*.32,h+.43,z+.30,.03,.30,.17,5);
          }
          cyl(brass,x,h+.27,z,.43,.45,5);mark(r,"crystal-specimen-tray");
        }else if(f.kind==="rune"){
          // Bellamy's temporary silent study station is one existing non-hero
          // desk, not the closed second-year Music Arcana room.
          if(id==="academic-floor-7"&&rid==="atelie_de_runas_e_artes"&&i===1&&!r.locked){
            box(dark,x,h+.04,z-.19,2.29,.08,.88);
            for(let j=0;j<4;j++){const xx=x+(j-1.5)*.56;box(wood,xx,h+.055,z+.40,.50,.11,.40);box(brass,xx,h+.117,z+.40,.48,.022,.38);}
            mark(r,"temporary-visual-rhythm-board");mark(r,"engraving-table");break;
          }
          const musical=rid.includes("musica"),composition=rid.includes("composicao")||rid.includes("visual_torre"),enchant=rid.includes("encantamentos");
          box(dark,x,h+.18,z,w*.79,.24,d*.68,0,0,-.15);
          box(musical||composition?ivory:slate,x,h+.32,z,w*.74,.10,d*.62,0,0,-.15);
          if(musical){
            // Visual score only; five ink rails and colored abstract tokens.
            for(let j=0;j<5;j++)box(dark,x,h+.40,z-d*.25+j*d*.12,w*.62,.034,.021,0,0,-.15);
            for(const sx of [-1,0,1])box(wine,x+sx*w*.20,h+.43,z+sx*d*.10,.16,.04,.16,0,Math.PI/4,-.15);
            mark(r,"silent-visual-score-board");
          }else if(composition){
            for(const sx of [-1,0,1])box(tones[(sx+2+i)%tones.length],x+sx*w*.22,h+.415,z,.39,.065,.46,0,0,-.15);
            mark(r,"visual-composition-palette");
          }else if(enchant){
            for(const sx of [-1,0,1]){box(wood,x+sx*w*.22,h+.42,z,.10,.07,d*.48,0,Math.PI/8,-.15);box(glow,x+sx*w*.22,h+.49,z-.19,.15,.11,.16);}
            mark(r,"enchantment-rod-rack");
          }else{
            if(rid==="atelie_de_runas_e_artes"&&(i===0||i===2))disciplineComposition("rune-practice",f,r);
            else for(const sx of [-1,0,1]){box(brass,x+sx*w*.22,h+.40,z,.29,.055,.35,Math.PI/4,0,-.15);box(brass,x+sx*w*.22,h+.41,z,.08,.05,.49,0,0,-.15);}
            mark(r,"engraving-table");
          }
        }else if(f.kind==="demo"){
          if(rid.includes("defesa_teorica")){
            box(wood,x,h+.21,z,w*.84,.34,d*.75,0,0,-.16);
            box(ivory,x,h+.42,z,w*.72,.08,d*.64,0,0,-.16);
            for(const sx of [-1,1])box(dark,x+sx*w*.20,h+.48,z,.38,.045,.31,Math.PI/4,0,-.16);
            mark(r,"defense-theory-lectern");
          }else if(rid.includes("defesa")){
            shield(x,h+.48,z,.90,.94,cloth);box(wood,x,h+.12,z,w*.54,.16,d*.6);disciplineComposition("defense-display",f,r);mark(r,"defense-shield-display");
          }else if(rid.includes("transfiguracao")){
            disciplineComposition("transfiguration-pair",f,r);mark(r,"form-comparison-display");
          }else if(rid==="sala_de_demonstracoes"){
            disciplineComposition("transfiguration-forms",f,r);
            mark(r,"three-material-demonstration");
          }else if(rid==="sala_de_magia_ii"){
            for(const sx of [-1,0,1])armillary(x+sx*w*.27,h,z,.60);
            mark(r,"advanced-three-focus-array");
          }else{
            armillary(x,h,z,Math.min(1.05,d*.86),id==="academic-floor-4"&&rid==="sala_de_magia_i"&&!r.locked);bottle(x+w*.27,h,z,.42,cloth);mark(r,"magic-armillary");
          }
        }else if(f.kind==="reading"){
          const archive=kind==="archive",cartography=rid.includes("cartografia"),creatures=rid.includes("criaturas");
          if(creatures){
            if(i===0){
              // Inert scale model from the same Blender source as the flight rig.
              // The plinth and rails stay inside the existing solid reading table.
              const size=Math.min(.72,w*.39,d*.68);
              const pigments={"25213d":dark,d69b4b:brass,"6be8d9":glow,"32647a":cloth,"449391":leaf};
              const cy=h+.48+size*.28;
              cyl(brass,x,h+.2,z,size*.54,.08,10);
              cyl(brass,x,h+.36,z,.042,.30,6);
              for(const [,tone,vertices,faces] of studyModels.winged){
                const indices=[];
                for(let k=0;k<faces.length;k+=3)indices.push(faces[k],faces[k+2],faces[k+1]);
                hallArtMesh(pigments[tone],vertices.map(v=>v*size),indices,x,cy,z,size);
              }
              for(const sign of [-1,1]){
                box(brass,x,h+.23,z+sign*d*.37,w*.8,.05,.035);
                box(wood,x+sign*w*.39,h+.23,z,.038,.05,d*.75);
              }
              mark(r,"winged-study-model");
            }else{
              taper(leaf,x,h+.28,z,.16,.60,.50,7);taper(wine,x+w*.26,h+.20,z+.20,.13,.35,.36,7);
            }
            box(dark,x,h+.09,z,w*.82,.15,d*.80);if(i<2)observationComposition("field-specimen-record",f,r);mark(r,"natural-history-specimens");
          }else if(cartography){
            box(ivory,x,h+.065,z,w*.86,.10,d*.78);box(slate,x,h+.13,z,w*.55,.05,d*.47,0,Math.PI/4);
            cyl(brass,x,h+.16,z,.35,.08,8);if(i<2)observationComposition("cartography-measuring-kit",f,r);mark(r,"cartography-table");
          }else if(archive){
            if(rid.includes("broken_seals")){
              box(dark,x,h+.24,z,w*.87,.45,d*.79);
              for(const sx of [-1,0,1])box(brass,x+sx*w*.25,h+.48,z,.08,.09,d*.79);
              box(wood,x,h+.25,z+d*.40,.38,.24,.10);
              mark(r,"sealed-record-chest");
            }else if(rid.includes("partituras")){
              box(wood,x,h+.14,z,w*.84,.21,d*.76,0,0,-.12);
              box(ivory,x,h+.29,z,w*.76,.08,d*.69,0,0,-.12);
              for(let j=0;j<5;j++)box(dark,x,h+.38,z-d*.24+j*d*.12,w*.65,.028,.025,0,0,-.12);
              mark(r,"visual-score-archive-folios");
            }else{
              if(rid==="arquivo_historico"&&i===0)disciplineComposition("history-archive",f,r);
              else for(const side of [-1,1]){box(wood,x+side*w*.22,h+.16,z,w*.35,.25,d*.62);box(ivory,x+side*w*.22,h+.30,z,w*.32,.055,d*.56);}
              mark(r,"archive-folio-table");
            }
          }else{
            if(rid==="biblioteca_central"&&i===1)disciplineComposition("history-folio",f,r);
            else if(!(id==="academic-floor-8"&&rid==="observatorio_da_torre_norte"&&x<0&&!r.locked)&&!(id==="academic-floor-6"&&rid==="sala_de_estudo_silencioso"&&!r.locked))book(x,h+.04,z,Math.min(w*.48,.76),Math.min(d*.60,.57));
            if(kind==="library"||kind==="mezzanine"){
              // Tall lamps in the central library, lower individual atlas
              // stand and reading partition in the gallery.
              if(kind==="library"){
                cyl(brass,x-w*.31,h+.10,z,.26,.19,8);cyl(brass,x-w*.31,h+.45,z,.09,.59,8);
                taper(cloth,x-w*.31,h+.78,z,.19,.43,.26,8);
                mark(r,"library-reading-atlas");
              }else{
                box(wood,x-w*.31,h+.32,z,.12,.61,d*.71);box(ivory,x+w*.28,h+.13,z,.51,.13,.41);
                mark(r,"mezzanine-reading-nook");
              }
            }else if(kind==="observatory"){
              if(id==="academic-floor-8"&&rid==="observatorio_da_torre_norte"&&x<0&&!r.locked){mark(r,"observatory-recording-desk");mark(r,"physical-orientation-chart");}
              else observationComposition(rid==="camara_instrumentos"?"optical-instrument-tray":"observatory-recording-desk",f,r);
            }else if(rid.includes("grupo")){
              box(ivory,x-w*.29,h+.07,z,.52,.08,.38);box(ivory,x+w*.29,h+.07,z,.52,.08,.38);
              box(slate,x,h+.16,z+.28,w*.75,.13,d*.29);mark(r,"group-research-workboard");
            }else{
              box(wood,x-w*.34,h+.38,z,.11,.74,d*.78);
              if(id==="academic-floor-6"&&rid==="sala_de_estudo_silencioso"&&!r.locked){box(wood,x+(i===3?-.30:0),h+.025,z,i===3?.86:1.16,.05,.98);mark(r,"history-study-bound-folio");}
              if(id==="academic-floor-6"&&rid==="sala_de_estudo_silencioso"&&!r.locked&&i<2){
                // Two study reproductions, not newly discovered historical objects.
                const xx=x+w*.32;
                if(i===0){box(dark,xx,h+.035,z,.48,.06,.50);box(slate,xx,h+.10,z,.42,.11,.33,.08,.20);
                  box(slate,xx-.12,h+.095,z+.17,.19,.07,.13,-.12,.35);
                  for(const [dx,dz,ry] of [[-.08,-.07,.15],[.04,-.02,-.4],[.10,.08,.30]])box(dark,xx+dx,h+.168,z+dz,.12,.008,.018,0,ry);
                  mark(r,"history-study-fragment-replica");
                }else{cyl(dark,xx,h+.025,z,.44,.045,10);taper(wood,xx,h+.145,z,.37,.25,.22,12);cyl(dark,xx,h+.258,z,.28,.018,12);mark(r,"history-study-ceramic-replica");}
              }else{box(wood,x+w*.32,h+.14,z,.40,.22,.32);box(ivory,x+w*.32,h+.28,z,.35,.07,.29);}
              mark(r,"silent-study-carrel");
            }
          }
        }else{
          // Ordinary lesson desks retain broad books, one colored implement,
          // and a visual seat inside the original static obstacle footprint.
          book(x-w*.19,h+.035,z,.52,.39,rid==="sala_de_demonstracoes");box(wine,x+w*.23,h+.05,rid==="sala_de_demonstracoes"?z+d*.30:z,.34,.10,.39);
          box(wood,x,h*.55,z+d*.34,w*.65,.11,d*.22);
          if(rid.includes("defesa")){if(i===0)disciplineComposition("defense-study",f,r);else{box(dark,x+w*.20,h+.14,z,.47,.14,.31);box(brass,x+w*.20,h+.225,z,.16,.04,.18);}}
          mark(r,rid.includes("defesa")?"defense-study-desk":"lesson-desk");
        }
        break;
      }
      case "house-banquet":case "faculty-banquet":case "banquet-buffet":{
        detail(r,"l8-grand-hall-"+f.kind,()=>hallArt(grandHallFurniture(f,i)));
        if(f.kind==="house-banquet"){
          mark(r,"house-table-"+f.house);if(!detailByRoom[r.id].compositions.includes("folded-linen-and-cutlery"))detailByRoom[r.id].compositions.push("folded-linen-and-cutlery");mark(r,"folded-linen-and-cutlery");
        }else if(f.kind==="faculty-banquet"){
          mark(r,"faculty-banquet-table");if(!detailByRoom[r.id].compositions.includes("faculty-table-goblets"))detailByRoom[r.id].compositions.push("faculty-table-goblets");mark(r,"faculty-table-goblets");
        }else mark(r,"banquet-service-buffet");
        break;
      }
      case "monumental-stack":{
        lote8Composition("l8-double-faced-library-spines",libraryShelfParts(f,{double:true,variant:i}),r,["brass-stack-catalog-labels"]);
        mark(r,"brass-stack-catalog-labels");mark(r,"monumental-double-book-stacks");break;
      }
      case "monumental-reading":{
        table(f);lote8Composition("l8-library-writing-inlay",libraryWritingSurface(f),r);
        for(const sx of [-1,1]){
          const xx=x+sx*w*.24;box(wood,xx,h+.05,z,w*.37,.10,d*.49);box(ivory,xx,h+.12,z,w*.35,.045,d*.46);
          box(dark,xx,h+.15,z,.045,.024,d*.46);
        }
        for(const side of [-1,1]){
          box(wood,x,.45,z+side*d*.38,w*.76,.16,d*.20);
          box(cloth,x,.55,z+side*d*.38,w*.74,.06,d*.19);
        }
        cyl(brass,x,h+.10,z,.30,.17,6);cyl(brass,x,h+.40,z,.08,.54,6);taper(cloth,x,h+.71,z,.19,.42,.25,6);
        detail(r,"ruled-open-reading-pages",()=>{for(const side of [-1,1])foil(dark,x+side*w*.24,h+.146,z+.12,w*.26,.025,Math.PI/2);});
        mark(r,"monumental-reading-table");break;
      }
      case "banquet":
        detail(r,"l8-grand-hall-banquet",()=>hallArt(grandHallFurniture(f,i)));mark(r,"banquet-benches-and-tableware");break;
      case "dais":box(dark,x,h/2,z,w,h,d);box(brass,x,h+.04,z,w,.08,d);for(const dx of [-w*.31,0,w*.31]){box(wood,x+dx,h+.46,z,.94,.84,.84);box(cloth,x+dx,h+.91,z-.29,.95,.90,.24);box(brass,x+dx,h+1.39,z-.29,.98,.07,.26);}break;
      case "bed":{
        box(wood,x,.17,z,w,.34,d);box(ivory,x,.43,z,w*.93,.20,d*.92);
        box(cloth,x,.56,z+d*.12,w*.91,.13,d*.62);box(ivory,x,.60,z-d*.29,w*.65,.17,d*.22);
        box(wood,x,.72,z-d*.46,w,.85,.14);
        for(const side of [-1,1]){
          box(wood,x+side*w*.45,1.17,z-d*.42,.12,2.14,.12);
          box(cloth,x+side*w*.43,1.66,z-d*.26,.08,.80,d*.34);
        }
        box(wood,x,2.17,z-d*.27,w,.12,d*.35);box(leaf,x,2.07,z-d*.12,w*.93,.18,.09);
        mark(r,"infirmary-canopy-bed");break;
      }
      case "shelf":case "cabinet":
        if(f.kind==="shelf"&&rid==="sala_de_estudo_silencioso"){
          // Convert the existing shelf into a display niche inside exactly
          // its old solid footprint. No formerly valid save point is blocked.
          box(wood,x,.43,z,w,.86,d);box(dark,x,.895,z,w,.07,d);
          box(wood,x,h*.73,z-d*.43,w,h*.47,.08);
          for(const sx of [-1,1])box(wood,x+sx*w*.47,h*.72,z,.12,h*.54,d);
          box(wood,x,h-.06,z,w,.12,d);mark(r,"creature-study-maquette");
        }else if(f.kind==="cabinet"&&kind==="health"){
          box(wood,x,h*.48,z,w,h*.95,d);
          for(const sx of [-1,1]){
            box(ivory,x+sx*w*.24,h*.67,z+d*.49,w*.42,h*.54,.055);
            box(leaf,x+sx*w*.24,h*.67,z+d*.54,.16,.55,.045);
            box(leaf,x+sx*w*.24,h*.67,z+d*.55,.55,.16,.04);
          }
          for(let j=0;j<4;j++)bottle(x-w*.35+j*w*.23,h+.03,z,.39,j%2?leaf:ivory);
          mark(r,"medicine-cabinet");
        }else if(f.kind==="cabinet"&&rid==="laboratorio_de_pocoes"){
          lote8Composition("l8-apothecary-cabinet",potionCabinetParts(f),r);mark(r,"laboratory-bottle-rack");
        }else if(f.kind==="cabinet"&&(kind==="lab"||kind==="minerals")){
          box(wood,x,h*.48,z-d*.36,w,h*.95,.12);
          for(const sx of [-1,1])box(wood,x+sx*w*.47,h*.48,z,.13,h*.95,d);
          for(let row=0;row<3;row++){
            const yy=.12+row*h*.32;box(wood,x,yy,z,w,.095,d);
            for(let j=0;j<4;j++){
              const xx=x-w*.35+j*w*.23;
              if(kind==="minerals"){taper(tones[(row+j)%tones.length],xx,yy+.23,z,.035,.29,.37,5);}
              else bottle(xx,yy+.05,z,.43+.05*((row+j)%3),tones[(row+j)%tones.length]);
            }
          }
          box(wood,x,h,z,w,.14,d);
          mark(r,kind==="minerals"?"mineral-display-cabinet":"laboratory-bottle-rack");
        }else if(kind==="storage"&&rid!=="deposito_ashcombe"){basementComposition("l8-service-racks-barrels-and-linen",basementRackParts(f,i),r,["wooden-service-racks-and-linen"]);mark(r,"storage-shelves");}else if(rid==="deposito_ashcombe"){box(wood,x,h*.48,z,w,h*.95,d);box(dark,x,h*.7,z,w*.86,.05,d*.78);box(leaf,x,h+.12,z,.22,.24,.22);mark(r,"ashcombe-reagent-wall");}else if(["library","mezzanine"].includes(kind)&&f.kind==="shelf"){lote8Composition("l8-library-dense-spines",libraryShelfParts(f,{variant:i}),r);mark(r,"bookcase");}else{shelf(f);mark(r,"bookcase");}
        break;
      case "board":case "rune-board":box(wood,x,h/2,z,w,h,d);box(dark,x,h*.56,z,w*.87,h*.69,d+.04);
        if(rid==="orientacao_academica"||rid==="coordenacao_academica")boardMap(x,h*.55,z+d*.6,w,h,cloth);
        else if(rid.includes("defesa")){for(const sx of [-1,0,1])shield(x+sx*w*.26,h*.61,z+d*.56,w*.18,h*.44,sx===0?wine:cloth);}
        else if(f.kind==="rune-board"){
          for(const sx of [-1,0,1]){box(brass,x+sx*w*.27,h*.63,z+d*.6,.45,.45,.06,Math.PI/4);box(ivory,x+sx*w*.27,h*.63,z+d*.61,.075,.71,.06);}
        }else{
          for(const dx of [-w*.25,0,w*.25]){box(ivory,x+dx,h*.64,z+d*.6,.35,.35,.045,Math.PI/4);box(ivory,x+dx,h*.43,z+d*.6,w*.15,.065,.035);}
        }
        mark(r,"subject-board");break;
      case "dummy":{
        cyl(dark,x,.13,z,w,.26,8);
        // Real supervised stands already have a thick stone support enclosing
        // the original decorative wooden stem. Avoid duplicate concealed geometry.
        if(!(rid==="sala_de_pratica_supervisionada"&&PRACTICE_STATIONS.some(s=>Math.hypot(s.x-x,s.z-z)<.05)))cyl(wood,x,.82,z,.18,1.40,7);
        if(rid==="estacao_portais"){
          box(dark,x,1.22,z,w*.76,1.14,.15);box(brass,x,1.73,z,w*.83,.14,.18);
          for(const sx of [-1,1])box(stone,x+sx*w*.35,1.21,z,.14,1.08,.21);
          box(dark,x,1.19,z+.14,w*.46,.71,.08);
          mark(r,"inert-portal-apparatus");
        }else if(kind==="practice"){
          if(rid==="sala_de_pratica_supervisionada"&&PRACTICE_STATIONS.some(s=>Math.hypot(s.x-x,s.z-z)<.05)){
            // The actual spell vessel rests on a coherent academy pedestal,
            // not on top of a decorative crystal. Footprint/collision unchanged.
            cyl(dark,x,.30,z,w*.87,.16,8);cyl(stone,x,.98,z,w*.61,1.42,8);
            cyl(brass,x,1.64,z,w*.81,.12,10);cyl(wood,x,1.74,z,w*.86,.10,10);
            // The four original brass cores were fully inside the octagonal
            // stone shaft (w=.85, radial maximum < shaft boundary). The
            // exposed brass crown and wooden cap stay unchanged.

          }else{taper(brass,x,1.02,z,.18,w*.51,.44,6);taper(leaf,x,1.43,z,.02,w*.64,.68,5);}
          mark(r,"practice-crystal-stand");
        }else if(kind==="arena"){
          shield(x,1.31,z,w*.75,.91,i%2?wine:cloth);mark(r,"duel-station-shield-stand");
        }else{
          cyl(wood,x,1.38,z+.12,w*.81,.14,10,Math.PI/2);
          cyl(wine,x,1.38,z+.20,w*.66,.07,10,Math.PI/2);
          cyl(ivory,x,1.38,z+.25,w*.33,.06,10,Math.PI/2);
          cyl(dark,x,1.38,z+.29,w*.13,.045,8,Math.PI/2);
          box(wood,x,1.03,z,w*.90,.14,.22);if(rid==="patio_de_treinamento"&&i===0)disciplineComposition("defense-target",f,r);mark(r,"training-bullseye");
        }
        break;
      }
      case "block":case "crate":{
        if(kind==="storage"&&f.kind==="crate"){basementComposition("l8-storage-cargo-"+i,basementCrateParts(f,i),r,["stacked-storage-crates"]);break;}
        box(wood,x,h*.32,z,w,h*.64,d);box(dark,x,h*.62,z,w*.94,.12,d*.94);
        box(wood,x,h*.78,z,w*.79,h*.36,d*.78);
        for(const side of [-1,1])box(brass,x+side*w*.37,h*.32,z,.08,h*.50,d*.94);
        mark(r,f.kind==="block"?"obstacle-stack":"stacked-storage-crates");break;
      }
      case "ring":{
        const tint=kind==="arena"?wine:kind==="practice"?cloth:dark;
        cyl(brass,x,.034,z,w,.035,24);cyl(tint,x,.056,z,w*.89,.021,24);
        cyl(brass,x,.071,z,w*.29,.018,12);
        const n=kind==="seal"?8:kind==="observatory"?4:kind==="arena"?4:6;
        for(let j=0;j<n;j++){
          const a=j*Math.PI*2/n,rad=w*.31;
          box(kind==="seal"?ivory:brass,x+Math.sin(a)*rad,.093,z+Math.cos(a)*rad,w*.075,.018,w*.20,0,a);
        }
        mark(r,kind==="seal"?"eightfold-seal-inlay":kind==="observatory"?"celestial-compass":"discipline-practice-inlay");break;
      }
      case "telescope":{
        cyl(dark,x,.13,z,w*.92,.26,10);
        if(i===1||rid==="camara_instrumentos"){
          armillary(x,.25,z,Math.min(w,d)*.83,id==="academic-floor-8"&&rid==="observatorio_da_torre_norte"&&!r.locked);mark(r,"observatory-orrery");
        }else{
          for(const side of [-1,1])box(wood,x+side*w*.18,.67,z,.13,1.11,.19,-side*.35);
          box(dark,x,1.21,z,.46,.24,.45);
          const angle=Math.PI*.34;
          cyl(brass,x,1.64,z,.48,1.40,12,0,-angle);
          cyl(dark,x,1.64,z,.43,1.19,12,0,-angle);
          cyl(brass,x+.52,1.90,z,.58,.16,12,0,-angle);
          cyl(cloth,x+.60,1.94,z,.46,.10,12,0,-angle);
          cyl(ivory,x-.52,1.39,z,.23,.17,8,0,-angle);
          mark(r,"mounted-brass-telescope");
        }
        break;
      }
      case "hearth":{
        if(kind==="kitchen"){basementComposition("l8-arched-stone-hearth",basementHearthParts(f),r,["hearth-tool-rack","stone-kitchen-hearth"]);break;}
        break;
      }
      case "gear":{
        box(wood,x,1.44,z,w*.97,2.88,d*.86);
        const main=w*.59,yy=1.70;
        cyl(brass,x,yy,z+d*.36,main,.20,16,Math.PI/2);
        for(let j=0;j<12;j++){const a=j*Math.PI/6;box(brass,x+Math.cos(a)*main*.52,yy+Math.sin(a)*main*.52,z+d*.36,.17,.31,.22,a);}
        cyl(dark,x,yy,z+d*.47,main*.80,.08,16,Math.PI/2);
        cyl(ivory,x,yy,z+d*.51,main*.58,.06,16,Math.PI/2);
        box(dark,x,yy+.31,z+d*.56,.10,.69,.08,-.28);box(dark,x+.24,yy,z+d*.56,.59,.10,.08,-.20);
        for(const sx of [-1,1]){cyl(brass,x+sx*w*.37,.63,z+d*.41,w*.18,.16,10,Math.PI/2);cyl(dark,x+sx*w*.37,.63,z+d*.50,w*.10,.10,8,Math.PI/2);}
        detail(r,"engraved-clock-hour-marks",()=>{for(let j=0;j<12;j++){
          const a=j*Math.PI/6;foil(dark,x+Math.sin(a)*main*.237,yy+Math.cos(a)*main*.237,z+d*.51+.034,.055,.14,0,0,-a);
        }});
        mark(r,rid==="cupula_relogio"?"clock-crown-mechanism":"clock-face-and-gears");break;
      }
      case "rail":{
        box(wood,x,h*.92,z,w,.14,.16);
        for(let j=0;j<5;j++){const xx=x-w*.46+j*w*.23;box(brass,xx,h*.46,z,.10,h*.84,.09);}
        if(kind==="landing"){box(cloth,x,h*.53,z,w*.62,h*.49,.07);box(brass,x,h*.52,z+.05,.31,.31,.035,Math.PI/4);}
        mark(r,kind==="landing"?"tower-balustrade":"library-rail");break;
      }
      case "pedestal":{
        box(dark,x,.18,z,w,.36,d);box(stone,x,.62,z,w*.78,.61,d*.78);
        box(brass,x,.96,z,w*.92,.12,d*.89);
        if(rid==="altar_dos_oito_selos"){
          box(stone,x,1.12,z,w*.92,.22,d*.89);
          // Eight inert, unlit empty seal sockets; no progress simulation.
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4,xx=x+Math.sin(a)*w*.31,zz=z+Math.cos(a)*d*.31;
            cyl(brass,xx,1.27,zz,.32,.08,8);cyl(dark,xx,1.32,zz,.22,.055,8);
          }
          box(dark,x,1.27,z,.40,.09,.40,0,Math.PI/4);mark(r,"eight-empty-seal-sockets");
        }else{
          taper(stone,x,1.26,z,w*.62,w*.80,.40,6);
          cyl(brass,x,1.52,z,.72,.15,8);cyl(dark,x,1.62,z,.59,.09,8);
          box(ivory,x,1.86,z,.38,.48,.27,Math.PI/4);mark(r,"first-light-ritual-plinth");
        }
        break;
      }
    }
  }
  // The empty tower/contrafort vestibules get distinctive large artwork
  // attached to their existing rear wall and a flat compass mosaic. It is
  // not an actionable gate, switch, NPC, or newly invented permission.
  for(const r of p.rooms){
    if(r.kind==="detention")continue;
    rearAccents(r);
    if(id==="academic-basement"&&["kitchen","storage"].includes(r.kind))basementComposition("l8-basement-stone-arch-reliefs",basementWallParts(r),r);
    if(r.kind==="landing"){
      const z=r.minZ+.12,w=r.maxX-r.minX;
      const tint=r.id.includes("sul")?wine:r.id.includes("norte")?cloth:r.id.includes("relogio")?dark:leaf;
      box(stone,r.x,1.05,z,Math.min(w*.42,5.8),2.10,.23);
      box(tint,r.x,1.35,z+.15,Math.min(w*.26,3.9),1.22,.055);
      if(r.id.includes("relogio")){
        cyl(brass,r.x,1.35,z+.20,1.26,.095,12,Math.PI/2);
        cyl(dark,r.x,1.35,z+.26,.95,.085,12,Math.PI/2);
        box(ivory,r.x,1.55,z+.32,.07,.46,.04,-.30);box(ivory,r.x+.17,1.35,z+.32,.37,.07,.04);
      }else if(r.id.includes("norte")||r.id.includes("fundadores")){
        for(const a of [0,Math.PI/4,Math.PI/2,Math.PI*.75])box(brass,r.x,1.35,z+.20,1.35,.08,.045,a);
        box(ivory,r.x,1.35,z+.25,.37,.37,.045,Math.PI/4);
      }else if(r.id.includes("sul")||r.id.includes("protegido")){
        for(const sx of [-1,0,1])box(brass,r.x+sx*.42,1.35,z+.20,.32,.74,.045,Math.PI/4);
      }else{
        box(brass,r.x,1.35,z+.20,.91,.91,.065,Math.PI/4);
        box(ivory,r.x,1.35,z+.25,.38,.38,.045,Math.PI/4);
      }
      const radius=Math.min(w*.17,2.30);
      cyl(slate,r.x,.042,r.z,radius*2,.032,16);
      for(let j=0;j<8;j++){const a=j*Math.PI/4;box(j%2?brass:ivory,r.x+Math.sin(a)*radius*.61,.069,r.z+Math.cos(a)*radius*.61,.13,.025,radius*.56,0,a);}
      mark(r,"tower-wayfinding-mural");
    }else if(r.kind==="seal"){
      const z=r.minZ+.14;
      // A restrained monumental wall shrine behind the actual collider.
      for(const side of [-1,1]){box(stone,r.x+side*2.18,1.22,z,.53,2.44,.26);box(warm,r.x+side*2.18,2.43,z,.73,.17,.32);}
      box(dark,r.x,1.27,z,3.64,2.48,.16);
      if(r.id==="altar_dos_oito_selos"){
        for(let j=0;j<8;j++){const a=j*Math.PI/4;box(brass,r.x+Math.cos(a)*.86,1.33+Math.sin(a)*.86,z+.12,.28,.28,.05,Math.PI/4);}
        box(dark,r.x,1.33,z+.17,.51,.51,.04,Math.PI/4);
      }else{
        box(ivory,r.x,1.36,z+.13,.85,.85,.055,Math.PI/4);
        for(const a of [0,Math.PI/4,Math.PI/2,Math.PI*.75])box(brass,r.x,1.36,z+.18,1.69,.07,.045,a);
      }
      mark(r,"ritual-backdrop");
    }
  }
  const atelier=p.rooms.find(r=>r.id===ATELIER_ID&&!r.locked);
  if(atelier)for(const composition of atelierWallParts(atelier).filter(g=>g.range==="low"))detail(atelier,composition.id,()=>{
    for(const a of composition.parts)box(disciplinePalette[a.mat],a.x,a.y,a.z,a.w,a.h,a.d,a.rz,a.ry);
  });
  // Subject-specific room enrichment is merged into existing materials.
  // Year-two rooms remain sealed: this art creates no doors, actors or skills.
  const densityArt=academicDensityArt(p);
  for(const entry of densityArt){
    const r=p.rooms.find(r=>r.id===entry.id);
    for(const g of entry.groups)detail(r,"density-"+g.id,()=>{for(const a of g.parts){
      const m=disciplinePalette[a.mat];
      if(a.shape==="face"){
        // All new planes are surface inlays, not two-sided hanging signs.
        // Default flat folio normal is upward; wall face points into the room.
        const q=panel(m,a.x,a.y,a.z,a.w,a.h,Math.abs(a.ry)>1?Mesh.BACKSIDE:Mesh.FRONTSIDE);q.rotation.set(a.rx,a.ry,a.rz);
      }
      else box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz,a.ry,a.rx);
    }});
  }
  const roomDensity=Object.fromEntries(densityArt.map(a=>[a.id,{baselineFixtureAnchors:a.baselineFixtureAnchors,addedCompositions:a.groups.length,addedBooks:a.books,locked:a.locked,targetFixturePlusArt:a.baselineFixtureAnchors+a.groups.length}]));
  const hiddenContactTriangles=stripCoveredBoxContacts(contactBoxes);
  const batches=[],cutawayBatches=[];
  function merge(m,parts,cutaway=false){
    if(!parts.length)return;
    const batch=Mesh.MergeMeshes(parts,true,true);
    batch.name=id+" • "+m.name+(cutaway?" • corte":"");
    batch.material=m;batch.parent=root;batch.isPickable=false;batch.checkCollisions=false;
    batch.freezeWorldMatrix();batches.push(batch);if(cutaway)cutawayBatches.push(batch);
  }
  // Cloth/wine/leaf share exactly one weave texture. Vertex tint preserves
  // their colors and frees two batches for the camera-facing cutaway.
  const wovenParts=[...wovenMaterials].flatMap(m=>groups.get(m));
  const woven=new StandardMaterial(id+"-tecido-unificado",scene);
  woven.diffuseColor=Color3.White();woven.specularColor=new Color3(.11,.10,.09);woven.specularPower=36;
  woven.diffuseTexture=cloth.diffuseTexture;
  for(const part of wovenParts)part.material=woven;
  for(const m of wovenMaterials){groups.delete(m);m.dispose(false,false);}
  groups.set(woven,wovenParts);
  // Preserve the existing 11-batch limit on the magic floor: untextured
  // matte pigments share identical specular settings. Retain the original
  // separately lit flagstone materials; their tones are visually important.
  if(id==="academic-floor-4"){
    const combine=(name,list,texture=null)=>{
      const parts=list.flatMap(m=>groups.get(m)||[]);if(!parts.length)return;
      const shared=new StandardMaterial(id+"-"+name,scene);shared.diffuseColor=Color3.White();
      shared.specularColor=new Color3(.11,.10,.09);shared.specularPower=36;shared.diffuseTexture=texture;
      for(const m of list){for(const part of groups.get(m)||[]){vertexTint(part,m);part.material=shared;}groups.delete(m);m.dispose(false,false);}
      groups.set(shared,parts);
    };
    combine("matte-pigment-shared",[dark,brass,ivory],woven.diffuseTexture);
  }
  for(const [m,parts] of groups){
    // Stone is also shared by the upper shell, so don't dispose it early.
    if(!parts.length&&m!==stone){m.dispose(false,false);continue;}
    merge(m,parts);
  }
  merge(stone,cutawayStone,true);
  if(cutawayPigment.length){
    const pigment=new StandardMaterial(id+"-cantaria-pigmentada",scene);
    pigment.diffuseColor=Color3.White();pigment.specularColor=new Color3(.11,.10,.09);pigment.specularPower=36;
    for(const part of cutawayPigment)part.material=pigment;
    groups.set(pigment,[]);merge(pigment,cutawayPigment,true);
  }
  for(const m of groups.keys())if(!m.isDisposed)m.freeze();
  // Ambient meshes are actual counted batches, never excluded from the gate.
  batches.push(...ambientObjects.meshes);if(formSpecimen)batches.push(formSpecimen.mesh);
  // A north-facing view uses an architectural section rather than opaque
  // tall backdrop. Camera/control state remains untouched. Normal south
  // view keeps the entire monumental shell; the low wall always remains.
  const fundamental=mountFundamental(scene,root,p.fundamental);
  const vaults=mountAcademicVaults(scene,root,p,{texture:stone.diffuseTexture,neutralUV:ashlarNeutralUV});
  const magicEnvelope=id==="academic-floor-4"?mountMagicClassroomEnvelope(scene,root,p):null;
  const potionEnvelope=id==="academic-floor-5"?mountPotionLabEnvelope(scene,root,p):null;
  if(potionEnvelope)batches.push(...potionEnvelope.meshes);
  if(magicEnvelope)batches.push(...magicEnvelope.meshes);
  const basementEnvelope=id==="academic-basement"?mountBasementEnvelope(scene,root,p,stone.diffuseTexture):null;
  if(basementEnvelope)batches.push(...basementEnvelope.meshes);
  let cutaway=false,forbiddenIsolated=false;
  function updateCutaway(camera=scene.activeCamera){
    magicEnvelope?.update(camera);potionEnvelope?.update(camera);
    basementEnvelope?.update(camera);
    if(!cutawayBatches.length||!camera?.position||!camera?.target)return;
    // An orthographic camera at the -3m lower annex must not be occluded
    // by the main library's higher floor, gallery and front wall. Geometry
    // and collision remain intact; only original render batches are hidden.
    const isolate=!!p.forbidden&&camera.mode===1&&camera.target.z<p.forbidden.lower+.7;
    if(isolate!==forbiddenIsolated){forbiddenIsolated=isolate;for(const batch of batches)batch.setEnabled(!isolate);if(!isolate){cutaway=false;for(const batch of cutawayBatches)batch.setEnabled(true);}}
    if(isolate)return;
    const hide=(camera.mode===1||camera.radius>5.8)&&camera.position.z<camera.target.z-.5;
    if(hide===cutaway)return;cutaway=hide;
    for(const batch of cutawayBatches)batch.setEnabled(!hide);
  }
  const viewObserver=cutawayBatches.length||magicEnvelope||basementEnvelope||potionEnvelope?scene.onBeforeRenderObservable.add(()=>updateCutaway()):null;
  let disposed=false;const stats={id,shelfObjects,hiddenContactTriangles,hiddenFloorCapTriangles,roomDensity,rooms:p.rooms.length,batches:batches.length,triangles:batches.reduce((n,m)=>n+m.getTotalIndices()/3,0),surfaceTextures:textures.length,surfaceTextureBytes:Math.ceil(textures.length*128*128*4*4/3),cutawayBatches:cutawayBatches.length,roomDetailCompositions:detailByRoom,roomSetPieces:Object.fromEntries(Object.entries(artByRoom).map(([room,kinds])=>[room,[...kinds]]))};
  return {id,root,fundamental,plan:p,actors:p.actors,stats,transfigurationLab:formSpecimen?{...formSpecimen,layout:formLayout,actors:formLayout.actors}:null,ambientStatus:()=>ambient.snapshot(),magicEnvelopeStatus:()=>magicEnvelope?.snapshot()??null,potionEnvelopeStatus:()=>potionEnvelope?.snapshot()??null,basementEnvelopeStatus:()=>basementEnvelope?.snapshot()??null,updateView(position){fundamental?.update(position,performance.now());vaults?.update(scene.activeCamera);updateCutaway();const now=performance.now();if(position&&(ambientObjects.meshes.length||formSpecimen))ambient.update(position,now*.001,scene.activeCamera);formSpecimen?.update(now);},dispose(){if(disposed)return {disposed:true,remainingChildren:0};const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;if(viewObserver)scene.onBeforeRenderObservable.remove(viewObserver);ambient.dispose();formSpecimen?.dispose();ambientObjects.dispose();fundamental?.dispose();vaults?.dispose();magicEnvelope?.dispose();basementEnvelope?.dispose();potionEnvelope?.dispose();root.dispose(false,false);for(const m of groups.keys())if(!m.isDisposed)m.dispose(false,false);groups.clear();for(const texture of textures)texture.dispose();textures.length=0;return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
