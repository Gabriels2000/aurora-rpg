import {runicWorkshopDisplay} from "./runic-workshop.js";
import {Mesh,MeshBuilder,StandardMaterial,TransformNode,Color3,VertexBuffer} from "@babylonjs/core";

export const runeAtelier="atelie_de_runas_e_artes";
export const exhibits=[
 ["atlas","Atlas Celeste de Pedra","Mover ponteiro","Compare os quatro desenhos. Qual deles forma um caminho fechado?"],
 ["circle","Círculo Rúnico Vivo","Girar anel","Alinhe o losango do anel interno com o marco de latão."],
 ["stone","Monólito das Sete Inscrições","Ler próxima inscrição","Observe como o traço muda de uma placa para outra."],
 ["dial","Painel do Disco Rúnico","Avançar ponteiro","Compare os sinais do aro com as duas marcas da moldura."],
 ["mirror","Espelho dos Três Sinais","Desviar reflexo","Desloque o brilho entre as três inscrições."],
 ["portrait","Retrato do Viajante","Chamar o viajante","Observe a travessia sob o arco de pedra."]
];
const glyphs=[[[0,1],[1,0],[0,-1],[-1,0],[0,1]],[[-1,-1],[0,1],[1,-1],[-1,-1]],[[-1,1],[1,1],[0,0],[1,-1],[-1,-1]],[[0,-1],[0,1],[-1,0],[1,0]],[[-1,1],[1,0],[-1,-1],[-1,1]],[[1,1],[0,-1],[-1,0],[1,0]],[[-1,1],[-1,-1],[1,1],[1,-1],[0,0]]];
const plates=[[0,1.83],[-.245,1.42],[.245,1.42],[-.245,1.01],[.245,1.01],[-.245,.60],[.245,.60]];
const stone="#556478",rim="#9da9b4",shadow="#263647",gold="#bf9250",light="#ffe293",jade="#215359";
export function mountReplica(scene,parent,actor){
 const {model,x,y,z}=actor;
 const root=new TransformNode(exhibits[model][1],scene);root.parent=parent;
 root.position.set(x,y,z);root.rotation.y=actor.yaw??Math.PI;root.scaling.setAll(model===2 ? .56 : .68);
 const mat=new StandardMaterial("Ardósia e latão",scene);mat.specularColor=new Color3(.14,.11,.07);mat.maxSimultaneousLights=3;
 const fixed=[],moving=[];
 function put(mesh,x,y,z,color,group){
  mesh.position.set(x,y,z);
  const rgb=Color3.FromHexString(color),v=[];
  // Local patina and warm edge highlights survive batching in vertex colors.
  const pos=mesh.getVerticesData(VertexBuffer.PositionKind);
  const metal=color===gold||color==="#925938";
  for(let i=0;i<pos.length;i+=3){
   const u=x+pos[i],h=y+pos[i+1],w=z+pos[i+2];
   const grain=Math.sin(39*u+21*h+13*w)*Math.cos(17*h-11*u);
   const tarnish=metal?Math.max(0,grain-.22)*.38:0;
   const value=color===light?1:.92+.075*grain+.08*Math.tanh(pos[i+1]*11);
   v.push(rgb.r*value*(1-tarnish),rgb.g*value,rgb.b*value+tarnish*.43,1);
  }
  mesh.setVerticesData(VertexBuffer.ColorKind,v);group.push(mesh);return mesh;
 }
 function box(x,y,z,w,h,d,color,angle=0,g=fixed){
  put(MeshBuilder.CreateBox("relevo",{width:w,height:h,depth:d},scene),x,y,z,color,g).rotation.z=angle;
 }
 function line(a,b,z,w,color,g=fixed){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  box((a[0]+b[0])/2,(a[1]+b[1])/2,z,Math.hypot(dx,dy)+w*.4,w,w,color,Math.atan2(dy,dx),g);
 }
 function glyph(i,x,y,z,r){
  const pts=glyphs[i].map(([a,b])=>[x+a*r,y+b*r]);
  for(let j=1;j<pts.length;j++)line(pts[j-1],pts[j],z,.015,light);
 }
  if(model>=3){
   const copper="#925938",wood="#492f2a",cyan="#9ed5cd";
   const oval=(x,y,z,w,h,d,color,g=fixed)=>{
    const m=put(MeshBuilder.CreateSphere("cabochão",{segments:4,diameter:1},scene),x,y,z,color,g);
    m.scaling.set(w,h,d);
   };
   const rimPath=(rx,ry,cy,z,t,color,n=32,from=0,to=2*Math.PI)=>{
    const at=i=>[rx*Math.cos(i),cy+ry*Math.sin(i)];
    for(let i=0;i<n;i++)line(at(from+(to-from)*i/n),at(from+(to-from)*(i+1)/n),z,t,color);
   };
   if(model===4){
    for(const s of [-1,1]){
     box(.49*s,.07,0,.32,.14,.46,wood);box(.49*s,.24,0,.15,.29,.18,gold);
     box(.51*s,.55,0,.09,.45,.1,copper,-s*.24);
    }
    box(0,.38,0,1.25,.13,.29,wood);
    oval(0,1.29,0,1.36,1.81,.21,"#234459");
    rimPath(.694,.918,1.29,0,.126,copper);
    rimPath(.67,.9,1.29,.088,.034,gold);
    for(let i=0;i<20;i++){
     const a=i*Math.PI/10;
     box(.706*Math.sin(a),1.29+.938*Math.cos(a),.11,.063,.063,.069,gold,a+.78);
    }
    for(const [i,[x,y]] of [[.29,1.38],[-.19,1.64],[-.1,1]].entries()){
     oval(x,y,.124,.15,.18,.065,cyan);glyph(i,x,y,.17,.046);
    }
    rimPath(.17,.17,1.29,.123,.011,light,20);
    box(0,1.29,.145,.51,.012,.016,cyan,.48,moving);
    box(0,1.21,.145,.28,.016,.014,light,.48,moving);
   }else{
    box(0,1.13,0,1.62,2.16,.16,wood);box(0,1.13,.094,1.4,1.92,.04,shadow);
    for(const s of [-1,1]){
     box(.725*s,1.13,.13,.13,2.1,.1,copper);
     box(0,1.13+s,.13,1.55,.13,.1,copper);
     box(.647*s,1.13,.169,.024,1.87,.025,gold);
     box(0,1.13+s*.926,.169,1.34,.024,.025,gold);
     for(let i=0;i<11;i++){
      box(.728*s,.17+i*.19,.198,.07,.07,.05,gold,.785);
      box((i-5)*.119,1.13+s,.198,.035,.035,.025,gold,.785);
     }
    }
    if(model===3){
     for(const r of [.56,.46,.32,.22])rimPath(r,r,1.13,.17,.032,r===.46?jade:gold);
     for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      glyph(i%7,Math.sin(a)*.396,1.13+Math.cos(a)*.396,.196,.032);
      box(Math.sin(a)*.515,1.13+Math.cos(a)*.515,.18,.022,.078,.032,light,-a);
     }
     for(let i=0;i<4;i++)box(0,0,.21,.44,.022,.026,gold,i*Math.PI/4,moving);
     box(0,0,.25,.14,.14,.074,"#962e53",.78,moving);
     box(0,.24,.229,.062,.062,.041,light,.78,moving);
     glyph(2,0,1.92,.17,.09);glyph(3,0,.34,.17,.09);
    }else{
     box(0,1.654,.134,1.2,.72,.027,cyan);
     for(let i=0;i<4;i++){
      const h=.38+(i%2)*.13;
      const m=put(MeshBuilder.CreateCylinder("cume",{diameterTop:0,diameterBottom:.52,height:h,tessellation:4},scene),-.43+i*.28,1.3+h/2,.175,i%2?jade:"#497696",fixed);
      m.scaling.z=.13;
     }
     rimPath(.404,.42,1.29,.213,.057,gold,14,0,Math.PI);
     for(const s of [-1,1]){
      box(.405*s,.885,.21,.092,.81,.062,wood);
      box(.405*s,1.28,.21,.147,.075,.086,light);
      box(.055*s,.692,.27,.084,.219,.064,wood,0,moving);
      box(.058*s,.59,.29,.099,.06,.098,copper,0,moving);
      box(.14*s,.93,.28,.069,.28,.074,jade,s*.22,moving);
      oval(.042*s,1.252,.39,.026,.032,.022,shadow,moving);
     }
     for(let i=0;i<3;i++)box(0,.334+i*.056,.2,1.07-i*.09,.038,.08,gold);
     box(0,.945,.281,.22,.346,.09,jade,0,moving);
     oval(0,1.235,.294,.205,.207,.18,"#e6af7c",moving);
     oval(0,1.18,.357,.159,.068,.049,wood,moving);
     box(0,1.329,.303,.271,.05,.182,wood,0,moving);
     box(0,1.385,.298,.19,.081,.152,copper,0,moving);
     line([-.15,.91],[.09,1.11],.351,.024,gold,moving);
     box(-.15,.888,.35,.127,.154,.088,copper,0,moving);
     for(let i=0;i<3;i++)box(0,.817+.054*i,.341,.016,.016,.016,light,0,moving);
    }
   }
  }else if(model===1){

  const disc=(r,h,y,c,g=fixed)=>put(MeshBuilder.CreateCylinder("anel",{height:h,diameter:r*2,tessellation:40},scene),0,y,0,c,g);
  disc(.99,.16,.08,stone);disc(.94,.035,.175,rim);
  for(const [k,r] of [.88,.66,.44,.23].entries()){
   const y=.2+k*.035;
   disc(r,.035,y,gold);disc(r-.018,.02,y+.02,k%2?jade:shadow);
   const n=16-k*3,g=k===2?moving:fixed;
   if(k===3)continue;
   for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,s=Math.sin(a),c=Math.cos(a);
    const points=glyphs[i%7];
    for(let j=1;j<points.length;j++){
     const [u,v]=points[j-1],[b,d]=points[j];
     const t=(u+b)*.021,l=r-.105+(v+d)*.021;
     const m=put(MeshBuilder.CreateBox("inscrição",{width:Math.hypot(b-u,d-v)*.042+.008,height:.016,depth:.012},scene),s*l+c*t,y+.04,c*l-s*t,light,g);
     m.rotation.y=a-Math.atan2(d-v,b-u);
    }
    if(!k)put(MeshBuilder.CreateBox("marco",{width:.05,height:.055,depth:.096},scene),s*.936,.2,c*.936,i?gold:light,fixed).rotation.y=a;
   }
  }
  disc(.15,.09,.36,gold);disc(.085,.105,.398,light);
 }else{
  const atlas=model===0,w=atlas?1.95:1.36;
  box(0,.075,0,w,.15,.65,shadow);box(0,.18,0,w-.1,.07,.55,rim);box(0,.23,0,w-.18,.04,.5,gold);
  if(atlas){
   for(const side of [-1,1]){
    box(side*.66,.51,0,.17,.53,.31,stone);
    line([side*.52,.77],[side*.23,.25],0,.105,rim);
   }
   box(0,1.41,0,1.96,1.38,.18,stone);
   for(const s of [-1,1]){
    box(.87*s,1.41,.12,.027,1.22,.05,gold);
    box(0,1.41+s*.6,.12,1.78,.026,.05,gold);
    for(const k of [-1,1])box(.87*s,1.41+k*.6,.16,.115,.115,.05,gold,Math.PI/4);
   }
   for(let j=-2;j<=2;j++){box(j*.30,1.41,.10,.012,1.1,.015,shadow);box(0,1.41+j*.19,.10,1.52,.012,.015,shadow);}
   const paths=[[[-.69,1.54],[-.57,1.79],[-.34,1.72],[-.42,1.5],[-.69,1.54]],[[.1,1.53],[.24,1.8],[.47,1.86],[.68,1.62],[.48,1.48]],[[-.7,1.07],[-.46,1.23],[-.27,1.02],[-.5,.92]],[[.06,1.08],[.28,1.28],[.5,1.16],[.72,.94]]];
   for(const pts of paths)pts.forEach((a,i)=>{
    if(i)line(pts[i-1],a,.142,.017,gold);
    box(...a,.16,.039,.039,.038,light,Math.PI/4);
   });
   for(let j=0;j<7;j++)glyph(j,(j-3)*.11,.69,.16,.033);
   box(.235,0,.2,.47,.029,.032,gold,0,moving);box(.47,0,.213,.073,.073,.039,light,Math.PI/4,moving);
  }else{
   box(0,1.2,0,1.12,1.94,.42,stone);box(0,2.19,0,1.18,.12,.5,rim);box(0,2.28,0,.98,.06,.41,gold);
   for(const s of [-1,1]){
    box(.51*s,1.2,.23,.044,1.86,.04,rim);
    for(let n=0;n<7;n++)box(.51*s,.39+n*.27,.265,.063,.063,.04,gold,Math.PI/4);
   }
   plates.forEach(([x,y],i)=>{
    box(x,y,.23,.39,.33,.08,gold);box(x,y,.275,.33,.275,.035,shadow);
    glyph(i,x,y,.305,.075);
   });
   box(0,0,.32,.32,.021,.025,light,0,moving);
  }
 }
 const merge=parts=>{const m=Mesh.MergeMeshes(parts,true,true);m.parent=root;m.material=mat;m.isPickable=false;return m;};
 // Distinct fittings share the existing two draw batches.
 if(model===0||model===2){
   const width=model===0?1.95:1.36;
   for(let i=-4;i<=4;i++){
     box(i*width*.092,.077,.33,.055,.055,.024,gold,Math.PI/4);
     box(i*width*.092,.077,.348,.025,.025,.014,jade,Math.PI/4);
   }
 }else if(model===1){
   for(let i=0;i<16;i++){
     const a=(i+.5)*Math.PI/8;
     put(MeshBuilder.CreateBox("engaste",{width:.047,height:.048,depth:.033},scene),
       Math.sin(a)*.986,.08,Math.cos(a)*.986,i%4?gold:light,fixed).rotation.y=a;
   }
 }else if(model===4){
   for(const side of [-1,1]){
    box(.49*side,.155,0,.29,.03,.41,gold);
    box(.49*side,.197,.102,.08,.08,.055,jade,Math.PI/4);
   }
 }else if(model===5){
   box(-.149,.902,.402,.133,.056,.018,"#633d2a",0,moving);
   box(-.149,.882,.418,.036,.043,.016,gold,0,moving);
   box(0,1.347,.304,.191,.031,.155,"#453129",0,moving);
 }else{
   for(let i=0;i<12;i++){
    const angle=i*Math.PI/6;
    box(.418*Math.sin(angle),1.13+.418*Math.cos(angle),.259,.019,.037,.018,i%3?gold:light,-angle);
   }
 }
 merge(fixed);const pointer=merge(moving);
 let goal=0,progress=0;
 function pose(){
  if(model===0){pointer.position.y=1.39;pointer.rotation.z=.49+progress*Math.PI/2;}
  if(model===1)pointer.rotation.y=(progress+1)*Math.PI/5;
  if(model===3){pointer.position.y=1.13;pointer.rotation.z=-progress*Math.PI/6;}
  if(model===4){pointer.position.y=.3*Math.sin(progress*2*Math.PI/3);pointer.position.x=.12*Math.cos(progress*2*Math.PI/3);}
  if(model===5){pointer.position.x=.19*Math.cos(progress*Math.PI);pointer.position.y=.05*Math.abs(Math.sin(progress*2*Math.PI));}
  if(model===2){
   const i=Math.floor(progress),t=progress-i,a=plates[i%7],b=plates[(i+1)%7];
   pointer.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.12,0);
  }
 }
 pose();
 const observer=scene.onBeforeRenderObservable.add(()=>{
  if(progress===goal)return;
  progress=Math.min(goal,progress+Math.min(.12,scene.getEngine().getDeltaTime()*.003));pose();
  const pulse=progress===goal?0:Math.sin((progress%1)*Math.PI);
  mat.emissiveColor.set(.19*pulse,.135*pulse,.055*pulse);
 });
 return {advance(){
   if(goal===progress)goal++;
   if(model===3)return "Marca "+(goal%12+1)+" de 12";
   if(model===4)return ["Losango","Triângulo","Traço duplo"][goal%3];
   if(model===5)return goal%2?"O viajante caminha para a esquerda.":"O viajante retorna sob o arco.";
   if(model===2)return "Inscrição "+(goal%7+1)+" de 7";
   if(model===1)return (goal+1)%10===0?"Losango alinhado ao marco.":"Anel interno · posição "+((goal+1)%10+1)+" de 10";
   return ["Nordeste","Noroeste · contorno fechado","Sudoeste","Sudeste"][goal%4];
 },dispose(){scene.onBeforeRenderObservable.remove(observer);root.dispose();mat.dispose();}};
}

