// Presentation-only routing. Never writes progression, access, or movement.
const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nextSectorEdge(master,from,to){
 const allowed=new Set(master.sectors.filter(s=>s.status==="accessible").map(s=>s.id));
 if(!allowed.has(from)||!allowed.has(to)||from===to)return null;
 const queue=[{id:from,first:null}],seen=new Set([from]);
 for(let i=0;i<queue.length;i++){
  const cur=queue[i];
  for(const edge of master.edges){
   if(edge.from!==cur.id||!edge.allowed||!allowed.has(edge.to)||!finite(edge.fromAnchor)||seen.has(edge.to))continue;
   const first=cur.first??edge;if(edge.to===to)return first;
   seen.add(edge.to);queue.push({id:edge.to,first});
  }
 }
 return null;
}
export function clearGuideSegment(a,b,blocked){
 if(!finite(a)||!finite(b))return false;
 const n=Math.max(1,Math.ceil(distance(a,b)/.22));
 for(let i=0;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
 return true;
}
export function findGuidePath(start,target,bounds,blocked,{step=.7,radius=1.25,maxNodes=1500,budgetMs=5,clock=()=>performance.now()}={}){
 if(!finite(start)||!finite(target)||!bounds||blocked(start.x,start.z))return null;
 const began=clock();
 const timedOut=()=>clock()-began>budgetMs;
 const goal=p=>distance(p,target)<=radius;
 if(goal(start))return [start];
 // Favor a short walk to an interaction radius, rather than the solid prop.
 const d=distance(start,target),end={x:target.x+(start.x-target.x)*radius/d,z:target.z+(start.z-target.z)*radius/d};
 if(clearGuideSegment(start,end,blocked))return [start,end];
 const key=(i,j)=>i+","+j;
 const open=[{i:0,j:0,p:start,g:0,f:d,parent:null}],best=new Map([[key(0,0),0]]);
 let expansions=0;
 while(open.length&&expansions++<maxNodes&&!timedOut()){
  let min=0;for(let i=1;i<open.length;i++)if(open[i].f<open[min].f)min=i;
  const cur=open.splice(min,1)[0];if(cur.g!==best.get(key(cur.i,cur.j)))continue;
  if(goal(cur.p)){
   const path=[];for(let n=cur;n;n=n.parent)path.push(n.p);
   return path.reverse();
  }
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const i=cur.i+di,j=cur.j+dj,p={x:start.x+i*step,z:start.z+j*step},k=key(i,j),g=cur.g+Math.hypot(di,dj)*step;
   if(p.x<bounds.minX||p.x>bounds.maxX||p.z<bounds.minZ||p.z>bounds.maxZ||g>=(best.get(k)??Infinity)||!clearGuideSegment(cur.p,p,blocked))continue;
   best.set(k,g);open.push({i,j,p,g,f:g+distance(p,target),parent:cur});
  }
 }
 return null;
}
export function paintGuidePath(ctx,path,project){
 if(!path||path.length<2)return;
 ctx.save();ctx.beginPath();
 path.forEach((v,i)=>{const p=project(v.x,v.z);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);});
 ctx.strokeStyle="#f7ce76";ctx.lineWidth=2;ctx.lineJoin="round";ctx.setLineDash([4,3]);ctx.stroke();ctx.restore();
}
