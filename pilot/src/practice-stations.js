// Original silent station props mounted on existing crystal stands.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
import {SUPERVISED_RESPONSE_DELAY_MS} from "./practice-visual-effects.js";
import {PRACTICE_STATIONS,practiceActor} from "./practice-progress.js";
export function mountPracticeStations(scene,parent,plan,{reducedMotion=false}={}){
 const root=new TransformNode("Alvos supervisionados · fundamentos",scene);root.parent=parent;const materials=[],stations=[];
 const room=plan.rooms.find(r=>r.id==="sala_de_pratica_supervisionada"&&!r.locked);
 if(!room)return {root,actors:[],cast(){},update(){},snapshot:()=>[],dispose(){root.dispose(false,false);}};
 function mat(name,hex){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.08);materials.push(m);return m;}
 const brass=mat("Prática · latão","#aa874d"),wood=mat("Prática · suporte","#5e4431");
 function bind(mesh,node,material,x,y,z){mesh.parent=node;mesh.material=material;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;}
 for(const s of PRACTICE_STATIONS){
  const anchor=new TransformNode(s.name+" · base",scene);anchor.parent=root;anchor.position.set(s.x,1.80,s.z);
  const colored=mat(s.name+" · resposta",s.color);
  if(s.spell==="aqua"){colored.diffuseColor=Color3.FromHexString("#35c5ed");colored.emissiveColor=Color3.FromHexString("#35c5ed").scale(.40);colored.specularColor=new Color3(.20,.29,.34);}
  bind(MeshBuilder.CreateCylinder(s.name+" · apoio",{diameter:.37,height:.08,tessellation:10},scene),anchor,brass,0,0,0);
  const movable=new TransformNode(s.name+" · objeto",scene);movable.parent=anchor;
  if(s.spell==="ventus"){
   bind(MeshBuilder.CreateCylinder("Eixo do cata-vento",{diameter:.035,height:.38,tessellation:6},scene),anchor,wood,0,.21,0);
   movable.position.y=.42;
   for(let i=0;i<3;i++){const blade=bind(MeshBuilder.CreateBox("Pá de vento",{width:.19,height:.055,depth:.12},scene),movable,colored,Math.cos(i*Math.PI*2/3)*.13,0,Math.sin(i*Math.PI*2/3)*.13);blade.rotation.y=i*Math.PI*2/3;}
  }else if(s.spell==="motus"){
   bind(MeshBuilder.CreateBox("Motus · trilho",{width:.64,height:.07,depth:.30},scene),anchor,wood,0,.10,0);
   for(const side of [-1,1])bind(MeshBuilder.CreateBox("Motus · marca",{width:.04,height:.02,depth:.25},scene),anchor,brass,side*.24,.15,0);
   bind(MeshBuilder.CreateBox("Motus · ficha leve",{size:.17},scene),movable,colored,0,.22,0);
   movable.position.x=-.22;
  }else if(s.spell==="flamma_minor"){
   // Entirely fictional amber indicator: solid practice plate, not a real
   // heater. The gauge visibly fills to the target mark on successful cast.
   bind(MeshBuilder.CreateBox("Flamma Minor · placa didática",{width:.54,height:.11,depth:.42},scene),anchor,wood,0,.12,0);
   bind(MeshBuilder.CreateBox("Flamma Minor · aro de latão",{width:.50,height:.04,depth:.36},scene),anchor,brass,0,.195,0);
   bind(MeshBuilder.CreateBox("Flamma Minor · canal do indicador",{width:.40,height:.035,depth:.16},scene),anchor,wood,0,.225,0);
   bind(MeshBuilder.CreateBox("Flamma Minor · marca limite",{width:.023,height:.032,depth:.18},scene),anchor,brass,.006,.24,0);
   colored.emissiveColor=colored.diffuseColor.scale(.58);
   bind(MeshBuilder.CreateBox("Flamma Minor · resposta âmbar",{width:.206,height:.036,depth:.11},scene),movable,colored,.103,.252,0);
   movable.position.x=-.20;movable.scaling.x=.01;
  }else{
   bind(MeshBuilder.CreateTorus("Aqua Minor · aro",{diameter:.47,thickness:.055,tessellation:12},scene),anchor,brass,0,.22,0);
   bind(MeshBuilder.CreateCylinder("Aqua Minor · recipiente",{diameterTop:.42,diameterBottom:.29,height:.17,tessellation:10,cap:Mesh.NO_CAP},scene),anchor,wood,0,.12,0);
   bind(MeshBuilder.CreateCylinder("Aqua Minor · fundo",{diameter:.29,height:.035,tessellation:10},scene),anchor,wood,0,.045,0);
   bind(MeshBuilder.CreateCylinder("Aqua Minor · superfície",{diameter:.39,height:.025,tessellation:16},scene),movable,colored,0,.097,0);
   movable.scaling.set(.01,1,.01);
  }
  stations.push({s,anchor,movable,start:null,casts:0,done:false});
 }
 const actors=stations.map(({s})=>practiceActor(s));
 function cast(id,now){const st=stations.find(x=>x.s.spell===id);if(st){st.start=now;st.casts++;st.done=false;}}
 function update(now){for(const st of stations){if(st.start===null)continue;const t=reducedMotion?1:Math.min(1,Math.max(0,(now-st.start-SUPERVISED_RESPONSE_DELAY_MS)/1100)),e=t*t*(3-2*t);
   if(st.s.spell==="ventus")st.movable.rotation.y=2*Math.PI*(st.casts-1+e)*2;
   else if(st.s.spell==="motus")st.movable.position.x=st.casts%2?-.22+.44*e:.22-.44*e;
   else if(st.s.spell==="flamma_minor"){st.movable.scaling.x=Math.max(.01,e);}
   else {st.movable.scaling.set(Math.max(.01,e),1,Math.max(.01,e));st.movable.position.y=.12*e;}
   if(t===1){st.start=null;st.done=true;}
 }}
 function dispose(){root.dispose(false,false);for(const m of materials)m.dispose();}
 return {root,actors,cast,update,snapshot:()=>stations.map(st=>({id:st.s.id,casts:st.casts,done:st.done,rotation:st.movable.rotation.y,x:st.movable.position.x,scale:st.movable.scaling.x,waterLevel:st.movable.position.y,...(st.s.spell==="flamma_minor"?{indicatorLevel:st.movable.scaling.x}:{})})),dispose};
}