// A removable slate on the very same bench, one vertex-colored batch.
// No world inscription is modified or revealed by classroom practice.
export function mountRunicWorkshopBoard(scene,parent,actor,study){
 const root=new TransformNode("Runehart · ardósia de caligrafia",scene);root.parent=parent;root.position.set(actor.display.x,actor.display.y,actor.display.z);root.rotation.y=actor.display.yaw??Math.PI;
 const mat=new StandardMaterial("Ardósia didática · pigmento local",scene);mat.specularColor=new Color3(.08,.08,.06);mat.maxSimultaneousLights=3;
 const parts=[];
 function box(name,x,y,z,w,h,d,color,angle=0){const m=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=angle;const c=Color3.FromHexString(color),v=[];for(let i=0;i<m.getTotalVertices();i++)v.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,v);parts.push(m);return m;}
 const surfaceColors={calibration:"#364c58",supervised:"#25464b",independent:"#29344d",diagnostic:"#4b4141",marker:"#365047",ledger:"#3e434c",review:"#29384b",final:"#324b44"};
 box("suporte",0,-.10,0,.94,.32,.45,"#5a4232");box("ardósia",0,.55,0,1.24,.96,.10,surfaceColors[study.spec.surface]??"#253d48");
 for(const side of [-1,1]){box("moldura",.603*side,.55,.055,.05,.97,.065,"#b79762");box("moldura",0,.55+.467*side,.055,1.24,.05,.065,"#b79762");}
 const point=p=>[(p[0]-.5)*1.08,.55+(.5-p[1])*.83];
 // Calibration grid always visible; the stroke model itself only in the
 // guided stage. Confirmed strokes are permanent until the next slate.
 for(const frac of [.25,.5,.75]){const [x,y]=point([frac,frac]);box("grade",x,.55,.054,.004,.82,.009,"#4c6572");box("grade",0,y,.054,1.08,.004,.009,"#4c6572");}
 // Separate, immutable sample region on the left for fidelity,
 // inversion and fragment exercises. Only the player's right-hand traces
 // become gold; the sample keeps its original patina and shape.
 if(study.spec.references?.length){
  box("separador",0,.55,.061,.012,.82,.010,"#b79762");
  for(const ref of study.spec.references){const a=point(ref.points[0]),b=point(ref.points[1]),dx=b[0]-a[0],dy=b[1]-a[1];
   box("amostra preservada",(a[0]+b[0])/2,(a[1]+b[1])/2,.071,Math.hypot(dx,dy)+.012,.021,.016,ref.mode==="intact"?"#94b8c0":"#c39a77",Math.atan2(dy,dx));
   // Beginning mark distinguishes mirrored directions even when the glyph
   // silhouette itself is symmetrical. This marker is part of the sample.
   box("início do traço da amostra",a[0],a[1],.081,.026,.026,.013,ref.mode==="mirror"?"#f0b075":"#78c5ca",Math.PI/4);}
 }else if(study.spec.glyphs?.length>1){
  for(let i=1;i<study.spec.glyphs.length;i++){const x=point([(study.spec.glyphs[i-1].cx+study.spec.glyphs[i].cx)/2,.5])[0];box("divisão de espaçamento",x,.55,.061,.008,.82,.010,"#9f8658");}
 }
 for(const [n,pattern] of study.spec.patterns.entries()){
  if(n>=study.step&&!study.spec.guide)continue;
  const a=point(pattern.points[0]),b=point(pattern.points[1]),dx=b[0]-a[0],dy=b[1]-a[1],verified=n<study.step;
  box(verified?"traço verificado":"linha de referência",(a[0]+b[0])/2,(a[1]+b[1])/2,.070,Math.hypot(dx,dy)+.012,verified?.027:.012,.016,verified?"#f7d18a":"#728c96",Math.atan2(dy,dx));
 }
 const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name="Runehart · prancha "+study.spec.name;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;
 return {status:()=>({rune:study.spec.rune,scale:study.spec.scale,stage:study.spec.stage,step:study.step,total:study.total,triangles:mesh.getTotalIndices()/3,guide:study.spec.guide,...(study.spec.references?{referenceStrokes:study.spec.references.length,referenceModes:study.spec.references.map(r=>r.mode)}:{}),batches:1}),dispose(){root.dispose();mat.dispose();}};
}

