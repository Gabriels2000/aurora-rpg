// Original physical coursework on a removable slate, separate from castle clues.
import {RESEARCH_RUNES} from "./research-data.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
export const RUNIC_WORKSHOP_IDS=Object.freeze(Array.from({length:17},(_,i)=>12+i).map(n=>"y1_caligrafia_runica_"+n));
export const RUNIC_WORKSHOP_SECTOR="academic-floor-7",RUNIC_WORKSHOP_ROOM="atelie_de_runas_e_artes";
const defs=[
 [["mor",1.36,true],["mor",1.36,false],["aer",1.36,false]],
 [["ael",.88,true],["ael",1.55,false],["syl",1.16,false]],
 [["lun",1.36,true],["aer",1.36,false],["thal",1.36,false]]
];
const phases=[3,4,7];
const originalWorkshop=defs.flatMap((items,i)=>items.map(([id,scale,guide],j)=>{
 const rune=RESEARCH_RUNES.find(r=>r.id===id),lesson=RUNIC_WORKSHOP_IDS[i],stage=phases[j];
 const patterns=rune.strokes.map(([x1,y1,x2,y2],n)=>{const points=[[.5+x1*scale,.5+y1*scale],[.5+x2*scale,.5+y2*scale]];return Object.freeze({id:lesson+"-"+stage+"-"+n,action:"trace",heading:"Runehart · "+rune.name,labels:["I","F"],points,waypoints:points,guide,instruction:"Trace o segmento "+(n+1)+"/"+rune.strokes.length+". Preserve comprimento, extremidades e sentido."});});
 return Object.freeze({lesson,stage,rune:id,name:rune.name,meaning:rune.meaning,scale,guide,patterns:Object.freeze(patterns)});
}));
// S2 multi-sign slates retain the original nine entries and their indices
// (the semester-one examination references indices 1, 4, 8).
const glyph=(id,cx,scale,mode="intact")=>Object.freeze({id,cx,scale,mode});
const pair=(a,b,scale=.64)=>[glyph(a,.27,scale),glyph(b,.73,scale)];
const trio=(a,b,c)=>[glyph(a,.18,.42),glyph(b,.5,.42),glyph(c,.82,.42)];
const sample=(id,mode="intact")=>[glyph(id,.27,.64,mode)];
const copy=id=>[glyph(id,.73,.64)];
const quartet=(a,b,c,d)=>[glyph(a,.125,.36),glyph(b,.375,.36),glyph(c,.625,.36),glyph(d,.875,.36)];
const laterDefs=[
 [pair("ael","vor"),pair("syl","aer"),trio("thal","ael","mor")],
 [pair("thal","nym"),pair("ael","vor"),pair("lun","sol")],
 [trio("ael","aer","vor"),trio("nym","thal","mor"),trio("ignis","syl","lun")],
 [copy("sol"),copy("mor"),copy("ignis")],
 [copy("aer"),copy("lun"),copy("vor")],
 [copy("syl"),copy("thal"),copy("mor")],
 [[glyph("lun",.5,1.55)],[glyph("vor",.5,.82)],[glyph("nym",.5,1.12)]],
 [pair("ignis","ael"),copy("thal"),pair("aer","mor")],
 [trio("vor","mor","lun"),pair("syl","sol"),trio("ael","nym","thal")],
 [copy("aer"),copy("mor"),copy("sol")],
 [[glyph("ael",.5,.92)],[glyph("vor",.5,.92)],pair("syl","nym")],
 [copy("lun"),pair("aer","thal"),copy("ignis")],
 [trio("ael","lun","mor"),trio("vor","syl","nym"),quartet("thal","ignis","sol","aer")],
 [pair("ael","vor"),trio("thal","nym","syl"),trio("mor","lun","sol")]
];
const phaseReferences=[
 [null,null,null],[null,null,null],[null,null,null],
 [sample("sol"),sample("mor"),sample("ignis")],
 [sample("aer","mirror"),sample("lun","mirror"),sample("vor","mirror")],
 [sample("syl","fragment"),sample("thal","fragment"),sample("mor","fragment")],
 [null,null,null],[null,sample("thal"),null],[null,null,null],
 [sample("aer","mirror"),sample("mor","fragment"),sample("sol")],
 [null,null,null],[sample("lun"),null,sample("ignis","fragment")],
 [null,null,null],[null,null,null]
];
function pointsFor(g,stroke){const [x1,y1,x2,y2]=stroke,sign=g.mode==="mirror"?-1:1;return [[g.cx+x1*g.scale*sign,.5+y1*g.scale],[g.cx+x2*g.scale*sign,.5+y2*g.scale]];}
const glyphName=g=>RESEARCH_RUNES.find(r=>r.id===g.id).name;
const finishSurfaces=["calibration","supervised","independent","diagnostic","marker","ledger","review","final"];
const laterWorkshop=laterDefs.flatMap((entries,i)=>entries.map((glyphs,j)=>{
 const lesson=RUNIC_WORKSHOP_IDS[i+3],stage=phases[j],guide=j===0,name=glyphs.map(glyphName).join(" · "),refs=phaseReferences[i][j]??[];
 const patterns=glyphs.flatMap((g,k)=>RESEARCH_RUNES.find(r=>r.id===g.id).strokes.map((stroke,n)=>{const points=pointsFor(g,stroke);return Object.freeze({id:lesson+"-"+stage+"-"+k+"-"+n,rune:g.id,glyph:k,stroke:n,action:"trace",heading:"Runehart · "+name,labels:["I","F"],points,waypoints:points,guide,instruction:"Trace "+glyphName(g)+" · segmento "+(n+1)+". Preserve a posição no grupo, a orientação e as extremidades."});}));
 const references=refs.flatMap(g=>{const rune=RESEARCH_RUNES.find(r=>r.id===g.id),strokes=g.mode==="fragment"?rune.strokes.slice(0,2):rune.strokes;return strokes.map(stroke=>Object.freeze({points:pointsFor(g,stroke),mode:g.mode}));});
 return Object.freeze({lesson,stage,rune:glyphs.map(g=>g.id).join("+"),name,meaning:glyphs.map(g=>RESEARCH_RUNES.find(r=>r.id===g.id).meaning).join(" · "),scale:glyphs[0].scale,guide,...(i>=6?{surface:finishSurfaces[i-6]}:{}),glyphs:Object.freeze(glyphs),references:Object.freeze(references),patterns:Object.freeze(patterns)});
}));
export const RUNIC_WORKSHOP=Object.freeze([...originalWorkshop,...laterWorkshop]);
const stage=(records,id)=>records?.[id]?.stage??0;
const empty=()=>({version:1,steps:Array(9).fill(0)});
export function validRunicWorkshop(record,records={}){
 if(record===undefined)return RUNIC_WORKSHOP.every(s=>stage(records,s.lesson)<=s.stage);
 if(!record||Array.isArray(record)||Object.keys(record).length!==2||record.version!==1||!Array.isArray(record.steps)||![9,27,RUNIC_WORKSHOP.length].includes(record.steps.length))return false;
 for(const [i,s] of RUNIC_WORKSHOP.entries()){const n=i<record.steps.length?record.steps[i]:0,total=s.patterns.length,current=stage(records,s.lesson);
  if(!Number.isInteger(n)||n<0||n>total||current>s.stage&&n!==total||n>0&&(current<s.stage||i>0&&record.steps[i-1]!==RUNIC_WORKSHOP[i-1].patterns.length||stage(records,"y1_caligrafia_runica_11")!==8))return false;}
 return record.steps.some(n=>n>0);
}
export function recoverRunicWorkshop(progress){
 const {runicWorkshop:old,...rest}=progress,records={...rest.records},record=empty();
 if([27,RUNIC_WORKSHOP.length].includes(old?.steps?.length))record.steps=Array(old.steps.length).fill(0);
 for(const [i,s] of RUNIC_WORKSHOP.entries()){
  const r=records[s.lesson],n=old?.steps?.[i]??0,prior=i===0?stage(records,"y1_caligrafia_runica_11")===8:record.steps[i-1]===RUNIC_WORKSHOP[i-1].patterns.length;
  if(!r||!prior||r.stage<s.stage||!Number.isInteger(n)||n<0||n>s.patterns.length||r.stage>s.stage&&n!==s.patterns.length){if(r&&r.stage>=s.stage)records[s.lesson]={stage:s.stage,step:0,mistakes:r.mistakes};if(i<record.steps.length)record.steps[i]=0;for(const id of RUNIC_WORKSHOP_IDS.slice(RUNIC_WORKSHOP_IDS.indexOf(s.lesson)+1))delete records[id];break;}
  if(i<record.steps.length)record.steps[i]=n;
 }
 return {...rest,records,...(validRunicWorkshop(record,records)?{runicWorkshop:record}:{})};
}
export function runicWorkshopView(progress,id=null){
 const r=progress?.runicWorkshop??empty(),index=RUNIC_WORKSHOP.findIndex((s,i)=>(!id||s.lesson===id)&&stage(progress?.records,s.lesson)===s.stage&&(r.steps[i]??0)<s.patterns.length);
 if(index<0)return null;
 const s=RUNIC_WORKSHOP[index],step=r.steps[index]??0,total=s.patterns.length;
 return {kind:"runic-workshop",lesson:s.lesson,stage:s.stage,index,step,total,ready:true,pattern:s.patterns[step],spec:s,objective:"Bancada de réplicas · "+s.name+" ("+s.meaning+") · segmento "+(step+1)+"/"+total+"; "+(s.guide?"guia visível.":"reprodução independente.")};
}
export function runicWorkshopDisplay(progress){
 const index=RUNIC_WORKSHOP.findIndex(s=>stage(progress?.records,s.lesson)===s.stage);
 if(index<0)return null;const spec=RUNIC_WORKSHOP[index],step=progress?.runicWorkshop?.steps?.[index]??0;
 return {spec,index,step,total:spec.patterns.length};
}
export const runicWorkshopAuthorized=(progress,events)=>validRunicWorkshop(progress?.runicWorkshop,progress?.records)&&(progress?.runicWorkshop===undefined||events?.includes("library-guidance")===true);
export function applyRunicWorkshopAction(progress,{registered=false,events=[],room,actor,position,isBlocked,points,supervised=false}={}){
 const view=runicWorkshopView(progress),fail=(message,extra={})=>({ok:false,changed:false,progress,message,...extra});
 if(!view||!registered||!supervised||room!==RUNIC_WORKSHOP_SECTOR||actor?.id!=="runic-replica-bench"||actor.roomId!==RUNIC_WORKSHOP_ROOM||!events.includes("library-guidance")||!runicWorkshopAuthorized(progress,events))return fail("Obtenha a orientação da Biblioteca e inicie a aula com Runehart.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se da bancada autorizada.");
 const n=Math.ceil(Math.hypot(position.x-actor.x,position.z-actor.z)/.12);
 for(let i=1;i<=n;i++){const t=i/n;if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return fail("O acesso à bancada está obstruído.");}
 if(points===undefined)return fail(view.objective,{gestureRequired:true,pattern:view.pattern});
 const {judged,precise}=judgeRunicStroke(view.pattern,points);
 if(!judged.ok||!precise){const r=progress.records[view.lesson];return {changed:true,ok:false,progress:{...progress,records:{...progress.records,[view.lesson]:{...r,mistakes:Math.min(9999,r.mistakes+1)}}},message:"Traço não registrado. Confira direção, extremidades e proporção. Precisão: "+judged.score+"%."};}
 const record={version:1,steps:[...(progress.runicWorkshop??empty()).steps]};if(view.index>=record.steps.length)while(record.steps.length<(view.index<27?27:RUNIC_WORKSHOP.length))record.steps.push(0);record.steps[view.index]++;
 return {changed:true,ok:true,progress:{...progress,runicWorkshop:record},view,complete:record.steps[view.index]===view.total,message:record.steps[view.index]===view.total?"Inscrição de estudo verificada. Retorne a Runehart para registrar a etapa.":"Traço verificado e gravado na ardósia. Continue no próximo segmento."};
}

export function judgeRunicStroke(pattern,points){
 const judged=evaluateLessonGesture(pattern,points),[a,b]=pattern.points;
 const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 let precise=false;
 if(judged.ok){
  const vx=b[0]-a[0],vy=b[1]-a[1],den=vx*vx+vy*vy;
  const length=Math.sqrt(den),project=p=>((p[0]-a[0])*vx+(p[1]-a[1])*vy)/den;
  // Small multi-glyph strokes require proportional tolerances, otherwise
  // a reversed short stroke could fit both absolute endpoint circles.
  const endpoint=pattern.rune?Math.min(.07,length*.23):.07,drift=pattern.rune?Math.min(.055,length*.23):.055;
  precise=project(points.at(-1))-project(points[0])>.55&&dist(points[0],a)<endpoint&&dist(points.at(-1),b)<endpoint&&points.every(p=>{const t=project(p);return t>=-.18&&t<=1.18&&dist(p,[a[0]+vx*t,a[1]+vy*t])<drift;});
 }
 return {judged,precise};
}
