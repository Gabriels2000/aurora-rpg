// Original physical compositions within the twelve established 1.24×1.74
// greenhouse fixture rectangles. Decorative specimens/tools are not loot or
// a replacement for the existing herbology interaction and field-note gates.
const part=(kind,mat,x,y,z,w,h,d,extra={})=>({kind,mat,x,y,z,w,h,d,...extra});
export function greenhouseFixtureType(p){
 const type=Math.round((p.x-p.side*2.65)/15)+1;
 const teaching=p.side===-1&&p.z===-3.8;
 return type===0?(teaching?"botany-workbench":"botany-seed-tray"):type===1?(teaching?"herb-preparation":"herb-trough"):(teaching?"collection-study":"collection-specimens");
}
export function greenhouseFixtureArt(p){
 const type=greenhouseFixtureType(p),out=[],x=p.x,z=p.z;
 const b=(m,dx,y,dz,w,h,d,ry=0,rz=0)=>out.push(part("box",m,x+dx,y,z+dz,w,h,d,{ry,rz}));
 const c=(m,dx,y,dz,top,bottom,h,tess=8)=>out.push(part("cyl",m,x+dx,y,z+dz,Math.max(top,bottom),h,Math.max(top,bottom),{top,bottom,tess}));
 const l=(m,dx,y,dz,w,h,d,rx,ry,rz)=>out.push(part("leaf",m,x+dx,y,z+dz,w,h,d,{rx,ry,rz}));
 const label=(dx,dz,y=.94)=>{b("stone",dx,y,dz,.09,.14,.055);b("leafLight",dx,y+.045,dz+.032,.073,.030,.009);};
 const table=()=>{b("wood",0,.82,0,1.24,.14,1.74);for(const sx of [-1,1])for(const sz of [-1,1])b("wood",sx*.49,.38,sz*.72,.11,.76,.11);b("wood",0,.30,0,1.06,.10,1.51);};
 const tray=(dx,dz,w,d)=>{b("wood",dx,.79,dz,w,.18,d);b("soil",dx,.892,dz,w-.09,.025,d-.09);};
 const sprout=(dx,dz,y,variant=0,scale=1)=>{
   c("fern",dx,y+.13*scale,dz,.035*scale,.052*scale,.26*scale,5);
   for(let i=0;i<3;i++){const a=(i*2.094+variant*.8);l(i%2?"leafLight":"fern",dx+Math.sin(a)*.075*scale,y+.23*scale+(i%2)*.06*scale,dz+Math.cos(a)*.075*scale,(type.startsWith("herb")?.105:.15)*scale,(type.startsWith("herb")?.31:.27)*scale,.034*scale,.28,a,.44);}
 };
 const specimen=(dx,dz,variant,y=.86)=>{
   const diam=variant===1?.34:.42,hh=variant===1?.24:.34;
   c(variant===1?"stone":"wood",dx,y+hh/2,dz,diam,diam*.75,hh,8);
   c("soil",dx,y+hh+.015,dz,diam*.86,diam*.86,.025,8);
   const top=y+hh+.025;
   const tall=variant===0?.62:variant===1?.38:.48;
   c("fern",dx,top+tall/2,dz,.046,.070,tall,5);
   for(let i=0;i<5;i++){const a=i*1.256,rad=variant===1?.11:.135;l(i%2?"leafLight":"fern",dx+Math.sin(a)*rad,top+tall*(.48+(i%2)*.16),dz+Math.cos(a)*rad,variant===1?.21:.24,variant===1?.32:.40,.045,.24,a,.55);}
   if(variant===2||variant===1){
     for(let i=0;i<5;i++){const a=i*1.256;l(variant===2?"petal":"bloom",dx+Math.sin(a)*.12,top+tall+.01,dz+Math.cos(a)*.12,.18,.23,.025,1.06,a,.15);}
     c("bloom",dx,top+tall+.055,dz,.12,.12,.07,6);
   }
 };
 if(type==="botany-workbench"){
   table();tray(-.15,-.34,.75,.76);
   for(const a of [-.36,.02])for(const zz of [-.55,-.18])sprout(a,zz,.91,zz<-.3?0:1,.72);
   b("stone",.24,.903,.28,.31,.026,.31);b("wood",.24,.929,.29,.043,.024,.32,.40);
   c("stone",-.26,.98,.39,.22,.16,.18,7);c("soil",-.26,1.08,.39,.18,.18,.02,7);
   b("wood",0,.38,.21,.68,.12,.53);label(.40,-.55);
 }else if(type==="botany-seed-tray"){
   table();for(const dz of [-.45,.42]){tray(0,dz,1.12,.73);for(const dx of [-.32,0,.32])for(const zz of [-.16,.15])sprout(dx,dz+zz,.91,(dx>0?1:0)+(zz>0?2:0),.70);}
   label(.47,-.58,.99);label(.47,.55,.99);
 }else if(type==="herb-preparation"){
   table();tray(-.15,-.38,.76,.79);
   for(const xx of [-.31,0])for(const zz of [-.54,-.23])sprout(xx,zz,.91,2,.98);
   b("stone",.12,.91,.39,.62,.036,.61);
   // Prepared decorative samples and small hand tools, none collectible.
   for(const zz of [.18,.37,.56]){b("fern",-.03,.96,zz,.22,.055,.12,.35);b("leafLight",.10,.96,zz+.07,.23,.045,.12,-.41);}
   b("wood",.45,.94,.15,.05,.04,.67,.20);label(.47,-.60);
 }else if(type==="herb-trough"){
   b("stone",0,.30,0,1.20,.60,1.70);b("wood",0,.66,0,1.24,.15,1.74);b("soil",0,.77,0,1.02,.06,1.52);
   // Two actual longitudinal growing rows, alternating clustered upright herbs.
   for(const dx of [-.25,.25])for(let j=0;j<4;j++){const dz=-.57+j*.38;sprout(dx,dz,.81,j+(dx>0?3:0),j%2===0?1.23:.85);}
   for(const dx of [-.52,.52])b("wood",dx,.81,0,.12,.10,1.66);
   label(.45,-.58,.92);label(.45,.58,.92);
   if(p.side===1&&p.z> -2){
     // Physical specimen tag 01: raised numeral on the central-aisle side.
     // Seen from the aisle (-X), larger Z is the viewer’s left.
     // It does not imply species identity. Keep within the existing bed.
     b("stone",-.58,.95,0,.07,.28,.45);
     for(const dz of [.12-.063,.12+.063])b("iron",-.62,.95,dz,.014,.18,.024);
     for(const y of [.87,1.03])b("iron",-.62,y,.12,.014,.023,.13);
     b("iron",-.62,.95,-.10,.014,.18,.028);
     b("iron",-.62,1.03,-.075,.014,.022,.08);
   }
 }else if(type==="collection-study"){
   table();specimen(0,-.43,0,.89);specimen(0,.43,2,.89);
   b("stone",-.39,.91,0,.23,.028,.31);b("iron",-.42,.932,0,.055,.035,.25);
   label(.43,-.43);label(.43,.43);
 }else{
   b("stone",0,.33,0,1.24,.66,1.74);b("wood",0,.72,0,1.20,.14,1.70);
   for(let i=0;i<3;i++){const dz=-.54+i*.54;specimen(0,dz,(i+(p.side>0?1:0))%3,.80);label(.43,dz,1.00);}
 }
 // Four original didactic reliefs on the aisle-side of the existing herb
 // benches; full and incomplete samples share the fixed bench footprint.
 if(type.startsWith("herb-")){
  const i=(p.side===1?2:0)+(p.z> -2?1:0),dx=-p.side*.575;
  for(const [dz,complete] of [[-.43,true],[.43,false]]){
   b("stone",dx,1.14,dz,.065,.34,.38);const face=dx-p.side*.045;
   if(i===0){for(let k=0;k<(complete?3:1);k++)c("leafLight",face,1.06+k*.055,dz+(k-1)*.08,.09,.09,.055,6);}
   else if(i===1){for(let k=0;k<(complete?3:1);k++){const a=k*2.094;b("fern",face,1.17+Math.sin(a)*.06,dz+Math.cos(a)*.065,.025,.09,.09,0,a);}}
   else if(i===2){b("bloom",face,1.16,dz,.022,.17,.035);for(const q of complete?[-1,1]:[-1])b("bloom",face,1.08,dz+q*.052,.025,.04,.11,q*.6);}
   else{b("fern",face,1.14,dz,.025,.21,.028);for(let k=0;k<(complete?4:1);k++)b("petal",face,1.12+k*.043,dz+(k%2?.04:-.04),.03,.05,.07);}
  }
 }

 return out;
}
// Strong folded leaf silhouette. A ridge, tapered point and smooth outline
// replace the original tetrahedral clumps; the material is double-sided.
export function foldedLeafGeometry(width,height,depth){
 const p=[0,-height*.5,0,-width*.46,-height*.17,0,-width*.5,height*.12,0,-width*.29,height*.35,-depth*.12,0,height*.5, -depth*.32,width*.29,height*.35,-depth*.12,width*.5,height*.12,0,width*.46,-height*.17,0,0,0,depth*.50];
 const indices=[];for(let i=0;i<8;i++)indices.push(8,i,(i+1)%8);
 return {positions:p,indices};
}

