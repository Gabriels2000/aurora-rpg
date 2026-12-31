import {potionLateSpec} from "./potion-late-lessons.js";
import {createPotionPourPose,quaternionFromTo} from "./potion-pour-pose.js";
import {potionRingData} from "./potion-art-profile.js";
// Actual room-space fictional training apparatus. No ingredients leave the
// lesson, no real chemistry, no extra dynamic lights, no texture/CDN/audio.
import {Color3,Mesh,MeshBuilder,Quaternion,StandardMaterial,TransformNode,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
import {potionLabLayout,potionPracticeView,activePotionPracticeView,POTION_ACTORS,POTION_MEASURES_ID,POTION_IDENTIFY_ID,POTION_LAVENDER_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_LESSON_ID,POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,POTION_S2_IDS} from "./potion-lab.js";
import {POTION_S1_EXAM} from "./year1-potion-exam.js";
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const colors={base:"#547278",a:"#d5b15f",b:"#3faed6",stable:"#55d4ec"};
const tint=(mesh,hex)=>{const c=Color3.FromHexString(hex),v=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,v);return mesh;};
export function mountPotionLab(scene,parent,plan,{reducedMotion=false}={}){
 const layout=potionLabLayout(plan);if(!layout)return null;
 const {pot,a,b,card,impact}=layout,root=new TransformNode("Poções · treinamento físico de Mistura-luz",scene);root.parent=parent;
 const mats=[],meshes=[];
 function material(name,hex,emissive=0){const m=new StandardMaterial("Poções · "+name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.12,.12,.10);if(emissive)m.emissiveColor=m.diffuseColor.scale(emissive);mats.push(m);return m;}
 const pigments=material("placas e frascos","#ffffff"),liquid=material("mistura arcana",colors.base,.12),bubblesMat=material("reação cromática",colors.base,.35);
 // Borrow the existing neutral local material grain if the enclosing
 // academic sector owns it; the laboratory never downloads or allocates
 // another texture and never disposes the borrowed texture.
 const sharedGrain=scene.textures.find(t=>t.name===plan.id+"-surface-woven");
 if(sharedGrain)pigments.diffuseTexture=sharedGrain;
 const bound=(m,node,mat)=>{m.material=mat;m.parent=node;m.isPickable=false;meshes.push(m);return m;};
 const staticParts=[];
 function box(parts,hex,x,y,z,w,h,d,rz=0,ry=0,rx=0){const m=MeshBuilder.CreateBox("lab-piece",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parts.push(tint(m,hex));return m;}
 function lowRing(name,d,t,n=12){const data=potionRingData(d,t,n),m=new Mesh(name,scene),v=new VertexData();v.positions=data.positions;v.indices=data.indices;v.normals=[];VertexData.ComputeNormals(v.positions,v.indices,v.normals);v.uvs=[];for(let i=0;i<v.positions.length;i+=3)v.uvs.push(v.positions[i],v.positions[i+2]);v.applyToMesh(m);return m;}
 function cyl(parts,hex,x,y,z,diam,hh,tess=8,top=null){const m=MeshBuilder.CreateCylinder("lab-piece",{diameterTop:top??diam,diameterBottom:diam,height:hh,tessellation:tess},scene);m.position.set(x,y,z);parts.push(tint(m,hex));return m;}
 const merge=(parts,name,node=root)=>{const m=Mesh.MergeMeshes(parts,true,true);m.name=name;return bound(m,node,pigments);};
 function glyph(parts,id,x,y,z,scale=.14,sign=1){
  const t=.030*scale/.14,dep=.012,col="#f7e2a1";
  if(id==="a"){box(parts,col,x-.047*scale/.14,y,z,t,.19*scale/.14,dep,-.34);box(parts,col,x+.047*scale/.14,y,z,t,.19*scale/.14,dep,.34);box(parts,col,x,y-.025*scale/.14,z,.11*scale/.14,t,dep);}
  else if(id==="b"){box(parts,col,x-.045*scale/.14,y,z,t,.20*scale/.14,dep);for(const yy of [-.077,0,.077])box(parts,col,x+.015*scale/.14,y+yy*scale/.14,z,.12*scale/.14,t,dep);for(const yy of [-.039,.039])box(parts,col,x+.070*scale/.14,y+yy*scale/.14,z,t,.075*scale/.14,dep);}
  else {box(parts,col,x,y,z,.17*scale/.14,t,dep);box(parts,col,x,y,z,t,.17*scale/.14,dep);box(parts,col,x,y,z,t,.17*scale/.14,dep,Math.PI/4);box(parts,col,x,y,z,t,.17*scale/.14,dep,-Math.PI/4);}
 }
 function plaque(bench,sign,id,xOffset=0){
  const x=bench.x+xOffset,y=bench.h+.145,z=bench.z+sign*(bench.d*.5-.09);
  box(staticParts,"#6c4e39",x,y-.09,z,.48,.09,.25);
  box(staticParts,"#1c4958",x,y+.045,z,.40,.28,.07);
  box(staticParts,"#b89758",x,y+.19,z,.44,.038,.093);
  glyph(staticParts,id,x,y+.04,z+sign*.045);
 }
 plaque(a,-1,"a");plaque(b,1,"b");plaque(card,1,"decoy");
 // A physical folio at the fourth tabletop. Original geometric symbols
 // match the authored card; textual reading is an ordinary interaction.
 const cx=card.x,cy=card.h+.23,cz=card.z-card.d*.40;
 box(staticParts,"#6c4e39",cx,card.h+.05,cz,.80,.10,.29);
 box(staticParts,"#e5d8b1",cx,cy,cz,.76,.34,.055);
 box(staticParts,"#ad874c",cx,cy+.18,cz,.79,.028,.075);
 // Symbol blocks on physical recipe folio: A, B and ring swatch.
 for(const [id,off,col] of [["a",-.24,"#487681"],["b",0,"#536e85"],["decoy",.24,"#366779"]]){
  box(staticParts,col,cx+off,cy,cz-.037,.19,.23,.022);
  if(id!=="decoy")glyph(staticParts,id,cx+off,cy,cz-.053,.11,-1);
  else{const circle=lowRing("folio-ring",.11,.018,10);circle.rotation.x=Math.PI/2;circle.position.set(cx+off,cy,cz-.056);staticParts.push(tint(circle,"#8be1ef"));}
 }
 const gaugeX=pot.x+pot.w*.39,gaugeZ=pot.z-.05,gaugeY=pot.h+.36;
 box(staticParts,"#725236",gaugeX,pot.h+.07,gaugeZ,.33,.13,.37);
 cyl(staticParts,"#b69a62",gaugeX,pot.h+.22,gaugeZ,.13,.31,8);
 // Stand and bezel, with movable color ring later sharing the liquid mat.
 const bezel=lowRing("instrumento-bezel",.31,.064,14);bezel.rotation.z=Math.PI/2;bezel.position.set(gaugeX,gaugeY,gaugeZ);staticParts.push(tint(bezel,"#b39257"));
 merge(staticParts,"Poções · ficha, placas originais e suporte de verificação");
 const gauge=bound(lowRing("Poções · anel de estabilidade",.215,.036,12),root,liquid);gauge.rotation.z=Math.PI/2;gauge.position.set(gaugeX,gaugeY,gaugeZ);
 const surface=bound(MeshBuilder.CreateCylinder("Poções · superfície interativa",{diameter:.515,height:.020,tessellation:16},scene),root,liquid);surface.position.set(impact.x,impact.y,impact.z);
 // The two identified vials themselves become carried objects: their
 // source meshes do not leave a duplicate prop when picked up.
 function vial(id,col,bench,sign){
  const node=new TransformNode("Poções · frasco "+id,scene);node.parent=root;
  const parts=[],kind=id==="Orvalina"?0:id==="Bruma"?1:2,sides=kind===0?10:kind===1?6:8;
  // Same hand grip at local Y .12 and mouth at .307. Distinct hand-painted
  // glass silhouettes remain sealed models of fictional ingredients.
  const foot=kind===0?.132:kind===1?.126:.143,bowl=kind===0?.184:kind===1?.156:.170;
  cyl(parts,"#48514e",0,.018,0,foot,.036,sides);
  cyl(parts,col,0,.072,0,foot,.072,sides,bowl);
  cyl(parts,col,0,.144,0,bowl,.074,sides,kind===1?.147:bowl*.92);
  cyl(parts,col,0,.203,0,kind===1?.147:bowl*.92,.044,sides,.100);
  cyl(parts,col,0,.244,0,.093,.080,8);
  cyl(parts,"#ad8845",0,.270,0,.111,.026,7);
  cyl(parts,"#d4ba82",0,.290,0,.11,.045,8);
  // Original seal on front/back and a narrow embossed accent on shoulder.
  // It intentionally encodes no A/B or recipe hints: lesson labels remain
  // the separate existing dynamic labelData meshes with their correct signs.
  const seal=kind===0?"#8d633e":kind===1?"#2c587e":"#684758";
  for(const s of [-1,1]){
    const dz=s*.092;
    box(parts,seal,0,.132,dz,.126,.088,.012);
    box(parts,"#eddfb4",0,.132,dz+s*.009,.104,.067,.007);
    box(parts,seal,0,.132,dz+s*.014,.050,.042,.006,Math.PI/4);
    box(parts,"#b99453",0,.132,dz+s*.019,.021,.020,.004,Math.PI/4);
  }
  cyl(parts,"#bc9853",0,.038,0,foot+.013,.015,sides);
  merge(parts,"Poções · frasco didático "+id,node);
  const origin=new Vector3(bench.x+.02,bench.h+.018,bench.z+sign*.49);
  node.position.copyFrom(origin);return {node,origin};
 }
 const bottles={a:vial("Orvalina","#c69b49",a,-1),b:vial("Bruma","#4a9dcc",b,1)};
 const decoy=vial("sem identificação","#866970",card,1); // never carried
 const bubblesRoot=new TransformNode("Poções · reação acima do caldeirão",scene);bubblesRoot.parent=root;bubblesRoot.position.set(impact.x,impact.y,impact.z);
 const bubbleParts=[];
 for(let i=0;i<6;i++){const angle=i*Math.PI/3,m=MeshBuilder.CreateSphere("poção-mote",{diameter:.055+(i%3)*.015,segments:3},scene);m.position.set(Math.cos(angle)*(.06+i*.018),.07+(i%3)*.055,Math.sin(angle)*(.06+i*.018));bubbleParts.push(m);}
 const bubbles=bound(Mesh.MergeMeshes(bubbleParts,true,true),bubblesRoot,bubblesMat);bubbles.name="Poções · seis motes reutilizados";
 bubblesRoot.setEnabled(false);
 const stream=bound(MeshBuilder.CreateCylinder("Poções · fio da boca do frasco",{diameter:.042,height:1,tessellation:6},scene),root,bubblesMat);stream.setEnabled(false);
 // The next lesson exposes a real marked dial on the existing bench;
 // each interaction moves the pointer one mark. No new UI scene or lights.
 const measureRoot=new TransformNode("Poções · medidor de marcas",scene);measureRoot.parent=root;
 const dialX=pot.x+pot.w*.29,dialY=pot.h+.63,dialZ=pot.z+pot.d*.22;
 const dialParts=[];box(dialParts,"#8b714d",dialX-.20,pot.h+.235,dialZ,.065,.43,.085);box(dialParts,"#8b714d",dialX+.20,pot.h+.235,dialZ,.065,.43,.085);box(dialParts,"#6b4e38",dialX,dialY,dialZ,.61,.46,.09);box(dialParts,"#244d5e",dialX,dialY,dialZ+.058,.55,.397,.032);
 for(let j=0;j<4;j++){const x=dialX-.19+j*.126;box(dialParts,j?"#e2cb89":"#7299a5",x,dialY+.072,dialZ+.087,.026,j?.12:.19,.020);}
 // Two low-poly measuring scoops aligned to their original A/B vials.
 for(const bench of [a,b]){box(dialParts,"#bb9b57",bench.x+.32,bench.h+.065,bench.z,.065,.06,.37);box(dialParts,"#9c824f",bench.x+.32,bench.h+.07,bench.z+.21,.16,.065,.17);}
 const dialMesh=merge(dialParts,"Poções · régua de símbolos 0–3 e colheres de treino",measureRoot);
 const needlePieces=[];box(needlePieces,"#f0ba49",0,0,0,.037,.22,.025);const needle=merge(needlePieces,"Poções · indicador móvel",measureRoot);needle.position.set(dialX-.19,dialY,dialZ+.114);
 const trayCards=[];for(let j=0;j<2;j++){const pp=[];box(pp,j?"#436f92":"#bf9246",card.x-.24+j*.48,card.h+.065,card.z+.19,.36,.065,.27);trayCards.push(merge(pp,"Poções · ficha arquivada "+j,measureRoot));}
 const trayOrigins=trayCards.map(m=>m.position.clone());
 // Reuse the two existing archive-card meshes as the ink plate and its
 // original 12-triangle mark. Swap the same buffer and restore it on exit.
 const inkPlate=trayCards[0],inkMark=trayCards[1],inkOriginal=VertexData.ExtractFromMesh(inkMark,true,true);
 const plateX=pot.x-pot.w*.27,plateY=pot.h+.075,plateZ=pot.z-pot.d*.27;
 const inkData=new VertexData(),inkPositions=[],inkIndices=[],inkColors=[],inkNormals=[],inkUV=[];
 for(const [dx,dz,w,d,ry] of [[0,0,.22,.035,Math.PI/4],[0,0,.22,.035,-Math.PI/4],[0,0,.10,.03,0],[0,.087,.11,.025,0],[0,-.087,.11,.025,0],[0,0,.025,.18,0]]){
  const base=inkPositions.length/3,c=Math.cos(ry),s=Math.sin(ry);
  for(const [u,v] of [[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]){inkPositions.push(plateX+dx+u*c+v*s,plateY+.036,plateZ+dz-u*s+v*c);inkColors.push(.95,.84,.56,1);inkNormals.push(0,1,0);inkUV.push(u,v);}
  inkIndices.push(base,base+2,base+1,base,base+3,base+2);
 }
 Object.assign(inkData,{positions:inkPositions,indices:inkIndices,colors:inkColors,normals:inkNormals,uvs:inkUV});
 let inkMode=false;

 const labels=Object.fromEntries(layout.actors.map(a=>[a.id,a.label]));
 function setMeasure(view){
  const on=view.lesson===POTION_MEASURES_ID;measureRoot.setEnabled(on);needle.position.set(dialX-.19,dialY,dialZ+.114);needle.rotation.setAll(0);trayCards.forEach((m,i)=>m.position.copyFrom(trayOrigins[i]));
  const names={ [POTION_ACTORS.card]:"Cartão de medição / bandeja", [POTION_ACTORS.a]:"Selecionar escala A", [POTION_ACTORS.b]:"Selecionar escala B", [POTION_ACTORS.pot]:view.step===12?"Devolver utensílio e limpar bancada":"Ajustar uma marca no medidor", [POTION_ACTORS.gauge]:"Conferir a medida observada", [POTION_ACTORS.decoy]:"Frasco fora da ficha"};
  for(const actor of layout.actors)actor.label=on?names[actor.id]:labels[actor.id];
  if(on){dialMesh.setEnabled(true);needle.setEnabled(true);for(const [id,obj] of Object.entries(bottles)){obj.node.setEnabled(true);obj.node.position.copyFrom(obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
   surface.setEnabled(false);needle.position.x=dialX-.19+view.marks*.126;trayCards.forEach((m,j)=>m.setEnabled(view.archived>j));
   tintLiquid(view.verified?colors.stable:view.scale==="a"?colors.a:view.scale==="b"?colors.b:colors.base);
  }else surface.setEnabled(true);
 }
 // Small original labels attached to the sealed physical objects, rather
 // than a menu illustration. 52 triangles total for the three signs.
 const labelMat=material("ícones de classificação","#ffffff");labelMat.backFaceCulling=false;
 function labelData(shape,letter,sign){
  const positions=[],indices=[],rgba=[],normal=[];
  const poly=(points,hex,z)=>{const base=positions.length/3,c=Color3.FromHexString(hex);for(const [x,y] of points){positions.push(x,y,z);rgba.push(c.r,c.g,c.b,1);normal.push(0,0,sign);}for(let j=1;j<points.length-1;j++)indices.push(base,base+j,base+j+1);};
  const rect=(x,y,w,h,col,z)=>poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],col,z);
  const z=sign*.102;rect(0,.15,.29,.18,"#1d3546",z);
  if(shape==="moon"||shape==="sun"||shape==="glow"){
   const disc=(cx,rad,color,depth)=>{const points=[];for(let j=0;j<8;j++){const t=j*Math.PI/4;points.push([cx+Math.cos(t)*rad,.15+Math.sin(t)*rad]);}poly(points,color,depth);};
   disc(shape==="moon"?-.024:0,.07,shape==="moon"?"#c7b0f2":shape==="glow"?"#fff3a6":"#efc967",z+sign*.002);
   if(shape==="moon")disc(.021,.063,"#1d3546",z+sign*.004);
  }else if(shape==="circle"){const points=[];for(let j=0;j<8;j++){const t=j*Math.PI/4;points.push([-.072+Math.cos(t)*.060,.15+Math.sin(t)*.060]);}poly(points,"#68c5e8",z+sign*.002);}
  else poly([[-.074,.222],[-.012,.15],[-.074,.078],[-.136,.15]],"#c1c7c9",z+sign*.002);
  const ink="#f6e9bc",zz=z+sign*.004;
  if(letter==="O"){for(const d of [-1,1]){rect(.072+d*.032,.15,.017,.109,ink,zz);rect(.072,.15+d*.052,.069,.017,ink,zz);}}
  else if(letter==="A"){rect(.040,.15,.016,.124,ink,zz);rect(.104,.15,.016,.124,ink,zz);rect(.072,.205,.075,.015,ink,zz);rect(.072,.15,.075,.015,ink,zz);}
  else if(letter==="B"){rect(.040,.15,.016,.124,ink,zz);rect(.104,.15,.016,.124,ink,zz);for(const y of [.094,.15,.206])rect(.072,y,.075,.015,ink,zz);}
  const data=new VertexData();data.positions=positions;data.indices=indices;data.colors=rgba;data.normals=normal;return data;
 }
 function identifyLabel(obj,shape,letter,sign){
  const mesh=new Mesh("Poções · etiqueta "+shape+" "+letter,scene);labelData(shape,letter,sign).applyToMesh(mesh);return bound(mesh,obj.node,labelMat);
 }
 const idLabels=[identifyLabel(bottles.a,"circle","O",-1),identifyLabel(bottles.b,"diamond","B",1),identifyLabel(decoy,"circle","B",1)];
 const identityObjects={...bottles,decoy};
 const sortPoint=new Vector3(pot.x+pot.w*.27,pot.h+.018,pot.z+pot.d*.32);
 const isolationPoint=new Vector3(card.x+card.w*.29,card.h+.018,card.z-card.d*.19);
 function setIdentity(view){
  const on=view.lesson===POTION_IDENTIFY_ID;idLabels.forEach(m=>m.setEnabled(on));
  if(!on){decoy.node.position.copyFrom(decoy.origin);decoy.node.rotationQuaternion=null;decoy.node.rotation.setAll(0);return;}
  const names={[POTION_ACTORS.card]:view.step===12?"Bandeja separada de conferência":"Índice de identificação",[POTION_ACTORS.a]:"Exemplar fechado · bancada esquerda",[POTION_ACTORS.b]:"Exemplar fechado · bancada direita",[POTION_ACTORS.decoy]:"Exemplar de conferência",[POTION_ACTORS.pot]:view.placed?"Recolher o exemplar conferido":"Suporte de classificação",[POTION_ACTORS.gauge]:"Conferir forma e etiqueta"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){
   obj.node.setEnabled(true);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);obj.node.position.copyFrom(key===view.placed?sortPoint:key==="decoy"&&view.quarantined?isolationPoint:obj.origin);
  }
  surface.setEnabled(false);
  tintLiquid(view.quarantined?"#d5a65d":view.confirmed?colors.stable:colors.base);
 }
 // Reuse the existing three label meshes and archive cards. Switch the
 // same vertex buffers only when the current exercise changes; no new mesh.
 let labelMode="identity";
 const secondSortPoint=new Vector3(pot.x+pot.w*.27,pot.h+.018,pot.z-pot.d*.28);
 function setLavender(view){
  const lavender=view.lesson===POTION_LAVENDER_ID,solar=view.lesson===POTION_SOLAR_ID,order=[POTION_ORDER_ID,POTION_RECIPE_ID,POTION_RATIO_ID].includes(view.lesson),infusion=view.lesson===POTION_INFUSION_ID,glow=view.lesson===POTION_GLOW_ID,on=lavender||solar||order||infusion||glow;
  const nextMode=order?"order":glow?"glow":on?"lavender":"identity";
  if(labelMode!==nextMode){
   labelMode=nextMode;
   const spec=order?[["circle","A",-1],["diamond","B",1],["circle","B",1]]:glow?[["moon","",-1],["glow","",1],["circle","B",1]]:on?[["moon","",-1],["sun","",1],["circle","B",1]]:[["circle","O",-1],["diamond","B",1],["circle","B",1]];
   spec.forEach(([shape,letter,sign],i)=>{labelData(shape,letter,sign).applyToMesh(idLabels[i]);idLabels[i].name="Poções · etiqueta "+shape+" "+letter;});
  }
  if(!on||infusion||glow)return;
  idLabels.forEach((mesh,i)=>mesh.setEnabled(i<2));
  const names=order?{[POTION_ACTORS.card]:view.step===10?"Arquivar sequência":"Cartão abstrato A → B",[POTION_ACTORS.a]:"Peça A · recipiente fechado",[POTION_ACTORS.b]:"Peça B · recipiente fechado",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:view.verified?"Recolher peça do suporte":"Dois suportes de ordem",[POTION_ACTORS.gauge]:"Conferir sequência"}:
    solar?{[POTION_ACTORS.card]:view.step===4?"Registro: efeito específico não documentado":view.step===7?"Arquivar observações":"Ficha de Margarida Solar",[POTION_ACTORS.a]:view.step===4?"Hipótese de efeito sem fonte":"Réplica lacrada · crescente",[POTION_ACTORS.b]:"Réplica lacrada · disco",[POTION_ACTORS.decoy]:"Recipiente anônimo · não autorizado",[POTION_ACTORS.pot]:view.placed.length?"Suporte · réplica em conferência":"Suporte de observação",[POTION_ACTORS.gauge]:"Índice de propriedades"}:
    {[POTION_ACTORS.card]:view.step===4?"Registro de propriedade: calmante":view.step===7?"Arquivar ficha de propriedade":"Ficha de Lavanda Lunar",[POTION_ACTORS.a]:"Réplica lacrada · crescente",[POTION_ACTORS.b]:view.step===4?"Hipótese alternativa: luminosa":"Réplica lacrada · disco",[POTION_ACTORS.decoy]:"Recipiente anônimo · não autorizado",[POTION_ACTORS.pot]:view.placed?"Suporte · réplica em conferência":"Suporte de comparação",[POTION_ACTORS.gauge]:"Índice de propriedades"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){
   const placed=lavender?key==="a"&&view.placed:view.placed.includes(key),point=order&&key==="b"?secondSortPoint:sortPoint;
   obj.node.setEnabled(true);obj.node.position.copyFrom(placed?point:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);
   if(placed){const anchor=layout.actors.find(a=>a.id===POTION_ACTORS.pot);obj.node.rotation.y=Math.atan2(anchor.x-point.x,anchor.z-point.z)+(key==="a"?Math.PI:0);}
  }
  measureRoot.setEnabled(true);dialMesh.setEnabled(false);needle.setEnabled(false);
  if(order&&!view.archived){
   trayCards.forEach((m,i)=>{const point=i?secondSortPoint:sortPoint;m.position.copyFrom(trayOrigins[i]);m.position.x+=point.x-(card.x-.24+i*.48);m.position.z+=point.z-(card.z+.19);m.position.y+=pot.h-card.h-.04;m.setEnabled(true);});
  }else{trayCards[0].setEnabled(view.archived||!order&&(view.step===4||view.step===5));trayCards[1].setEnabled(false);}
  surface.setEnabled(false);tintLiquid(view.property||view.verified?colors.stable:colors.base);
 }
 // Separate instruments reuse existing motes, ring, dial, pointer and archive
 // cards. The symbols are entirely fictional, not a real heating or mixing process.
 function setInstrument(view){
  const mix=view.lesson===POTION_MIX_ID,time=view.lesson===POTION_TIME_ID;if(!mix&&!time)return;
  for(const obj of Object.values(identityObjects)){obj.node.setEnabled(true);obj.node.position.copyFrom(obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  const names=mix?{[POTION_ACTORS.card]:view.step===5?"Arquivar observação":"Cartão de consistência",[POTION_ACTORS.a]:"Frasco fechado · não utilizado",[POTION_ACTORS.b]:"Frasco fechado · não utilizado",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:view.step<2?"Acionar modelo de luz":"Comando de circulação fictício",[POTION_ACTORS.gauge]:"Conferir padrão de consistência"}:
   {[POTION_ACTORS.card]:view.step===7?"Arquivar leituras":"Cartão de faixa e ciclos",[POTION_ACTORS.a]:"Frasco fechado · não utilizado",[POTION_ACTORS.b]:"Contador de ciclos simbólicos",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:"Ajustar seletor simbólico",[POTION_ACTORS.gauge]:"Conferir marcadores"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  measureRoot.setEnabled(true);trayCards.forEach(m=>m.setEnabled(false));
  bubblesRoot.rotation.setAll(0);bubblesRoot.position.set(impact.x,impact.y,impact.z);bubblesRoot.scaling.setAll(1);
  if(mix){
   dialMesh.setEnabled(false);needle.setEnabled(view.step>=2&&view.step<5);surface.setEnabled(true);
   needle.position.set(impact.x+.12,impact.y+.15,impact.z);needle.rotation.z=.45;
   const disturbed=view.step===2||view.step===3;bubblesRoot.setEnabled(disturbed);bubblesRoot.scaling.setAll(view.step===2?1.4:.75);
   tintLiquid(view.step<2?colors.base:view.step===2?"#625485":view.step===3?"#668faf":colors.stable);
   bubblesMat.diffuseColor=Color3.FromHexString("#e7cf8d");bubblesMat.emissiveColor=bubblesMat.diffuseColor.scale(.72);
   if(view.archived)trayCards[0].setEnabled(true);
  }else{
   surface.setEnabled(false);dialMesh.setEnabled(true);needle.setEnabled(true);
   const mark=view.band==="azul"?2:view.band==="intermediária"?1:0;needle.position.x=dialX-.19+mark*.126;
   tintLiquid(view.band==="azul"?colors.stable:view.band==="intermediária"?"#d5a65d":colors.base);
   if(view.archived)trayCards[0].setEnabled(true);
   else for(let j=0;j<2;j++){const m=trayCards[j];m.position.copyFrom(trayOrigins[j]);m.position.x+=b.x-(card.x-.24+j*.48)+j*.39;m.position.z+=b.z-(card.z+.19);m.position.y+=b.h-card.h;m.setEnabled(j<view.cycles);}
  }
 }
 // Reuse the same sealed models and emissive ring. These are localized
 // demonstrations, not recipe simulation or application to a living target.
 function setPotionDemo(view){
  const infusion=view.lesson===POTION_INFUSION_ID,glow=view.lesson===POTION_GLOW_ID;if(!infusion&&!glow)return;
  idLabels.forEach((mesh,i)=>mesh.setEnabled(i<2));
  const names=infusion?{[POTION_ACTORS.card]:view.step===7?"Arquivar observação da infusão":"Ficha de Infusão Calmante",[POTION_ACTORS.a]:"Réplica lacrada · crescente",[POTION_ACTORS.b]:"Réplica fora da ficha",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:view.step===3?"Acionar modelo visual de infusão":view.step===5?"Desativar e recolher réplica":"Suporte de demonstração",[POTION_ACTORS.gauge]:"Observar padrão de luz suave"}:
   {[POTION_ACTORS.card]:view.step===8?"Arquivar observação de brilho":"Ficha de Brilho Suave",[POTION_ACTORS.a]:"Réplica fora da ficha",[POTION_ACTORS.b]:"Réplica lacrada de brilho · modelo genérico",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:view.step===3?"Acionar emissão do anel":view.step===5?"Desativar emissão":view.step===6?"Recolher réplica lacrada":"Suporte de demonstração",[POTION_ACTORS.gauge]:"Anel inanimado de brilho"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){
   const placed=key===(infusion?"a":"b")&&view.placed;
   obj.node.setEnabled(true);obj.node.position.copyFrom(placed?sortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);
   if(placed){const anchor=layout.actors.find(a=>a.id===POTION_ACTORS.pot);obj.node.rotation.y=Math.atan2(anchor.x-sortPoint.x,anchor.z-sortPoint.z)+(key==="a"?Math.PI:0);}
  }
  measureRoot.setEnabled(true);dialMesh.setEnabled(false);needle.setEnabled(false);trayCards[0].setEnabled(view.archived);trayCards[1].setEnabled(false);
  surface.setEnabled(infusion&&view.active);
  bubblesRoot.setEnabled(infusion&&view.active);bubblesRoot.position.set(impact.x,impact.y+.06,impact.z);bubblesRoot.rotation.setAll(0);bubblesRoot.scaling.setAll(.85);
  tintLiquid(view.active?(infusion?"#ad98d9":"#f2d583"):colors.base,view.active?.70:.12);
  if(infusion&&view.active){bubblesMat.diffuseColor=Color3.FromHexString("#ebd7ff");bubblesMat.emissiveColor=bubblesMat.diffuseColor.scale(.7);}
 }
 function setRecipeRatio(view){
  const recipe=view.lesson===POTION_RECIPE_ID,ratio=view.lesson===POTION_RATIO_ID;if(!recipe&&!ratio)return;
  const names={[POTION_ACTORS.card]:recipe?"Ficha atual · B → A":"Cartão abstrato · A:1 B:2",[POTION_ACTORS.a]:recipe?"Réplica A · lacrada":"Selecionar contador A",[POTION_ACTORS.b]:recipe?"Réplica B · lacrada":"Selecionar contador B",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:recipe?"Suporte de leitura B–A":"Avançar marcador simbólico",[POTION_ACTORS.gauge]:recipe?"Conferir sequência":"Conferir leitura"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){obj.node.setEnabled(true);obj.node.position.copyFrom(recipe&&view.placed.includes(key)?key==="b"?sortPoint:secondSortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  idLabels.forEach((m,i)=>m.setEnabled(i<2));measureRoot.setEnabled(true);dialMesh.setEnabled(ratio);needle.setEnabled(ratio);surface.setEnabled(false);bubblesRoot.setEnabled(false);
  if(ratio){needle.position.x=dialX-.19+view.marks*.126;trayCards.forEach((m,i)=>{m.position.copyFrom(trayOrigins[i]);m.setEnabled(i===0?view.step>=4:view.step>=8);});}
  else trayCards.forEach((m,i)=>{m.position.copyFrom(trayOrigins[i]);m.setEnabled(view.verified&&(i===0||view.archived));});
  tintLiquid(view.verified?colors.stable:colors.base);
 }
 function setLateDemo(v){
 const t=potionLateSpec(v.lesson),n=Number(v.lesson.slice(-2));
 const names={[POTION_ACTORS.card]:"Ficha · "+t.title,[POTION_ACTORS.a]:n<=20||[23,25,28].includes(n)?"Réplica A lacrada":"Selecionar marcador A",[POTION_ACTORS.b]:n<=20||[23,25,28].includes(n)?"Réplica B lacrada":"Selecionar marcador B",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:n===23?"Suportes separados A–B":n===24?"Controle de marcas reversível":"Controle do modelo fechado",[POTION_ACTORS.gauge]:"Conferir indicador da ficha"};
 for(const actor of layout.actors)actor.label=names[actor.id];
 if(labelMode!=="order"){labelMode="order";const tags=[["circle","A",-1],["diamond","B",1],["circle","B",1]];idLabels.forEach((m,i)=>labelData(...tags[i]).applyToMesh(m,true));}
 idLabels.forEach((m,i)=>m.setEnabled(i<2));
 for(const [key,obj] of Object.entries(identityObjects)){obj.node.setEnabled(true);obj.node.position.copyFrom(v.placed.includes(key)?(key==="b"&&n===23||key==="a"&&n===28)?secondSortPoint:sortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
 measureRoot.setEnabled(true);dialMesh.setEnabled([21,22,24,25,26,27,28].includes(n));needle.setEnabled([21,22,24,25,26,27,28].includes(n));needle.position.set(dialX-.19+v.marks*.126,dialY,dialZ+.114);needle.rotation.setAll(0);
 trayCards.forEach((m,i)=>{m.position.copyFrom(trayOrigins[i]);m.setEnabled(i<v.cardCount);});
 surface.setEnabled(v.active&&v.cardCount<2);bubblesRoot.setEnabled(v.active);bubblesRoot.position.set(impact.x,impact.y+.07,impact.z);bubblesRoot.rotation.setAll(0);
 const patterns={gotas:[.48,.72,.48,"#8fddeb"],floral_inicial:[1.22,.5,1.22,"#987dac"],floral_preservado:[.64,1.15,.64,"#b7e398"],amostra_a:[1.28,.7,1.28,"#d99c65"],amostra_b:[.58,1.1,.58,"#72d1df"],ocorrencia:[1.45,.6,.8,"#dca56a"],acompanhada:[.78,.88,.91,"#c9e3a2"],seguranca_divergente:[1.50,.55,.82,"#d8865a"],seguranca_corrigida:[.45,1,.55,"#85c5bc"],caderno_a:[.80,.9,1.2,"#bc9ccb"],caderno_b:[1.18,.6,.6,"#79b8e1"],aplicacao_final:[.54,1.3,.54,"#d0b873"]};
 const p=patterns[v.pattern];bubblesRoot.scaling.set(p?.[0]??1,p?.[1]??1,p?.[2]??1);tintLiquid(p?.[3]??colors.base,p ? .46 : .12);
 }
 function setS2Demo(view){
  const on=POTION_S2_IDS.includes(view.lesson),ink=view.lesson===POTION_INK_ID;
  if(inkMode!==ink){inkMode=ink;(ink?inkData:inkOriginal).applyToMesh(inkMark,true);}
  if(!on)return;
  if(potionLateSpec(view.lesson)){setLateDemo(view);return;}
  const reaction=view.lesson===POTION_REACTION_ID,rhythm=view.lesson===POTION_RHYTHM_ID,focus=view.lesson===POTION_FOCUS_ID;
  const names={[POTION_ACTORS.card]:reaction?"Ficha · divergência registrada":rhythm?"Ficha · dois padrões de ritmo":focus?"Ficha · Poção de Foco Leve":"Ficha · Poção de Tinta Reveladora",[POTION_ACTORS.a]:rhythm?"Selecionar padrão irregular":focus?"Réplica A lacrada · Foco Leve":"Réplica fora da ficha",[POTION_ACTORS.b]:rhythm?"Selecionar padrão regular":ink?"Réplica B lacrada · Tinta Reveladora":"Réplica fora da ficha",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:reaction?"Controle de reação simulada":rhythm?"Controle de ritmo simbólico":focus?"Suporte de convergência":"Placa de revelação · comando do modelo",[POTION_ACTORS.gauge]:reaction?"Conferir divergência ou repouso":rhythm?"Conferir padrão indicado":focus?"Conferir distribuição dos motes":"Comparar marca da placa"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){obj.node.setEnabled(true);obj.node.position.copyFrom(view.placed===key?sortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  idLabels.forEach((m,i)=>m.setEnabled(i<2));measureRoot.setEnabled(true);dialMesh.setEnabled(reaction||rhythm);needle.setEnabled(reaction||rhythm);
  const mark=reaction?view.active?3:0:rhythm?view.pattern==="irregular"?1:view.pattern==="regular"?2:0:0;
  needle.position.set(dialX-.19+mark*.126,dialY,dialZ+.114);needle.rotation.setAll(0);
  trayCards.forEach((m,i)=>{m.position.copyFrom(trayOrigins[i]);m.setEnabled(view.archived||(rhythm&&(i===0?view.step>=4:view.step>=8)));});
  if(ink){inkPlate.position.set(plateX-(card.x-.24),plateY-(card.h+.065),plateZ-(card.z+.19));inkPlate.setEnabled(true);inkMark.position.setAll(0);inkMark.setEnabled(view.active);}
  surface.setEnabled(!ink&&view.active);bubblesRoot.setEnabled(!ink&&view.active);bubblesRoot.position.set(impact.x,impact.y+.07,impact.z);bubblesRoot.rotation.setAll(0);
  const crowded=view.pattern==="divergente"||view.pattern==="irregular"||view.pattern==="disperso";
  bubblesRoot.scaling.setAll(crowded?1.35:view.pattern==="convergente"?.31:.86);
  tintLiquid(view.active?(crowded?"#dc9a58":ink?"#d7ca85":focus?"#a2dbbc":"#79d5df"):colors.base,view.active?.46:.12);
 }
 // Independent exam visuals only: never write a lesson record or invoke
 // the ordinary lab action. The neutral fixtures stay identical.
 function setExam(view){
  if(view.lesson!==POTION_S1_EXAM)return;
  const revision=view.index===0,ratio=view.index===1;
  const names={[POTION_ACTORS.card]:revision?"Prova · ficha revisada A–B":ratio?"Prova · cartão simbólico B:2 A:1":"Prova · alvo de Limpeza Encantada",[POTION_ACTORS.a]:ratio?"Selecionar contador A":"Réplica A lacrada",[POTION_ACTORS.b]:ratio?"Selecionar contador B":"Réplica B lacrada",[POTION_ACTORS.decoy]:"Recipiente sem ficha",[POTION_ACTORS.pot]:revision?"Suportes de leitura":ratio?"Controle do contador didático":"Suporte de demonstração fechada",[POTION_ACTORS.gauge]:"Indicador · conferir observação"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  if(labelMode!=="order"){labelMode="order";const spec=[["circle","A",-1],["diamond","B",1],["circle","B",1]];idLabels.forEach((mesh,i)=>labelData(...spec[i]).applyToMesh(mesh,true));}
  idLabels.forEach((m,i)=>m.setEnabled(i<2));
  for(const [key,obj] of Object.entries(identityObjects)){obj.node.setEnabled(true);obj.node.position.copyFrom(view.placed.includes(key)?revision&&key==="b"?secondSortPoint:sortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  measureRoot.setEnabled(true);dialMesh.setEnabled(ratio);needle.setEnabled(ratio);needle.position.set(dialX-.19+view.marks*.126,dialY,dialZ+.114);needle.rotation.setAll(0);
  trayCards.forEach((m,i)=>{m.position.copyFrom(trayOrigins[i]);m.setEnabled(view.archived||ratio&&(i===0?view.step>=5:view.step>=8));});
  surface.setEnabled(view.active);bubblesRoot.setEnabled(view.active&&!view.clear);bubblesRoot.position.set(impact.x,impact.y+.06,impact.z);bubblesRoot.scaling.setAll(1);bubblesRoot.rotation.setAll(0);
  tintLiquid(view.active?view.clear?"#9cdad8":"#8e7559":colors.base,view.clear?.55:.12);
 }
 function setCleaningDemo(view){
  if(view.lesson!==POTION_CLEAN_ID&&view.lesson!==POTION_HYGIENE_ID)return;
  const clean=view.lesson===POTION_CLEAN_ID;
  for(const obj of Object.values(bottles))obj.node.setEnabled(false);idLabels.forEach((mesh,i)=>mesh.setEnabled(i<2));
  const names={[POTION_ACTORS.card]:clean?"Ficha · limpeza encantada":"Ficha · higiene de dois utensílios",[POTION_ACTORS.a]:clean?"Réplica lacrada de limpeza":"Utensílio didático A",[POTION_ACTORS.b]:clean?"Réplica fora da ficha":"Utensílio didático B",[POTION_ACTORS.decoy]:"Recipiente não autorizado",[POTION_ACTORS.pot]:"Suporte de demonstração",[POTION_ACTORS.gauge]:"Indicador de estado do simulador"};
  for(const actor of layout.actors)actor.label=names[actor.id];
  for(const [key,obj] of Object.entries(identityObjects)){const placed=view.placed&&key===(clean||view.step<7?"a":"b");obj.node.setEnabled(true);obj.node.position.copyFrom(placed?sortPoint:obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  measureRoot.setEnabled(true);dialMesh.setEnabled(false);needle.setEnabled(false);trayCards[0].setEnabled(view.archived);trayCards[1].setEnabled(!clean&&view.verified);
  surface.setEnabled(view.active);bubblesRoot.setEnabled(view.active&&!view.clarity);
  tintLiquid(view.active?view.clarity?"#9cdad8":"#8e7559":colors.base,view.clarity?.55:.12);
 }
 const handFallback=new Vector3(),bowl=new Vector3(impact.x,impact.y,impact.z);
 let currentView={lesson:"y1_pocoes_01",step:0},step=0,pouring=null,disposed=false,enabled=true,lastColor=colors.base,pourPose=null,gripPoint=null,mouthPoint=null;
 const tintLiquid=(color,intensity=.24)=>{
  const c=typeof color==="string"?Color3.FromHexString(color):color;
  liquid.diffuseColor.copyFrom(c);liquid.emissiveColor.copyFrom(c.scale(intensity));
  bubblesMat.diffuseColor.copyFrom(c);bubblesMat.emissiveColor.copyFrom(c.scale(.65));lastColor=c.toHexString();
 };
 const colorFor=step=>step>=6?colors.stable:step>=5?colors.b:step>=3?colors.a:colors.base;
 function setBottleStates(){
  for(const [id,obj] of Object.entries(bottles)){
    const picked=id==="a"?step>=2:step>=4,used=id==="a"?step>=3:step>=5;
    obj.node.setEnabled(!used||pouring?.id===id);
    if(!picked){obj.node.position.copyFrom(obj.origin);obj.node.rotationQuaternion=null;obj.node.rotation.setAll(0);}
  }
 }
 function refresh(progress,examVisual=null){pourPose?.end();pourPose=null;currentView=examVisual??activePotionPracticeView(progress);step=currentView.step;pouring=null;setBottleStates();tintLiquid(colorFor(step));bubblesRoot.setEnabled(false);bubblesRoot.rotation.setAll(0);bubblesRoot.scaling.setAll(1);stream.setEnabled(false);setMeasure(currentView);setIdentity(currentView);setLavender(currentView);setInstrument(currentView);setPotionDemo(currentView);setCleaningDemo(currentView);setRecipeRatio(currentView);setS2Demo(currentView);setExam(currentView);}
 function applied(result,hand,now,poseContext=null){
  if(!result?.changed)return;if(result.lesson!==POTION_LESSON_ID){refresh(result.progress);return;}const before=step;step=result.step;currentView=activePotionPracticeView(result.progress);
  if(step===3||step===5){
    const id=step===3?"a":"b";
    pourPose?.end();pourPose=createPotionPourPose(poseContext?.handNode,poseContext?.groups);
    pourPose?.begin();
    pouring={id,start:now,from:hand?.clone?.()??bottles[id].node.position.clone(),playerStart:poseContext?.player?.position.clone()??null,fromColor:Color3.FromHexString(colorFor(before)),toColor:Color3.FromHexString(colorFor(step))};
  }else{pouring=null;tintLiquid(colorFor(step));}
  setBottleStates();
 }
 function update(now,position,hand=null,yaw=0){
  if(disposed||!enabled||currentView.lesson===POTION_MEASURES_ID||currentView.lesson===POTION_TIME_ID||currentView.lesson===POTION_RATIO_ID)return;
  if(currentView.lesson===POTION_S1_EXAM){if(currentView.carried){handFallback.set(position.x+Math.sin(yaw)*.40,.95,position.z+Math.cos(yaw)*.40);const node=identityObjects[currentView.carried].node;node.position.copyFrom(hand??handFallback);node.position.y-=.09;node.rotation.set(0,yaw,.05);}return;}
  if(POTION_S2_IDS.includes(currentView.lesson)){
   if(currentView.carried){handFallback.set(position.x+Math.sin(yaw)*.40,.95,position.z+Math.cos(yaw)*.40);const node=identityObjects[currentView.carried].node;node.position.copyFrom(hand??handFallback);node.position.y-=.09;node.rotation.set(0,yaw,.05);}
   if(currentView.active&&!reducedMotion&&currentView.lesson!==POTION_INK_ID){const irregular=currentView.pattern==="divergente"||currentView.pattern==="irregular";bubblesRoot.rotation.y=now*.0012+(irregular?.25*Math.sin(now*.007):0);bubblesRoot.position.y=impact.y+.07+Math.sin(now*.0016)*.018;}
   return;
  }
  if(currentView.lesson===POTION_INFUSION_ID||currentView.lesson===POTION_GLOW_ID){
   if(currentView.carried){handFallback.set(position.x+Math.sin(yaw)*.40,.95,position.z+Math.cos(yaw)*.40);const node=identityObjects[currentView.carried].node;node.position.copyFrom(hand??handFallback);node.position.y-=.09;node.rotation.set(0,yaw,.05);}
   if(currentView.active&&!reducedMotion){
    if(currentView.lesson===POTION_INFUSION_ID){bubblesRoot.rotation.y=now*.0007;bubblesRoot.position.y=impact.y+.06+Math.sin(now*.002)*.024;}
    else liquid.emissiveColor.copyFrom(Color3.FromHexString("#f2d583").scale(.64+.09*Math.sin(now*.0018)));
   }
   return;
  }
  if(currentView.lesson===POTION_MIX_ID){
   if(!reducedMotion&&currentView.step>=2&&currentView.step<4){const angle=now*.002;bubblesRoot.rotation.y=angle;needle.position.x=impact.x+Math.cos(angle)*.12;needle.position.z=impact.z+Math.sin(angle)*.12;needle.rotation.y=angle;}
   return;
  }
  if(currentView.lesson===POTION_IDENTIFY_ID||currentView.lesson===POTION_LAVENDER_ID||currentView.lesson===POTION_SOLAR_ID||currentView.lesson===POTION_ORDER_ID||currentView.lesson===POTION_CLEAN_ID||currentView.lesson===POTION_HYGIENE_ID||currentView.lesson===POTION_RECIPE_ID){
   if(currentView.carried){handFallback.set(position.x+Math.sin(yaw)*.40,.95,position.z+Math.cos(yaw)*.40);const node=identityObjects[currentView.carried].node;node.position.copyFrom(hand??handFallback);node.position.y-=.09;node.rotation.set(0,yaw,.05);}
   return;
  }
  const carrying=step===2?"a":step===4?"b":null;
  if(carrying){
    handFallback.set(position.x+Math.sin(yaw)*.40,.95,position.z+Math.cos(yaw)*.40);
    const v=bottles[carrying].node;v.position.copyFrom(hand??handFallback);v.position.y-=.09;v.rotationQuaternion=null;v.rotation.set(0,yaw,.05);
  }
  if(!pouring)return;
  const displaced=pouring.playerStart&&Vector3.DistanceSquared(position,pouring.playerStart)>.045;
  const t=reducedMotion||displaced?1:clamp((now-pouring.start)/1550),lift=ease(t/.40)*(1-ease((t-.90)/.10)),turn=ease((t-.32)/.22)*(1-ease((t-.84)/.16));
  const v=bottles[pouring.id].node;
  // Align the actual animated wrist with a reachable point beside and above
  // the bowl. The vial is always gripped; it never flies from the student.
  const outward=new Vector3(position.x-bowl.x,0,position.z-bowl.z).normalize();
  const desired=bowl.add(outward.scale(.18));desired.y+=.27;
  const grip=pourPose?.update(desired,lift)??hand??pouring.from;
  const direction=Vector3.Lerp(Vector3.Up(),bowl.subtract(grip).normalize(),turn).normalize();
  v.rotationQuaternion=quaternionFromTo(Vector3.Up(),direction);
  v.position.copyFrom(grip.subtract(direction.scale(.12)));
  gripPoint=grip.clone();mouthPoint=v.position.add(direction.scale(.307));
  const distance=Vector3.Distance(mouthPoint,bowl),visibleStream=t>.38&&t<.88&&mouthPoint.y>bowl.y+.035&&distance<.75;
  stream.setEnabled(visibleStream);
  if(visibleStream){const delta=bowl.subtract(mouthPoint);stream.position.copyFrom(mouthPoint.add(bowl).scale(.5));stream.rotationQuaternion=quaternionFromTo(Vector3.Up(),delta.normalize());stream.scaling.y=distance;}
  const response=ease((t-.45)/.40);tintLiquid(Color3.Lerp(pouring.fromColor,pouring.toColor,response),.35);
  if(t>.50&&t<1){bubblesRoot.setEnabled(true);bubblesRoot.position.y=impact.y+(reducedMotion?0:.22*response);bubblesRoot.scaling.setAll(.6+.6*Math.sin(Math.PI*response));}
  if(t>=1){v.setEnabled(false);bubblesRoot.setEnabled(false);stream.setEnabled(false);pouring=null;pourPose?.end();pourPose=null;gripPoint=null;mouthPoint=null;tintLiquid(colorFor(step),step>=5?.44:.20);}
 }
 const snapshot=()=>({lesson:currentView.lesson,examId:currentView.examId??(currentView.lesson===POTION_S1_EXAM?POTION_S1_EXAM:null),exam:currentView.lesson===POTION_S1_EXAM?{index:currentView.index,step:currentView.step,placed:currentView.placed,scale:currentView.scale,marks:currentView.marks,active:currentView.active,clear:currentView.clear,verified:currentView.verified,archived:currentView.archived,pointer:needle.position.asArray(),objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()]))}:null,s2:POTION_S2_IDS.includes(currentView.lesson)?{cards:currentView.cardCount??null,marks:currentView.marks??null,pattern:currentView.pattern,active:currentView.active,verified:currentView.verified,archived:currentView.archived,placed:currentView.placed,pointer:needle.position.asArray(),motes:bubblesRoot.isEnabled(),spread:bubblesRoot.scaling.x,plate:inkMode&&inkPlate.isEnabled(),mark:inkMode&&inkMark.isEnabled(),objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()]))}:null,recipe:[POTION_RECIPE_ID,POTION_RATIO_ID].includes(currentView.lesson)?{placed:currentView.placed,scale:currentView.scale,marks:currentView.marks,verified:currentView.verified,archived:currentView.archived,pointer:needle.position.asArray(),objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()]))}:null,measure:currentView.lesson===POTION_MEASURES_ID?{scale:currentView.scale,marks:currentView.marks,archived:currentView.archived,verified:currentView.verified,pointerX:needle.position.x}:null,identity:currentView.lesson===POTION_IDENTIFY_ID?{confirmed:currentView.confirmed,placed:currentView.placed,quarantined:currentView.quarantined,objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()])),labels:idLabels.every(m=>m.isEnabled())}:null,lavender:currentView.lesson===POTION_LAVENDER_ID?{symbol:labelMode,property:currentView.property,placed:currentView.placed,archived:currentView.archived,objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()])),tags:idLabels.map(m=>({name:m.name,visible:m.isEnabled()}))}:null,continuation:[POTION_SOLAR_ID,POTION_ORDER_ID].includes(currentView.lesson)?{mode:labelMode,property:currentView.property,placed:currentView.placed,verified:currentView.verified,archived:currentView.archived,objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()])),tags:idLabels.map(m=>({name:m.name,visible:m.isEnabled()}))}:null,instrument:[POTION_MIX_ID,POTION_TIME_ID].includes(currentView.lesson)?{distribution:currentView.distribution,band:currentView.band,cycles:currentView.cycles,verified:currentView.verified,archived:currentView.archived,pointer:needle.position.asArray(),motes:bubblesRoot.isEnabled(),surface:surface.isEnabled()}:null,demonstration:[POTION_INFUSION_ID,POTION_GLOW_ID,POTION_CLEAN_ID,POTION_HYGIENE_ID].includes(currentView.lesson)?{clarity:currentView.clarity??null,surface:surface.isEnabled(),active:currentView.active,placed:currentView.placed,verified:currentView.verified,archived:currentView.archived,emission:liquid.emissiveColor.toHexString(),motes:bubblesRoot.isEnabled(),objects:Object.fromEntries(Object.entries(identityObjects).map(([id,obj])=>[id,obj.node.position.asArray()]))}:null,step,carrying:currentView.lesson===POTION_S1_EXAM||POTION_S2_IDS.includes(currentView.lesson)?currentView.carried:[POTION_INFUSION_ID,POTION_GLOW_ID,POTION_CLEAN_ID,POTION_HYGIENE_ID,POTION_RECIPE_ID,POTION_RATIO_ID].includes(currentView.lesson)?currentView.carried:currentView.lesson===POTION_MIX_ID||currentView.lesson===POTION_TIME_ID?null:currentView.lesson===POTION_IDENTIFY_ID||currentView.lesson===POTION_LAVENDER_ID||currentView.lesson===POTION_SOLAR_ID||currentView.lesson===POTION_ORDER_ID?currentView.carried:currentView.lesson===POTION_MEASURES_ID?null:step===2?"a":step===4?"b":null,pouring:pouring?.id??null,poseActive:pourPose?.active===true,gripPoint:gripPoint?.asArray()??null,mouthPoint:mouthPoint?.asArray()??null,stream:stream.isEnabled(),liquidColor:lastColor,bubbles:bubblesRoot.isEnabled(),gauge:gauge.isEnabled(),gaugeColor:lastColor,
    vessels:Object.fromEntries(Object.entries(bottles).map(([id,v])=>[id,{visible:v.node.isEnabled(),position:v.node.position.asArray(),rotation:v.node.rotation.asArray()}])),
    actors:layout.actors.map(a=>({...a})),activeBatches:meshes.filter(m=>m.isEnabled()).length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0)});
 measureRoot.setEnabled(false);idLabels.forEach(m=>m.setEnabled(false));return {root,layout,actors:layout.actors,refresh,applied,update,snapshot,dispose(){if(disposed)return;disposed=true;enabled=false;pourPose?.end();root.dispose(false,false);for(const m of mats)m.dispose();}};
}
