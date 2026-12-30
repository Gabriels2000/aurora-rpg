// Mesh attributes are per vertex, but world0..world3 are per instance.
// Ask for the actual backing buffer for instanced attributes; treating them
// as vertex arrays can read beyond the buffer when instances < vertices.
export function estimateMeshGeometryBytes(mesh){
 let bytes=0;
 const instancesSeen=new Set();
 for(const kind of mesh.getVerticesDataKinds?.()||[]){
   const vb=mesh.getVertexBuffer?.(kind);
   if(vb?.getIsInstanced?.()){
     const key=vb.getWrapperBuffer?.()??vb;
     if(instancesSeen.has(key))continue;
     instancesSeen.add(key);
     const raw=vb.getData?.(),count=Math.max(mesh.thinInstanceCount||0,mesh.instances?.length||0);
     const rawBytes=raw?.byteLength??(Array.isArray(raw)?raw.length*4:0);
     // If CPU data is released, keep a conservative allocation estimate rather
     // than silently ignoring an instance buffer in the resource gate.
     bytes+=Math.max(rawBytes,(vb.byteStride||16)*count);
   }else{
     const data=mesh.getVerticesData(kind);
     if(data?.byteLength)bytes+=data.byteLength;
     else if(Array.isArray(data))bytes+=data.length*4;
   }
 }
 const indices=mesh.getIndices?.();
 if(indices?.byteLength)bytes+=indices.byteLength;
 else if(Array.isArray(indices))bytes+=indices.length*4;
 return bytes;
}
