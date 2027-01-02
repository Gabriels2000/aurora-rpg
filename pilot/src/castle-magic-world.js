// Small, originally designed mechanisms mounted wholly inside existing
// furniture footprints. Shared vertex-colour matte finish, no new lights,
// textures, collision geometry or external assets.
import {Mesh,MeshBuilder,Color3,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
import {SUPERVISED_RESPONSE_DELAY_MS} from "./practice-visual-effects.js";
import {CASTLE_MAGIC_TARGETS,validCastleMagic} from "./castle-magic-progress.js";
const smooth=t=>t*t*(3-2*t);
export function mountCastleMagic(scene,parent,room,{reducedMotion=false}={}){
 const root=new TransformNode("Ofícios da Academia · mecanismos ambientais",scene);root.parent=parent;
 const material=new StandardMaterial("Ofícios · pigmentos de vértice",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.12,.11,.08);material.emissiveColor=new Color3(.04,.045,.045);
 const brass="#c69a50",wood="#654633",deep="#314652",ivory="#e1d2af",water="#52aeca",leaf="#87cbb5";
 const entries=[];
 function part(node,color,mesh,x,y,z){
   mesh.parent=node;mesh.position.set(x,y,z);mesh.material=material;mesh.isPickable=false;
   const c=Color3.FromHexString(color),colors=[];for(let i=0;i<mesh.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);
   mesh.setVerticesData(VertexBuffer.ColorKind,colors);return mesh;
 }
 function box(node,color,x,y,z,width,height,depth){return part(node,color,MeshBuilder.CreateBox("Marcenaria",{width,height,depth},scene),x,y,z);}
 function cylinder(node,color,x,y,z,diameter,height,top=diameter,open=false){return part(node,color,MeshBuilder.CreateCylinder("Latão e cerâmica",{diameterBottom:diameter,diameterTop:top,height,tessellation:12,...(open?{cap:Mesh.NO_CAP}:{})},scene),x,y,z);}
 function ring(node,color,x,y,z,diameter,thickness){return part(node,color,MeshBuilder.CreateTorus("Aro",{diameter,thickness,tessellation:12},scene),x,y,z);}
 function group(node,name,parts){if(!parts.length)return null;const m=Mesh.MergeMeshes(parts,true,true,undefined,false,false);if(!m)throw new Error("Não foi possível unir "+name);m.setParent(node);m.name=name;m.isPickable=false;m.material=material;return m;}
 function mechanismAnchor(t){const n=new TransformNode(t.label,scene);n.parent=root;n.position.set(t.target.x,t.target.y,t.target.z);n.rotation.y=t.yaw;return n;}
 function child(parent,name){const n=new TransformNode(name,scene);n.parent=parent;return n;}
 for(const t of CASTLE_MAGIC_TARGETS.filter(t=>t.room===room)){
  const anchor=mechanismAnchor(t),solid=child(anchor,"Estrutura"),moving=child(anchor,"Elemento móvel"),revealer=child(anchor,"Marca de aferição"),parts=[],mov=[],rev=[],fragments=[];let shield=null;
  if(t.spell==="ventus"){
   // Cata-vento vertical on the worktable, spindle spins in its own local
   // plane while a mechanical plate lifts to expose the craftsman's mark.
   parts.push(box(solid,wood,0,-.415,0,.38,.08,.31),box(solid,wood,0,-.18,-.075,.075,.39,.078),
      box(solid,deep,0,.04,-.10,.44,.44,.12),box(solid,brass,0,.04,-.015,.40,.40,.035),
      box(solid,deep,0,.04,.009,.33,.33,.018));
   // Two visible rails keep the lifted cover supported at its full travel.
   for(const x of [-.152,.152]){parts.push(box(solid,brass,x,.245,.055,.035,.63,.05),box(solid,wood,x,.51,.036,.045,.08,.09));}
   for(let i=0;i<3;i++){const a=i*2*Math.PI/3,b=box(solid,ivory,Math.cos(a)*.068,.04+Math.sin(a)*.068,.027,.035,.16,.025);b.rotation.z=a-Math.PI/2;parts.push(b);}
   const hub=cylinder(moving,brass,0,0,.16,.11,.08);hub.rotation.x=Math.PI/2;mov.push(hub);
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3,blade=box(moving,leaf,Math.cos(a)*.16,Math.sin(a)*.16,.16,.25,.085,.055);blade.rotation.z=a+.38;mov.push(blade);}
   rev.push(box(revealer,wood,0,.04,.06,.27,.27,.05),box(revealer,brass,0,.04,.091,.09,.09,.025));
  }else if(t.spell==="motus"){
   // Small wall-facing track on the existing trophy cabinet, not a gate.
   parts.push(box(solid,wood,0,0,-.035,1.19,.27,.12),box(solid,deep,0,0,.029,1.09,.20,.033));
   for(const y of [-.126,.126])parts.push(box(solid,brass,0,y,.068,1.16,.045,.057));
   for(const x of [-.53,.53])parts.push(box(solid,brass,x,0,.069,.05,.21,.052));
   const symbol=box(solid,ivory,-.27,0,.055,.115,.115,.034);symbol.rotation.z=Math.PI/4;parts.push(symbol,box(solid,brass,-.27,0,.079,.055,.055,.019));
   mov.push(box(moving,brass,0,0,.096,.43,.175,.055),box(moving,deep,0,0,.130,.35,.123,.02),box(moving,brass,0,0,.15,.10,.05,.025));
  }else if(t.spell==="refectio_minor"){
   // Repair the same three physical wedge meshes, not a model swap. The
   // finished disc is a reading instrument, never a portal token or seal.
   parts.push(box(solid,wood,0,-.055,0,.64,.08,.64),box(solid,deep,0,-.010,0,.56,.018,.56));
   for(const s of [-1,1])parts.push(box(solid,brass,s*.29,-.005,0,.026,.027,.61),box(solid,brass,0,-.005,s*.29,.61,.027,.026));
   for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3,node=child(moving,"Fragmento conservado "+(i+1));
    const wedge=part(node,"#e6c98a",MeshBuilder.CreateCylinder("Rosácea fragmentada",{diameter:.38,height:.070,tessellation:12,arc:1/3,enclose:true},scene),0,.047,0);
    const marks=[wedge];
    const emblem=box(node,i===1?deep:brass,.052,.086,-.09,.040,.012,.040);emblem.rotation.y=i*.52;marks.push(emblem);
    group(node,t.label+" · parte "+(i+1),marks);
    fragments.push({node,a,dx:Math.cos(a+Math.PI/3)*.138,dz:Math.sin(a+Math.PI/3)*.138});
   }
  }else if(t.spell==="aeris_levitas"){
   // Calibrated fixture only: the token rises within a physical frame, moves
   // its passive recording index, then returns; no moving the player or gate.
   parts.push(box(solid,wood,0,-.055,0,.48,.08,.39),box(solid,deep,0,-.005,0,.38,.018,.31));
   for(const x of [-.19,.19])parts.push(box(solid,brass,x,.18,0,.036,.36,.05),box(solid,wood,x,-.004,0,.075,.038,.09));
   parts.push(box(solid,brass,0,.36,0,.42,.030,.075),box(solid,brass,-.19,.312,.06,.08,.020,.055));
   mov.push(cylinder(moving,leaf,0,.06,0,.18,.045),box(moving,ivory,0,.09,0,.055,.014,.055));
   rev.push(box(revealer,brass,.19,.055,.10,.075,.035,.06),box(revealer,deep,.19,.073,.10,.042,.016,.035));
  }else if(t.spell==="flamma_minor"){
   // A fictional colour indicator, never ambient heat, flame or fuel.
   parts.push(box(solid,wood,0,-.055,0,.50,.09,.43),box(solid,deep,0,.008,0,.46,.035,.39),box(solid,brass,0,.045,.01,.38,.026,.27));
   parts.push(box(solid,deep,0,.063,.01,.31,.023,.16));
   mov.push(box(moving,"#eeab57",0,.080,.01,.28,.025,.125));
  }else if(t.spell==="sphaera"){
   // The same low-poly didactic model changes shape, not a model swap.
   parts.push(box(solid,wood,0,-.055,0,.42,.08,.42),box(solid,brass,0,-.005,0,.36,.024,.36),box(solid,deep,0,.016,0,.30,.023,.30));
   mov.push(part(moving,"#aedbd6",MeshBuilder.CreateIcoSphere("Modelo de aferição",{radius:.125,subdivisions:2},scene),0,0,0));
  }else if(t.spell==="custodia_minor"){
   // The pulse is a tiny self-contained fictional test token and the
   // barrier is a short-lived outline. No protection on a person or gate.
   parts.push(box(solid,wood,0,-.055,0,.45,.08,.55),box(solid,deep,0,-.005,0,.40,.020,.50),box(solid,brass,0,.072,-.15,.31,.155,.045));
   mov.push(box(moving,ivory,0,.06,0,.070,.070,.070));
   const outline=child(anchor,"Película temporária");const bars=[box(outline,"#99e2df",0,.145,-.07,.29,.024,.024),box(outline,"#99e2df",-.145,.078,-.07,.024,.155,.024),box(outline,"#99e2df",.145,.078,-.07,.024,.155,.024)];
   shield=group(outline,t.label+" · película",bars);shield.setEnabled(false);
   rev.push(box(revealer,leaf,.16,.033,.13,.055,.018,.055));
  }else{
   // A small cup on the edge of the existing fountain, no change to the
   // fountain's static water or the player's navigation footprint.
   parts.push(cylinder(solid,wood,0,-.235,0,.26,.07),cylinder(solid,deep,0,-.165,0,.23,.05),
     cylinder(solid,brass,0,-.08,0,.25,.18,.33,true),ring(solid,brass,0,.012,0,.33,.032));
   parts.push(box(solid,deep,.20,-.05,-.045,.09,.34,.075),box(solid,ivory,.20,.070,.001,.11,.035,.03));
   mov.push(cylinder(moving,water,0,0,0,.26,.022),cylinder(moving,brass,0,.027,0,.082,.025));
   rev.push(box(revealer,brass,.20,-.08,.034,.115,.035,.025));
  }
  group(solid,t.label+" · estrutura",parts);group(moving,t.label+" · movimento",mov);group(revealer,t.label+" · marca",rev);
  entries.push({t,anchor,moving,revealer,fragments,shield,deflected:false,peakHeight:0,amount:0,start:null});
 }
 function pose(e,amount){
  e.amount=amount;const u=smooth(amount);
  if(e.t.spell==="ventus"){e.moving.rotation.z=u*Math.PI*4+u*.23;e.revealer.position.y=.36*u;}
  else if(e.t.spell==="motus")e.moving.position.x=-.27+.54*u;
  else if(e.t.spell==="refectio_minor"){
   for(const f of e.fragments){f.node.position.set(f.dx*(1-u),.035*Math.sin(Math.PI*u),f.dz*(1-u));f.node.rotation.y=f.a+.24*(1-u);}
  }
  else if(e.t.spell==="aeris_levitas"){e.moving.position.y=.24*Math.sin(Math.PI*u);e.revealer.position.y=.22*u;if(e.start!==null)e.peakHeight=Math.max(e.peakHeight,e.moving.position.y);}
  else if(e.t.spell==="flamma_minor"){e.moving.scaling.x=.035+.965*u;e.moving.position.x=-.135*(1-u);}
  else if(e.t.spell==="sphaera"){e.moving.scaling.set(.58+.42*u,1.42-.42*u,.82+.18*u);e.moving.position.y=.028+.125*e.moving.scaling.y;}
  else if(e.t.spell==="custodia_minor"){const active=amount>0&&amount<1;e.shield.setEnabled(active);e.moving.position.z=amount<.5?.15-.20*(amount*2):-.05+.20*((amount-.5)*2);e.revealer.position.x=.065*u;if(e.start!==null&&amount>=.5)e.deflected=true;}
  else{e.moving.position.y=-.16+.15*u;e.moving.scaling.x=.9+u*.20;e.moving.scaling.z=.9+u*.20;e.revealer.position.y=.15*u;}
 }
 for(const e of entries)pose(e,0);
 function refresh(record){
  const ids=validCastleMagic(record)?record?.completed??[]:[];
  for(const e of entries){if(e.start!==null)continue;pose(e,ids.includes(e.t.id)?1:0);}
 }
 function animate(id,now){const e=entries.find(e=>e.t.id===id);if(e){e.peakHeight=0;e.deflected=false;e.start=reducedMotion?null:now;pose(e,reducedMotion?1:0);}}
 function update(now){for(const e of entries){if(e.start===null)continue;const delay=["refectio_minor","aeris_levitas","flamma_minor","sphaera","custodia_minor"].includes(e.t.spell)?SUPERVISED_RESPONSE_DELAY_MS:0,u=Math.min(1,Math.max(0,(now-e.start-delay)/1350));pose(e,u);if(u===1)e.start=null;}}
 const actors=entries.map(({t})=>t);
 function snapshot(){const meshes=root.getChildMeshes(false);return {room,actors:actors.map(t=>t.id),meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),lights:0,entries:entries.map(e=>({id:e.t.id,amount:e.amount,rotation:e.moving.rotation.z,offset:e.moving.position.x,level:e.moving.position.y,markY:e.revealer.position.y,...(e.t.spell==="refectio_minor"?{fragmentGap:e.fragments.reduce((sum,f)=>sum+Math.hypot(f.node.position.x,f.node.position.z),0),fragmentCount:e.fragments.length}:{}),...(e.t.spell==="aeris_levitas"?{peakHeight:e.peakHeight}: {}),...(e.t.spell==="flamma_minor"?{indicatorLevel:e.moving.scaling.x}:{}),...(e.t.spell==="sphaera"?{shapeX:e.moving.scaling.x,shapeY:e.moving.scaling.y,shapeZ:e.moving.scaling.z}:{}),...(e.t.spell==="custodia_minor"?{shieldVisible:e.shield.isEnabled(),deflected:e.deflected,pulseZ:e.moving.position.z,markX:e.revealer.position.x}:{})}))};}
 let disposed=false;return {root,actors,refresh,animate,update,snapshot,dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose(false,false);}};
}
