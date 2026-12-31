// Original local painted texture for the portal, not a downloaded asset.
// Four cells with replicated 4px gutters: untouched white, cedar, stone,
// bronze. The neutral cell protects every unrelated piece of the old batch.
export const THRESHOLD_ATLAS_SIZE=256;
const clamp=v=>Math.max(0,Math.min(1,v)),fract=v=>v-Math.floor(v);
const cells={neutral:[0,0],wood:[1,0],stone:[0,1],metal:[1,1]};
const ridge=(v,w)=>Math.max(0,1-Math.abs(v)/w);
export function thresholdUV(kind,u=.5,v=.5){
 const c=cells[kind];if(!c)throw Error("Unknown threshold atlas cell");
 return [(c[0]*128+4+clamp(u)*119)/256,(c[1]*128+4+clamp(v)*119)/256];
}
export function thresholdSample(kind,u,v){
 if(kind==="neutral")return [255,255,255];
 let tone=1;
 const wave=Math.sin(Math.PI*2*(v*.8+u*.4));
 const fine=.5+.5*Math.sin(Math.PI*2*(u*42+v*21+.2*wave));
 if(kind==="wood"){
  // Elongated grain curls, age-darkened channels and one knot per plaque.
  const flow=u+.018*Math.sin(v*18)+.009*Math.sin(v*39+u*9);
  const line=ridge(Math.sin(Math.PI*2*(flow*6.5+v*.095)),.34);
  const age=.5+.5*Math.sin(Math.PI*2*(flow*2.4+.12*Math.sin(v*7)));
  const knot=Math.sqrt(((u-.35)*1.9)**2+((v-.53)*.48)**2);
  const knotRing=ridge(Math.sin(knot*83),.33)*Math.max(0,1-knot/.26);
  tone=.94-.25*line-.18*knotRing-.035*fine-.075*age;
 }else if(kind==="stone"){
  // Hand-painted mottled limestone: curled veins, grain and small chips.
  const veins=ridge(Math.sin(Math.PI*2*(u*2.1+v*3.3+.28*Math.sin(v*13)+.12*Math.sin(u*21))),.155);
  const cloud=.5+.5*Math.sin(12*u+8*v)*Math.cos(17*v-4*u);
  const pores=ridge(Math.sin(Math.PI*2*(u*17+v*23)),.16)*ridge(Math.cos(Math.PI*2*(u*19-v*11)),.21);
  tone=.86+.12*cloud-.16*veins-.10*pores-.025*fine;
 }else{
  const rub=.5+.5*Math.sin(Math.PI*2*(u*3+v*.4));tone=.82+.15*rub-.11*ridge(Math.sin(v*59+u*8),.24)-.04*fine;
 }
 const c=Math.round(255*Math.max(.46,Math.min(1,tone)));
 return kind==="wood"?[c,Math.round(c*.98),Math.round(c*.94)]:[c,c,c];
}
export function thresholdAtlasBytes(){
 const bytes=new Uint8Array(256*256*4),order=["neutral","wood","stone","metal"];
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const kind=order[Math.floor(x/128)+Math.floor(y/128)*2],i=(y*256+x)*4;
  const c=thresholdSample(kind,clamp((x%128-4)/119),clamp((y%128-4)/119));
  bytes.set([...c,255],i);
 }
 return bytes;
}
