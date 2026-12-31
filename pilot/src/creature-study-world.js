import {Mesh,MeshBuilder,VertexBuffer,VertexData,StandardMaterial,DynamicTexture,Color3} from "@babylonjs/core";
import {creatureStudyLayout,creatureStudyView} from "./creature-study.js";
// A model and habitat in a single colored low-poly batch. Movable replicas
// are rigid wooden miniatures; no immersive simulation of animal handling.
export function mountCreatureStudy(scene,parent,plan){
 const layout=creatureStudyLayout(plan);if(!layout)return null;const d=layout.desk;
 const mat=new StandardMaterial("creature-study-wood-painted",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();mat.emissiveColor=new Color3(.13,.13,.12);
 const build=(name,parts)=>{const meshes=parts.map(p=>{const m=p.shape==="sphere"?MeshBuilder.CreateSphere(name,{diameter:1,segments:6},scene):p.shape==="stamp"?MeshBuilder.CreateCylinder(name,{height:1,diameter:1,tessellation:8},scene):MeshBuilder.CreateBox(name,{size:1},scene);
 m.position.set(p.x,p.y,p.z);m.scaling.set(p.w,p.h,p.d);m.rotation.z=p.tilt??0;const color=Color3.FromHexString(p.color);m.setVerticesData(VertexBuffer.ColorKind,Array.from({length:m.getTotalVertices()},()=>[color.r,color.g,color.b,1]).flat(),false);m.computeWorldMatrix(true);return m;});
 const m=Mesh.MergeMeshes(meshes,true,true,undefined,false,true);m.name=name;m.parent=parent;m.material=mat;return m;};
 const sx=d.w/3.5,sz=d.d/1.15;
 const b=(x,y,z,w,h,depth,color,shape="box",tilt=0)=>y>.16?({x:d.x+(x-d.x)*sx,y,z:d.z+(z-d.z)*sz,w:w*sx,h,d:depth*sz,color,shape,tilt}):({x,y,z,w,h,d:depth,color,shape,tilt}),base=d.h+.07;
 const scenery=[b(d.x-.53,base+.04,d.z,2.22,.08,1.04,"#887859"),b(d.x-.53,base+.09,d.z+.31,2.20,.025,.30,"#baba84"),
 b(d.x-.53,base+.10,d.z-.29,2.18,.025,.43,"#51664c"),b(d.x-1.18,base+.32,d.z-.35,.90,.48,.36,"#415748"),
 b(d.x-1.18,base+.59,d.z-.36,1.03,.13,.45,"#66553a")];
 for(let j=0;j<5;j++)scenery.push(b(d.x-1.49+j*.45,base+.22,d.z+.03,.08,.29,.08,"#c4a16a"));
 scenery.push(b(d.x-.58,base+.32,d.z+.03,1.91,.055,.07,"#c4a16a"));
 for(const a of layout.actors.filter(a=>a.key==="path"||a.key==="retreat"||a.key==="observe")){
 scenery.push(b(a.x,.085,a.z,.66,.035,.39,a.key==="retreat"?"#e4c67d":"#83a6a0"));
 scenery.push(b(a.x,.108,a.z,.28,.012,.09,"#293b43"));
 }
 const fixed=build("creature-study-habitat-and-floor-marks",scenery);
 function replica(name,x,z,tensed){const y=base+.12,c="#b59b79",head=tensed?y+.22:y+.34;return build(name,[
 b(x,y+.13,z,.47,.28,.31,c,"sphere"),b(x+.24,head,z,.22,.22,.22,c,"sphere"),b(x+.28,head+.18,z-.062,.075,.25,.08,"#d2b78c","sphere",tensed?-.61:.08),b(x+.28,head+.18,z+.062,.075,.25,.08,"#d2b78c","sphere",tensed?-.61:.08),
 b(x-.24,y+.15,z,.13,.13,.13,c,"sphere"),b(x+.10,y+.023,z+.09,.13,.06,.10,"#907758"),b(x+.10,y+.023,z-.09,.13,.06,.10,"#907758"),b(x+.32,head+.025,z+.08,.035,.035,.035,"#3e392c","sphere")
 ]);}
 const calm=replica("creature-study-replica-a",d.x+.31,d.z-.21,false),withdrawn=replica("creature-study-replica-b",d.x-.70,d.z-.20,true);
 // Separate original maquettes for the two canonical study names, not live
 // species assets. Exactly one replica is enabled for the current exercise.
 const cat=(name,x,z,covered)=>{const y=base+.11,col="#a98cbd",head=y+.34;return build(name,[b(x,y+.18,z,.48,.29,.29,col,"sphere"),b(x+.25,head,z,.24,.25,.25,col,"sphere"),b(x+.22,head+.16,z-.08,.09,.19,.09,"#ddc19d","sphere",-.14),b(x+.22,head+.16,z+.08,.09,.19,.09,"#ddc19d","sphere",-.14),b(x+.32,head+.025,z+.10,.045,.04,.04,"#344c55","sphere"),b(x+.12,y+.022,z-.09,.115,.08,.095,"#d6b7cd"),b(x+.12,y+.022,z+.09,.115,.08,.095,"#d6b7cd"),...(!covered?[b(x-.35,y+.29,z,.29,.09,.09,"#b49dca","sphere",-.55)]:[])]);};
 const owl=(name,x,z,open)=>{const y=base+.12,col="#b99766";return build(name,[b(x,y+.23,z,.35,.45,.29,col,"sphere"),b(x+.02,y+.51,z,.32,.30,.28,"#e2c990","sphere"),b(x+.09,y+.54,z+.105,.083,.083,.055,"#34454e","sphere"),b(x-.07,y+.54,z+.105,.083,.083,.055,"#34454e","sphere"),b(x+.01,y+.47,z+.18,.085,.09,.07,"#dda457","sphere"),b(x-.15-(open?.15:0),y+.26,z,.19+(open?.32:0),.34,.065,"#8b7452","sphere",open?-.7:0),b(x+.15+(open?.15:0),y+.26,z,.19+(open?.32:0),.34,.065,"#8b7452","sphere",open?.7:0),b(x,y+.01,z,.45,.09,.33,"#6a624c")]);};
 const catA=cat("Lumifelis · modelo A",d.x+.31,d.z-.21,false),catB=cat("Lumifelis · modelo B",d.x-.70,d.z-.20,true),owlA=owl("Corujalume · modelo A",d.x+.31,d.z-.21,false),owlB=owl("Corujalume · modelo B",d.x+.31,d.z-.21,true),replicas=[calm,withdrawn,catA,catB,owlA,owlB];
 const fox=(name,x,z,covered)=>{const y=base+.13,col="#a98562";return build(name,[b(x,y+.19,z,.66,.30,.29,col,"sphere"),b(x+.34,y+.34,z,.25,.24,.24,col,"sphere"),b(x+.48,y+.31,z,.20,.14,.15,"#d5b28b","sphere"),b(x+.53,y+.34,z+.035,.05,.045,.05,"#35414a","sphere"),b(x+.31,y+.54,z-.08,.11,.24,.10,"#ddbb99","box",-.25),b(x+.31,y+.54,z+.08,.11,.24,.10,"#ddbb99","box",-.25),b(x-.36,y+.17,z,.42,.18,.19,"#94673e","sphere",-.35),...(!covered?[b(x-.54,y+.22,z,.15,.14,.17,"#eee1bf","sphere")]:[]),b(x-.20,y+.01,z-.09,.115,.07,.1,"#856245"),b(x+.20,y+.01,z+.09,.115,.07,.1,"#856245")]);};
 const crystal=(name,x,z,darkVariant)=>{const y=base+.12,c=darkVariant?"#567b9c":"#8fc3d3",accent=darkVariant?"#8699c2":"#d0e4de";return build(name,[b(x,y+.17,z,.40,.33,.38,c,"sphere"),b(x+.21,y+.35,z,.25,.25,.23,accent,"sphere"),b(x+.21,y+.58,z-.08,.10,.31,.12,c,"box",-.1),b(x+.21,y+.58,z+.08,.10,.31,.12,c,"box",.1),b(x-.21,y+.2,z,.14,.14,.14,accent,"sphere"),b(x+.28,y+.4,z+.09,.043,.043,.043,"#35535f","sphere"),b(x+.06,y+.035,z+.1,.23,.09,.16,accent,"sphere")]);};
 const sparks=(name,x,z,covered)=>build(name,[b(x,base+.025,z,.53,.04,.44,"#51664c"),...[[-.16,-.09],[.14,-.10],[0,.12]].slice(0,covered?2:3).map(([dx,dz])=>b(x+dx,base+.12,z+dz,.09,.09,.09,"#debd6d","sphere")),...(covered?[b(x,base+.10,z+.13,.23,.19,.13,"#354b43")]:[])]);
 const additional=[fox("Raposa-de-Bruma · modelo A",d.x+.31,d.z-.21,false),fox("Raposa-de-Bruma · modelo B",d.x-.70,d.z-.20,true),crystal("Coelho-de-Cristal · modelo A",d.x+.31,d.z-.21,false),crystal("Coelho-de-Cristal · modelo B",d.x+.31,d.z-.21,true),sparks("Pirilampo-real · modelo A",d.x+.31,d.z-.21,false),sparks("Pirilampo-real · modelo B",d.x-.70,d.z-.20,true)];replicas.push(...additional);
 // The four later exercises replace only the active replica on the same
 // shelf. Build the two variants lazily and dispose them at lesson change.
 let laterPair=[],laterIndex=-1;
 const studyTitles=["DISTÂNCIA SEGURA","RECIPIENTES DE ESTUDO","ABRIGO E AMBIENTE","PEGADAS E VESTÍGIOS","REGISTRO SEM INTERFERÊNCIA","COMPARAÇÃO DE ESPÉCIES","ROTINA DE OBSERVAÇÃO","RECONHECER RISCO","PEDIR AJUDA","MAPA DE HABITAT","COMPARAR POSTURAS","FICHA DE CRIATURA","ÉTICA NO CUIDADO","PRÁTICA ACOMPANHADA","EXERCÍCIO INDIVIDUAL","FEEDBACK DE OBSERVAÇÃO","HABITAT SIMULADO","REGISTRO NO FICHÁRIO","APRESENTAR FICHA","REVISÃO FINAL"];
 function laterModel(index,variant){
  const x=d.x-.53,z=d.z,y=base+.13,green="#61795d",sand="#b8a779",dark="#5c5140",brass="#d4a862",wood="#8c7150";
  const pieces=[b(x,y-.08,z,2.12,.075,1.0,sand),b(x,y-.032,z+.35,2.03,.02,.23,"#d9c9a4")];
  const bar=(dx,dy,dz,w,h,depth,color,shape="box",tilt=0)=>pieces.push(b(x+dx,y+dy,z+dz,w,h,depth,color,shape,tilt));
  if(index===8){
   // The identical inanimate model remains behind a marked teaching barrier.
   bar(-.43,.16,-.15,.40,.27,.30,"#b59b79","sphere");bar(-.20,.27,-.15,.18,.20,.20,"#b59b79","sphere");
   bar(-.18,.42,-.21,.06,.20,.06,"#d2b78c","sphere");bar(-.18,.42,-.09,.06,.20,.06,"#d2b78c","sphere");
   bar(-.65,.12,-.15,.14,.13,.11,wood,"sphere");
   for(let j=0;j<5;j++)bar(-.8+j*.4,.12,.13,.055,.28,.055,wood);
   bar(0,.25,.13,1.83,.058,.055,wood);
   // Distinct actual reference line and alternative route, not measured
   // zoological distance. Variant B blocks a portion of the silhouette.
   bar(0,.01,variant?.40:.30,1.82,.025,.055,brass);
   for(let j=0;j<4;j++)bar(-.74+j*.49,.012,.48,.055,.025,.085,variant?"#81a9a2":"#c9b78a");
   if(variant)bar(-.48,.32,-.21,.41,.33,.38,"#746444");
  }else if(index===9){
   // Two closed inanimate trays, label on one, other unlabelled.
   for(const [dx,color] of [[-.46,brass],[.42,"#69747a"]]){
    bar(dx,.10,-.05,.65,.20,.53,"#6f5a45");
    bar(dx,.23,-.05,.69,.055,.55,color);
    bar(dx,.271,-.05,.25,.03,.065,"#40372d");
   }
   bar(-.46,.30,.13,.26,.014,.13,"#dfc88e");
   // A separate record tile remains blank: no authorization or feed.
   bar(.10,.015,.37,.56,.022,.15,variant?"#d3c8ac":"#a99772");
   if(variant){bar(-.69,.018,.36,.08,.025,.06,"#745846");bar(-.56,.018,.36,.08,.025,.06,"#745846");}
  }else if(index===10){
   // Both modes retain an external trail and vegetation. Coverage changes
   // only which part of the model is visible, not the real room or props.
   bar(-.52,.06,-.20,.78,.10,.57,green);
   for(const dx of [-.82,-.21])for(const dz of [-.39,.02])bar(dx,.25,dz,.065,.40,.065,wood);
   bar(-.52,.48,-.20,.82,.075,.62,dark);
   if(variant){bar(-.52,.27,-.42,.79,.35,.055,dark);bar(-.19,.27,-.20,.055,.35,.48,dark);bar(-.52,.24,.023,.79,.28,.05,dark);}
   for(const dx of [.20,.53,.82]){bar(dx,.10,-.25,.22,.14,.20,"#4a654b","sphere");bar(dx,.21,-.25,.13,.24,.13,green,"sphere");}
   bar(0,.014,.28,1.85,.026,.20,"#e3ce9b");bar(0,.015,.12,1.86,.024,.037,brass);
  }else if(index===11){
   // Distinct visible stamped print assemblies. The second model has only
   // two exposed impressions plus an opaque cover, never a fifth specimen.
   for(let j=0;j<(variant?2:3);j++){
    const dx=-.64+j*.54,dz=j%2?-.04:.09;
    bar(dx,.018,dz,.20,.020,.23,"#554738","stamp");
    for(let t=0;t<3;t++)bar(dx-.075+t*.075,.020,dz-.15,.065,.020,.075,"#554738","stamp");
   }
   if(variant){bar(.61,.11,-.02,.61,.20,.54,dark);bar(.61,.225,-.02,.66,.047,.58,wood);}
   bar(0,.013,.36,1.86,.025,.08,"#b99557");
  }else if(index===12){
   // Identical geometry and reference markers in both variants. Only the
   // record sheet gains written strokes AFTER the first valid receipt.
   bar(-.48,.05,-.16,.96,.10,.61,green);
   bar(-.55,.19,-.16,.44,.25,.28,"#b59b79","sphere");
   bar(-.33,.31,-.16,.21,.22,.20,"#b59b79","sphere");
   for(const dz of [-.23,-.09])bar(-.32,.46,dz,.065,.18,.06,"#c5a984","stamp");
   for(let j=0;j<5;j++)bar(-.93+j*.23,.115,.14,.045,.23,.045,wood);
   bar(-.48,.24,.14,.99,.055,.045,wood);
   for(const [j,dx] of [-.80,-.37,.04].entries()){
    bar(dx,.018,.31,.14,.025,.12,brass);
    // Three marker symbols formed by one/two/three shallow dark bars.
    for(let k=0;k<=j;k++)bar(dx-.034+k*.034,.035,.31,.012,.012,.065,dark);
   }
   bar(.52,.015,-.06,.67,.04,.70,wood);bar(.52,.045,-.06,.60,.022,.63,"#ded1ac");
   bar(.52,.061,-.06,.018,.015,.60,"#9d8563");
   for(let n=0;n<4;n++)bar(.52,.062,-.26+n*.13,.47,.006,.009,"#b6aa90");
   if(variant)for(let n=0;n<3;n++)bar(.45+n*.04,.067,-.26+n*.13,.32-n*.040,.008,.016,"#5d6a66");
  }else if(index===13){
   // Existing original canonical Lumifelis and Corujalume silhouettes,
   // represented as inanimate wooden comparative specimens, not new species.
   const lavender="#ad92c2",cream="#d3b98d";
   bar(-.51,.024,-.12,.79,.05,.60,"#635a43");
   bar(-.56,.18,-.12,.40,.25,.29,lavender,"sphere");
   bar(-.35,.31,-.12,.24,.24,.23,lavender,"sphere");
   for(const dz of [-.19,-.04]){bar(-.36,.47,dz,.075,.15,.07,cream,"stamp");bar(-.61,.066,dz,.10,.06,.08,cream,"stamp");bar(-.36,.064,dz,.10,.06,.08,cream,"stamp");}
   bar(-.80,.29,-.12,.23,.08,.08,"#c3a5ce","stamp",-.47);
   bar(-.51,.027,.28,.62,.025,.13,"#b6a2cf");bar(-.51,.043,.28,.21,.010,.042,dark);
   // Corujalume on a clearly distinct perch, with beak/wing contours.
   bar(.49,.026,-.12,.77,.052,.60,"#635a43");bar(.49,.12,-.12,.48,.09,.13,wood);
   bar(.49,.33,-.12,.29,.38,.28,"#b99766","sphere");bar(.49,.58,-.12,.29,.28,.26,"#e2c990","sphere");
   for(const dx of [.36,.62])bar(dx,.59,.015,.065,.075,.045,"#34454e","stamp");
   bar(.49,.51,.037,.075,.078,.063,"#dda457","stamp");
   for(const dx of [.34,.64])bar(dx,.32,-.12,.14,.28,.12,"#8b7452","stamp",dx<.49?.2:-.2);
   bar(.49,.027,.28,.62,.025,.13,brass);bar(.49,.043,.28,.21,.010,.042,dark);
   if(variant){bar(-.85,.30,-.13,.21,.42,.34,dark);bar(.70,.32,-.13,.21,.40,.33,dark);}
  }else if(index>=14){
   // Separate two-variant handcrafted dioramas, each representing an
   // observation scenario and not a living or tamable animal.
   const track=(dx,dz)=>bar(dx,.016,dz,.13,.028,.10,brass);
   const fence=(dx,z0,len)=>{for(let k=0;k<5;k++)bar(dx-len/2+k*len/4,.13,z0,.045,.26,.045,wood);bar(dx,.27,z0,len,.05,.05,wood);};
   const paper=(dx,dz,lines)=>{bar(dx,.018,dz,.55,.035,.49,wood);bar(dx,.043,dz,.50,.012,.43,"#e3d1a4");for(let n=0;n<lines;n++)bar(dx,.055,dz-.13+n*.083,.37-n*.018,.009,.019,dark);};
   const model=(dx,dz,lower=false)=>{bar(dx,.16,dz,.41,.28,.30,"#bda382","sphere");bar(dx+.24,lower?.22:.34,dz,.22,.22,.22,"#bda382","sphere");for(const off of [-.064,.064])bar(dx+.25,lower?.33:.51,dz+off,.075,.23,.07,"#d4b795","sphere",lower?-.53:.04);bar(dx-.21,.14,dz,.12,.12,.12,wood,"sphere");};
   if(index===14){
    model(variant?-.70:-.27,-.13,variant);fence(-.45,.15,1.01);
    // Clock face and distinct time-marker hands, entirely fictional.
    bar(.54,.17,-.10,.58,.30,.10,dark);bar(.54,.21,-.035,.44,.22,.04,"#ddc890");
    bar(.54,.21,.00,.023,.16,.025,dark,"box",variant?.90:0);bar(.54,.21,.01,.18,.021,.025,dark);paper(.50,.30,variant?3:1);
   }else if(index===15){
    for(let n=0;n<5;n++)track(-.81+n*.35,.27);
    fence(-.30,-.05,1.30);bar(-.30,.30,.01,.25,.16,.06,"#d3a15d");bar(-.30,.30,.051,.17,.040,.025,dark,"box",.45);
    if(variant){for(let n=0;n<4;n++)track(.50+n%2*.22,.33-Math.floor(n/2)*.21);bar(.66,.04,.25,.35,.018,.12,"#7cae9b");}
    model(-.44,-.31);
   }else if(index===16){
    fence(-.45,.12,1.20);bar(-.50,.026,-.1,.23,.03,.19,"#887ea2");bar(-.50,.04,-.10,.12,.018,.07,"#d0c3da","stamp");
    bar(.50,.25,-.15,.07,.48,.07,wood);bar(.50,.53,-.15,.55,.23,.08,"#a7b7ab");bar(.50,.53,-.09,.30,.035,.02,dark);paper(.50,.28,variant?4:1);
   }else if(index===17){
    bar(-.61,.06,-.20,.53,.11,.46,green);bar(-.61,.18,-.20,.42,.16,.36,wood);bar(-.61,.28,-.20,.54,.08,.44,dark);
    for(let n=0;n<4;n++)track(-.73+n*.46,.30);
    bar(0,.018,.24,1.9,.025,.12,"#e9ce90");for(const dx of [-.8,0,.71])bar(dx,.105,.06,.09,.19,.09,brass);fence(-.50,.04,.85);
    if(variant)bar(.57,.18,-.22,.79,.30,.45,"#6d604a");else for(const dx of [.31,.57,.77])bar(dx,.14,-.23,.18,.24,.18,green,"sphere");
   }else if(index===18){
    model(variant?-.66:.14,-.17,variant);fence(-.42,.13,1.11);
    track(.16,.28);track(-.66,.28);paper(.66,.25,variant?3:1);
   }else if(index===19){
    model(-.48,-.14);fence(-.48,.12,1.02);bar(-.48,.04,.31,.36,.025,.11,brass);paper(.56,-.10,variant?4:1);
    bar(.68,.06,.04,.20,.014,.12,variant?"#b48a62":"#d4c3a1");bar(.56,.058,.17,.31,.013,.025,"#877056");

   }else if(index===20){
    // Empty permission tile and a closed, intact habitat boundary.
    model(-.55,-.20);fence(-.45,.11,1.04);bar(-.62,.35,-.30,.62,.05,.38,wood);
    paper(.53,-.13,variant?3:1);bar(.51,.048,.25,.42,.02,.17,variant?"#72947b":"#bc9564");bar(.52,.063,.25,.16,.014,.036,dark);
   }else if(index===21){
    model(-.48,-.14,variant);fence(-.42,.10,1.15);
    for(let n=0;n<3;n++){const dx=-.84+n*.55;track(dx,.30);for(let k=0;k<=n;k++)bar(dx-.04+k*.035,.046,.30,.014,.012,.06,dark);}
    if(!variant)for(let n=0;n<2;n++){const dx=-.58+n*.55;bar(dx,.040,.30,.23,.022,.04,"#76a39a");bar(dx+.085,.04,.34,.09,.022,.03,"#76a39a","box",.5);}
    else bar(-.69,.30,-.20,.26,.42,.34,wood);
   }else if(index===22){
    model(-.28,-.15,variant);fence(-.32,.13,1.23);for(let n=0;n<(variant?2:3);n++)track(-.80+n*.58,.30);
    if(variant)bar(.54,.20,-.13,.58,.33,.39,"#635948");paper(.71,.29,variant?2:0);
   }else if(index===23){
    model(-.52,-.12);fence(-.52,.11,.91);paper(.51,-.12,4);
    // Hypothesis line is visibly crossed in the corrected variant.
    bar(.48,.059,-.005,.35,.015,.022,"#ad6e58");if(variant){bar(.48,.072,-.005,.39,.012,.020,"#6a4036","box",.15);bar(.51,.066,.14,.29,.012,.028,"#83a99a");}
    bar(-.48,.025,.31,.35,.02,.09,brass);
   }else if(index===24){
    // Inert dry diorama: water represented by painted solid geometry.
    bar(-.24,.014,-.13,.30,.025,.83,"#6596a0","box",.20);bar(-.24,.033,-.13,.12,.012,.70,"#a8c7c2","box",.20);
    bar(-.68,.12,-.25,.65,.20,.38,green);bar(-.68,.25,-.25,.48,.08,.42,wood);fence(-.68,-.02,.62);
    for(const dx of [.15,.45,.75]){bar(dx,.12,-.26,.18,.20,.15,"#49674f","sphere");track(dx,.30);}
    bar(.30,.018,.31,1.05,.028,.15,"#e2c990");if(variant)bar(.43,.22,-.19,.64,.30,.32,wood);else bar(.28,.045,.14,.73,.024,.06,brass);
   }else if(index===25){
    paper(-.54,-.05,variant?4:2);
    for(let j=0;j<3;j++){const dz=-.30+j*.24;bar(.51,.12,dz,.66,.24,.17,wood);bar(.51,.24,dz,.71,.04,.18,"#728a79");bar(.51,.269,dz,.25,.013,.065,"#e3d1a4");}
    if(variant){bar(.48,.29,.18,.50,.03,.09,brass);bar(.42,.312,.18,.25,.012,.026,dark);}
   }else if(index===26){
    // Tilted presentation stand and document; no second fabricated NPC.
    bar(-.45,.16,-.17,.07,.33,.07,wood);bar(-.45,.32,-.17,.79,.05,.55,wood,"box",-.28);
    bar(-.45,.365,-.17,.72,.026,.49,"#e3d1a4","box",-.28);
    for(let n=0;n<(variant?4:2);n++)bar(-.52,.398,-.32+n*.09,.43,.014,.021,dark,"box",-.28);
    bar(.48,.05,-.14,.60,.07,.54,green);model(.47,-.14);fence(.48,.13,.76);track(.47,.33);
   }else{
    model(-.66,-.15,variant);fence(-.60,.11,.79);bar(.04,.08,-.20,.25,.11,.28,green);bar(.04,.16,-.20,.31,.07,.32,wood);track(-.30,.30);track(.08,.30);
    paper(.62,-.11,variant?4:2);if(variant)bar(-.80,.22,-.14,.26,.34,.36,wood);bar(.62,.06,.18,.27,.016,.055,variant?"#83a99a":brass);
   }
  }
  return build(studyTitles[index-8]+" · modelo "+(variant?"B":"A"),pieces);
 }
 function selectLater(v){
  if(v.index!==laterIndex){
   for(const m of laterPair)m.dispose();laterPair=[];laterIndex=v.index;
   if(v.index>=8&&v.ready)laterPair=[laterModel(v.index,0),laterModel(v.index,1)];
  }else if(v.index>=8&&v.ready&&!laterPair.length)laterPair=[laterModel(v.index,0),laterModel(v.index,1)];
  laterPair.forEach((m,i)=>m.setEnabled(v.ready&&i===v.model));
 }
 const page=new Mesh("creature-study-ficha",scene);page.parent=parent;const x=d.x+1.19*sx,z=d.z;
 const vd=new VertexData();vd.positions=[x-.42*sx,base+.018,z-.48*sz,x+.42*sx,base+.018,z-.48*sz,x+.42*sx,base+.018,z+.48*sz,x-.42*sx,base+.018,z+.48*sz];vd.indices=[0,1,2,0,2,3];vd.normals=[0,1,0,0,1,0,0,1,0,0,1,0];vd.uvs=[1,0,0,0,0,1,1,1];vd.applyToMesh(page);
 const tex=typeof document!=="undefined"?new DynamicTexture("creature-study-local-sign",{width:512,height:512},scene,false):null,ctx=tex?.getContext();
 const paper=new StandardMaterial("creature-study-ficha-material",scene);paper.diffuseColor=Color3.White();paper.specularColor=Color3.Black();paper.emissiveColor=new Color3(.18,.18,.16);if(tex)paper.diffuseTexture=tex;page.material=paper;
 let progress=null,last="",activeView=null;
 function refresh(p,examVisual){progress=p;const v=activeView=examVisual??creatureStudyView(p),k=v.index+":"+v.step+":"+v.ready+":"+!!v.exam;if(k===last)return;last=k;
 const active=v.index>=8?-1:v.index>=3?(v.index-2)*2+v.model:v.model;replicas.forEach((m,i)=>m.setEnabled(i===active));selectLater(v);if(!ctx)return;
 ctx.fillStyle="#e1d3a8";ctx.fillRect(0,0,512,512);ctx.strokeStyle="#6d7757";ctx.lineWidth=8;ctx.strokeRect(15,15,482,482);
 ctx.fillStyle="#263a38";ctx.font="bold 32px sans-serif";ctx.fillText(v.exam?"AVALIAÇÃO · WHITETHORN":"WHITETHORN",40,67);ctx.font="bold 27px sans-serif";ctx.fillText(v.index>=8?studyTitles[v.index-8]:v.index===3?"LUMIFELIS · MODELOS":v.index===4?"CORUJALUME · MODELOS":v.index===5?"RAPOSA-DE-BRUMA":v.index===6?"COELHO-DE-CRISTAL":v.index===7?"PIRILAMPO-REAL":"RÉPLICAS DE ESTUDO",40,105);ctx.fillRect(40,122,432,5);
 ctx.font="25px sans-serif";const lines=[v.index===9?"Recipientes fechados":v.index===12?"Ficha sem interferência":v.index===13?"Comparar contornos":"Observar sem tocar","Caminho permitido",v.index===9?"Sem alimentar":"Limite preservado","Modelo "+(v.model===0?"A":"B"),"Registro "+v.step+" / "+v.total];lines.forEach((l,i)=>ctx.fillText(l,40,178+i*58));tex.update(false);
 }
 return {layout,actors:layout.actors,refresh,status(){return {practice:activeView??creatureStudyView(progress),actors:layout.actors,replica:(activeView??creatureStudyView(progress)).model===0?"A":"B",activeReplicas:[...replicas,...laterPair].filter(m=>m.isEnabled()).map(m=>m.name),laterResident:laterPair.length,inanimate:true};},dispose(){for(const m of [fixed,...replicas,...laterPair,page])m.dispose();mat.dispose();paper.dispose();tex?.dispose();}};
}
