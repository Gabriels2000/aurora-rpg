// The actual GLB merges three interactive lanterns with architectural glass.
// One 4x1 emissive lookup and one vertex-color buffer keep the same batch.
import {RawTexture,Texture,Vector3,VertexBuffer} from "@babylonjs/core";
const centers=[[-6.8,-4.7],[6.8,-4.7],[3.8,7.4]];
export function classifyAmberGlass(indices,positions){
 if(!indices||indices.length!==1810*3||!positions?.length)return null;
 const groups=new Uint8Array(positions.length),seen=new Uint8Array(positions.length),counts=[0,0,0,0];
 const region=p=>{if(!p||![p.x,p.y,p.z].every(Number.isFinite))return -1;return centers.findIndex(([x,z])=>Math.abs(p.x-x)<.4&&Math.abs(p.z-z)<.4&&p.y>2.8&&p.y<3.8)+1;};
 for(let i=0;i<indices.length;i+=3){
  const vertices=[indices[i],indices[i+1],indices[i+2]],g=region(positions[vertices[0]]);
  if(g<0||vertices.some(v=>region(positions[v])!==g))return null;
  counts[g]++;for(const v of vertices){if(seen[v]&&groups[v]!==g)return null;groups[v]=g;seen[v]=1;}
 }
 return counts.every((n,i)=>n===[1486,108,108,108][i])?{groups,counts}:null;
}
export function lanternLookup(lit){const data=new Uint8Array(16);for(let i=0;i<4;i++){const on=i===0||lit.includes("lantern"+i);data.set([on?255:0,on?255:0,on?255:0,255],i*4);}return data;}
export function mountLanternGlass(mesh,scene,initial=[]){
 const material=mesh?.material;
 if(material?.name!=="Amber window glass"||material.emissiveTexture||mesh.isVerticesDataPresent(VertexBuffer.UV2Kind)||mesh.isVerticesDataPresent(VertexBuffer.ColorKind))return null;
 const raw=mesh.getVerticesData(VertexBuffer.PositionKind),indices=mesh.getIndices();if(!raw)return null;
 const matrix=mesh.computeWorldMatrix(true),positions=[];
 for(let i=0;i<raw.length;i+=3)positions.push(Vector3.TransformCoordinates(new Vector3(raw[i],raw[i+1],raw[i+2]),matrix));
 const signature=classifyAmberGlass(indices,positions);if(!signature)return null;
 const uv=new Float32Array(signature.groups.length*2),colors=new Float32Array(signature.groups.length*4);
 for(let i=0;i<signature.groups.length;i++){uv[i*2]=(signature.groups[i]+.5)/4;uv[i*2+1]=.5;}
 const mask=RawTexture.CreateRGBATexture(lanternLookup(initial),4,1,scene,false,false,Texture.NEAREST_SAMPLINGMODE);
 mask.name="Aurora • estado de emissão das três lanternas";mask.coordinatesIndex=1;mask.wrapU=mask.wrapV=Texture.CLAMP_ADDRESSMODE;mask.gammaSpace=false;
 mesh.makeGeometryUnique();mesh.setVerticesData(VertexBuffer.UV2Kind,uv);material.emissiveTexture=mask;
 let key=null;
 function sync(lit){const next=[1,2,3].map(i=>lit.includes("lantern"+i)?1:0).join("");if(key===next)return;const first=key===null;key=next;
  if(!first)mask.update(lanternLookup(lit));
  for(let i=0;i<signature.groups.length;i++){const g=signature.groups[i],on=g===0||next[g-1]==="1";colors.set(on?[1,1,1,1]:[.32,.28,.23,1],i*4);}
  if(first)mesh.setVerticesData(VertexBuffer.ColorKind,colors,true);else mesh.updateVerticesData(VertexBuffer.ColorKind,colors);
 }
 sync(initial);
 return {sync,stats:()=>({counts:signature.counts,lit:key,maskBytes:16,drawGroups:mesh.subMeshes.length})};
}
