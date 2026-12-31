// L8 model-room art kit. Decorative descriptors only, all positions relative
// to canonical solid furniture footprints; no collider, item, lesson or gate.
const palette=["cloth","wine","leaf","ivory","brass"];
const rotate=(x,z,yaw)=>({x:x*Math.cos(yaw)+z*Math.sin(yaw),z:-x*Math.sin(yaw)+z*Math.cos(yaw)});
const part=(shape,mat,x,y,z,w,h,d,extra={})=>({shape,mat,x,y,z,w,h,d,...extra});
export function libraryShelfParts(f,{double=false,variant=0}={}){
 const alongZ=!double&&f.d>f.w,span=alongZ?f.d:f.w,depth=alongZ?f.w:f.d;
 const front=alongZ?(f.x<0?1:-1):1,yaw=alongZ?front*Math.PI/2:0;
 const height=double?f.h:(f.kind==="shelf"&&f.h>=2?f.h*1.45:f.h),levels=double?3:height>2?5:3;
 const items=[];const coord=(u,v)=>{const q=rotate(u,v,yaw);return {x:f.x+q.x,z:f.z+q.z};};
 const b=(mat,u,y,v,w,h,d)=>{const p=coord(u,v);items.push(part("box",mat,p.x,y,p.z,w,h,d,{ry:yaw}));};
 const face=(mat,u,y,v,w,h,reverse=false)=>{const p=coord(u,v);items.push(part("face",mat,p.x,y,p.z,w,h,0,{ry:yaw+(reverse?Math.PI:0)}));};
 // Back/core and end stiles, dark contrasting cap readable from above.
 // No increase in shelf silhouette or old maximum height.
 if(!double)b("wood",0,height*.48,-depth*.39,span*.94,height*.94,.10);
 for(const s of [-1,1])b("wood",s*span*.463,height*.49,0,span*.065,height*.98,depth*.94);
 b("dark",0,height-.045,0,span,.09,depth);
 const cap=coord(0,0);items.push(part("face","brass",cap.x,height+.003,cap.z,span*.91,depth*.14,0,{rx:-Math.PI/2,ry:yaw}));
 // Rows contain actual clustered solid volumes; the front book spines are
 // one-sided pigment plates on those volumes, not floating unsupported art.
 for(let row=0;row<levels;row++){
  const y=.09+row*(height-.22)/levels,rh=(height-.22)/levels;
  b("wood",0,y,0,span*.93,.075,depth*.92);
  const clusterCount=double?2:3,spines=double?4:3;
  const clusterW=span*.82/clusterCount;
  for(let c=0;c<clusterCount;c++){
   const u=-span*.41+clusterW*(c+.5),hh=rh*(.55+((c+row+variant)%3)*.075),by=y+.039+hh/2;
   const bodyD=depth*(double?.65:.59),vv=double?0:depth*.09;
   b("dark",u,by,vv,clusterW*.94,hh,bodyD);
   for(let q=0;q<spines;q++){
    const xx=u+clusterW*.90*((q+.5)/spines-.5),ww=clusterW*.86/spines;
    const m=palette[(q+c*2+row+variant)%palette.length];
    const vh=hh*(.85+((q+c+row)%3)*.055),fy=y+.04+vh/2;
    face(m,xx,fy,vv+bodyD/2+.003,ww,vh);
    if(double)face(palette[(q+c+row+variant+2)%palette.length],xx,fy,vv-bodyD/2-.003,ww,vh,true);
    // A few wider volumes have a small high-contrast spine label. Restrict
    // decoration to standard one-sided shelves (monumental budget tighter).
    if(!double&&q===1)face("ivory",xx,fy-vh*.23,vv+bodyD/2+.006,ww*.54,.045);
    if(double&&row===levels-1&&c===0&&q===1){
      face("brass",xx,fy-vh*.23,vv+bodyD/2+.006,ww*.60,.06);
      face("brass",xx,fy-vh*.23,vv-bodyD/2-.006,ww*.60,.06,true);
    }
   }
  }
 }
 return items;
}
// Top-surface insert on the old desk: one horizontal quad, no new collision.
export function libraryWritingSurface(f){return [part("face","dark",f.x,f.h+.003,f.z,f.w*.93,f.d*.89,0,{rx:-Math.PI/2})];}
export function potionStationParts(f,variant=0){
 const {x,z,w,d,h}=f,parts=[];
 const b=(m,dx,y,dz,a,b,c,ry=0,rz=0)=>parts.push(part("box",m,x+w*dx,h+y,z+d*dz,a,b,c,{ry,rz}));
 const cy=(m,dx,y,dz,diam,hh,tess=8)=>parts.push(part("cylinder",m,x+w*dx,h+y,z+d*dz,diam,hh,diam,{tess}));
 const t=(m,dx,y,dz,top,bottom,hh,tess=8)=>parts.push(part("taper",m,x+w*dx,h+y,z+d*dz,Math.max(top,bottom),hh,Math.max(top,bottom),{top,bottom,tess}));
 const flat=(m,dx,y,dz,a,b,ry=0)=>parts.push(part("face",m,x+w*dx,h+y,z+d*dz,a,b,0,{rx:-Math.PI/2,ry}));
 const face=(m,dx,y,dz,a,b,ry=0)=>parts.push(part("face",m,x+w*dx,h+y,z+d*dz,a,b,0,{ry}));
 const ring=(m,dx,y,dz,diameter,thickness,tess=10,rx=0,ry=0)=>parts.push(part("ring",m,x+w*dx,h+y,z+d*dz,diameter+thickness,thickness,diameter+thickness,{diameter,thickness,tess,rx,ry}));
 const potX=-.13,potZ=variant===0?.19:-.04,diam=.72;
 // Actual authored liquid impact remains at (potX, h+.61, potZ). The
 // vessel silhouette and its forged mouth do not cover the surface.
 b("wood",potX,.026,potZ,.91,.050,.85);
 b("dark",potX,.056,potZ,.76,.018,.76);
 for(const side of [-1,1])flat("brass",potX+side*.158,.055,potZ,.034,.79);
 cy("dark",potX,.075,potZ,.58,.07,10);
 // Three shaped supports attached under the bowl, plus bronze feet.
 for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3,xx=potX+Math.cos(a)*.218/w,zz=potZ+Math.sin(a)*.218/d;
   b("dark",xx,.132,zz,.105,.17,.105,a);
   b("brass",xx,.093,zz,.133,.05,.13,a);
 }
 // Distinct hand-painted metal bands and a layered open lip.
 t("dark",potX,.24,potZ,diam*.95,diam*.60,.21,10);
 t("slate",potX,.40,potZ,diam,diam*.95,.14,10);
 t("dark",potX,.51,potZ,diam*.92,diam,.09,10);
 ring("brass",potX,.316,potZ,.648,.040,12);
 ring("dark",potX,.538,potZ,.674,.037,10);
 ring("brass",potX,.569,potZ,.689,.052,12);
 // The original static colored reference (used by other model stations).
 cy(["leaf","wine","cloth","warm"][variant%4],potX,.59,potZ,diam*.72,.024,10);
 // Two actual hollow loop handles, mounted to the pot with visible bolts.
 for(const side of [-1,1]){
   const anchor=potX+side*.339/w;
   b("dark",anchor,.435,potZ,.115,.15,.16);
   b("brass",anchor+side*.015/w,.440,potZ,.066,.11,.138);
   ring("brass",potX+side*.420/w,.427,potZ,.218,.037,8,Math.PI/2,side*Math.PI/3);
 }
 // Bronze rivets on the two visible bands, using faceted embossing and
 // painted enamel diamond details instead of extra textures or shaders.
 for(let j=0;j<8;j++){
   const a=(j+.5)*Math.PI/4,dx=potX+Math.sin(a)*.350/w,dz=potZ+Math.cos(a)*.350/d;
   b("brass",dx,.425,dz,.047,.047,.047,a,Math.PI/4);
 }
 // Curated neutral specimens: distinct shapes/rims/corks, original
 // decorative label motifs (not a recipe or additional usable ingredient).
 const trayX=.245;
 b("wood",trayX,.036,-.05,w*.34,.07,d*.65);
 flat("dark",trayX,.074,-.05,w*.317,d*.59);
 for(const side of [-1,1])b("brass",trayX+side*.156,.088,-.05,.045,.11,d*.64);
 for(let i=0;i<3;i++){
  const xx=trayX+(i-1)*.092,zz=-.16+(i%2)*.23,hh=.25+((i+variant)%3)*.08,mm=palette[(i+variant)%3],shape=(i+variant)%3;
  // The three vessel profiles read as squat, faceted and tall.
  t(mm,xx,.077+hh*.21,zz,shape===0?.19:.15,shape===0?.14:.19,hh*.40,shape===1?5:7);
  t(mm,xx,.077+hh*.61,zz,.10,shape===0?.19:.15,hh*.42,shape===1?5:7);
  cy(mm,xx,.077+hh*.91,zz,.085,hh*.18,6);
  cy("brass",xx,.077+hh*.96,zz,.12,.029,6);
  cy("ivory",xx,.077+hh*1.04,zz,.10,.062,6);
  const front=zz+.093/d,ly=.077+hh*.38;
  b("dark",xx,ly,front,.117,.084,.015);
  face("ivory",xx,ly,front+.010/d,.095,.061);
  face("brass",xx,ly-.002,front+.013/d,.035,.035,Math.PI/4);
  // Thin gold waist-band on the foot and high contrast ring at the neck.
  cy("brass",xx,.077+hh*.10,zz,.17,.018,5);
 }
 // Dedicated open folio at the left end of every station. Inert ruled
 // pages display only original symbols, never teach a new recipe.
 const lx=-.347,mz=variant===0?-.29:.28;
 if(variant%2===0){t("stone",lx,.10,mz,.24,.16,.15,8);cy("dark",lx,.182,mz,.18,.028,8);b("wood",lx,.235,mz,.055,.16,.06);}
 const bookZ=variant===0?.20:.31;
 b("dark",lx,.037,bookZ,.50,.070,.33);
 for(const side of [-1,1]){
   b("ivory",lx+side*.10/w,.088,bookZ,.226,.038,.28);
   for(let line=0;line<4;line++)flat("dark",lx+side*.10/w,.110,bookZ+(-.09+line*.055)/d,.15,.012);
 }
 b("brass",lx,.114,bookZ,.027,.019,.284);
 for(const side of [-1,1])flat("brass",lx+side*.21/w,.115,bookZ+.10/d,.060,.022);
 // Handle, spoon, stirrer and lined observation wafer on the old front edge.
 b("wood",.20,.043,.40,.42,.06,.045);
 b("brass",.29,.048,.40,.09,.06,.07);
 b("dark",.09,.026,.37,.32,.04,.17);
 cy("brass",.12,.061,.37,.102,.045,8);
 b("brass",.065,.055,.37,.15,.028,.035);
 return parts;
}
// Existing Potions cabinet receives its own apothecary silhouette: capped
// shelves, grouped specimens with corks and pigment labels. No new cabinet
// footprint, glass/transparency pass, ingredient names or collectible item.
export function potionCabinetParts(f){
 const {x,z,w,d,h}=f,out=[];
 const b=(m,dx,y,dz,a,hh,c)=>out.push(part("box",m,x+w*dx,y,z+d*dz,a,hh,c));
 const t=(m,dx,y,dz,top,bottom,hh)=>out.push(part("taper",m,x+w*dx,y,z+d*dz,Math.max(top,bottom),hh,Math.max(top,bottom),{top,bottom,tess:6}));
 const c=(m,dx,y,dz,a,hh)=>out.push(part("cylinder",m,x+w*dx,y,z+d*dz,a,hh,a,{tess:6}));
 const front=(m,dx,y,dz,a,hh)=>out.push(part("face",m,x+w*dx,y,z+d*dz,a,hh,0));
 b("dark",0,h*.46,-.39,w*.96,h*.92,.10);
 for(const side of [-1,1]){b("wood",side*.465,h*.48,0,w*.07,h*.96,d*.92);b("brass",side*.465,h*.83,.40,w*.05,.22,.045);}
 b("wood",0,.075,0,w,.15,d*.96);b("dark",0,h-.055,0,w,.11,d);
 b("brass",0,h-.065,.44,w*.92,.065,.04);
 // Original carved apothecary crest and indexed shelf labels.
 front("cloth",0,h-.185,.458,w*.30,.18);
 for(const s of [-1,1])front("brass",s*.105,h-.185,.462,.12,.075);
 front("ivory",0,h-.185,.468,.15,.105);
 for(let row=0;row<3;row++){
  const yy=.16+row*.56;b("wood",0,yy,0,w*.93,.075,d*.88);
  // A thin metal name rail is decorative, never claims a named ingredient.
  b("brass",0,yy,.435,w*.86,.03,.035);
 front("dark",0,yy-.025,.475,.32,.075);
 front("ivory",0,yy-.025,.48,.20,.045);
  for(let j=0;j<5;j++){
   const xx=(j-2)*.167,hh=.27+((row+j)%3)*.045,mm=palette[(row+j*2)%3];
   t(mm,xx,yy+.04+hh*.43,.04,(row+j)%2?.12:.18,(row+j)%2?.21:.24,hh*.82);
   c(mm,xx,yy+.04+hh*.87,.04,.10,hh*.20);
   c("ivory",xx,yy+.04+hh*1.02,.04,.135,.05);
   front("ivory",xx,yy+.04+hh*.30,.04+.121/d,.135,.062);
   front("dark",xx,yy+.04+hh*.30,.04+.125/d,.061,.038);
   front("brass",xx,yy+.04+hh*.30,.04+.128/d,.024,.023);
  }
 }
 return out;
}
// The existing room renderer controls material ownership and merged batches.
export function renderLote8RoomArt(parts,{palette:materials,box,cyl,taper,face,ring}){
 for(const a of parts){const m=materials[a.mat];if(!m)throw Error('L8 unknown material '+a.mat);
  if(a.shape==="face")face(m,a.x,a.y,a.z,a.w,a.h,a.rx??0,a.ry??0);
  else if(a.shape==="ring")ring(m,a);
  else if(a.shape==="cylinder")cyl(m,a.x,a.y,a.z,a.w,a.h,a.tess);
  else if(a.shape==="taper")taper(m,a.x,a.y,a.z,a.top,a.bottom,a.h,a.tess);
  else box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz??0,a.ry??0);
 }
}
