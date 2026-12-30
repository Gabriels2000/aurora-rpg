import assert from "node:assert/strict";
import {NullEngine,Scene,MeshBuilder,Matrix} from "@babylonjs/core";
import {estimateMeshGeometryBytes} from "./src/geometry-telemetry.js";
const e=new NullEngine(),s=new Scene(e),m=MeshBuilder.CreateSphere("many-vertices",{segments:20},s);
const before=estimateMeshGeometryBytes(m);
assert(before>1024);
const buffers=[2,1,19,3];
for(const count of buffers){
 const v=new Float32Array(count*16);
 for(let i=0;i<count;i++)Matrix.Translation(i,0,0).copyToArray(v,i*16);
 m.thinInstanceSetBuffer("matrix",v,16,false);
 assert(m.getTotalVertices()>count);
 assert.equal(estimateMeshGeometryBytes(m),before+v.byteLength);
}
m.thinInstanceSetBuffer("matrix",null,16,false);
assert.equal(estimateMeshGeometryBytes(m),before);
s.dispose();e.dispose();console.log("GEOMETRY_TELEMETRY_THIN_INSTANCE_BUFFER_EXACT_BYTES_NO_OOB_PASS");
