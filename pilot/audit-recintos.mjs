import {writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const pilot=resolve(process.argv[2]||fileURLToPath(new URL('.',import.meta.url))),out=process.argv[3]?resolve(process.argv[3]):null;
const load=n=>import(pathToFileURL(resolve(pilot,'src',n)));
const {academicSectors,academicPlan,academicBlocked,academicLockReason}=await load('academic-sectors.js');
const {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave}=await load('academic-access.js');
const {LESSONS,emptyLessonProgress,lessonRecord,completedLessons}=await load('lesson-engine.js');
const {applyLessonAction}=await import(pathToFileURL(resolve(pilot,'test-lesson-gesture-actions.mjs')));
const {RESEARCH_RUNES,emptyResearch}=await load('research-engine.js');
const {academicPopulationRoutes}=await load('school-population.js');
const {YEAR1_NARRATIVE_DRAFT}=await load('narrative-content.js');
const base={version:1,questStep:6,registration:5,selectedHouse:'Aurora',spellUnlocked:true,litLanterns:['lantern1','lantern2','lantern3'],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,temporusBonded:true,housingWing:'masculina'};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let academicAccess=emptyAcademicAccess(),lp=emptyLessonProgress();
for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(academicAccess,{...base,prepared:true},{sectorId:e.source,actorId:e.actor});if(!r.changed)throw Error('orientation '+e.id);academicAccess=r.progress;}
const enrolled={...base,academicAccess};
let lessonRows=[];
for(const l of LESSONS){let actions=0;for(const s of l.stages){for(const id of s.type==='dialogue'?['continue']:s.type==='choice'?[s.correct]:s.order){let r=applyLessonAction(lp,l.id,{type:s.type==='dialogue'?'continue':'select',id});if(!r.ok)throw Error('lesson '+l.id+' '+r.message);lp=r.progress;actions++;}}
 if(!lessonRecord(lp,l.id).completed)throw Error('uncompleted '+l.id);
 lessonRows.push({id:l.id,titulo:l.title,disciplina:l.discipline,professor:l.teacher,etapas:l.stages.length,acoesLegitimasNaUnidade:actions,prerequisitos:l.prerequisites,estado:'Implementada no motor; sequência unitária concluída',browser:l.subjectId==='magia'?'10 aulas completadas no browser integrado (ensaio específico #984)':'Validação browser individual conforme suíte; não inferida por teste unitário',publicacao:'Candidato local; confirmar CI do SHA final'});}
const nightWallet={...wallet,inventory:[{id:'aurora_page_guardian_secret',name:'Anotação da guardiã',quantity:1}]};
const sealed={...enrolled,lessonProgress:lp,actionBlockIndex:12,narrativeProgress:{version:1,guardian:{accepted:true,reported:true},research:{...emptyResearch(),consulted:true,authorized:true,inspected:true,ghostConsulted:true,runes:RESEARCH_RUNES.map(r=>r.id),reviewed:true,night:'observed',seal:true}}};
const states=[academicStateFromSave(base,wallet),academicStateFromSave(enrolled,wallet),academicStateFromSave(sealed,nightWallet)];
const manifest=process.argv[4]?JSON.parse(await readFile(process.argv[4],'utf8')).manifest.filter(r=>r.status==='captura real'):[];
const step=.25,rows=[];
const contains=(r,x,z,m=.01)=>x>r.minX+m&&x<r.maxX-m&&z>r.minZ+m&&z<r.maxZ-m;
function flood(p){const result=new Set(),points=[];if(!p.accessible)return points;const q=(v)=>Math.round(v/step),start=[q(p.entry.x),q(p.entry.z)];const encode=(x,z)=>x+','+z;
 if(academicBlocked(p.id,start[0]*step,start[1]*step,p))throw Error('spawn blocked '+p.id);
 const queue=[start];result.add(encode(...start));
 for(let i=0;i<queue.length;i++){const [gx,gz]=queue[i],x=gx*step,z=gz*step;points.push([x,z]);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=gx+dx,b=gz+dz,k=encode(a,b);if(result.has(k))continue;const nx=a*step,nz=b*step;if(academicBlocked(p.id,nx,nz,p)||academicBlocked(p.id,(x+nx)/2,(z+nz)/2,p))continue;result.add(k);queue.push([a,b]);}}
 return points;}
