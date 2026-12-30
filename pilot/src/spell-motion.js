// Pitch, sweep, wrist roll, off-hand lift and trajectory height (metres).
// Normalized animation profile only. Never determines hits or unlocks.
export const strokes=Object.freeze({
 lumen:[-.18,.05,.08,.04,.14],clarus:[.04,-.18,-.22,.09,.02],
 ventus:[-.04,.28,.31,.18,.21],motus:[.11,-.22,.14,.26,.07],
 aqua:[-.15,.18,-.28,.20,.39],flamma_minor:[-.24,-.08,.31,.06,.18],
 aeris_levitas:[-.29,.04,-.08,.31,.46],sphaera:[-.10,.21,-.19,.32,.24],
 custodia_minor:[.12,.13,.21,.38,.04],refectio_minor:[-.06,-.12,-.32,.17,.11]
});
export function castPose(bend,spell,phase,p){
 const data=strokes[spell];
 if(!data)return;
 const [pitch,sweep,roll,lift]=data;
 const t=phase==="gather"?p*.36:phase==="release"?.36+p*.34:phase==="response"||phase==="sustain"?.7+.30*p:1;
 const arc=Math.sin(Math.PI*t),turn=Math.sin(t*2*Math.PI);
 bend("spine",pitch*.35*arc,sweep*.37*turn,-sweep*.16*arc);
 bend("neck",-pitch*.26*arc,-sweep*.20*turn,0);
 bend("upper_arm.R",pitch*arc,sweep*turn,roll*.44*arc);
 bend("forearm.R",pitch*.46*turn,roll*.31*arc,sweep*.5*turn);
 bend("hand.R",pitch*.45*arc,roll*.52*turn,roll*arc);
 bend("upper_arm.L",-lift*arc,-sweep*.3*arc,-lift*.48*turn);
}
