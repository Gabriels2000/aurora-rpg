import assert from 'node:assert/strict';
import {resolveRenderPolicy} from './src/audit-render-policy.js';
import {contextualActor,registrationNeedsLumen} from './src/audit-interactions.js';
import {chooseSafeNearPose,NEAR_CAMERA} from './src/lote8-camera.js';
import {stops,blocked} from './src/reception.js';
const iphone={mobile:true,deviceDpr:3};
assert.equal(resolveRenderPolicy({...iphone,mode:'high',downgraded:true,emergency:true}).effectiveDpr,1.25);
assert.equal(resolveRenderPolicy({...iphone,mode:'high',software:true,emergency:true}).effectiveDpr,1.25);
assert.equal(resolveRenderPolicy({...iphone,software:true,emergency:true}).effectiveDpr,.15);
assert.equal(resolveRenderPolicy({...iphone,unknown:true}).effectiveDpr,.92);
assert.equal(resolveRenderPolicy({...iphone,downgraded:true}).effectiveDpr,.78);
assert.equal(resolveRenderPolicy({mode:'high',deviceDpr:1}).effectiveDpr,1);
for(const id of ['register','director']){
 const actor=stops.find(s=>s.id===id),pos={x:actor.x,z:actor.z+.25};
 assert.equal(blocked(actor.x,actor.z),false,id+' free');
 assert.equal(contextualActor([actor,{id:'ghost',x:pos.x,z:pos.z,radius:2}],pos,{preferredId:id,blocked})?.id,id);
 assert.equal(contextualActor([actor],pos,{blocked:()=>true}),null);
}
assert.equal(registrationNeedsLumen(true,3,{id:'seal'}),true);
assert.equal(registrationNeedsLumen(true,2,{id:'seal'}),false);
const p={x:0,y:0,z:0};
const recovery=chooseSafeNearPose(p,0,1.2,3.55,x=>x>.35);
assert.ok(recovery&&recovery.radius>=NEAR_CAMERA.minRadius&&recovery.alpha!==0);
assert.equal(chooseSafeNearPose(p,0,1.2,3.55,()=>true),null);
console.log('AURORA_AUDIT_HOTFIX_PASS quality, reachable registration, Lumen, camera recovery');
