// Bounded original cinematic composition for the existing tabletop spell
// diorama. Same single gameplay camera and the same aspect-aware projection.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function magicReviewComposition(blend,aspect,reducedMotion=false){
 const b=reducedMotion?0:clamp(Number.isFinite(blend)?blend:0,0,1);
 const a=clamp(Number.isFinite(aspect)?aspect:1,.12,5);
 // Wide view -> closer inspection of the target -> wide view. A short,
 // smooth arc, modest pan and no abrupt field-of-view change.
 return {alpha:Math.PI/2-.30+.14*b,beta:1.06-.06*b,radius:6,
  targetX:.03+.16*b,targetY:.76+.06*b,halfHeight:Math.max(1.52-.17*b,(1.58+.16*b)/a)};
}
