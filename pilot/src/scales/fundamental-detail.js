// Original decorative kit for the first-year hall. Reuses the existing
// material-batched layers. Floor art is flush; new perimeter furnishings
// have matching shared collision footprints. No additional light or skill grant.
import {fundamentalFixtures} from "./fundamental-fixtures.js";
const brass="deae61",dark="263746",teak="704233",edge="a76a40",paper="ecce91",
 teal="206e74",copper="b77947",ruby="923d55",green="4f855f",blue="416c90";
const colors=[teal,ruby,blue,copper,green],tau=Math.PI*2;
export function enrichFundamental({base,walls,roof,glow,stations}){
 const {box,cyl}=base;
 let furnishings=0,symbols=0,libraryVolumes=0,studyObjects=0;
 function local(layer,x,y,z,a=0){
   const c=Math.cos(a),s=Math.sin(a);
   return (u,v,q,w,h,d,col,roll=0,yaw=0)=>layer.box(x+u*c+q*s,y+v,z-u*s+q*c,w,h,d,col,a+yaw,roll);
 }
 function book(b,x,y,z,color=teal,size=.66){
   b(x,y,z,size,.075,size*.68,color);
   b(x,y+.05,z,size*.91,.04,size*.62,paper);
   b(x,y+.078,z,size*.96,.025,size*.66,color);
   b(x-size*.42,y+.042,z,size*.13,.1,size*.74,brass);
   b(x,y+.095,z,size*.22,.015,size*.21,brass,0,Math.PI/4);
 }
 function openBook(b,x,y,z,size=1){
   b(x,y,z,size,.06,size*.69,teak);
   for(const s of [-1,1]){
     b(x+s*size*.255,y+.09,z,size*.49,.077,size*.64,paper,s*.12);
     b(x+s*size*.255,y+.137,z,size*.46,.016,size*.62,"f4dda4",s*.12);
     for(let j=0;j<5;j++)b(x+s*size*.25,y+.18,z-size*.23+j*size*.102,size*(j===4?.26:.34),.013,.013,"916c46",s*.12);
   }
   b(x,y+.16,z,.055,.03,size*.66,brass);
 }
 function crystal(x,y,z,d,h,tone){
   cyl(x,y+h*.25,z,d,h*.50,tone,6,.03);
   cyl(x,y-h*.25,z,.02,h*.50,tone,6,d/.02);
 }
 function vial(x,y,z,d,color){
   cyl(x,y+.13,z,d,.26,color,8,.86);
   cyl(x,y+.31,z,d*.42,.10,brass,8);
   cyl(x,y+.39,z,d*.47,.09,teak,8);
 }
 function rune(b,x,y,z,s,pattern=0,col=brass){
   // Original abstract school sigils; no external glyph texture is needed.
   b(x,y,z,.065*s,.026*s,.86*s,col,0,0);
   b(x,y,z,.065*s,.026*s,.65*s,col,0,Math.PI/2);
   for(const sign of [-1,1])b(x+sign*s*.17,y,z+sign*s*.19,.06*s,.026*s,.48*s,col,0,(pattern%2?1:-1)*Math.PI/4);
   b(x,y,z-s*.38,.15*s,.026*s,.15*s,col,0,Math.PI/4);
   symbols++;
 }
 function arc3(layer,x,y,z,r,n,tone,yaw=0){
   if(layer.ring){layer.ring(x,y,z,r*2,.055,tone,n,Math.PI/2,yaw);return;}
   const b=local(layer,x,y,z,yaw);
   for(let j=0;j<n;j++){
     const a=j*tau/n;
     b(r*Math.cos(a),r*Math.sin(a),0,2*r*Math.tan(Math.PI/n)*1.06,.055,.058,tone,a+Math.PI/2);
   }
 }
 function globe(x,y,z,r,tone){
   cyl(x,y-.39,z,.20,.78,brass,8);
   cyl(x,y-.76,z,.77,.10,teak,10);
   cyl(x,y-.71,z,.65,.05,brass,10);
   arc3(base,x,y,z,r,18,brass);
   arc3(base,x,y,z,r*.85,16,copper,Math.PI/2);
   arc3(base,x,y,z,r*.74,14,brass,Math.PI/4);
   for(let k=0;k<8;k++){const a=k*tau/8;
     const px=x+Math.cos(a)*r*.88,py=y+Math.sin(a)*r*.88;
     box(px,py,z,.055,.055,.052,k%2?paper:copper,0,a);
   }
   crystal(x,y,z,.28,.47,tone);furnishings++;
 }
 // Deliberately warm tiled floor borders and jewel-toned carpet only on
 // walkable aisle. Thin relief, no new collision or floating surfaces.
 for(const s of [-1,1]){
   box(s*3.1,.014,9.0,.07,.021,12.65,brass);
   box(s*2.87,.010,9.0,.14,.019,12.65,copper);
   box(s*1.68,.012,9.0,2.35,.026,12.65,teal);
   for(let j=0;j<8;j++){
      const z=3.7+j*1.63;
      box(s*1.64,.030,z,.35,.023,.35,brass,Math.PI/4);
      box(s*1.64,.044,z,.18,.023,.18,"a8d5bd",Math.PI/4);
   }
 }
 // Large mosaic rosette around the original practice plate, leaving its
 // active mesh and motion unchanged. Dedicated color/mark per exercise.
 for(let j=0;j<12;j++){
   const a=j*tau/12,x=Math.sin(a)*3.42,z=Math.cos(a)*3.42;
   const b=local(base,x,0,z,a);
   rune(b,0,.12,0,.67,j,j%2?paper:brass);
   b(0,.12,.46,.19,.024,.19,colors[j%5],0,Math.PI/4);
 }
 for(let j=0;j<8;j++){
   const a=j*tau/8;
   box(Math.sin(a)*4.80,.027,Math.cos(a)*4.80,.20,.026,.62,copper,a);
   // Low ornamental compass fringe marks the clear demonstration zone.
   const b=local(base,Math.sin(a)*4.95,0,Math.cos(a)*4.95,a);
   b(0,.033,0,.42,.019,.42,teal,0,Math.PI/4);
   for(const s of [-1,1])b(s*.23,.043,.13,.06,.016,.36,brass,0,s*.55);
 }
 furnishings++;
 for(const [i,st] of stations.entries()){
   const {x,z,spell}=st,accent=colors[i];
   // Individual station sigil engraved into a floor medallion.
   cyl(x,.026,z,3.35,.046,brass,24);
   cyl(x,.054,z,3.22,.018,"314850",24);
   for(let j=0;j<12;j++){
      const a=j*tau/12;
      box(x+1.42*Math.sin(a),.074,z+1.42*Math.cos(a),.09,.014,.17,accent,a);
   }
   const b=local(base,x,0,z);
   rune(b,0,.08,1.12,.72,i,paper);
   // Trim and side markings stay within the pedestal's existing base.
   cyl(x,.11,z,1.19,.14,teak,8);
   cyl(x,.20,z,1.15,.075,brass,8);
   for(let j=0;j<4;j++){
      const a=j*tau/4;
      box(x+.53*Math.sin(a),.68,z+.53*Math.cos(a),.085,.67,.075,brass,a);
   }
   cyl(x,.88,z,1.20,.065,edge,8);
   // Motus rail spans the established wider collision. Its copper stops
   // and engraved brass scale use the existing horizontal rail.
   if(spell==="motus"){
      for(const s of [-1,1]){
        box(x+s*1.33,1.29,z,.12,.22,.32,brass);
        for(let j=0;j<5;j++)box(x+s*(.22+j*.2),1.195,z+.17,.045,.02,.095,brass);
      }
   }else if(spell==="lumen"){
     for(let j=0;j<4;j++){
       const a=j*tau/4;
       box(x+.42*Math.sin(a),1.24,z+.42*Math.cos(a),.07,.25,.07,brass);
     }
     cyl(x,1.25,z,.40,.04,teak,10);
   }else if(spell==="clarus"){
      arc3(base,x,1.74,z,.58,18,brass,Math.PI/2);
   }else if(spell==="custodia_minor"){
      for(const s of [-1,1])box(x+s*.60,1.38,z,.075,.52,.10,brass);
   }else{
      arc3(base,x,1.3,z,.49,16,brass,Math.PI/2);
   }
   // Small front plaque with contrasting icon. It is flush on the pedestal.
   b(0,.64,.68,.57,.35,.035,teal);
   b(0,.64,.704,.29,.18,.02,brass,Math.PI/4);
   // A distinct copper-and-ivory identity plaque around the medallion's
   // cardinal marks, permanently separated from the animated spell piece.
   for(const sign of [-1,1]){
      b(sign*.95,.080,.0,.26,.018,.26,accent,0,Math.PI/4);
      b(sign*.95,.093,.0,.11,.018,.11,paper,0,Math.PI/4);
   }
   for(let k=0;k<3;k++)b(-.18+k*.18,.43,.706,.09,.032,.022,k===i%3?paper:copper);
   furnishings+=2;
 }
 // Existing six plain cabinets become study-display stands: each has
 // unique tools and books, without extending its collision footprint.
 for(const side of [-1,1])for(let j=0;j<3;j++){
   const x=side*5,z=-5+j*4,b=local(base,x,0,z);
   b(0,1.08,0,1.12,.13,1.09,edge);
   b(0,.105,0,1.12,.15,1.08,teak);
   b(0,.50,.562,.84,.70,.022,j===1?teal:dark);
   b(0,.49,.581,.26,.26,.020,brass,Math.PI/4);
   // Lock, drawer and engraved catalog band are separate crafted fittings.
   b(0,.87,.564,.86,.12,.035,teak);
   b(0,.87,.590,.27,.06,.035,brass);
   b(0,.23,.575,.62,.095,.021,edge);
   for(const v of [-1,1])b(v*.22,.23,.591,.11,.055,.02,paper);
   for(const v of [-1,1])b(v*.37,.50,.585,.028,.62,.02,brass);
   if(j===0){
     openBook(b,0,1.18,.11,.79);
     vial(x-.37,1.16,z-.34,.16,side===1?green:blue);
     crystal(x+.32,1.39,z-.25,.21,.34,"70b4b7");
   }else if(j===1){
     globe(x,1.93,z,.43,side===1?"d5ae62":"79c5c8");
     book(b,-.29,1.19,.31,ruby,.39);
   }else if(side===1){
     for(let k=0;k<3;k++)vial(x-.34+k*.32,1.15,z-.18,.23,[green,blue,copper][k]);
     openBook(b,0,1.17,.28,.70);
   }else{
     crystal(x,1.6,z,.42,.75,"59aeb0");
     for(const s of [-1,1])crystal(x+s*.32,1.34,z+.18,.17,.28,s===1?"b7a56f":"577d9d");
     book(b,0,1.18,.37,teal,.66);
   }
   furnishings+=2;
 }
 // Study desks remain exactly where seating/collision was originally
 // authored; the foreground is no longer a row of empty tables.
 for(const s of [-1,1])for(let j=0;j<3;j++){
   const b=local(base,s*(6+j*3.5),0,12.4,s*.12);
   openBook(b,0,1.13,.04,.71);
   b(-.49,1.115,-.15,.22,.066,.32,ruby,0,.18);
   b(.48,1.165,.29,.18,.15,.17,colors[(j+1)%5]);
   b(.48,1.25,.29,.11,.04,.10,brass);
   // Stored leather satchel, visibly hanging beneath the existing desk;
   // keeps the walking footprint of the original seat untouched.
   b(-.49,.55,.20,.31,.42,.24,j%2?ruby:teak,-.08);
   b(-.49,.77,.32,.33,.12,.045,edge,-.08);
   b(-.49,.59,.335,.065,.37,.025,brass,-.08);
   b(.14,1.17,-.31,.08,.13,.13,dark);b(.19,1.38,-.29,.038,.38,.045,paper,-.48);
   furnishings+=2;
 }
 // Original perimeter study counters. Furniture and collision share a
 // single authored plan; props stay on the top or inside visible shelves.
 function plinth(b,u,v,q,w,d,accent){
   b(u,v,q,w,.12,d,teak);
   b(u,v+.08,q,w*.91,.045,d*.90,brass);
   b(u,v+.112,q,w*.76,.026,d*.76,accent);
 }
 function spine(b,u,v,q,w,h,color,lean=0){
   b(u,v+h/2,q,w,h,.26,color,lean);
   b(u,v+h*.21,q+.143,w*.76,.025,.025,brass,lean);
   b(u,v+h*.79,q+.143,w*.68,.026,.025,brass,lean);
   libraryVolumes++;
 }
 function scroll(b,u,v,q,size=.5,color=paper){
   b(u,v+.035,q,size,.055,.26,color,0,.13);
   b(u-size*.44,v+.083,q,.09,.10,.28,teak);
   b(u+size*.44,v+.083,q,.09,.10,.28,teak);
   b(u,v+.085,q,.045,.025,.29,ruby,0,.13);
 }
 function scrollChart(b,u,v,q,size=.72){
   b(u,v+.020,q,size,.028,.50,paper,0,-.08);
   b(u,v+.042,q,.60*size,.015,.40,blue,0,.08);
   b(u,v+.055,q,.50*size,.016,.26,paper,0,.08);
   for(let j=0;j<3;j++)b(u-.16+j*.15,v+.07,q,.04,.012,.30,teak,0,j*.52);
   b(u,v+.074,q,.15,.012,.15,brass,0,Math.PI/4);
 }
 function bottle(b,u,v,q,size=.24,color=teal){
   b(u,v+.11*size/.24,q,size,.22*size/.24,size,color);
   b(u,v+.28*size/.24,q,size*.47,.14*size/.24,size*.47,brass);
   b(u,v+.37*size/.24,q,size*.6,.06*size/.24,size*.6,teak);
 }
 function gem(b,u,v,q,size=.29,col="79c5c8"){
   b(u,v+.26,q,size,size,size,col,Math.PI/4,Math.PI/4);
   b(u,v+.10,q,size*.76,.12,size*.76,brass);
 }
 function miniOrrery(b,u,v,q,size=.44){
   plinth(b,u,v+.07,q,.66,.54,teal);
   b(u,v+.38,q,.09,.57,.09,brass);
   for(let j=0;j<10;j++){
     const a=j*tau/10;
     b(u+Math.cos(a)*size,v+.72+Math.sin(a)*size,q,.32,.045,.07,brass,a+Math.PI/2);
   }
   b(u,v+.72,q,.24,.24,.24,"82c5be",Math.PI/4);
   b(u+.40,v+.53,q,.15,.15,.15,copper,Math.PI/4);
 }
 function bench(f,i){
   const {x,y,z,w,d,yaw,kind}=f,b=local(base,x,y,z,yaw),accent=colors[i%5];
   const half=w*.5;
   // Recessed cupboards, shelving and paneling are actual modeled volumes.
   b(0,.60,0,w,.11,d,edge);
   b(0,1.18,0,w,.12,d,edge);
   b(0,.10,0,w-.015,.16,d-.03,teak);
   b(0,.67,-d*.39,w-.15,1.05,.12,teak);
   for(const s of [-1,1]){
     b(s*(half-.085),.63,0,.13,1.06,d-.09,teak);
     b(s*(half-.06),.64,d*.47,.08,.83,.035,brass);
   }
   b(0,.63,0,.09,1.04,d-.08,teak);
   // A lower door or assay box on one side, densely packed shelf opposite.
   const sg=i%2?1:-1;
   b(sg*half*.50,.35,d*.40,half*.82,.40,.07,accent);
   b(sg*half*.50,.35,d*.453,.18,.18,.02,brass,Math.PI/4);
   for(let k=0;k<5;k++){
     const h=.29+((i*9+k*3)%6)*.034;
     spine(b,-sg*half*.5-.40+k*.20,.19,d*.31,.17,h,colors[(k+i)%5],k===3?.08:0);
   }
   for(let k=0;k<5;k++){
     const h=.29+((i+k)%4)*.034;
     spine(b,sg*half*.5-.40+k*.20,.66,d*.31,.17,h,colors[(k+i+2)%5]);
   }
   b(-sg*half*.5,.80,d*.32,.68,.27,.09,teal);
   b(-sg*half*.5,.80,d*.38,.26,.16,.02,brass,Math.PI/4);
   // Decorative painted side plates contrast with surrounding materials.
   b(0,1.22,d*.47,w*.93,.045,.025,brass);
   const baseY=1.25,L=-w*.30,R=w*.29;
   if(kind==="botanical"){
     // Teaching herbarium: fern folio, sealed sample pots and mortar.
     openBook(b,L,baseY,.11,.69);
     for(let j=0;j<3;j++){
       const u=R-.33+j*.28;
       b(u,baseY+.115,-.22,.22,.23,.21,teak);
       b(u,baseY+.24,-.22,.25,.04,.25,brass);
       for(let k=0;k<4;k++)b(u+Math.sin(k)*.095,baseY+.40,-.22+Math.cos(k)*.06,.085,.29,.055,k%2?green:"78955e",Math.sin(k)*.62,k*.785);
     }
     plinth(b,R,baseY+.04,.22,.48,.35,"3e6951");b(R,baseY+.17,.22,.30,.14,.27,dark);b(R+.05,baseY+.25,.22,.055,.24,.055,teak,-.8);
   }else if(kind==="rune"){
     openBook(b,L,baseY,.11,.70);
     for(let j=0;j<3;j++){const u=-.17+j*.36;plinth(b,u,baseY,.00,.32,.30,blue);rune(b,u,baseY+.16,.00,.25,j,paper);}
     scroll(b,R,baseY,-.29,.45);gem(b,R,baseY,.26,.25,"b8866f");
   }else if(kind==="celestial"){
     miniOrrery(b,L,baseY,.0,.47);
     scrollChart(b,R,baseY,.10,.83);
     for(let j=0;j<3;j++)gem(b,.08+j*.25,baseY,-.29,.14,colors[(i+j)%5]);
   }else if(kind==="alchemy"){
     // Stylized teaching retort: purely fictional and decorative.
     plinth(b,L,baseY+.015,-.05,.60,.51,ruby);
     b(L,baseY+.38,-.05,.36,.45,.30,blue);b(L,baseY+.68,-.05,.12,.20,.12,brass);
     b(L+.19,baseY+.74,-.05,.43,.055,.055,brass,.12);
     b(L+.39,baseY+.45,-.05,.06,.53,.06,brass);
     bottle(b,L+.39,baseY+.10,-.05,.23,green);
     for(let j=0;j<4;j++)bottle(b,R-.36+j*.23,baseY,-.23,.19,colors[(i+j)%5]);
     openBook(b,R,baseY,.23,.64);
   }else if(kind==="crystal"){
     plinth(b,L,baseY+.02,0,.86,.64,teal);
     for(let j=0;j<5;j++){const a=j*tau/5;gem(b,L+.29*Math.sin(a),baseY+.14+.07*j,.16*Math.cos(a),.19+.035*j,j%2?"79c8c0":"d8ad73");}
     miniOrrery(b,R,baseY,.04,.33);scroll(b,.08,baseY,.29,.32);
   }else if(kind==="archive"){
     for(let j=0;j<3;j++)book(b,L,baseY+.10*j,-.09,colors[j],.53-j*.04);
     for(let j=0;j<3;j++)scroll(b,.0+j*.22,baseY,.20-j*.04,.37);
     b(R,baseY+.21,-.06,.45,.40,.40,teak);b(R,baseY+.44,-.06,.48,.07,.42,edge);b(R,baseY+.23,.16,.13,.14,.045,brass);
   }else if(kind==="map"){
     scrollChart(b,L,baseY,.04,.79);
     miniOrrery(b,R,baseY,-.02,.29);
     scroll(b,.15,baseY,-.27,.37);b(.1,baseY+.14,.21,.21,.27,.12,ruby);
   }else if(kind==="collection"){
     plinth(b,L,baseY+.01,.03,.84,.59,dark);
     gem(b,L-.22,baseY+.14,.06,.22,"a5d8c4");gem(b,L+.04,baseY+.26,-.09,.32,"dcbd7d");gem(b,L+.26,baseY+.14,.06,.19,"be7f9b");
     for(let j=0;j<3;j++)bottle(b,R-.30+j*.30,baseY,-.21,.18,colors[j+1]);
     openBook(b,R,baseY,.25,.67);
   }else if(kind==="calligraphy"){
     openBook(b,L,baseY,.05,.85);
     for(let j=0;j<3;j++)scroll(b,R-.20+j*.16,baseY,-.19,.34);
     scrollChart(b,R,baseY,.22,.60);
     b(0,baseY+.12,-.18,.16,.19,.15,teak);b(.08,baseY+.34,-.18,.045,.36,.05,paper,-.48);
   }else if(kind==="mechanical"){
     // Mechanical teaching model: two brass cogs and a sliding carriage.
     plinth(b,L,baseY+.015,0,.84,.60,blue);
     for(const side of [-1,1]){
       const u=L+side*.23,v=baseY+.43;const r=side<0?.30:.22;
       for(let j=0;j<10;j++){const a=j*tau/10;b(u+Math.cos(a)*r,v+Math.sin(a)*r,0,.16,.06,.09,brass,a+Math.PI/2);}
       for(let j=0;j<3;j++)b(u,v,0,.046,r*1.8,.07,copper,j*Math.PI/3);
     }
     b(R,baseY+.10,0,.76,.09,.48,teak);b(R,baseY+.22,0,.38,.18,.35,blue);b(R,baseY+.33,0,.44,.04,.38,brass);
     scrollChart(b,0,baseY,.31,.53);
   }else if(kind==="seals"){
     // Three original reversible training seals and a bound reference.
     for(let j=0;j<3;j++){
       const u=L+.36*j;
       plinth(b,u,baseY,0,.32,.44,colors[j]);rune(b,u,baseY+.15,0,.28,j,brass);
       b(u,baseY+.215,-.07,.18,.12,.15,colors[j],0,Math.PI/4);
     }
     openBook(b,R,baseY,.13,.75);
     b(R,baseY+.20,-.26,.36,.34,.12,teal,Math.PI/4);b(R,baseY+.20,-.19,.17,.17,.04,brass,Math.PI/4);
   }else if(kind==="optics"){
     // A stand-mounted pair of filters, a small prism and optical chart.
     plinth(b,L,baseY,0,.75,.54,blue);
     b(L,baseY+.37,0,.10,.62,.10,brass);
     for(let j=0;j<2;j++){const u=L-.22+.44*j;for(let k=0;k<10;k++){const a=k*tau/10;b(u+Math.cos(a)*.26,baseY+.70+Math.sin(a)*.26,.02,.20,.045,.05,brass,a+Math.PI/2);}b(u,baseY+.70,.06,.22,.22,.14,j?"be7f9b":"6ab7b2",Math.PI/4);}
     gem(b,R-.16,baseY,.15,.37,"b1d8bb");scrollChart(b,R,baseY,-.18,.56);
   }else if(kind==="minerals"){
     // A categorized display tray with three mineral forms, catalog folio.
     plinth(b,L,baseY,.05,.86,.61,dark);
     for(let j=0;j<3;j++){
       gem(b,L-.27+j*.27,baseY+.12,.07,.20+.06*j,["9ccbc5","b987a8","e0b777"][j]);
       b(L-.27+j*.27,baseY+.175,.25,.20,.02,.1,paper);
     }
     openBook(b,R,baseY,.10,.73);
     b(R,baseY+.17,-.27,.42,.34,.12,ruby,Math.PI/4);
   }else if(kind==="pigment"){
     // Ink mixing tray, sealed pigment drawers and colored quills.
     plinth(b,L,baseY,.0,.82,.61,teal);
     for(let j=0;j<6;j++){const u=L-.23+(j%3)*.23,q=-.14+Math.floor(j/3)*.28;b(u,baseY+.18,q,.18,.12,.17,colors[j%5]);b(u,baseY+.25,q,.19,.035,.18,brass);}
     openBook(b,R,baseY,.05,.72);
     for(let j=0;j<3;j++)b(R-.25+j*.18,baseY+.22,-.26,.045,.27,.045,colors[(j+2)%5],-.38);
   }else if(kind==="sigils"){
     // Rotating lesson wheel and engraved practice cards (decorative).
     plinth(b,L,baseY+.015,0,.61,.56,ruby);
     b(L,baseY+.33,0,.12,.51,.12,brass);
     for(let j=0;j<12;j++){const a=j*tau/12;b(L+Math.cos(a)*.37,baseY+.69+Math.sin(a)*.37,0,.20,.05,.07,brass,a+Math.PI/2);}
     b(L,baseY+.69,.02,.40,.40,.14,teal,Math.PI/4);
     for(let j=0;j<3;j++){const u=R-.30+j*.27;plinth(b,u,baseY,.14,.24,.28,blue);rune(b,u,baseY+.15,.14,.19,j,paper);}
     scroll(b,R,baseY,-.22,.52);
   }else if(kind==="lectern"){
     // Tall open study lectern above the reference shelves.
     plinth(b,L,baseY+.04,0,.66,.54,teal);
     b(L,baseY+.50,0,.16,.74,.17,teak);b(L,baseY+.86,0,.83,.09,.58,edge);
     openBook(b,L,baseY+.94,0,.73);
     scrollChart(b,R,baseY,.10,.67);
     bottle(b,R+.16,baseY,-.25,.18,blue);b(R-.14,baseY+.28,-.25,.04,.38,.05,paper,.30);
   }else if(kind==="measuring"){
     // Brass scales with twin suspended pans, plus matched specimens.
     plinth(b,L,baseY,0,.74,.57,blue);
     b(L,baseY+.39,0,.10,.72,.10,brass);b(L,baseY+.73,0,.72,.065,.08,brass,.14);
     for(const q of [-1,1]){const u=L+q*.29;b(u,baseY+.53,0,.04,.32,.045,brass);b(u,baseY+.34,0,.28,.07,.27,copper);b(u,baseY+.37,0,.16,.10,.15,teal);}
     for(let j=0;j<3;j++)gem(b,R-.29+j*.29,baseY,.14,.16+.04*j,colors[j]);scrollChart(b,R,baseY,-.20,.62);
   }else if(kind==="relic"){
     // Carved school miniature and an archived manuscript within case.
     plinth(b,L,baseY,0,.76,.56,dark);
     for(const side of [-1,1]){b(L+side*.27,baseY+.38,0,.13,.51,.13,brass);b(L+side*.27,baseY+.66,0,.18,.09,.16,edge);}
     b(L,baseY+.70,0,.72,.08,.28,teak);b(L,baseY+.49,.03,.28,.36,.17,teal,Math.PI/4);
     openBook(b,R,baseY,.09,.66);scroll(b,R,baseY,-.25,.46);
   }else if(kind==="restore"){
     // Fragment reassembly tray with fitted grooves and seal reference.
     plinth(b,L,baseY,0,.82,.59,teal);
     for(let j=0;j<5;j++){const a=j*tau/5;const x=L+.23*Math.sin(a),z=.17*Math.cos(a);b(x,baseY+.17,z,.20,.11,.14,paper,0,a);}
     gem(b,R,baseY,.02,.31,"a9c5bd");
     scrollChart(b,R,baseY,-.23,.58);scroll(b,R,baseY,.26,.46);
   }else{
     miniOrrery(b,L,baseY,0,.43);
     plinth(b,R,baseY,.0,.67,.57,blue);
     b(R,baseY+.43,0,.17,.74,.17,brass);
     b(R,baseY+.82,0,.83,.08,.09,brass,-.28);
     b(R-.35,baseY+.93,0,.15,.33,.32,teal,-.28);
     b(R+.33,baseY+.73,0,.12,.24,.23,brass,-.28);
     scroll(b,0,baseY,.30,.38);
   }
   // Counts are independent composition groups: furniture, book collection,
   // reading tools, specialty primary apparatus and secondary curated set.
   furnishings+=5;studyObjects+=3;
 }
 fundamentalFixtures.forEach(bench);
 // Original diagrams painted along the edges of the existing floor, not
 // volume geometry. Each quadrant has a different chromatic pathway.
 for(const s of [-1,1]){
   box(s*16.0,.014,2.0,1.75,.023,25.0,"344e54");
   box(s*15.15,.03,2.0,.045,.022,25,brass);
   box(s*16.85,.03,2.0,.045,.022,25,brass);
   for(let j=0;j<10;j++){
     const z=-10+j*2.4;
     box(s*16,.038,z,.38,.022,.38,colors[(j+(s===1?1:0))%5],Math.PI/4);
     box(s*16,.051,z,.19,.019,.19,paper,Math.PI/4);
   }
 }
 // Six substantial wall display panels. The depth is entirely inside
 // the existing wall-collider strip, so they cannot narrow a corridor.
 for(const side of [-1,1])for(let j=0;j<5;j++){
   const z=-11.4+j*5.45,a=-side*Math.PI/2;
   const b=local(walls,side*17.37,0,z,a);
   b(0,2.55,.47,3.3,3.1,.045,teak);
   b(0,2.55,.52,2.89,2.72,.033,j%2?dark:teal);
   for(const s of [-1,1]){
     b(s*1.47,2.55,.58,.082,2.83,.055,brass);
     b(0,2.55+s*1.41,.58,2.96,.08,.055,brass);
   }
   // The upper part is a field guide chart: concentric engraved ring,
   // schematic stars, and two independent pictograms.
   for(let k=0;k<12;k++){
     const t=k*tau/12;
     b(Math.cos(t)*.72,2.91+Math.sin(t)*.72,.59,.35,.04,.045,brass,t+Math.PI/2);
   }
   b(0,2.91,.62,.29,.29,.05,colors[(j+1)%5],Math.PI/4);
   // Ten distinctive plaques provide an original visual syllabus instead
   // of repeating the same circular diagram. Thin linework remains batched.
   const motif=j+(side===1?5:0),color=colors[motif%5];
   for(let n=0;n<3;n++){
      const a=(n+motif*.27)*tau/3;
      b(Math.cos(a)*.43,2.91+Math.sin(a)*.43,.635,.38,.028,.025,paper,a+Math.PI/2);
      b(Math.cos(a)*.52,2.91+Math.sin(a)*.52,.64,.10,.10,.025,color,Math.PI/4);
   }
   for(let n=0;n<2+(motif%3);n++)
      b(-.58+n*.23,2.16,.635,.12,.10,.024,motif%2?brass:paper,n*.44);
   b(0,3.70,.625,.55,.085,.035,color);
   for(let n=0;n<4;n++){
     b(-1+n*.66,1.54,.60,.30,.043,.04,paper);
     b(-1+n*.66,1.41,.60,.24,.035,.04,brass);
   }
   // Compact relief portraits of techniques along wall, decorative only.
   b(-1.08,3.5,.58,.18,.18,.05,paper,Math.PI/4);
   b(1.08,3.5,.58,.18,.18,.05,paper,Math.PI/4);
   furnishings+=2;
 }
 // Gallery tables: charts and arcane instruments above the existing
 // books. Keep the upper walkway and access stair untouched.
 for(let j=-1;j<=1;j++){
   const x=j*4.5,z=-13.65,b=local(base,x,6,z);
   openBook(b,-.3,1.45,.12,.9);
   for(let k=0;k<2;k++)book(b,.38+k*.29,1.43+.09*k,-.38,colors[(j+3+k)%5],.28);
   vial(x-1.21,7.31,z+.13,.19,"5b9c94");
   if(j===0)globe(x+.88,8.27,z-.08,.51,"9fc9c5");
   else crystal(x+.81,7.76,z+.17,.34,.60,j===1?"5ba8a8":"d4aa68");
   // Bound field journal and sealed parchment added to each gallery station.
   for(let k=0;k<2;k++)scroll(b,-.94+k*.28,1.34,-.41,.29);
   book(b,1.19,1.40,.29,j===1?ruby:teal,.35);
   b(.32,1.56,.44,.12,.19,.13,teak);b(.35,1.73,.44,.035,.26,.045,paper,-.40);
   furnishings+=2;
 }
 // Two sculpted gallery rail banner groups in the established rail plane.
 // Their lower edges are high above the ground walking volume.
 for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const x=side*(4.5+j*3.6),z=-11.88;
      walls.box(x,5.42,z,1.02,1.06,.055,j%2?ruby:teal);
      walls.box(x,5.96,z,1.15,.10,.095,brass);
      walls.box(x,4.90,z,1.02,.075,.095,brass);
      walls.box(x,5.45,z+.04,.40,.40,.045,brass,0,Math.PI/4);
      walls.box(x,5.45,z+.07,.22,.22,.04,colors[(j+1)%5],0,Math.PI/4);
    }
    furnishings++;
 }
 // Bronze gallery rail fittings, ceiling coffers and low-cost pendant
 // crystals. Emissive segments provide legibility, not light sources.
 for(let j=0;j<6;j++){
   const z=-17+34*(2*j+1)/6;
   roof.box(0,13.2,z,4.5,.15,1.0,edge);
   for(const s of [-1,1]){
      roof.box(s*5.5,12.99,z,3.5,.18,.4,brass);
      roof.box(s*11.3,13.21,z,3.15,.17,.24,edge);
   }
   const y=10.67;
   for(let k=0;k<12;k++){
      const a=k*tau/12;
      roof.box(Math.sin(a)*1.32,y,z+Math.cos(a)*1.32,.74,.11,.08,brass,a+Math.PI/2);
      if(k%3===0){
        roof.cyl(Math.sin(a)*1.32,y-.22,z+Math.cos(a)*1.32,.24,.42,brass,6);
        glow.cyl(Math.sin(a)*1.32,y-.56,z+Math.cos(a)*1.32,.22,.32,"d9ad66",6,.02);
      }
   }
 }
 return Object.freeze({furnishings,symbols,libraryVolumes,studyObjects,newFootprints:fundamentalFixtures.length,lightsAdded:0});
}
