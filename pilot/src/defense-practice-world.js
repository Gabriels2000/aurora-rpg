import {createDissipatioDisplay} from "./defense-dissipatio-foundation.js";
import {academicBlocked} from "./academic-sectors.js";
import {DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_REVIEW,defenseReviewView,activeDefenseContinuation,defenseContinuationLayout,defenseContinuationActors,defenseContinuationView} from "./defense-continuation.js";
// Real supervised apparatus occupying the existing Sala de Defesa tables.
// Local vertex-colored geometry, shared materials, no dynamic lights/texture/
// combat logic. The glyphs and simulated manifestation reactions are original.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
import {defensePracticeLayout,defensePracticeView,DEFENSE_ACTORS} from "./defense-practice.js";
const tint=(m,hex)=>{const c=Color3.FromHexString(hex),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);return m;};
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function mountDefensePractice(scene,parent,plan,{reducedMotion=false}={}){
 const layout=defensePracticeLayout(plan);if(!layout)return null;
 const continuationLayout=defenseContinuationLayout(layout,(x,z)=>academicBlocked(plan.id,x,z,plan));
 const root=new TransformNode("Defesa · aparelhos supervisionados de Voss",scene);root.parent=parent;
 const meshes=[],mats=[],parts=[],glyphRanges=new Map();let vertexCount=0;
 function material(name,color,glow=0){const m=new StandardMaterial("Defesa · "+name,scene);m.diffuseColor=Color3.FromHexString(color);m.specularColor=new Color3(.07,.09,.10);m.emissiveColor=m.diffuseColor.scale(glow);mats.push(m);return m;}
 const trim=material("estrutura","#ffffff"),amber=material("manifestação âmbar","#eeae5e",.38),teal=material("estabilidade","#69d4ce",.37),wardMat=material("aro didático","#a5e5ef",.65),neutralMat=material("marcador neutro","#b5c7a0",.16);
 const bind=(m,mat)=>{m.parent=root;m.material=mat;m.isPickable=false;meshes.push(m);return m;};
 const box=(col,x,y,z,w,h,d,ry=0)=>{const m=MeshBuilder.CreateBox("defense-part",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.y=ry;parts.push(tint(m,col));vertexCount+=m.getTotalVertices();return m;};
 const cylinder=(col,x,y,z,diam,height,tess=10,top=diam)=>{const m=MeshBuilder.CreateCylinder("defense-part",{diameterTop:top,diameterBottom:diam,height,tessellation:tess},scene);m.position.set(x,y,z);parts.push(tint(m,col));vertexCount+=m.getTotalVertices();return m;};
 function frame(f,sign,accent,mode){
  const x=f.x,y=f.h,z=f.z;
  box("#4e4644",x,y+.07,z,.89,.13,.72);
  cylinder("#9c8052",x,y+.18,z,.64,.14,10,.52);cylinder("#264b53",x,y+.27,z,.48,.15,10,.32);
  for(const d of [-1,1]){box("#90764b",x+d*.36,y+.31,z,.08,.52,.085);box("#bd985a",x+d*.36,y+.59,z,.128,.07,.13);}
  box("#8f754e",x,y+.59,z,.81,.065,.085);
  const zSign=z+sign*(f.d*.5-.08);
  box("#6a503e",x,y+.07,zSign,.56,.12,.21);
  box("#243d42",x,y+.20,zSign,.49,.27,.07);
  const sy=y+.215,sz=zSign+sign*.043;
  const glyphStart=vertexCount;
  if(mode==="ward"){
   // Three original protection bars (arched and segmented).
   for(const off of [-.14,0,.14])box(accent,x+off,sy+(off===0?.03:0),sz,.09,off===0?.075:.14,.021);
  }else if(mode==="counter"){
   for(const [off,dy] of [[-.13,-.035],[0,.032],[.13,-.035]])box(accent,x+off,sy+dy,sz,.10,.055,.02,Math.PI/5);
  }else box(accent,x,sy,sz,.19,.095,.02,Math.PI/4);
  glyphRanges.set(f,{start:glyphStart,end:vertexCount});
 }
 frame(layout.demo,1,"#e1b774","demo");
 frame(layout.cue,1,"#e3b86e","cue");
 frame(layout.ward,1,"#8ad9df","ward");
 frame(layout.nextCue,-1,"#e3b86e","cue");
 frame(layout.counter,-1,"#8ad9df","counter");
 // Separate neutral stone at the opposite edge of the lower-west table.
 const n=layout.nextCue;box("#716349",n.x,n.h+.035,n.z+.51,.35,.06,.25);box("#263f45",n.x,n.h+.10,n.z+.51,.22,.08,.18);
 const neutral=bind(MeshBuilder.CreatePolyhedron("Defesa · marcador neutro",{type:1,size:.12},scene),neutralMat);neutral.position.set(n.x,n.h+.25,n.z+.51);
 const architecture=Mesh.MergeMeshes(parts,true,true);architecture.name="Defesa · cinco aparelhos de bancada e placas originais";bind(architecture,trim);
 const originalGlyphColors=Float32Array.from(architecture.getVerticesData(VertexBuffer.ColorKind));let inscriptionColors={},pendingInscription=null;
 function pulse(f,name,mat=amber){const crystal=bind(MeshBuilder.CreatePolyhedron("Defesa · "+name,{type:1,size:.22},scene),mat);crystal.position.set(f.x,f.h+.43,f.z);return crystal;}
 const demo=pulse(layout.demo,"projeção demonstrativa"),
  cue=pulse(layout.cue,"manifestação I"),ward=pulse(layout.ward,"alvo da guarda"),
  nextCue=pulse(layout.nextCue,"manifestação II"),counter=pulse(layout.counter,"alvo da dissipação");
 const wardRing=bind(MeshBuilder.CreateTorus("Defesa · guarda didática visível",{diameter:.83,thickness:.035,tessellation:16},scene),wardMat);
 wardRing.rotation.x=Math.PI/2;wardRing.position.set(layout.ward.x,layout.ward.h+.43,layout.ward.z);wardRing.setEnabled(false);
 const demoRing=bind(MeshBuilder.CreateTorus("Defesa · arco demonstrativo",{diameter:.76,thickness:.036,tessellation:16},scene),wardMat);
 demoRing.rotation.x=Math.PI/2;demoRing.position.set(layout.demo.x,layout.demo.h+.43,layout.demo.z);demoRing.setEnabled(false);
 const counterRing=bind(MeshBuilder.CreateTorus("Defesa · anel de dissipação",{diameter:.64,thickness:.035,tessellation:12},scene),teal);
 counterRing.position.set(layout.counter.x,layout.counter.h+.30,layout.counter.z);counterRing.setEnabled(false);
 // Same authored closed outline as the gesture board, small and local to
 // the two existing benches; no additional lights, physics or player shield.
 const barriers={};for(const [fixture,key] of [[layout.demo,"demo"],[layout.ward,"ward"]]){
  const trace=continuationLayout?.barriers.find(a=>a.fixture===key&&a.pattern)?.pattern.points??[];
  const bars=[];for(let i=1;i<trace.length;i++){const a=trace[i-1],b=trace[i],ax=(a[0]-.5)*1.08,ay=(.5-a[1])*.94,bx=(b[0]-.5)*1.08,by=(.5-b[1])*.94;
   const m=MeshBuilder.CreateBox("Defesa · segmento de contorno",{width:Math.hypot(bx-ax,by-ay)+.026,height:.032,depth:.033},scene);m.position.set((ax+bx)/2,(ay+by)/2,0);m.rotation.z=Math.atan2(by-ay,bx-ax);bars.push(m);}
  if(bars.length){const m=bind(Mesh.MergeMeshes(bars,true,true),wardMat);m.name="Defesa · barreira pedagógica "+key;m.position.set(fixture.x,fixture.h+.43,fixture.z);m.setEnabled(false);barriers[key]=m;}
 }
 let step=0,started=0,activeAction=null,continuationMode=null,continuationState=null,markVisible=false,markMesh=demoRing,continuedActors=null,barrierTween=null;
 const committed=()=>{demoRing.setEnabled(step>=1);wardRing.setEnabled(step>=3);counterRing.setEnabled(step>=5);ward.material=step>=3?teal:amber;counter.material=step>=5?teal:amber;counter.scaling.setAll(step>=5?.58:1);cue.material=step>=2?teal:amber;nextCue.material=step>=4?teal:amber;demo.material=step>=6?teal:amber;};
 function refreshInscriptions(progress){
  const colors=originalGlyphColors.slice(),r=progress?.defenseContinuation??{};
  inscriptionColors={};
  for(const [key,f] of [["a",layout.demo],["b",layout.cue],["c",layout.ward]]){
   // Preserve the original physical glyph geometry and batch, repaint only
   // the exact vertex span for the current/restored classroom observation.
   const current=continuationMode===DEFENSE_LUMEN||continuationMode===DEFENSE_CLARUS;
   const lumen=(key==="a"&&r.lumen>=1)||(key==="c"&&r.lumen>=2);
   const clarus=(key==="b"&&r.clarus>=1)||(key==="a"&&r.clarus>=2);
   const hex=continuationMode===DEFENSE_REVIEW?(key==="c"&&r.review>=1?"#ffe89e":key==="a"&&r.review>=2?"#a9efff":"#766e5d"):continuationMode===DEFENSE_AIM?(key==="a"&&r.aim>=1?"#ffe89e":key==="b"&&r.aim>=2?"#a9efff":"#766e5d"):clarus?"#a9efff":lumen?"#ffe89e":current?"#766e5d":null;
   if(!hex)continue;const col=Color3.FromHexString(hex),range=glyphRanges.get(f);if(!range)continue;
   for(let i=range.start;i<range.end;i++){colors[i*4]=col.r;colors[i*4+1]=col.g;colors[i*4+2]=col.b;}
   inscriptionColors[key]=hex;
  }
  architecture.setVerticesData(VertexBuffer.ColorKind,colors,false,4);
 }
 let dissipatioDisplay=null;
 function configureContinuation(progress){
  continuationMode=activeDefenseContinuation(progress)??(defenseReviewView(progress).ready?DEFENSE_REVIEW:null);continuedActors=defenseContinuationActors(progress,continuationLayout);
  continuationState=continuationMode?defenseContinuationView(progress,continuationMode):null;
  if(continuationMode===DEFENSE_DISSIPATIO){
   if(!dissipatioDisplay){dissipatioDisplay=createDissipatioDisplay(scene,root);dissipatioDisplay.root.position.set(layout.demo.x+.54,layout.demo.h,layout.demo.z);}
   dissipatioDisplay.restoreCleared(continuationState.step>=2);
  }else if(dissipatioDisplay){dissipatioDisplay.dispose();dissipatioDisplay=null;}
markVisible=false;markMesh=demoRing;refreshInscriptions(progress);
  counterRing.position.set(layout.counter.x,layout.counter.h+.30,layout.counter.z);counterRing.rotation.set(0,0,0);for(const b of Object.values(barriers)){b.setEnabled(false);b.scaling.setAll(1);}
  // Return the same demonstration hoop to its original mount; in lesson
  // 03 it is temporarily the authorized floor marker. Zero extra meshes.
  demoRing.rotation.set(Math.PI/2,0,0);demoRing.position.set(layout.demo.x,layout.demo.h+.43,layout.demo.z);demoRing.scaling.setAll(1);demoRing.setEnabled(step>=1);
  // Existing cue shows a perceptible manifestation; source and guard
  // result remain steady and unchanged during identification.
  if(continuationMode===DEFENSE_IDENTIFY)cue.material=amber;
  if(continuationMode===DEFENSE_PROTECTION){
   const actor=continuationLayout?.guards.find(a=>a.id===continuationState.next);
   if(actor?.fixture==="demo"&&actor.pattern){demo.material=amber;demoRing.setEnabled(true);}
   if(actor?.fixture==="ward"&&actor.pattern){ward.material=amber;wardRing.setEnabled(false);}
  }
  if([DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_REVIEW].includes(continuationMode)){
   const list=continuationMode===DEFENSE_STANCE?continuationLayout?.marks:continuationMode===DEFENSE_PROTECTION?continuationLayout?.guards:continuationMode===DEFENSE_AIM?continuationLayout?.aim:continuationMode===DEFENSE_REVIEW?continuationLayout?.review:continuationMode===DEFENSE_INTENSITY?continuationLayout?.intensity:continuationMode===DEFENSE_DISSIPATIO?continuationLayout?.dissipatio:continuationLayout?.barriers;
   if(continuationMode===DEFENSE_REVIEW)markMesh=counterRing;
   if(continuationMode===DEFENSE_BARRIER||continuationMode===DEFENSE_INTENSITY){
    demoRing.setEnabled(false);wardRing.setEnabled(false);barriers.demo?.setEnabled(continuationState.step>=1);barriers.ward?.setEnabled(continuationState.step>=2);markMesh=counterRing;if(continuationMode===DEFENSE_INTENSITY){barriers.demo?.scaling.set(.58,.58,1);barriers.ward?.scaling.set(.86,.86,1);}
   }
   const actor=list?.find(a=>a.id===continuationState.next&&a.target);
   if(actor){markMesh.position.set(actor.x,.075,actor.z);markMesh.rotation.set(0,0,0);markMesh.scaling.setAll(markMesh===demoRing?1.05/.76:1.05/.64);markMesh.setEnabled(true);markVisible=true;}
  }
  // Preserve the completed model through reload even after the lesson closes.
  if((!continuationMode||continuationMode===DEFENSE_REVIEW)&&(progress?.defenseContinuation?.barrier??0)===3){demoRing.setEnabled(false);wardRing.setEnabled(false);barriers.demo?.setEnabled(true);barriers.ward?.setEnabled(true);}
 }
 function refresh(progress){pendingInscription=null;barrierTween=null;counterRing.rotation.x=0;wardRing.rotation.y=0;demoRing.position.y=layout.demo.h+.43;step=defensePracticeView(progress).step;activeAction=null;for(const m of [demo,cue,ward,nextCue,counter,demoRing,wardRing,counterRing])m.scaling.setAll(1);committed();configureContinuation(progress);}
 function animateInscription(prior,next,spell){
  if(!["lumen","clarus"].includes(spell))return;
  pendingInscription={next,spell};refreshInscriptions(prior);
 }
 function syncInscriptionImpact(fx){
  if(!pendingInscription)return;
  if(fx?.active&&fx.variant===pendingInscription.spell&&!["response","dissipate"].includes(fx.phase))return;
  refreshInscriptions(pendingInscription.next);pendingInscription=null;
 }
 function animateBarrier(result,now=performance.now()){
  const mesh=barriers[result?.barrierFormation];if(!result?.ok||!mesh||!mesh.isEnabled()||reducedMotion)return;
  barrierTween={mesh,start:now,target:result.intensityScale??1};mesh.scaling.set(.10,.10,1);
 }
 function applied(result,now=performance.now()){if(!result?.changed||!result.ok)return;step=result.step;activeAction=result.action;started=now;committed();}
 function update(now){
  dissipatioDisplay?.update(now);
  const phase=reducedMotion?0:now*.003;
  for(const [m,locked,offset] of [[demo,step>=6,0],[cue,step>=2&&continuationMode!==DEFENSE_IDENTIFY,1],[ward,step>=3,2],[nextCue,step>=4,3],[counter,step>=5,4]]){
   if(!locked){m.scaling.setAll(1+Math.sin(phase+offset)*.12);if(!reducedMotion)m.rotation.y=phase*.55+offset;}else if(m!==counter)m.scaling.setAll(1);
  }
  if(barrierTween){const b=barrierTween,t=ease((now-b.start)/900);b.mesh.scaling.set(.10+(b.target-.10)*t,.10+(b.target-.10)*t,1);if(t>=1)barrierTween=null;}
  if(!activeAction)return;const t=reducedMotion?1:ease((now-started)/1300);
  const impulse=Math.sin(Math.PI*t);
  if(activeAction===DEFENSE_ACTORS.demo){demoRing.scaling.setAll(.5+.5*t);demoRing.rotation.y=t*Math.PI*2;demoRing.position.y=layout.demo.h+.43+.31*impulse;}
  if(activeAction===DEFENSE_ACTORS.ward){wardRing.scaling.setAll(.36+.64*t+.17*impulse);wardRing.rotation.y=t*Math.PI*2;ward.scaling.set(1+.18*impulse,1-.25*impulse,1+.18*impulse);}
  if(activeAction===DEFENSE_ACTORS.counter){counter.scaling.setAll(1-.42*t);counter.scaling.y*=1-.32*impulse;counterRing.scaling.setAll(1.35-.35*t);counterRing.rotation.x=impulse*Math.PI*.48;}
  if(t>=1)activeAction=null;
 }
 function snapshot(){return {step,activeAction,continuation:continuationState,dissipatio:dissipatioDisplay?.status()??null,inscriptionColors:{...inscriptionColors},inscriptionPending:!!pendingInscription,markVisible,markPosition:markVisible?{x:markMesh.position.x,z:markMesh.position.z}:null,barriers:Object.fromEntries(Object.entries(barriers).map(([key,b])=>[key,{visible:b.isEnabled(),scale:b.scaling.x}])),barrierAnimating:!!barrierTween,wardProtected:wardRing.isEnabled(),counterDissipated:counterRing.isEnabled(),counterScale:counter.scaling.x,neutralUnchanged:neutral.material===neutralMat,
  wardColor:ward.material===teal?"stable":"pulsing",counterColor:counter.material===teal?"stable":"pulsing",demoVisible:!markVisible&&demoRing.isEnabled(),activeBatches:meshes.filter(m=>m.isEnabled()).length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)};}
 function dispose(){dissipatioDisplay?.dispose();dissipatioDisplay=null;root.dispose();mats.forEach(m=>m.dispose());}
 return {layout,continuationLayout,actors:layout.actors,continuationActors:()=>continuedActors,refresh,animateBarrier,animateDissipatio:(receipt,now)=>dissipatioDisplay?.begin(receipt,now)===true,dissipatioSettled:()=>dissipatioDisplay?.status().finished===true,barrierSettled:()=>!barrierTween,animateInscription,hasPendingInscription:()=>!!pendingInscription,syncInscriptionImpact,applied,update,snapshot,dispose};
}
