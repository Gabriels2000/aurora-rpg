// Authorized local hints only. No teleport, calendar change, pickups, or room
// unlock. The path is sampled against the actual sector collision geometry.
import {Color3,Matrix,MeshBuilder,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";
export function nearestVisibleClue({player,clues,blocked,bonded,visible,maxDistance=8}){
 if(!bonded||!visible||!player||typeof blocked!=="function")return null;
 let chosen=null;
 for(const clue of clues||[]){
  if(!clue||clue.locked||clue.available!==true||!Number.isFinite(clue.x)||!Number.isFinite(clue.z))continue;
  const dx=clue.x-player.x,dz=clue.z-player.z,d=Math.hypot(dx,dz);
  if(d>maxDistance||chosen&&d>=chosen.distance)continue;
  const end=Math.max(0,d-.35),n=Math.max(1,Math.ceil(end/.18));let clear=true;
  for(let i=1;i<=n;i++){const f=d?end/d*i/n:0;if(blocked(player.x+dx*f,player.z+dz*f)){clear=false;break;}}
  if(clear)chosen={...clue,distance:d};
 }
 return chosen;
}
const clearSegment=(a,b,blocked)=>{
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.18));
 for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
 return true;
};
export function safeReturnTrail({start,target,bounds,blocked,step=.60,maxNodes=16000}){
 if(!start||!target||!bounds||typeof blocked!=="function"||step<.4||step>1||![start.x,start.z,target.x,target.z,bounds.minX,bounds.maxX,bounds.minZ,bounds.maxZ].every(Number.isFinite))return [];
 if(blocked(start.x,start.z)||blocked(target.x,target.z))return [];
 if(clearSegment(start,target,blocked))return trailMarkers([start,target]);
 const nx=Math.floor((bounds.maxX-bounds.minX)/step)+1,nz=Math.floor((bounds.maxZ-bounds.minZ)/step)+1;
 if(nx*nz>maxNodes||nx<1||nz<1)return [];
 const point=id=>({x:bounds.minX+(id%nx)*step,z:bounds.minZ+Math.floor(id/nx)*step});
 const nearby=(p)=>{
  let best=-1,distance=Infinity;
  const ix=Math.round((p.x-bounds.minX)/step),iz=Math.round((p.z-bounds.minZ)/step);
  for(let z=iz-2;z<=iz+2;z++)for(let x=ix-2;x<=ix+2;x++){
   if(x<0||x>=nx||z<0||z>=nz)continue;
   const id=z*nx+x,q=point(id),d=Math.hypot(q.x-p.x,q.z-p.z);
   if(d<distance&&d<1.3&&clearSegment(p,q,blocked)){best=id;distance=d;}
  }
  return best;
 };
 const a=nearby(start),b=nearby(target);if(a<0||b<0)return [];
 const prev=new Int32Array(nx*nz).fill(-2),queue=new Int32Array(nx*nz);let head=0,tail=0;
 queue[tail++]=a;prev[a]=-1;
 while(head<tail){const id=queue[head++];if(id===b)break;const x=id%nx,z=Math.floor(id/nx),p=point(id);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const xx=x+dx,zz=z+dz;if(xx<0||xx>=nx||zz<0||zz>=nz)continue;
   const next=zz*nx+xx;if(prev[next]!==-2||!clearSegment(p,point(next),blocked))continue;
   prev[next]=id;queue[tail++]=next;
  }}
 if(prev[b]===-2)return [];
 const reversed=[];for(let i=b;i>=0;i=prev[i])reversed.push(point(i));return trailMarkers([start,...reversed.reverse(),target]);
}
function trailMarkers(path){
 const markers=[];let accumulated=0,next=1.1;
 for(let i=1;i<path.length&&markers.length<7;i++){
  const a=path[i-1],b=path[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(d<1e-6)continue;
  while(next<=accumulated+d&&markers.length<7){
   const f=(next-accumulated)/d;markers.push({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f});next+=1.6;
  }
  accumulated+=d;
 }
 if(!markers.length&&path.length>1)markers.push(path[path.length-1]);return markers;
}
export function createTemporusTrailHint(scene){
 const root=new TransformNode("temporus-trilha-local",scene),mat=new StandardMaterial("Temporus • trilha",scene);mat.diffuseColor=Color3.FromHexString("#86b8bb");mat.emissiveColor=Color3.FromHexString("#427b83");mat.specularColor=Color3.Black();mat.alpha=.68;
 const ring=MeshBuilder.CreateTorus("Temporus • marcas de retorno",{diameter:.42,thickness:.045,tessellation:12},scene);ring.parent=root;ring.material=mat;ring.isPickable=false;ring.alwaysSelectAsActiveMesh=true;
 ring.thinInstanceSetBuffer("matrix",new Float32Array(7*16),16,false);ring.thinInstanceCount=0;root.setEnabled(false);
 let room=null,until=-Infinity,disposed=false,count=0;
 return {root,show(markers,now,sector){if(disposed)return;count=Math.min(7,markers.length);for(let i=0;i<count;i++)ring.thinInstanceSetMatrixAt(i,Matrix.Translation(markers[i].x,.055,markers[i].z),false);ring.thinInstanceCount=count;ring.thinInstanceBufferUpdated("matrix");room=sector;until=now+18000;root.setEnabled(count>0);},
 update(now,sector){if(disposed)return;if(sector!==room||now>=until)root.setEnabled(false);},hide(){root.setEnabled(false);},getStatus:()=>({visible:!disposed&&root.isEnabled(),room,count}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);mat.dispose();}};
}
