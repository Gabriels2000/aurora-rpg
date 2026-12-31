import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {NullEngine,Scene,SceneLoader} from "@babylonjs/core";
import "@babylonjs/loaders/glTF/index.js";
const engine=new NullEngine(),scene=new Scene(engine),bytes=await readFile(new URL("./public/assets/aurora_protagonist_rig.glb",import.meta.url));
const model=await SceneLoader.ImportMeshAsync("","",new Uint8Array(bytes),scene,undefined,".glb");
const meshes=model.meshes.filter(m=>m.getTotalVertices()>0);
assert.equal(meshes.length,38);
const mats=new Set(meshes.map(m=>m.material));
assert.equal(mats.size,5);
const textures=new Set();
for(const mesh of meshes){
  assert.equal(mesh.getVerticesData("uv2").length,2*mesh.getTotalVertices());
  assert(mesh.getVerticesData("uv2").every(Number.isFinite));
  assert.equal(mesh.material.albedoTexture.coordinatesIndex,1);
  textures.add(mesh.material.albedoTexture);
}
assert.equal(textures.size,5);
assert.equal(new Set([...textures].map(t=>t.getInternalTexture())).size,1);
assert.deepEqual(model.animationGroups.map(g=>g.name).sort(),["CastLume","Idle","Walk"]);
assert(model.skeletons.length>0);
for(const group of model.animationGroups){group.start(false);group.goToFrame(group.from+(group.to-group.from)*.5);group.stop();}
scene.dispose();engine.dispose();
console.log("CHARACTER_ATLAS_BABYLON_GLTF_SECOND_UV_SINGLE_TEXTURE_RIG_CLIPS_PASS");
