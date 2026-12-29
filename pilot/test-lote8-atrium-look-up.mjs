import assert from 'node:assert/strict';
import {ATRIUM_NEAR_PROFILE,atriumGroundCameraPointAllowed} from './src/lote8-atrium-near.js';
import {makeLote8Camera,nearPose,safeNearRadius,NEAR_CAMERA} from './src/lote8-camera.js';
import {ArcRotateCamera,NullEngine,Scene,Vector3} from '@babylonjs/core';
const engine=new NullEngine(),scene=new Scene(engine),camera=new ArcRotateCamera('test',Math.PI/2,.94,22,new Vector3(0,1,-47),scene);
let p={x:0,y:0,z:-47,yaw:Math.PI},profile=ATRIUM_NEAR_PROFILE;const controller=makeLote8Camera({camera,getPlayer:()=>p,getZone:()=>true,getRoom:()=>"hall",getNearProfile:()=>profile,isBlocked:()=>false,reducedMotion:()=>true});
assert(controller.enter());assert(controller.snapshot().lookUpAvailable);assert(controller.lookUp());for(let i=0;i<80;i++)controller.update(.04);assert.equal(controller.snapshot().profile,'atrium-ground');assert(camera.beta>2.25);assert(camera.target.y>2.8);const pose=nearPose(p,camera.alpha,camera.beta,camera.radius,profile);assert(atriumGroundCameraPointAllowed(pose.position.x,pose.position.y,pose.position.z));
const old=camera.target.x;p={...p,x:.3};controller.update(.04);assert(camera.target.x>old);profile=null;for(let i=0;i<80;i++)controller.update(.04);assert(!controller.snapshot().lookUpAvailable);assert(camera.beta<=NEAR_CAMERA.maxBeta+.001);assert(!controller.lookUp());assert(controller.toggle());assert(!controller.near);scene.dispose();engine.dispose();console.log('ATRIUM_PLAYABLE_LOOK_UP_SAFE_VOLUME_MOVE_AND_RETURN_PASS');
