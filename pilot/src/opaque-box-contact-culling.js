// Remove only faces wholly occluded by an axis-aligned opaque box in the
// same visibility group. No heuristics around camera angle, no visual LOD.
import {VertexBuffer} from "@babylonjs/core";
export function stripCoveredBoxContacts(boxes){
 const eps=0.00001,cell=2.5,grid=new Map();let removed=0;
 const coord=x=>Math.floor(x/cell);
 for(const b of boxes){
   for(let x=coord(b.min[0]-eps);x<=coord(b.max[0]+eps);x++)for(let z=coord(b.min[2]-eps);z<=coord(b.max[2]+eps);z++){
     const key=`${x}/${z}`;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(b);
   }
 }
 for(const a of boxes){
   const m=a.mesh,n=m.getVerticesData(VertexBuffer.NormalKind),idx=m.getIndices();if(!idx||!n||idx.length===0)continue;
   const covered=new Set();
   for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
     const plane=sign>0?a.max[axis]:a.min[axis];
     const cx=axis===0?plane:(a.min[0]+a.max[0])/2,cz=axis===2?plane:(a.min[2]+a.max[2])/2;
     if((grid.get(`${coord(cx)}/${coord(cz)}`)||[]).some(b=>b!==a&&b.visibility===a.visibility&&
       b.min[axis]<=plane+eps&&b.max[axis]>=plane-eps&&
       (sign>0?b.max[axis]>plane+eps:b.min[axis]<plane-eps)&&
       [0,1,2].every(i=>i===axis||b.min[i]<=a.min[i]+eps&&b.max[i]>=a.max[i]-eps)))covered.add(axis*2+(sign>0?1:0));
   }
   if(!covered.size)continue;
   const keep=[];for(let i=0;i<idx.length;i+=3){
     const v=idx[i]*3,axis=[0,1,2].find(j=>Math.abs(n[v+j])>.99),key=axis===undefined?-1:axis*2+(n[v+axis]>0?1:0);
     if(covered.has(key)){removed++;if(a.detail)a.detail.triangles--;}
     else keep.push(idx[i],idx[i+1],idx[i+2]);
   }
   if(keep.length!==idx.length)m.setIndices(keep);
 }
 return removed;
}
