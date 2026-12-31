// Economical original spell silhouettes. Thirty prebuilt meshes, of which only
// ONE is enabled per active cast. No shaders beyond the shared unlit material,
// textures, imported assets, colliders or dynamic lights.
import {Color3,Mesh,MeshBuilder,StandardMaterial,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
const TAU=Math.PI*2;
export function buildRefinedSpellGeometry(scene){
 const material=new StandardMaterial("Aurora · filigrana arcana luminosa",scene);material.disableLighting=true;material.specularColor=Color3.Black();material.diffuseColor=Color3.White();material.emissiveColor=new Color3(.08,.055,.045);material.alpha=.85;
 const p={amber:"#e5a13f",gold:"#f7c86a",hot:"#fff2bd",ivory:"#fff8db",violet:"#9055ca",lavender:"#c49af5",lilac:"#eccfff"};
 let pieces=[];
 function tint(m,color){const c=Color3.FromHexString(color),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);pieces.push(m);return m;}
 function tube(points,r,color,tail=false){const m=MeshBuilder.CreateTube("filigrana",{path:points.map(q=>new Vector3(...q)),radius:r,tessellation:5,cap:Mesh.NO_CAP,...(tail?{radiusFunction:i=>r*(.18+.82*i/Math.max(1,points.length-1))}:{})},scene);return tint(m,color);}
 // Tapered spectral filament. Only used by the three targeted refinements;
 // no runtime allocation, texture, extra draw or point light. Longitudinal
 // vertex gradients place the pale core between softly fading colored ends.
 function filament(points,r,edge,core,{faded=true,taper=.82,opacity=.91}={}){
  const tessellation=5,span=Math.max(1,points.length-1),envelope=t=>Math.pow(Math.max(0,Math.sin(Math.PI*t)),.55);
  const m=MeshBuilder.CreateTube("fio espectral",{path:points.map(q=>new Vector3(...q)),radius:r,tessellation,cap:Mesh.NO_CAP,
   radiusFunction:i=>r*(1-taper+taper*envelope(i/span))},scene);
  const n=m.getTotalVertices(),colors=new Float32Array(n*4),a=Color3.FromHexString(edge),b=Color3.FromHexString(core),stride=tessellation+1;
  for(let i=0;i<n;i++){
   const t=Math.min(1,Math.floor(i/stride)/span),e=envelope(t),radial=.77+.23*Math.cos((i%stride)/tessellation*TAU),k=.12+.86*e*radial;
   colors[4*i]=a.r+(b.r-a.r)*k;colors[4*i+1]=a.g+(b.g-a.g)*k;colors[4*i+2]=a.b+(b.b-a.b)*k;
   colors[4*i+3]=faded?opacity*(.12+.88*e):opacity;
  }
  m.setVerticesData(VertexBuffer.ColorKind,colors);m.hasVertexAlpha=true;pieces.push(m);return m;
 }
 const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 function spectralArc(radius,start,end,{plane="xz",center=[0,0,0],width=.011,edge,core,steps=10,tilt=0}={}){
  const c=Math.cos(tilt),s=Math.sin(tilt);return filament(curve(steps,t=>{const a=start+(end-start)*t,u=Math.cos(a)*radius,v=Math.sin(a)*radius;
   const q=plane==="xy"?[u,v,0]:[u,0,v];return [center[0]+q[0]*c-q[1]*s,center[1]+q[0]*s+q[1]*c,center[2]+q[2]];}),width,edge,core);
 }
 function arc(radius,start,end,{center=[0,0,0],plane="xz",width=.016,color=p.gold,steps=10,tilt=0}={}){
  const c=Math.cos(tilt),s=Math.sin(tilt),path=Array.from({length:steps+1},(_,i)=>{const a=start+(end-start)*i/steps,u=Math.cos(a)*radius,v=Math.sin(a)*radius;const q=plane==="xy"?[u,v,0]:[u,0,v];return [center[0]+q[0]*c-q[1]*s,center[1]+q[0]*s+q[1]*c,center[2]+q[2]];});return tube(path,width,color);
 }
 function gem(x,y,z,size,scale,color,rotation=0){const m=tint(MeshBuilder.CreatePolyhedron("faceta",{type:1,size},scene),color);m.position.set(x,y,z);m.scaling.set(...scale);m.rotation.set(0,rotation,Math.PI/4);return m;}
 function merge(name){const vertexAlpha=pieces.some(p=>p.hasVertexAlpha===true),m=Mesh.MergeMeshes(pieces,true,true);pieces=[];if(vertexAlpha)m.hasVertexAlpha=true;m.name=name;m.isPickable=false;m.checkCollisions=false;m.material=material;m.setEnabled(false);return m;}
 const stages={lumen:{},motus:{}};
 // LUMEN · open brass rosette, faceted ivory seeds, radiant gold filaments.
 for(let i=0;i<4;i++){const a=i*Math.PI/2;arc(.33,a+.13,a+Math.PI/2-.13,{width:.025,color:p.amber,steps:7});arc(.285,a+.10,a+Math.PI/2-.10,{width:.012,color:p.hot,steps:6,tilt:(i%2?.23:-.23)});const x=Math.cos(a)*.37,z=Math.sin(a)*.37;gem(x,.02,z,.061,[.70,1.2,.70],p.ivory,a);}
 for(let i=0;i<8;i++){const a=i*TAU/8+.2;gem(Math.cos(a)*.24,.13*Math.sin(a*2),Math.sin(a)*.24,.035,[.7,1.1,.7],i%2?p.gold:p.hot,a);}
 stages.lumen.gather=merge("Lumen · roseta de luz concentrada");
 // Comet: three tapered ribbon-like filaments converge on the radiant nose.
 gem(0,0,.055,.13,[.66,.66,1.22],p.ivory);for(let s=0;s<3;s++){const phase=s*TAU/3,points=Array.from({length:10},(_,i)=>{const t=i/9,r=.13*Math.sin(Math.PI*t)*(.8-.25*t),a=phase+t*3.7;return [Math.cos(a)*r,Math.sin(a)*r,-.66+.69*t];});tube(points,.025,s===0?p.hot:p.gold,true);}
 for(let i=0;i<5;i++){const a=i*2.4;gem(Math.cos(a)*(.11+i*.018),Math.sin(a)*(.11+i*.014),-.12-i*.09,.036,[.50,.55,1.32],i%2?p.amber:p.hot,a);}
 stages.lumen.release=merge("Lumen · centelha cometária e filamentos");
 // Response: radial opened luminous medallion with a fine double halo.
 for(let i=0;i<8;i++){const a=i*TAU/8;arc(.43,a+.08,a+TAU/8-.08,{width:.018,color:p.gold,steps:5});arc(.29,a+.04,a+TAU/8-.04,{width:.011,color:p.hot,steps:4});const u=Math.cos(a),v=Math.sin(a);tube([[u*.32,.02,v*.32],[u*.49,.065,v*.49],[u*.57,.14,v*.57]],.014,p.amber);gem(u*.54,.10,v*.54,.044,[.6,1.45,.65],p.ivory,a);}
 stages.lumen.response=merge("Lumen · auréola de reflexão e oito raios");
 // MOTUS · four directional facets instead of an undirected ring.
 for(const s of [-1,1]){for(const y of [-.105,.105]){
  tube([[s*.30,y,-.21],[s*.13,y,.01],[s*.30,y,.23]],.024,p.violet);
  tube([[s*.19,y,-.15],[s*.065,y,.01],[s*.19,y,.17]],.013,p.lilac);
 }gem(s*.29,0,-.23,.057,[.65,.65,1.4],p.lavender,s*.7);}
 gem(0,0,.19,.11,[.67,.67,1.5],p.lilac);
 stages.motus.gather=merge("Motus · concentração por setas de impulso");
 // The front prism is elongated along movement, surrounded by tapered
 // twin spiral rails and two short thrust chevrons.
 gem(0,0,.12,.14,[.65,.65,1.7],p.lilac);gem(0,0,-.025,.12,[.8,.8,.8],p.violet);
 for(const side of [-1,1]){
  const points=Array.from({length:9},(_,i)=>{const t=i/8,a=t*3.8,r=.16*Math.sin(Math.PI*t);return [side*Math.cos(a)*r,side*Math.sin(a)*r,-.65+.76*t];});tube(points,.022,side===1?p.lavender:p.violet,true);
  for(const z of [-.30,-.10])tube([[side*.29,0,z-.10],[side*.11,0,z+.065],[side*.29,0,z+.09]],.020,p.lavender);
  gem(side*.16,-.11,-.37,.04,[.55,.55,1.5],p.lilac);
 }
 stages.motus.release=merge("Motus · projétil facetado e trilhas angulares");
 // Twin pressure fronts oriented perpendicular to the actual direction
 // of impact, deliberately distinct from Lumen's radial floor halo.
 for(let j=0;j<3;j++){const radius=.32+j*.10,z=-.08-j*.09;arc(radius,-.92,1.02,{plane:"xy",center:[0,.10,z],width:.022-j*.004,steps:11,color:j===0?p.lilac:p.lavender});arc(radius,Math.PI-.92,Math.PI+1.02,{plane:"xy",center:[0,.10,z],width:.022-j*.004,steps:11,color:j===0?p.lilac:p.violet});}
 for(let i=0;i<5;i++){const a=i*TAU/5+.35;gem(Math.cos(a)*.43,.10+Math.sin(a)*.43,-.13,.055,[.63,1.45,.84],i%2?p.violet:p.lilac,a);}
 stages.motus.response=merge("Motus · três frentes de pressão direcionais");
 // Each supplemental phase remains one draw, using the same unlit material.
 const palettes={
  clarus:["#327cac","#92e5ff","#dcf9ff"],ventus:["#479f89","#a8e9ce","#e7ffed"],
  aqua:["#2d85b7","#78d7f4","#e5ffff"],flamma_minor:["#b85f30","#f8a65b","#ffeca4"],
  aeris_levitas:["#3d999e","#b0f3d3","#f1fff2"],sphaera:["#bb6195","#f092bf","#ffe2f0"],
  custodia_minor:["#315d9a","#77bbfa","#d5f6ff"],refectio_minor:["#9c7951","#e9c786","#fff3cf"]
 };
 for(const id of Object.keys(palettes))stages[id]={};
 const facets=(id,phase,label)=>stages[id][phase]=merge(label);
 const polar=(a,r,y=0)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 const [c0,c1,c2]=palettes.clarus;
 // Clarus: optical glints, narrow light beam, multi-plane aperture.
 for(let i=0;i<4;i++){const a=i*TAU/4,point=(r,b,y)=>polar(a+b,r,y);filament([point(.36,-.31,.02),point(.25,-.08,.02),point(.25,.08,.02),point(.36,.31,.02)],.015,c0,c2);gem(...point(.33,0,.08),.033,[.62,1.3,.62],c2,a);}
 gem(0,.10,0,.092,[.66,1.08,.66],c2);facets("clarus","gather","Clarus · abertura óptica cristalina");
 gem(0,0,.14,.080,[.44,.44,2.1],c2);for(const sign of [-1,1]){filament(curve(8,t=>[sign*.17*(1-t),.025*Math.sin(t*Math.PI),-.57+.72*t]),.013,c0,c2);filament(curve(7,t=>[0,sign*.13*(1-t),-.51+.63*t]),.009,c0,c1);}
 for(let i=0;i<4;i++)gem((i%2?1:-1)*.065,.035*Math.sin(i*3),-.30+i*.10,.019,[.5,.5,1.6],c2,i);facets("clarus","release","Clarus · feixe bifacetado de nitidez");
 for(let k=0;k<4;k++){
  const a=k*TAU/4;spectralArc(.34,a+.10,a+TAU/4-.10,{plane:"xy",width:.014,edge:c0,core:c2,steps:7});gem(Math.cos(a)*.39,Math.sin(a)*.39,.02,.027,[.65,.65,1.2],c2,a);
 }
 // Broadside reading plane stays perceptible even seen edge-on to the first lens.
 for(let k=0;k<2;k++){const a=k*Math.PI;spectralArc(.27,a+.24,a+2.73,{center:[0,.04,-.04],width:.010,edge:c0,core:c1,steps:10,tilt:.24});}
 for(const y of [-.12,0,.12])filament(curve(4,t=>[-.19+.38*t,y,-.025+.07*Math.sin(t*Math.PI)]),.009,c0,y===0?c2:c1);
 facets("clarus","response","Clarus · moldura de leitura e três linhas");
 // Ventus — threadlike, irregular mint streamlets instead of planar ribbons.
 const [v0,v1,v2]=palettes.ventus;
 for(let i=0;i<3;i++){
  const a=i*TAU/3; spectralArc(.27+i*.025,a-.15,a+1.85,{center:[0,.075*Math.sin(a),0],width:.011,edge:v0,core:"#e7fff4",steps:9,tilt:.27});
  for(let j=0;j<2;j++)gem(...polar(a+.72+j*.39,.32+j*.035,.04+j*.09),.022,[.45,.54,1.25],j?v1:v2,a);
 }
 gem(0,.08,0,.047,[.8,.8,1.15],v2);
 facets("ventus","gather","Ventus · fios de brisa e centelha de origem");
 for(let i=0;i<3;i++){const d=(i-1)*.09;filament(curve(12,t=>[d+(.055+.045*t)*Math.sin(t*TAU+i*2.1),.075*Math.sin(t*TAU+i*1.3),-.74+.89*t]),.012-i*.001,v0,i===1?"#f0fff3":v1,{opacity:.87});}
 for(let i=0;i<6;i++){const a=i*2.4;gem(Math.cos(a)*.11,Math.sin(a)*.12,-.47+i*.09,.021,[.45,.45,1.65],i%2?v1:v2,a);}
 facets("ventus","release","Ventus · três fios luminosos de corrente");
 for(let i=0;i<3;i++){const a=i*TAU/3,r=.24+i*.075;
  filament(curve(11,t=>{const b=a+t*3.75,d=r+.10*t;return [Math.cos(b)*d,.07+Math.sin(b)*d,-.10*i+.13*Math.sin(t*Math.PI)];}),.012-i*.001,v0,i===0?"#f2fff7":v1,{opacity:.90});
  for(let j=0;j<3;j++){const b=a+.55+j*.94;gem(Math.cos(b)*(r+.09),.07+Math.sin(b)*(r+.09),-.12*i+.045*j,.022,[.65,.60,1.35],j===1?v2:v1,b);}
 }
 facets("ventus","response","Ventus · turbilhão de fios e motes de ar");
 // Aqua — translucent pearls, curved thin water paths, concentric fading ripples.
 const [a0,a1,a2]=palettes.aqua;
 const pearl=(x,y,z,r,color,elongation=1.12)=>{const m=tint(MeshBuilder.CreateIcoSphere("pérola de água",{radius:r,subdivisions:1,flat:false},scene),color);m.position.set(x,y,z);m.scaling.set(.84,elongation,.84);return m;};
 for(let i=0;i<6;i++){const a=i*TAU/6;pearl(...polar(a,.19+.025*(i%2),.10+.06*(i%3)),.038,i%2?a1:a2);}
 spectralArc(.29,.15,TAU-.15,{width:.009,edge:a0,core:a2,steps:15});
 pearl(0,.09,0,.059,a2);facets("aqua","gather","Aqua Minor · pérolas suspensas e núcleo cristalino");
 for(let j=0;j<2;j++){const a=j*Math.PI;filament(curve(15,t=>[.065*Math.sin(t*TAU+a),.055*Math.sin(t*TAU+a+1.2),-.59+.78*t]),j?.011:.019,a0,j?a1:"#f0ffff",{opacity:j?.78:.90});}
 for(let i=0;i<5;i++){const a=i*2.4;pearl(Math.cos(a)*.075,Math.sin(a)*.07,-.12-i*.085,.032,i%2?a1:a2);}
 facets("aqua","release","Aqua Minor · filete cristalino sinuoso");
 for(let j=0;j<2;j++)spectralArc(.25+j*.16,.06,TAU-.06,{center:[0,.02+j*.012,0],width:j?.009:.013,edge:a0,core:j?a1:"#e9ffff",steps:15});
 for(let i=0;i<5;i++){const a=i*TAU/5;
  filament(curve(5,t=>{const r=.13+.25*t;return polar(a+.12*Math.sin(t*Math.PI),r,.02+.22*Math.sin(t*Math.PI));}),.011,a0,a2,{opacity:.85});
  pearl(...polar(a+.04,.29,.22),.028,a2,1.2);
  gem(...polar(a-.11,.39,.10),.018,[.74,1.02,.74],a1,a);
 }
 facets("aqua","response","Aqua Minor · gotas arqueadas e ondulações luminosas");
 // Flamma is a fictional optical indicator, not simulated combustion.
 const [f0,f1,f2]=palettes.flamma_minor;
 for(let i=0;i<4;i++){const a=i*TAU/4;filament([polar(a-.20,.31),polar(a,.16,.13),polar(a+.20,.31)],.013,f0,f2);gem(...polar(a,.28,.11),.031,[.7,1.1,.7],f2,a);}
 gem(0,.12,0,.085,[.8,.62,.8],f2);facets("flamma_minor","gather","Flamma Minor · selo indicador âmbar");
 for(const sign of [-1,1])filament(curve(7,t=>[sign*(.16-.095*Math.sin(Math.PI*t)),.02*Math.sin(t*TAU),-.49+.61*t]),.014,f0,f2);gem(0,0,.13,.087,[.74,.60,1.5],f2);for(let i=0;i<3;i++)gem(.055*Math.cos(i*2.4),.051*Math.sin(i*2.4),-.1-i*.11,.024,[.7,.62,1.2],f1,i);
 facets("flamma_minor","release","Flamma Minor · pulso de indicação facetado");
 for(let i=0;i<8;i++){const a=i*TAU/8;spectralArc(.32,a+.06,a+TAU/8-.06,{width:.012,edge:f0,core:i%2?f1:f2,steps:4});filament([polar(a,.34),polar(a,.39,.02),polar(a,.43,.04)],.009,f0,f2);gem(...polar(a,.43,.05),.024,[.7,1.10,.7],f2,a);}
 gem(0,.10,0,.069,[.8,.48,.8],f2);facets("flamma_minor","response","Flamma Minor · mostrador radial luminoso");
 // Aeris: rising calibration threads, small marks at successive heights.
 const [e0,e1,e2]=palettes.aeris_levitas;
 for(let i=0;i<3;i++){const a=i*TAU/3;filament(curve(5,t=>polar(a+.20*(t-.5),.23+.05*Math.sin(Math.PI*t),.025+.26*t)),.013,e0,e2);gem(...polar(a,.23,.30),.025,[.55,1.38,.55],e2,a);}
 facets("aeris_levitas","gather","Aeris Levitas · três marcas ascendentes");
 for(const side of [-1,1])filament(curve(12,t=>{const a=side*Math.PI/2+t*TAU*.75,r=.11-.035*t;return [Math.cos(a)*r,Math.sin(a)*r,-.55+.70*t];}),.013,e0,side===1?e2:e1);
 gem(0,.055,.14,.068,[1,.55,1.12],e2);for(let j=0;j<3;j++)gem(.045*Math.sin(j),.04*j,-.29+j*.1,.021,[.55,1.22,.55],e1,j);facets("aeris_levitas","release","Aeris Levitas · dois fios de elevação");
 for(let j=0;j<3;j++)spectralArc(.33-j*.045,j*.72+.1,TAU-.48+j*.72,{center:[0,j*.18,0],width:.010,edge:e0,core:j===2?e2:e1,steps:12});
 for(let i=0;i<3;i++){const a=i*TAU/3;filament(curve(6,t=>polar(a+.10*Math.sin(t*Math.PI),.34-.07*Math.sin(t*Math.PI),.03+.43*t)),.011,e0,e2);gem(...polar(a,.34,.45),.028,[.55,1.5,.55],e2,a);gem(...polar(a+.1,.28,.24),.021,[.55,1.1,.55],e1,a);}
 facets("aeris_levitas","response","Aeris Levitas · aferidor vertical e marcas limite");
 // Sphaera: thin meridians describing shape regularization, no force-field claim.
 const [s0,s1,s2]=palettes.sphaera;
 spectralArc(.30,.08,TAU-.08,{plane:"xy",width:.014,edge:s0,core:s2,steps:14});spectralArc(.30,.08,TAU-.08,{width:.012,edge:s0,core:s1,steps:14});
 for(let i=0;i<4;i++)gem(...polar(i*TAU/4,.32,.02),.030,[.65,1.2,.65],s2,i);
 facets("sphaera","gather","Sphaera · equador e meridiano de forma");
 gem(0,0,.10,.073,[1,1,1],s2);for(let j=0;j<2;j++)filament(curve(13,t=>{const a=j*Math.PI+t*TAU*.82,r=.16-.05*t;return [r*Math.cos(a),r*Math.sin(a),-.52+.66*t];}),.013,s0,j?s2:s1);
 facets("sphaera","release","Sphaera · contorno esférico em trânsito");
 for(let j=0;j<3;j++){const tilt=j*Math.PI/3;spectralArc(.38,.12+j*.28,TAU-.16+j*.28,{width:.011,edge:s0,core:j===1?s2:s1,steps:15,tilt});}
 spectralArc(.38,.08,TAU-.08,{plane:"xy",width:.010,edge:s0,core:s1,steps:15});
 for(let i=0;i<4;i++)gem(...polar(i*TAU/4,.40,.03),.026,[.65,.9,.65],s2,i);facets("sphaera","response","Sphaera · armadura geométrica estabilizada");
 // Custodia: fine luminous contour plus genuinely translucent bowed membrane.
 const [u0,u1,u2]=palettes.custodia_minor;
 const outline=(z,scale)=>[[-.30*scale,.22*scale,z],[0,.32*scale,z],[.30*scale,.22*scale,z],[.24*scale,-.12*scale,z],[0,-.34*scale,z],[-.24*scale,-.12*scale,z],[-.30*scale,.22*scale,z]];
 const shield=(z,scale,core,width)=>filament(outline(z,scale),width,u0,core,{opacity:.94});
 function membrane(scale=1.22){
  const rim=outline(.05,scale).slice(0,-1),pos=[0,0,.19],cols=[.40,.72,1,.20],idx=[];
  for(const [x,y,z] of rim){pos.push(x*.54,y*.54,z+.10);cols.push(.52,.80,1,.13);}
  for(const [x,y,z] of rim){pos.push(x,y,z);cols.push(.28,.52,.92,.025);}
  for(let i=0;i<6;i++){const a=1+i,b=1+(i+1)%6,c=7+i,d=7+(i+1)%6;idx.push(0,a,b,0,b,a,a,c,d,a,d,b,a,d,c,a,b,d);}
  const m=new Mesh("Película arcana translúcida",scene),vd=new VertexData(),n=[];VertexData.ComputeNormals(pos,idx,n);vd.positions=pos;vd.indices=idx;vd.normals=n;vd.colors=cols;vd.uvs=new Array(pos.length/3*2).fill(0);vd.applyToMesh(m);m.hasVertexAlpha=true;pieces.push(m);
 }
 shield(0,1,u1,.014);shield(.035,.66,u2,.009);gem(0,0,.07,.064,[.7,.95,.7],u2);
 facets("custodia_minor","gather","Custodia Minor · escudo de intenção");
 for(let j=0;j<2;j++)shield(-.24-j*.20,.67+j*.18,j?u1:u2,.012);gem(0,0,.16,.075,[.52,1.05,1.35],u2);
 facets("custodia_minor","release","Custodia Minor · emblema protetor em trânsito");
 shield(.08,1.35,u1,.014);shield(.12,.99,u2,.011);shield(-.08,1.40,u1,.009);membrane();
 for(const x of [-.19,.19])filament(curve(5,t=>[x,.45*t-.20,.035+.12*Math.sin(Math.PI*t)]),.009,u0,u2);
 facets("custodia_minor","response","Custodia Minor · película em escudo de três camadas");
 // Refectio — warm fractured pieces united by fine luminous seams rather than wide rings.
 const [r0,r1,r2]=palettes.refectio_minor;
 for(let i=0;i<3;i++){const a=i*TAU/3;
  gem(...polar(a,.24,.06),.081,[.64,.44,1.14],i===0?r2:r1,a);
  spectralArc(.29,a+.13,a+1.71,{width:.010,edge:r0,core:r2,steps:8});
  gem(...polar(a+.62,.33,.12),.024,[.70,.63,.70],r2,a);
 }
 facets("refectio_minor","gather","Refectio Minor · três fragmentos entrelaçados");
 for(let i=0;i<3;i++){const a=i*TAU/3;
  filament(curve(12,t=>{const r=.20*(1-t)+.026,a2=a+TAU*.52*t;return [r*Math.cos(a2),r*Math.sin(a2),-.55+.74*t];}),.012,r0,i===0?"#fffdf0":r2);
  gem(Math.cos(a)*.13,Math.sin(a)*.13,-.20,.033,[.6,.50,1.3],r2,a);
 }
 gem(0,0,.14,.045,[1,1,1.3],"#fffdf0");
 facets("refectio_minor","release","Refectio Minor · filamentos convergentes de união");
 for(let i=0;i<3;i++){
  const a=i*TAU/3;spectralArc(.32,a+.07,a+TAU/3-.07,{width:.012,edge:r0,core:r2,steps:9});
  filament(curve(3,t=>polar(a+.02*Math.sin(t*Math.PI),.07+.24*t,.065+.022*Math.sin(Math.PI*t))),.010,r0,"#fffdf0",{opacity:.92});
  spectralArc(.19,a+.13,a+TAU/3-.13,{center:[0,.09,0],width:.007,edge:r0,core:r1,steps:5});
  gem(...polar(a+TAU/6,.30,.12),.039,[.62,.48,.92],r2,a);
  gem(...polar(a+.24,.37,.14),.024,[.52,.52,1.1],"#fffdf0",a);
 }
 gem(0,.12,0,.053,[.82,.48,.82],"#fffdf0");
 facets("refectio_minor","response","Refectio Minor · costuras de união e rosácea fina");
 return {material,stages,meshes:Object.values(stages).flatMap(x=>Object.values(x))};
}
