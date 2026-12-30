// Local coordinates stay within the existing solid footprints. The audit
// and mesh builder consume the same list, including multi-part objects.
export function courtCollection(p){
 const out=[];
 function put(kind,u,v){
  out.push({kind,x:p.x+u,z:p.z+v});
 }
 switch(p.type){
 case "workbench":
  for(let i=0;i<3;i++)put(["ocre","anil","carmim"][i],-.38+i*.24,.25);
  put("pincel",.51,.04);
  put("régua",-.56,-.21);
  break;
 case "bed":case "grove":
  for(let i=0;i<9;i++){
   const t=i+Math.abs(Math.round(p.x));
   put(["rocha","flor","samambaia"][t%3],(i-4)*.49,.28*Math.sin(t*2.3));
  }
  break;
 case "monolith":
  for(const s of [-1,1])put("votiva",s*.71,.73);
  break;
 case "bench":
  put("livro",Math.sign(p.x)*.91,-.06);
  break;
 }
 return out;
}
export function drawCollection(p,{box,cyl,shrub,relief}){
 for(const {kind,x,z} of courtCollection(p)){
  const a=Math.sin(x*7+z);
  switch(kind){
  case "rocha":shrub(x,.59,z,.21,"stoneWarm",.66,1,.84);break;
  case "flor":
   box("leaf",x,.72,z,.034,.4,.034);
   shrub(x,.93,z,.16,p.type==="grove"?"paper":"flower2",.7,1,.88);
   break;
  case "samambaia":
   for(const t of [0,1.57,3.14,4.71])relief(t<3?"leaf4":"leaf2",x,.81,z,.39,.57,a+t,"ground","leaf");
   break;
  case "livro":
   box("wood",x,.68,z,.41,.10,.30,0,a*.14);
   box("paper",x,.74,z,.37,.025,.27,0,a*.14);
   break;
  case "pincel":
   box("wood",x,1.125,z,.05,.05,.63,0,.15);
   box("gold",x+.045,1.13,z+.30,.075,.06,.105,0,.15);
   break;
  case "régua":box("gold",x,1.12,z,.08,.04,.51,0,-.25);break;
  case "votiva":
   cyl("gold",x,.94,z,.21,.29,.48,5);
   box("amber",x,1.28,z,.14,.2,.14);
   break;
  default:
   cyl("stoneWarm",x,1.18,z,.2,.15,.16,5);
   cyl({ocre:"#cc882e",anil:"#384da6",carmim:"#b72b46"}[kind],x,1.266,z,.16,.16,.014,4);
  }
 }
}
