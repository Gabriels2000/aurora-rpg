import {paintSurface} from "./surface-patina.js";
// Three original study objects. They sit on existing furniture, so no
// new collision footprint, no new lights and no new quest/reward state.
import {Mesh,MeshBuilder,TransformNode} from "@babylonjs/core";

export function forbiddenRelics(north,lowerY,upperY,actor){
 const defs=[
  {id:"forbidden-relic-grimoire",label:"Grimório dos Juramentos",x:-7,z:north-27,y:lowerY+.87,floor:lowerY,ax:-7,az:north-25.55,zone:{minX:-8.8,maxX:-5.2,minZ:north-25.8,maxZ:north-23.8},message:"O grimório flutua preso a correntes de bronze. O fecho carrega o juramento dos antigos arquivistas: conhecimento preservado, nunca possuído. A cota permanece indecifrada; não é permitido retirá-lo."},
  {id:"forbidden-relic-astrolabe",label:"Astrolábio das Inscrições Errantes",x:7,z:north-27,y:lowerY+.87,floor:lowerY,ax:7,az:north-25.55,zone:{minX:5.2,maxX:8.8,minZ:north-25.8,maxZ:north-23.8},message:"As inscrições giram em órbitas independentes. A antiga oficina cartográfica registrava alinhamentos arcanos através de símbolos móveis, não de mapas fixos. Observe sem tocar nos anéis."},
  {id:"forbidden-relic-echo",label:"Relicário das Memórias Luminosas",x:29,z:north-33,y:upperY+.72,floor:upperY,ax:29,az:north-34.3,zone:{minX:27,maxX:31.5,minZ:north-36.5,maxZ:north-33.85},message:"Fragmentos de luz circulam dentro da armação de bronze. São ecos preservados de antigos pesquisadores da Academia, sem palavras audíveis. O relicário é parte do acervo; não pode ser levado."}
 ];
 return Object.freeze(defs.map(d=>Object.freeze({...d,zone:Object.freeze(d.zone),anchor:actor(d.id,d.label,d.ax,d.az,{kind:"forbidden-index",radius:1.15,approach:true})})));
}
export function mountForbiddenRelics(scene,parent,defs,mats){
 const {paper,brass,wood,wine,green,amber,dark}=mats;
 const entries=[];
 const add=(list,material,mesh,x,y,z,rx=0,ry=0,rz=0)=>{mesh.material=material;mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.isPickable=false;
   if(material===brass||material===wood||material===wine||material===paper)
    paintSurface(mesh,material===brass?"metal":"grain",x*7+y*11);
   list.push(mesh);};
 const box=(l,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(l,m,MeshBuilder.CreateBox("relic-component",{width:w,height:h,depth:d},scene),x,y,z,rx,ry,rz);
 const ring=(l,m,x,y,z,d,t,rx=0,ry=0,rz=0)=>add(l,m,MeshBuilder.CreateTorus("relic-ring",{diameter:d,thickness:t,tessellation:12},scene),x,y,z,rx,ry,rz);
 const prism=(l,m,x,y,z,diameter,h)=>add(l,m,MeshBuilder.CreateCylinder("relic-prism",{diameterTop:diameter*.1,diameterBottom:diameter,height:h,tessellation:5},scene),x,y,z);
 function merge(list,node,id){
   const groups=new Map();for(const mesh of list){if(!groups.has(mesh.material))groups.set(mesh.material,[]);groups.get(mesh.material).push(mesh);}
   for(const [material,parts] of groups){const mesh=parts.length===1?parts[0]:Mesh.MergeMeshes(parts,true,true);if(mesh){mesh.name="relic-"+id+"-"+material.name;mesh.parent=node;mesh.material=material;mesh.isPickable=false;}}
 }
 for(const d of defs){
   const root=new TransformNode(d.id,scene);root.parent=parent;root.position.set(d.x,d.y,d.z);
   const moving=new TransformNode(d.id+"-moving",scene);moving.parent=root;
   const accent=new TransformNode(d.id+"-accent",scene);accent.parent=root;
   const fixed=[],animated=[],secondary=[];
   if(d.id.endsWith("grimoire")){
     // The forged chain ends visibly fasten to a plinth. The book floats
     // upright within the length of the chains; nothing enters circulation.
     box(fixed,wood,0,.10,0,.84,.14,.55);box(fixed,brass,0,.18,0,.76,.035,.48);
     for(const side of [-1,1]){for(let i=0;i<5;i++)ring(fixed,brass,side*(.36-.022*i),.24+i*.112,.02,.14,.025,Math.PI/2,0,i%2?Math.PI/2:0);}
     moving.position.y=.78;
     box(animated,wine,0,0,.10,.58,.78,.12);box(animated,paper,0,0,0,.5,.68,.12);box(animated,wine,0,0,-.10,.58,.78,.10);
     for(const x of [-.23,.23])box(animated,brass,x,0,-.164,.035,.64,.02);
     for(const side of [-1,1]){
       for(const y of [-.3,.3])box(animated,brass,side*.16,y,-.163,.13,.024,.019);
       box(animated,brass,0,side*.219,-.165,.074,.074,.02,0,0,Math.PI/4);
     }
     ring(animated,brass,0,.05,-.172,.23,.038,Math.PI/2);
     box(animated,amber,0,.05,-.183,.065,.065,.023,0,0,Math.PI/4);
     for(const x of [-.28,.28])box(animated,brass,x,0,0,.055,.79,.27);
   }else if(d.id.endsWith("astrolabe")){
     box(fixed,wood,0,.08,0,.64,.10,.56);prism(fixed,brass,0,.22,0,.24,.30);
     ring(fixed,brass,0,.81,0,.94,.045,Math.PI/2);
     for(let k=0;k<24;k++){
       const a=k*Math.PI/12;
       box(fixed,brass,.454*Math.cos(a),.81+.454*Math.sin(a),0,k%3?.046:.085,.013,.024,0,0,a);
     }
     moving.position.y=.81;accent.position.y=.81;
     ring(animated,brass,0,0,0,.73,.04,Math.PI/2);
     for(let i=0;i<8;i++){const a=i*Math.PI/4;box(animated,amber,Math.cos(a)*.34,Math.sin(a)*.34,0,.06,.10,.04,0,0,a);}
     ring(secondary,green,0,0,0,.53,.04,Math.PI/2,Math.PI/2);
     box(secondary,brass,0,0,0,.05,.40,.055,0,0,Math.PI/3);
     prism(secondary,amber,0,0,0,.16,.22);
   }else{
     box(fixed,wood,0,.07,0,.52,.13,.45);ring(fixed,brass,0,.20,0,.53,.05);
     ring(fixed,brass,0,.94,0,.53,.05);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(fixed,brass,Math.cos(a)*.24,.57,Math.sin(a)*.24,.036,.73,.036);}
     prism(fixed,brass,0,1.07,0,.28,.22);moving.position.y=.56;
     for(let i=0;i<5;i++){const a=i*Math.PI*2/5;prism(animated,amber,Math.cos(a)*.13,(i%3-1)*.10,Math.sin(a)*.13,.075,.13);}
     ring(animated,green,0,0,0,.30,.023,0,0,.42);accent.position.y=.56;
     prism(secondary,amber,0,0,0,.105,.23);
   }
   merge(fixed,root,d.id+"-fixed");merge(animated,moving,d.id+"-animated");merge(secondary,accent,d.id+"-accent");
   root.setEnabled(false);entries.push({d,root,moving,accent,baseY:moving.position.y});
 }
 return {
   inspect(id){
     const a=entries.find(item=>item.d.id===id);
     if(!a?.root.isEnabled())return false;
     a.started=null;
     return true;
   },
   update(position,near,t,inside){
    for(const a of entries){const visible=inside&&Math.hypot(a.d.x-position.x,a.d.z-position.z)<(near?10:17);
      if(a.root.isEnabled(false)!==visible)a.root.setEnabled(visible);
      if(!visible){a.started=undefined;continue;}
      if(a.started===null)a.started=t;
      const phase=a.started===undefined?1:Math.min(1,(t-a.started)/1.45);
      const pulse=phase===1?0:Math.sin(Math.PI*phase)**2;
      a.inspection=pulse;
      if(a.d.id.endsWith("grimoire")){a.moving.position.y=a.baseY+Math.sin(t*1.4)*.035;a.moving.rotation.y=Math.sin(t*.7)*.075+.46*pulse;}
      else if(a.d.id.endsWith("astrolabe")){a.moving.rotation.z=t*.32+pulse*1.18;a.accent.rotation.y=t*.54-pulse*.78;}
      else{a.moving.position.y=a.baseY+Math.sin(t*1.1)*.045+.18*pulse;a.moving.rotation.y=t*.47;a.accent.rotation.z=t*.23;}
    }
   },
   status:()=>entries.map(a=>({id:a.d.id,visible:a.root.isEnabled(),inspection:a.inspection??0,meshes:a.root.getChildMeshes().length,triangles:a.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0),position:a.moving.position.asArray(),rotation:a.moving.rotation.asArray(),accent:a.accent.rotation.asArray()}))
 };
}
