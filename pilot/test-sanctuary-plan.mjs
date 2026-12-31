import assert from 'node:assert/strict';
import {sanctuaryPlan,sanctuaryDef,sanctuaryBlocked,sanctuaryHeight,sanctuaryLocation,STAIR,SANCTUARY_SPAWN,SANCTUARY_HALL_RETURN} from './src/sanctuary-plan.js';
const step=.25,key=(x,z)=>x+','+z,nearest=(n)=>Math.round(n/step);let cells=0;const seen=new Set(),queue=[[nearest(SANCTUARY_SPAWN.x),nearest(SANCTUARY_SPAWN.z)]];
for(let i=0;i<queue.length;i++){const [x,z]=queue[i],k=key(x,z);if(seen.has(k)||sanctuaryBlocked(x*step,z*step))continue;seen.add(k);cells++;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!seen.has(key(x+dx,z+dz)))queue.push([x+dx,z+dz]);}
function reached(x,z,r=.5){for(let dx=-Math.ceil(r/step);dx<=Math.ceil(r/step);dx++)for(let dz=-Math.ceil(r/step);dz<=Math.ceil(r/step);dz++)if(Math.hypot(dx*step,dz*step)<=r+.02&&seen.has(key(nearest(x)+dx,nearest(z)+dz)))return true;return false;}
assert(cells*step*step>2000,'Sanctuary must provide large connected usable area');assert.equal(sanctuaryDef.props.filter(p=>p.type==='founder').length,3);assert.equal(sanctuaryDef.props.filter(p=>p.type==='ancient-tree').length,1);assert(reached(-3,-31.6));assert(reached(3,-31.6));assert.equal(sanctuaryPlan.rooms.filter(r=>r.kind==='bridge').length,6);
for(const a of sanctuaryDef.actors)assert(reached(a.x,a.z,a.radius*.8),a.id+' unreachable');
for(const b of sanctuaryPlan.rooms.filter(r=>r.kind==='bridge'))assert(reached(b.x,b.z),b.id);
for(const z of [-24,-31,-52])for(const x of [-7.5,7.5])assert(sanctuaryBlocked(x,z),'Water off bridge must be blocked');
for(const p of sanctuaryDef.props)assert(sanctuaryBlocked(p.x,p.z),p.id);
for(let i=0;i<=STAIR.steps;i++){const z=STAIR.topZ-i*STAIR.run;assert(Math.abs(sanctuaryHeight(0,z)+i*STAIR.rise)<1e-6);assert(reached(0,z));}
assert.equal(sanctuaryHeight(0,11.8),0);assert.equal(sanctuaryHeight(0,-71),-4.32);assert.equal(sanctuaryLocation(0,-68).id,'sanctuary-founders');assert.equal(SANCTUARY_HALL_RETURN.z,-55.1);
console.log('SANCTUARY_CONNECTED_STAIR_BRIDGES_ACTORS_COLLISION_PLAN_PASS',JSON.stringify({cells,usableSquareMetres:cells*step*step,bounds: sanctuaryPlan.bounds,rooms:sanctuaryPlan.rooms.length,founders:3}));