for(const def of academicSectors){const plans=states.map(s=>academicPlan(def.id,s)),p=plans[2],flooded=plans.map(flood);
 const routes=academicPopulationRoutes(p,(x,z)=>academicBlocked(def.id,x,z,p));
 for(const r of p.rooms){const props=p.props.filter(x=>contains(r,x.x,x.z,-.001)),doors=p.doors.filter(d=>d.roomId===r.id),access=plans.map(z=>!z.rooms.find(a=>a.id===r.id).locked),reachable=flooded.map(v=>v.filter(([x,z])=>contains(r,x,z,.34)).length);
  const capture=manifest.filter(a=>a.room===def.id&&Array.isArray(a.position)&&contains(r,a.position[0],a.position[2],-.1)).map(a=>a.file);
  let status=!access[2]?'Construído em planta; restrito no cânone/fixture da jornada':reachable[2]>0?'Acessível em simulação de colisão do plano':'BLOQUEIO TÉCNICO — acesso autorizado sem rota';
  if(!access[2]&&reachable[2]>0)status='ALERTA — pontos alcançáveis em recinto bloqueado';
  const perimeter=p.walls.filter(w=>contains(r,w.x,w.z,-.2));const h=[...new Set(perimeter.map(w=>w.h))].sort((a,b)=>a-b);
  rows.push({id:r.id,nome:r.label,setor:def.id,andar:def.floor,ano:r.year,largura:r.maxX-r.minX,profundidade:r.maxZ-r.minZ,areaBruta:(r.maxX-r.minX)*(r.maxZ-r.minZ),alturasParedesBase:h,alturaArquitetonicaCompleta:'Não medida por recinto: ornamentos e recortes não equivalem a pé-direito',bounds:[r.minX,r.maxX,r.minZ,r.maxZ],acessoMatricula:access[0],acessoOrientacao:access[1],acessoSelo:access[2],pontosMatricula:reachable[0],pontosOrientacao:reachable[1],pontosSelo:reachable[2],areaAmostradaSelo:reachable[2]*step*step,permissao:academicLockReason(def.id,r.id,states[2])||'Concedida na fixture legítima de orientação/selo; não implica domínio',entradas:doors.map(d=>({axis:d.axis,x:d.x,z:d.z,width:d.width,locked:d.locked})),saidas:[...doors.map(d=>'mesma porta '+d.axis+' '+d.x+','+d.z),...(r.link?[r.link]:[])],moveisPlano:props.map(x=>({tipo:x.kind,x:x.x,z:x.z,w:x.w,d:x.d,h:x.h,solid:x.solid})),colisoesMoveis:props.filter(x=>x.solid).length,npcsRotas:routes.filter(x=>x.roomId===r.id).map(x=>x.id),materiais:'kit local procedural cantaria/ardósia/piso/nogueira/latão/tecidos, variação por função; não é registro de asset individual',iluminacao:'setor: luzes compartilhadas; medição e revisão por recinto pendentes',estado:status,capturasSHAa2878e7:capture,visual:capture.length?'capturas reais no checkpoint anterior — revisão final pendente':'captura indisponível/pending; não aprovar visual',pendencias:'Teste real por recinto + comparação, acessos e regressão no SHA final'});}}
