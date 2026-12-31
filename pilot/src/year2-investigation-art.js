// Two local, purely visual observations. They do not identify a species,
// creature, culprit, direction of travel, event cause, or complete an objective.
// The caller must pass its validated Year-2 investigation flag; never derive
// unlock from visit/position, raw save fields, or camera.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,Quaternion,VertexBuffer,VertexData} from "@babylonjs/core";
import {makeGardenPatina} from "./garden-floor-patina.js";
const F=Object.freeze;
export const YEAR2_GARDEN_VISUAL_POINTS=F({
 wilted:F({id:"year2-observation-wilted",x:17.65,z:-3.64,radius:7,anchorX:16.5,anchorZ:-3.64}),
 traces:F({id:"year2-observation-traces",x:-23.85,z:-37.65,radius:7,anchorX:-24,anchorZ:-37.4})
});
function clearColor(hex){return Color3.FromHexString(hex);}
function tint(mesh,hex){
 const c=clearColor(hex),p=mesh.getVerticesData(VertexBuffer.PositionKind),out=new Float32Array(p.length/3*4);
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const shade=.90+.10*Math.cos(p[i]*13+p[i+1]*7+p[i+2]*9);
  out[j]=c.r*shade;out[j+1]=c.g*shade;out[j+2]=c.b*shade;out[j+3]=1;
 }
 mesh.setVerticesData(VertexBuffer.ColorKind,out);return mesh;
}
function assemblage(scene,name,material,author){
 const parts=[];
 const add=(m,hex)=>{parts.push(tint(m,hex));return m;};
 const cylinder=(x,y,z,h,top,bottom,hex,n=8)=>{
  const m=MeshBuilder.CreateCylinder(name,{height:h,diameterTop:top,diameterBottom:bottom,tessellation:n},scene);m.position.set(x,y,z);return add(m,hex);
 };
 function line(a,b,r,hex){
  const av=Vector3.FromArray(a),bv=Vector3.FromArray(b),d=bv.subtract(av);
  const m=cylinder((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d.length(),r,r,hex,5);
  const dir=d.normalize(),up=Vector3.Up(),dot=Vector3.Dot(up,dir);const axis=Vector3.Cross(up,dir);
  m.rotationQuaternion=axis.lengthSquared()<1e-8?(dot<0?Quaternion.RotationAxis(Vector3.Right(),Math.PI):Quaternion.Identity()):Quaternion.RotationAxis(axis.normalize(),Math.acos(Math.max(-1,Math.min(1,dot))));return m;
 }
 // Curved folded panels: a darkening tip and narrow painted central vein
 // are actual geometry/color, not an emissive gimmick or a claimed magic effect.
 function blade(base,angle,length,width,drop,hex){
  const p=[],uv=[],idx=[],n=5;const c=clearColor(hex),colors=[];
  for(let j=0;j<=n;j++){
   const t=j/n,spread=Math.sin(Math.PI*t)*width*.5,r=length*t,dy=.16*Math.sin(Math.PI*t)-drop*t*t;
   for(let k=-1;k<=1;k++){
    const x=base[0]+Math.cos(angle)*r-Math.sin(angle)*spread*k;
    const z=base[2]+Math.sin(angle)*r+Math.cos(angle)*spread*k;
    p.push(x,base[1]+dy+(1-Math.abs(k))*.025*Math.sin(Math.PI*t),z);uv.push(t,k*.5+.5);
    const s=(1-.46*t)*(k===0?1.12:.95);
    colors.push(c.r*s,c.g*s,c.b*s,1);
   }
  }
  for(let j=0;j<n;j++)for(let k=0;k<2;k++){
   const a=j*3+k,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);
   // Shared material enables both faces; avoid cancellation of vertex normals.
  }
  const m=new Mesh(name,scene),vd=new VertexData(),norm=[];vd.positions=p;vd.indices=idx;vd.uvs=uv;vd.colors=colors;VertexData.ComputeNormals(p,idx,norm);vd.normals=norm;vd.applyToMesh(m);parts.push(m);
 }
 function patch(x,z,angle,len,w,hex,seed,y=.065){
  // Irregular mineral/soil scuff outline. No feet, claws, paw, arrow,
  // paired gait or depiction of an actual escaped animal.
  const p=[x,y+.002,z],uv=[.5,.5],idx=[],n=9;
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,rad=1+.17*Math.cos(seed+i*2.7);
   const u=Math.cos(a)*len*.5*rad,v=Math.sin(a)*w*.5*rad;
   p.push(x+u*Math.cos(angle)-v*Math.sin(angle),y,z+u*Math.sin(angle)+v*Math.cos(angle));uv.push(.5+Math.cos(a)*.5,.5+Math.sin(a)*.5);
  }
  for(let k=0;k<n;k++)idx.push(0,(k+1)%n+1,k+1);
  const vd=new VertexData(),m=new Mesh(name,scene),norm=[];vd.positions=p;vd.indices=idx;vd.uvs=uv;VertexData.ComputeNormals(p,idx,norm);vd.normals=norm;vd.applyToMesh(m);return add(m,hex);
 }
 author({cylinder,line,blade,patch});
 const merged=Mesh.MergeMeshes(parts,true,true);merged.name=name;merged.material=material;merged.isPickable=false;merged.checkCollisions=false;merged.metadata={year2VisualObservation:true,interactable:false};return merged;
}
export function createYear2GardenInvestigationArt(scene,parent,{texture=null}={}){
 const root=new TransformNode("Aurora · vestígios de observação do Ano 2",scene);root.parent=parent;
 const ownTexture=!texture;
 // Share the garden's existing procedural mineral patina whenever passed;
 // standalone usage needs only a single original 128² tile (≈ .083 MiB).
 const tile=texture||makeGardenPatina(scene);
 const material=new StandardMaterial("Ano 2 · vestígios opacos pintados",scene);material.diffuseColor=Color3.White();material.diffuseTexture=tile;material.specularColor=new Color3(.035,.035,.025);
 material.backFaceCulling=false;
 const {wilted,traces}=YEAR2_GARDEN_VISUAL_POINTS;
 const p=wilted;
 const plant=assemblage(scene,p.id,material,({cylinder,line,blade})=>{
  // Suspended directly above an existing solid teaching planter footprint.
  // The narrow support rises to the established roof-beam line at z=-3.64.
  const x=p.x,z=p.z,y=1.94;
  cylinder(x,y+.13,z,.26,.42,.31,"#845944",10);
  cylinder(x,y+.258,z,.052,.47,.47,"#A58059",10);
  cylinder(x,y+.285,z,.025,.37,.37,"#594338",10);
  cylinder(x,y+.035,z,.06,.31,.34,"#594535",8);
  for(const a of [0,2.094,4.189]){
   const q=[x+.19*Math.cos(a),y+.265,z+.19*Math.sin(a)];
   line(q,[x,3.16,z],.018,"#69634C");
  }
  line([x,3.16,z],[x,3.92,z],.026,"#69634C");
  // Stem bows down and the flower head hangs; no claim about the cause.
  const s=[[x,y+.29,z],[x-.025,y+.46,z],[x-.10,y+.57,z+.01],[x-.25,y+.52,z+.03],[x-.31,y+.40,z+.05]];
  for(let i=1;i<s.length;i++)line(s[i-1],s[i],.037-i*.005,"#73774B");
  for(let i=0;i<5;i++){
   const a=i*2.32+.45,origin=s[i%3+1];blade(origin,a,.23+(i%2)*.06,.11,.20+(i%3)*.035,i%2?"#9A8752":"#7E884F");
  }
  const tip=s[s.length-1];
  cylinder(tip[0],tip[1]-.028,tip[2],.06,.08,.10,"#9B8056",7);
  for(let i=0;i<5;i++)blade([tip[0],tip[1]-.02,tip[2]],i*Math.PI*2/5,.15,.08,.13,i%2?"#A67776":"#957275");
 });
 const marks=assemblage(scene,traces.id,material,({patch})=>{
  // Several differently sized discontinuous scuffs on the walkable
  // border by the Bosque das Copas herbarium. No directional reading.
  for(const [dx,dz,angle,len,w,seed] of [
   [-.45,-.23,.55,.40,.15,1],[.17,.30,-.7,.52,.23,2],[.62,-.17,1.21,.32,.17,3],[-.11,-.43,-.2,.27,.11,4]
  ]){
   patch(traces.x+dx,traces.z+dz,angle,len,w,"#575243",seed);
   patch(traces.x+dx+.045,traces.z+dz-.019,angle+.1,len*.57,w*.47,"#90846A",seed+.72,.074);
  }
 });
 for(const m of [plant,marks]){m.parent=root;m.setEnabled(false);m.freezeWorldMatrix();}
 root.setEnabled(false);
 let disposed=false,active=false;
 const nearby=(position,p)=>Number.isFinite(position?.x)&&Number.isFinite(position?.z)&&Math.hypot(position.x-p.x,position.z-p.z)<=p.radius;
 return {
  root,
  update(position,{investigationActive=false,gardenActive=false}={}){
   if(disposed)return;
   active=investigationActive===true&&gardenActive===true&&parent.isEnabled();
   root.setEnabled(active);
   plant.setEnabled(active&&nearby(position,wilted));marks.setEnabled(active&&nearby(position,traces));
  },
  snapshot(){return{disposed,active,meshes:[plant,marks].map(m=>({id:m.name,enabled:!disposed&&m.isEnabled(),triangles:disposed?0:m.getTotalIndices()/3})),additionalLights:0,additionalColliders:0,additionalTextures:ownTexture?1:0,additionalMaterial:1};},
  dispose(){if(disposed)return;disposed=true;active=false;root.dispose(false,false);material.dispose(false,false);if(ownTexture)tile.dispose();}
 };
}
