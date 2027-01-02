// The old Blender mentor platform shares a material batch with real runes.
// Remove ONLY the certified dais triangles in the exact current optimized GLB.
// No source asset change, no full-material hide, no per-frame geometry changes.
import {Vector3,VertexBuffer} from "@babylonjs/core";
const source=Object.freeze({material:"Teal rune glass",total:540,removed:216,retained:324,radius:1.75,minY:-.005,maxY:.125,extent:1.6974,lowY:.01006,highY:.09016,tolerance:.025});
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
export function inspectMentorDais(indices,positions,{x=0,z=-1.5}={}){
 const keep=[],selected=[];let partial=0,invalid=0;
 if(!indices||indices.length%3||!Array.isArray(positions))return {status:"unverified",reason:"missing geometry",removed:0,retained:0,partial:0};
 const inRegion=p=>finite(p)&&Math.hypot(p.x-x,p.z-z)<source.radius&&p.y>=source.minY&&p.y<=source.maxY;
 for(let i=0;i<indices.length;i+=3){
  const tri=[indices[i],indices[i+1],indices[i+2]],ps=tri.map(n=>positions[n]);if(ps.some(p=>!finite(p))){invalid++;keep.push(...tri);continue;}
  const n=ps.filter(inRegion).length;if(n===3)selected.push(...ps);else{if(n)partial++;keep.push(...tri);}
 }
 const total=indices.length/3,removed=selected.length/3,retained=keep.length/3;
 const bounds=selected.length?{minX:Math.min(...selected.map(p=>p.x)),maxX:Math.max(...selected.map(p=>p.x)),minY:Math.min(...selected.map(p=>p.y)),maxY:Math.max(...selected.map(p=>p.y)),minZ:Math.min(...selected.map(p=>p.z)),maxZ:Math.max(...selected.map(p=>p.z))}:null;
 const approx=(a,b)=>Math.abs(a-b)<=source.tolerance;
 const exact=!!bounds&&total===source.total&&removed===source.removed&&retained===source.retained&&partial===0&&invalid===0&&approx(bounds.minX,x-source.extent)&&approx(bounds.maxX,x+source.extent)&&approx(bounds.minZ,z-source.extent)&&approx(bounds.maxZ,z+source.extent)&&approx(bounds.minY,source.lowY)&&approx(bounds.maxY,source.highY);
 // Mismatch intentionally leaves the entire mesh and existing cap unchanged.
 return {status:exact?"verified":"unverified",total,removed:exact?removed:0,retained:exact?retained:total,matched:removed,partial,invalid,bounds,...(exact?{indices:keep}:{reason:"asset signature differs"})};
}
export function stripMentorDais(mesh,anchor){
 if(mesh?.material?.name!==source.material)return {status:"not-shared-material",removed:0};
 const raw=mesh.getVerticesData(VertexBuffer.PositionKind),indices=mesh.getIndices();
 if(!raw||!indices)return {status:"unverified",reason:"missing vertex/index data",removed:0};
 const matrix=mesh.computeWorldMatrix(true),positions=[];
 for(let i=0;i<raw.length;i+=3)positions.push(Vector3.TransformCoordinates(new Vector3(raw[i],raw[i+1],raw[i+2]),matrix));
 const result=inspectMentorDais(indices,positions,anchor);
 if(result.status!=="verified")return result;
 mesh.makeGeometryUnique();
 mesh.setIndices(result.indices,mesh.getTotalVertices(),false);
 const {indices:_,...audit}=result;
 return {...audit,status:"removed"};
}
