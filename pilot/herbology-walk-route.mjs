// Browser harness only: solve the same legal capsule-footprint map as runtime.
// No teleport, hidden transition, or unblocking. Clearance reserves the touch
// driver's endpoint tolerance so a legal corner does not clip solid walls.
import {gardenBlocked,gardenPlan} from "./src/greenhouse-garden.js";
const CLEARANCE=.20,GRID=.25;
export function gardenSegmentClear(a,b,margin=CLEARANCE){
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.075));
 for(let i=0;i<=n;i++){
  const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  if(gardenBlocked(x,z))return false;
  for(let k=0;k<8;k++){const theta=k*Math.PI/4;if(gardenBlocked(x+Math.cos(theta)*margin,z+Math.sin(theta)*margin))return false;}
 }
 return true;
}
export function gardenWalkRoute(a,b){
 if(gardenSegmentClear(a,b))return [b];
 const step=GRID,cell=p=>[Math.round(p.x/step),Math.round(p.z/step)],point=q=>({x:q[0]*step,z:q[1]*step}),key=q=>q.join(","),origin=cell(a),bounds=gardenPlan.bounds;
 // A start position acquired by real touch may be near a corner; get to
 // the nearby safe grid with the legal exact capsule path first.
 const candidates=[];
 for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++){
  const q=[origin[0]+dx,origin[1]+dz],p=point(q);
  if(gardenSegmentClear(p,p)&&gardenSegmentClear(a,p,0))candidates.push(q);
 }
 candidates.sort((u,v)=>Math.hypot(u[0]-origin[0],u[1]-origin[1])-Math.hypot(v[0]-origin[0],v[1]-origin[1]));
 const start=candidates[0];if(!start)throw Error("No clear grid start "+JSON.stringify(a));
 const queue=[start],prior=new Map([[key(start),null]]);let goal;
 for(let i=0;i<queue.length&&i<120000;i++){
  const q=queue[i],p=point(q);if(Math.hypot(p.x-b.x,p.z-b.z)<1&&gardenSegmentClear(p,b)){goal=q;break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const next=[q[0]+dx,q[1]+dz],k=key(next),n=point(next);
   if(n.x<bounds.minX||n.x>bounds.maxX||n.z<bounds.minZ||n.z>bounds.maxZ||prior.has(k)||!gardenSegmentClear(p,n))continue;
   prior.set(k,q);queue.push(next);
  }
 }
 if(!goal)throw Error("No clearance-safe garden path "+JSON.stringify({a,b,visited:queue.length}));
 let pts=[];for(let q=goal;q;q=prior.get(key(q)))pts.push(point(q));pts.reverse();pts.push(b);
 const compact=[];let prev=a;while(pts.length){
  let j=pts.length-1;while(j>0&&!gardenSegmentClear(prev,pts[j]))j--;
  if(!gardenSegmentClear(prev,pts[j])&&!(compact.length===0&&gardenSegmentClear(prev,pts[j],0)))throw Error("Unexpected obstructed segment");
  prev=pts[j];compact.push(prev);pts.splice(0,j+1);
 }
 return compact;
}
