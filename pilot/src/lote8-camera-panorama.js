// Read-only view into the existing genuine atrium shell. No photo-only
// models, no camera-driven permission, door action or player relocation.
import {ATRIUM_OVERVIEW,ATRIUM_LOD,ATRIUM_BOUNDS} from "./lote8-atrium.js";
const freeze=Object.freeze;
const EXTERIOR=freeze({
 court:freeze({room:"court",target:freeze([0,9.5,-17]),alpha:Math.PI/2-.28,beta:.90,radius:104,minHalfHeight:35,minHalfWidth:44,title:"Academia Aurora · Vista panorâmica",button:"Vista do castelo · V"}),
 garden:freeze({room:"garden",target:freeze([0,7,-18]),alpha:Math.PI/2-.28,beta:.91,radius:100,minHalfHeight:31,minHalfWidth:36,title:"Academia Aurora · Vista panorâmica",button:"Vista do castelo · V"})
});
const atrium=freeze({room:"hall",...ATRIUM_OVERVIEW,title:"Grande Átrio · Vista vertical",button:"Vista do Grande Átrio · V"});
export function panoramaProfile(room,{exteriorReady=false,atriumReady=false,position}={}){
 if(EXTERIOR[room])return exteriorReady?EXTERIOR[room]:null;
 if(room!=="hall"||!atriumReady||!position||![position.x,position.y,position.z].every(Number.isFinite))return null;
 // Keep the actual actor in the loaded hallway and never reveal unrelated
 // sectors. The existing atrium geometry controls its own near/far LOD.
 return position.z<=ATRIUM_LOD.detailsFromZ&&position.z>=ATRIUM_BOUNDS.minZ&&Math.abs(position.x)<=14.18&&position.y>=-.01&&position.y<=ATRIUM_BOUNDS.maxY?atrium:null;
}
export function panoramaHalfHeight(profile,aspect){
 if(!profile)return null;
 const a=Number.isFinite(aspect)&&aspect>.05?aspect:1;
 return Math.max(profile.minHalfHeight,profile.minHalfWidth/a);
}
export function capturePanoramaPose(camera){
 return {alpha:camera.alpha,beta:camera.beta,radius:camera.radius,mode:camera.mode,fov:camera.fov,minZ:camera.minZ,maxZ:camera.maxZ,upperRadiusLimit:camera.upperRadiusLimit,lowerRadiusLimit:camera.lowerRadiusLimit,upperBetaLimit:camera.upperBetaLimit,lowerBetaLimit:camera.lowerBetaLimit,target:{x:camera.target.x,y:camera.target.y,z:camera.target.z}};
}
export function applyPanoramaPose(camera,profile){
 camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;
 camera.mode=1;camera.upperBetaLimit=Math.max(camera.upperBetaLimit??profile.beta,profile.beta);
 camera.alpha=profile.alpha;camera.beta=profile.beta;camera.target.set(...profile.target);
 // A wide orthographic frustum is not enough: the old 22m orbit sliced
 // through the foreground terrain and lower part of the actual castle.
 // Retreat the existing exterior camera while keeping its look target.
 if(Number.isFinite(profile.radius)){camera.upperRadiusLimit=Math.max(camera.upperRadiusLimit??profile.radius,profile.radius);camera.radius=profile.radius;camera.minZ=.1;camera.maxZ=Math.max(camera.maxZ,profile.radius*4);}

}
export function restorePanoramaPose(camera,pose){
 camera.inertialAlphaOffset=0;camera.inertialBetaOffset=0;camera.inertialRadiusOffset=0;
 for(const k of ["alpha","beta","radius","mode","fov","minZ","maxZ","upperRadiusLimit","lowerRadiusLimit","upperBetaLimit","lowerBetaLimit"])camera[k]=pose[k];
 camera.target.set(pose.target.x,pose.target.y,pose.target.z);
}
