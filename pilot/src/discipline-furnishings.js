// Original decorative teaching specimens. All shapes are confined to already
// solid furniture footprints; they neither teach a new skill nor grant items.
const freeze=Object.freeze;
export function disciplineParts(kind,f){
 const {x,z,w,d,h}=f,parts=[];
 const b=(mat,dx,dy,dz,ww,hh,dd,rz=0,ry=0,rx=0)=>parts.push({shape:"box",mat,x:x+dx,y:h+dy,z:z+dz,w:ww,h:hh,d:dd,rz,ry,rx});
 const c=(mat,dx,dy,dz,diameter,height,tess=6,rx=0)=>parts.push({shape:"cylinder",mat,x:x+dx,y:h+dy,z:z+dz,diameter,height,tess,rx,w:diameter,d:rx?height:diameter,h:rx?diameter:height});
 const t=(mat,dx,dy,dz,top,bottom,height,tess=6)=>parts.push({shape:"taper",mat,x:x+dx,y:h+dy,z:z+dz,top,bottom,height,tess,w:Math.max(top,bottom),d:Math.max(top,bottom),h:height});
 const page=(dx,dz,ww,dd)=>{b("ivory",dx,.095,dz,ww,.043,dd);for(const n of [-1,0,1])b("dark",dx,.119,dz+n*dd*.23,ww*.62,.012,.018);};
 if(kind==="potion-workbench"){
  // Rack to the right of the real cauldron; labels are visual teaching
  // specimens, not names of ingredients or recipe instructions.
  const dx=w*.29;
  b("wood",dx,.06,0,.82,.10,.65);
  for(const side of [-1,1])b("dark",dx+side*.38,.25,0,.065,.39,.63);
  b("brass",dx,.35,-.29,.79,.065,.065);
  for(const [i,v] of ["cloth","leaf","wine"].entries()){
   const px=dx+(i-1)*.235,pz=(i%2?1:-1)*.13;
   t(v,px,.26,pz,.12,.19,.30);
   c("ivory",px,.445,pz,.14,.07,6);
   b("ivory",px,.275,pz+.095,.13,.065,.018);
   b("brass",px,.275,pz+.106,.065,.018,.012);
  }
  const bx=-w*.39;
  // Small study mortar and wooden spatula, inside the bench, no new action.
  t("stone",bx,.13,-d*.22,.25,.16,.18,6);
  c("dark",bx,.225,-d*.22,.20,.025,8);
  b("wood",bx,.255,-d*.20,.06,.26,.065,.48);
  b("ivory",bx,.052,d*.28,.31,.035,.32);
  b("dark",bx,.074,d*.28,.17,.012,.02);
 }else if(kind==="history-folio"){
  // Open source comparison rather than an invented readable manuscript.
  b("wood",0,.05,0,.86,.08,.62);
  page(-.205,0,.40,.55);
  // Abstract sketch on the other sheet: no new named place or map unlock.
  b("ivory",.205,.095,0,.40,.043,.55);
  b("slate",.15,.119,-.08,.18,.012,.018,0,.45);
  b("leaf",.24,.119,.06,.18,.012,.018,0,-.45);
  b("brass",.30,.119,.16,.055,.012,.055);
  b("dark",0,.098,0,.024,.043,.52);
  const rx=w*.29;
  c("ivory",rx,.105,-d*.18,.17,.39,8,Math.PI/2);
  for(const s of [-1,1])c("wood",rx,.105,-d*.18+s*.19,.20,.065,6,Math.PI/2);
  b("wine",rx,.18,-d*.18,.19,.035,.065);
  b("ivory",rx,.064,d*.27,.34,.035,.31);
  b("brass",rx,.086,d*.27,.19,.012,.022);
 }else if(kind==="history-archive"){
  // Two source folios remain separate; no new names or lore on the pages.
  for(const side of [-1,1]){
   const dx=side*w*.24;
   b(side<0?"wood":"wine",dx,.13,0,w*.34,.22,d*.56);
   b("ivory",dx,.265,0,w*.31,.055,d*.53);
   b("brass",dx,.298,0,w*.24,.014,.025);
   b("dark",dx,.13,d*.28,.16,.07,.02);
  }
 }else if(kind==="rune-practice"){
  // Blank practice stones with generic geometry, not new canon rune glyphs.
  for(const [i,s] of [-1,0,1].entries()){
   const dx=s*w*.22;
   b("stone",dx,.413,0,.36,.072,.43,0,0,-.15);
   b("ivory",dx-.08,.458,0,.036,.016,.29,0,0,-.15);
   b("ivory",dx+.08,.458,0,.036,.016,.29,0,0,-.15);
   if(i===1)b("brass",dx,.467,0,.21,.016,.034,0,0,-.15);
  }
  b("wood",w*.38,.15,d*.29,.075,.07,.37,0,.18);
  b("brass",w*.38,.15,d*.42,.075,.07,.075);
 }else if(kind==="defense-study"){
  // Study desk: folded protective cloth and a miniature practice marker.
  const dx=w*.24;
  b("dark",dx,.13,0,.46,.18,.34);
  b("cloth",dx,.242,0,.39,.065,.29);
  b("brass",dx,.28,.02,.20,.022,.04);
  b("ivory",dx,.055,d*.32,.43,.035,.25);
  b("dark",dx,.075,d*.32,.24,.012,.025);
 }else if(kind==="defense-display"){
  for(const side of [-1,1])b("wood",side*.41,.19,0,.13,.32,.28);
  b("brass",0,.34,0,.83,.06,.12);
  b("ivory",w*.30,.055,d*.22,.43,.035,.34);
  b("dark",w*.30,.078,d*.22,.24,.012,.02);
 }else if(kind==="defense-target"){
  // Reinforce the actual existing inert bullseye stand. Its circular face
  // and floor collider are unchanged. No projectile, weapon or new combat.
  for(const side of [-1,1]){
   b("wood",side*w*.30,-h+.24,0,.12,.40,d*.52);
   b("brass",side*w*.30,-h+.44,0,.15,.065,d*.53);
  }
 }else if(kind==="transfiguration-forms"){
  // Inert contrasting shapes on the existing display board. No spell effect.
  b("dark",0,.10,0,w*.86,.19,d*.77);
  for(const side of [-1,0,1])c("brass",side*w*.27,.29,0,.40,.17,8);
  b("wood",-w*.27,.53,0,.33,.34,.33);
  t("leaf",0,.62,0,.22,.38,.48,8);
  t("cloth",w*.27,.62,0,.035,.39,.52,5);
  for(const side of [-1,0,1]){
   b("ivory",side*w*.27,.215,d*.32,.29,.035,.15);
   b("dark",side*w*.27,.237,d*.32,.15,.012,.02);
  }
 }else if(kind==="transfiguration-pair"){
  b("dark",0,.08,0,w*.79,.15,d*.70);
  b("wood",-w*.26,.42,0,.45,.48,.40);
  t("cloth",w*.26,.47,0,.06,.46,.58,5);
  for(const side of [-1,1])b("ivory",side*w*.26,.18,d*.28,.40,.035,.24);
 }else if(kind==="botanical-tools"){
  // Pots already occupy the middle of this planter. The tools are at the
  // perimeter of its existing collider, never in the walkway.
  const dx=w*.34;
  b("wood",-dx,.20,-d*.28,.055,.32,.055);
  b("stone",-dx,.36,-d*.28,.25,.13,.045);
  b("iron",-dx,.365,-d*.25,.15,.02,.012);
  // Tiny watering can, handle and spout on the existing raised bed edge.
  t("iron",dx,.13,0,.21,.26,.25,6);
  c("wood",dx,.27,0,.12,.035,6);
  b("iron",dx,.18,-.155,.065,.20,.075);
  b("iron",dx,.23,.19,.08,.07,.25,.18);
  b("wood",dx,.055,d*.29,.065,.048,.31);
  b("iron",dx,.055,d*.15,.18,.042,.15);
 }
 return freeze(parts.map(freeze));
}
export function renderDisciplineParts(parts,{box,cyl,taper,palette}){
 for(const a of parts){
  const m=palette[a.mat];if(!m)throw Error("Missing existing discipline material "+a.mat);
  if(a.shape==="box")box(m,a.x,a.y,a.z,a.w,a.h,a.d,a.rz,a.ry,a.rx);
  else if(a.shape==="cylinder")cyl(m,a.x,a.y,a.z,a.diameter,a.height,a.tess,a.rx);
  else taper(m,a.x,a.y,a.z,a.top,a.bottom,a.height,a.tess);
 }
}
