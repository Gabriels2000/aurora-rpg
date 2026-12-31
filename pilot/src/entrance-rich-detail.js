// Original ground-floor detailing constrained to old obstacle footprints
// and the .63m non-walkable margin between central gallery and side walls.
// No new collision, actors, lights, permissions, textures or material slots.
export const entranceGalleryFixtures=Object.freeze([-1,1].flatMap(side=>[
 {side,kind:"bench",x:side*13.92,z:-33.0,w:.60,d:2.35,y:0},
 {side,kind:"folio-case",x:side*13.94,z:-45.4,w:.58,d:2.72,y:2.28},
 {side,kind:"artifact-console",x:side*13.93,z:-54.8,w:.60,d:2.32,y:2.28},
 {side,kind:"planter",x:side*13.92,z:-30.95,w:.56,d:.56,y:0},
 {side,kind:"planter",x:side*13.92,z:-56.25,w:.56,d:.56,y:0}
]).map(Object.freeze));
export function drawEntranceRichDetail({box,cone,orb,ring,materials:m}){
 const {walnut,oak,brass,shadow,blue,wine,ivory,ember,ice,leaf,stone}=m;
 for(const f of entranceGalleryFixtures){
  const {side,x,z,kind,w,d,y}=f,front=x-side*.24;
  // The middle and northern galleries share an older walkable strip.
  // Their displays are securely wall-mounted ABOVE the 2.15m avatar,
  // never floor objects that a legacy player could walk through.
  const b=(mat,px,py,pz,...args)=>box(mat,px,py+y,pz,...args),
   c=(mat,px,py,pz,...args)=>cone(mat,px,py+y,pz,...args),
   o=(mat,px,py,pz,...args)=>orb(mat,px,py+y,pz,...args);
  if(kind==="bench"){
   b(walnut,x,.45,z,w,.16,d);b(blue,x,.55,z,w-.055,.12,d-.12);
   for(const q of [-1,1]){b(walnut,x,.25,z+q*.92,w-.1,.42,.22);b(brass,x,.15,z+q*.92,w-.03,.10,.25);}
   b(walnut,x+side*.22,.85,z,.10,.56,d);b(brass,x+side*.18,1.15,z,.14,.09,d+.04);
  }else if(kind==="folio-case"){
   // A shallow archive wall case with two horizontal rows of real books.
   b(walnut,x,.86,z,w,1.72,d);b(oak,front,.86,z,.07,1.52,d-.16);
   for(const y of [.18,.78,1.40]){
    b(oak,x,y,z,w,.075,d+.06);
    for(let n=0;n<9&&y<1.4;n++){
     const zz=z-1.07+n*.25,h=.33+.045*(n%4);
     b([wine,blue,leaf,ivory][(n+(y>.4?1:0))%4],front-side*.025,y+.06+h/2,zz,.09,h,.22);
     b(brass,front-side*.08,y+.12,zz,.018,.028,.17);
    }
   }
   for(const q of [-1,1])b(brass,front-side*.027,.86,z+q*(d/2-.06),.027,1.58,.08);
   b(brass,x,1.78,z,w,.075,d+.10);
   // Shelf's raised rune plaque and three shaped etched slips, no new
   // spell entitlement: these are ornamental academic specimens.
   b(shadow,front-side*.035,1.62,z,.055,.28,.66);
   b(ice,front-side*.075,1.62,z,.018,.21,.51);
   for(const q of [-1,0,1])b(brass,front-side*.087,1.62,z+q*.15,.018,.10,.10).rotation.x=Math.PI/4;
   for(const q of [-1,1])b(brass,x+side*.18,.10,z+q*.93,.18,.20,.14);
  }else if(kind==="artifact-console"){
   b(walnut,x,.60,z,w,1.20,d);b(oak,x,1.27,z,w,.14,d+.05);
   for(const q of [-1,1]){b(oak,front,.65,z+q*.54,.07,.63,.86);b(brass,front-side*.05,.77,z+q*.54,.04,.065,.22);}
   // Anchored brass and crystalline exhibits, miniature navigational instrument.
   for(const q of [-1,1]){c(brass,x,1.43,z+q*.71,.24,.31,.14,8);c(q>0?ice:leaf,x,1.67,z+q*.71,.025,.25,.36,6);}
   c(shadow,x,1.48,z,.36,.39,.28,8);c(brass,x,1.66,z,.33,.33,.08,8);
   o(ice,x,1.88,z,.31,.31,.31);
   if(ring){ring(brass,x,1.88+y,z,.44,.034,12,Math.PI/2,0);ring(brass,x,1.88+y,z,.46,.028,12,Math.PI/2,Math.PI/2);}
   // Open folio with splayed page covers and an engraved marker.
   for(const q of [-1,1]){
    b(wine,x,1.38,z-.34+q*.09,.25,.045,.18).rotation.x=q*.14;
    b(ivory,x,1.41,z-.34+q*.09,.22,.022,.16).rotation.x=q*.14;
    for(let n=0;n<3;n++)b(shadow,x-.07+n*.07,1.426,z-.34+q*.09,.018,.009,.11);
   }
   b(ivory,x-side*.07,1.36,z+.36,.22,.035,.31).rotation.y=.11;
   for(const q of [-1,1])b(brass,x+side*.18,.10,z+q*.76,.18,.20,.14);
  }else{
   c(walnut,x,.26,z,.43,.54,.52,7);c(brass,x,.55,z,.52,.52,.08,8);
   for(let n=0;n<5;n++){const a=n*2.399,dx=Math.cos(a)*.11,dz=Math.sin(a)*.11;
    b(n%2?leaf:blue,x+dx,.79+(n%3)*.07,z+dz,.11,.36,.17).rotation.z=(n%2?1:-1)*.28;}
  }
 }
 // Reception: existing two book alcoves, reception desks, lower wall
 // reliefs and the floor strip. Art remains inside existing footprint.
 for(const side of [-1,1]){
  const sx=side*7;
  for(const z of [-20.25,-19.78]){
   // Desk top itself is already collidable at x±7,z=-20.
   box(ivory,sx-side*.78,1.19,z,.49,.055,.32).rotation.y=side*.12;
   box(shadow,sx-side*.78,1.223,z,.26,.014,.018);
  }
  cone(shadow,sx+side*.68,1.20,-20.33,.20,.22,.10,6);
  cone(brass,sx+side*.68,1.29,-20.33,.12,.15,.08,6);
  // Different academy instruments at the two existing desks.
  if(side>0){
   cone(walnut,sx-side*.97,1.23,-20.46,.33,.41,.16,8);
   cone(brass,sx-side*.97,1.37,-20.46,.09,.12,.16,6);
   orb(ice,sx-side*.97,1.58,-20.46,.22,.22,.22);
   if(ring){ring(brass,sx-side*.97,1.58,-20.46,.43,.033,12,Math.PI/2,side*.3);ring(brass,sx-side*.97,1.58,-20.46,.40,.026,12,0,0);}
  }else{
   box(walnut,sx-side*.95,1.21,-20.52,.55,.07,.32);
   box(brass,sx-side*.95,1.26,-20.52,.46,.035,.27);
   box(blue,sx-side*.95,1.283,-20.52,.38,.022,.19);
   for(const q of [-1,0,1])box(ivory,sx-side*.95+q*.10,1.299,-20.52,.05,.011,.05).rotation.y=Math.PI/4;
  }
  box(ivory,sx+side*.65,1.46,-20.33,.035,.34,.05).rotation.z=side*.21;
  // These are surface reliefs, NOT extra wall collision. The lower section
  // always remains visible in classic cutaway, so they never hover.
  for(const z of [-16.6,-23.35]){
   const x=side*3.915;
   box(walnut,x,1.02,z,.045,1.04,1.40);box(brass,x-side*.031,1.02,z,.018,.91,1.27);
   box(side>0?wine:blue,x-side*.045,1.02,z,.016,.80,1.15);
   box(brass,x-side*.059,1.02,z,.018,.31,.31).rotation.x=Math.PI/4;
   for(const dz of [-.41,.41])box(ivory,x-side*.059,.93,z+dz,.018,.08,.14);
   for(const y of [.57,1.49])box(oak,x-side*.028,y,z,.06,.07,1.48);
  }
  for(const z of [-13.8,-18.4,-22.0,-25.1,-28.2]){
   box(brass,side*2.67,.025,z,.30,.014,.30).rotation.y=Math.PI/4;
   box(blue,side*2.67,.034,z,.15,.012,.15).rotation.y=Math.PI/4;
  }
 }
}
// Central gallery, finished as the approach to the well. Frames sit in the
// existing wall margin (outside x=±13.5). The mouth portraits sit on the
// blocked lip at z<-56.95. No new collision, light, texture or actor.
export function finishCentralGallery({box,picture,materials:m}){
 const {walnut,brass,wine,blue,leaf,ivory,shadow}=m;
 const paints=[wine,blue,leaf,ivory,wine,blue,leaf,ivory,wine];
 const zs=[-54.4,-53.05,-47.9,-46.2,-44.4,-42.7,-36.5,-34.9,-33.3];
 for(const side of [-1,1]){
  for(let i=0;i<zs.length;i++){
   const x=side*14.02,z=zs[i];
   box(walnut,x,2.55,z,.16,1.55,1.05);
   box(brass,x-side*.07,2.55,z,.05,1.38,.90);
   box(paints[i],x-side*.10,2.55,z,.03,1.18,.72);
   box(ivory,x-side*.125,2.86,z,.02,.20,.16);
   box(shadow,x-side*.125,2.32,z,.02,.40,.26);
  }
 }
 for(const [x,index] of [[-7.1,2],[0,3],[7.1,2]])picture(x,3.15,-57.02,index,1.35,1.7);
}
