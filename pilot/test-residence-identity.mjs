import assert from "node:assert/strict";
import {NullEngine,Scene,Vector3,Matrix} from "@babylonjs/core";
import {houseResidences,makeHouseResidence,residencePlan,residenceBlocked,canEnterResidence} from "./src/house-residence.js";
import {privateResidenceWingPlan} from "./src/residence-wings.js";
import {residenceIdentityOrnament} from "./src/residence-identity.js";
const engine=new NullEngine(),scene=new Scene(engine),signatures=new Set(),report=[];
const palette=Object.fromEntries(["wood","lightwood","accent","linen","dark","paper","plant","earth"].map(x=>[x,x]));
// Independent ornament footprint and geometric signatures (not merely RGB).
for(const h of houseResidences)for(const large of [true,false]){
 const pts=[],signature=[],transform=(shape,yaw,roll,base)=>{const m=Matrix.RotationYawPitchRoll(yaw,0,roll);for(const point of shape){const v=Vector3.TransformCoordinates(Vector3.FromArray(point),m);pts.push([v.x+base[0],v.y+base[1],v.z+base[2]]);}};
 const box=(m,x,y,z,w,h,d,ry=0,rz=0)=>{const corners=[];for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])corners.push([a*w/2,b*h/2,c*d/2]);transform(corners,ry,rz,[x,y,z]);signature.push(["box",w,h,d]);};
 const cylinder=(m,x,y,z,diameter,height,tess,rx=0,rz=0)=>{const corners=[],mat=Matrix.RotationYawPitchRoll(0,rx,rz);for(let i=0;i<tess;i++)for(const b of [-1,1]){const q=Vector3.TransformCoordinates(new Vector3(Math.sin(i*2*Math.PI/tess)*diameter/2,b*height/2,Math.cos(i*2*Math.PI/tess)*diameter/2),mat);corners.push(q.asArray());}transform(corners,0,0,[x,y,z]);signature.push(["cylinder",diameter,height,tess]);};
 const poly=(m,shape,x,y,z,ry,rz)=>{transform(shape.pos,ry,rz,[x,y,z]);signature.push(["poly",shape.pos,shape.faces]);};
 residenceIdentityOrnament({box,cylinder,poly,palette,theme:h.theme,x:0,y:0,z:0,large});
 const maxX=Math.max(...pts.map(p=>Math.abs(p[0]))),maxZ=Math.max(...pts.map(p=>Math.abs(p[2]))),minY=Math.min(...pts.map(p=>p[1]));
 assert(maxX<=(large?.98:.29)&&maxZ<=(large?.38:.24)&&minY>=-.003,JSON.stringify({h:h.id,large,maxX,maxZ,minY}));
 signatures.add(JSON.stringify(signature));
}
assert.equal(signatures.size,6);
for(const h of houseResidences)for(const wing of [null,"feminina","masculina"]){
 const r=makeHouseResidence(scene,h.id,wing),plan=residencePlan(h.id,wing);
 assert.equal(r.stats.identityObjects.length,wing?9:3);assert.equal(r.stats.identityObjects.filter(q=>q.large).length,1);
 for(const o of r.stats.identityObjects)assert(plan.obstacles.some(b=>o.x>=b.minX&&o.x<=b.maxX&&o.z>=b.minZ&&o.z<=b.maxZ),o.name);
 const tris=r.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0);
 assert.equal(r.stats.batches,12);assert.equal(r.stats.surfaceTextures,4);assert(tris<(wing?12000:15000));assert.equal(scene.lights.length,0);
 if(wing){const s=privateResidenceWingPlan(wing).wing.side;assert(!residenceBlocked(h.id,s*7.6,5.75,wing));assert(residenceBlocked(h.id,-s*7.6,5.75,wing));}
 assert(canEnterResidence(h.id,{selectedHouse:h.id,registration:5}));for(const other of houseResidences.filter(x=>x!==h))assert(!canEnterResidence(h.id,{selectedHouse:other.id,registration:5}));
 report.push({house:h.id,wing,identity:r.stats.identity,ornaments:r.stats.identityObjects.length,batches:r.stats.batches,triangles:tris});r.dispose();
}
assert.equal(scene.meshes.length,0);assert.equal(scene.textures.length,0);scene.dispose();engine.dispose();console.log("THREE_RESIDENCE_IDENTITIES_DISTINCT_GEOMETRY_FOOTPRINTS_9_VARIANTS_ACCESS_DISPOSAL_PASS",JSON.stringify(report));