export function laterHerbologyFixtureArt(p){
 const type=greenhouseFixtureType(p),out=[],x=p.x,z=p.z;
 const b=(m,dx,y,dz,w,h,d,ry=0,rz=0)=>out.push(part("box",m,x+dx,y,z+dz,w,h,d,{ry,rz}));
 const c=(m,dx,y,dz,top,bottom,h,tess=8)=>out.push(part("cyl",m,x+dx,y,z+dz,Math.max(top,bottom),h,Math.max(top,bottom),{top,bottom,tess}));
 // Additional original teaching models stay on existing bench footprints
 // (collection house and two botany supports). No new materials or batches.
 if(type.startsWith("collection-")||type.startsWith("botany-")&&p.z===-3.8){
  const index=type.startsWith("collection-")?(p.side===1?2:0)+(p.z> -2?1:0):p.side===-1?4:5;
  const dx=-p.side*.575,face=dx-p.side*.045;
  for(const [dz,complete] of [[-.43,true],[.43,false]]){
   b("stone",dx,1.13,dz,.06,.34,.38);
   if(index===0){for(let k=0;k<(complete?5:3);k++){const t=k*1.256;b("petal",face,1.15+Math.sin(t)*.085,dz+Math.cos(t)*.085,.025,.067,.075,0,t);}if(complete)c("bloom",face,1.15,dz,.07,.07,.045,6);}
   else if(index===1){if(complete){b("soil",face,1.08,dz-.06,.028,.085,.16);b("leafLight",face,1.18,dz+.045,.028,.12,.065);}else{b("bloom",face,1.16,dz,.028,.13,.15);for(const a of [-1,1])b("bloom",face,1.08,dz+.09*a,.025,.04,.07);}}
   else if(index===2){b("fern",face,1.15,dz,.025,.25,.025);for(let k=0;k<(complete?4:1);k++)for(const q of [-1,1])b("leafLight",face,1.04+k*.07,dz+q*.06,.025,.044,.11,q*.45);}
   else if(index===3){b("petal",face,1.21,dz,.025,.10,.20);if(complete)b("bloom",face,1.10,dz,.025,.17,.045);}
   else if(index===4){if(complete){b("wood",face,1.13,dz,.025,.18,.035);b("iron",face,1.03,dz,.025,.075,.13);}else{b("wood",face,1.14,dz,.025,.22,.03);b("iron",face,1.22,dz,.025,.045,.15);}}
   else{b("soil",face,1.12,dz,.025,.11,.26);if(complete){b("bloom",face,1.19,dz,.025,.08,.08);b("fern",face,1.15,dz,.025,.08,.023);}}
  }
 }
 return out;
}
