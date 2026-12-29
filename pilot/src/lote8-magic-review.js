// One read-only original 3D practice diorama. All props are presentational;
// no actors, inventory rewards, save writes, collision volumes, or permissions.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";
import {planLote8Magic} from "./lote8-magic-intent.js";
import {createLote8CastPresentation} from "./lote8-magic-effects.js";
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export function createLote8MagicReview(scene,{anchor={x:0,y:0,z:0},reducedMotion=false,presentation=null,onEnd=()=>{}}={}){
 anchor={x:Number.isFinite(anchor?.x)?anchor.x:0,y:Number.isFinite(anchor?.y)?anchor.y:0,z:Number.isFinite(anchor?.z)?anchor.z:0};
 const root=new TransformNode("Lote8 · demonstração visual de revisão",scene);root.position.set(anchor.x,anchor.y,anchor.z);
 const materials=[],targets={};
 function mat(name,hex,emissive=0){const m=new StandardMaterial("Revisão · "+name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=Color3.Black();if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);materials.push(m);return m;}
 const stone=mat("pedestal","#566977"),trim=mat("latão","#c5a56a"),warm=mat("cristal dourado","#ffd17e",.65),cold=mat("vidro azul","#9de4ff",.45),air=mat("cata-vento","#9de0c6"),purple=mat("objeto didático","#c3a3ff"),water=mat("água didática","#78c8e7",.24);
 function bind(mesh,parent,m,x,y,z){mesh.parent=parent;mesh.material=m;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;}
 const cyl=(name,parent,m,x,y,z,d,h,n=12)=>bind(MeshBuilder.CreateCylinder(name,{diameter:d,height:h,tessellation:n},scene),parent,m,x,y,z);
 const box=(name,parent,m,x,y,z,w,h,d)=>bind(MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene),parent,m,x,y,z);
 const ring=(name,parent,m,x,y,z,d,t=.06)=>bind(MeshBuilder.CreateTorus(name,{diameter:d,thickness:t,tessellation:18},scene),parent,m,x,y,z);
 cyl("Revisão-piso",root,stone,0,.07,0,2.5,.14,16);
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
 box("Revisão-varinha demonstrativa",root,trim,-.83,.80,0,.035,.035,.64).rotation.y=Math.PI/2;
 function target(id){const n=new TransformNode("Revisão · "+id,scene);n.parent=root;n.position.set(.34,.69,0);n.setEnabled(false);targets[id]=n;return n;}
 const lumen=target("lumen");cyl("Suporte da lanterna",lumen,trim,0,.09,0,.32,.18);
 const crystal=bind(MeshBuilder.CreatePolyhedron("Cristal de luz didático",{type:1,size:.23},scene),lumen,warm,0,.31,0);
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
 // Stand-alone review defaults to emissive only; sharing game presentation
 // is optional and must happen only when no live cast is running.
 const fx=presentation??createLote8CastPresentation(scene,{reducedMotion,useLightPool:false});
 const hand=new Vector3(anchor.x-.83,anchor.y+.85,anchor.z),focus=new Vector3(anchor.x+.34,anchor.y+1.02,anchor.z);
 let active=null,startTime=0,ended=false,disposed=false;
 root.setEnabled(false);
 function reset(){
  spinner.rotation.y=0;slider.position.x=-.25;fill.scaling.y=.03;fill.position.y=.08;crystal.scaling.setAll(1);crystal.rotation.y=0;clarity.visibility=.30;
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
  if(active==="lumen"){crystal.scaling.setAll(1+(reducedMotion?.12:.34)*amount);crystal.rotation.y=reducedMotion?0:amount*.55;}
  else if(active==="clarus")clarity.visibility=.3+.7*amount;
  else if(active==="ventus")spinner.rotation.y=(reducedMotion?Math.PI/2:t*6)*amount;
  else if(active==="motus")slider.position.x=-.25+.5*amount;
  else if(active==="aqua"){fill.scaling.y=.03+.92*amount;fill.position.y=.08+.15*amount;}
  if(!fx.update(now,hand)){end("complete");return false;}
  return true;
 }
 const status=()=>({active,ended,presentation:fx.status(),stageEnabled:root.isEnabled(),response:{spinner:spinner.rotation.y,slider:slider.position.x,water:fill.scaling.y}});
 function dispose(){if(disposed)return;end("dispose");disposed=true;if(!presentation)fx.dispose();root.dispose(false,false);for(const m of materials)m.dispose(false,false);}
 return {root,start,update,skip:()=>end("skipped"),stop:()=>end("closed"),status,dispose,anchor:Object.freeze({...anchor})};
}
