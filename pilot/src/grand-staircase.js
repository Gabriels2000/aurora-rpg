// One deterministic heightfield for the existing twin 13-tread stair flights.
// No rigid bodies, vertical save coordinates or new permissions. Existing
// walkway X/Z remains authoritative; only formerly solid stair interiors open.
export const GRAND_STAIR=Object.freeze({centers:Object.freeze([-7.7,7.7]),start:-49.45,run:.43,rise:.22,steps:13,landingZ:-55.35,landingHeight:2.86,front:-49.15,back:-55.85,railInner:1.88,railOuter:2.55});
const S=GRAND_STAIR;
const box=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
// Same old footprint; side balustrades remain solid through the full height.
// Their expanded radius still prevents entry or falling off the flight sides.
export const staircaseObstacles=Object.freeze(S.centers.flatMap(cx=>[
  box(cx-S.railOuter,cx-S.railInner,S.back,S.front),
  box(cx+S.railInner,cx+S.railOuter,S.back,S.front)
]));
export const staircaseLandings=Object.freeze(S.centers.map((x,i)=>Object.freeze({
  id:i?"grand-stair-east-landing":"grand-stair-west-landing",label:"Patamar · Subir ao 2º nível",kind:"grand-stair-landing",destination:"academic-floor-2",x,z:S.landingZ,radius:.85
})));
export function stairFlightAt(x,z){
  if(z>S.start+S.run||z<S.back||!Number.isFinite(x)||!Number.isFinite(z))return null;
  return S.centers.find(cx=>Math.abs(x-cx)<S.railInner)??null;
}
export function grandStairHeight(x,z){
  if(stairFlightAt(x,z)===null)return 0;
  // Continuous interpolation near the visible step risers; no movement jumps.
  // At each central tread the exact top height agrees with the baked geometry.
  return Math.max(0,Math.min(S.landingHeight,(S.start+S.run-z)*S.rise/S.run));
}
export function grandStairLandingAvailable(actor,x,z){
  return staircaseLandings.some(a=>a.id===actor?.id&&Math.hypot(x-a.x,z-a.z)<=a.radius&&grandStairHeight(x,z)>=S.landingHeight-.12);
}
export const grandStairReturn=Object.freeze({x:S.centers[0],z:S.landingZ});
