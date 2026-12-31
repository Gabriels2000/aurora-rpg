// Low-cost, original classroom enrichment. A composition is a named,
// individually positioned assembly, not an arbitrary mesh/triangle count.
// Room themes may be extended without touching access or collision logic.
export const ACADEMIC_DENSITY_THEMES=Object.freeze({
 sala_de_magia_i:{discipline:"Magia I",tone:"cloth",contrast:"wine",study:"manuscript",apparatus:"focus"},
 sala_de_demonstracoes:{discipline:"Demonstrações",tone:"wine",contrast:"cloth",study:"form-card",apparatus:"specimens"},
 sala_de_encantamentos:{discipline:"Encantamentos",tone:"leaf",contrast:"wine",study:"glyph-folio",apparatus:"inscription-dial"},
 sala_de_transfiguracao:{discipline:"Transfiguração",tone:"cloth",contrast:"leaf",study:"shape-folio",apparatus:"material-pair"},
});
const within=(r,f)=>f.x>r.minX&&f.x<r.maxX&&f.z>r.minZ&&f.z<r.maxZ;
const plane=(mat,x,y,z,w,h,rx=0,ry=0,rz=0)=>({shape:"face",mat,x,y,z,w,h,rx,ry,rz});
const solid=(mat,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>({shape:"box",mat,x,y,z,w,h,d,rz,ry,rx});

function deskArt(theme,f,index,which){
 // Existing books/boards/working models remain at the desk's center. Our
 // two study objects occupy only the rear outer corners, inside the existing
 // solid footprint; no new access requirement, actor, or lesson reward.
 const sign=which===0?-1:1,x=f.x+sign*f.w*.44,z=f.z+f.d*.33*(theme.apparatus==="specimens"&&which===1?1:-1),y=f.h+0.02;
 const narrow=f.kind==="rune",w=narrow?.17:.24,d=narrow?.28:.32;
 const p=[];
 if(which===0){
   p.push(solid(theme.tone,x,y+.036,z,w,.072,d),solid("ivory",x,y+.077,z,w*.90,.022,d*.94));
   // An open study folio, seam and etched decorative glyph (not a newly
   // learned spell). Emissive ink needs no extra light source.
   p.push(plane("dark",x,y+.090,z,.018,d*.88,Math.PI/2));
   p.push(plane("glow",x+w*.20,y+.091,z-.055,w*.26,.09,Math.PI/2,0,Math.PI/4));
   p.push(plane("brass",x-w*.20,y+.092,z+.035,w*.28,.018,Math.PI/2));
 }else{
   p.push(solid("dark",x,y+.036,z,w,.072,d));
   if(theme.apparatus==="focus"){
     // Gold focus cradles hold a little faceted arcane crystal.
     p.push(solid("brass",x,y+.12,z,.075,.12,.075));
     p.push(solid(index%2?"leaf":"glow",x,y+.22,z,.14,.14,.14,Math.PI/4,Math.PI/4));
   }else if(theme.apparatus==="specimens"||theme.apparatus==="material-pair"){
     // Contrasting inert forms, deliberately not the actionable models.
     p.push(solid("wood",x-.047,y+.13,z+.075,.065,.11,.11));
     p.push(solid(theme.contrast,x+.047,y+.16,z-.06,.075,.16,.10,Math.PI/4));
   }else{
     // Original motif dial and stylus on an engraving desk.
     p.push(solid("brass",x,y+.13,z,.125,.095,.125,0,Math.PI/4));
     p.push(plane("glow",x,y+.179,z,.066,.066,Math.PI/2,0,Math.PI/4));
   }
   p.push(plane("ivory",x,y+.08,z+.118,w*.66,.042,Math.PI/2));
 }
 return {id:`desk-${index+1}-${which===0?theme.study:theme.apparatus}`,anchor:{x,z,source:f.kind,fixture:f},parts:p};
}
function catalogue(room,theme,slot){
 // Two long cantilever shelving tracks bolted to the outside classroom
 // wall. All geometry stays inside the existing wall+player clearance.
 // Spine color/order is distinct, but the geometry/material kit is shared.
 const direction=room.side<0?1:-1,wall=direction>0?room.minX:room.maxX;
 const x=wall+direction*.28,z=room.z+slot*3.1,span=4.55,y=.80;
 const p=[solid("wood",x,y,z,.22,.12,span),solid("brass",x+direction*.075,y-.095,z,.15,.07,span)];
 for(const side of [-1,1])p.push(solid("wood",x,y+.27,z+side*(span/2-.055),.22,.56,.11));
 const tones=[theme.tone,theme.contrast,"wood","wine","leaf"],books=9;
 for(let i=0;i<books;i++){
   const zz=z-span*.43+i*span*.86/(books-1),height=.25+.035*((i+slot+5)%4),bookTone=tones[(i+slot+5)%tones.length];
   // Real book bodies, fixed to the shelf. Spines face the room.
   p.push(solid(bookTone,x,y+.06+height/2,zz,.18,height,.32));
   if(i%3===0)p.push(plane("brass",x+direction*.094,y+.14,zz,.23,.035,0,direction>0?Math.PI/2:-Math.PI/2));
 }
 return {id:`catalogue-wall-${slot<0?"north":"south"}`,parts:p,books,slot,anchor:{wall,direction}};
}
function framed(room,theme,index){
 // Hanging classroom study diagrams never obstruct doors or paths. Draw
 // the large face as planes instead of a stack of unseen opaque boxes.
 const direction=room.side<0?1:-1,wall=direction>0?room.minX:room.maxX;
 const x=wall+direction*.25,z=room.z+(index?5.94:-5.94),y=.79,ry=direction>0?Math.PI/2:-Math.PI/2;
 const p=[solid("wood",x,y,z,.10,1.08,.86),plane(theme.tone,x+direction*.058,y,z,.70,.91,0,ry)];
 // Each pair reads as a study in two stages. Keep the four ink planes.
 const ink=(mat,dy,w,h,angle=0,dz=0)=>p.push(plane(mat,x+direction*(.058+.002*p.length),y+dy,z+dz,w,h,0,ry,angle));
 const sign=index?1:-1;
 switch(theme.apparatus){
  case "focus":
   ink("brass",.08,.52,.52,Math.PI/4);
   ink(theme.contrast,.08,.40,.40,Math.PI/4);
   ink("glow",.08,.12,.12,Math.PI/4,sign*.075);
   ink("ivory",-.32,.24,.024);break;
  case "specimens":
   for(const i of [-1,0,1])ink(i?"ivory":"glow",.04,.105,.4+sign*i*.24,0,i*.18);
   ink("brass",-.32,.58,.03);break;
  case "inscription-dial":
   ink("brass",0,.04,.72);
   ink("ivory",.14,.45,.04,sign*.72);
   ink("ivory",-.14,.45,.04,-sign*.72);
   ink("glow",0,.115,.115,Math.PI/4);break;
  case "material-pair":
   ink("brass",.18,.32,.32,index?0:Math.PI/4);
   ink(theme.contrast,.18,.21,.21,index?0:Math.PI/4);
   ink("glow",-.21,.22,.22,index?Math.PI/4:0);
   ink("ivory",-.02,.032,.19);break;
 }
 return {id:`framed-${theme.study}-${index+1}`,parts:p,anchor:{wall,direction}};
}
export function academicDensityArt(plan){
 if(plan?.id!=="academic-floor-4")return [];
 return plan.rooms.flatMap(room=>{
   const theme=ACADEMIC_DENSITY_THEMES[room.id];if(!theme)return [];
   const props=plan.props.filter(f=>within(room,f));
   const groups=props.filter(f=>["desk","rune"].includes(f.kind)).flatMap((f,i)=>[deskArt(theme,f,i,0),deskArt(theme,f,i,1)]);
   groups.push(catalogue(room,theme,-1),catalogue(room,theme,1),framed(room,theme,0),framed(room,theme,1));
   return [{id:room.id,locked:room.locked,baselineFixtureAnchors:props.length,groups,books:groups.reduce((n,g)=>n+(g.books||0),0)}];
 });
}
