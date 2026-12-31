// Canonical Year-1 botanical replicas; appearance only. No harvest, damage,
// healing, new class, item, permission or statement of intrinsic magical power.
// Four physical models replace four generic ornamental plants in the Viveiro.
import {Camera,Color3,Mesh,MeshBuilder,StandardMaterial,RawTexture,Texture,VertexData,VertexBuffer,Matrix,Vector3,Quaternion} from "@babylonjs/core";
export const SPECIMEN_NAMES=Object.freeze({lumifolha:"Lumifolha",brumavinco:"Brumavinco",lirio:"Lírio de Luz",lavanda:"Lavanda Lunar"});
export const SPECIMEN_ATLAS_WIDTH=512,SPECIMEN_ATLAS_HEIGHT=256,SPECIMEN_LOD_DISTANCE=12;
export function viveiroSpecimen(p,index){
 if(p?.kind!=="herb-bench"||p.z!==-16)return null;
 if(index===1)return p.x<0?"lumifolha":"lirio";
 if(index===3)return p.x<0?"brumavinco":"lavanda";
 return null;
}
const TAU=2*Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ridge=(x,w)=>Math.max(0,1-Math.abs(x)/w);
const cells={lumi:[0,0],bruma:[1,0],lilyLeaf:[2,0],lavenderLeaf:[3,0],lilyPetal:[0,1],lavenderFlower:[1,1],stem:[2,1],gold:[3,1]};
const colors={
 lumi:["#528b48","#b4d981","#e2ef91"],bruma:["#366d71","#8aaf88","#c4babb"],
 lilyLeaf:["#397f57","#90b96d","#d7e8a0"],lavenderLeaf:["#526c72","#a6b9a3","#e7e5bb"],
 lilyPetal:["#d4d3a7","#fff4d0","#f2bd6b"],lavenderFlower:["#86719e","#dcc4f0","#e9eefc"],
 stem:["#4d7350","#8aa45e","#c1bd77"],gold:["#b57f3f","#ecd174","#fff4c0"]
};
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function specimenUV(kind,u,v){
 const c=cells[kind];if(!c)throw Error("Unknown specimen atlas cell");
 return [(c[0]*128+4+clamp(u)*119)/512,(c[1]*128+4+clamp(v)*119)/SPECIMEN_ATLAS_HEIGHT];
}
export function specimenColorSample(kind,u,v){
 const [base,mid,accent]=colors[kind].map(rgb),x=u-.5,w=clamp(1-2*Math.abs(x)),t=clamp(v);
 const grain=.5+.5*Math.sin(TAU*(u*29+v*17+.2*Math.sin(TAU*v*9)));
 let c=mix(base,mid,.12+.65*t+.12*w),vein=0;
 if(["lumi","bruma","lilyLeaf","lavenderLeaf"].includes(kind)){
  const center=ridge(x-.012*Math.sin(TAU*v),kind==="bruma"?.025:.037);
  const slope=kind==="bruma"?.80:.48;let ribs=0;
  for(const n of [.13,.30,.48,.66,.81]){const d=v-(n+Math.abs(x)*slope);ribs=Math.max(ribs,ridge(d,.016)*clamp((.5-Math.abs(x))*5));}
  vein=clamp(center*.92+ribs*.63);
  const rim=clamp((Math.abs(x)-.32)*5),speck=ridge(Math.sin(TAU*(u*11+v*7)),.14)*ridge(Math.cos(TAU*(v*13)),.28);
  c=mix(c,base,rim*.45);c=mix(c,accent,vein*.70+speck*.14);
 }else if(kind==="lilyPetal"||kind==="lavenderFlower"){
  const rays=ridge(Math.sin(TAU*(x*5/(.35+t))),.22)*.45*(1-t);
  c=mix(c,accent,clamp((1-t)**3*.70+rays+ridge(x,.025)*.18));
 }else if(kind==="stem")c=mix(c,accent,ridge(Math.sin(TAU*u*7),.22)*.38);
 else c=mix(c,accent,.4+.4*ridge(x,.20));
 return c.map(n=>Math.round(clamp(n+(grain-.5)*6,0,255)));
}
const cellOrder=["lumi","bruma","lilyLeaf","lavenderLeaf","lilyPetal","lavenderFlower","stem","gold"];
export function specimenAtlasBytes(){
 // 512×256, eight 128² regions with 4px replicated borders. No unused half;
 // keep bilinear sampling out of adjacent species.
 const bytes=new Uint8Array(SPECIMEN_ATLAS_WIDTH*SPECIMEN_ATLAS_HEIGHT*4);
 for(let y=0;y<SPECIMEN_ATLAS_HEIGHT;y++)for(let x=0;x<SPECIMEN_ATLAS_WIDTH;x++){
  const kind=cellOrder[Math.floor(x/128)+Math.floor(y/128)*4],i=(y*512+x)*4;
  const c=kind?specimenColorSample(kind,clamp((x%128-4)/119),clamp((y%128-4)/119)):[128,128,128];
  bytes[i]=c[0];bytes[i+1]=c[1];bytes[i+2]=c[2];bytes[i+3]=255;
 }
 return bytes;
}
function modelBuilder(low=false){
 const P=[],I=[],UV=[],C=[],weights=[];
 const point=(p,uv,cell,motion=0)=>{const index=P.length/3;P.push(...p);UV.push(...specimenUV(cell,...uv));weights.push(motion);const color=low?specimenColorSample(cell,...uv).map(n=>n/255):[1,1,1];C.push(...color,1);return index;};
 const tri=(p,q,r)=>I.push(p,q,r);
 function blade(cell,origin,angle,length,width,rise,teeth=0,round=false,motion=0,cup=0){
  const a=Math.cos(angle),b=Math.sin(angle),outline=[];
  // Actual rounded/serrated silhouettes rather than a texture-only polygon.
  const n=low?5:teeth?12:round?10:8;
  for(let i=0;i<n;i++){
   const t=i*TAU/n,edge=teeth?(i%2?.72:1):1;
   const across=Math.sin(t)*width*.5*edge,along=(1-Math.cos(t))*length*.5;
   outline.push([across,along]);
  }
  function local(x,y,depth){return [origin[0]+a*y-b*x,origin[1]+rise*(y/length)+depth+cup*(Math.pow(y/length,2)+.5*Math.abs(x)/width),origin[2]+b*y+a*x];}
  const top=point(local(0,length*.52,width*.12),[.5,.52],cell,motion*.52),bottom=point(local(0,length*.52,-width*.045),[.5,.52],cell,motion*.52);
  const ring=outline.map(([x,y])=>point(local(x,y,Math.sin(Math.PI*y/length)*width*.055),[x/width+.5,y/length],cell,motion*y/length));
  // LH Babylon outward normals, consistent closed double-sided leaf volume.
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(top,ring[j],ring[i]);tri(bottom,ring[i],ring[j]);}
 }
 function stem(x,z,h,r,baseY=0,cell="stem",sides=low?4:6,bendX=0,bendZ=0){
  const start=P.length/3;
  for(let tier=0;tier<2;tier++)for(let i=0;i<sides;i++){const a=i*TAU/sides,rr=r*(tier?.56:1);point([x+Math.cos(a)*rr+tier*bendX,baseY+tier*h,z+Math.sin(a)*rr+tier*bendZ],[i/sides,tier],cell);}
  for(let i=0;i<sides;i++){const a=start+i,b=start+(i+1)%sides;tri(a,b+sides,a+sides);tri(a,b,b+sides);}
 }
 function collar(cell,r=.198){
  // Thin botanical rim bands and four vein-inspired reliefs, layered over
  // the existing pot; no second physical pot or collision.
  const sides=low?6:10,start=P.length/3;
  for(let tier=0;tier<2;tier++)for(let i=0;i<sides;i++){const a=i*TAU/sides;point([Math.cos(a)*r,-.13+tier*.022,Math.sin(a)*r],[i/sides,tier],cell);}
  for(let i=0;i<sides;i++){const a=start+i,b=start+(i+1)%sides;tri(a,b+sides,a+sides);tri(a,b,b+sides);}
  if(!low)for(let i=0;i<4;i++){const a=i*TAU/4,dx=Math.cos(a),dz=Math.sin(a),o=point([dx*r,-.175,dz*r],[.5,0],cell),t=point([dx*r,-.095,dz*r],[.5,1],cell),l=point([dx*r-dz*.022,-.143,dz*r+dx*.022],[0,.5],cell),q=point([dx*r+dz*.022,-.143,dz*r-dx*.022],[1,.5],cell);tri(o,l,t);tri(o,t,q);}
 }
 function gem(x,y,z,r,cell="gold"){
  const top=point([x,y+r,z],[.5,1],cell),bot=point([x,y-r*.65,z],[.5,0],cell);
  const ring=Array.from({length:4},(_,i)=>point([x+Math.cos(i*Math.PI/2)*r,y,z+Math.sin(i*Math.PI/2)*r],[i%2,.5],cell));
  for(let i=0;i<4;i++){tri(top,ring[i],ring[(i+1)%4]);tri(bot,ring[(i+1)%4],ring[i]);}
 }
 function floret(x,y,z,r,angle){
  if(low){gem(x,y,z,r,"lavenderFlower");return;}
  // A tiny three-lobed open flower facing radially outward, not a crystal
  // spike. Each floret retains a visible petal lip and painted pale throat.
  const dx=Math.cos(angle),dz=Math.sin(angle),center=[x+dx*r*.16,y,z+dz*r*.16];
  const front=point(center,[.5,.45],"lavenderFlower"),back=point([x-dx*r*.30,y,z-dz*r*.30],[.5,.45],"lavenderFlower");
  const ring=Array.from({length:8},(_,i)=>{const a=i*TAU/8,rr=r*(i%2?.88:1.15),u=Math.cos(a)*rr,v=Math.sin(a)*rr;return point([x+dx*r*.36-dz*u,y+v,z+dz*r*.36+dx*u],[.5+u/(r*2.4),.5+v/(r*2.4)],"lavenderFlower");});
  for(let i=0;i<8;i++){tri(front,ring[i],ring[(i+1)%8]);tri(back,ring[(i+1)%8],ring[i]);}
 }
 return {blade,stem,gem,floret,collar,data:()=>({positions:P,indices:I,uvs:UV,colors:C,weights})};
}
export function specimenGeometry(kind,{low=false,seed=0}={}){
 const b=modelBuilder(low),v=seed*.43;
 if(kind==="lumifolha"){
  b.stem(0,0,.56,.025);b.collar("gold");
  for(let i=0;i<(low?4:9);i++){
   const tier=i%3,angle=v+i*2.4,r=tier===0?.08:.035,dx=Math.cos(angle)*r,dz=Math.sin(angle)*r,y=.10+tier*.17;
   if(!low)b.stem(0,0,y,.013,0,"stem",4,dx,dz);
   b.blade("lumi",[dx,y,dz],angle,.28+.018*(i%2),.26,.16,0,true,.012,.035);
  }
  if(!low){for(let i=0;i<3;i++){const a=v+i*TAU/3;b.blade("lumi",[0,.46,0],a,.15,.105,.105,0,true,.016,.025);}b.gem(0,.63,0,.044);}
 }else if(kind==="brumavinco"){
  b.stem(0,0,.63,.022);b.collar("bruma");
  for(let i=0;i<(low?4:9);i++){
   const tier=i%3,angle=v+i*2.4,dx=Math.cos(angle)*.04,dz=Math.sin(angle)*.04,y=.08+tier*.16;
   if(!low)b.stem(0,0,y,.011,0,"stem",4,dx,dz);
   b.blade("bruma",[dx,y,dz],angle,.30+.02*(i%2),.17,.24,1,false,.009+(i%2)*.005,.083);
  }
  if(!low)for(let i=0;i<3;i++)b.blade("bruma",[0,.49,0],v+i*TAU/3,.16,.11,.09,1,false,.014,.06);
 }else if(kind==="lirio"){
  b.stem(0,0,.65,.030);b.collar("gold");
  for(let i=0;i<(low?3:6);i++)b.blade("lilyLeaf",[0,.12+i%3*.10,0],v+i*2.4,.30,.18,.15,0,true,.008,.035);
  for(let i=0;i<(low?4:6);i++)b.blade("lilyPetal",[0,.59,0],v+i*TAU/(low?4:6),.30,.185,.045,0,true,.027,.13);
  if(!low)for(let i=0;i<4;i++)b.blade("lilyPetal",[0,.61,0],v+.4+i*TAU/4,.19,.12,.055,0,true,.019,.085);
  b.gem(0,.69,0,.065);
  if(!low)for(let i=0;i<5;i++){const a=i*TAU/5;b.gem(Math.cos(a)*.055,.70,Math.sin(a)*.055,.021);}
 }else if(kind==="lavanda"){
  b.stem(0,0,.79,.019,0);b.collar("lavenderFlower");
  for(let i=0;i<(low?3:7);i++)b.blade("lavenderLeaf",[0,.10+i%3*.085,0],v+i*2.4,.23,.105,.16,0,false,.012,.035);
  for(let j=0;j<(low?3:5);j++){
   const y=.42+j*.083,n=low?3:5;
   for(let i=0;i<n;i++){const a=i*TAU/n+j*.8,r=.079-j*.008;b.floret(Math.cos(a)*r,y,Math.sin(a)*r,.059-j*.006,a);}
  }
  if(!low)for(let i=0;i<2;i++){const a=v+i*Math.PI,dx=Math.cos(a),dz=Math.sin(a);b.stem(0,0,.63,.014,0,"stem",6,dx*.10,dz*.10);for(let j=0;j<3;j++){const y=.53+j*.075; b.floret(dx*.10+Math.cos(j*2.4)*.035,y,dz*.10+Math.sin(j*2.4)*.035,.047,j*2.4);}}
 }else throw Error("Unknown canonical specimen "+kind);
 return b.data();
}
// Babylon 8.56.2 treats orthographic minZ as distance in Mesh.getLOD.
// The Viveiro replicas use a physical 12m threshold for *both* cameras.
// Preserve Babylon's selected-LOD activation/bounds/culling logic by passing
// only this call a perspective-distance view; never modify the real camera,
// the global prototype, or other LOD controllers.
class SpecimenDistanceMesh extends Mesh {
 getLOD(camera,boundingSphere){
  if(camera?.mode===Camera.ORTHOGRAPHIC_CAMERA){
   const distanceCamera={mode:Camera.PERSPECTIVE_CAMERA,globalPosition:camera.globalPosition??camera.position,minZ:camera.minZ,screenArea:camera.screenArea};
   return super.getLOD(distanceCamera,boundingSphere);
  }
  return super.getLOD(camera,boundingSphere);
 }
}
function makeMerged(scene,name,specimens,low){
 const positions=[],indices=[],uvs=[],colors=[],weights=[];
 for(const [i,s] of specimens.entries()){
  const g=specimenGeometry(s.kind,{low,seed:i+2}),offset=positions.length/3;
  for(let j=0;j<g.positions.length;j+=3)positions.push(g.positions[j]+s.x,g.positions[j+1]+s.y,g.positions[j+2]+s.z);
  indices.push(...g.indices.map(n=>n+offset));uvs.push(...g.uvs);colors.push(...g.colors);weights.push(...g.weights);
 }
 const m=low?new Mesh(name,scene):new SpecimenDistanceMesh(name,scene),vd=new VertexData(),normals=[];
 vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.colors=colors;VertexData.ComputeNormals(positions,indices,normals);vd.normals=normals;vd.applyToMesh(m,!low);
 m.isPickable=false;m.checkCollisions=false;return {mesh:m,positions:new Float32Array(positions),weights:new Float32Array(weights)};
}
let dataCache=null;
export function createViveiroSpecimens(scene,parent,specimens){
 if(specimens.length!==4)throw Error("Expected four canonical replicas only");
 const near=makeMerged(scene,"Viveiro • espécimes canônicos próximos",specimens,false),far=makeMerged(scene,"Viveiro • espécimes canônicos distantes",specimens,true);
 const detail=new StandardMaterial("Viveiro • atlas de espécimes",scene),distant=new StandardMaterial("Viveiro • espécimes LOD",scene);
 near.mesh.material=detail;far.mesh.material=distant;
 detail.diffuseColor=Color3.White();distant.diffuseColor=Color3.White();detail.specularColor=new Color3(.055,.060,.045);distant.specularColor=detail.specularColor;detail.maxSimultaneousLights=3;distant.maxSimultaneousLights=3;
 const atlas=RawTexture.CreateRGBATexture(dataCache??(dataCache=specimenAtlasBytes()),SPECIMEN_ATLAS_WIDTH,SPECIMEN_ATLAS_HEIGHT,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);atlas.name="Aurora • espécies botânicas atlas";atlas.gammaSpace=true;atlas.hasAlpha=false;atlas.wrapU=Texture.CLAMP_ADDRESSMODE;atlas.wrapV=Texture.CLAMP_ADDRESSMODE;
 detail.diffuseTexture=atlas;near.mesh.parent=parent;near.mesh.addLODLevel(SPECIMEN_LOD_DISTANCE,far.mesh);
 // Small shared pool of visible glimmering pollen dots, visual only; not an
 // actual magical effect taught/available, no projectiles, lights or damage.
 const pollenMat=new StandardMaterial("Viveiro • grãos ornamentais",scene);pollenMat.diffuseColor=new Color3(.95,.73,.33);pollenMat.emissiveColor=new Color3(.78,.48,.12);pollenMat.specularColor=Color3.Black();pollenMat.disableLighting=true;
 const pollen=MeshBuilder.CreatePolyhedron("Viveiro • pólen ornamental",{type:0,size:.028},scene);pollen.material=pollenMat;pollen.isPickable=false;pollen.checkCollisions=false;pollen.setEnabled(false);
 const flowers=specimens.filter(s=>s.kind==="lirio"||s.kind==="lavanda"),leaves=specimens.filter(s=>s.kind==="lumifolha"||s.kind==="brumavinco"),airborneCount=6,glintCount=4,count=airborneCount+glintCount,matrices=new Float32Array(count*16),rot=new Quaternion(),scale=new Vector3(),pos=new Vector3(),pollenTransforms=Array.from({length:count},()=>new Matrix());
 const working=near.positions.slice();let last=-Infinity,updates=0,disposed=false,nearVisible=false,pollenVisible=false;
 function update(now=performance.now(),camera=scene.activeCamera){
  if(disposed||!camera)return;const center=near.mesh.getBoundingInfo().boundingSphere.centerWorld;
  nearVisible=Vector3.Distance(camera.globalPosition??camera.position,center)<=SPECIMEN_LOD_DISTANCE&&parent.isEnabled();
  const active=nearVisible&&specimens.some(f=>Vector3.Distance(camera.globalPosition??camera.position,new Vector3(f.x,f.y,f.z))<8.6);
  if(!active){pollen.setEnabled(false);pollenVisible=false;}
  if(!nearVisible||now-last<100)return;last=now;
  const phase=Math.sin(now*.0015);
  for(let i=0;i<near.weights.length;i++)if(near.weights[i]!==0){
   const j=i*3,weight=near.weights[i],wave=Math.sin(now*.0015+near.positions[j]*.43+near.positions[j+2]*.52);
   working[j]=near.positions[j]+weight*.35*wave;
   working[j+1]=near.positions[j+1]+weight*phase;
   working[j+2]=near.positions[j+2]+weight*.27*wave;
  }
  near.mesh.updateVerticesData(VertexBuffer.PositionKind,working,false,false);updates++;
  if(active){for(let i=0;i<count;i++){
   if(i<airborneCount){const f=flowers[i%2],t=((now*.00036+i*.163)%1+1)%1,a=i*2.39+t*1.6;pos.set(f.x+Math.cos(a)*t*.24,f.y+(f.kind==="lirio"?.71:.82)+t*.28,f.z+Math.sin(a)*t*.24);scale.setAll(.68+.32*Math.sin(t*Math.PI));}
   else{const j=i-airborneCount,f=leaves[j%2],a=.43*(specimens.indexOf(f)+2)+(j<2?2.4:4.8),radius=j<2?.08:.17;pos.set(f.x+Math.cos(a)*radius,f.y+(j<2?.53:.38),f.z+Math.sin(a)*radius);scale.setAll(.43+.16*Math.sin(now*.002+j));}
   Matrix.ComposeToRef(scale,rot,pos,pollenTransforms[i]);pollenTransforms[i].copyToArray(matrices,i*16);if(pollenVisible)pollen.thinInstanceSetMatrixAt(i,pollenTransforms[i],false);}
   if(!pollenVisible){pollen.thinInstanceSetBuffer("matrix",matrices,16,false);pollen.setEnabled(true);pollenVisible=true;}else pollen.thinInstanceBufferUpdated("matrix");pollen.thinInstanceRefreshBoundingInfo();}
 }
 const observer=scene.onBeforeRenderObservable.add(()=>update());
 return {update,snapshot:()=>({count:4,nearTriangles:near.mesh.getTotalIndices()/3,farTriangles:far.mesh.getTotalIndices()/3,nearVisible,pollenVisible,pollenCount:pollenVisible?airborneCount:0,glintCount:pollenVisible?glintCount:0,updates,atlasMiB:.67,lights:0,activeGroups:pollenVisible?2:1,modelNames:specimens.map(s=>SPECIMEN_NAMES[s.kind])}),dispose(){if(disposed)return;disposed=true;scene.onBeforeRenderObservable.remove(observer);near.mesh.removeLODLevel(far.mesh);far.mesh.dispose(false,false);pollen.dispose(false,false);near.mesh.dispose(false,false);detail.dispose(false,false);distant.dispose(false,false);pollenMat.dispose(false,false);atlas.dispose();}};
}
