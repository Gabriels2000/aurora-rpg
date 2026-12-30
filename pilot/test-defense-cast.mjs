import assert from "node:assert/strict";
import {NullEngine,Scene,TransformNode,Vector3} from "@babylonjs/core";
import {createDefenseCast} from "./src/defense-cast.js";
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode("stage",scene);
for(const reduced of [true,false]){
 const cast=createDefenseCast(scene,parent,{reduced});
 for(const kind of ["book","instrument","armor","winged"]){
  let last;
  for(const phase of ["idle","approach","flight","telegraph","charge","impact","stunned","neutralized"]){
    const position=new Vector3(1,2,3);
    const root=cast.draw({kind,position,phase,progress:.5,seconds:1});
    if(last)assert.equal(root,last);
    last=root;
    assert.equal(position.y,2);
    assert.equal(scene.meshes.filter(m=>m.isEnabled()).length,3);
    assert(root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0)<640);
    assert(root.getChildMeshes().every(m=>!m.isPickable&&!m.checkCollisions));
  }
 }
 cast.hide();assert(scene.meshes.every(m=>!m.isEnabled()));
 assert.equal(scene.lights.length,0);cast.dispose();assert.equal(scene.meshes.length,0);
}
parent.dispose();scene.dispose();engine.dispose();console.log("DEFENSE_CAST_POOL_4X8_PASS");
