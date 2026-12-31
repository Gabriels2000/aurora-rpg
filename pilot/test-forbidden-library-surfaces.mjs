import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,VertexBuffer} from "@babylonjs/core";
import {mountForbiddenLibrary} from "./src/forbidden-library.js";
import {forbiddenSurfaceBytes,forbiddenSurfaceTone,FORBIDDEN_SURFACE_SIZES} from "./src/forbidden-library-surfaces.js";
import {candleGrid,composeAcademicCandles,composeLibraryCandles,createFloatingCandles} from "./src/floating-candles.js";
import {trailFixture} from "./trail-fixture.mjs";
import {LESSONS} from "./src/lesson-engine.js";
import {applyLessonAction as step} from "./test-lesson-gesture-actions.mjs";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {academicStateFromSave} from "./src/academic-access.js";
const fixture=trailFixture(),story=structuredClone(fixture.story);
for(const l of LESSONS.filter(l=>l.subjectId==="defesa_mistica"&&Number(l.id.split("_").at(-1))<=14))for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="sequence"?s.order:[s.correct]){const r=step(story.lessonProgress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);story.lessonProgress=r.progress;}
story.narrativeProgress={...story.narrativeProgress,forbiddenLibrary:{version:1,stage:1,infraction:0,retreat:false}};
const plan=academicPlan("academic-floor-6",academicStateFromSave(story,fixture.wallet)),f=plan.forbidden,north=f.north,central=plan.rooms.find(r=>r.id==="biblioteca_central"),contains=(r,x,z)=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ;
const blocked=(x,z)=>academicBlocked(plan.id,x,z,plan);
const points=composeAcademicCandles(candleGrid(plan.walkable,blocked),plan.rooms),arranged=composeLibraryCandles(points,plan);
const count=(a,b)=>a.filter(p=>contains(b,p.x,p.z)).length;
const counts={central:[count(points,central),count(arranged,central)],lower:[count(points,f.chamber),count(arranged,f.chamber)],upper:[count(points,f.gallery),count(arranged,f.gallery)]};
for(const [before,after] of Object.values(counts)){assert(after>0&&after<before*.4);}
const unaffected=p=>![central,f.chamber,f.gallery,f.shaft,f.stair].some(r=>contains(r,p.x,p.z));assert.deepEqual(arranged.filter(unaffected),points.filter(unaffected));
assert(arranged.filter(p=>contains(f.chamber,p.x,p.z)).every(p=>Math.abs(p.x)>9&&p.scale===.43&&Math.abs(p.heightOffset-(f.height+4.85-2.95))<1e-8));
assert(arranged.filter(p=>contains(f.gallery,p.x,p.z)).every(p=>p.x>=f.gallery.maxX-5&&p.scale===.41));
assert(arranged.every(p=>!contains(f.shaft,p.x,p.z)&&!contains(f.stair,p.x,p.z)));
const metrics={};for(const [kind,size] of Object.entries(FORBIDDEN_SURFACE_SIZES)){const buf=forbiddenSurfaceBytes(kind);assert.equal(buf.length,size*size*4);const red=Array.from(buf).filter((_,i)=>i%4===0);metrics[kind]={min:Math.min(...red),max:Math.max(...red),unique:new Set(red).size};assert(metrics[kind].max-metrics[kind].min>50&&metrics[kind].unique>30);assert(buf.every((v,i)=>i%4!==3||v===255));}
assert.deepEqual(forbiddenSurfaceTone("book",.5,.96),[255,255,255]);
for(const kind of ["oak","stone"])for(const v of [.1,.35,.8])assert.deepEqual(forbiddenSurfaceTone(kind,0,v),forbiddenSurfaceTone(kind,1,v));
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("test",scene),world=mountForbiddenLibrary(scene,parent,f,{version:1,stage:2,infraction:0,retreat:false});
assert.equal(f.boxes.filter(b=>/shelf|wallcase/.test(b.id)).length,90);assert.equal(world.flyingStatus().count,7);assert.equal(scene.lights.length,0);
const textures=scene.textures.filter(t=>t.name.startsWith("forbidden-original-"));assert.equal(textures.length,3);
const wood=scene.getMaterialByName("forbidden-old-oak"),stone=scene.getMaterialByName("forbidden-weathered-stone"),paper=scene.getMaterialByName("forbidden-old-paper");
assert.equal(wood.diffuseTexture.name,"forbidden-original-oak");assert.equal(stone.diffuseTexture.name,"forbidden-original-stone");assert.equal(paper.diffuseTexture.name,"forbidden-original-book");
const woodMeshes=world.meshes.filter(m=>m.material===wood);assert(woodMeshes.every(m=>m.isVerticesDataPresent(VertexBuffer.ColorKind)));assert(woodMeshes.some(m=>m.getVerticesData(VertexBuffer.ColorKind).some(v=>Math.abs(v-.52)<.002)));
assert(woodMeshes.some(m=>m.getVerticesData(VertexBuffer.UVKind).some(v=>Math.abs(v)>10)));
const spineMeshes=world.meshes.filter(m=>m.material===paper);assert(spineMeshes.some(m=>m.getVerticesData(VertexBuffer.UVKind).some(v=>Math.abs(v-.025)<.002)));
const triangles=world.meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),batches=world.meshes.length;assert.equal(triangles,91924);assert.equal(batches,37);
const candles=createFloatingCandles(scene);candles.set("academic-floor-6",plan,{blocked,player:{x:0,z:north-43}});assert.equal(candles.snapshot().count,arranged.length);assert.equal(candles.snapshot().lights,0);const candleTriangles=candles.snapshot().triangles;candles.dispose();world.dispose();parent.dispose();assert.equal(scene.textures.filter(t=>t.name.startsWith("forbidden-original-")).length,0);assert.equal(scene.meshes.length,0);scene.dispose();engine.dispose();
console.log("FORBIDDEN_LIBRARY_ORIGINAL_TILE_UV_RECESSED_CASES_CANDLE_COMPOSITION_DISPOSAL_PASS",JSON.stringify({counts,metrics,triangles,batches,candleTriangles,textureMiB:.75}));
