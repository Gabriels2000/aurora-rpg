// Three original, anonymous sculptural designs. No names, genders or
// narrative identities are inferred; original house emblems and attributes remain.
const T=Math.PI*2;
const P=[{stone:'a69a7d',face:'b3ab95',shade:'756b56',trim:'b8a781',metal:'b59a63',tone:'d8b978'},
 {stone:'829ba6',face:'a3b6bc',shade:'506b7a',trim:'adbfbd',metal:'999a83',tone:'77a9ca'},
 {stone:'849478',face:'a0af91',shade:'53694e',trim:'b5bb91',metal:'9e9563',tone:'708c60'}];
// Each ring is individually shaped in real-world sculpture units. Alternating
// crests and recesses describe continuous, deep-carved folds, not applied stripes.
function loft(rows,n=10,profile='fold'){
 const positions=[],indices=[],vertexShade=[],sculpturalUV=[];
 for(const [j,[y,rx,rz,x=0,z=0,f=0]] of rows.entries())for(let k=0;k<n;k++){
  const a=k*T/n,r=1+f*(Math.cos(a*(profile==='hair'?3:Math.floor(n/2)))+.22*Math.sin(a*3+j*.8));
  positions.push(x+Math.cos(a)*rx*r,y,z+Math.sin(a)*rz*r);
  // Baked mineral variation along each carved fold and ring, normalized
  // independently of sculpture height so tall garments do not wash white.
  const h=j/Math.max(1,rows.length-1),ridge=Math.cos(a*(profile==='hair'?3:Math.floor(n/2)));
  vertexShade.push(Math.max(.68,Math.min(1.14,.87+.12*h+.10*ridge+.045*Math.sin(a*3+j*.73))));sculpturalUV.push(k/n,h);
 }
 for(let j=0;j<rows.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=(j+1)*n+(k+1)%n,d=(j+1)*n+k;indices.push(a,b,c,a,c,d);}
 for(const [j,rev] of [[0,false],[rows.length-1,true]]){const [y,,,x=0,z=0]=rows[j],v=positions.length/3;positions.push(x,y,z);vertexShade.push(.88);sculpturalUV.push(.5,j===0?0:1);for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;indices.push(v,...(rev?[b,a]:[a,b]));}}
 return {positions,indices,vertexShade,sculpturalUV};
}
const wedge={positions:[-.5,.5,-.5,.5,.5,-.5,-.38,-.5,-.5,.38,-.5,-.5,0,-.22,.5,0,.23,.24],indices:[0,1,5,1,3,5,3,4,5,3,2,4,2,0,5,2,5,4,0,2,3,0,3,1]};
// Low-relief cabochon and almond eyelid: actual raised/chiselled stone,
// no black flat decal or alpha. Eight triangles, closed back.
const relief={positions:[0,.5,0,.5,0,0,0,-.5,0,-.5,0,0,0,0,.5,0,0,-.04],indices:[0,1,4,1,2,4,2,3,4,3,0,4,0,5,1,1,5,2,2,5,3,3,5,0]};
// Wall-mounted relief back faces are entirely buried in the solid plinth.
const mountedRelief={positions:relief.positions.slice(0,15),indices:relief.indices.slice(0,12)};
// Give the front of a facial ring three dedicated brow/cheek/nose points.
// The socket contour is carved into the profile; no eyes on a flat sheet.
function portrait(rows,kind){
 const angles=[0,35,63,90,117,145,180,230,270,310].map(v=>v*Math.PI/180),positions=[],indices=[],vertexShade=[];
 for(const [j,[y,rx,rz,x=0,z=0]] of rows.entries())for(let k=0;k<10;k++){
  const a=angles[k],front=Math.sin(a),orbital=j===3&&(k===2||k===4)?-.075:0,cheek=j===2&&(k===2||k===4)?[.055,.065,.09][kind]:0;
  positions.push(x+Math.cos(a)*rx,y,z+front*rz+orbital+cheek);
  // Recessed orbits and temples read as chiseled stone, with warm cheek
  // highlights and distinct cold shadows without black painted apertures.
  vertexShade.push(.83+.17*Math.max(0,front)+.04*Math.sin(j*1.2+kind)+(orbital<0?-.11:0)+(cheek>0?.045:0));
 }
 for(let j=0;j<rows.length-1;j++)for(let k=0;k<10;k++){const a=j*10+k,b=j*10+(k+1)%10,c=(j+1)*10+(k+1)%10,d=(j+1)*10+k;indices.push(a,b,c,a,c,d);}
 for(const [j,rev] of [[0,false],[rows.length-1,true]]){const [y,,,x=0,z=0]=rows[j],a=positions.length/3;positions.push(x,y,z);vertexShade.push(.88);for(let k=0;k<10;k++){const u=j*10+k,v=j*10+(k+1)%10;indices.push(a,...(rev?[v,u]:[u,v]));}}
 return {positions,indices,vertexShade};
}
const palm=loft([[-.25,.10,.15],[-.03,.20,.17],[.20,.14,.11]],6);
// An open arc of stone relief, integrated in the crown/attribute. Much cheaper
// than a torus: closed-volume beveled strip, front, back and radial edges.
function arc(r,width,depth,start,end,n){const positions=[],indices=[];for(let k=0;k<=n;k++){const a=start+(end-start)*k/n;for(const z of [-depth/2,depth/2])for(const s of [-1,1])positions.push(Math.cos(a)*(r+s*width*.5),Math.sin(a)*(r+s*width*.5),z);}
 for(let k=0;k<n;k++)for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){let u=k*4;indices.push(u+a,u+b,u+4+b,u+a,u+4+b,u+4+a);}if(end-start<T-.0001)indices.push(0,2,3,0,3,1,n*4,n*4+1,n*4+3,n*4,n*4+3,n*4+2);return {positions,indices};}
