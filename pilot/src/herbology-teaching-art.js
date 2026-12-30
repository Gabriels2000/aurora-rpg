// Four existing Botany bench footprints; educational replicas and reliefs
// are batched with the greenhouse's local material palette. No new collider,
// independent light, texture, particle, or render batch.
export function herbologyTeachingArt(p){
 if(Math.abs(p.x-p.side*2.65+15)>.001)return null;
 const out=[],side=p.side,x=p.x,z=p.z;
 const b=(mat,dx,y,dz,w,h,d,rz=0,ry=0)=>out.push({kind:"box",mat,x:x+dx,y,z:z+dz,w,h,d,rz,ry});
 const c=(mat,dx,y,dz,top,bottom,h,tess=10)=>out.push({kind:"cyl",mat,x:x+dx,y,z:z+dz,w:Math.max(top,bottom),h,d:Math.max(top,bottom),top,bottom,tess});
 const leaf=(mat,dx,y,dz,w,h,d,rx=0,ry=0,rz=0)=>out.push({kind:"leaf",mat,x:x+dx,y,z:z+dz,w,h,d,rx,ry,rz});
 b("wood",0,.82,0,1.24,.14,1.74);for(const sx of [-1,1])for(const sz of [-1,1])b("wood",sx*.48,.40,sz*.70,.11,.76,.12);b("wood",0,.30,0,1.03,.10,1.52);
 const plaque=(dz,symbol)=>{
  const face=-side*.51;b("stone",face,1.05,dz,.06,.28,.37);const q=face-side*.04;
  const h=(yy,zz,l)=>b("iron",q,yy,dz-side*zz,.018,.025,l);
  const v=(yy,zz,l)=>b("iron",q,yy,dz-side*zz,.018,l,.025);
  if(symbol==="G"){h(1.15,0,.23);h(.95,0,.23);v(1.05,-.10,.20);v(1.00,.10,.10);h(1.05,.055,.11);}
  if(symbol==="S"){h(1.15,0,.23);h(1.05,0,.23);h(.95,0,.23);v(1.10,-.10,.10);v(1.00,.10,.10);}
  if(symbol==="drop"){b("iron",q,1.00,dz,.018,.11,.16);b("iron",q,1.08,dz,.018,.09,.09);b("iron",q,1.14,dz,.018,.045,.04);}
  if(symbol==="spiral"){h(1.15,0,.24);h(.95,0,.24);v(1.05,-.11,.20);v(1.08,.11,.15);h(1.05,.035,.15);v(1.02,-.035,.06);}
  if(symbol==="I"||symbol==="II"||symbol==="III"){const count=symbol.length;for(let i=0;i<count;i++)v(1.05,(i-(count-1)*.5)*.07,.16);}
 };
 const pot=(dz,variant)=>{
  c("wood",0,1.04,dz,.48,.39,.29,10);c("soil",0,1.194,dz,.42,.42,.027,12);c("fern",0,1.42,dz,.053,.075,.43,6);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;
   const xx=Math.sin(a)*.14,zz=Math.cos(a)*.14;
   if(variant==="round"){c(i%2?"fern":"leafLight",xx,1.48+i%2*.07,dz+zz,.24,.22,.047,12);}
   else {leaf(i%2?"fern":"leafLight",xx,1.48+i%2*.08,dz+zz,.19,.37,.04,.47,a,.66);
    // Angular small leaf teeth, clearly unlike the smooth rounded replica.
    for(const s of [-1,1])leaf("leafLight",xx+s*Math.cos(a)*.045,1.46+i%2*.08,dz+zz-s*Math.sin(a)*.045,.09,.14,.025,.4,a,s*.8);
   }
  }
 };
 if(side===-1&&p.z===-3.8){
  pot(-.45,"round");plaque(-.45,"drop");pot(.45,"serrated");plaque(.45,"spiral");
 }else if(side===1&&p.z===-3.8){
  for(const [dz,symbol] of [[-.45,"G"],[.45,"S"]]){b("stone",0,.93,dz,.98,.07,.73);for(const sx of [-1,1])b("wood",sx*.45,1.00,dz,.07,.12,.70);for(const sz of [-1,1])b("wood",0,1.00,dz+sz*.33,.90,.12,.06);plaque(dz,symbol);}
  // Miniature flower exhibits on the existing trays: six radial petals on
  // the complete model and three on the incomplete. No new solid footprint.
  for(const [dz,complete] of [[-.45,true],[.45,false]]){
   c("wood",0,1.05,dz,.24,.27,.14,10);c("fern",0,1.21,dz,.045,.06,.21,6);
   c("bloom",0,1.36,dz,.12,.13,.065,10);
   for(let i=0;i<(complete?6:3);i++){const a=i*Math.PI/3;leaf("petal",Math.sin(a)*.135,1.36,dz+Math.cos(a)*.135,.135,.29,.035,Math.PI/2,a,0);}
   if(complete){b("stone",side*-.24,1.03,dz,.19,.055,.23);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;b("bloom",-side*.24+Math.sin(a)*.028,1.069,dz+Math.cos(a)*.028,.025,.012,.088,0,a);}}
  }
 }else if(side===-1){
  pot(-.45,"serrated"); // deliberately no identifying tag, opaque root zone
  b("iron",0,.92,.44,.90,.05,.64);for(const sx of [-1,1])b("stone",sx*.20,.97,.44,.39,.04,.57);
  for(const sx of [-1,1])for(const dz of [-.18,-.06,.06,.18])b("iron",sx*.20,.995,.44+dz,.28,.009,.012);
 }else{
  b("stone",0,.925,0,1.03,.055,1.58);
  b("soil",0,.97,-.28,.98,.04,.08); // soil separator, root end beyond it
  // Raised root branching, stem, and serrated leaves as a sectional model,
  // no actual plant is moved or exposed.
  b("wood",0,.99,-.47,.06,.06,.36);
  for(const s of [-1,1])for(const k of [0,1])b("wood",s*(.12+k*.10),.99,-.52-k*.09,.28,.045,.05,0,s*.84);
  b("fern",0,1.00,.02,.065,.07,.56);
  for(const [dx,dz,ry] of [[-.18,.34,-.8],[.18,.34,.8],[0,.59,0]])leaf("leafLight",dx,1.02,dz,.22,.34,.052,Math.PI/2,ry,0);
  for(const [dz,symbol] of [[-.60,"I"],[0,"II"],[.60,"III"]])plaque(dz,symbol);
  // Small engraved six-petal reference plate, beside the anatomical relief.
  b("stone",side*.35,1.008,.40,.25,.028,.30);
  b("stone",side*.35,1.008,.66,.20,.028,.17);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;b("bloom",side*.35+Math.sin(a)*.022,1.032,.66+Math.cos(a)*.022,.02,.012,.072,0,a);}
  c("bloom",side*.35,1.032,.40,.035,.035,.017,8);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;leaf("petal",side*.35+Math.sin(a)*.059,1.032,.40+Math.cos(a)*.059,.048,.105,.012,Math.PI/2,a,0);}

 }
 return out;
}
