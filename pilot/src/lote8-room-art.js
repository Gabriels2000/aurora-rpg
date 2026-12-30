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
 const {x,z,w,d,h}=f,parts=[];const b=(m,dx,y,dz,a,b,c,ry=0)=>parts.push(part("box",m,x+w*dx,h+y,z+d*dz,a,b,c,{ry}));
 const cy=(m,dx,y,dz,diam,hh,tess=8)=>parts.push(part("cylinder",m,x+w*dx,h+y,z+d*dz,diam,hh,diam,{tess}));
 const t=(m,dx,y,dz,top,bottom,hh,tess=8)=>parts.push(part("taper",m,x+w*dx,h+y,z+d*dz,Math.max(top,bottom),hh,Math.max(top,bottom),{top,bottom,tess}));
 const flat=(m,dx,y,dz,a,b,ry=0)=>parts.push(part("face",m,x+w*dx,h+y,z+d*dz,a,b,0,{rx:-Math.PI/2,ry}));
 const potX=-.13,potZ=variant===0?.19:-.04,diam=.72;
 // Heat-resistant dark stone bench insert + supported rounded pot. The
 // dark material is intentionally different from the existing tiled floor.
 b("wood",potX,.026,potZ,.83,.050,.85);
 cy("dark",potX,.075,potZ,.58,.07,8);
 for(const s of [-1,1])b("brass",potX+s*.08,.125,potZ,.07,.16,.12);
 t("dark",potX,.24,potZ,diam*.95,diam*.60,.21,10);
 t("slate",potX,.40,potZ,diam,diam*.95,.14,10);
 t("dark",potX,.51,potZ,diam*.92,diam,.09,10);
 cy("brass",potX,.569,potZ,diam*.96,.034,10);
 cy(["leaf","wine","cloth","warm"][variant%4],potX,.59,potZ,diam*.72,.024,10);
 for(const s of [-1,1]){b("brass",potX+s*.155,.42,potZ,.10,.13,.15);b("dark",potX+s*.17,.42,potZ,.075,.075,.08);}
 // Separate tray on right; ample counter edge remains visible. Four model
 // tables have different bottle sets, labels and instruments, not recipes.
 const trayX=.245;
 b("wood",trayX,.036,-.05,w*.34,.07,d*.65);
 for(const side of [-1,1])b("brass",trayX+side*.156,.088,-.05,.045,.11,d*.64);
 for(let i=0;i<3;i++){
  const xx=trayX+(i-1)*.092,zz=-.16+(i%2)*.23,hh=.25+((i+variant)%3)*.08,mm=palette[(i+variant)%3];
  t(mm,xx,.077+hh*.43,zz,.12,.19,hh*.82,6);
  cy(mm,xx,.077+hh*.91,zz,.085,hh*.18,6);
  cy("ivory",xx,.077+hh*1.04,zz,.12,.065,6);
  b("ivory",xx,.077+hh*.39,zz+.064,.115,.065,.017);
 }
 // Left front corner: neutral observation slip or mortar/measure, never
 // a usable recipe or new item. Distinct stations alternate these shapes.
 const lx=-.365;
 if(variant%2===0){const mz=variant===0?-.29:.30;t("stone",lx,.10,mz,.22,.16,.15,6);cy("dark",lx,.182,mz,.17,.028,6);b("wood",lx,.235,mz,.055,.16,.06);}
 else{b("ivory",lx,.027,.31,.37,.04,.28);for(const v of [.25,.31,.37])flat("dark",lx,.050,v,.24,.018);}
 // Instrument lies along the front edge, inside old tabletop.
 b("wood",.20,.043,.40,.42,.06,.045);b("brass",.29,.048,.40,.09,.06,.07);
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
 for(let row=0;row<3;row++){
  const yy=.16+row*.56;b("wood",0,yy,0,w*.93,.075,d*.88);
  // A thin metal name rail is decorative, never claims a named ingredient.
  b("brass",0,yy,.435,w*.86,.03,.035);
  for(let j=0;j<5;j++){
   const xx=(j-2)*.167,hh=.27+((row+j)%3)*.045,mm=palette[(row+j*2)%3];
   t(mm,xx,yy+.04+hh*.43,.04,.15,.24,hh*.82);
   c(mm,xx,yy+.04+hh*.87,.04,.10,hh*.20);
   c("ivory",xx,yy+.04+hh*1.02,.04,.135,.05);
   front("ivory",xx,yy+.04+hh*.30,.04+.121/d,.135,.062);
  }
 }
 return out;
}
// The existing room renderer controls material ownership and merged batches.
export function renderLote8RoomArt(parts,{palette:materials,box,cyl,taper,face}){
 for(const a of parts){const m=materials[a.mat];if(!m)throw Error('L8 unknown material '+a.mat);
  if(a.shape==="face")face(m,a.x,a.y,a.z,a.w,a.h,a.rx??0,a.ry??0);
  else if(a.shape==="cylinder")cyl(m,a.x,a.y,a.z,a.w,a.h,a.tess);
  else if(a.shape==="taper")taper(m,a.x,a.y,a.z,a.top,a.bottom,a.h,a.tess);
  else box(m,a.x,a.y,a.z,a.w,a.h,a.d,0,a.ry??0);
 }
}
