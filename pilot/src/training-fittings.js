// Shallow furniture within the solid perimeter, garment details on existing
// stations and painted range marks. The approach and dodge lanes stay clear.
export function trainingFittings(r,props,{box,cyl,taper,foil,shield,palette}){
 const {wood,brass,dark,ivory,cloth,wine,leaf,glow,stone}=palette;
 const {x,z,minX,maxX,minZ,maxZ}=r;
 const arena=r.kind==="arena";
 const trim=arena?wine:cloth;
 const wall=minZ+.205;
 const span=2*(maxX-x);
 // Inlaid perimeter, marked lanes and radiating brass distance marks.
 for(const sign of [-1,1]){
   for(const [width,y,tone] of [[.44,.038,trim],[.028,.042,brass]]){
     const inset=width>.1?.84:.675;
     foil(tone,(minX+maxX)/2,y,sign<0?minZ+inset:maxZ-inset,maxX-minX-1.22,width,Math.PI/2);
     foil(tone,sign<0?minX+inset:maxX-inset,y,z,width,maxZ-minZ-1.22,Math.PI/2);
   }
   for(const end of [-1,1]){
     const px=sign<0?minX+.84:maxX-.84,pz=end<0?minZ+.84:maxZ-.84;
     foil(brass,px,.049,pz,.69,.69,Math.PI/2,0,.785);
     foil(dark,px,.052,pz,.44,.44,Math.PI/2,0,.785);
   }
 }
 for(let i=0;i<40;i++){
   const a=i*Math.PI/20,major=i%5===0;
   const px=x+Math.sin(a)*2.95,pz=z+Math.cos(a)*2.95;
   foil(major?brass:dark,px,.041,pz,major?.15:.065,major?.48:.23,Math.PI/2,0,-a);
 }
 for(const [index,f] of props.filter(f=>f.kind==="dummy").entries()){
   const colour=index%2?wine:cloth;
   const {x:xx,z:zz}=f;
   cyl(dark,xx,.036,zz,1.65,.014,12);
   cyl(colour,xx,.046,zz,1.39,.012,12);
   for(const y of [.28,.84])cyl(brass,xx,y,zz,.27,.085,8);
   if(!arena){
     taper(colour,xx,.703,zz,.48,.35,.56,8);
     for(const side of [-1,1]){
       box(wood,xx+side*.30,.877,zz,.122,.37,.15,side*.42);
       box(brass,xx+side*.30,.938,zz,.14,.065,.17,side*.42);
     }
     box(ivory,xx,.70,zz+.23,.16,.16,.024,Math.PI/4);
     if(index%2===0){
       taper(dark,xx,1.78,zz,.30,.53,.22,8);
       box(brass,xx,1.86,zz,.08,.26,.34);
       box(wine,xx,2,zz,.08,.17,.31,-.25);
     }
   }
   // Broken training lines stop short of the central practice medallion.
   const length=Math.hypot(xx-x,zz-z),angle=Math.atan2(xx-x,zz-z);
   for(let j=3.47;j<length-.89;j+=.47)
     foil(dark,x+j*Math.sin(angle),.043,z+j*Math.cos(angle),.064,.28,Math.PI/2,0,-angle);
 }
 for(const sign of [-1,1]){
   // Recessed equipment case with raised trim and spaced practice implements.
   const px=x+sign*span*.31;
   box(wood,px,1.18,wall,3.2,2.23,.11);
   box(dark,px,1.32,wall+.076,2.96,1.70,.06);
   for(const y of [.25,.53,2.15,2.31])box(brass,px,y,wall+.152,3.24,.065,.082);
   for(const dx of [-1.49,1.49])box(wood,px+dx,1.24,wall+.133,.13,2.15,.128);
   for(let j=-2;j<=2;j++){
     const u=px+j*.53,h=1.02+.12*((j+3)%3);
     if(sign<0){
       box(wood,u,1.2,wall+.146,.066,h,.063,.116);
       box(brass,u-.046,1.64,wall+.149,.22,.072,.075,.116);
       box(j%2?glow:ivory,u-.079,1.88,wall+.15,.158,.158,.077,.785);
     }else{
       const m=[wine,leaf,cloth,wood,wine][j+2];
       box(m,u,1.44,wall+.142,.395,.52,.07);
       box(brass,u,1.47,wall+.193,.16,.16,.038,.785);
       box(m,u,1.18,wall+.142,.255,.255,.07,.785);
       for(const y of [.74,.87])box(ivory,u,y,wall+.16,.38,.079,.16);
     }
   }
   for(const frac of [.143,.445]){
     const u=x+sign*span*frac;
     box(stone,u,1.59,wall,.39,3.14,.26);
     box(dark,u,1.62,wall+.127,.23,2.76,.09);
     for(const y of [.27,2.68,3.06])box(brass,u,y,wall+.03,.49,.10,.29);
     taper(brass,u,2.10,wall+.13,.32,.16,.20,6);
     taper(glow,u,2.39,wall+.13,.12,.24,.39,6);
   }
   for(let j=0;j<2;j++){
     const u=x+sign*(1.34+j*.81);
     box(j?wine:cloth,u,1.68,wall+.044,.63,2.15,.09);
     box(brass,u,2.76,wall+.038,.77,.10,.15);
     for(const y of [.74,2.63])box(brass,u,y,wall+.11,.62,.053,.045);
     box(ivory,u,1.82,wall+.127,.31,.31,.035,.785);
     box(dark,u,1.82,wall+.15,.19,.19,.028,.785);
   }
 }
}