if(rows.length!==54||!rows.some(r=>r.id==='sala_detencao')||!rows.some(r=>r.id==='deposito_ashcombe'))throw Error('legacy rooms + detention + depot '+rows.length);
// The concealed lower annex is not a generic plan room. Derive its geometry
// only after the genuine ghost-clue gate; ordinary progression audit remains sealed.
const {trailFixture}=await import(pathToFileURL(resolve(pilot,'trail-fixture.mjs')));
const {narrativeFacts}=await load('narrative-engine.js');
const {FORBIDDEN_SECTOR,FORBIDDEN_ROOM,FORBIDDEN_GHOST,forbiddenAction,eligibleForbidden,forbiddenHeight}=await load('forbidden-library.js');
const trail=trailFixture(), fs=structuredClone(trail.story);
for(const l of LESSONS.filter(l=>l.subjectId==='defesa_mistica'&&Number(l.id.split('_').at(-1))<=14))for(const st of l.stages)for(const id of st.type==='dialogue'?['continue']:st.type==='choice'?[st.correct]:st.order){const r=applyLessonAction(fs.lessonProgress,l.id,{type:st.type==='dialogue'?'continue':'select',id});if(!r.ok)throw Error(r.message);fs.lessonProgress=r.progress;}
const ff=narrativeFacts(fs,trail.wallet),closed=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(fs,trail.wallet)),north=closed.rooms.find(r=>r.id==='biblioteca_central').minZ;
if(closed.forbidden||!eligibleForbidden(ff))throw Error('forbidden gate fixture');
const ghost={id:FORBIDDEN_GHOST,x:0,z:north+2},offer=forbiddenAction(undefined,ff,{actor:ghost,room:closed.id,type:'accept',position:{x:0,y:0,z:north+2},blocked:(x,z)=>academicBlocked(closed.id,x,z,closed)});
if(!offer.changed)throw Error('authored ghost clue rejected');
fs.narrativeProgress={...fs.narrativeProgress,forbiddenLibrary:offer.record};
const open=academicPlan(FORBIDDEN_SECTOR,academicStateFromSave(fs,trail.wallet)),annex=open.forbidden,room=annex.chamber,upperRoom=annex.gallery,points=flood(open),reachable=points.filter(([x,z])=>contains(room,x,z,.2)).length,reachableUpper=points.filter(([x,z])=>contains(upperRoom,x,z,.2)).length;
if(!reachable||!reachableUpper||forbiddenHeight(open,0,north-10)!==-3)throw Error('annex physical path');
rows.push({id:FORBIDDEN_ROOM,nome:'Biblioteca Proibida',setor:FORBIDDEN_SECTOR,andar:'dois subníveis físicos ligados ao 6',ano:1,largura:annex.bounds.maxX-annex.bounds.minX,profundidade:annex.bounds.maxZ-annex.bounds.minZ,areaBruta:(room.maxX-room.minX)*(room.maxZ-room.minZ)+(upperRoom.maxX-upperRoom.minX)*(upperRoom.maxZ-upperRoom.minZ),alturasParedesBase:[],alturaArquitetonicaCompleta:'Desnível inferior -3m; galeria superior +0.45m; escada física de 3,45m',bounds:[annex.bounds.minX,annex.bounds.maxX,annex.bounds.minZ,annex.bounds.maxZ],acessoMatricula:false,acessoOrientacao:false,acessoSelo:false,pontosMatricula:0,pontosOrientacao:0,pontosSelo:0,areaAmostradaSelo:0,permissao:'Clue do fantasma após requisitos; acesso clandestino sujeito à ronda',entradas:[{axis:'z',x:0,z:north,width:4.1,locked:true}],saidas:['Escadaria física da biblioteca'],moveisPlano:annex.boxes.map(x=>({tipo:x.id,x:x.x,z:x.z,w:x.w,d:x.d,h:x.h,solid:true})),colisoesMoveis:annex.boxes.length,npcsRotas:['Zelador','Bibliotecária'],materiais:'pedra envelhecida, madeira, cobre, teias; local',iluminacao:'sem luz dinâmica adicional',estado:'Acesso selado até pista; '+reachable+' pontos no acervo inferior e '+reachableUpper+' na galeria superior alcançáveis após gate em BFS',capturasSHAa2878e7:[],visual:'Captura real no candidato posterior; aprovação pendente',pendencias:'Teste real por recinto, ronda, missão, recuperação de saves, validação de performance'});
if(rows.length!==55)throw Error('55-room audit '+rows.length);
const missionRows=YEAR1_NARRATIVE_DRAFT.chapters.flatMap(ch=>[['principal',ch.main],['opcional',ch.side]].flatMap(([tipo,list])=>list.map(m=>({capitulo:ch.id,tipo,id:m.id,titulo:m.title,descricao:m.detail,playable:m.playable,requer:m.requires,predecessores:m.gate,estado:m.playable?'Condição estruturada no motor; concluir/testar no fluxo real':'Planejada; não jogável',evidencia:'Ver suíte narrativa/fluxo; sem afirmar concluibilidade apenas pelos dados'}))));
let provenance={generated:new Date().toISOString(),checkpoint:'Local integrado; não é SHA publicado. Hashes das fontes a seguir.',method:'BFS 4 vizinhos em grade 0,25 m, pontos e ponto médio de cada passo verificados pelo academicBlocked, posição inicial legítima, estados derivados por grantAcademicAccess e academicStateFromSave; não é caminhada browser, geometria/planos compartilhados e permissões. Capturas vinculadas apenas ao manifesto passado explicitamente na execução.',sourceHashes:{}};
for(const file of ['academic-sectors.js','academic-access.js','lesson-engine.js','lesson-content.js','narrative-content.js']){const v=await readFile(resolve(pilot,'src',file));provenance.sourceHashes[file]=createHash('sha256').update(v).digest('hex')}
const flat=(x)=>Array.isArray(x)||typeof x==='object'&&x!==null?JSON.stringify(x):String(x??'');
function csv(a){const cols=Object.keys(a[0]);const escape=v=>'"'+flat(v).replaceAll('"','""')+'"';return '\ufeff'+cols.join(';')+'\n'+a.map(row=>cols.map(c=>escape(row[c])).join(';')).join('\n')+'\n';}
const alerts=rows.filter(r=>r.estado.includes('ALERTA')||r.estado.includes('BLOQUEIO TÉCNICO'));if(alerts.length)throw Error(JSON.stringify(alerts));
if(out){await writeFile(resolve(out,'Inventario-55-recintos.json'),JSON.stringify({provenance,rooms:rows},null,2));await writeFile(resolve(out,'Inventario-55-recintos.csv'),csv(rows));
await writeFile(resolve(out,'Inventario-40-aulas.csv'),csv(lessonRows));await writeFile(resolve(out,'Inventario-missoes-Ano1.csv'),csv(missionRows));}
console.log(JSON.stringify({rooms:rows.length,afterEnrollment:rows.filter(r=>r.acessoMatricula).length,afterOrientation:rows.filter(r=>r.acessoOrientacao).length,afterSeal:rows.filter(r=>r.acessoSelo).length,alerts:rows.filter(r=>r.estado.includes('ALERTA')||r.estado.includes('BLOQUEIO TÉCNICO')).map(r=>[r.id,r.estado,r.pontosSelo]),lessonEngineCompleted:completedLessons(lp).length,missions:missionRows.length,main:missionRows.filter(m=>m.playable&&m.tipo==='principal').length,optional:missionRows.filter(m=>m.playable&&m.tipo==='opcional').length}));
