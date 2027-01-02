// Honest explicit profiles. Emergency scale is reserved for the software
// compatibility benchmark; GPU/unknown hardware retains the low preset floor.
export const QUALITY_DPR=Object.freeze({low:.65,balanced:1,high:1.25});
export function resolveRenderPolicy({mode="auto",mobile=false,software=false,integrated=false,unknown=false,downgraded=false,emergency=false,deviceDpr=1}={}){
 const automatic=mode==="auto";
 const preset=automatic?(software||integrated||(!mobile&&unknown)||downgraded?"low":"balanced"):(Object.hasOwn(QUALITY_DPR,mode)?mode:"balanced");
 const caps=mobile?{low:.78,balanced:.92,high:1.25}:QUALITY_DPR;
 const softwareFallback=automatic&&software;
 const cap=softwareFallback?(emergency?.15:.25):automatic&&integrated&&preset==="low"?.65:caps[preset];
 return {preset,effectiveDpr:Math.min(Number.isFinite(deviceDpr)&&deviceDpr>0?deviceDpr:1,cap),softwareFallback,emergency:softwareFallback&&emergency,requested:mode};
}
