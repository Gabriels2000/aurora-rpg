import assert from 'node:assert/strict';
import { NullEngine, Scene, TransformNode } from '@babylonjs/core';
import { blocked } from './src/reception.js';
import { castleLifeRoutes, verifyLifeRoutes, routePose, mountCastleLife } from './src/castle-life.js';
assert.equal(verifyLifeRoutes(blocked),true);
assert.equal(verifyLifeRoutes(()=>true),false);
for(const r of castleLifeRoutes){
 for(let t=0;t<160;t+=.125){const p=routePose(r,t);assert.ok(!blocked(p.x,p.z),`${r.id} crosses geometry at ${p.x},${p.z}`);}
}
const engine=new NullEngine(),scene=new Scene(engine),parent=new TransformNode('ground-floor-main',scene);
const count=scene.meshes.length,materialCount=scene.materials.length;
const life=mountCastleLife(scene,parent,{blocked});
assert.equal(life.root.parent,parent);
assert.equal(scene.meshes.length-count,14,'budget 14 merged meshes');
life.update({x:0,z:-40},0);
const initial=life.snapshot();
assert.equal(initial.length,3);
for(let t=.1;t<=2;t+=.1)life.update({x:0,z:-40},t);
const moved=life.snapshot();
assert.ok(Math.hypot(moved[0].x-initial[0].x,moved[0].z-initial[0].z)>1.5);
assert.ok(Math.hypot(moved[1].x-initial[1].x,moved[1].z-initial[1].z)>1.0);
assert.ok(Math.abs(moved[0].legSwing)>.01);
assert.ok(Math.abs(moved[2].y-initial[2].y)>.01);
life.update({x:moved[0].x,z:moved[0].z},2.1);
assert.equal(life.snapshot()[0].legSwing,0,'student waits within player threshold');
assert.equal(life.snapshot()[0].x,moved[0].x);
assert.equal(life.snapshot()[0].z,moved[0].z);
life.update({x:0,z:-10},2.2);
assert.equal(life.snapshot().filter(a=>a.enabled).length,0,'distance culling');
life.dispose();life.dispose();
assert.equal(life.disposed,true);
assert.equal(scene.meshes.length,count,'no living meshes leaked');
assert.equal(scene.materials.length,materialCount,'no living materials leaked');
scene.dispose();engine.dispose();
console.log('CASTLE_LIFE_ROUTE_ANIMATION_CULL_DISPOSE_PASS');
