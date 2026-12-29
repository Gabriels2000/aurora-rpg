import {balanceArrivalSurface} from "./court-surface-calibration.js";
// Two independently streamed physical landscape chunks. The old GLB and
// its original 60k/25 static gate are untouched. Each chunk is independently
// bounded, shares the already loaded CC0 moss map, adds zero lights/audio.
import {Color3,Mesh,MeshBuilder,PBRMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {ARRIVAL_PAVILIONS,ARRIVAL_EXTENSION_PROPS,ARRIVAL_EXTENSION_BUDGET as B} from "./arrival-court-plan.js";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hash=n=>{const v=Math.sin(n*127.1+73.13)*43758.5453;return v-Math.floor(v);};
const colors={stone:"#59665d",cut:"#818779",dark:"#394446",slate:"#505f60",mortar:"#384342",wood:"#625043",iron:"#2c3438",brass:"#9b7944",leaf:"#385743",pine:"#294a3d",pineLight:"#416052",amber:"#855127",amberLight:"#a76c31",soil:"#343c30",grass:"#4d6449",glass:"#e8b55d"};
const chunkSpecs=Object.freeze([{id:"approach",minZ:12.3,maxZ:37.5,groundMin:17,groundMax:37.5},{id:"terrace",minZ:37.5,maxZ:58.8,groundMin:37.5,groundMax:59.1}]);
function makeChunk(scene,spec,{groundTexture=null}={}){
 const root=new TransformNode("Pátio da Chegada · "+spec.id,scene),opaque=[],luminous=[];
 const mat=(name,color)=>{const m=new PBRMaterial(name,scene);m.albedoColor=Color3.FromHexString(color);m.roughness=.93;m.metallic=0;m.maxSimultaneousLights=3;return m;};
 const opaqueMat=mat("Alameda · cantaria e vegetação "+spec.id,"#9daea2"),glowMat=mat("Alameda · vidro âmbar "+spec.id,"#ffffff"),groundMat=mat("Alameda · musgo "+spec.id,"#435b51");glowMat.emissiveColor=new Color3(.36,.15,.025);groundMat.albedoTexture=groundTexture;groundMat.emissiveColor=new Color3(.006,.010,.006);balanceArrivalSurface(groundMat,groundTexture);
 const tint=(mesh,color,target=opaque)=>{const rgb=Color3.FromHexString(color),c=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<c.length;i+=4){c[i]=rgb.r;c[i+1]=rgb.g;c[i+2]=rgb.b;c[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,c);target.push(mesh);return mesh;};
 const box=(w,h,d,x,y,z,color,target=opaque)=>{const m=MeshBuilder.CreateBox("alameda piece",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);return tint(m,color,target);};
 const cyl=(h,top,bottom,x,y,z,color,n=10,target=opaque)=>{const m=MeshBuilder.CreateCylinder("alameda column",{height:h,diameterTop:top,diameterBottom:bottom,tessellation:n},scene);m.position.set(x,y,z);return tint(m,color,target);};
 const ball=(x,y,z,dx,dy,dz,color,n=5)=>{const m=MeshBuilder.CreateIcoSphere("alameda crown",{radius:1,subdivisions:n>=5?2:1,flat:true},scene);m.position.set(x,y,z);m.scaling.set(dx/2,dy/2,dz/2);return tint(m,color);};
 const beam=(a,b,w,d,color)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dy,dz);const m=box(w,length+w*.12,d,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,color);
   // beams lie in XY for arches, or horizontal XZ for perimeter connections.
   if(Math.abs(dz)<.001)m.rotation.z=-Math.atan2(dx,dy);else if(Math.abs(dy)<.001){m.rotation.x=Math.PI/2;m.rotation.y=Math.atan2(dx,dz);}return m;};
 const paver=(x,z,rx,rz,n)=>{const pos=[],idx=[],sides=6;const a0=hash(n)*Math.PI/3;
   for(const y of [.017,.064])for(let j=0;j<sides;j++){const a=a0+j*2*Math.PI/sides,r=.86+.22*hash(n*13+j);pos.push(x+Math.cos(a)*rx*r,y,z+Math.sin(a)*rz*r);}
   for(let j=1;j<sides-1;j++)idx.push(sides,sides+j,sides+j+1);
   for(let j=0;j<sides;j++){const k=(j+1)%sides;idx.push(j,k,j+sides,k,k+sides,j+sides);}
   const m=new Mesh("alameda slate paver",scene),normals=[];VertexData.ComputeNormals(pos,idx,normals);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,normals);m.setVerticesData(VertexBuffer.UVKind,new Float32Array(pos.length/3*2));m.setIndices(idx);return tint(m,["#68736f","#5b6868","#78817a","#616d66"][n%4]);};
 const belongs=z=>z>=spec.minZ&&z<spec.maxZ;
 // Seam at z=17 agrees with the actual baked 42×34 ground, no overlapping
 // top triangles or raised threshold. Both chunks share the same tile scale.
 const depth=spec.groundMax-spec.groundMin,centerZ=(spec.groundMin+spec.groundMax)/2;
 const ground=MeshBuilder.CreateGround("Alameda · solo "+spec.id,{width:42,height:depth,subdivisions:1},scene);ground.position.set(0,.012,centerZ);ground.parent=root;ground.material=groundMat;ground.isPickable=false;
 const uv=ground.getVerticesData(VertexBuffer.UVKind);if(uv){for(let i=0;i<uv.length;i+=2){uv[i]*=3.5;uv[i+1]=uv[i+1]*depth/12+spec.groundMin/12;}ground.setVerticesData(VertexBuffer.UVKind,uv);}
 box(42,.34,depth,0,-.19,centerZ,colors.soil);
 // Pavers: the actual path bends around the original luggage carriage via
 // the east side of the old Gardens gate; never suggest walking through it.
 for(let z=12.72,i=0;z<17.1;z+=.80,i++)if(belongs(z))paver(7.58+.06*i,z,.51,.41,100+i);
 for(let z=17.5,i=0;z<23;z+=.95,i++)if(belongs(z)){const t=clamp((z-17.5)/5.5,0,1),x=7.85*(1-t),n=t<.35?1:3;for(let j=0;j<n;j++)paver(x+(j-(n-1)/2)*1.04,z,.61,.53,200+i*5+j);}
 for(let z=23.1,i=0;z<58;z+=1.08,i++)if(belongs(z))for(let j=-1;j<=1;j++)paver(j*1.27,z,.73,.56,350+i*5+j+1);
 if(spec.id==="approach"){
   for(const p of ARRIVAL_PAVILIONS){
     // Open pavilion, not a roof blocking gameplay camera. Low stone plinth
     // is flush with the path and four real collidable pillars support arches.
     box(p.w,.045,p.d,p.x,.021,p.z,colors.slate);
     for(let i=0;i<3;i++)box(.045,.012,p.d-.36,p.x+(i-1)*1.42,.047,p.z,colors.cut);
     for(const dz of [-2.7,2.7]){
       const z=p.z+dz,pts=[[p.x-2.05,2.55,z],[p.x-1.68,3.28,z],[p.x-.88,3.86,z],[p.x,4.20,z],[p.x+.88,3.86,z],[p.x+1.68,3.28,z],[p.x+2.05,2.55,z]];
       for(let j=0;j<pts.length-1;j++)beam(pts[j],pts[j+1],.23,.28,colors.stone);
       for(let j=1;j<pts.length-1;j++){const [x,y,z]=pts[j];box(.12,.12,.38,x,y,z,colors.cut);}
       box(.35,.20,.32,p.x,4.17,z,colors.brass);
     }
     for(const dx of [-2.05,2.05])box(.24,.24,5.7,p.x+dx,2.74,p.z,colors.wood);
     // Walking glades connect the plaza to both open pavilions.
     for(let x=2.5;x<6.3;x+=.94)for(const dz of [-.42,.42])paver(Math.sign(p.x)*x,p.z+dz,.52,.38,510+Math.round(x*17)+(p.x<0?20:0));
   }
 }
 if(spec.id==="terrace"){
   // Original quiet outlook, not a portal or interactive activity. The
   // south end terminates at a continuous solid stone balustrade.
   const plaza=cyl(.036,9.0,9.0,0,.026,49.7,"#6f7972",20);
   for(let i=0;i<20;i++){const a=i*Math.PI/10,x=Math.sin(a)*4.35,z=49.7+Math.cos(a)*4.35;const m=box(.08,.035,.65,x,.064,z,colors.cut);m.rotation.y=a;}
   box(24.95,.88,.54,0,.44,58.48,colors.stone);box(25.1,.16,.71,0,.95,58.48,colors.cut);
   for(let x=-12.2;x<=12.3;x+=3.5){box(.67,1.48,.72,x,.74,58.48,colors.dark);box(.81,.18,.85,x,1.52,58.48,colors.cut);}
 }
 // Low perimeter masonry aligns with real walkable width. Decorative
 // outer grass is never claimed as an accessible area.
 const wallStart=spec.groundMin,wallEnd=spec.id==="terrace"?58.48:spec.groundMax,wallDepth=wallEnd-wallStart,wallZ=(wallStart+wallEnd)/2;
 for(const side of [-1,1]){
   const x=side*12.45;
   const cloisterEntrance=spec.id==="terrace"&&side<0;
   const spans=cloisterEntrance?[[wallStart,39],[42,wallEnd]]:[[wallStart,wallEnd]];
   for(const [a,b] of spans){const d=b-a,z=(a+b)/2;box(.52,.77,d,x,.385,z,colors.stone);box(.66,.15,d,x,.805,z,colors.cut);box(.10,.10,d,x,1.21,z,colors.iron);}
   if(cloisterEntrance){
     // Visible stone jambs and bronze gate in the west terrace perimeter.
     // This is an interact-to-transition gate, not an unbounded walkable gap.
     for(const z of [39,42])box(.68,2.75,.57,x,1.375,z,colors.stone);
     box(.74,.26,3.54,x,2.86,40.5,colors.cut);
     box(.28,.26,2.92,x,1.55,40.5,colors.brass);
     for(const z of [39.48,39.98,40.5,41.02,41.52])box(.12,2.62,.075,x,1.42,z,colors.iron);
     box(.28,.26,1.45,x,3.10,40.5,colors.dark);
     box(.31,.22,.80,x,3.12,40.5,colors.brass);
   }
   for(let z=wallStart+1.05;z<wallEnd-.45;z+=4.0){box(.70,1.35,.72,x,.675,z,colors.dark);box(.83,.16,.85,x,1.40,z,colors.cut);}
   for(let z=wallStart+1.25;z<wallEnd-1.1;z+=2.0)if(!cloisterEntrance||z<39||z>42)box(.10,.44,.10,x,1.03,z,colors.iron);
   if(spec.id==="approach"){
     const a=[side*17.7,.43,16.1],b=[side*12.45,.43,17.25];const dx=b[0]-a[0],dz=b[2]-a[2],m=box(.58,.86,Math.hypot(dx,dz),(a[0]+b[0])/2,.43,(a[2]+b[2])/2,colors.stone);m.rotation.y=Math.atan2(dx,dz);
   }
 }
 const planter=(x,z,w,d,color=colors.stone)=>{cyl(.38,w,w,x,.20,z,color,10);cyl(.10,w+.09,w+.09,x,.42,z,colors.cut,10);cyl(.025,w-.17,w-.17,x,.484,z,colors.soil,10);};
 for(const p of ARRIVAL_EXTENSION_PROPS.filter(p=>belongs(p.z))){
   const {x,z,w,d,kind}=p;
   if(kind==="pillar"){box(w,.20,d,x,.10,z,colors.dark);cyl(2.42,.43,.51,x,1.36,z,colors.stone,8);box(.69,.19,.69,x,2.56,z,colors.cut);box(.75,.10,.75,x,2.70,z,colors.dark);}
   if(kind==="bench"){
     const yaw=p.yaw??0,seatW=yaw?d:w,seatD=yaw?w:d;
     const turn=(lx,lz)=>({x:x+Math.cos(yaw)*lx+Math.sin(yaw)*lz,z:z-Math.sin(yaw)*lx+Math.cos(yaw)*lz});
     const part=(w,h,d,lx,y,lz,c)=>{const r=turn(lx,lz),m=box(w,h,d,r.x,y,r.z,c);m.rotation.y=yaw;};
     part(seatW,.16,seatD,0,.55,0,colors.wood);part(seatW,.61,.13,0,.91,seatD/2-.08,colors.wood);
     for(const side of [-1,1])part(.27,.53,seatD*.8,side*(seatW/2-.30),.27,0,colors.dark);
   }
   if(kind==="lantern"){
     cyl(.26,.44,.48,x,.13,z,colors.dark);cyl(2.25,.13,.21,x,1.32,z,colors.iron,8);
     box(.43,.12,.43,x,2.48,z,colors.brass);box(.33,.49,.33,x,2.75,z,colors.glass,luminous);
     for(const sx of [-1,1])for(const sz of [-1,1])box(.045,.54,.045,x+sx*.19,2.76,z+sz*.19,colors.iron);
     cyl(.24,.09,.58,x,3.12,z,colors.dark,6);ball(x,3.31,z,.13,.16,.13,colors.brass,4);
   }
   if(kind==="tree"){
     planter(x,z,w,d);cyl(2.86,.18,.32,x,1.88,z,colors.wood,8);
     if(p.variant){for(let i=0;i<3;i++)cyl(1.66,0,2.55-i*.48,x,2.4+i*.72,z,i%2?colors.pineLight:colors.pine,8);}
     else {for(let i=0;i<5;i++){const a=i*Math.PI*2/5,xx=x+Math.cos(a)*.67,zz=z+Math.sin(a)*.55;ball(xx,3.06+(i%2)*.44,zz,1.61,1.50,1.57,i%2?colors.amberLight:colors.amber,5);}ball(x,3.78,z,1.6,1.6,1.6,colors.amber,4);}
   }
   if(kind==="planter"){planter(x,z,w,d);for(let i=0;i<6;i++){let a=i*Math.PI/3;ball(x+Math.cos(a)*.52,.73,z+Math.sin(a)*.52,.53,.62,.54,i%2?colors.leaf:colors.pineLight,4);}ball(x,.90,z,.65,.64,.65,colors.leaf,5);}
 }
 // Outer sculpted foliage beyond wall, scenic only, keeps the diorama
 // from ending abruptly behind the walkable masonry.
 for(const side of [-1,1])for(let z=spec.groundMin+3.4,i=0;z<spec.groundMax-1;z+=6.4,i++){
   const x=side*(15.1+.8*hash(i+spec.groundMin));cyl(2.2,.19,.3,x,1.1,z,colors.wood,7);
   if(i%2===0){for(let k=0;k<3;k++)cyl(1.72,0,2.8-k*.48,x,1.8+k*.72,z,k%2?colors.pineLight:colors.pine,7);}
   else{ball(x-.55,2.8,z,1.8,1.6,1.8,colors.amber,4);ball(x+.54,3.0,z+.16,1.8,1.7,1.6,colors.amberLight,4);ball(x,3.8,z,1.6,1.5,1.5,colors.amber,4);}
 }
 function merge(name,parts,material){if(!parts.length)return null;const m=Mesh.MergeMeshes(parts,true,true);if(!m)throw Error("Arrival landscape batch failed");m.name=name;m.parent=root;m.material=material;m.isPickable=false;m.checkCollisions=false;m.freezeWorldMatrix();return m;}
 const meshes=[ground,merge("Alameda · cantaria "+spec.id,opaque,opaqueMat),merge("Alameda · lanternas "+spec.id,luminous,glowMat)].filter(Boolean);ground.freezeWorldMatrix();for(const m of [opaqueMat,glowMat,groundMat])m.freeze();
 const triangles=meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),groups=meshes.length;if(triangles>B.maxChunkTriangles||groups>B.maxChunkGroups){root.dispose(false,false);groundMat.albedoTexture=null;for(const m of [opaqueMat,glowMat,groundMat])m.dispose(false,false);throw Error("Arrival chunk budget exceeded: "+spec.id+" "+triangles+"/"+groups);}
 return {root,triangles,groups,dispose(){root.dispose(false,false);for(const m of [opaqueMat,glowMat,groundMat]){if(m===groundMat)m.albedoTexture=null;m.dispose(false,false);}}};
}
export function createArrivalExtensionController(scene,options={}){
 const active=new Map(),disposedCounts={approach:0,terrace:0};let dead=false;
 function update(outdoors,z){
   if(dead)return;const want=outdoors?new Set([...(z>=11.2||active.has("approach")&&z>=10.3?["approach"]:[]),...(z>=26||active.has("terrace")&&z>=20?["terrace"]:[])]):new Set();
   let changed=false;
   for(const [id,chunk] of active)if(!want.has(id)){chunk.dispose();active.delete(id);disposedCounts[id]++;changed=true;}
   for(const spec of chunkSpecs)if(want.has(spec.id)&&!active.has(spec.id)){active.set(spec.id,makeChunk(scene,spec,options));changed=true;}
   if(changed){const metrics=snapshot();if(metrics.triangles>B.maxTriangles||metrics.groups>B.maxGroups)throw Error("Arrival landscape aggregate budget exceeded");}
 }
 function snapshot(){const chunks=[...active].map(([id,c])=>({id,triangles:c.triangles,groups:c.groups}));return {chunks,triangles:chunks.reduce((n,x)=>n+x.triangles,0),groups:chunks.reduce((n,x)=>n+x.groups,0),disposed:{...disposedCounts},active:chunks.length};}
 return {update,snapshot,dispose(){if(dead)return;update(false,0);dead=true;}};
}
