// Contact and dynamic body collision; use the real rendered NPC footprint,
// not mission interaction radii. No mutation of saves, routes or permissions.
export function createSoleContactTable(vertices,steps=64,maxPitch=.40){
 const min=new Float32Array(steps+1);
 for(let n=0;n<=steps;n++){const angle=-maxPitch+2*maxPitch*n/steps,c=Math.cos(angle),s=Math.sin(angle);let low=Infinity;
  for(let i=0;i<vertices.length;i+=3)low=Math.min(low,vertices[i+1]*c-vertices[i+2]*s);
  min[n]=-low;
 }
 // max on adjacent samples + conservative curvature allowance, <=2 mm.
 return function soleHeight(pitch){const t=Math.max(0,Math.min(steps,(pitch+maxPitch)/(2*maxPitch)*steps)),a=Math.floor(t),b=Math.min(steps,a+1);return min[a]+(min[b]-min[a])*(t-a)+.001;};
}
export function citizenBodyBlocksStep(from,to,actors,radius=.64){
 for(const a of actors??[]){
  if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.z))continue;
  const r=radius+(a.kind==="teacher"?.05:0),before=Math.hypot(from.x-a.x,from.z-a.z),after=Math.hypot(to.x-a.x,to.z-a.z);
  // Allow recovery from overlap, but never deeper penetration; no teleport.
  if(after<r&&after<before-1e-6)return true;
 }
 return false;
}
