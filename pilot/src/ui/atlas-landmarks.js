// Ink landmarks based on surveyed/implemented geometry, not extra collision
// zones. The same original arrival plan supplies pavilion coordinates.
import {sanctuaryProps} from "../sanctuary-plan.js";
import {ARRIVAL_PAVILIONS} from "../arrival-court-plan.js";
const rect=(id,x,z,w,d,kind)=>({id,minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,kind});
// Exact visible paver layout from arrival-court-extension.js; no new paths.
// These decorative marks are never used by pathfinding or hit testing.
export function arrivalAtlasLandmarks(){
 const marks=[];
 for(let z=12.72,i=0;z<17.1;z+=.80,i++)marks.push(rect("paver-east-"+i,7.58+.06*i,z,.51,.41,"paver"));
 for(let z=17.5,i=0;z<23;z+=.95,i++){const t=Math.max(0,Math.min(1,(z-17.5)/5.5)),x=7.85*(1-t),n=t<.35?1:3;for(let j=0;j<n;j++)marks.push(rect("paver-bend-"+i+"-"+j,x+(j-(n-1)/2)*1.04,z,.61,.53,"paver"));}
 for(let z=23.1,i=0;z<58;z+=1.08,i++)for(let j=-1;j<=1;j++)marks.push(rect("paver-south-"+i+"-"+j,j*1.27,z,.73,.56,"paver"));
 for(const p of ARRIVAL_PAVILIONS){
  marks.push(rect("pavilion-"+p.id,p.x,p.z,p.w,p.d,"pavilion"));
  for(let x=2.5;x<6.3;x+=.94)for(const dz of [-.42,.42])marks.push(rect("pavilion-paver-"+p.id+"-"+x+"-"+dz,Math.sign(p.x)*x,p.z+dz,.52,.38,"paver"));
 }
 // The twenty-sided terrace plinth has a 9m diameter, centered at 49.7.
 marks.push(rect("terrace-mosaic",0,49.7,9,9,"terrace"));
 return marks;
}
export const ATLAS_ARRIVAL_LANDMARKS=Object.freeze(arrivalAtlasLandmarks().map(Object.freeze));

export const ATLAS_SANCTUARY_LANDMARKS=Object.freeze(sanctuaryProps.filter(p=>['ancient-tree','founder','luminous-bed','artifact','reliquary','obelisk','instrument'].includes(p.type)).map(p=>Object.freeze({...p.bounds,id:p.id,kind:'sanctuary-'+p.type})));
