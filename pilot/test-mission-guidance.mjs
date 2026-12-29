import assert from "node:assert/strict";
import {nextSectorEdge,findGuidePath,clearGuideSegment} from "./src/mission-guidance.js";
const sectors=["court","hall","stairs","library","sealed"].map(id=>({id,status:id==="sealed"?"locked":"accessible"}));
const edge=(from,to,allowed=true)=>({from,to,allowed,fromAnchor:{x:0,z:0}});
const master={sectors,edges:[edge("court","sealed"),edge("sealed","library"),edge("court","hall"),edge("hall","stairs"),edge("stairs","library"),edge("library","court",false)]};
assert.equal(nextSectorEdge(master,"court","library").to,"hall");
assert.equal(nextSectorEdge(master,"court","sealed"),null);
assert.equal(nextSectorEdge(master,"library","court"),null);
assert.equal(nextSectorEdge(master,"hall","hall"),null);
const bounds={minX:0,maxX:12,minZ:0,maxZ:12};
const blocked=(x,z)=>x<0||z<0||x>12||z>12||(x>5&&x<7&&z<9);
const start={x:2,z:2},goal={x:10,z:2};
assert(!clearGuideSegment(start,goal,blocked));
const path=findGuidePath(start,goal,bounds,blocked,{clock:()=>0});
assert(path&&path.length>3);
assert(path.every((p,i)=>!i||clearGuideSegment(path[i-1],p,blocked)));
assert(Math.hypot(path.at(-1).x-goal.x,path.at(-1).z-goal.z)<=1.25);
assert.equal(findGuidePath(start,goal,bounds,(x,z)=>x>=5&&x<=7,{clock:()=>0}),null);
assert.equal(findGuidePath(start,goal,bounds,blocked,{maxNodes:1,clock:()=>0}),null);
console.log("MISSION_GUIDANCE_PASS authorized graph, detour around walls, bounded search");

const {plan,blocked:hallBlocked}=await import("./src/reception.js");
for(const [start,id] of [[{x:-2,z:-17},"register"],[{x:-8,z:-21.5},"director"],[{x:6,z:-21.5},"seal"]]){
 const target=plan.anchors[id];
 const path=findGuidePath(start,target,plan.bounds,(x,z)=>hallBlocked(x,z),{clock:()=>0,radius:target.radius*.9});
 assert(path,"must find actual reception route to "+id);
 assert(path.every((p,i)=>!i||clearGuideSegment(path[i-1],p,(x,z)=>hallBlocked(x,z))));
}
console.log("MISSION_GUIDANCE_RECEPTION_PASS real geometry");
