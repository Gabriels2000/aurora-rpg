// Original basement model rooms: kitchen and authorized service storage.
// All furniture is scenic and stays in the old solid footprint. No ingredient,
// inventory, recipe, food preparation action, historical archive or new permission.
const part=(shape,mat,x,y,z,w,h,d,extra={})=>({shape,mat,x,y,z,w,h,d,...extra});
function shapeKit(f,orientation=0){
 const {x,z}=f,out=[],cs=Math.cos(orientation),sn=Math.sin(orientation);
 const point=(u,v)=>({x:x+u*cs+v*sn,z:z-u*sn+v*cs});
 const b=(m,u,y,v,w,h,d,ry=0,rz=0)=>{const p=point(u,v);out.push(part("box",m,p.x,y,p.z,w,h,d,{ry:orientation+ry,rz}));};
 const c=(m,u,y,v,diam,h,tess=8)=>{const p=point(u,v);out.push(part("cylinder",m,p.x,y,p.z,diam,h,diam,{tess}));};
 const t=(m,u,y,v,top,bottom,h,tess=8)=>{const p=point(u,v);out.push(part("taper",m,p.x,y,p.z,Math.max(top,bottom),h,Math.max(top,bottom),{top,bottom,tess}));};
 const bar=(m,x1,y1,x2,y2,z,width,dep)=>b(m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),width,dep,0,Math.atan2(y2-y1,x2-x1));
 const barrel=(u,y,v,r,h)=>{
  // Rounded wood body with dark cap bands and actual top, entirely inside
  // the existing shelf/crate footprint.
  t("wood",u,y+h*.18,v,r*2,r*1.67,h*.32,8);c("wood",u,y+h*.49,v,r*2,h*.30,8);t("wood",u,y+h*.79,v,r*1.67,r*2,h*.30,8);
  for(const a of [.22,.72])c("dark",u,y+h*a,v,r*2.02,.045,8);
  c("brass",u,y+h*.951,v,r*1.73,.038,8);c("wood",u,y+h*.975,v,r*1.56,.027,8);
 };
 const crate=(u,y,v,w,h,d,cloth=false)=>{
  b(cloth?"wine":"wood",u,y+h*.47,v,w,h*.94,d);b(cloth?"ivory":"dark",u,y+h*.96,v,w*.96,.08,d*.96);
  for(const k of [-1,1]){
   b(cloth?"wood":"brass",u+k*w*.32,y+h*.96+.051,v,.07,.022,d*.94);
   b(cloth?"wood":"brass",u+k*w*.32,y+h*.50,v+d*.50+.004,.07,h*.90,.018);
  }
  b("ivory",u,y+h*.64,v+d*.50+.005,w*.27,.12,.020);
 };
 const pot=(u,y,v,r,variant=0)=>{
  // Solid cookware, no food simulation. Dark base, rounded profile, rim,
  // inner colored insert and two independently modeled handles.
  const mm=variant%2?"slate":"dark";t(mm,u,y+.10,v,r*1.74,r*1.28,.20,8);t(mm,u,y+.25,v,r*2,r*1.74,.13,8);
  c("brass",u,y+.334,v,r*2.02,.035,8);c("dark",u,y+.354,v,r*1.65,.025,8);
  for(const side of [-1,1]){b("brass",u+side*r*1.02,y+.24,v,.10,.10,.16);b("dark",u+side*r*1.13,y+.24,v,.08,.065,.12);}
 };
 return {out,b,c,t,bar,barrel,crate,pot};
}
export function basementCounterParts(f,variant=0){
 // The long original countertop is perpendicular to the windowless room
 // wall. Orient cabinetry toward the actual interior (+/-X) without turning
 // the canonical X/Z furniture rectangle.
 const side=f.x< -12?1:-1,yaw=side*Math.PI/2,span=f.d,depth=f.w,h=f.h;
 const {out,b,c,t,pot}=shapeKit(f,yaw);
 b("stone",0,h*.43,0,span*.97,h*.86,depth*.92);b("wood",0,.16,depth*.32,span*.92,.30,.14);
 b("dark",0,h-.055,0,span, .11,depth);b("brass",0,h-.08,depth*.465,span*.96,.045,.035);
 const n=span>5?4:2;
 for(let j=0;j<n;j++){
  const u=span*(-.43+(j+.5)*.86/n),sw=span*.83/n;
  b("wood",u,.47,depth*.43,sw,.46,.10);b("dark",u,.47,depth*.49,sw*.83,.33,.016);b("brass",u,.53,depth*.49,sw*.24,.055,.023);
 }
 if(span>5){
  // Existing long counter now contains a hotplate, prep board, serving
  // stack and a second simmering pot; the old open floor stays clear.
  const u=-span*.33;c("brass",u,h+.032,0,.72,.055,10);c("dark",u,h+.065,0,.57,.035,10);pot(u,h+.086,0,.32);
  const prep=-span*.115;b("wood",prep,h+.055,0,.90,.10,.68);b("ivory",prep-.21,h+.118,.09,.29,.04,.34);b("brass",prep+.19,h+.12,.09,.075,.045,.41);b("wood",prep+.19,h+.12,.34,.11,.075,.12);
  const plates=span*.11;for(let i=0;i<3;i++){t("ivory",plates-.28,h+.035+i*.047,0,.44,.39,.04,8);t("warm",plates+.30,h+.055+i*.073,0,.31,.22,.065,8);}b("cloth",plates,h+.023,.36,.68,.035,.20);
  const second=span*.32;c("brass",second,h+.032,0,.67,.055,10);c("dark",second,h+.065,0,.52,.035,10);pot(second,h+.086,0,.29,1);
 }else{
  // A distinct short preparation sideboard: utensil board, bowl and lidded
  // pan, not a duplicate cauldron. Neutral shapes, no new recipe content.
  const u=-span*.24;b("wood",u,h+.05,0,.62,.09,.66);b("ivory",u-.11,h+.104,.10,.27,.04,.31);b("brass",u+.16,h+.11,0,.07,.05,.38);
  const v=span*.22;t("stone",v,h+.13,0,.43,.30,.22,8);c("dark",v,h+.246,0,.36,.03,8);b("wood",v+.10,h+.27,0,.045,.29,.065,0,-.5);
 }
 return out;
}
export function basementHearthParts(f){
 const {w,d,h}=f,{out,b,c,t,bar}=shapeKit(f);
 // A real contained recess: two masonry piers, back wall and mantle,
 // rather than one stone block with a painted rectangular black opening.
 b("stone",0,.12,0,w,.24,d);b("dark",0,.54,-d*.16,w*.62,.85,d*.045);
 b("stone",0,h*.43,-d*.33,w*.96,h*.86,d*.31);
 for(const side of [-1,1]){
  const x=side*w*.37;b("stone",x,.81,0,w*.25,1.38,d*.97);b("warm",x,1.45,d*.31,w*.25,.14,d*.28);
 }
 const edge=w*.26,cy=1.27,arch=.38;
 for(let j=0;j<8;j++){
  const a=j*Math.PI/8,q=(j+1)*Math.PI/8;
  bar(j%2?"stone":"warm",Math.cos(a)*edge,cy+Math.sin(a)*arch,Math.cos(q)*edge,cy+Math.sin(q)*arch,d*.31,.20,d*.29);
 }
 b("stone",0,1.76,0,w*.98,.27,d*.98);b("wood",0,1.955,d*.04,w,.12,d*.92);b("warm",0,2.065,-d*.12,w*.91,.07,d*.66);
 // Firelight is emissive surface only (zero new light sources). Logs are
 // seated on a low masonry firebed, behind the actual arched opening.
 b("dark",0,.264,d*.05,w*.45,.045,d*.66);b("glow",0,.302,d*.05,w*.29,.04,d*.39);
 for(const sign of [-1,1])b("wood",sign*.19,.36,d*.10,.52,.11,.14,sign*.22);
 // Iron hanging bar and suspended pot shape contained within the recess.
 b("brass",0,1.19,d*.13,w*.43,.07,.10);b("dark",0,1.02,d*.10,.045,.29,.05);
 t("dark",0,.82,d*.10,.43,.32,.26,8);c("brass",0,.96,d*.10,.45,.04,8);
 for(const side of [-1,1]){
  const x=side*w*.37;b("brass",x,1.22,d*.45,w*.17,.055,.05);b("dark",x-.12,1.02,d*.45,.055,.31,.052);b("brass",x-.12,.84,d*.45,.14,.12,.05);b("dark",x+.12,1.02,d*.45,.045,.31,.052);
 }
 return out;
}
export function basementRackParts(f,variant=0){
 const side=f.x<12?1:-1,yaw=side*Math.PI/2,span=f.d,depth=f.w,H=f.h*1.34;
 const {out,b,barrel,crate}=shapeKit(f,yaw);
 b("dark",0,H*.49,-depth*.39,span*.95,H*.98,.09);
 for(const k of [-1,1]){b("wood",k*span*.465,H*.49,0,.12,H*.98,depth*.96);b("brass",k*span*.465,H*.89,depth*.44,.12,.19,.04);}
 b("wood",0,H-.05,0,span,.10,depth);b("brass",0,H+.009,0,span*.92,.018,depth*.18);
 for(let row=0;row<4;row++){
  const y=.10+row*(H-.15)/4;b("wood",0,y,0,span*.92,.075,depth*.92);
  for(let j=0;j<3;j++){
   const u=(j-1)*span*.285,v=depth*.06,mode=(row+j+variant)%3;
   if(mode===0)barrel(u,y+.042,v,.22,.46);
   else crate(u,y+.042,v,span*.23,.36,depth*.59,mode===2);
  }
 }
 return out;
}
export function basementCrateParts(f,variant=0){
 const {w,d,h}=f,{out,b,barrel,crate}=shapeKit(f);
 // Full visible pallet covers the old collider rectangle, so never leave
 // an apparently walkable invisible block between crates/barrels.
 b("wood",0,.085,0,w*.98,.17,d*.98);b("dark",0,.19,0,w*.94,.06,d*.94);
 if(variant%4===0){crate(-w*.22,.22,0,w*.43,h*.70,d*.77);crate(w*.23,.22,0,w*.39,h*.53,d*.70);}
 else if(variant%4===1){barrel(-w*.23,.22,0,.36,h*.78);barrel(w*.20,.22,0,.32,h*.71);}
 else if(variant%4===2){crate(-w*.18,.22,0,w*.54,h*.66,d*.78,true);crate(w*.31,.22,0,w*.26,h*.44,d*.57);}
 else{crate(0,.22,0,w*.79,h*.44,d*.81);crate(-w*.17,.22+h*.44,0,w*.38,h*.36,d*.57);crate(w*.20,.22+h*.44,0,w*.31,h*.31,d*.52,true);}
 return out;
}
// Rear wall reliefs, shallow arch bays. They occupy the existing rear wall
// visual envelope and never project into the central walking lane.
export function basementWallParts(room){
 const w=room.maxX-room.minX,parts=[];for(const side of [-1,1]){
  const f={x:room.x+side*w*.38,z:room.minZ+.09},k=shapeKit(f),a=.62,cy=.98;
  k.b("dark",0,.57,.02,1.42,1.10,.095);k.b("stone",0,.13,.04,1.60,.19,.15);
  for(const sign of [-1,1])k.b("stone",sign*.70,.62,.03,.16,1.17,.16);
  for(let j=0;j<6;j++){const t=j*Math.PI/6,u=(j+1)*Math.PI/6;k.bar(j%2?"warm":"stone",Math.cos(t)*a,cy+Math.sin(t)*.46,Math.cos(u)*a,cy+Math.sin(u)*.46,.04,.16,.16);}
  k.b("brass",0,.36,.095,1.15,.04,.035);k.b(room.kind==="kitchen"?"glow":"wood",0,.56,.08,.27,.27,.04,0,Math.PI/4);
  parts.push(...k.out);
 }return parts;
}
// No new material ownership; caller uses actual existing merged batches.
export function renderBasementArt(parts,{palette,box,cyl,taper}){for(const a of parts){const m=palette[a.mat];if(!m)throw Error('unknown basement material '+a.mat);if(a.shape==="cylinder")cyl(m,a.x,a.y,a.z,a.w,a.h,a.tess);else if(a.shape==="taper")taper(m,a.x,a.y,a.z,a.top,a.bottom,a.h,a.tess);else box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz??0,a.ry??0);}}