// Study casts only. The archive itself and its permissions remain separate.
export function attachReplicaBench(scene,sector){
 const actor=sector.plan.actors.find(a=>a.kind==="replica-bench");
 if(!actor)return;
 let current=null,index=0,study=null,near=false;
 const update=sector.updateView.bind(sector),dispose=sector.dispose.bind(sector);
 function select(i){
  current?.dispose();index=(i+exhibits.length)%exhibits.length;
  current=study?mountRunicWorkshopBoard(scene,sector.root,actor,study):mountReplica(scene,sector.root,{model:index,...actor.display});
 }
 sector.replicas={get entry(){return exhibits[index];},step:()=>{if(!study)select(index+1);},advance:()=>study?null:current?.advance(),refreshStudy(progress,examStudy=null){const next=examStudy??runicWorkshopDisplay(progress);if(JSON.stringify(next)===JSON.stringify(study))return;study=next;if(current||near)select(index);},studyStatus:()=>study&&current?.status?.()||null};
 sector.updateView=(p,...args)=>{
  update(p,...args);
  near=p&&Math.hypot(p.x-actor.x,p.z-actor.z)<6;
  if(near&&!current)select(index);
  if(!near&&current){current.dispose();current=null;}
 };
 sector.dispose=()=>{current?.dispose();current=null;return dispose();};
}
