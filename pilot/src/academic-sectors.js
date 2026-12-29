// Original modular castle architecture. Only an authorized sector is constructed.
// The existing ground floor remains the first of eight main levels. All positions
// here are coordinates local to the lazily loaded sector; stairs are transitions.
import {Color3,Mesh,MeshBuilder,RawTexture,StandardMaterial,Texture,TransformNode,VertexBuffer} from "@babylonjs/core";
const R=(id,label,kind,year=1,extra={})=>Object.freeze({id,label,kind,year,...extra});
const F=(id,label,floor,rooms,extra={})=>Object.freeze({id,label,floor,rooms:Object.freeze(rooms),...extra});
const ID=n=>"academic-floor-"+n;
const stairsLabel="Escadaria · circulação";
export const academicSectors=Object.freeze([
  F(ID(2),"2º nível · Vida acadêmica e convivência",2,[
    R("orientacao_academica","Orientação Acadêmica","guidance"),R("sala_dos_professores","Sala dos Professores","staff",1,{permission:true}),
    R("enfermaria","Enfermaria","health"),R("coordenacao_academica","Coordenação Acadêmica","guidance"),
    R("grande_salao_e_refeitorio","Grande Salão e Refeitório","banquet",1,{wide:true})],{arrivalAccess:true}),
  F(ID(3),"3º nível · Combate e treinamento",3,[
    R("sala_de_defesa","Sala de Defesa","classroom"),R("sala_de_defesa_teorica","Sala de Defesa Teórica","classroom"),
    R("patio_de_treinamento","Pátio de Treinamento","training"),R("circuito_de_obstaculos","Circuito de Obstáculos","obstacles",2),
    R("arena_de_duelos","Arena de Duelos","arena",2,{wide:true})]),
  F(ID(4),"4º nível · Magia e encantamentos",4,[
    R("sala_de_magia_i","Sala de Magia I","classroom"),R("sala_de_demonstracoes","Sala de Demonstrações","demonstration"),
    R("sala_de_pratica_supervisionada","Sala de Prática Supervisionada","practice"),R("sala_de_magia_ii","Sala de Magia II","classroom",2),
    R("sala_de_encantamentos","Sala de Encantamentos","runes",2),R("sala_de_transfiguracao","Sala de Transfiguração","demonstration",2)]),
  F(ID(5),"5º nível · Alquimia e ciências naturais",5,[
    R("laboratorio_de_pocoes","Laboratório de Poções","lab"),R("observatorio_de_criaturas","Observatório de Criaturas","study",2),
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
  const s=academicById(sectorId),r=s?.rooms.find(r=>r.id===roomId);
  if(!r||!canAccessAcademicSector(sectorId,state)||r.restricted||restrictedNow(state,roomId))return false; // protected archive has no public route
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
const MESSAGE={guidance:"A orientação acadêmica reúne avisos, responsáveis e registros do estudante. Fale com a equipe quando as atividades escolares estiverem disponíveis.",staff:"Espaço reservado aos professores e à preparação das aulas.",health:"Enfermaria • Leitos e materiais de apoio. Nenhum procedimento está disponível nesta etapa.",banquet:"O grande salão serve às refeições e aos atos coletivos das casas. As mesas e o caminho central permanecem livres para circulação.",classroom:"Sala de aula • Bancadas, quadro e espaço de demonstração. As lições jogáveis seguem o currículo da Academia.",demonstration:"Demonstrações acadêmicas • Área de observação e exercícios supervisionados quando o professor os autorizar.",practice:"Área de prática supervisionada. Os desafios mágicos serão liberados pela orientação do professor.",training:"Espaço de treinamento e preparação; as provas e exercícios dependem de autorização docente.",obstacles:"Circuito de obstáculos • Observe o percurso e as marcas do chão.",arena:"Arena de Duelos • As disputas dependem de supervisão acadêmica; não há combate livre nesta sala.",lab:"Laboratório • Bancadas, frascos e registros de estudo. Não recolha materiais nem realize experiências sem a aula correspondente.",minerals:"Minerais e cristais • Vitrines de observação e cadernos acadêmicos.",study:"Espaço de leitura e investigação. As atividades correspondentes dependem do currículo.",archive:"Arquivo de consulta controlada. Os registros protegidos continuam inacessíveis sem autorização.",library:"Biblioteca Central • Estantes, mesas de leitura e acesso ao mezanino quando autorizado.",mezzanine:"Mezanino • Galeria de leitura com guarda-corpos e acesso pela escadaria.",runes:"Ateliê arcano • Diagramas e estudos visuais silenciosos; exercícios e técnicas dependem da disciplina.",observatory:"Observação celeste • Instrumentos e cartas para contemplação; as atividades práticas dependem das lições.",kitchen:"Cozinha Central • Área de serviço da Academia. Não oferece atividades interativas de preparo de alimentos.",storage:"Depósitos autorizados • Estantes de materiais e rotas de serviço.",seal:"O selo permanece protegido pela narrativa. Ver o recinto não ativa o mecanismo.",landing:"Patamar de circulação. As demais rotas são abertas apenas com a autorização correspondente.",clock:"Torre do Relógio • Engrenagens e manutenção arquitetônica. Os mecanismos históricos exigem autorização."};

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
const layoutCache=new Map();
function fingerprint(id,state){return JSON.stringify([id,academicArrivalComplete(state),year(state),mastered(state),[...perms(state)].filter(s=>typeof s==="string").sort(),[...permanent(state)].filter(s=>typeof s==="string").sort(),[...(Array.isArray(state?.temporaryRestrictions)?state.temporaryRestrictions:[])].sort(),[...(Array.isArray(state?.seals)?state.seals:[])].sort()]);}
export function academicPlan(id,state={}){
  const def=academicById(id);if(!def)return null;
  const key=fingerprint(id,state);if(layoutCache.has(key))return layoutCache.get(key);
  const half=def.compact?12.4:20.4,hallHalf=3.9,depth=def.compact?10.8:13.2;
  const sideRooms=def.rooms.filter(r=>!r.wide),wideRoom=def.rooms.find(r=>r.wide),rows=Math.ceil(sideRooms.length/2);
  const corridorEnd=-2-rows*depth,wideDepth=wideRoom?(def.compact?13.0:18.0):0;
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
    const room={...r,side,wide,minX:a,maxX:b,minZ,maxZ,x:(a+b)/2,z:(minZ+maxZ)/2,locked:!canAccessAcademicRoom(id,r.id,state)};
    rooms.push(room);
    walkable.push(rect(a-(wide?0:side>0?.85:0),b+(wide?0:side<0?.85:0),minZ,maxZ+(wide?.85:0)));
    const doorWidth=wide?5.6:3.05;
    if(wide){
      const doorZ=maxZ;addWall(-half,room.z,.34,maxZ-minZ);addWall(half,room.z,.34,maxZ-minZ);addWall(0,minZ,2*half+.34,.34);
      addWall((-half-doorWidth/2)/2,doorZ,half-doorWidth/2,.36);addWall((half+doorWidth/2)/2,doorZ,half-doorWidth/2,.36);
      doors.push({roomId:r.id,locked:room.locked,axis:"z",x:0,z:doorZ,width:doorWidth});
      if(room.locked)obstacles.push({...boxRect(0,doorZ,doorWidth,.42),id:"locked-"+r.id});
      actor("academic-door-"+r.id,r.label,0,doorZ+1.25,{kind:"door",roomId:r.id,locked:room.locked,message:academicLockReason(id,r.id,state)||("Entrada de "+r.label)});
    }else{
      const doorX=side*hallHalf;const outer=side*half;addWall(outer,room.z,.34,maxZ-minZ);
      addWall(room.x,minZ,half-hallHalf+.34,.34);addWall(room.x,maxZ,half-hallHalf+.34,.34);
      const len=(maxZ-minZ-doorWidth)/2;addWall(doorX,minZ+len/2,.36,len);addWall(doorX,maxZ-len/2,.36,len);
      doors.push({roomId:r.id,locked:room.locked,axis:"x",x:doorX,z:room.z,width:doorWidth});
      if(room.locked)obstacles.push({...boxRect(doorX,room.z,.42,doorWidth),id:"locked-"+r.id});
      actor("academic-door-"+r.id,r.label,side*(hallHalf-1.2),room.z,{kind:"door",roomId:r.id,locked:room.locked,message:academicLockReason(id,r.id,state)||("Entrada de "+r.label)});
    }
    const roomProps=furnishings(room);props.push(...roomProps);
    for(const p of roomProps)if(p.solid)obstacles.push({...boxRect(p.x,p.z,p.w,p.d),id:p.kind+"-"+r.id});
    if(!room.locked){
      // Every room has an explicit interaction anchor on the clear central axis.
      actor("academic-info-"+r.id,r.label,room.x,room.z,{kind:"info",roomId:r.id,message:MESSAGE[room.kind],radius:1.9});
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
  if(wideRoom)addRoom(wideRoom,0,north,corridorEnd,true);
  else addWall(0,corridorEnd-.05,2*hallHalf+.34,.34);
  const bounds=rect(-half-.6,half+.6,north-.6,8.15);
  const result={id,definition:def,accessible:available,bounds,walkable,obstacles,walls,doors,rooms,props,anchors,actors,entry};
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
  const p=academicPlan(id,state);if(!p?.accessible)throw new Error("Setor acadêmico não autorizado: "+String(id));
  const root=new TransformNode(p.definition.label,scene),groups=new Map();
  function finish(name,hex,glow=0){const m=new StandardMaterial(id+"-"+name,scene);const c=Color3.FromHexString(hex);m.diffuseColor=c;m.specularColor=new Color3(.11,.10,.09);m.specularPower=36;if(glow)m.emissiveColor=c.scale(glow);groups.set(m,[]);return m;}
  const stone=finish("cantaria","#89948f"),slate=finish("ardosia","#4b646a"),warm=finish("piso","#b0a48e"),dark=finish("sombra","#374854"),wood=finish("nogueira","#76563e"),brass=finish("latao","#aa874d"),cloth=finish("veludo","#315f6b"),ivory=finish("pergaminho","#d9c9ad"),wine=finish("vinho","#754955"),leaf=finish("folha","#59817d"),glow=finish("luz-dourada","#dbaf63",.22);
  const tones=[wine,cloth,leaf,brass,ivory];
  // A small authored, seamless material kit. Raw pixels are generated once per
  // lazy sector, no browser canvas, remote download, or extra draw calls.
  const textures=[],physicalUV=new Map(),cutawayStone=[],cutawayPigment=[];
  const wovenMaterials=new Set([cloth,wine,leaf]);
  let backdrop=false;
  function surface(name,kind,materials,scale){
    const size=128,pixels=new Uint8Array(size*size*4);
    const hash=(x,y)=>{let n=Math.imul(x+41,0x45d9f3b)^Math.imul(y+73,0x119de1f3);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295;};
    const fract=v=>v-Math.floor(v);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=y/size,noise=hash(x,y)-.5;
      let shade=.94;
      if(kind==="ashlar"||kind==="flagstone"){
        const isStone=kind==="ashlar",rows=isStone?5:3,cols=isStone?4:3;
        const row=Math.floor(v*rows),offset=isStone?(row%2)*.5:0;
        const xx=u*cols+offset,yy=v*rows,tx=fract(xx),ty=fract(yy);
        const edge=Math.min(tx,1-tx,ty,1-ty),cell=hash(Math.floor(xx)%cols,row)-.5;
        const mottling=Math.sin(u*Math.PI*8+Math.cos(v*Math.PI*6))*Math.sin(v*Math.PI*8)*.055;
        shade=edge<.018?.50:edge<.044?.72:edge<.067?.99:.89+cell*.15+mottling+noise*.07;
        if(ty<.09&&edge>=.067)shade+=.04;
      }else if(kind==="oak"){
        const board=Math.floor(u*6),tx=fract(u*6),edge=Math.min(tx,1-tx);
        const grain=Math.sin((u*48+Math.sin(v*Math.PI*4)*.23)*Math.PI*2)*.035;
        shade=edge<.025?.55:edge<.055?.76:.89+(hash(board,1)-.5)*.16+grain+noise*.055;
        if(Math.abs(v-.5)<.008&&board%2===0)shade*=.80;
      }else{
        // Fine neutral fibres are intentionally subdued by mipmaps; tint
        // colors remain the original Aurora house/discipline palette.
        shade=.94+((x+y)%4<2?.035:-.035)+noise*.04;
      }
      const i=(y*size+x)*4,k=Math.round(Math.max(0,Math.min(1,shade))*255);
      pixels[i]=pixels[i+1]=pixels[i+2]=k;pixels[i+3]=255;
    }
    const texture=RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
    texture.name=id+"-surface-"+name;texture.wrapU=texture.wrapV=Texture.WRAP_ADDRESSMODE;
    texture.anisotropicFilteringLevel=2;textures.push(texture);
    for(const material of materials){material.diffuseTexture=texture;physicalUV.set(material,scale);}
  }
  surface("ashlar","ashlar",[stone],.62);
  surface("flagstone","flagstone",[slate,warm],.46);
  surface("oak","oak",[wood],.54);
  surface("woven","woven",[cloth,wine,leaf],1.5);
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
    for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}
    mesh.setVerticesData(VertexBuffer.ColorKind,rgba,false);
  }
  function collect(o,m,y,h){
    if(backdrop&&y+h*.5>1.50){
      if(m===stone){cutawayStone.push(o);}
      else{vertexTint(o,m);cutawayPigment.push(o);}
    }else{
      if(wovenMaterials.has(m))vertexTint(o,m);
      groups.get(m).push(o);
    }
  }
  function box(m,x,y,z,w,h,d,rz=0,ry=0,rx=0){const o=MeshBuilder.CreateBox("elemento",{width:w,height:h,depth:d},scene);scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.material=m;collect(o,m,y,h);return o;}
  function cyl(m,x,y,z,d,h,tess=8,rx=0,rz=0){const o=MeshBuilder.CreateCylinder("elemento",{diameter:d,height:h,tessellation:tess},scene);scaledUV(o,m,x,y,z);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.material=m;collect(o,m,y,h);return o;}
  function slab(m,r,y,h){box(m,(r.minX+r.maxX)/2,y,(r.minZ+r.maxZ)/2,r.maxX-r.minX,h,r.maxZ-r.minZ);}
  // Hall slabs and decorative mosaic border. Cutaway walls preserve the mobile 3/4 view.
  for(const r of p.walkable)slab(slate,r,-.19,.38);
  for(const r of p.rooms)slab(r.kind==="library"||r.kind==="archive"||r.kind==="mezzanine"?wood:r.kind==="lab"||r.kind==="health"?stone:warm,r,.013,.025);
  const hall=p.walkable[0];for(const side of [-1,1])box(brass,side*2.95,.028,(hall.minZ+hall.maxZ)/2,.07,.025,hall.maxZ-hall.minZ);
  for(let z=hall.minZ+1;z<hall.maxZ-1;z+=3.4)box(dark,0,.032,z,.72,.026,.72,0,Math.PI/4);
  for(const w of p.walls){
    const balconyEdge=p.definition.id==="academic-library-mezzanine"&&w.z===p.rooms[0].minZ;
    const h=balconyEdge?.35:w.h;
    box(stone,w.x,h/2,w.z,w.w,h,w.d);box(dark,w.x,.08,w.z,w.w+.05,.15,w.d+.05);box(warm,w.x,h+.06,w.z,w.w+.06,.12,w.d+.06);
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
      band(m,r.x+sign*w/2,r.z,.12,d,y);band(m,r.x,r.z+sign*d/2,w,.12,y);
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
    if(r.kind==="mezzanine")continue;
    border(r,dark,.73);border(r,brass,.91,.065);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      medallion(r.x+sx*((r.maxX-r.minX)*.5-1.16),r.z+sz*((r.maxZ-r.minZ)*.5-1.16),.58,slate,.076);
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
    const w=r.maxX-r.minX,d=r.maxZ-r.minZ,north=r.minZ-.01;
    if(r.kind==="banquet"){
      // Principal facing is the outer north wall, so the near cutaway
      // remains low and the walking space is visible from the normal camera.
      backdrop=true;
      box(stone,r.x,2.95,north,w,2.9,.30);
      box(dark,r.x,4.46,north,w,.20,.34);
      box(warm,r.x,4.58,north,w,.16,.47);
      for(const dx of [-.38,-.19,0,.19,.38]){
        lancet(r.x+w*dx,north+.20,2.55,2.95,1.30);
      }
      for(const dx of [-.47,-.285,-.095,.095,.285,.47])buttress(r.x+w*dx,north+.14,4.50);
      // Three original house-color pennants above the ceremonial dais.
      for(const [dx,m] of [[-.12,brass],[0,cloth],[.12,leaf]])pennant(r.x+w*dx,2.5,north+.44,m,1.37,2.1);
      backdrop=false;
      // Four aisle carpets frame the actual four table/bench colliders.
      for(const side of [-1,1])for(const dx of [w*.18,w*.36]){
        band(dark,r.x+side*dx,r.z,3.45,d*.80,.045);
        band(wine,r.x+side*dx,r.z,3.15,d*.76,.063);
        for(const edge of [-1,1])band(brass,r.x+side*dx+edge*1.49,r.z,.08,d*.76,.079);
      }
      band(wine,r.x,r.z,4.65,d*.88);for(const side of [-1,1])band(brass,r.x+side*2.18,r.z,.1,d*.88,.066);
      for(const side of [-1,1])for(let n=0;n<8;n++)band(slate,r.x+side*w*.12,r.minZ+1.8+n*(d-3.6)/7,.55,.55);
      cyl(brass,r.x,.069,r.z,2.5,.025,16);cyl(wine,r.x,.086,r.z,2.24,.02,16);
      box(brass,r.x,.105,r.z,.68,.022,.68,0,Math.PI/4);
    }else if(r.kind==="library"){
      // Decorative gallery above the ground-level walk mesh. Existing
      // mezzanine remains a separately loaded, authorized stair transition.
      backdrop=true;
      box(stone,r.x,3.2,north,w,3.4,.30);
      for(const side of [-1,1]){
        // The upper walkway is carried by the existing exterior wall and
        // visible, overhead timber ribs; no columns project into navigation.
        for(const dz of [-d*.33,0,d*.33]){
          const x=r.x+side*(w*.5-.13),zz=r.z+dz;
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
          for(let j=0;j<6;j++)box(tones[(i+j)%tones.length],x+span*.83*(j/5-.5),y+.23,north+.27,span*.11,.29+.075*((i+j)%3),.20);
        }
        box(brass,x,2.56,north+.20,span,.08,.31);
      }
      box(wood,r.x,3.04,north+.93,w-.6,.26,1.56);
      box(brass,r.x,4.09,north+1.69,w-.64,.12,.12);
      for(let n=0;n<30;n++)box(brass,r.minX+.55+n*(w-1.1)/29,3.58,north+1.69,.08,.96,.08);
      for(const side of [-1,1]){
        const x=r.x+side*w*.445;
        box(wood,x,3.04,r.z,w*.09,.26,d*.88);
        box(brass,x-side*w*.042,4.09,r.z,.12,.12,d*.88);
        for(let n=0;n<14;n++)box(brass,x-side*w*.042,3.58,r.minZ+1+n*(d-2)/13,.08,.96,.08);
      }
      backdrop=false;
      band(cloth,r.x,r.z,5.6,d*.83);for(const side of [-1,1])band(brass,r.x+side*2.66,r.z,.08,d*.83,.065);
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
      band(cloth,r.x,r.z,4.7,d*.80);for(const side of [-1,1])band(brass,r.x+side*2.23,r.z,.08,d*.80,.065);
    }else if(!r.locked){
      // Floor inlays give each academic discipline a distinct, readable
      // palette/silhouette without occupying any navigable space.
      const tint={classroom:cloth,demonstration:wine,lab:leaf,health:leaf,guidance:wine,study:cloth,runes:wine,observatory:dark,kitchen:wood,clock:dark}[r.kind];
      if(tint){band(tint,r.x,r.z,Math.min(4.2,w*.27),d*.64);
        for(const side of [-1,1])band(brass,r.x+side*Math.min(2.0,w*.12),r.z,.055,d*.64,.067);}
      if(["classroom","demonstration","runes","guidance","health","lab"].includes(r.kind)){
        // High pilasters only on the wall's own footprint, no new obstacles.
        for(const sign of [-1,1]){
          const x=r.x+sign*w*.34;pilaster(x,north+.02,2.12);
          lancet(x,north+.19,1.08,1.18,1.12);
        }
      }
      if(["classroom","demonstration","runes"].includes(r.kind)){
        const y=.076; const x=r.x,z=r.z;
        for(const a of [0,Math.PI/4,Math.PI/2,3*Math.PI/4])box(brass,x,y,z,.07,.022,2.0,0,a);
        cyl(tint??cloth,x,y+.016,z,.52,.025,12);cyl(brass,x,y+.033,z,.26,.015,8);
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
    if(["banquet","library","mezzanine"].includes(r.kind))continue;
    const icon=iconSet[r.kind]??"diamond",m=iconTint[icon]??cloth;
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
      box(wood,xx,.92,z,2.0,.48,.13);
      for(let n=0;n<5;n++)box(ivory,xx-.77+n*.38,.96,z+.075,.25,.32,.07,(n%2?.06:-.06));
    }
  }
  // Every doorway has a tall pilaster-and-lintel portal and an actual gate if locked.
  for(const d of p.doors){const vx=d.axis==="z"?1:0,vz=d.axis==="x"?1:0;
    for(const sign of [-1,1]){const x=d.x+sign*vx*(d.width/2+.14),z=d.z+sign*vz*(d.width/2+.14);box(dark,x,.16,z,.68,.32,.68);box(stone,x,1.48,z,.42,2.7,.42);box(brass,x,2.86,z,.65,.15,.65);}
    box(stone,d.x,3.0,d.z,d.axis==="z"?d.width+.6:.42,.34,d.axis==="x"?d.width+.6:.42);
    box(brass,d.x,3.22,d.z,d.axis==="z"?d.width+.45:.49,.10,d.axis==="x"?d.width+.45:.49);
    // Crown springs from the original lintel ends rather than floating.
    // Its stone voussoirs span the full portal and do not reduce headroom.
    for(const side of [-1,1])for(let n=0;n<4;n++){
      const a=n*Math.PI/8,b=(n+1)*Math.PI/8,rad=d.width*.50,archH=d.width>4?.86:.55;
      const q=(Math.cos(a)+Math.cos(b))*.5*rad*side,y=3.23+(Math.sin(a)+Math.sin(b))*.5*archH;
      const span=Math.hypot((Math.cos(a)-Math.cos(b))*rad,(Math.sin(a)-Math.sin(b))*archH);
      const rot=Math.atan2((Math.sin(b)-Math.sin(a))*archH,side*(Math.cos(b)-Math.cos(a))*rad);
      if(d.axis==="z")box(stone,d.x+q,y,d.z,span+.09,.24,.43,rot);
      else box(stone,d.x,y,d.z+q,.43,.24,span+.09,0,0,-rot);
    }
    if(d.locked){box(wood,d.x,1.32,d.z,d.axis==="z"?d.width:.22,2.64,d.axis==="x"?d.width:.22);box(brass,d.x,1.30,d.z,.36,.20,.36);}
    else{box(brass,d.x,.04,d.z,d.axis==="z"?d.width:.30,.06,d.axis==="x"?d.width:.30);}
    // Wall sconces are emissive geometry only, never extra active lights.
    box(dark,d.x+vx*(d.width/2+.7),1.85,d.z+vz*(d.width/2+.7),.26,.42,.26);box(glow,d.x+vx*(d.width/2+.7),2.14,d.z+vz*(d.width/2+.7),.22,.36,.22);
  }
  // Visible stair treads at the entrance vestibule indicate a sector transition,
  // not a seamless physical ascent. Their floor boundary is deliberately closed.
  for(let n=0;n<6;n++)box(stone,0,.105+n*.19,8.0+n*.36,3.4,.21+n*.38,.38);
  for(const side of [-1,1]){box(brass,side*1.85,.80,8.85,.12,.12,2.6,-.0,0,-.4);for(let n=0;n<3;n++)box(brass,side*1.85,.76+n*.25,8.0+n*.85,.10,1.2+n*.12,.10);}
  function table(p,m=wood){box(m,p.x,p.h-.09,p.z,p.w,.18,p.d);for(const sx of [-1,1])for(const sz of [-1,1])box(dark,p.x+sx*(p.w*.4),p.h*.42,p.z+sz*(p.d*.4),.13,p.h*.84,.13);}
  function shelf(p){
    const alongZ=p.d>p.w,span=alongZ?p.d:p.w,base=alongZ?p.w:p.d;
    const tall=p.kind==="shelf"&&p.h>=2;
    const height=tall?p.h*1.45:p.h,levels=tall?5:3;
    const inward=p.x<0?1:-1;
    const shelfBox=(offset,y,depth,spanWidth,h,m,front=0)=>box(m,p.x+(alongZ?front*inward:offset),y,p.z+(alongZ?offset:front),alongZ?depth:spanWidth,h,alongZ?spanWidth:depth);
    shelfBox(0,height/2,.12,span,height,wood,-base*.39);
    for(const e of [-1,1])shelfBox(e*span*.47,height/2,base,.08,height,wood);
    shelfBox(0,height-.07,base,span,.14,wood);
    const count=Math.max(3,Math.min(9,Math.floor(span/.27)));
    for(let i=0;i<levels;i++){
      const y=.12+i*(height-.21)/levels;shelfBox(0,y,base,span,.10,dark);
      for(let j=0;j<count;j++)shelfBox(-span*.40+j*span*.80/(count-1),y+.24,base*.62,Math.min(.21,span*.72/count),.28+.05*((i+j)%3),tones[(i+j)%tones.length],base*.08);
    }
    shelfBox(0,height+.02,base,span,.06,brass);
  }
  for(const f of p.props){
    const {x,z,w,d,h}=f;
    switch(f.kind){
      case "desk":case "reading":case "rune":case "lab":case "mineral":case "counter":case "demo":
        table(f,f.kind==="lab"?stone:wood);
        if(f.kind==="lab"||f.kind==="mineral")for(let i=0;i<3;i++){cyl(f.kind==="mineral"?brass:tones[i],x-w*.27+i*w*.27,h+.14,z,.19,.29,6);cyl(ivory,x-w*.27+i*w*.27,h+.31,z,.10,.08,6);}
        else if(f.kind==="rune")for(const dx of [-w*.22,0,w*.22])box(brass,x+dx,h+.025,z,.28,.045,.28,0,Math.PI/4);
        else{
          box(ivory,x-w*.2,h+.025,z,.34,.045,.26);
          box(wine,x+w*.2,h+.035,z,.32,.07,.35);
          box(brass,x+w*.2,h+.073,z,.045,.018,.31);
          if(f.kind==="reading"){
            box(wood,x,h+.08,z-.26,.44,.15,.28);
            box(ivory,x,h+.165,z-.26,.40,.035,.24);
            box(dark,x,h+.190,z-.26,.025,.02,.23);
          }else if(f.kind==="demo"){
            cyl(brass,x,h+.09,z,.28,.18,8);cyl(leaf,x,h+.29,z,.19,.31,8);
          }else{
            box(dark,x,h+.04,z+.26,.42,.045,.065);
          }
        }
        break;
      case "banquet":table({...f,w:w*.67});
        box(wine,x,h+.012,z,w*.32,.018,d*.92);
        for(const sign of [-1,1]){
          box(wood,x+sign*w*.40,.45,z,.29,.15,d*.91);
          box(cloth,x+sign*w*.40,.535,z,.27,.07,d*.90);
          box(wood,x+sign*w*.475,.78,z,.074,.38,d*.91);
          for(let i=0;i<6;i++){const zz=z-d*.40+i*d*.16;box(dark,x+sign*w*.40,.22,zz,.14,.43,.17);box(wood,x+sign*w*.475,.67,zz,.08,.45,.13);cyl(ivory,x+sign*w*.26,h+.045,zz,.27,.045,8);}
        }
        for(let i=0;i<4;i++){const zz=z-d*.34+i*d*.226;cyl(brass,x,h+.09,zz,.27,.17,8);cyl(glow,x,h+.28,zz,.11,.27,6);}
        break;
      case "dais":box(dark,x,h/2,z,w,h,d);box(brass,x,h+.04,z,w,.08,d);for(const dx of [-w*.31,0,w*.31]){box(wood,x+dx,h+.46,z,.94,.84,.84);box(cloth,x+dx,h+.91,z-.29,.95,.90,.24);box(brass,x+dx,h+1.39,z-.29,.98,.07,.26);}break;
      case "bed":box(wood,x,.17,z,w,.34,d);box(cloth,x,.44,z,w*.91,.19,d*.87);box(ivory,x,.58,z-d*.29,w*.65,.17,d*.22);box(wood,x,.68,z-d*.46,w,.72,.14);break;
      case "shelf":case "cabinet":shelf(f);break;
      case "board":case "rune-board":box(wood,x,h/2,z,w,h,d);box(dark,x,h*.56,z,w*.87,h*.69,d+.04);
        for(const dx of [-w*.25,0,w*.25]){box(f.kind==="rune-board"?brass:ivory,x+dx,h*.64,z+d*.6,.27,.27,.045,Math.PI/4);box(ivory,x+dx,h*.43,z+d*.6,w*.15,.045,.035);}
        break;
      case "dummy":cyl(dark,x,.13,z,w,.26,8);cyl(wood,x,.78,z,.18,1.24,7);box(cloth,x,1.22,z,w*.76,.48,.50);cyl(ivory,x,1.59,z,.38,.3,7);break;
      case "block":case "crate":box(wood,x,h/2,z,w,h,d);box(brass,x,h*.20,z,w+.04,.07,d+.04);box(brass,x,h*.80,z,w+.04,.07,d+.04);break;
      case "ring":cyl(brass,x,.034,z,w,.035,24);cyl(dark,x,.056,z,w*.89,.021,24);cyl(brass,x,.071,z,w*.35,.018,12);break;
      case "telescope":cyl(dark,x,.12,z,w,.24,10);cyl(wood,x,.70,z,.18,1.16,8);cyl(brass,x,1.5,z,.42,1.55,12,Math.PI*.32);cyl(dark,x,1.85,z-.59,.44,.17,12,Math.PI*.32);break;
      case "hearth":box(stone,x,h/2,z,w,h,d);box(dark,x,.64,z+d*.42,w*.67,.78,.15);box(glow,x,.36,z+d*.50,w*.35,.22,.12);break;
      case "gear":box(dark,x,.30,z,w,.6,d);cyl(brass,x,h*.62,z,w*.75,.28,16,Math.PI/2);for(let i=0;i<12;i++){const a=i*Math.PI/6;box(brass,x+Math.cos(a)*w*.37,h*.62+Math.sin(a)*w*.37,z,.29,.42,.30,a);}cyl(dark,x,h*.62,z+.18,.62,.15,12,Math.PI/2);break;
      case "rail":box(brass,x,h*.90,z,w,.10,.14);for(let i=0;i<5;i++)box(brass,x-w*.46+i*w*.23,h*.43,z,.09,h*.86,.09);break;
      case "pedestal":box(stone,x,h*.44,z,w*.76,h*.85,d*.75);box(brass,x,h*.90,z,w,.18,d);break;
    }
  }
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
  // A north-facing view uses an architectural section rather than opaque
  // tall backdrop. Camera/control state remains untouched. Normal south
  // view keeps the entire monumental shell; the low wall always remains.
  let cutaway=false;
  function updateCutaway(camera=scene.activeCamera){
    if(!cutawayBatches.length||!camera?.position||!camera?.target)return;
    const hide=camera.position.z<camera.target.z-.5;
    if(hide===cutaway)return;cutaway=hide;
    for(const batch of cutawayBatches)batch.setEnabled(!hide);
  }
  const viewObserver=cutawayBatches.length?scene.onBeforeRenderObservable.add(()=>updateCutaway()):null;
  let disposed=false;const stats={id,rooms:p.rooms.length,batches:batches.length,triangles:batches.reduce((n,m)=>n+m.getTotalIndices()/3,0),surfaceTextures:textures.length,surfaceTextureBytes:Math.ceil(textures.length*128*128*4*4/3),cutawayBatches:cutawayBatches.length};
  return {id,root,plan:p,actors:p.actors,stats,updateView(){updateCutaway();},dispose(){if(disposed)return {disposed:true,remainingChildren:0};const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;if(viewObserver)scene.onBeforeRenderObservable.remove(viewObserver);root.dispose(false,false);for(const m of groups.keys())if(!m.isDisposed)m.dispose(false,false);groups.clear();for(const texture of textures)texture.dispose();textures.length=0;return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