export function drawSanctuaryFounder({props,glow,floor,x,y,z,index:i}){
 const p=P[i];
 const b=(u,v,w,sx,sy,sz,c=p.stone,ya=0,ro=0)=>props.box(x+u,y+v,z+w,sx,sy,sz,c,ya,ro);
 const d=(u,v,w,sx,sy,c=p.trim,ro=0,layer=props)=>layer.detailBox(x+u,y+v,z+w,sx,sy,.018,c,0,ro,true);
 const s=(shape,u=0,v=0,w=0,sx=1,sy=1,sz=1,c=p.stone,ya=0,ro=0,layer=props)=>{
  // Each sculpted garment gets its own locally painted inlay UVs; every
  // other sculpture uses a neutral, mineral-toned swatch. Shared material,
  // no new mesh, geometry or light. No identity or glyph is a playable spell.
  if(layer===props){const ys=shape.positions.filter((_,k)=>k%3===1),cloth=shape.sculpturalUV&&Math.min(...ys)>=1.5&&Math.max(...ys)-Math.min(...ys)>2.0,lo=.25+i*.25;
   const ornamentUV=[];for(let k=0;k<shape.positions.length/3;k++){if(cloth)ornamentUV.push(.12+shape.sculpturalUV[k*2]*.76,lo+.025+shape.sculpturalUV[k*2+1]*.20);else ornamentUV.push(.04,lo+.125);}
   shape={...shape,ornamentUV};
  }
  layer.sculpture(shape,x+u,y+v,z+w,sx,sy,sz,c,ya,ro);
 };
 const t=(a,h,w,c=p.stone,tip=.65)=>props.twig(a.map((v,j)=>v+[x,y,z][j]),h.map((v,j)=>v+[x,y,z][j]),w,c,tip,6);
 const cyl=(u,v,w,diam,h,c=p.stone,n=8,tip=1,layer=props)=>layer.cyl(x+u,y+v,z+w,diam,h,c,n,tip);
 // Common base footprint, each monument has its own carved plinth profile.
 b(0,.30,0,5.4,.60,3.86,p.shade);b(0,.68,0,5.05,.18,3.62,p.trim);
 s(loft([[.78,2.35,1.65],[1.00,2.01,1.43],[1.48,2.18,1.48]],8),0,0,0,1,1,1,p.stone);
 b(0,1.55,0,4.4,.12,3.2,p.trim);
 // Carved plaques: each plinth has a long inset stone band and a distinct,
 // raised motif made from solid faceted stones, rather than stamped black tiles.
 b(0,.34,1.934,2.95,.33,.055,p.stone);
 for(let k=-1;k<=1;k++)s(mountedRelief,k*.74,.34,1.958,i===1?.32:.38,i===1?.22:.18,.050,p.trim,0,i===0?k*.34:i===1?0:k*.26);
 // Heroic body forms: upright herald, seated scholar, grounded sentinel.
 if(i===0){
  // Tapered tunic, wide diagonal cape; a split in the front exposes boots.
  s(loft([[1.61,1.12,.82,0,0,.21],[2.0,1.01,.79,-.10,0,.14],[3.05,.78,.62,-.16,0,.17],[3.95,.65,.55,-.18,0,.08],[4.50,.63,.48,-.16,.01],[5.35,.93,.58,-.13,.02],[6.12,1.00,.50,-.12,0],[6.47,.33,.32,-.1,0]],10),0,0,0,1,1,1,p.stone);
  s(loft([[1.62,.61,.43,-1.20,-.28,.29],[2.40,.55,.47,-1.23,-.31,.25],[3.65,.45,.39,-1.14,-.24,.18],[4.75,.36,.31,-1.03,-.18,.14],[5.80,.35,.31,-.91,-.15],[6.24,.24,.25,-.73,-.08]],6),0,0,0,1,1,1,p.shade);
  for(const q of [-1,1]){s(loft([[1.62,.31,.49,q*.49,.68],[1.88,.34,.45,q*.49,.65],[2.19,.25,.25,q*.45,.4]],6),0,0,0,1,1,1,p.trim);}
  // Proud raised palm opposite tall solar staff, separate negative space.
  t([-1.01,5.92,.03],[-1.57,5.02,.39],.79,p.shade);t([-1.57,5.02,.39],[-1.79,5.97,.87],.55,p.stone,.67);s(palm,-1.79,6.02,.92,1.05,1,1,p.face,0,-.26);
  t([.80,5.96,.05],[1.20,5.16,.30],.77);t([1.20,5.16,.30],[1.56,5.54,.86],.55,p.trim);s(palm,1.56,5.55,.89,1,1,1,p.face);
  t([1.56,1.73,.88],[1.56,7.43,.88],.16,p.metal,.9);
  s(arc(.43,.12,.12,0,T,10),1.56,7.76,.89,1,1,1,p.metal);
  for(let k=0;k<8;k++){const a=k*T/8;d(1.56+.31*Math.cos(a),7.76+.31*Math.sin(a),.98,.35,.07,p.tone,a,glow);}
  cyl(1.56,7.76,.91,.28,.44,'e3cb95',6,0.12,glow);
  for(let k=0;k<5;k++)props.leaf(x-.82+k*.23,y+5.83-k*.17,z+.61,.20,.31,.09,p.trim,0,-.8);
  // Continuous faceted hem-braid follows robe surface, engraved stone rather
  // than loose dark rectangles. Relief at two different depths.
  for(let k=0;k<5;k++)s(mountedRelief,-.25,2.28+k*.32,.78-k*.046,.12,.30,.05,p.trim,0,-.08);
 }else if(i===1){
  // A seated scholar on a high-backed, stone-carved cathedra. Silhouette and
  // exposed knees/boots distinct from both standing figures. Book in lap.
  b(0,2.15,-.2,2.95,.35,2.4,p.shade);b(0,3.1,-1.13,2.8,3.05,.42,p.shade);
  s(arc(1.19,.24,.35,0,Math.PI,10),0,4.47,-1.12,1,1,1,p.trim);
  for(const q of [-1,1]){b(q*1.32,3.22,-.06,.27,2.0,2.12,p.trim);b(q*1.31,4.18,.02,.51,.17,1.94,p.stone);}
  s(loft([[2.20,1.06,.75,0,.03,.14],[2.8,1.05,.74,0,.12,.2],[3.5,.85,.69,0,.05,.16],[4.3,.76,.60,0,0,.18],[5.18,1.05,.68,0,-.07,.12],[5.78,.99,.53,0,-.09],[6.12,.38,.35,0,-.04]],8),0,0,0,1,1,1,p.stone);
  for(const q of [-1,1]){
   s(loft([[1.62,.36,.40,q*.68,1.15],[1.97,.39,.45,q*.66,1.12],[2.53,.35,.31,q*.63,.94],[3.16,.52,.44,q*.57,.85],[3.59,.47,.42,q*.55,.54]],8),0,0,0,1,1,1,q>0?p.trim:p.stone);
   t([q*.94,5.45,0],[q*1.18,4.50,.4],.71,p.shade);t([q*1.18,4.50,.4],[q*.63,4.12,1.07],.52,p.trim);s(palm,q*.63,4.08,1.1,1,1,1,p.face,0,q*.25);
   b(q*.43,3.94,1.04,.85,.13,1.03,p.shade,0,q*.15);b(q*.43,4.05,1.04,.79,.10,.96,p.face,0,q*.15);
   for(let k=0;k<5;k++)props.detailBox(x+q*.43,y+4.12+q*.01,z+.69+k*.146,.53,.014,.025,p.shade);
  }
  b(0,4.02,1.04,.12,.14,1.08,p.metal);
  // Carved throne shoulders and finials, above seated head, not a crown replica.
  for(const q of [-1,1]){t([q*1.18,4.21,-1.11],[q*1.20,7.45,-1.11],.29,p.trim,.83);s(loft([[-.45,.14,.17],[-.19,.29,.27],[.03,.20,.19],[.50,.03,.04]],6),q*1.2,7.75,-1.11,1,1,1,p.trim);}
  s(arc(1.15,.14,.19,0,Math.PI,8),0,7.43,-1.11,1,.70,1,p.metal);
 }else{
  // Wide grounded gait, two independent trouser/leg sculptures and lifted
  // shoulder cloak. A strong diagonal differs clearly from other statuary.
  for(const q of [-1,1]){
   const u=q*.72,v=q===1?.35:-.20;
   s(loft([[1.61,.34,.49,u,v+.47],[1.89,.40,.47,u,v+.39],[2.35,.29,.29,u,v+.20],[3.37,.41,.34,u*.81,v],[4.08,.45,.42,u*.62,v*.5]],8),0,0,0,1,1,1,p.stone);
  }
  s(loft([[3.49,1.10,.68,-.06,0,.22],[3.92,1.05,.65,-.09,-.02,.18],[4.4,.73,.56,-.09,0,.17],[5.1,.88,.61,.10,-.04,.08],[5.86,1.24,.62,.23,-.03,.07],[6.28,1.04,.60,.24,-.03],[6.53,.34,.32,.22,0]],10),0,0,0,1,1,1,p.stone);
  // Organic drapery sweeps behind the staggered legs, with open front.
  s(loft([[1.64,.58,.46,-1.12,-.55,.22],[2.47,.54,.49,-1.19,-.53,.22],[3.8,.52,.45,-1.15,-.43,.19],[4.88,.49,.39,-1.03,-.26,.15],[5.75,.40,.35,-.83,-.03],[6.31,.30,.27,-.55,.00]],6),0,0,0,1,1,1,p.shade);
  t([-1.03,5.94,-.01],[-1.56,5.00,-.05],.91,p.shade);t([-1.56,5.00,-.05],[-1.76,4.35,.45],.66,p.stone);s(palm,-1.76,4.29,.49,1.2,1.2,1.1,p.face,0,-.14);
  t([1.22,6.08,.02],[1.60,5.26,.22],.91);t([1.60,5.26,.22],[1.28,5.37,1.00],.62,p.trim);s(palm,1.28,5.37,1.00,1.2,1,1,p.face,0,.35);
  // A faceted crystal nestled in a stone chalice embellished with leaves.
  cyl(1.28,5.51,1.00,.52,.17,p.metal,8,.86);
  s(loft([[-.45,.03,.05],[-.17,.27,.22],[.18,.22,.26],[.50,.035,.025]],6),1.28,5.96,1.00,1,1,1,'a1d7b2',.25,.08,glow);
  for(let k=0;k<4;k++){const a=k*T/4;props.leaf(x+1.28+Math.cos(a)*.31,y+5.58,z+1.0+Math.sin(a)*.31,.21,.56,.095,p.metal,a,.35);}
  for(let k=0;k<5;k++)props.leaf(x-.91+k*.30,y+5.94-k*.21,z+.61,.30,.41,.13,p.trim,0,-.85);

 }
 // Three carved faces: long sharp nose, broad seated face, heavier angular jaw.
 // Height for the seated figure is read against the throne rather than tall robes.
 const hx=[-.10,0,.22][i],hy=[7.42,6.70,7.39][i],hz=[.05,.07,.03][i],roll=[-.05,0,.08][i];
 const rows=[
 [[-.67,.20,.20,0,.08],[-.47,.32,.43,0,.04],[-.15,.55,.52,0,0],[.10,.52,.45,0,.02],[.38,.50,.48,0,-.02],[.60,.31,.29,0,-.04]],
 [[-.65,.27,.26,0,.08],[-.40,.48,.43,0,.06],[-.15,.58,.53,0,.03],[.11,.57,.48,0,0],[.40,.49,.47,0,-.04],[.64,.23,.25,0,-.05]],
 [[-.65,.31,.28,0,.08],[-.38,.53,.41,0,.07],[-.13,.59,.52,0,.01],[.12,.57,.45,0,0],[.40,.51,.43,0,-.06],[.62,.26,.23,0,-.08]]][i];
 cyl(hx,hy-.63,hz,.56,.45,p.stone,8,.91);s(portrait(rows,i),hx,hy,hz,1,1,1,p.face,0,roll);
 s(wedge,hx,hy-.05,hz+.54,[.27,.34,.36][i],[.48,.35,.40][i],[.36,.27,.29][i],p.face,0,roll);
 for(const q of [-1,1]){
  const u=hx+q*.255;
  const ey=hy+.115,ez=hz+[.415,.46,.43][i];
  // Almond shapes sit on the carved orbital ridge. Same mineral, subtle
  // pigment and no pupil/black aperture, like an old marble portrait.
  s(mountedRelief,u,ey,ez,[.28,.26,.31][i],[.11,.15,.105][i],.12,p.face,0,q*[.03,.01,.12][i]);
  s(mountedRelief,u,ey+.066,ez+.013,.28,.055,.085,p.trim,0,q*[.10,.02,.21][i]);
  s(mountedRelief,u,ey+.15,ez-.016,.30,.088,.11,p.trim,0,q*[.10,.02,.22][i]);

 }
 s(mountedRelief,hx,hy-.37,hz+.424,[.25,.36,.40][i],.072,.13,p.stone,0,roll);
 s(mountedRelief,hx,hy-.445,hz+.414,[.19,.29,.32][i],.064,.10,p.face,0,roll);
 // Silhouettes of hair/hood are fully volumetric. First a radial coronet and
 // swept back hair, scholar's deep cowl, sentinel's six heavy braided ridges.
 if(i===0){
  s(loft([[-.31,.50,.42,0,-.14,.17],[.01,.62,.54,0,-.13,.16],[.30,.48,.44,0,-.12,.18]],10,'hair'),hx,hy+.45,hz,1,1,1,p.shade,0,roll);
  s(arc(.59,.11,.19,.03,Math.PI-.03,8),hx,hy+.29,hz+.44,1,.77,1,p.metal);
  for(let k=0;k<5;k++){const u=hx+(k-2)*.19,v=hy+.73-.04*Math.abs(k-2);s(wedge,u,v,hz+.38,.16,.24,.14,p.trim,0,(2-k)*.13);}
 }else if(i===1){
  s(loft([[-.42,.72,.52,0,-.33,.12],[.07,.68,.57,0,-.28,.12],[.44,.50,.48,0,-.23,.08],[.72,.16,.24,0,-.38,.03]],10),hx,hy+.39,hz,1,1,1,p.shade);
  for(const q of [-1,1]){t([q*.53,hy+.30,-.07],[q*.72,hy-.55,.06],.34,p.trim,.69);t([q*.72,hy-.55,.06],[q*.62,hy-1.10,.23],.31,p.shade,.32);}
 }else{
  s(loft([[-.31,.61,.43,0,-.17,.13],[.02,.65,.53,-.04,-.11,.23],[.36,.45,.43,-.06,-.12,.22]],10,'hair'),hx,hy+.43,hz,1,1,1,p.shade,0,roll);
  for(const q of [-1,1]){t([hx+q*.48,hy+.40,hz-.07],[hx+q*.64,hy-.18,hz-.03],.34,p.shade,.75);t([hx+q*.64,hy-.18,hz-.03],[hx+q*.48,hy-.74,hz+.20],.28,p.trim,.43);}
  for(let k=0;k<5;k++)props.leaf(x+hx+(k-2)*.18,y+hy+.67-.04*Math.abs(k-2),z+hz+.32,.23,.28,.11,p.metal,0,(2-k)*.30);
 }
 // Three different sculpted collar designs, integrated into the mantle.
 // Stones follow the chest profile; no ornament changes the existing emblem.
 for(let j=0;j<6;j++){
  const q=j<3?-1:1,n=j%3,u=hx+q*(.31+n*.15),v=hy-1.01-n*.075,w=hz+.35+n*.045;
  const tilt=i===0?q*-.45:i===1?q*.30:q*.69;
  s(mountedRelief,u,v,w,i===2?.24:.17,i===1?.11:.26,.09,j%3===0?p.metal:p.trim,0,tilt);
 }
 if(i===0){ // Six-sided coronet carries engraved triangular rosettes.
  for(let j=0;j<4;j++){const u=hx+(j-1.5)*.21,v=hy+.37+.04*(j%2);s(mountedRelief,u,v,hz+.56,.11,.14,.06,p.trim,0,(j-1.5)*.16);}
 }else if(i===1){ // Long chiseled lower-face strands under scholar's cowl.
  for(let j=0;j<4;j++){const u=hx+(j-1.5)*.105,v=hy-.56-.04*Math.cos(j);s(mountedRelief,u,v,hz+.39,.14,.22,.10,p.stone,0,(j-1.5)*.13);}
 }else{ // Broad braided temple curls unique to the mineral guardian.
  for(const q of [-1,1])for(let j=0;j<2;j++)s(mountedRelief,hx+q*(.47+j*.07),hy+.25-j*.26,hz+.32,.17,.24,.11,p.trim,0,q*.43);
 }
 // Original house motifs, now unique medallion locations and frames.
 const ex=[-.14,0,.23][i],ey=[5.51,5.12,5.83][i],ez=[.60,.64,.72][i];
 s(arc(.40,.11,.095,0,T,8),ex,ey,ez+.06,1,1,1,p.metal);
 if(i===0){for(let k=0;k<8;k++){const a=k*T/8;d(ex+.21*Math.cos(a),ey+.21*Math.sin(a),ez+.12,.28,.065,p.tone,a,glow);}}
 else if(i===1){for(const q of [-1,1])d(ex+q*.16,ey,ez+.12,.28,.28,p.tone,Math.PI/4,glow);}
 else{d(ex-.06,ey-.07,ez+.12,.15,.45,p.tone,-.62,glow);d(ex+.08,ey+.1,ez+.12,.16,.36,p.tone,.62,glow);}
 floor.flatRing(x,y+.04,z,5.8,.055,p.tone,24);
}