// The safety aisle between the two work rows stays unobstructed.
export function workshopStations(r){
 const x=r.minX+3.05;
 return [
  [x,r.z-3.8,"optics","Examinar o visor","As duas lentes têm diâmetros diferentes. A maior enquadra o alvo inteiro. A menor isola a marca central."],
  [x+4.1,r.z-3.8,"plates","Comparar escudos","As placas de treino guardam marcas de impactos excêntricos. Observe como as bordas se deformam mais que o centro reforçado."],
  [x,r.z+3.8,"case","Inspecionar o estojo","As travas de latão fecham em sentidos opostos para que o estojo não se abra durante o transporte."],
  [x+4.1,r.z+3.8,"records","Ler o registro de treino","Três tentativas foram desenhadas no papel. As duas primeiras caíram à esquerda. Na última, o estudante alinhou os pés antes de erguer a mão."]
 ].map(([x,z,key,label,message])=>({kind:"training-bench",key,label,message,x,z,w:3.1,d:1.52,h:.91,solid:true}));
}
export function trainingBench(f,{box,cyl,shield,palette}){
 const {x,z,key}=f,{wood,brass,dark,ivory,cloth,wine,glow}=palette;
 box(wood,x,.86,z,3.1,.14,1.52);
 box(brass,x,.775,z,3.04,.047,1.49);
 for(const s of [-1,1]){
   for(const t of [-1,1])box(wood,x+s*1.32,.39,z+t*.58,.185,.78,.185);
   box(wood,x+s*1.32,.23,z,.18,.16,1.34);
   box(dark,x+s*1.32,.13,z+.58,.21,.15,.22);
 }
 box(wood,x,.29,z,2.68,.12,.16);
 box(cloth,x,.938,z,2.72,.015,1.24);
 for(let i=0;i<3;i++){
   const u=x+(i-1)*.86;
   if(key==="plates"){
     box(wood,u,1.26,z,.08,.66,.12);
     shield(u,1.43,z+.14,.7,.82,[wine,cloth,dark][i]);
   }else if(key==="optics"){
     cyl(brass,u,1.25,z,.11,.63,8);
     cyl(dark,u,1.55,z,u===x?.61:.43,.23,12,Math.PI/2);
     cyl(glow,u,1.55,z+.127,u===x?.47:.30,.035,12,Math.PI/2);
   }else if(key==="case"){
     box(wood,u,1.22,z,.74,.52,.82);
     for(const s of [-1,1])box(brass,u+s*.22,1.22,z,.063,.55,.85);
     box(dark,u,1.26,z+.42,.20,.14,.05);
   }else{
     box(ivory,u,.978,z,.73,.056,.97);
     for(let j=0;j<4;j++)box(dark,u,1.011,z+.08*j,.53,.008,.022);
     cyl(wine,u,1.024,z-.22,.24,.035,10);
     cyl(brass,u+(2-i)*.035,1.051,z-.22,.068,.029,8);
   }
 }
}
