import assert from "node:assert/strict";
import {NullEngine,Scene,PointLight,Vector3,StandardMaterial,PBRMaterial} from "@babylonjs/core";
import {magicLightExperimentPolicy,createMagicMaterialCapacityController,clearMagicLightPool} from "./src/magic-light-experiment.js";
import {createLote8MagicLightPool,createLote8CastPresentation} from "./src/lote8-magic-effects.js";
const caps={candidate:true,requested:"high",preset:"high",webglVersion:2,maxFragmentUniformVectors:512};
assert(magicLightExperimentPolicy(caps).enabled);assert.equal(magicLightExperimentPolicy(caps).cap,5);
for(const guard of [{candidate:false},{requested:"auto"},{requested:"balanced"},{preset:"balanced"},{preset:"low"},{webkit:true},{unknown:true},{integrated:true},{webglVersion:1},{maxFragmentUniformVectors:128},{reducedMotion:true}]){
 assert.equal(magicLightExperimentPolicy({...caps,...guard}).cap,3);assert(!magicLightExperimentPolicy({...caps,...guard}).enabled);
}
const engine=new NullEngine(),scene=new Scene(engine);
const ambient=[1,2,3].map(i=>new PointLight("base"+i,Vector3.Zero(),scene));
const pool=createLote8MagicLightPool(scene);
const exact=new Set([...ambient,...pool]);
scene.onNewLightAddedObservable.add(l=>{if(!exact.has(l))l.dispose();});
assert.equal(scene.lights.length,5);assert(pool.every(l=>!l.isEnabled()&&!l.shadowEnabled&&!l.getShadowGenerator()));
const mat=new StandardMaterial("stone",scene);mat.maxSimultaneousLights=3;const pbr=new PBRMaterial("robe",scene);pbr.maxSimultaneousLights=4;const glow=new StandardMaterial("glow",scene);glow.disableLighting=true;
const m=createMagicMaterialCapacityController(scene);m.sync(true);assert.equal(mat.maxSimultaneousLights,5);assert.equal(pbr.maxSimultaneousLights,5);assert.equal(glow.maxSimultaneousLights,4);
m.sync(false);assert.equal(mat.maxSimultaneousLights,3);assert.equal(pbr.maxSimultaneousLights,4);m.sync(false);
let active=false,quality="high";const fx=createLote8CastPresentation(scene,{externalLightPool:pool,getQuality:()=>quality,maxActiveLights:5,allowExperimentalFiveLights:()=>active});
const point={x:1,y:.3,z:1},hand=new Vector3(0,1.4,0);
fx.play(0,{spell:"motus",target:point});fx.update(900,hand);assert.equal(fx.status().pooledLightsEnabled,0);
active=true;fx.update(1000,hand);assert.equal(fx.status().pooledLightsEnabled,2);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,5);assert(pool.every(l=>l.shadowEnabled===false&&l.intensity>0&&scene.lights.includes(l)));
quality="balanced";fx.update(1080,hand);assert.equal(fx.status().pooledLightsEnabled,0);
quality="high";fx.update(1200,hand);assert.equal(fx.status().pooledLightsEnabled,2);fx.stop();assert.equal(scene.lights.filter(l=>l.isEnabled()).length,3);
fx.play(0,{spell:"lumen",target:point});fx.update(900,hand);assert.equal(fx.status().pooledLightsEnabled,2);assert(!fx.update(1700,hand));assert(pool.every(l=>!l.isEnabled()&&l.intensity===0));
fx.play(0,{spell:"aqua",target:point});fx.update(900,hand);clearMagicLightPool(pool);assert.equal(scene.lights.filter(l=>l.isEnabled()).length,3);
fx.dispose();assert.equal(scene.lights.length,5,"Caller retains preallocated pool; no duplicate resources");scene.dispose();engine.dispose();
console.log("MAGIC_EXPERIMENT_EXPLICIT_HIGH_5_LIGHT_CAP_EXTERNAL_POOL_NO_SHADOWS_CAP3_FALLBACK_CLEANUP_MATERIAL_CAP_RESTORED_PASS");
