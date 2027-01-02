import {facultyArcParts} from "./lote8-faculty-banquet.js";
// Original Grande Salão e Refeitório (academic-floor-2) art kit. No changes
// to the arrival registration hall or selection ceremony. All food, vessels,
// seats and windows are scenic: existing academic interaction remains intact.
const part=(shape,mat,x,y,z,w,h,d,extra={})=>({shape,mat,x,y,z,w,h,d,...extra});
const toneByHouse={Aurora:"brass",Brumafria:"cloth",Raizalta:"leaf"};
export function grandHallFurniture(f,variant=0){
 if(f.facultyCrescent)return facultyArcParts(f);
 const {x,z,w,d,h,kind}=f,items=[];
 const b=(m,dx,y,dz,a,hh,c,ry=0)=>items.push(part("box",m,x+w*dx,y,z+d*dz,a,hh,c,{ry}));
 const plane=(m,dx,y,dz,a,c,ry=0)=>items.push(part("face",m,x+w*dx,y,z+d*dz,a,c,0,{rx:-Math.PI/2,ry}));
 const profile=(m,dx,y,dz,r,height,type,tess=6)=>items.push(part("profile",m,x+w*dx,y,z+d*dz,r*2,height,r*2,{type,tess,radius:r}));
 const timber=(tw,td,legs=4)=>{
  b("wood",0,h-.07,0,tw,.14,td);b("dark",0,h-.16,0,tw*.94,.12,td*.92);
  for(const side of [-1,1])for(let n=0;n<legs/2;n++){
   const zz=legs===4?(n?1:-1)*.36:(n-1)*.36;b("wood",side*tw*.38/w,h*.38,zz,.13,h*.76,.14);
  }
 };
 const setting=(dx,dz,scale=1)=>{
  // One opaque recessed six-sided dish (18 triangles) instead of a full
  // double-capped cylinder; bottom is hidden by the old tabletop.
  profile("ivory",dx,h+.015,dz,.135*scale,.045,"plate");
  if(variant%2===0||Math.round(dz*100)%2===0)plane("ivory",dx-Math.sign(dx||1)*.09,h+.022,dz+.023,.105*scale,.19*scale);
  plane("brass",dx,h+.023,dz+.031,.035*scale,.19*scale);
 };
 const candle=(dz)=>{profile("brass",0,h+.025,dz,.13,.105,"foot");b("glow",0,h+.23,dz,.072,.27,.072);};
 if(kind==="banquet"||kind==="house-banquet"){
  const house=kind==="house-banquet",tone=house?toneByHouse[f.house]:"wine",tw=w*(house?.59:.67),n=house?10:6;
  timber(tw,d,house?6:4);
  plane(tone,0,h+.006,0,tw*.48,d*.94);
  for(const side of [-1,1]){
   const bx=side*(house?.39:.40),sw=house?w*.17:.29;
   b("wood",bx,.46,0,sw,.14,d*.93);b(tone,bx,.554,0,sw*.93,.055,d*.92);
   const back=side*(house?.467:.474);b("wood",back,.77,0,.071,.34,d*.93);
   // Capped back edge and spaced supports leave a readable backed bench,
   // with actual legs underneath and no arbitrary floor fixtures.
   b("brass",back,.949,0,.074,.035,d*.92);
   for(let j=0;j<(house?5:4);j++){
    const q=house?5:4,zz=-.41+j*.82/(q-1);b("dark",bx,.235,zz,.16,.43,.16);
   }
   for(let i=0;i<n;i++){
    const dz=-.43+i*.86/(n-1),dx=side*(house?.18:.25);
    setting(dx,dz,house?1.1:1);
    // Cups are deliberately distributed among seats, not duplicated into
    // every place; use a shaped open rim and central serving vessels.
    if((i+(side>0?1:0))%3===1)profile("brass",dx,h+.022,dz-.032,.086,.21,"goblet");
   }
  }
  for(const q of house?[-.36,0,.36]:[-.32,.32])candle(q);
  for(const q of house?[-.18,.18]:[0])profile("ivory",0,h+.020,q,.18,.11,"bowl");
 }else if(kind==="faculty-banquet"){
  timber(w,d-0.03,6);plane("wine",0,h+.008,0,w*.94,d*.39);
  for(let n=0;n<7;n++){
   const dx=-.43+n*.86/6,dz=-.34;
   b("wood",dx,.48,dz,.77,.18,.45);
   for(const side of [-1,1])b("wood",dx+side*.27/w,.19,dz,.11,.39,.34);
   b("wine",dx,.93,dz-.07,.74,.82,.11);b("brass",dx,1.35,dz-.07,.78,.07,.13);
   profile("ivory",dx,h+.018,.23,.14,.045,"plate");plane("brass",dx+.008,h+.026,.28,.035,.22);
   if(n%2===1)profile("brass",dx,h+.020,.06,.095,.24,"goblet");
  }
 }else if(kind==="banquet-buffet"){
  b("wood",0,h*.465,0,w*.95,h*.93,d*.94);b("dark",0,h-.015,0,w,.13,d);
  for(const s of [-1,1]){
   profile("ivory",s*.24,h+.06,-.23,.28,.13,"bowl",8);
   profile("brass",s*.24,h+.06,.23,.23,.09,"plate",8);
   b("brass",s*.22,h*.60,.475,w*.13,.055,.035);
  }
  // Narrow linen strip, no fictional food item or inventory.
  plane("cloth",0,h+.058,0,w*.17,d*.89);
 }
 return items;
}
// A surface-of-revolution mesh without the occluded bottom cap. Profiles are
// intentionally shallow (dish/serving bowl) and at most six or eight segments.
// Counterclockwise angle in X/Z produces Babylon's +Y-facing top winding.
export function grandHallProfileData(type,r,h,tess=6){
 const paths={plate:[[.00,.12],[.67,.12],[1,.90]],bowl:[[.00,.12],[.57,.12],[.80,.34],[1,1]],foot:[[.00,.70],[.52,.70],[1,0]],goblet:[[.58,0],[.24,.17],[.26,.42],[1,.96],[.76,1],[.43,.53]]};
 const path=paths[type];if(!path)throw Error('invalid dish profile '+type);const pos=[],indices=[];let prev=[];
 for(const [rad,y] of path){const ring=[];if(rad===0){ring.push(pos.length/3);pos.push(0,y*h,0);}else for(let j=0;j<tess;j++){const a=j*Math.PI*2/tess;ring.push(pos.length/3);pos.push(Math.cos(a)*r*rad,y*h,Math.sin(a)*r*rad);}
  if(prev.length===1){for(let j=0;j<tess;j++)indices.push(prev[0],ring[j],ring[(j+1)%tess]);}
  else if(prev.length){for(let j=0;j<tess;j++){const k=(j+1)%tess;indices.push(prev[j],ring[j],ring[k],prev[j],ring[k],prev[k]);}}
  prev=ring;
 }
 if(type==="goblet")for(let i=0;i<indices.length;i+=3){const a=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=a;}
 return {positions:pos,indices};
}
// Five pointed leaded panes with individual colored glass fields. Solid area
// is on the existing north wall; no physics/glass transparency/light. Outer
// arch ribs are real beams; glass is a layered opaque planar inlay.
export function grandHallWindowParts(x,z,w,h,bottom,variant=0){
 const parts=[],spring=bottom+h*.66,apex=bottom+h,edge=w*.5;
 const box=(m,x,y,z,w,h,d,rz=0)=>parts.push(part("box",m,x,y,z,w,h,d,{rz}));
 const poly=(m,points,zz)=>parts.push({shape:"polygon",mat:m,z:zz,points});
 const bar=(m,a,b,zz,thick,dep)=>box(m,(a[0]+b[0])/2,(a[1]+b[1])/2,zz,Math.hypot(b[0]-a[0],b[1]-a[1]),thick,dep,Math.atan2(b[1]-a[1],b[0]-a[0]));
 const curve=sign=>Array.from({length:5},(_,i)=>{const t=i/4;return[x+sign*edge*(1-t),spring+(apex-spring)*Math.sin(t*Math.PI/2)];});
 const left=curve(-1),right=curve(1);
 box("dark",x,(bottom+spring)/2,z,w+.22,spring-bottom,.17);
 poly("dark",[left[0],right[0],...right.slice(1),...left.slice(1,-1).reverse()],z+.090);
 // Front glass grid aligned to frame, with central diamond: each field is
 // a convex face, not the copied geometry of any real window.
 const tones=["cloth","leaf","wine","brass","ivory"],accent=tones[variant%5];
 const xmin=x-edge*.88,xmax=x+edge*.88,y0=bottom+.08,y1=spring-.05;
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){
  const dx=(xmax-xmin)/4,dy=(y1-y0)/3,xx=xmin+col*dx,yy=y0+row*dy;
  poly(tones[(row+col+variant)%tones.length],[[xx+.026,yy+.024],[xx+dx-.026,yy+.024],[xx+dx-.026,yy+dy-.024],[xx+.026,yy+dy-.024]],z+.112);
 }
 // Leaded triangular crown, accent diamond and tiny central glowing pane.
 for(let i=0;i<4;i++){
  poly(tones[(variant+i)%5],[[x,spring+.035],right[i],right[i+1]],z+.112);
  poly(tones[(variant+i+2)%5],[left[i+1],left[i],[x,spring+.035]],z+.113);
 }
 const cy=bottom+h*.39;poly("dark",[[x-w*.19,cy],[x,cy-h*.15],[x+w*.19,cy],[x,cy+h*.15]],z+.130);
 poly(accent,[[x-w*.14,cy],[x,cy-h*.11],[x+w*.14,cy],[x,cy+h*.11]],z+.132);
 poly("glow",[[x-w*.055,cy],[x,cy-h*.042],[x+w*.055,cy],[x,cy+h*.042]],z+.134);
 for(const s of [-1,1]){
  const pts=s<0?left:right;
  box("stone",x+s*edge,(bottom+spring)/2,z+.14,.20,spring-bottom,.20);
  for(let i=0;i<4;i++)bar("stone",pts[i],pts[i+1],z+.14,.19,.20);
 }
 box("brass",x,bottom+.015,z+.16,w+.27,.13,.24);
 box("stone",x,spring-.015,z+.15,w*.99,.085,.18);
 return parts;
}
export function renderGrandHallParts(parts,api){const {palette,box,face,profile,polygon,mesh}=api;for(const a of parts){const m=palette[a.mat];if(!m)throw Error('unknown material '+a.mat);if(a.shape==="face")face(m,a.x,a.y,a.z,a.w,a.h,a.rx??0,a.ry??0);else if(a.shape==="profile")profile(m,a);else if(a.shape==="polygon")polygon(m,a);else if(a.shape==="mesh")mesh(m,a);else box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz??0,a.ry??0);}}
