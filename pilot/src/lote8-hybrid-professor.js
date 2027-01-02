// Original procedural 3D interpretation of the approved concept sheet.
// Asset only: no invented name, faculty assignment, quest, or gameplay gate.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
export const HYBRID_PROFESSOR_BUDGET=Object.freeze({triangles:15000,groups:12,materials:1,maxHeight:2.65});
const C=Object.freeze({coat:"#23494a",coatShade:"#193839",coatLit:"#315b57",lapel:"#1d3538",lining:"#6c5140",gold:"#bb955a",goldLight:"#d6b477",complexion:"#bb8057",complexionLight:"#ce9770",complexionShadow:"#935e45",ear:"#a86c50",hair:"#372720",hairLit:"#604536",hairDark:"#251c1c",beard:"#49352b",eye:"#ddd0b2",amber:"#ad7135",pupil:"#292320",branch:"#65482e",branchLight:"#8d6740",moss:"#789052",brown:"#644735",brownDark:"#48362e",leather:"#5d3c2b",boot:"#3b2b25",sole:"#272427",linen:"#e0cfad",book:"#4c3426",paper:"#c3ad88",glass:"#718d7b",fern:"#718c50"});
const v=(x,y,z)=>new Vector3(x,y,z);
function colourMesh(mesh,hex,shade=0){
 const c=Color3.FromHexString(hex),p=mesh.getVerticesData(VertexBuffer.PositionKind),a=new Float32Array(mesh.getTotalVertices()*4);
 for(let j=0;j<a.length/4;j++){const t=1+shade*Math.sin((p[j*3]??0)*37+(p[j*3+1]??0)*19+(p[j*3+2]??0)*41);a[j*4]=Math.min(1,c.r*t);a[j*4+1]=Math.min(1,c.g*t);a[j*4+2]=Math.min(1,c.b*t);a[j*4+3]=1;}
 mesh.setVerticesData(VertexBuffer.ColorKind,a);if(mesh.isVerticesDataPresent(VertexBuffer.UVKind))mesh.removeVerticesData(VertexBuffer.UVKind);return mesh;
}
// Ring loft along Y. Each ring [y,rx,rz,zOffset,opening], with opening in
// radians around +Z; an open coat is genuine 3D fabric, not a flat plane.
function loft(scene,name,rings,n,hex){
 const positions=[],indices=[],colors=[];
 const base=Color3.FromHexString(hex);
 for(const [j,r] of rings.entries()){
  const [y,rx,rz,z=0,open=0]=r;
  for(let i=0;i<=n;i++){const a=open+(2*Math.PI-2*open)*i/n;
   positions.push(Math.sin(a)*rx,y,z+Math.cos(a)*rz);
   const shade=.92+.15*Math.cos(a-.55)+.045*Math.sin(i*1.77+j*.81);
   colors.push(Math.min(1,base.r*shade),Math.min(1,base.g*shade),Math.min(1,base.b*shade),1);
   if(j&&i){const q=j*(n+1)+i,b=q-n-1;indices.push(b-1,b,q,b-1,q,q-1);}
  }
 }
 const mesh=new Mesh(name,scene),d=new VertexData();d.positions=positions;d.indices=indices;d.normals=[];VertexData.ComputeNormals(positions,indices,d.normals);d.colors=colors;d.applyToMesh(mesh);return mesh;
}
function pointAlong(path){return path.map(p=>v(...p));}
function makeTools(scene,parts){
 const add=(mesh,c,shade=.045)=>{parts.push(colourMesh(mesh,c,shade));return mesh;};
 function sphere(x,y,z,sx,sy,sz,c,n=8){const m=MeshBuilder.CreateSphere("sculpt",{diameterX:sx,diameterY:sy,diameterZ:sz,segments:Math.min(n,Math.max(sx,sy,sz)>.29?7:Math.max(sx,sy,sz)>.14?5:4)},scene);m.position.set(x,y,z);return add(m,c);}
 function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){const m=MeshBuilder.CreateBox("joinery",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return add(m,c,.02);}
 function cylinder(x,y,z,top,bottom,h,c,n=8,rz=0,rx=0){const m=MeshBuilder.CreateCylinder("taper",{diameterTop:top,diameterBottom:bottom,height:h,tessellation:n},scene);m.position.set(x,y,z);m.rotation.set(rx,0,rz);return add(m,c);}
 function tube(path,radii,c,tess=6){const m=MeshBuilder.CreateTube("curve",{path:pointAlong(path),radiusFunction:i=>radii[Math.min(i,radii.length-1)],tessellation:Math.min(tess,6),cap:Mesh.NO_CAP},scene);return add(m,c,.08);}
 function ring(x,y,z,d,th,c,n=12,rx=Math.PI/2,ry=0,rz=0){const m=MeshBuilder.CreateTorus("metal ring",{diameter:d,thickness:th,tessellation:Math.min(n,10)},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return add(m,c);}
 function layer(name,rings,n,c){const m=loft(scene,name,rings,n,c);parts.push(m);return m;}
 // Fine embroidery lozenges, with a raised central ridge and four sides.
 function leaf(x,y,z,length,width,angle,c,back=false){
  const a=angle,dx=Math.sin(a),dy=Math.cos(a),px=Math.cos(a),py=-Math.sin(a);
  const pts=[[x-dx*length/2,y-dy*length/2,z],[x+px*width/2,y+py*width/2,z],[x+dx*length/2,y+dy*length/2,z],[x-px*width/2,y-py*width/2,z],[x,y,z+(back?-.006:.006)]];
  const indices=[0,1,4,1,2,4,2,3,4,3,0,4,4,1,0,4,2,1,4,3,2,4,0,3],positions=pts.flat(),d=new VertexData();d.positions=positions;d.indices=indices;d.normals=[];VertexData.ComputeNormals(positions,indices,d.normals);
  const m=new Mesh("folha bordada",scene);d.applyToMesh(m);return add(m,c,.06);
 }
 function stitch(cx,y,z,scale=1,back=false){
  const dz=back?-.006:.006;const P=(x,h)=>[cx+x*scale,y+h*scale,z+dz];
  tube([P(0,0),P(.005,.07),P(0,.15),P(-.012,.24)],[.0035*scale,.0033*scale,.003*scale,.0017*scale],C.gold,4);
  for(const side of [-1,1])for(let i=0;i<3;i++)leaf(cx+side*(.021+i*.004)*scale,y+(.055+i*.066)*scale,z,.070*scale,.030*scale,side*(.76-i*.08),i%2?C.goldLight:C.gold,back);
  leaf(cx-.012*scale,y+.25*scale,z,.062*scale,.025*scale,-.16,C.goldLight,back);
 }
 return {sphere,box,cylinder,tube,ring,layer,leaf,stitch};
}
function batch(scene,node,material,name,build){
 const parts=[],t=makeTools(scene,parts);build(t);
 if(!parts.length)throw Error("Empty hybrid professor rig segment "+name);
 const merged=parts.length===1?parts[0]:Mesh.MergeMeshes(parts,true,true);
 if(!merged)throw Error("Hybrid professor merge failed "+name);
 merged.name="Professor híbrido · "+name;merged.parent=node;merged.material=material;merged.isPickable=false;merged.checkCollisions=false;return merged;
}
export function mountHybridProfessorRig(scene,parent,{scale=1,reducedMotion=false}={}){
 if(!Number.isFinite(scale)||scale<.7||scale>1.15)throw Error("Hybrid professor scale outside approved prototype range");
 const root=new TransformNode("Professor híbrido · protótipo sem identidade",scene);root.parent=parent;root.scaling.setAll(scale);
 const material=new StandardMaterial("Professor híbrido · paleta vértice",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.075,.068,.052);material.specularPower=24;material.backFaceCulling=false;
 const node=(name,owner,x,y,z)=>{const n=new TransformNode(name,scene);n.parent=owner;n.position.set(x,y,z);return n;};
 const hips=node("cintura",root,0,1.04,0),torso=node("tórax",hips,0,0,0),head=node("cabeça",torso,0,.66,0);
 const meshes=[];
 const build=(owner,name,fn)=>meshes.push(batch(scene,owner,material,name,fn));
 // Brown undercoat, tailored split front, wide shoulders, standing lapels.
 build(torso,"tórax, gola, ombros e bordado",({layer,sphere,box,cylinder,tube,leaf,stitch})=>{
  layer("colete",[[.00,.27,.15],[.12,.245,.155],[.36,.31,.175],[.52,.32,.15],[.58,.16,.105]],14,C.brown);
  layer("casaco",[[.015,.292,.179,0,.21],[.19,.285,.184,0,.23],[.40,.357,.205,0,.26],[.51,.368,.19,0,.34],[.58,.17,.113,0,.42]],14,C.coat);
  cylinder(0,.604,0,.20,.24,.16,C.complexion,10);
  for(const s of [-1,1]){
   sphere(s*.28,.47,0,.21,.16,.29,C.coatShade,7);
   box(s*.10,.53,.147,.13,.24,.038,C.linen,-.20,0,s*.42);
   box(s*.128,.49,.161,.15,.28,.054,C.lapel,-.13,s*.19,s*.37);
   tube([[s*.074,.06,.174],[s*.083,.22,.178],[s*.109,.39,.193],[s*.153,.52,.163]],[.010,.010,.010,.009],C.gold,5);
   stitch(s*.232,.35,.182,.66);
   for(let i=0;i<3;i++)box(s*.101,.13+i*.09,.191,.09,.024,.025,C.goldLight,0,0,s*.06);
  }
  for(const s of [-1,1]){
   tube([[s*.29,.38,-.143],[s*.20,.33,-.193],[s*.05,.305,-.196]],[.007,.008,.006],C.gold,4);
  }
  stitch(0,.325,-.205,.94,true);
  for(const side of [-1,1])stitch(side*.085,.34,-.200,.63,true);
 });
 // Long parted teal skirt. Brown under-panel visible in front, split shape
 // leaves actual leg silhouette and embroidered hem like the concept.
 build(hips,"abas longas, cinto e ferramentas",({layer,box,cylinder,tube,ring,sphere,stitch,leaf})=>{
  layer("forro",[[ -.76,.36,.22,0,.30],[-.36,.30,.20,0,.18],[.03,.272,.163,0,.12]],12,C.brownDark);
  layer("saia aberta",[[ -.77,.46,.263,0,.50],[-.59,.43,.258,0,.43],[-.29,.34,.206,0,.29],[.03,.295,.181,0,.19]],16,C.coat);
  for(const s of [-1,1]){
   const trail=[[s*.212,-.77,.229],[s*.179,-.59,.236],[s*.097,-.29,.20],[s*.055,.03,.18]];
   tube(trail,[.012,.010,.009,.008],C.gold,5);
   tube([[s*.212,-.77,.229],[s*.40,-.77,.128],[s*.46,-.77,0],[s*.32,-.77,-.183],[0,-.77,-.263]],[.010,.010,.010,.010,.010],C.gold,5);
   stitch(s*.28,-.70,.214,.93);stitch(s*.14,-.70,-.255,.91,true);
  }
  layer("cinto",[[ -.083,.317,.198],[.066,.316,.198]],14,C.leather);
  for(const y of [-.048,.038])tube([[-.22,y,.125],[0,y,.197],[.22,y,.125]],[.006,.006,.006],C.gold,4);
  // Small metal buckle, leather satchel, preserved botanical magnifier.
  for(const s of [-1,1]){box(s*.105,-.004,.202,.025,.095,.038,C.goldLight);box(0,s*.044,.202,.19,.025,.038,C.goldLight);}
  box(0,0,.222,.10,.018,.02,C.gold);
  box(-.30,-.19,.084,.25,.26,.15,C.leather,0,-.36,-.12);box(-.305,-.10,.169,.25,.115,.035,C.brown,0,-.36,-.12);
  box(-.30,-.12,.189,.045,.095,.018,C.gold);ring(-.29,-.15,.193,.075,.012,C.gold,8);
  ring(-.11,-.24,.211,.16,.024,C.goldLight,14);sphere(-.11,-.24,.213,.116,.116,.016,C.glass,8);
  tube([[-.11,-.09,.19],[-.11,-.13,.20],[-.11,-.16,.21]],[.008,.008,.008],C.gold,5);
  box(.27,-.14,.135,.21,.22,.10,C.leather,0,.34,.07);
  for(let i=0;i<2;i++){const x=.22+i*.075;cylinder(x,-.115,.213,.052,.048,.14,C.glass,7);cylinder(x,-.038,.213,.054,.05,.032,C.gold,7);}
  for(let i=0;i<3;i++){const a=-.41+i*.09;tube([[a,-.11,.10],[a-.02,-.02,.12],[a+.03,.04,.12]],[.006,.005,.003],C.fern,4);leaf(a+.005,.005,.124,.10,.039,-.30+i*.35,C.fern);}
 });
 // Head loft + carved surface anatomy; all features are volumetric.
 build(head,"rosto, orelhas, cabelo e galhadas",({layer,sphere,box,tube,cylinder,leaf})=>{
  layer("rosto",[[.015,.075,.080,.018],[.057,.118,.105,.019],[.131,.154,.125,.010],[.219,.170,.142],[.303,.163,.132],[.37,.132,.117],[.419,.052,.05]],16,C.complexion);
  sphere(0,.063,.099,.166,.13,.088,C.complexionShadow,10);
  sphere(0,.114,.107,.175,.11,.075,C.complexion,10);
  // Pointed ears with inner ridge; the antlers are separately branching wood.
  for(const s of [-1,1]){
   sphere(s*.161,.211,-.006,.073,.125,.087,C.ear,8);
   tube([[s*.164,.239,-.004],[s*.205,.269,-.009],[s*.252,.291,-.022]],[.046,.032,.002],C.complexion,7);
   tube([[s*.169,.225,.025],[s*.202,.254,.021],[s*.236,.281,-.005]],[.018,.016,.003],C.complexionShadow,5);
   sphere(s*.067,.232,.126,.082,.032,.022,C.complexionShadow,8);
   sphere(s*.067,.229,.137,.068,.025,.020,C.eye,9);
   sphere(s*.064,.230,.148,.026,.025,.010,C.amber,8);
   sphere(s*.064,.230,.154,.012,.014,.006,C.pupil,8);
   sphere(s*.060,.234,.157,.005,.005,.003,C.linen,6);
   tube([[s*.11,.255,.125],[s*.076,.265,.151],[s*.033,.260,.150]],[.009,.010,.006],C.hair,6);
   sphere(s*.106,.182,.113,.080,.045,.020,C.complexionLight,8);
   // Warm stylized cheek marking, clearly separate from complexion and beard.
   for(let j=0;j<3;j++)leaf(s*(.119+j*.008),.178-j*.025,.147,.025,.008,s*.88,C.complexionShadow);
   tube([[s*.137,.126,.082],[s*.124,.071,.116],[s*.064,.033,.142],[s*.010,.033,.131]],[.019,.022,.026,.015],C.beard,8);
   tube([[s*.013,.135,.154],[s*.04,.129,.156],[s*.070,.126,.143]],[.012,.011,.006],C.beard,6);
  }
  sphere(0,.19,.149,.054,.087,.072,C.complexionLight,10);
  sphere(0,.165,.178,.054,.044,.05,C.complexion,9);
  for(const s of [-1,1])sphere(s*.017,.158,.190,.012,.008,.007,C.complexionShadow,6);
  tube([[-.054,.109,.142],[0,.106,.159],[.053,.113,.141]],[.0045,.005,.004],C.complexionShadow,5);
  sphere(0,.052,.128,.084,.052,.034,C.beard,8);
  // Tousled, asymmetric sculpted locks with real thickness and highlights.
  sphere(0,.333,-.035,.365,.225,.326,C.hairDark,12);
  sphere(0,.397,-.013,.335,.15,.292,C.hair,10);
  sphere(0,.240,-.101,.286,.235,.157,C.hairDark,8);
  for(let j=0;j<5;j++){const xx=(j-2)*.057;
    tube([[xx,.328,-.13],[xx*1.10,.258,-.174],[xx*.91,.188,-.174],[xx*.71,.143-(j%2)*.018,-.123]],[.039,.044,.030,.003],j%2?C.hairLit:C.hair,6);
  }
  for(let i=0;i<8;i++){
   const a=Math.PI*.30+i*(Math.PI*1.4/7),x=Math.sin(a)*.116,z=Math.cos(a)*.104-.025;
   tube([[x*.4,.410,z*.4],[x,.431,z],[x*1.48,.355,z*1.38],[x*1.62,.283,z*1.22]],[.043,.050,.041,.0025],i%3?C.hair:C.hairLit,7);
  }
  // Prominent swept forelock and temples (the face remains unobscured).
  tube([[-.071,.396,.107],[-.013,.435,.126],[.074,.403,.137],[.126,.340,.131],[.139,.278,.104]],[.047,.052,.048,.032,.004],C.hairLit,8);
  tube([[-.09,.404,.087],[-.13,.391,.115],[-.17,.337,.101],[-.184,.271,.072]],[.046,.045,.028,.003],C.hair,7);
  tube([[.11,.388,.042],[.17,.349,.025],[.188,.292,.009],[.153,.23,-.041]],[.05,.047,.031,.003],C.hair,7);
  for(const s of [-1,1]){
   tube([[s*.125,.382,-.037],[s*.205,.455,-.055],[s*.257,.525,-.065],[s*.283,.627,-.071]],[.036,.030,.022,.004],C.branch,8);
   tube([[s*.218,.472,-.060],[s*.289,.485,-.041],[s*.339,.533,-.024]],[.026,.017,.003],C.branchLight,7);
   tube([[s*.265,.55,-.066],[s*.215,.591,-.077],[s*.204,.641,-.088]],[.017,.012,.002],C.branch,7);
   for(let j=0;j<3;j++)sphere(s*(.167+j*.028),.412+j*.029,-.03,.025,.021,.022,C.moss,6);
  }
 });
 // Two articulated arms: open right hand and protected left herbarium.
 const arms=[];
 for(const s of [-1,1]){
  const upper=node(s<0?"braço direito":"braço esquerdo",torso,s*.325,.485,0),lower=node("cotovelo",upper,0,-.31,0);
  build(upper,"manga superior "+s,({layer,sphere,box})=>{
   layer("manga",[[ -.31,.118,.118],[-.17,.128,.127],[.005,.145,.136],[.04,.105,.099]],10,C.coat);
   sphere(0,-.004,0,.25,.16,.244,C.coatLit,7);
  });
  build(lower,"antebraço, punho "+s,({layer,sphere,box,tube,stitch})=>{
   layer("manga punho",[[ -.29,.139,.126],[-.20,.156,.145],[-.05,.119,.115],[.015,.119,.115]],10,C.coatShade);
   layer("cuff",[[ -.31,.116,.112],[-.273,.124,.118]],10,C.linen);
   tube([[-.11,-.21,.095],[0,-.21,.139],[.11,-.21,.095]],[.007,.007,.007],C.gold,5);
   stitch(0,-.26,.149,.42);
   sphere(0,-.348,.012,.135,.137,.087,C.complexion,8);
   for(let j=0;j<4;j++){const x=(j-1.5)*.027;const tip=-.44+(j===0||j===3?.021:0);
    tube([[x,-.374,.032],[x,tip+.014,.042],[x,tip,.058]],[.014,.011,.007],C.complexionLight,5);}
   tube([[s*.060,-.335,.018],[s*.088,-.36,.045],[s*.073,-.389,.063]],[.020,.015,.008],C.complexion,6);
   if(s===1){
    // Herbarium book with leather covers, inset page block, raised floral device.
    box(.115,-.245,.155,.235,.32,.057,C.paper,0,0,.10);
    for(const a of [-1,1])box(.115,-.245,.155+a*.037,.252,.34,.018,C.book,0,0,.10);
    box(-.004,-.246,.155,.035,.344,.080,C.leather,0,0,.10);
    for(let k=0;k<3;k++)box(.12,-.355+k*.108,.20,.235,.013,.012,C.gold,0,0,.10);
    stitch(.12,-.347,.205,.71);
   }
  });
  arms.push({s,upper,lower});
 }
 const legs=[];
 for(const s of [-1,1]){
  const thigh=node("coxa "+s,hips,s*.155,-.05,.004),shin=node("joelho "+s,thigh,0,-.43,0);
  build(thigh,"calça "+s,({layer,sphere,tube})=>{
   layer("calça",[[ -.43,.082,.091],[-.27,.105,.12],[-.06,.12,.124],[.02,.121,.118]],10,C.brown);
   tube([[s*.062,-.08,.095],[s*.052,-.22,.116],[s*.033,-.37,.09]],[.004,.004,.003],C.lining,4);
  });
  build(shin,"botas "+s,({layer,sphere,box,tube})=>{
   layer("cana",[[ -.41,.095,.112,.015],[-.25,.097,.092],[-.08,.113,.107],[.02,.098,.099]],10,C.boot);
   sphere(0,-.432,.068,.217,.16,.33,C.boot,9);
   sphere(0,-.477,.065,.224,.054,.345,C.sole,7);
   for(let j=0;j<3;j++)tube([[-.05,-.32+j*.07,.091],[0,-.30+j*.07,.113],[.05,-.32+j*.07,.091]],[.0045,.005,.0045],C.lining,4);
  });
  legs.push({s,thigh,shin});
 }
 const triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0);
 if(triangles>HYBRID_PROFESSOR_BUDGET.triangles||meshes.length>HYBRID_PROFESSOR_BUDGET.groups){root.dispose(false,false);material.dispose(false,false);throw Error("Hybrid professor geometry budget "+triangles+"/"+meshes.length);}
 material.freeze();
 let elapsed=0,disposed=false,routine="idle";
 function update({dt=0,x=0,z=0,y=0,yaw=0,moving=false,gesture="idle",lookYaw=0}={}){
  if(disposed)return;
  elapsed+=reducedMotion?0:Math.max(0,Math.min(.10,Number.isFinite(dt)?dt:0));routine=gesture;
  root.position.set(x,y,z);root.rotation.y=yaw;
  const walk=moving&&!reducedMotion?Math.sin(elapsed*7):0;
  hips.position.y=1.04+(moving?Math.abs(walk)*.017:Math.sin(elapsed*1.6)*.008);
  torso.rotation.z=moving?walk*.025:Math.sin(elapsed*1.5)*.010;
  head.rotation.y=Math.max(-.38,Math.min(.38,lookYaw));head.rotation.x=gesture==="read"?.12:Math.sin(elapsed*1.5)*.018;
  for(const {s,upper,lower} of arms){
   upper.rotation.set(s<0?(moving?walk*.26:-.10):-.34,0,s<0?-.17:.18);
   lower.rotation.x=s<0?-.17:-.80;
   if(s<0&&["demonstrate","converse"].includes(gesture)){upper.rotation.x=-.48+Math.sin(elapsed*2)*.10;upper.rotation.z=-.42;lower.rotation.x=-.60+Math.sin(elapsed*2.1)*.13;}
   if(s>0&&gesture==="read"){upper.rotation.x=-.60;lower.rotation.x=-1.05;}
  }
  for(const {s,thigh,shin} of legs){thigh.rotation.x=walk*s*.30;shin.rotation.x=Math.max(0,-walk*s)*.20;}
 }
 update();
 return {root,update,setVisible(value){if(!disposed)root.setEnabled(!!value);},snapshot:()=>({prototype:true,identity:null,triangles,groups:meshes.length,materials:1,visible:root.isEnabled(),routine,pose:{head:head.rotation.asArray(),arms:arms.map(a=>[a.upper.rotation.asArray(),a.lower.rotation.asArray()]),legs:legs.map(a=>a.thigh.rotation.asArray())}}),
  dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose(false,false);}};
}
