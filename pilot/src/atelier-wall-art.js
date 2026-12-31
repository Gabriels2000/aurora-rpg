// Original silent rhythm and runic-study ornament. No playable score, no
// spell/symbol unlock and no additional furniture footprint. All wall-facing
// parts stay inside the existing 0.34m collision buffer.
export const ATELIER_ID="atelie_de_runas_e_artes";
const inks=["#294C58","#5A3B50","#3E5D57"];
const F=Object.freeze;
function wall(r,name){
 const north=name==="north",west=name==="west";
 return {name,span:west?r.maxZ-r.minZ:r.maxX-r.minX,at(u,v){
  if(west)return{x:r.minX+v,z:r.z-u,ry:Math.PI/2};
  return{x:r.x+(north?u:-u),z:(north?r.minZ:r.maxZ)+(north?v:-v),ry:north?0:Math.PI};
 }};
}
export function atelierWallParts(room){
 if(!room||room.id!==ATELIER_ID||room.locked)return [];
 const groups=[];
 function group(w,name,range,origin,draw){
  const parts=[];
  const box=(mat,hex,u,y,v,width,h,d,rz=0)=>{
   const p=w.at(origin+u,v);
   parts.push(F({shape:"box",mat,hex,x:p.x,y,z:p.z,w:width,h,d,ry:p.ry,rz}));
  };
  const face=(mat,hex,u,y,v,width,h,rz=0)=>{
   const p=w.at(origin+u,v);parts.push(F({shape:"face",mat,hex,x:p.x,y,z:p.z,w:width,h,d:.009,ry:p.ry,rz}));
  };
  draw({box,face});
  groups.push(F({id:name,wall:w.name,range,parts:F(parts)}));
 }
 // Shallow illuminated-manuscript reliefs and book spines on low wall:
 // no ledge extends further than the wall's existing player clearance.
 for(const name of ["west","south"]){
  const w=wall(room,name);
  for(const [index,t] of [-.31,.31].entries()){
   group(w,"atelier-score-archive-"+name+"-"+index,"low",w.span*t,({box,face})=>{
    box("wood","#654C3A",0,.86,.199,2.65,1.24,.061);
    box("dark","#283A45",0,.86,.238,2.40,1.06,.020);
    for(const u of [-1.19,1.19])box("wood","#644D39",u,.86,.248,.085,1.10,.075);
    for(const y of [.36,.90,1.40])box("wood","#644D39",0,y,.251,2.54,.09,.073);
    // Six book spine groups, two stacks of scrolls and deliberately
    // abstract illuminated lines. No recognizable musical material.
    const mats=["wine","cloth","leaf","ivory","brass"];
    for(let k=0;k<6;k++){
     const u=-1.05+k*.36,h=.27+(k%3)*.045;
     box(mats[(k+index)%mats.length],"#80594C",u,.44+h/2,.265,.25,h,.044);
     face("ivory","#B9A784",u,.50,.291,.17,.028);
    }
    for(const u of [-.68,.68]){
     face("ivory","#B9A784",u,1.15,.276,.90,.37);
     for(let k=0;k<3;k++)face("dark","#37474F",u,1.23-k*.075,.289,.72,.014);
     face("brass","#C29A60",u,1.31,.289,.55,.028);
    }
   });
  }
 }
 // Upper wall panelling seen only in the existing near-camera vault.
 // Three wall faces, two broad ornamental bays per face; each composition
 // carries deliberate relief, colored material fields and warm trim.
 for(const name of ["west","south","north"]){
  const w=wall(room,name);
  group(w,"atelier-cantaria-frieze-"+name,"upper",0,({box})=>{
   box("stone","#94A29B",0,1.76,.225,w.span-.2,.17,.115);
   box("dark","#384B59",0,1.93,.222,w.span-.2,.105,.115);
   box("wood","#6F5141",0,3.35,.213,w.span-.2,.155,.10);
   box("brass","#B9955C",0,3.46,.25,w.span-.2,.045,.07);
   for(let i=0;i<3;i++){
    const u=(i-1)*w.span*.43;
    box("stone","#81918C",u,2.65,.224,.29,1.35,.11);
    box("warm","#A6AB9D",u,3.24,.249,.41,.13,.12);
    box("dark","#435C60",u,2.075,.249,.38,.11,.12);
   }
  });
  for(const [index,t] of [-.28,.28].entries()){
   group(w,"atelier-rhythm-relief-"+name+"-"+index,"upper",w.span*t,({box,face})=>{
    box("wood","#6C4938",0,2.62,.203,2.63,1.10,.060);
    box("dark","#293C48",0,2.62,.242,2.47,.94,.045);
    box("cloth",inks[(index+(name==="west"?1:name==="south"?2:0))%3],0,2.62,.273,2.32,.79,.025);
    // Repeating miniature panels, non-musical schematic rhythm motif.
    for(const u of [-.82,0,.82]){
     face("brass","#D4AA68",u,2.62,.298,.52,.57);
     face("dark","#344E5B",u,2.62,.310,.44,.48);
     face("ivory","#C9BE9E",u,2.62,.319,.23,.23,Math.PI/4);
     face("brass","#C69B5B",u,2.62,.328,.038,.37);
    }
    for(const u of [-1.13,1.13])face("wood","#855F43",u,2.62,.29,.045,.85);
    box("brass","#E2BA79",0,3.10,.26,2.54,.042,.060);
    box("brass","#B9905A",0,2.15,.26,2.54,.042,.060);
   });
  }
 }
 return F(groups);
}
