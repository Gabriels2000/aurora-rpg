// One read-only original 3D practice diorama. All props are presentational;
// no actors, inventory rewards, save writes, collision volumes, or permissions.
import {createRepairFragments} from "./repair-fragments.js";
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,VertexBuffer} from "@babylonjs/core";
import {planLote8Magic} from "./lote8-magic-intent.js";
import {createLote8CastPresentation} from "./lote8-magic-effects.js";
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const GESTURES=Object.freeze({
 clarus:[.18,-.09,-.09],ventus:[.10,.28,.26],motus:[.24,-.14,.32],aqua:[-.08,-.14,.18],
 flamma_minor:[.32,-.20,0],aeris_levitas:[.38,-.10,0],sphaera:[.15,-.08,.25],
 custodia_minor:[.28,-.13,-.21],refectio_minor:[-.08,.14,.18]
});
export function reviewGesture(spell,t,reduced=false){
 if(reduced||!Number.isFinite(t)||t<0)return {pitch:0,yaw:0};
 const [windup,release,sweep]=GESTURES[spell]??[.20,-.10,0];
 const charge=smooth(t/.40),cast=smooth((t-.40)/.35),recover=1-smooth((t-1.25)/.75);
 return {pitch:(windup*charge+(release-windup)*cast)*recover,yaw:sweep*(cast-smooth((t-.85)/.35))*recover};
}
export function createLote8MagicReview(scene,{anchor={x:0,y:0,z:0},reducedMotion=false,presentation=null,onEnd=()=>{}}={}){
 anchor={x:Number.isFinite(anchor?.x)?anchor.x:0,y:Number.isFinite(anchor?.y)?anchor.y:0,z:Number.isFinite(anchor?.z)?anchor.z:0};
 const root=new TransformNode("Lote8 · demonstração visual de revisão",scene);root.position.set(anchor.x,anchor.y,anchor.z);
 const materials=[],targets={};
 function mat(name,hex,emissive=0){const m=new StandardMaterial("Revisão · "+name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=Color3.Black();if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);materials.push(m);return m;}
 const stone=mat("pedestal","#566977"),trim=mat("latão","#c5a56a"),warm=mat("cristal dourado","#ffd17e",.65),cold=mat("vidro azul","#9de4ff",.45),air=mat("cata-vento","#9de0c6"),purple=mat("objeto didático","#c3a3ff"),water=mat("água didática","#78c8e7",.24);
 function bind(mesh,parent,m,x,y,z){mesh.parent=parent;mesh.material=m;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;}
 const cyl=(name,parent,m,x,y,z,d,h,n=12)=>bind(MeshBuilder.CreateCylinder(name,{diameter:d,height:h,tessellation:n},scene),parent,m,x,y,z);
 const box=(name,parent,m,x,y,z,w,h,d)=>bind(MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),parent,m,x,y,z);
 const ring=(name,parent,m,x,y,z,d,t=.06)=>bind(MeshBuilder.CreateTorus(name,{diameter:d,thickness:t,tessellation:12},scene),parent,m,x,y,z);
 cyl("Revisão-piso",root,stone,0,.07,0,2.8,.14,16);
 // Original geometric brass inlays around the platform, one shared-material
 // mesh. They make the demonstration look like an academy instrument rather
 // than a bare test platform, without a new light, texture or alpha pass.
 const ornament=[];
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,r=1.04;
  const tick=MeshBuilder.CreateBox("Revisão-inlay-part",{width:i%3===0?.065:.035,height:.012,depth:i%3===0?.19:.10},scene);
  tick.position.set(Math.sin(a)*r,.146,Math.cos(a)*r);tick.rotation.y=a;ornament.push(tick);
 }
 const inlay=Mesh.MergeMeshes(ornament,true,true);
 if(inlay){inlay.name="Revisão-inlay";bind(inlay,root,trim,0,0,0);}

 cyl("Revisão-plinto",root,stone,.34,.39,0,.94,.56,12);
 ring("Revisão-borda",root,trim,.34,.69,0,.83,.048);
 // The demonstrator is original, stylized, and built from one vertex-color
 // batch plus one moving arm. No cloned player rig or additional scene/light.
 const demonstrator=mat("estudante demonstrador","#ffffff");
 function tintPart(m,x,y,z,hex){m.position.set(x,y,z);const c=Color3.FromHexString(hex),color=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<color.length;i+=4){color[i]=c.r;color[i+1]=c.g;color[i+2]=c.b;color[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,color);return m;}
 const sphere=(x,y,z,w,h,d,hex)=>tintPart(MeshBuilder.CreateSphere("demo-form",{diameterX:w,diameterY:h,diameterZ:d,segments:4},scene),x,y,z,hex);
 const cube=(x,y,z,w,h,d,hex)=>tintPart(MeshBuilder.CreateBox("demo-form",{width:w,height:h,depth:d},scene),x,y,z,hex);
 const torso=tintPart(MeshBuilder.CreateCylinder("demo-tunic",{diameterTop:.32,diameterBottom:.43,height:.57,tessellation:10},scene),-.92,.68,0,"#306e72");
 // Rounded shoulders, coherent legs and a layered tunic. These static
 // pieces merge into the original single actor mesh; the casting wrist
 // remains the same separate articulate batch.
 const boot=(z)=>sphere(-.905,.205,z,.28,.125,.145,"#29333d");
 const body=Mesh.MergeMeshes([torso,
  sphere(-.92,1.075,0,.31,.31,.31,"#d7af86"),sphere(-.94,1.19,-.025,.35,.19,.36,"#b38b53"),
  sphere(-.955,1.20,.12,.24,.15,.16,"#c29e66"),sphere(-.84,1.175,-.09,.15,.12,.14,"#ba9358"),
  sphere(-.751,1.073,.003,.052,.055,.06,"#d7af86"),cube(-.797,1.095,.105,.022,.026,.035,"#3a302a"),
  cube(-.797,1.095,-.105,.022,.026,.035,"#3a302a"),cube(-.797,1.13,.104,.022,.015,.063,"#936e44"),cube(-.797,1.13,-.104,.022,.015,.063,"#936e44"),
  sphere(-.758,1.022,0,.022,.021,.065,"#9b6752"),
  cube(-.92,.95,0,.31,.075,.29,"#d6b45e"),cube(-.80,.87,.055,.045,.17,.105,"#d6b45e"),
  cube(-.79,.74,0,.04,.035,.045,"#d6b45e"),cube(-.78,.64,0,.04,.035,.045,"#d6b45e"),cube(-.78,.54,0,.04,.035,.045,"#d6b45e"),
  sphere(-.92,.365,-.095,.145,.34,.155,"#344951"),sphere(-.92,.365,.095,.145,.34,.155,"#344951"),boot(-.10),boot(.10),
  sphere(-1.025,.79,-.14,.17,.22,.18,"#306e72"),sphere(-1.035,.63,-.16,.14,.26,.14,"#306e72"),sphere(-1.035,.52,-.16,.11,.12,.11,"#d7af86")],true,true);
 bind(body,root,demonstrator,0,0,0);
 const wand=new TransformNode("Revisão · gesto do braço e varinha",scene);wand.parent=root;wand.position.set(-.80,.83,0);
 const arm=Mesh.MergeMeshes([sphere(.055,0,0,.15,.17,.18,"#306e72"),sphere(.13,0,0,.24,.12,.13,"#306e72"),cube(.19,0,0,.048,.125,.135,"#d6b45e"),sphere(.24,0,0,.11,.115,.115,"#d7af86")],true,true);
 bind(arm,wand,demonstrator,0,0,0);
 const wandShaft=box("Varinha de demonstração",wand,trim,.37,0,0,.30,.035,.035);
 const wandTip=box("Ponta da varinha",wand,trim,.51,0,0,.07,.027,.027);
 function target(id){const n=new TransformNode("Revisão · "+id,scene);n.parent=root;n.position.set(.34,.69,0);n.setEnabled(false);targets[id]=n;return n;}
 const lumen=target("lumen");cyl("Suporte da lanterna",lumen,trim,0,.09,0,.32,.18);
 // Lantern built as an original solid brass cage, not a floating test crystal.
 const cageParts=[];
 const cageCyl=(y,d,h)=>{const m=MeshBuilder.CreateCylinder("lantern-part",{diameter:d,height:h,tessellation:10},scene);m.position.y=y;cageParts.push(m);};
 cageCyl(.18,.44,.065);cageCyl(.69,.43,.06);cageCyl(.76,.25,.085);
 for(let i=0;i<6;i++){const a=i*Math.PI/3,m=MeshBuilder.CreateBox("lantern-upright",{width:.032,height:.48,depth:.032},scene);m.position.set(Math.cos(a)*.205,.435,Math.sin(a)*.205);cageParts.push(m);}
 const cage=Mesh.MergeMeshes(cageParts,true,true);if(cage)bind(cage,lumen,trim,0,0,0);
 const crystal=bind(MeshBuilder.CreatePolyhedron("Cristal de luz didático",{type:1,size:.23},scene),lumen,warm,0,.42,0);
 const litMaterial=mat("luz irradiada","#ffcf76",1);litMaterial.disableLighting=true;litMaterial.alpha=0;
 const lightRing=ring("Círculo de luz projetada",lumen,litMaterial,0,.02,0,.76,.026);
 const lightRays=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,m=MeshBuilder.CreateBox("raio-part",{width:.035,height:.01,depth:.15},scene);m.position.set(Math.sin(a)*.55,.025,Math.cos(a)*.55);m.rotation.y=a;lightRays.push(m);}
 const rayMesh=Mesh.MergeMeshes(lightRays,true,true);if(rayMesh)bind(rayMesh,lumen,litMaterial,0,0,0);
 const clarus=target("clarus");box("Placa de nitidez abstrata",clarus,stone,0,.075,0,.48,.15,.42);
 const clarity=box("Marca didática abstrata, não runa",clarus,cold,0,.16,0,.32,.025,.045);box("Segundo traço abstrato",clarus,cold,0,.162,0,.045,.026,.25);
 const ventus=target("ventus");cyl("Eixo didático",ventus,trim,0,.19,0,.045,.38,8);
 const spinner=new TransformNode("Revisão-cata-vento",scene);spinner.parent=ventus;spinner.position.y=.40;
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;box("Pá didática",spinner,air,Math.cos(a)*.15,0,Math.sin(a)*.15,.27,.045,.12).rotation.y=-a;}
 const motus=target("motus");box("Trilho didático",motus,trim,0,.10,0,.77,.08,.30);
 for(const side of [-1,1])box("Marca do curso",motus,stone,side*.28,.16,0,.036,.027,.29);
 const slider=box("Ficha móvel didática",motus,purple,-.25,.22,0,.17,.17,.17);
 const aqua=target("aqua");cyl("Recipiente didático",aqua,trim,0,.07,0,.49,.14);
 ring("Aro do recipiente",aqua,trim,0,.36,0,.45,.045);
 const fill=cyl("Conteúdo visual",aqua,water,0,.12,0,.39,.32,14);
 const flamma=target("flamma_minor");box("Placa arcana fictícia",flamma,stone,0,.065,0,.57,.13,.44);
 box("Aro do indicador",flamma,trim,0,.145,0,.49,.035,.28);
 box("Canal do indicador",flamma,stone,0,.169,0,.42,.025,.17);
 box("Limite visual",flamma,trim,.015,.188,0,.025,.035,.195);
 const amber=mat("indicador âmbar fictício","#f0a05b",.58);
 const flammaGauge=box("Resposta âmbar",flamma,amber,-.20,.193,0,.01,.035,.12);
 const aeris=target("aeris_levitas");box("Aeris · base didática",aeris,stone,0,.05,0,.43,.10,.36);
 for(const x of [-.24,.24])box("Aeris · coluna do aro",aeris,trim,x,.30,0,.035,.52,.035);
 ring("Aeris · aro limite",aeris,trim,0,.55,0,.51,.035);
 const mint=mat("Aeris ficha","#b1efd6",.28),aerisToken=cyl("Aeris · ficha inanimada",aeris,mint,0,.15,0,.21,.07,8);
 const sphaera=target("sphaera");box("Sphaera · base",sphaera,stone,0,.05,0,.45,.10,.35);ring("Sphaera · aro de forma",sphaera,trim,0,.36,0,.54,.035).rotation.x=Math.PI/2;
 const pink=mat("Sphaera modelo","#eea9ca",.25),shape=bind(MeshBuilder.CreateSphere("Sphaera · modelo esférico",{diameter:.36,segments:10},scene),sphaera,pink,0,.36,0);
 const custodia=target("custodia_minor");box("Custodia · placa",custodia,stone,0,.22,0,.32,.35,.08);
 const shieldMaterial=mat("Custodia película","#68b8f3",.48);shieldMaterial.alpha=.55;const shield=bind(MeshBuilder.CreateSphere("Custodia · película",{diameter:.49,segments:10},scene),custodia,shieldMaterial,0,.23,0);shield.scaling.set(1,1.2,.40);
 const shock=bind(MeshBuilder.CreateSphere("Custodia · perturbação fictícia",{diameter:.115,segments:6},scene),custodia,warm,0,.23,.42);
 const refectio=target("refectio_minor");cyl("Bandeja didática",refectio,stone,0,.04,0,.64,.08);ring("Contorno de referência",refectio,trim,0,.10,0,.53,.033);const repairMat=mat("Refectio · disco","#f1dca0",.24);const repair=createRepairFragments(scene,refectio,repairMat,{centerY:.18,markMaterial:stone});
 // Stand-alone review defaults to emissive only; sharing game presentation
 // is optional and must happen only when no live cast is running.
 const fx=presentation??createLote8CastPresentation(scene,{reducedMotion,useLightPool:false});
 const hand=new Vector3(anchor.x-.32,anchor.y+.83,anchor.z),focus=new Vector3(anchor.x+.34,anchor.y+1.11,anchor.z);
 let active=null,startTime=0,ended=false,disposed=false,lumenLight=0,wandGesture=0;
 root.setEnabled(false);
 function reset(){
  spinner.rotation.y=0;slider.position.x=-.25;fill.scaling.y=.03;fill.position.y=.08;repair.update(0);shield.visibility=0;shock.visibility=0;shock.position.z=.42;shape.scaling.set(.58,1.42,.82);aerisToken.position.y=.15;flammaGauge.scaling.x=.01;flammaGauge.position.x=-.20;crystal.scaling.setAll(1);crystal.rotation.y=0;clarity.visibility=.30;warm.emissiveColor.set(.04,.025,.012);litMaterial.alpha=0;wand.rotation.z=0;wand.rotation.y=0;wand.position.y=.83;lumenLight=0;wandGesture=0;
 }
 function end(reason){
  const was=active;if(!was)return false;
  active=null;ended=true;fx.stop();root.setEnabled(false);for(const n of Object.values(targets))n.setEnabled(false);reset();onEnd({spell:was,reason});return true;
 }
 function start(spell,state,now=performance.now()){
  if(disposed||active||fx.status().active)return false;
  const plan=planLote8Magic({spell,state,mode:"review"});if(!plan.ok)return plan;
  if(!Number.isFinite(now))return false;
  reset();active=spell;ended=false;startTime=now;root.setEnabled(true);targets[spell].setEnabled(true);
  if(!fx.playAuthorized(now,plan,{learning:true,target:focus})){end("unavailable");return false;}
  return {ok:true,spell,message:"Revisão ilustrativa. Nenhum domínio, item ou avanço é concedido."};
 }
 function update(now){
  if(!active||disposed)return false;const t=Math.max(0,(now-startTime)/1000),amount=smooth((t-.65)/.7);
  if(active==="lumen"){
   // Anticipation -> directed gesture -> lantern visibly ignites -> result held
   // -> gentle fade. The high-contrast emissive phosphor needs no dynamic light.
   const charge=smooth(t/.55),release=smooth((t-.55)/.40),fade=1-smooth((t-4.55)/.65);
   lumenLight=smooth((t-.90)/.58)*fade;
   wandGesture=reducedMotion?0:(.37*charge-.55*release)*(1-smooth((t-1.5)/.48));
   wand.rotation.z=wandGesture;wand.position.y=.83+(reducedMotion?0:.13*charge*(1-release));
   wand.computeWorldMatrix(true);hand.copyFrom(Vector3.TransformCoordinates(new Vector3(.545,0,0),wand.getWorldMatrix()));
   crystal.scaling.setAll(.85+.28*lumenLight);crystal.rotation.y=reducedMotion?0:Math.min(t,4.55)*.52;
   warm.emissiveColor.set(.04+.96*lumenLight,.025+.72*lumenLight,.012+.30*lumenLight);
   litMaterial.alpha=.78*lumenLight;
   lightRing.scaling.setAll(1+.12*lumenLight);
   if(rayMesh)rayMesh.scaling.setAll(1+.20*lumenLight);
   if(t<2.5)fx.update(now,hand);else if(fx.status().active)fx.stop();
   if(t>=5.2){end("complete");return false;}return true;
  }
  else if(active==="clarus")clarity.visibility=.3+.7*amount;
  else if(active==="ventus")spinner.rotation.y=(reducedMotion?Math.PI/2:t*6)*amount;
  else if(active==="motus")slider.position.x=-.25+.5*amount;
  else if(active==="aqua"){fill.scaling.y=.03+.92*amount;fill.position.y=.08+.15*amount;}
  else if(active==="refectio_minor"){repair.update(amount);}
  else if(active==="custodia_minor"){const p=clamp((t-.65)/1.3);shield.visibility=p>0&&p<1?1:0;shock.visibility=shield.visibility;shock.position.z=p<.5?.42-.28*(p*2):.14+.28*((p-.5)*2);}
  else if(active==="sphaera")shape.scaling.set(.58+.42*amount,1.42-.42*amount,.82+.18*amount);
  else if(active==="aeris_levitas")aerisToken.position.y=.15+.37*Math.sin(Math.PI*clamp((t-.60)/1.65));
  else if(active==="flamma_minor"){flammaGauge.scaling.x=Math.max(.01,20*amount);flammaGauge.position.x=-.20+.10*amount;}
  const gesture=reviewGesture(active,t,reducedMotion);
  wand.rotation.z=gesture.pitch;wand.rotation.y=gesture.yaw;
  wand.computeWorldMatrix(true);hand.copyFrom(Vector3.TransformCoordinates(new Vector3(.545,0,0),wand.getWorldMatrix()));
  if(!fx.update(now,hand)){end("complete");return false;}
  return true;
 }
 const status=()=>({active,ended,presentation:fx.status(),stageEnabled:root.isEnabled(),response:{spinner:spinner.rotation.y,slider:slider.position.x,water:fill.scaling.y,flammaIndicator:flammaGauge.scaling.x/20,aerisHeight:aerisToken.position.y-.15,sphaeraProportion:shape.scaling.x/shape.scaling.y,custodiaShield:shield.visibility,refectioGap:repair.gap(),custodiaPulseZ:shock.position.z,lumenLight,wandGesture,demonstratorVisible:body.isEnabled(),armPitch:wand.rotation.z,armYaw:wand.rotation.y,tip:hand.asArray()}});
 function dispose(){if(disposed)return;end("dispose");disposed=true;if(!presentation)fx.dispose();root.dispose(false,false);for(const m of materials)m.dispose(false,false);}
 return {root,start,update,skip:()=>end("skipped"),stop:()=>end("closed"),status,dispose,anchor:Object.freeze({...anchor})};
}
