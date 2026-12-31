// Bounded original cinematic composition for the existing tabletop spell
// diorama. Same single gameplay camera and the same aspect-aware projection.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function magicReviewComposition(blend,aspect,reducedMotion=false,reactionFocus=0){
 const b=reducedMotion?0:clamp(Number.isFinite(blend)?blend:0,0,1);
 const a=clamp(Number.isFinite(aspect)?aspect:1,.12,5),focus=reducedMotion?0:clamp(Number.isFinite(reactionFocus)?reactionFocus:0,0,1),wide=clamp((a-.5)/1.28,0,1);
 // Wide view -> closer inspection of the target -> wide view. A short,
 // smooth arc, modest pan and no abrupt field-of-view change.
 return {alpha:Math.PI/2-.30+.14*b,beta:1.06-.06*b,radius:6,
  targetX:-.04+.10*b+.15*focus*wide,targetY:.78+.06*b+.035*focus,halfHeight:Math.max(1.58-.13*b-.10*focus*wide,(1.63+.11*b+.13*focus)/a)};
}
