// First Year 2 competence: an isolated, authorized, local mist model.
// No quick-spell registration or year transition is granted here.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexData,VertexBuffer} from "@babylonjs/core";
import {evaluateLessonGesture} from "./lesson-gesture.js";
import {year2AcademicEntryCoherent,year2AcademicCalendar} from "./year2-academic-entry.js";
import {year2OpeningView} from "./year2-greenhouse-opening.js";
import {PRACTICE_STATIONS,practiceActor} from "./practice-progress.js";
const F=Object.freeze;
const aqua=PRACTICE_STATIONS.find(s=>s.spell==="aqua"),anchor=practiceActor(aqua);
export const NEBELLA_COMPETENCE="plan_y2_magia_c01";
export const NEBELLA_LESSONS=F(["plan_y2_magia_l01","plan_y2_magia_l02"]);
export const NEBELLA_TEACHER="faculty-celestine-arvand";
export const NEBELLA_STATION=F({...anchor,id:"year2-nebella-mist",label:"Nebella Seca · névoa local",kind:"year2-nebella",room:"academic-floor-4",roomId:"sala_de_pratica_supervisionada",target:F({x:aqua.x,y:1,z:aqua.z})});
const S=(id,kind,section,week,objective)=>F({id,kind,section,week,objective});
const steps=F([
 S("begin","teacher",null,1,"Celestine explica o limite da névoa didática e autoriza a demonstração."),
 S("demo","observe",0,1,"Observe a demonstração do setor esquerdo. As duas outras névoas permanecem intactas."),
 S("guided","gesture",1,1,"Alinhe no setor central e reproduza o gesto com guia."),
 S("guided-review","teacher",null,1,"Retorne à professora e compare a névoa dispersa com as áreas preservadas."),
 S("solo","gesture",0,2,"Nova semana: controle apenas o setor esquerdo, sem linha-guia."),
 S("feedback","teacher",null,2,"Explique por que a névoa vizinha deve permanecer."),
 S("application","gesture",2,2,"Aplique a técnica na névoa direita, sem alterar o recinto."),
 S("record","teacher",null,2,"Entregue a aplicação para registrar a competência.")
]);
export const NEBELLA_SPEC=F({id:NEBELLA_COMPETENCE,lessons:NEBELLA_LESSONS,name:"Nebella Seca",teacher:"Celestine Arvand",steps});
const points=F([[.18,.66],[.32,.42],[.52,.34],[.69,.44],[.84,.66]].map(F));
const labels=F(["I","2","3","4","F"]);
const pattern=guide=>F({id:guide?"nebella-seca-guided":"nebella-seca-solo",action:"trace",heading:"Nebella Seca · dispersão localizada",points,waypoints:points,labels,guide,instruction:"Siga o arco crescente e decrescente da esquerda para a direita; não atravesse a névoa vizinha."});
const exact=(o,keys)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
// Enrollment does not exist in this baseline. The integration adapter must
// defer to the future authoritative enrollment validator, never to a UI flag.
// A verifier is mandatory and default-denied. All calls re-evaluate it.
export function nebellaAcademicEnrollment(p,f){
 if(!p?.year2AcademicEntry||!year2AcademicEntryCoherent(p.year2AcademicEntry,p,f))return null;
 const c=year2AcademicCalendar(p,f);
 // A completed record remains valid after the academic calendar ends.
 // Runtime actions separately require an active Magia teaching period.
 if(!(c.active||c.status==="calendar-ended")||c.year!==2)return null;
 return {year:2,week:c.week,enrolledDay:c.startDay};
}
export function nebellaAcademicTeaching(p,f){const c=year2AcademicCalendar(p,f);return c.active&&c.teachingDay&&c.subject==="Magia";}
export function nebellaAcademicView(r,p,f){
 const v=nebellaView(r,p,f,nebellaAcademicEnrollment),c=year2AcademicCalendar(p,f);
 return {...v,next:c.active?v.next:null,teaching:c.active&&c.teachingDay&&c.subject==="Magia"};
}
export function nebellaAcademicAction(r,p,f,a){
 if(!nebellaAcademicTeaching(p,f))return no(r,"Consulte a aula de Magia no horário do segundo ano.");
 return nebellaAction(r,p,f,nebellaAcademicEnrollment,a);
}
function eligibility(p,f,verifyEnrollment){
 if(!p||!f?.registered||!f.accessEvents?.includes("orientation-first-year")||!year2OpeningView(p,f).done||typeof verifyEnrollment!=="function")return null;
 let e;try{e=verifyEnrollment(p,f);}catch{return null;}
 const opened=p.year2Opening.events.at(-1).day;
 if(!exact(e,["year","week","enrolledDay"])||e.year!==2||!Number.isSafeInteger(e.week)||e.week<1||e.week>32||!Number.isSafeInteger(e.enrolledDay)||e.enrolledDay<opened||e.enrolledDay>f.actionDay)return null;
 // The authoritative calendar week must agree with elapsed academic days.
 if(e.week!==Math.min(32,Math.floor((f.actionDay-e.enrolledDay)/7)+1))return null;
 return e;
}
export function validNebellaShape(r){
 if(r===undefined)return true;
 return exact(r,["version","events","mistakes"])&&r.version===1&&Array.isArray(r.events)&&r.events.length>0&&r.events.length<=steps.length&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999&&Array.from(r.events).every((e,i)=>exact(e,["id","day","week"])&&e.id===steps[i].id&&Number.isSafeInteger(e.day)&&e.day>=219&&Number.isInteger(e.week)&&e.week>=steps[i].week&&e.week<=32&&(!i||e.day>=r.events[i-1].day));
}
export function nebellaCoherent(r,p,f,verifyEnrollment){
 if(r===undefined)return true;const e=eligibility(p,f,verifyEnrollment);
 return validNebellaShape(r)&&!!e&&r.events.every(x=>x.day>=e.enrolledDay&&x.day<=f.actionDay&&x.week===Math.min(32,Math.floor((x.day-e.enrolledDay)/7)+1));
}
export const cloneNebella=(r,p,f,v)=>r&&nebellaCoherent(r,p,f,v)?{version:1,events:r.events.map(x=>({...x})),mistakes:r.mistakes}:undefined;
export function nebellaView(r,p,f,verifyEnrollment){
 const enrolled=eligibility(p,f,verifyEnrollment),valid=nebellaCoherent(r,p,f,verifyEnrollment),count=valid?r?.events.length??0:0,next=steps[count]??null;
 return {eligible:!!enrolled&&valid,week:enrolled?.week??null,count,total:steps.length,lessonsCompleted:count>=4?[NEBELLA_LESSONS[0],...(count===steps.length?[NEBELLA_LESSONS[1]]:[])]:[],mastered:!!enrolled&&valid&&count===steps.length,next:enrolled&&valid&&next&&enrolled.week>=next.week?next:null,awaitingWeek:!!enrolled&&!!next&&enrolled.week<next.week};
}
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function near(position,actor,blocked){
 if(!actor||![position?.x,position?.y,position?.z,actor.x,actor.z,actor.radius].every(Number.isFinite)||Math.abs(position.y)>.18||distance(position,actor)>Math.min(actor.radius,1.55)||typeof blocked!=="function")return false;
 try{const n=Math.max(1,Math.ceil(distance(position,actor)/.12));for(let i=0;i<=n;i++)if(blocked(position.x+(actor.x-position.x)*i/n,position.z+(actor.z-position.z)*i/n))return false;return true;}catch{return false;}
}
function teacher(a){const t=a.actor;return a.confirmed===true&&a.room==="academic-floor-4"&&a.location==="sala_de_magia_i"&&t?.id==="school-citizen-"+NEBELLA_TEACHER&&t.personId===NEBELLA_TEACHER&&t.kind==="teacher"&&t.label==="Celestine Arvand"&&t.roomId==="sala_de_magia_i"&&t.subject==="Magia"&&t.teaching===true&&near(a.position,t,a.isBlocked);}
function station(a){return a.supervised===true&&a.room===NEBELLA_STATION.room&&a.location===NEBELLA_STATION.roomId&&a.actor?.id===NEBELLA_STATION.id&&Math.abs(a.actor.x-NEBELLA_STATION.x)<.02&&Math.abs(a.actor.z-NEBELLA_STATION.z)<.02&&near(a.position,NEBELLA_STATION,a.isBlocked);}
const pending=new WeakMap(),finished=new WeakMap(),claimed=new WeakSet();
const recordKey=r=>JSON.stringify(r??null);
function advance(r,s,f,e){return {changed:true,ok:true,record:{version:1,events:[...(r?.events??[]),{id:s.id,day:f.actionDay,week:e.week}],mistakes:r?.mistakes??0},message:s.id==="record"?"Nebella Seca registrada após demonstração, treino, correção e aplicação. Nenhum setor foi desbloqueado.":"Etapa confirmada: "+s.objective};}
const feedback=F([{id:"local",label:"Somente a névoa marcada; preservar as duas vizinhas."},{id:"all",label:"Dispersar toda a névoa da sala."},{id:"door",label:"Usar a névoa para desbloquear uma porta."}].map(F));
export function nebellaAction(r,p,f,verifyEnrollment,a={}){
 const v=nebellaView(r,p,f,verifyEnrollment),s=v.next,e=eligibility(p,f,verifyEnrollment);
 if(!s||!e)return no(r,v.awaitingWeek?"O exercício individual começa na semana 2 do Ano 2.":"Conclua a abertura e a matrícula autorizada do Ano 2.");
 if(s.kind==="teacher"){
  if(!teacher(a))return no(r,"Procure Celestine na sala e horário autorizados.");
  if(s.id==="guided-review"||s.id==="feedback"||s.id==="record"){
   if(a.type==="interact")return no(r,s.objective,{choices:feedback});
   if(a.type!=="explain"||!feedback.some(x=>x.id===a.choice))return no(r,"Escolha uma explicação.",{choices:feedback});
   if(a.choice!=="local")return {changed:true,ok:false,record:{...r,mistakes:Math.min(9999,(r?.mistakes??0)+1)},message:"A aplicação é local. Reavalie o limite antes de registrar.",choices:feedback};
  }else if(a.type!=="confirm")return no(r,s.objective,{offer:"confirm"});
  return advance(r,s,f,e);
 }
 if(!station(a))return no(r,"Aproxime-se da bancada autorizada e mantenha o horário de Magia.");
 if(a.type==="observe-response"){
  const auth=finished.get(a.receipt);
  if(!auth||claimed.has(a.receipt)||auth.key!==recordKey(r)||auth.id!==s.id||auth.section!==s.section||auth.day!==f.actionDay)return no(r,"A resposta visual precisa ser concluída no modelo atual.");
  claimed.add(a.receipt);return advance(r,s,f,e);
 }
 const gesture=pattern(s.id==="guided");
 if(a.type==="interact")return no(r,s.objective,{gestureRequired:s.kind==="gesture",pattern:s.kind==="gesture"?gesture:null,section:s.section,demo:s.kind==="observe"});
 if(s.kind==="observe"&&a.type!=="demo"||s.kind==="gesture"&&a.type!=="gesture")return no(r,"Execute a etapa indicada.");
 if(a.section!==s.section)return no(r,"A mira está fora do setor autorizado.");
 if(s.kind==="gesture"){
  const judged=evaluateLessonGesture(gesture,a.points);
  if(!judged.ok)return {changed:true,ok:false,record:{...r,mistakes:Math.min(9999,(r?.mistakes??0)+1)},message:"Gesto recusado. Corrija direção e precisão: "+judged.score+"%."};
 }
 const token=F({section:s.section,id:s.id});pending.set(token,{key:recordKey(r),id:s.id,section:s.section,day:f.actionDay});
 return no(r,"Resposta localizada preparada. Observe o modelo antes do registro.",{prepared:true,token,section:s.section});
}

