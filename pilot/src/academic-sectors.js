// Original modular castle architecture. Only an authorized sector is constructed.
// The existing ground floor remains the first of eight main levels. All positions
// here are coordinates local to the lazily loaded sector; stairs are transitions.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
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
  if(r.seal&&!hasFirstSeal(state,r.seal))return false;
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
  actor("academic-return","Voltar ao térreo",-2.25,5.6,{radius:1.35,kind:"return",destination:"hall"});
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
export function canRestoreAcademicPosition(id,x,z,state){return canAccessAcademicSector(id,state)&&!academicBlocked(id,x,z,state);}

export function makeAcademicSector(scene,id,state={}){
  const p=academicPlan(id,state);if(!p?.accessible)throw new Error("Setor acadêmico não autorizado: "+String(id));
  const root=new TransformNode(p.definition.label,scene),groups=new Map();
  function finish(name,hex,glow=0){const m=new StandardMaterial(id+"-"+name,scene);const c=Color3.FromHexString(hex);m.diffuseColor=c;m.specularColor=new Color3(.11,.10,.09);m.specularPower=36;if(glow)m.emissiveColor=c.scale(glow);groups.set(m,[]);return m;}
  const stone=finish("cantaria","#89948f"),slate=finish("ardosia","#4b646a"),warm=finish("piso","#b0a48e"),dark=finish("sombra","#374854"),wood=finish("nogueira","#76563e"),brass=finish("latao","#aa874d"),cloth=finish("veludo","#315f6b"),ivory=finish("pergaminho","#d9c9ad"),wine=finish("vinho","#754955"),leaf=finish("folha","#59817d"),glow=finish("luz-dourada","#dbaf63",.22);
  const tones=[wine,cloth,leaf,brass,ivory];
  function box(m,x,y,z,w,h,d,rz=0,ry=0,rx=0){const o=MeshBuilder.CreateBox("elemento",{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.material=m;groups.get(m).push(o);return o;}
  function cyl(m,x,y,z,d,h,tess=8,rx=0,rz=0){const o=MeshBuilder.CreateCylinder("elemento",{diameter:d,height:h,tessellation:tess},scene);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.material=m;groups.get(m).push(o);return o;}
  function slab(m,r,y,h){box(m,(r.minX+r.maxX)/2,y,(r.minZ+r.maxZ)/2,r.maxX-r.minX,h,r.maxZ-r.minZ);}
  // Hall slabs and decorative mosaic border. Cutaway walls preserve the mobile 3/4 view.
  for(const r of p.walkable)slab(slate,r,-.19,.38);
  for(const r of p.rooms)slab(r.kind==="library"||r.kind==="archive"||r.kind==="mezzanine"?wood:r.kind==="lab"||r.kind==="health"?stone:warm,r,.013,.025);
  const hall=p.walkable[0];for(const side of [-1,1])box(brass,side*2.95,.028,(hall.minZ+hall.maxZ)/2,.07,.025,hall.maxZ-hall.minZ);
  for(let z=hall.minZ+1;z<hall.maxZ-1;z+=3.4)box(dark,0,.032,z,.72,.026,.72,0,Math.PI/4);
  for(const w of p.walls){box(stone,w.x,w.h/2,w.z,w.w,w.h,w.d);box(dark,w.x,.08,w.z,w.w+.05,.15,w.d+.05);box(brass,w.x,w.h+.06,w.z,w.w+.06,.12,w.d+.06);}
  // Every doorway has a tall pilaster-and-lintel portal and an actual gate if locked.
  for(const d of p.doors){const vx=d.axis==="z"?1:0,vz=d.axis==="x"?1:0;
    for(const sign of [-1,1]){const x=d.x+sign*vx*(d.width/2+.14),z=d.z+sign*vz*(d.width/2+.14);box(dark,x,.16,z,.68,.32,.68);box(stone,x,1.48,z,.42,2.7,.42);box(brass,x,2.86,z,.65,.15,.65);}
    box(stone,d.x,3.0,d.z,d.axis==="z"?d.width+.6:.42,.34,d.axis==="x"?d.width+.6:.42);
    box(brass,d.x,3.22,d.z,d.axis==="z"?d.width+.45:.49,.10,d.axis==="x"?d.width+.45:.49);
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
  function shelf(p){box(wood,p.x,p.h/2,p.z,p.w,p.h,p.d);for(let i=1;i<4;i++){
    const y=i*p.h/4;box(dark,p.x,y,p.z,p.w+.035,.07,p.d+.035);
    const count=Math.max(2,Math.min(7,Math.floor(p.d/.32)));for(let j=0;j<count;j++)box(tones[(i+j)%tones.length],p.x,y+.19,p.z-p.d*.39+(j+.5)*p.d*.78/count,p.w*.92,.30,Math.min(.23,p.d*.74/count));}}
  for(const f of p.props){
    const {x,z,w,d,h}=f;
    switch(f.kind){
      case "desk":case "reading":case "rune":case "lab":case "mineral":case "counter":case "demo":
        table(f,f.kind==="lab"?stone:wood);
        if(f.kind==="lab"||f.kind==="mineral")for(let i=0;i<3;i++){cyl(f.kind==="mineral"?brass:tones[i],x-w*.27+i*w*.27,h+.14,z,.19,.29,6);cyl(ivory,x-w*.27+i*w*.27,h+.31,z,.10,.08,6);}
        else if(f.kind==="rune")for(const dx of [-w*.22,0,w*.22])box(brass,x+dx,h+.025,z,.28,.045,.28,0,Math.PI/4);
        else{box(ivory,x-w*.2,h+.025,z,.34,.045,.26);box(wine,x+w*.2,h+.035,z,.28,.07,.32);}
        break;
      case "banquet":table(f);for(const sign of [-1,1])for(let i=0;i<5;i++)box(cloth,x+sign*w*.41,.45,z-d*.41+i*d*.205,.31,.13,.66);for(let i=0;i<5;i++)cyl(ivory,x,h+.035,z-d*.4+i*d*.2,.29,.055,10);break;
      case "dais":box(dark,x,h/2,z,w,h,d);box(brass,x,h+.04,z,w,.08,d);break;
      case "bed":box(wood,x,.17,z,w,.34,d);box(cloth,x,.44,z,w*.91,.19,d*.87);box(ivory,x,.58,z-d*.29,w*.65,.17,d*.22);box(wood,x,.68,z-d*.46,w,.72,.14);break;
      case "shelf":case "cabinet":shelf(f);break;
      case "board":case "rune-board":box(dark,x,h/2,z,w,h,d);box(wine,x,h*.75,z,w*.84,h*.40,d+.04);if(f.kind==="rune-board")for(const dx of [-w*.24,0,w*.24])box(brass,x+dx,h*.75,z+d*.6,.28,.28,.045,Math.PI/4);break;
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
  const batches=[];for(const [m,parts] of groups){if(!parts.length){m.dispose(false,false);continue;}const batch=Mesh.MergeMeshes(parts,true,true);batch.name=id+" • "+m.name;batch.parent=root;batch.isPickable=false;batch.checkCollisions=false;batch.freezeWorldMatrix();m.freeze();batches.push(batch);}
  let disposed=false;const stats={id,rooms:p.rooms.length,batches:batches.length,triangles:batches.reduce((n,m)=>n+m.getTotalIndices()/3,0)};
  return {id,root,plan:p,actors:p.actors,stats,updateView(){},dispose(){if(disposed)return {disposed:true,remainingChildren:0};const rootChildrenBefore=root.getChildMeshes(false).length;disposed=true;root.dispose(false,false);for(const m of groups.keys())if(!m.isDisposed)m.dispose(false,false);groups.clear();return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}
