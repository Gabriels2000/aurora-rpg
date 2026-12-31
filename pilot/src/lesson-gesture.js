import {DEFENSE_DISSIPATIO_GESTURE} from "./defense-dissipatio-foundation.js";
import {runicPracticeRune,RUNIC_LESSON_IDS} from "./runic-continuation-lessons.js";
// Original Aurora classroom symbols. Normalized board coordinates; these
// didactic traces are not spell unlocks and do not modify world state.
const define=(id,action,labels,waypoints,guide,curve=null)=>Object.freeze({
 id,action,labels:Object.freeze(labels),points:Object.freeze((curve||waypoints).map(p=>Object.freeze(p))),
 waypoints:Object.freeze(waypoints.map(p=>Object.freeze(p))),guide,
});
const curve=(a,b,c,steps=24)=>Array.from({length:steps+1},(_,i)=>{
 const t=i/steps,u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];
});
const refectioPoints=[[.18,.25],[.18,.70],[.42,.70],[.42,.36],[.67,.36],[.67,.70],[.85,.70]];
const custodiaPoints=[[.50,.82],[.22,.58],[.22,.25],[.50,.13],[.78,.25],[.78,.58],[.50,.82]];
const sphaeraPoints=[[.17,.53],[.29,.24],[.50,.15],[.72,.25],[.85,.53],[.70,.78],[.51,.87],[.28,.77],[.17,.53]];
const aerisPoints=[[.18,.70],[.37,.49],[.47,.18],[.58,.49],[.83,.70]];
const flammaPoints=[[.16,.72],[.41,.25],[.61,.62],[.83,.40]];
const supplemental={};
for(const id of RUNIC_LESSON_IDS){const rune=runicPracticeRune(id);for(const stage of [3,4,7])for(const [step,[x1,y1,x2,y2]] of rune.strokes.entries()){
 const a=[.5+x1*1.36,.5+y1*1.36],b=[.5+x2*1.36,.5+y2*1.36],name="rune-"+rune.id+"-"+stage+"-"+step;
 supplemental[name]=define(name,"trace-"+step,["I","F"],[a,b],stage===3);
}}
for(const stage of [3,4,7]){
 const name="transfig-stability-"+stage;
 supplemental[name]=define(name,"apply",["A","B","C","D","E"],[[.22,.74],[.22,.30],[.50,.16],[.78,.30],[.78,.74]],stage===3);
}
for(const stage of [3,4]){
 const name="transfig-pigment-"+stage;
 supplemental[name]=define(name,"apply",["A","B","C","D"],[[.18,.72],[.42,.24],[.64,.66],[.84,.32]],stage===3);
}
for(const stage of [3,4]){
 const name="transfig-paper-"+stage;
 supplemental[name]=define(name,"apply",["A","B","C","D","E"],[[.18,.72],[.36,.48],[.50,.20],[.64,.48],[.82,.72]],stage===3);
}
for(const stage of [3,4]){
 const name="transfig-token-"+stage,scale="transfig-scale-"+stage;
 supplemental[name]=define(name,"apply",["1","2","3","4","5","6","1"],[[.50,.16],[.77,.34],[.77,.66],[.50,.84],[.23,.66],[.23,.34],[.50,.16]],stage===3);
 supplemental[scale]=define(scale,"apply",["A","B","C","D","E"],[[.18,.20],[.38,.41],[.50,.52],[.62,.63],[.84,.85]],stage===3);
}
// Different original hand traces for reversal, completion and safe
// selection (not new spells or globally castable abilities).
const transfigLater={10:[[.18,.24],[.42,.48],[.50,.74],[.58,.48],[.82,.24]],11:[[.16,.66],[.34,.25],[.56,.22],[.82,.66]],12:[[.20,.28],[.80,.28],[.80,.72],[.20,.72]],13:[[.18,.68],[.28,.38],[.49,.18],[.71,.38],[.82,.68]],14:[[.18,.25],[.32,.65],[.50,.25],[.68,.65],[.82,.25]],15:[[.22,.70],[.35,.50],[.50,.32],[.65,.50],[.78,.70]],16:[[.22,.25],[.22,.70],[.78,.70],[.78,.25]],17:[[.18,.50],[.34,.25],[.66,.25],[.82,.50],[.66,.75],[.34,.75],[.18,.50]],18:[[.22,.25],[.78,.25],[.50,.74],[.22,.25]],19:[[.18,.65],[.42,.34],[.50,.18],[.58,.34],[.82,.65]],20:[[.18,.50],[.33,.26],[.52,.52],[.66,.74],[.82,.50]],21:[[.18,.30],[.36,.65],[.51,.45],[.68,.22],[.82,.58]],22:[[.16,.55],[.31,.27],[.51,.69],[.67,.34],[.83,.53]],23:[[.24,.76],[.24,.42],[.50,.18],[.76,.42],[.76,.76]],24:[[.15,.50],[.31,.33],[.50,.50],[.69,.67],[.85,.50]],25:[[.16,.34],[.36,.34],[.48,.68],[.63,.68],[.85,.34]],26:[[.18,.75],[.30,.45],[.50,.31],[.70,.45],[.82,.75]],27:[[.17,.22],[.40,.22],[.40,.73],[.61,.73],[.84,.40]],28:[[.18,.58],[.32,.26],[.51,.50],[.70,.74],[.82,.44]]};
for(const [number,points] of Object.entries(transfigLater))for(const stage of [3,4]){
 const name="transfig-"+number+"-"+stage;supplemental[name]=define(name,"apply",points.map((_,i)=>String(i+1)),points,stage===3);
}
for(const stage of [3,4,7]){
 const name="dissipatio-minor-"+stage;
 supplemental[name]=define(name,"apply",["A","B","C","D","E","F"],DEFENSE_DISSIPATIO_GESTURE,stage===3);
}
export const GESTURE_PATTERNS=Object.freeze({
 ...supplemental,
 stairs:define("stairs","finish",["A","B","C"],[[.26,.18],[.26,.76],[.81,.76]],true),
 arc:define("arc","inspect",["D","E","F"],[[.16,.69],[.50,.31],[.84,.69]],false,curve([.16,.69],[.50,-.07],[.84,.69])),
 turns:define("turns","compare",["G","H","I","J"],[[.13,.68],[.36,.23],[.61,.66],[.86,.20]],false),
 "flamma-guide":define("flamma-guide","apply",["A","B","C","D"],flammaPoints,true),
 "flamma-solo":define("flamma-solo","apply",["A","B","C","D"],flammaPoints,false),
 "aeris-guide":define("aeris-guide","apply",["A","B","C","D","E"],aerisPoints,true),
 "aeris-solo":define("aeris-solo","apply",["A","B","C","D","E"],aerisPoints,false),
 "sphaera-guide":define("sphaera-guide","apply",["1","2","3","4","5","6","7","8","1"],sphaeraPoints,true),
 "sphaera-solo":define("sphaera-solo","apply",["1","2","3","4","5","6","7","8","1"],sphaeraPoints,false),
 "custodia-guide":define("custodia-guide","apply",["A","B","C","D","E","F","A"],custodiaPoints,true),
 "custodia-solo":define("custodia-solo","apply",["A","B","C","D","E","F","A"],custodiaPoints,false),
 "refectio-guide":define("refectio-guide","apply",["A","B","C","D","E","F","G"],refectioPoints,true),
 "refectio-solo":define("refectio-solo","apply",["A","B","C","D","E","F","G"],refectioPoints,false)
});
const byStage=Object.freeze({3:GESTURE_PATTERNS.stairs,4:GESTURE_PATTERNS.arc,7:GESTURE_PATTERNS.turns});
// One consistent original wand gesture for Flamma, with guide removed in
// the two independent repetitions. No physical heating recipe is taught.
const flammaStages=Object.freeze({3:GESTURE_PATTERNS["flamma-guide"],4:GESTURE_PATTERNS["flamma-solo"],7:GESTURE_PATTERNS["flamma-solo"]});
const aerisStages=Object.freeze({3:GESTURE_PATTERNS["aeris-guide"],4:GESTURE_PATTERNS["aeris-solo"],7:GESTURE_PATTERNS["aeris-solo"]});
const sphaeraStages=Object.freeze({3:GESTURE_PATTERNS["sphaera-guide"],4:GESTURE_PATTERNS["sphaera-solo"],7:GESTURE_PATTERNS["sphaera-solo"]});
const custodiaStages=Object.freeze({3:GESTURE_PATTERNS["custodia-guide"],4:GESTURE_PATTERNS["custodia-solo"],7:GESTURE_PATTERNS["custodia-solo"]});
const refectioStages=Object.freeze({3:GESTURE_PATTERNS["refectio-guide"],4:GESTURE_PATTERNS["refectio-solo"],7:GESTURE_PATTERNS["refectio-solo"]});
export const gesturePatternForStage=(lessonId,stage)=>lessonId==="y1_magia_05"?byStage[stage]:lessonId==="y1_magia_11"?flammaStages[stage]:lessonId==="y1_magia_12"?aerisStages[stage]:lessonId==="y1_magia_13"?sphaeraStages[stage]:lessonId==="y1_magia_14"?custodiaStages[stage]:lessonId==="y1_magia_15"?refectioStages[stage]:null;
export function lessonGesture(lessonId,stage,step,expected){
 // Exact canonical inscription segments. Each stroke has its own endpoints;
 // discontinuous glyphs do not acquire artificial connecting lines.
 const rune=runicPracticeRune(lessonId);
 if(rune&&[3,4,7].includes(stage)&&expected==="trace-"+step&&rune.strokes[step]){
  return GESTURE_PATTERNS["rune-"+rune.id+"-"+stage+"-"+step];
 }
 if(/^y1_transfiguracao_(10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28)$/.test(lessonId)&&[3,4].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["transfig-"+lessonId.slice(-2)+"-"+stage];
 if(lessonId==="y1_transfiguracao_08"&&[3,4].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["transfig-token-"+stage];
 if(lessonId==="y1_transfiguracao_09"&&[3,4].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["transfig-scale-"+stage];
 if(lessonId==="y1_transfiguracao_07"&&[3,4].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["transfig-paper-"+stage];
 if(lessonId==="y1_transfiguracao_06"&&[3,4].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["transfig-pigment-"+stage];
 if(lessonId==="y1_transfiguracao_05"&&[3,4,7].includes(stage)&&expected==="apply"){
  return GESTURE_PATTERNS["transfig-stability-"+stage];
 }
 if(lessonId==="y1_defesa_mistica_10"&&[3,4,7].includes(stage)&&expected==="apply")return GESTURE_PATTERNS["dissipatio-minor-"+stage];
 const pattern=gesturePatternForStage(lessonId,stage);
 return pattern&&pattern.action===expected?pattern:null;
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*.6);
function measure(points){
 const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+distance(points[i],points[i-1]));
 return {cumulative,length:cumulative.at(-1)};
}
function resample(points,m,n=56){
 let i=1;return Array.from({length:n},(_,k)=>{
  const wanted=m.length*k/(n-1);
  while(i<points.length-1&&m.cumulative[i]<wanted)i++;
  const a=points[i-1],b=points[i],span=m.cumulative[i]-m.cumulative[i-1];
  const t=span?Math.max(0,Math.min(1,(wanted-m.cumulative[i-1])/span)):0;
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 });
}
const fail=(reason,score=0)=>({ok:false,score,reason});
export function evaluateLessonGesture(pattern,points){
 if(!pattern||!Array.isArray(points)||points.length<4||points.length>768||points.some(p=>!Array.isArray(p)||p.length!==2||p.some(a=>typeof a!=="number"||!Number.isFinite(a)||a<0||a>1)))return fail("Desenhe um traço contínuo na placa.");
 // A pair of endpoints repeated as four samples is not a traced stroke,
 // particularly for the newly supported straight runic segments.
 const distinct=[];for(const p of points)if(!distinct.some(q=>distance(p,q)<.002))distinct.push(p);
 if(distinct.length<4)return fail("Percorra o segmento com um movimento contínuo, sem saltar diretamente ao ponto final.");
 const expected=pattern.points,input=measure(points),target=measure(expected),ratio=input.length/target.length;
 const endpoint=Math.max(distance(points[0],expected[0]),distance(points.at(-1),expected.at(-1)));
 const reference=resample(expected,target),errors=resample(points,input).map((p,i)=>distance(p,reference[i]));
 const mean=errors.reduce((n,v)=>n+v,0)/errors.length,peak=Math.max(...errors);
 const score=Math.max(0,Math.round(100*(1-(mean*3+peak*.65+endpoint*.75+Math.abs(1-ratio)*.18))));
 if(endpoint>(pattern.guide?.105:.084))return fail("Observe o ponto inicial e o ponto final do modelo.",score);
 if(ratio<.73||ratio>1.32)return fail("O percurso ficou curto ou longo demais; preserve a forma.",score);
 if(mean>(pattern.guide?.065:.052)||peak>(pattern.guide?.13:.108))return fail("O traço se afastou do modelo. Repita com calma, respeitando a ordem.",score);
 return {ok:true,score,reason:"Traçado conferido: forma e direção corretas."};
}