// Physical teaching model. Replaces the Aqua station visual only during this
// dedicated year-2 lesson; the integration must hide its old mesh/actor,
// restoring it on exit. Geometry and transparency are bounded.
export function mountNebellaModel(scene,parent){
 const root=new TransformNode("Nebella · modelo local",scene);root.parent=parent;root.position.set(NEBELLA_STATION.target.x,1.84,NEBELLA_STATION.target.z);root.scaling.set(.50,.75,.80);
 const baseMat=new StandardMaterial("Nebella · base e marcadores",scene);baseMat.maxSimultaneousLights=3;baseMat.specularColor=new Color3(.14,.12,.08);
 const parts=[];
 const box=(name,x,y,z,w,h,d,hex)=>{const b=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);b.position.set(x,y,z);const c=Color3.FromHexString(hex),colors=[];for(let i=0;i<b.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);b.setVerticesData(VertexBuffer.ColorKind,colors);parts.push(b);};
 box("base",0,-.04,0,1.44,.12,.70,"#594735");
 const marker=[-.46,0,.46];
 for(const x of marker){box("placa",x,.04,0,.42,.045,.50,"#315a63");box("marcação",x,.073,0,.055,.012,.31,"#d9bb85");}
 for(const x of [-.23,.23])box("separador",x,.12,0,.025,.18,.56,"#ab8e5a");
 const base=Mesh.MergeMeshes(parts,true,true);base.parent=root;base.material=baseMat;base.isPickable=false;
 const fogMat=new StandardMaterial("Nebella · névoa leve",scene);fogMat.disableLighting=true;fogMat.backFaceCulling=false;fogMat.useAlphaFromDiffuseTexture=false;fogMat.alpha=.44;fogMat.maxSimultaneousLights=3;fogMat.diffuseColor=new Color3(.72,.9,.94);fogMat.emissiveColor=new Color3(.24,.38,.45);
 const cells=marker.map((x,j)=>{
  const pos=[],indices=[],colors=[],normal=[];
  // Four radial fog fans at distinct angles and heights, feathered by
  // per-vertex alpha. No texture/CDN/real smoke simulation.
  for(let k=0;k<4;k++){const start=pos.length/3,ang=(k+j*.17)*Math.PI/4,cy=.20+k*.085,cz=(k%2-.5)*.12,cx=(k%3-1)*.045;
   for(let n=0;n<=10;n++){const t=(n-1)*Math.PI/5,r=n===0?0:(n%2?.18:.21),h=n===0?0:Math.sin(t)*r*.75,u=n===0?0:Math.cos(t)*r;pos.push(cx+Math.cos(ang)*u,cy+h,cz+Math.sin(ang)*u);colors.push(.78,.94,1,n===0?.75:0);}
   for(let n=1;n<=10;n++)indices.push(start,start+n,start+(n===10?1:n+1));
  }
  VertexData.ComputeNormals(pos,indices,normal);const m=new Mesh("névoa "+j,scene),v=new VertexData();v.positions=pos;v.indices=indices;v.colors=colors;v.normals=normal;v.applyToMesh(m);m.hasVertexAlpha=true;m.material=fogMat;m.parent=root;m.position.x=x;m.isPickable=false;return m;
 });
 let active=null,disposed=false,last=null;
 const reset=()=>{for(const m of cells){m.setEnabled(true);m.scaling.setAll(1);m.position.y=0;m.rotation.y=0;}};
 function begin(token,now){if(disposed||active||!Number.isFinite(now)||!pending.has(token)||claimed.has(token))return false;const auth=pending.get(token);pending.delete(token);reset();last=null;active={token,auth,start:now};return true;}
 function update(now){if(!active||!Number.isFinite(now)||now<active.start)return null;const t=Math.min(1,(now-active.start)/1250),m=cells[active.auth.section];m.scaling.setAll(1-.97*t);m.position.y=t*.23;m.rotation.y=t*.65;if(t<1)return null;m.setEnabled(false);last=F({section:active.auth.section,id:active.auth.id});finished.set(last,active.auth);active=null;return last;}
 function status(){return {active:!!active,section:active?.auth.section??last?.section??null,visible:cells.map(m=>m.isEnabled()),triangles:base.getTotalIndices()/3+cells.reduce((n,m)=>n+m.getTotalIndices()/3,0),batches:1+cells.filter(m=>m.isEnabled()).length};}
 return {root,begin,update,status,dispose(){if(disposed)return;disposed=true;active=null;root.dispose();baseMat.dispose();fogMat.dispose();}};
}
