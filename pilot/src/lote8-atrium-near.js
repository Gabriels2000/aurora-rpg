// Narrow continuously walkable ground-only camera volume. Nothing below opens
// an action/door, changes collision, or treats an elevated gallery as a floor.
// Coordinates are from actual reception and Atrium shell; leave generous space
// before both ground stairs, rear galleries, front wall and any side wings.
export const ATRIUM_NEAR_PROFILE=Object.freeze({id:'atrium-ground',player:Object.freeze({minX:-2.2,maxX:2.2,minZ:-48.5,maxZ:-44,minY:-.04,maxY:.04}),camera:Object.freeze({minX:-4.90,maxX:4.90,minZ:-53,maxZ:-40.2,minY:.35,maxY:3.60}),minBeta:1.03,maxBeta:1.95,pivot:1.20,raisedPivot:2.05,raiseFrom:1.43});
const finite=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
const within=(p,b)=>finite(p)&&p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ&&p.y>=b.minY&&p.y<=b.maxY;
export function atriumGroundNearZone(p,plan,ready=false){
 if(ready!==true||!within(p,ATRIUM_NEAR_PROFILE.player)||!Array.isArray(plan?.walkable)||!Array.isArray(plan?.obstacles))return false;
 return plan.walkable.some(r=>p.x>=r.minX+.34&&p.x<=r.maxX-.34&&p.z>=r.minZ+.34&&p.z<=r.maxZ-.34)&&!plan.obstacles.some(r=>p.x>=r.minX-.34&&p.x<=r.maxX+.34&&p.z>=r.minZ-.34&&p.z<=r.maxZ+.34);
}
export function atriumGroundCameraPointAllowed(x,y,z){return within({x,y,z},ATRIUM_NEAR_PROFILE.camera);}
export function atriumNearPivot(beta){const p=ATRIUM_NEAR_PROFILE,t=Math.max(0,Math.min(1,(beta-p.raiseFrom)/(p.maxBeta-p.raiseFrom)));return p.pivot+(p.raisedPivot-p.pivot)*t;}
// For selective draw visibility only: camera must be inside actual central
// enclosure volume with the ground player and actual near controller active.
export function atriumGroundNearView(player,camera,nearMode=false){return nearMode===true&&within(player,ATRIUM_NEAR_PROFILE.player)&&within(camera,ATRIUM_NEAR_PROFILE.camera);}
