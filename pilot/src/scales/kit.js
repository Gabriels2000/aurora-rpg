import {Mesh,VertexData,StandardMaterial,Color3,TransformNode,RawTexture,Texture} from "@babylonjs/core";
import {potionRingData} from "../potion-art-profile.js";
import {firstStations} from "./plans.js";
import {enrichFundamental} from "./fundamental-detail.js";
const tau=Math.PI*2,stone="75828c",slate="293949",wood="724333",oak="a6643e",gold="ddac5f",ivory="f6d89d",teal="318d8c",red="903c51",light="8debdc";
const pigments=[teal,red,"385681","c68040","49754e"];
const leafShape={positions:[0,.12,-.5,-.35,0,-.12,-.5,0,.15,0,.20,.5,.5,0,.15,.35,0,-.12,0,.24,.03],indices:[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6],normals:[],uvs:[.5,0,.15,.38,0,.65,.5,1,1,.65,.85,.38,.5,.53]};
VertexData.ComputeNormals(leafShape.positions,leafShape.indices,leafShape.normals);
const headShape=VertexData.CreateSphere({segments:5,diameter:1});
const openTubeCache=new Map();
function openTube(n,tip){const key=n+':'+tip;if(openTubeCache.has(key))return openTubeCache.get(key);const shape={positions:[],indices:[],normals:[],uvs:[]};for(let j=0;j<2;j++)for(let k=0;k<n;k++){const a=k*tau/n,r=j?.5*tip:.5;shape.positions.push(Math.cos(a)*r,j-.5,Math.sin(a)*r);shape.uvs.push(k/n,j);}for(let k=0;k<n;k++){const q=(k+1)%n;shape.indices.push(k,q,k+n,q,q+n,k+n);}VertexData.ComputeNormals(shape.positions,shape.indices,shape.normals);openTubeCache.set(key,shape);return shape;}
const unit=VertexData.CreateBox({size:1}),flat=VertexData.CreateGround({width:1,height:1,subdivisions:1}),panel=VertexData.CreatePlane({size:1,sideOrientation:Mesh.DOUBLESIDE}),shapes=new Map();
function round(n,tip){
 const key=n+"/"+tip;
 if(!shapes.has(key))shapes.set(key,VertexData.CreateCylinder({height:1,diameterTop:tip,diameterBottom:1,tessellation:n}));
 return shapes.get(key);
}
// Flat-shaded, baked edge shading. One vertex stream per architectural layer.
export function layer(scene,parent,name,mat){
 const positions=[],indices=[],colors=[],normals=[],uvs=[],uvs2=[];
 const secondary=mat?.emissiveTexture?.coordinatesIndex===1;
 function put(shape,x,y,z,w,h,d,hex,angle=0,roll=0,localUV=false){
   const c=Math.cos(angle),s=Math.sin(angle),a=Math.cos(roll),b=Math.sin(roll),base=positions.length/3;
   const col=parseInt(hex,16);
   for(let i=0;i<shape.positions.length;i+=3){
     const u=shape.positions[i]*w,v=shape.positions[i+1]*h,q=shape.positions[i+2]*d,l=u*a-v*b;
     positions.push(x+c*l+s*q,y+u*b+v*a,z-s*l+c*q);
     const nx=shape.normals[i],ny=shape.normals[i+1],nz=shape.normals[i+2],t=nx*a-ny*b;
     const wx=c*t+s*nz,wy=nx*b+ny*a,wz=-s*t+c*nz;
     normals.push(wx,wy,wz);
     // Continuous room-space grain; use the dominant transformed normal
     // to map each crafted surface without stretching its long axis.
     const px=positions.at(-3),py=positions.at(-2),pz=positions.at(-1);
     if(localUV&&shape.uvs)uvs.push(shape.uvs[i/3*2],shape.uvs[i/3*2+1]);
     else if(Math.abs(wy)>=Math.abs(wx)&&Math.abs(wy)>=Math.abs(wz))uvs.push(px*.88,pz*.88);
     else if(Math.abs(wx)>Math.abs(wz))uvs.push(pz*.88,py*.88);
     else uvs.push(px*.88,py*.88);
     // Sculptures can carry authored per-vertex carving tones. Other existing
     // kit geometry keeps exactly its original shading calculation.
     if(secondary){const detail=shape.ornamentUV;uvs2.push(detail?.[i/3*2]??.04,detail?.[i/3*2+1]??.04);}
     const shade=shape.vertexShade?.[i/3] ?? (.82+.19*shape.positions[i+1]+.055*ny);
     colors.push((col>>16)*shade/255,((col>>8)&255)*shade/255,(col&255)*shade/255,1);
   }
   for(const i of shape.indices)indices.push(i+base);
 }
 const box=(...args)=>put(unit,...args);
 const cyl=(x,y,z,d,h,color,n=10,tip=1)=>put(round(n,tip),x,y,z,d,h,d,color);
 // Rings are genuine closed forged toroids with a four-sided tube, not
 // repeated floating rectangles. Their vertices remain in the same batch.
 const ring=(x,y,z,diameter,thickness,col,n=12,rx=0,ry=0)=>{
   const v=potionRingData(diameter,thickness,n,rx,ry),shape={...v,normals:[]};
   VertexData.ComputeNormals(shape.positions,shape.indices,shape.normals);
   put(shape,x,y,z,1,1,1,col);
 };
 const detailBox=(x,y,z,w,h,d,col,yaw=0,roll=0,vertical=false)=>{
   if(vertical&&d<=.06)put(panel,x+Math.sin(yaw)*d*.5,y,z+Math.cos(yaw)*d*.5,w,h,1,col,yaw,roll);
   else if(h<=.045&&!roll)put(flat,x,y+h*.5,z,w,1,d,col,yaw);
   else if(d<=.05)put(panel,x+Math.sin(yaw)*d*.5,y,z+Math.cos(yaw)*d*.5,w,h,1,col,yaw,roll);
   else box(x,y,z,w,h,d,col,yaw,roll);
 };
 function finish(){
   if(!positions.length)return null;
   const mesh=new Mesh(name,scene),v=new VertexData();
   Object.assign(v,{positions,indices,colors,normals,uvs});if(secondary)v.uvs2=uvs2;v.applyToMesh(mesh);
   mesh.parent=parent;mesh.material=mat;mesh.isPickable=false;
   return mesh;
 }
 const branch=(a,b,diameter,col,tip=.52,n=7)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],plan=Math.hypot(dx,dz);put(round(n,tip),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,diameter,Math.hypot(plan,dy),diameter,col,-Math.atan2(dz,dx),-Math.atan2(plan,dy));};
 const twig=(a,b,diameter,col,tip=.38,n=5)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],plan=Math.hypot(dx,dz);put(openTube(n,tip),(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,diameter,Math.hypot(plan,dy),diameter,col,-Math.atan2(dz,dx),-Math.atan2(plan,dy));};
 // Flat engraved inlays preserve every motif while avoiding tubular hidden faces.
 const flatRing=(x,y,z,diameter,width,col,n=16)=>{const shape={positions:[],indices:[],normals:[],uvs:[]},inner=Math.max(.025,.5-width/diameter);for(let j=0;j<2;j++)for(let k=0;k<n;k++){const a=k*tau/n,r=j?.5:inner;shape.positions.push(Math.cos(a)*r,0,Math.sin(a)*r);shape.uvs.push(Math.cos(a)*r+.5,Math.sin(a)*r+.5);}for(let k=0;k<n;k++){const q=(k+1)%n;shape.indices.push(k,k+n,q,q,k+n,q+n);}VertexData.ComputeNormals(shape.positions,shape.indices,shape.normals);put(shape,x,y,z,diameter,1,diameter,col);};
 const leaf=(x,y,z,w,h,d,col,yaw=0,roll=0)=>put(leafShape,x,y,z,w,h,d,col,yaw,roll);
 const sphere=(x,y,z,w,h,d,col,yaw=0,roll=0)=>put(headShape,x,y,z,w,h,d,col,yaw,roll);
 const card=(x,y,z,w,h,col,yaw=0,roll=0)=>put(panel,x,y,z,w,h,1,col,yaw,roll,true);
 // Optional authored sculpture, with normals computed at its actual
 // proportions and existing baked texture/color batching.
 const sculpture=(shape,x,y,z,w,h,d,col,yaw=0,roll=0)=>{
   const normals=[],scaled=shape.positions.map((v,i)=>v*[w,h,d][i%3]);
   VertexData.ComputeNormals(scaled,shape.indices,normals);
   put({...shape,normals},x,y,z,w,h,d,col,yaw,roll);
 };
 return {box,cyl,ring,flatRing,detailBox,branch,twig,leaf,sphere,card,sculpture,finish};
}
// Original neutral micrograin, seamless and mipmapped. One 64² local
// texture serves every existing vertex-colored architecture/furnishing
// batch. It introduces no external assets, lights or shader variants.
function scaleSurfaceGrain(scene,id){
 const size=64,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=x/size,v=y/size;
   const p=Math.imul(x+17,73856093)^Math.imul(y+29,19349663),noise=((p^(p>>>13))>>>0)/4294967295-.5;
   const brush=Math.sin(tau*(u*14+.15*Math.sin(tau*v*3)))*.025;
   const cloud=Math.sin(tau*(u*3+.2*Math.cos(tau*v*2)))*Math.sin(tau*v*4)*.035;
   const shade=Math.round(255*Math.max(.79,Math.min(1,.935+brush+cloud+noise*.065)));
   const i=(y*size+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=shade;pixels[i+3]=255;
 }
 const t=RawTexture.CreateRGBATexture(pixels,size,size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name=id+" · grão artesanal local";t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=2;return t;
}
export function buildScale(scene,plan,parent=null){
 const root=new TransformNode(plan.name,scene);root.parent=parent;
 const mat=new StandardMaterial(plan.id,scene);mat.specularColor.set(.075,.065,.047);mat.maxSimultaneousLights=3;
 const grain=scaleSurfaceGrain(scene,plan.id);mat.diffuseTexture=grain;
 if(plan.year===1)mat.emissiveColor.set(.045,.032,.016); // restrained warm bounce, no fourth light
 const base=layer(scene,root,"Pavimento e instrumentos",mat),walls=layer(scene,root,"Cantaria",mat),front=layer(scene,root,"Fachada",mat),roof=layer(scene,root,"Cobertura",mat);
 const {box,cyl}=base,{year,accent,teachers,zones,height:H}=plan,X=plan.width/2,Z=plan.depth/2;
 const supplies=[];
 const stops=[],obstacles=[],stairs=[],motions=[],seats=[];
 function reserve(x,z,w,d){obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});}
 function locale(target,x,z,yaw,y=0){
   const c=Math.cos(yaw),s=Math.sin(yaw);
   return (u,v,q,w,h,d,col,r=0,a=0)=>target.box(x+u*c+q*s,y+v,z-u*s+q*c,w,h,d,col,yaw+a,r);
 }
 function column(x,z,h=H,y=0){
   walls.cyl(x,y+h/2,z,.72,h,stone,8,.89);
   for(const [dy,w,c] of [[.24,1.14,slate],[.52,.94,gold],[h-.46,.94,gold],[h-.18,1.2,stone]])
     walls.cyl(x,y+dy,z,w,.23,c,8);
 }
 function bay(x,z,yaw,width,i){
   const b=locale(walls,x,z,yaw),r=width*.355,sy=H*.61;
   b(0,H/2,0,width+.03,H,.46,slate);
   b(0,2,.29,width-.28,3.95,.18,stone);
   b(0,.28,.47,width,.48,.28,slate);
   b(0,3.9,.47,width,.12,.27,gold);
   b(0,H-.7,.35,width,.48,.55,stone);
   const h=sy-4.3;
   for(let u=-1;u<=1;u++)for(let k=0;k<4;k++)b(u*r*.65,4.3+h*(k+.5)/4,.28,r*.62,h/4-.055,.08,[accent,teal,red,"bf884e"][(i+k+u+1)%4]);
   for(let j=-3;j<=3;j++){
     const a=j*.38;
     b(Math.sin(a)*r*.53,sy+Math.cos(a)*r*.53,.30,.28*r,r*.94,.09,pigments[(j+3+i)%5],-a);
     b(Math.sin(a)*r,sy+Math.cos(a)*r,.43,.40*r,.19,.23,stone,-a);
     b(Math.sin(a)*r*.52,sy+Math.cos(a)*r*.52,.39,.055,r,.07,gold,-a);
   }
   for(const u of [-1,-.333,.333,1])b(u*r,4.3+h/2,.39,.08,h,.1,gold);
   b(0,sy,.42,r*2,.13,.14,gold);
   b(0,sy,.52,.54,.54,.16,ivory,.785);
   if(i%2===0){
     b(0,1.98,.59,width*.79,3.38,.45,wood);
     for(let j=0;j<4;j++){
       b(0,.47+.78*j,.89,width*.82,.095,.25,oak);
       for(let k=0;k<11;k++){
         const hh=.41+((i+j*5+k*3)%6)*.045;
         b((k-5)*width*.068,.52+hh/2+.78*j,.88,width*.061,hh,.24,pigments[(k+2*j)%5]);
       }
     }
   }else{
     b(0,2.22,.54,1.85,3.1,.12,accent);
     b(0,2.34,.63,.81,.81,.16,gold,.785);
     b(0,2.34,.72,.53,.53,.11,teal,.785);
     for(const y of [.84,3.55])b(0,y,.65,1.95,.085,.19,gold);
   }
   column(x-Math.cos(yaw)*width/2,z+Math.sin(yaw)*width/2);
 }
 function ring(x,z,r,y=.04,tone=accent){
   cyl(x,y,z,r*2,.06,gold,48);cyl(x,y+.04,z,r*1.94,.04,tone,48);
   cyl(x,y+.07,z,r*.62,.03,gold,32);cyl(x,y+.095,z,r*.55,.03,slate,32);
   for(let j=0;j<32;j++){
     const a=j*tau/32;
     box(x+Math.sin(a)*r*.81,y+.084,z+Math.cos(a)*r*.81,.085,.028,r*(j%4?.085:.24),j%4?ivory:gold,a);
   }
 }
 function desk(x,z,yaw,i,y=0){
   const b=locale(base,x,z,yaw,y);
   const side=(i+Math.round(x))%2?1:-1;
   b(side*.51,1.09,-.15,.16,.16,.16,slate);
   b(side*.51,1.19,-.15,.11,.045,.11,gold);
   b(side*.51,1.34,-.15,.033,.36,.03,ivory,side*.28);
   b(-side*.51,1.05,.05,.15,.08,.49,wood,0,.09);
   supplies.push("tinteiro","pena","estojo");
   b(0,.94,0,1.51,.135,.85,oak);b(0,.72,-.32,1.38,.36,.11,wood);
   b(0,1.04,0,.61,.09,.42,pigments[i%5],0,.14);
   b(0,1.10,0,.53,.035,.37,ivory,0,.14);
   for(const s of [-1,1]){
     b(s*.62,.46,0,.13,.88,.61,wood);b(s*.62,.10,0,.19,.13,.71,gold);
     b(s*.31,.29,.96,.09,.52,.54,wood);
   }
   b(0,.57,.96,.78,.14,.66,accent);b(0,1,1.25,.81,.94,.10,wood);
   b(0,1.19,1.18,.62,.41,.045,accent);b(0,1.18,1.14,.19,.19,.04,gold,.785);
   seats.push({x:x+Math.sin(yaw)*.96,z:z+Math.cos(yaw)*.96,y});
 }
 function table(x,z,yaw,i,y=0){
   const b=locale(base,x,z,yaw,y);
   const shift=(i%2)*.08;
   for(let k=0;k<3;k++){
     const px=-1.27+shift+k*.3;
     b(px,1.38,-.44,.21,.20,.24,pigments[(year+k)%5]);
     b(px,1.51,-.44,.13,.06,.13,gold);
     supplies.push("frasco");
   }
   b(1.47,1.33,.21,.27,.10,.69,teal);
   b(1.47,1.39,.21,.23,.033,.64,ivory);
   supplies.push("caderno");
   b(0,.59,0,3.2,1.18,1.34,wood);b(0,1.21,0,3.48,.14,1.56,oak);
   b(0,.58,.69,2.96,.83,.055,accent);b(0,.58,.75,.49,.49,.06,gold,.785);
   for(const u of [-1.53,1.53])b(u,.57,.71,.096,1.13,.11,gold);
   for(let j=0;j<4;j++)b(-1+j*.38,1.34+.055*j,.26,.29,.14+j*.11,.28,pigments[(i+j)%5]);
   b(1.07,1.53,0,.21,.53,.21,gold);b(1.07,1.95,0,.42,.44,.42,ivory,.785);
   if(!y)reserve(x,z,3.52,1.62);
 }
 function stairsAt(x,z,y,len=12){
   const n=24;
   for(let j=0;j<n;j++){
     const h=6*(j+1)/n;
     box(x,y+h/2,z-(j+.5)*len/n,3.15,h,len/n,stone);
     box(x,y+h+.02,z-(j+.05)*len/n,3.15,.046,.07,gold);
     if(j%3===0)for(const s of [-1,1])box(x+s*1.53,y+h+.5,z-(j+.5)*len/n,.09,1,.09,wood);
   }
   for(const s of [-1,1])box(x+s*1.53,y+4.15,z-len/2,Math.hypot(6,len),.14,.14,gold,Math.PI/2,Math.atan2(6,len));
   stairs.push({x,z,y,len});
 }
 function plant(x,z,y=0){
   cyl(x,y+.47,z,1.12,.94,wood,8,.73);cyl(x,y+.95,z,.98,.12,gold);
   for(let j=0;j<8;j++)box(x+.38*Math.sin(j),y+1.44+j*.073,z+.38*Math.cos(j),.23,1.33,.31,j%2?"548b61":"386854",j,-.44);
 }
 let detail=null,detailGlowMat=null,detailGlowMesh=null;
 const roundHall=year===8;
 if(roundHall){
   cyl(0,-.47,0,54,.94,slate,64);cyl(0,-.06,0,53.8,.12,stone,64);
   roof.cyl(0,H,0,54,.72,slate,48);
   for(let j=0;j<24;j++){
     const a=j*tau/24;
     if(j!==0)bay(Math.sin(a)*26.52,Math.cos(a)*26.52,a+Math.PI,7.02,j);
     if(j%3===0){
       box(Math.sin(a)*15,.012,Math.cos(a)*15,2.2,.025,21,accent,a);
       roof.box(Math.sin(a)*13,H-1.25,Math.cos(a)*13,.42,1.95,26,wood,a);
     }
   }
   for(let q=0;q<4;q++)for(let row=0;row<3;row++){
     const count=6+2*row,r=9.5+row*3.6;
     for(let j=0;j<count;j++){
       const a=q*tau/4+.176+(j+.5)*(tau/4-.352)/count;
       desk(Math.sin(a)*r,Math.cos(a)*r,a,j+row+q);
     }
   }
   ring(0,0,7);
   for(let i=0;i<4;i++){
     const a=(i+.5)*tau/4,x=Math.sin(a)*21,z=Math.cos(a)*21;
     table(x,z,a+Math.PI,i);plant(x+2.7,z);plant(x-2.7,z);
     stops.push({x,z,label:teachers[i]});
   }
 }else{
   box(0,-.48,0,2*X+.3,.94,2*Z+.3,slate);
   const nx=Math.ceil(X/3),nz=Math.ceil(Z/3);
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
     box(-X+X*(2*i+1)/nx,-.04,-Z+Z*(2*j+1)/nz,X*2/nx-.044,.08,Z*2/nz-.044,(i+j)%2?"7b8180":"69747a");
   for(let j=0;j<nx;j++)bay(-X+X*(2*j+1)/nx,-Z,0,X*2/nx,j);
   for(const side of [-1,1]){
     for(let j=0;j<nz;j++)bay(X*side,-Z+Z*(2*j+1)/nz,-side*Math.PI/2,Z*2/nz,j+1);
     front.box(side*(X/2+1.3),H/2,Z,X-2.6,H,.43,stone);
     front.box(side*2.59,2.33,Z,.35,4.66,.63,wood);
     front.box(side*2.59,4.59,Z,.61,.26,.75,gold);
     box(side*(X-2),.022,0,.09,.039,Z*2,gold);
   }
   front.box(0,(H+4.6)/2,Z,5.22,H-4.6,.53,slate);
   roof.box(0,H,0,2*X,.61,2*Z,slate);
   for(let j=0;j<nz;j++){
     const z=-Z+Z*(2*j+1)/nz;
     roof.box(0,H-.57,z,2*X,.71,.45,wood);
     for(const s of [-1,1])roof.box(s*(X-2.24),H-2.93,z,6.45,.41,.42,oak,0,-s*.785);
     roof.cyl(0,H-1.9,z,.11,3,gold);
     roof.cyl(0,H-3.28,z,2.14,.16,gold,12);
     roof.cyl(0,H-3.62,z,1.1,.57,ivory,8,.57);
   }
   // Physical stair pitch shared with the height sampler.
   stairsAt(-X+4,-Z+17,0);
   box(0,5.81,-Z+2.98,X*2-.68,.38,4.12,slate);
   for(let i=0;i<2*X-7;i++)box(-X+6+i,6.54,-Z+5,.086,1.09,.09,gold);
   box(2.5,7.08,-Z+5,2*X-6,.11,.15,wood);
   for(let i=0;i<6;i++)column(-X+6+i*(2*X-9)/5,-Z+4.65,5.7);
   for(const s of [-1,1])plant(s*(X-3),Z-3);
   ring(0,0,year===7?7:4.55);
   for(let i=0;i<zones.length;i++){
     const a=(i+.5)*tau/zones.length;
     const x=Math.sin(a)*X*.64,z=-Math.cos(a)*Z*.6;
     if(year!==7)stops.push({x,z,label:zones[i]});
   }
 }
 if(year===1){
   cyl(0,.21,0,4,.19,wood,16);cyl(0,.34,0,3.84,.075,gold,16);
   for(let j=-1;j<=1;j++)table(j*4.5,-13.65,0,j+1,6);
   const plate=layer(scene,root,"Placa de revisão",mat);
   plate.box(0,0,0,1.16,.16,1.16,teal);
   plate.box(0,.1,0,.77,.06,.77,ivory,.0,.0);
   const tile=plate.finish();tile.position.set(0,.51,0);
   motions.push({node:tile,spell:"form",started:null});
   for(const s of [-1,1]){
     for(let j=0;j<3;j++)desk(s*(6+j*3.5),12.4,s*.12,j);
     for(let j=0;j<3;j++){
       const z=-5+j*4;
       box(s*5,.53,z,1.15,1.04,1.12,wood);reserve(s*5,z,1.15,1.12);
       for(const q of [-1,1])box(s*5+q*.4,.54,z,.082,1.1,1.18,gold);
     }
   }
   for(const station of firstStations){
     const {x,z,spell}=station;
     cyl(x,.51,z,1.42,1,slate,8,.71);cyl(x,1.06,z,1.34,.13,gold);
     reserve(x,z,1.48,1.48);
     const piece=layer(scene,root,spell,mat);
     if(spell==="lumen"){
       piece.cyl(0,0,0,.48,.83,ivory,8);
       for(const h of [-.47,.47])piece.cyl(0,h,0,.73,.13,gold);
     }else if(spell==="motus"){
       box(x,1.13,z,3.1,.11,.27,wood);
       piece.box(0,0,0,.67,.67,.67,oak);piece.box(0,0,0,.13,.71,.71,gold);
     }else if(spell==="custodia_minor"){
       piece.box(0,0,0,1.07,1.06,.14,accent);
       piece.box(0,0,.12,.57,.57,.12,gold,.785);
     }else{
       piece.cyl(0,.22,0,.86,.53,light,6,.02);
       piece.cyl(0,-.22,0,.02,.53,teal,6,43);
     }
     const node=piece.finish();node.position.set(x,1.65,z);
     motions.push({node,spell,started:null});
   }
   detailGlowMat=new StandardMaterial("Fundamental · bronze e âmbar",scene);
   detailGlowMat.emissiveColor.set(.36,.24,.09);detailGlowMat.specularColor.set(0,0,0);detailGlowMat.maxSimultaneousLights=3;
   const glow=layer(scene,root,"Pingentes de âmbar",detailGlowMat);
   const details=l=>({box:l.detailBox,cyl:l.cyl,ring:l.ring});
   const wallDetails={box:(x,y,z,w,h,d,col,yaw=0,roll=0)=>walls.detailBox(x,y,z,w,h,d,col,yaw,roll,true),cyl:walls.cyl};
   detail=enrichFundamental({base:details(base),walls:wallDetails,roof:details(roof),glow,stations:firstStations});
   detailGlowMesh=glow.finish();
 }
 if(year===2){
   for(const s of [-1,1]){
     box(s*7,.03,0,3,.045,2*Z-4,"388cab");
     for(const z of [-9,0,9])box(s*7,.12,z,4,.19,2.65,oak);
     for(let i=0;i<5;i++)plant(s*(11+i),-10+i*4.5);
     cyl(s*13,2,-4,.39,4,oak);
     for(let j=0;j<4;j++)box(s*13,4,-3.8,.33,4,.13,j%2?accent:ivory,0,j*.785);
     for(let i=0;i<3;i++){cyl(s*12,.81,8+i*2,1.35,1.62,slate);cyl(s*12,2,8+i*2,1,1.25,"f69c45",6,.01);}
   }
 }
 if(year===3||year===4||year===5){
   for(const side of [-1,1])for(let j=0;j<4;j++){
     const x=side*(X-7),z=(j-1.5)*6;
     table(x,z,0,j);ring(x,z,2.33,.02,year===4?red:accent);
     if(year===3){
       for(let k=0;k<6;k++)box(x+Math.cos(k)*1.2,3.1+k*.31,z+Math.sin(k),.83,.17,.55,pigments[k%5],k,.23);
       const b=locale(base,x,z-.41,0);
       for(let k=0;k<12;k++)b(1.37*Math.sin(k*tau/12),3.8+1.37*Math.cos(k*tau/12),0,.28,.28,.25,gold,-k*tau/12);
     }else if(year===4){
       for(const s of [-1,1])column(x+s*2,z,5);
       cyl(x,2.03,z-.26,1.24,1.49,stone,8,.65);cyl(x,2.87,z-.26,.94,.2,gold);
       box(x,4.94,z,4.75,.47,1.1,slate);
     }else{
       box(side*6,.89,z,2.58,.37,1.32,ivory);
       for(let k=0;k<3;k++){cyl(x+k*.47-.46,2,z-.27,.36,1.4,teal,7);cyl(x+k*.47-.46,2.77,z-.27,.46,.14,gold);}
     }
   }
 }
 if(year===6){
   for(let j=0;j<12;j++){
     const a=j*tau/12,x=12*Math.sin(a),z=12*Math.cos(a);
     ring(x,z,1.93,.48,slate);cyl(x,1.53,z,.17,2,gold);
     box(x,2.57,z,2.56,.49,.54,oak,-a,.55);
     for(let k=0;k<10;k++){
       const b=k*Math.PI/20;
       roof.box(Math.sin(a)*18*Math.cos(b),10+11*Math.sin(b),Math.cos(a)*18*Math.cos(b),.17,.21,3.1,gold,a);
     }
   }
 }
 if(year===7){
   box(7,.024,0,5.5,.04,2*Z-2,"367c92");
   stairsAt(X-4,-Z+17,6);
   box(0,11.81,-Z+2.98,X*2-.68,.38,4.12,slate);
   for(let j=0;j<7;j++){
     const y=6*Math.floor(j/3),x=((j%3)-1)*21,z=j===6?6:-5;
     stops.push({x,z,y,label:zones[j]});
     if(y){
       box(x,y-.31,z,17,.62,16,slate);
       box(x,y-.31,(z-8-Z+5)/2,4,.6,z-8+Z-5,oak);
     }
     ring(x,z,6,y+.04,pigments[j%5]);
     for(const side of [-1,1]){
       column(x+side*7,z-6,5.45,y);column(x+side*7,z+6,5.45,y);
       table(x+side*4,z-3,0,j,y);
       for(let k=0;k<=j;k++)cyl(x+side*5,y+.9+k*.17,z+k*.66,.58,1.8+k*.32,pigments[(k+j)%5],5,.35);
     }
     box(x,y+5.4,z-6,15,.46,.8,gold);
     if(j%3<2&&j<6)box(x+10.5,y-.22,z,4,.44,3.6,wood);
   }
 }
 base.finish();walls.finish();const facade=front.finish(),ceiling=roof.finish();
 function view(classic){
   ceiling?.setEnabled(!classic);
   detailGlowMesh?.setEnabled(!classic);
   facade?.setEnabled(!classic);
 }
 function trigger(spell,now){
   const target=motions.find(m=>m.spell===spell);
   if(target)target.started=now;
 }
 function update(now,reduced=false){
   for(const m of motions){
     if(m.started===null)continue;
     const t=Math.min(1,Math.max(0,(now-m.started)/3200)),f=reduced?Number(t<1):Math.sin(Math.PI*t);
     const node=m.node,p=firstStations.find(s=>s.spell===m.spell);
     if(m.spell==="form"){
       node.position.y=.51+1.45*f;node.rotation.y=f*Math.PI/4;
       node.scaling.set(1-.32*f,1+3.5*f,1-.32*f);if(t===1)m.started=null;continue;
     }
     node.position.x=p.x+(m.spell==="motus"?1.12*f:0);
     node.position.y=1.65+(m.spell==="aeris_levitas"?2.7*f:0);
     node.rotation.y=m.spell==="clarus"?f*Math.PI*.5:0;
     node.scaling.setAll(1+f*(m.spell==="custodia_minor"?1.1:m.spell==="lumen"?.58:0));
     if(t===1)m.started=null;
   }
 }
 return {root,supplies,stops,obstacles,stairs,seats,detail,trigger,update,view,dispose(){root.dispose();mat.dispose(false,false);detailGlowMat?.dispose();grain.dispose();}};
}
