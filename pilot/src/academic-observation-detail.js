// Inert original teaching instruments. Existing reading-table footprint is
// authoritative: no new prop, collision, skill, label, creature or permission.
export function observationDeskParts(identity,f){
 const {x,z,w,d,h}=f,parts=[];
 const box=(mat,dx,y,dz,a,b,c,ry=0)=>parts.push({shape:"box",mat,x:x+w*dx,y:h+y,z:z+d*dz,w:a,h:b,d:c,ry});
 const disc=(mat,dx,y,dz,diameter,height,tess=6)=>parts.push({shape:"cylinder",mat,x:x+w*dx,y:h+y,z:z+d*dz,w:diameter,h:height,d:diameter,tess});
 const mark=(mat,dx,y,dz,a,b,ry=0)=>parts.push({shape:"foil",mat,x:x+w*dx,y:h+y,z:z+d*dz,w:a,h:0,d:b,ry});
 if(identity==="field-specimen-record"){
  // The old raised display base is h+.165. A simple record card sits beside
  // (not on top of) the existing specimen. No species or lore invented.
  box("ivory",-.30,.186,0,w*.20,.035,d*.52);
  for(const q of [-.15,0,.15])mark("dark",-.30,.207,q,w*.125,.02);
  mark("brass",-.30,.208,-.21,.09,.09,Math.PI/4);
 }else if(identity==="cartography-measuring-kit"){
  // Tools occupy the clear outer strips of the existing map backing.
  box("brass",-.35,.137,0,w*.105,.035,d*.55);
  for(const q of [-.20,-.10,0,.10,.20])mark("dark",-.35,.158,q,w*.065,.013);
  box("wood",.37,.14,0,w*.06,.045,d*.48);
  mark("ivory",.37,.166,-.18,w*.045,.055);
 }else if(identity==="observatory-recording-desk"||identity==="optical-instrument-tray"){
  // Retain the central book from the original desk. Adjacent chart and
  // instrument have no visual overlap and fit even the compact tower desk.
  box("wood",-.33,.04,0,w*.235,.075,d*.62);
  box("ivory",-.33,.092,0,w*.212,.03,d*.56);
  for(const q of [-.16,0,.16])mark("dark",-.33,.111,q,w*.155,.02);
  for(const q of [-.16,.16])mark("brass",-.33,.112,q,.065,.065,Math.PI/4);
  if(identity==="optical-instrument-tray"){
   box("dark",.30,.05,0,w*.25,.09,d*.65);
   for(const q of [-.17,.17]){disc("brass",.30,.14,q,.30,.09);disc("cloth",.30,.194,q,.235,.035);}
  }else{
   disc("brass",.31,.065,0,.36,.12,8);disc("dark",.31,.135,0,.29,.035,8);
   mark("ivory",.31,.156,0,.22,.035,Math.PI/4);mark("brass",.31,.157,0,.045,.23,Math.PI/4);
  }
 }
 return parts;
}
