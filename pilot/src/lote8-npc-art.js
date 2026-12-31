// Original geometry for the existing eight instanced population body variants.
// No new materials, draw groups, identities, path logic, physics, or textures.
import {Color3,Mesh,MeshBuilder,VertexBuffer,VertexData,Vector3} from "@babylonjs/core";
export const NPC_ART_BUDGET=Object.freeze({bodyTriangles:3200,armTriangles:400,bootTriangles:300,batches:13});
const toned=(hex,k)=>{const c=Color3.FromHexString(hex);return [Math.min(1,c.r*k),Math.min(1,c.g*k),Math.min(1,c.b*k),1];};
function shade(hex,k){const c=Color3.FromHexString(hex);return new Color3(Math.min(1,c.r*k),Math.min(1,c.g*k),Math.min(1,c.b*k)).toHexString();}
function sculptMesh(scene,name,positions,indices,colors){
 const d=new VertexData();d.positions=positions;d.indices=indices;d.normals=[];VertexData.ComputeNormals(positions,indices,d.normals);d.colors=colors;const m=new Mesh(name,scene);d.applyToMesh(m);return m;
}
// Joined rings with a real dimensional silhouette, softly varied colors,
// and caps so the visible face, shoulders and hem remain substantial.
function loft(scene,name,rings,n,hex,{cap=true,warp=null}={}){
 const p=[],idx=[],c=[];
 for(const [j,r] of rings.entries()){
  const [yy,rx,rz,z=0]=r;
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,change=warp?.(a,j,r)??[0,0,0];
   p.push(Math.sin(a)*rx+change[0],yy+change[1],z+Math.cos(a)*rz+change[2]);
   c.push(...toned(hex,.94+.105*Math.cos(a-.60)+.033*Math.sin(i*2.11+j*.9)));
   if(j){const q=j*n+i,qn=j*n+(i+1)%n;idx.push(q-n,qn-n,qn,q-n,qn,q);}
  }
 }
 if(cap){
  for(const [j,s] of [[0,-1],[rings.length-1,1]]){
   const q=p.length/3;const [y,,,z=0]=rings[j];p.push(0,y,z);c.push(...toned(hex,.94));
   for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(...(s<0?[q,b,a]:[q,a,b]));}
  }
 }
 // Babylon uses left-handed front faces: reverse the loft side and cap winding.
 for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
 return sculptMesh(scene,name,p,idx,c);
}
function partsKit(scene){
 const parts=[];
 function paint(m,hex){const c=toned(hex,1),a=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<a.length;i+=4)a.set(c,i);m.setVerticesData(VertexBuffer.ColorKind,a);if(m.isVerticesDataPresent(VertexBuffer.UVKind))m.removeVerticesData(VertexBuffer.UVKind);parts.push(m);return m;}
 function ell(x,y,z,w,h,d,hex,n=4){const m=MeshBuilder.CreateSphere("low detail",{diameterX:w,diameterY:h,diameterZ:d,segments:n},scene);m.position.set(x,y,z);return paint(m,hex);}
 function box(x,y,z,w,h,d,hex,rz=0,rx=0,ry=0){const m=MeshBuilder.CreateBox("garment join",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return paint(m,hex);}
 function pipe(points,r,c,n=4){const m=MeshBuilder.CreateTube("seam",{path:points.map(a=>new Vector3(...a)),radiusFunction:i=>r[Math.min(i,r.length-1)],tessellation:n,cap:Mesh.NO_CAP},scene);return paint(m,c);}
 function shape(name,rings,n,hex,opts){const m=loft(scene,name,rings,n,hex,opts);parts.push(m);return m;}
 return {parts,ell,box,pipe,shape};
}
// The rear yoke has two central facets. Stitch just above their surface,
// respecting the taper from the shoulder seam to the collar.
function embroidery(scene,key,accent,shoulder){
 const points=[],indices=[],colors=[];
 const rear=(x,y)=>{
  const t=(y-1.28)/.15;
  const width=shoulder+.024+t*(shoulder*.96+.014-shoulder-.024);
  const depth=.224-.02*t;
  return -depth*(1-Math.abs(x)*Math.tan(Math.PI/14)/width)-.004;
 };
 function stitch(x,y,u,v,width=.012){
  const len=Math.hypot(u-x,v-y),dx=(v-y)*width/(2*len),dy=(x-u)*width/(2*len);
  const start=points.length/3;
  for(const [a,b,k] of [[x+dx,y+dy,.78],[u+dx,v+dy,.9],[u-dx,v-dy,1.12],[x-dx,y-dy,1.03]]){
   points.push(a,b,rear(a,b));colors.push(...toned(accent,k));
  }
  indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 function diamond(x,y,w,h){
  for(const s of [-1,1]){
   stitch(x,y+h,x+s*w,y);stitch(x+s*w,y,x,y-h);
  }
 }
 if(key.startsWith("Aurora")){
  diamond(0,1.36,.045,.059);
  for(const s of [-1,1])diamond(s*.092,1.36,.026,.034);
 }else if(key.startsWith("Brumafria")){
  diamond(0,1.358,.107,.061);diamond(0,1.358,.054,.031);
 }else if(key.startsWith("Raizalta")||key.startsWith("service-gardener")){
  stitch(0,1.294,0,1.414);
  for(const s of [-1,1]){
   stitch(0,1.304,s*.089,1.36);stitch(s*.089,1.36,0,1.415);
   stitch(0,1.339,s*.046,1.369,.009);
  }
 }else if(key.startsWith("service-nurse")){
  for(const s of [-1,1])stitch(0,1.36,s*.052,1.36,.027);stitch(0,1.31,0,1.41,.027);
 }else{
  // Open folio with twin page edges.
  for(const s of [-1,1]){
   for(const y of [1.304,1.33,1.382])stitch(0,y,s*.105,y+.03);
   stitch(s*.105,1.334,s*.105,1.412);
  }
  stitch(0,1.304,0,1.382);
 }
 return sculptMesh(scene,"rear embroidery",points,indices,colors);
}
export function createNpcBodyParts(scene,key,palette){
 const [robe,complexion,hair,accent]=palette,alt=key.endsWith("-alt"),teacher=key.startsWith("teacher")||key.startsWith("service-"),service=key.startsWith("service-");
 const {parts,ell,box,pipe,shape}=partsKit(scene);
 const dark=shade(robe,.66),light=shade(robe,1.12),faceDark=shade(complexion,.78),faceLight=shade(complexion,1.07),hairLight=shade(hair,1.27);
 // Long but not cylindrical uniform: finished hem, waist, chest and sloping
 // shoulder transition. Variations retain exact existing house palette.
 const hem=teacher?.405:alt?.37:.35,shoulder=teacher?.365:.345;
 shape("robe",[ [.315,hem,.234],[.53,hem*.96,.221],[.91,.276,.186],[1.09,.258,.178],[1.31,shoulder,.207],[1.45,shoulder*.94,.175],[1.53,.176,.125] ],14,robe,{
   // Pleats narrow at the waist without moving the shoulder or hand sockets.
   warp:(a,j)=>{
     const fold=(j===0?.026:j===1?.018:j===2?.007:0)*Math.cos(6*a);
     return [Math.sin(a)*fold,-Math.abs(fold)*.32,Math.cos(a)*fold];
   }
 });
 shape("shoulder yoke",[[1.28,shoulder+.024,.224],[1.43,shoulder*.96+.014,.204],[1.50,.248,.170],[1.535,.179,.134]],14,"#34404b");
 parts.push(embroidery(scene,key,accent,shoulder));
 shape("neck",[[1.49,.104,.091],[1.60,.112,.094],[1.65,.087,.087]],10,complexion);
 shape("under collar",[[1.49,.163,.126],[1.545,.145,.123],[1.58,.114,.101]],10,light);
 for(const s of [-1,1]){
  box(s*.081,1.49,.151,.087,.18,.022,accent,s*.33,-.05);
  box(s*.155,1.29,.199,.055,.30,.025,dark,s*.25);
  pipe([[s*.065,1.45,.18],[s*.095,1.25,.209],[s*.072,1.02,.187],[s*.092,.66,.217],[s*.117,.38,.232]],[.009,.009,.006,.006,.006],accent,4);
  // Tonal stitched hem in the approved uniform, no arbitrary costume.
  box(s*.164,.375,.215,.16,.037,.025,dark,s*.03);
 }
 for(const y of [1.26,1.14,1.02])ell(0,y,.207,.035,.034,.019,accent,3);
 box(0,1.41,.189,.074,.087,.025,accent);
 if(teacher){
  for(const s of [-1,1]){box(s*.15,1.19,.199,.075,.38,.026,accent,s*.10);box(s*.16,1.19,.218,.047,.35,.013,dark,s*.10);}
  pipe([[-.23,1.10,.13],[0,1.10,.191],[.23,1.10,.13]],[.009,.009,.009],accent);
 }
 // Anatomical loft instead of a separate spherical token face.
 if(service){
  if(key.startsWith("service-nurse")){
   box(.18,1.24,.222,.11,.09,.022,accent);
   box(.18,1.24,.237,.054,.016,.006,robe);box(.18,1.24,.237,.016,.054,.006,robe);
  }else{box(.17,.96,.198,.16,.14,.032,dark,.06);box(.17,1.02,.22,.15,.027,.02,accent,.06);}
 }
 const jaw=teacher?.154:alt?.163:.149,wide=alt?.223:.213;
 shape("face",[[1.55,.071,.082,.011],[1.60,jaw*.77,.128,.015],[1.69,jaw,.163,.013],[1.80,wide,.196],[1.92,wide*.95,.19],[2.02,.152,.15],[2.075,.045,.05]],16,complexion,
  {warp:(a,j)=>[0,0,Math.cos(a)>.55&&j===2?.012:0]});
 for(const s of [-1,1]){
  ell(s*.205,1.78,-.008,.060,.104,.067,complexion,4);
  // Eyes are recessed against the facial contour, not large protruding balls.
  ell(s*.080,1.835,.174,.080,.038,.018,faceDark,3);
  ell(s*.080,1.835,.184,.061,.027,.016,"#e8dfcb",3);
  ell(s*.078,1.835,.193,.027,.027,.009,hair,4);
  ell(s*.078,1.835,.198,.012,.015,.004,"#27272a",3);
  // Brow asymmetry and reflected highlights stay inside the face batch.
  box(s*.078-.005,1.842,.201,.007,.007,.003,"#fff4d6",.36);
  const arch=teacher?.004:alt?.011:.007,raise=s===1&&alt?.006:0;
  pipe([[s*.043,1.878+raise,.185],[s*.078,1.878+arch+raise,.179],[s*.119,1.872+raise,.162]],[.006,.007,.004],hair,4);
 }
 // Low nose and small warm mouth fit the curved face; no face texture.
 ell(0,1.790,.194,.058,.075,.048,faceLight,4);
 ell(0,1.753,.211,.048,.028,.029,complexion,4);
 const smile=service?.012:teacher?.003:alt?.015:.009;
 pipe([[-.037,1.685+smile,.177],[0,1.685,.193],[.036,1.686+smile,.177]],[.0045,.005,.0045],faceDark,4);
 // Hair cap changes its front/back contour rather than just a palette swap.
 // The back is deliberately extended to the nape for alternate silhouettes.
 shape("sculpted hair",[[1.84,.222,.201,-.014],[1.97,.222,.203,-.016],[2.045,.171,.155,-.008],[2.108,.047,.050,-.005]],14,hair,
  {warp:(a,j)=>[0,j===0?Math.cos(a)*.062-(alt?.024:0):j===2?.012*Math.sin(a*3):0,0]});
 for(let i=0;i<5;i++){
  const a=-1.0+i*.45+(alt?.085:-.035),x=Math.sin(a)*.145,z=Math.cos(a)*.153;
  pipe([[x*.73,2.054,z*.72],[x,2.045,z],[x*1.12,1.985,z*1.09],[x*1.13+(teacher?-.018:.014),1.938-(i%2)*.020,z*1.10]],[.025,.035,.029,.002],i%2?hairLight:hair,5);
 }
 if(alt){
  if(key.startsWith("Raizalta")){
   ell(0,1.971,-.223,.219,.225,.186,hair,4);ell(0,2.055,-.185,.14,.085,.105,hairLight,3);
  }else{
   for(const s of [-1,1])pipe([[s*.17,1.98,-.10],[s*.205,1.89,-.065],[s*.205,1.779,-.087],[s*.187,1.716,-.135]],[.043,.041,.032,.003],s<0?hair:hairLight,5);
   if(teacher)ell(0,1.862,-.18,.30,.17,.12,hair,3);
  }
 }else{
  // Side-part, distinctive low swept front; teacher and student silhouette
  // remain stable for their existing appearance IDs (Lyra and Cassian included).
  pipe([[-.145,1.975,.103],[-.080,2.071,.129],[.025,2.058,.171],[.140,1.943,.122]],[.038,.043,.037,.003],hairLight,6);
 }
 return parts;
}
export function createNpcArmParts(scene){
 const {parts,shape,ell,box}=partsKit(scene);const cloth="#34404b",cuff="#b4b3a5",hand="#ba9474";
 shape("sleeve",[[ -.422,.092,.091],[-.32,.106,.105],[-.16,.103,.104],[.006,.112,.107],[.058,.081,.080],[.085,.035,.045]],6,cloth);
 shape("cuff",[[ -.448,.085,.083],[-.412,.102,.098]],6,cuff);
 box(0,-.376,.101,.081,.029,.021,"#d6ac65");
 ell(0,-.496,.020,.142,.128,.112,hand,4);
 ell(-.061,-.495,.048,.048,.081,.057,shade(hand,1.04),3);
 // Three shallow creases distinguish four curled fingertips, both hands
 // still use the existing palm and wand attachment.
 for(const x of [-.023,0,.023]){
  const z=.063-Math.abs(x)*.41;
  const groove=sculptMesh(scene,"finger line",[x-.002,-.557,z-.006,x+.002,-.557,z-.006,x+.002,-.529,z+.003,x-.002,-.529,z+.003],[0,2,1,0,3,2],Array(4).fill(toned(hand,.68)).flat());
  parts.push(groove);
 }
 shape("four joined fingers",[[ -.562,.049,.033,.028],[-.536,.054,.039,.024],[-.515,.049,.041,.022]],6,shade(hand,.94));
 return parts;
}
export function createNpcBootParts(scene){
 const {parts,shape,ell}=partsKit(scene);
 shape("boot",[[ -.27,.106,.105,.008],[-.19,.096,.087],[-.04,.081,.083],[.03,.078,.082]],9,"#293139");
 shape("rounded toe",[[ -.343,.107,.143,.050],[-.30,.114,.15,.049],[-.254,.099,.125,.041],[-.222,.069,.09,.026]],10,"#293139");
 shape("sole",[[ -.374,.111,.147,.05],[-.343,.116,.151,.05]],10,"#202831");
 return parts;
}
const fields=["leftPitch","rightPitch","leftRoll","rightRoll","bodyPitch"];
export function polishNpcGesture(routine,g){
 const out={...g};
 if(routine==="read"){out.leftRoll=.23;out.rightRoll=-.23;out.bodyPitch=.065;}
 if(routine==="eat"){out.leftRoll=.12;out.rightRoll=-.16;}
 if(routine==="converse"){out.bodyPitch*=.72;out.leftRoll=.08;out.rightRoll=-.10;}
 if(routine==="demonstrate"||routine==="orient"){out.rightRoll=-.14;out.bodyPitch=.035;}
 return out;
}
export function blendNpcGesture(previous,target,dt){
 if(!previous)return {...target};const alpha=1-Math.exp(-Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))*12);
 return {...target,...Object.fromEntries(fields.map(k=>[k,previous[k]+(target[k]-previous[k])*alpha]))};
}
// Palm position relative to the same shoulder and pitch/roll used for the
// actual thin-instance transform. Props follow actual hands instead of a
// fixed guessed floating point. Yaw and actor scale are applied by the caller.
export function npcPalm(side,pitch,roll,bob=0){
 const y0=-.49*Math.cos(roll),x0=.49*Math.sin(roll),z0=.02;
 return {x:side*.33+x0,y:1.34+bob+y0*Math.cos(pitch)-z0*Math.sin(pitch),z:y0*Math.sin(pitch)+z0*Math.cos(pitch)};
}
export function npcPropPose(g,bob=0){
 const left=npcPalm(-1,g.leftPitch,g.leftRoll,bob),right=npcPalm(1,g.rightPitch,g.rightRoll,bob);
 if(g.prop==="book")return {x:(left.x+right.x)/2,y:(left.y+right.y)/2+.035,z:(left.z+right.z)/2+.035,pitch:.18,roll:.03};
 if(g.prop==="food")return {x:right.x,y:right.y+.025,z:right.z+.055,pitch:-.13,roll:0};
 if(g.prop==="pointer")return {x:right.x,y:right.y+.015,z:right.z+.045,pitch:g.rightPitch+.45,roll:g.rightRoll};
 return null;
}
