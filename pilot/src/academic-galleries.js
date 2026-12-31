// Additional northern bays use entirely new floor area. No existing anchor moves.
const themes={
 arena_de_duelos:["Galeria de arbitragem","Alinhe o centro dos escudos com as faixas do piso para comparar distância e direção.","shield","score","stand"],
 base_torre_sul:["Galeria de orientação","O fio de prumo marca a vertical. Compare a escala com o desenho da escadaria.","chart","plumb","case"],
 observatorio_da_torre_norte:["Oficina de medição celeste","Os discos de latão marcam ângulos. O horizonte é a linha de referência do instrumento.","orbit","chart","case"],
 mirante_fundadores:["Galeria do escapamento","A haste transmite o balanço do pêndulo à roda dentada. Observe o intervalo entre dentes.","clock","case","plumb"],
 observatorio_superior:["Arquivo de cartas celestes","Compare a abertura dos dois leques de estrelas e procure o mesmo ponto de referência.","chart","orbit","chart"],
 mirante_protegido_torre_sul:["Ateliê de pigmentos","As amostras estão ordenadas do tom mineral mais escuro ao mais claro para comparar o contraste.","pigment","case","chart"]
};
export function galleryDepth(id){return themes[id]?(id==="arena_de_duelos"?10:8):0;}
export function galleryFixtures(r){
 const [label,message,...types]=themes[r.id],wide=r.maxX>15;
 const result=[];
 for(const side of [-1,1]){
  const slots=wide?[.18,.43,.69,.87]:[.26,.54,.82];
  for(const [i,k] of slots.entries()){
   const model=types[(i+(side>0?1:0))%3];
   const f={kind:"gallery-"+model,x:side*k*r.maxX,z:r.minZ+2.18+(i%2)*.9,w:2.46,d:1.16,h:.93,solid:true};
   if(i===0&&side<0)Object.assign(f,{label,message});
   result.push(f);
  }
  if(wide)result.push({kind:r.kind==="arena"?"gallery-stand":"gallery-chart",x:side*.73*r.maxX,z:r.minZ+r.gallery-2.26,w:2.84,d:1.16,h:.93,solid:true});
 }
 return result;
}
export function furnishGallery(f,{box,cyl,foil,wood,brass,dark,cloth,wine,leaf,ivory,glow}){
 const {x,z,w,d,h,kind}=f;
 const seat=kind==="gallery-stand",top=seat?.54:h;
 box(dark,x,.06,z,w,.12,d);
 box(wood,x,top/2,z,w-.18,top-.08,d-.17);
 box(wood,x,top-.06,z,w,.12,d);
 box(brass,x,top-.108,z,w+.01,.028,d+.01);
 for(const s of [-1,1]){
  box(dark,x+s*w*.41,top*.48,z+.49,.12,top*.77,.08);
  box(brass,x+s*w*.41,top*.69,z+.537,.09,.09,.027,Math.PI/4);
 }
 if(seat){
  box(wood,x,1,z-.46,w,.94,.12);
  for(const s of [-1,1])box(wine,x+s*w*.234,.6,z+.06,w*.44,.12,.75);
 }else if(kind==="gallery-chart"||kind==="gallery-score"){
  box(wood,x,h+.56,z-.37,2.16,1.14,.1);
  box(dark,x,h+.57,z-.31,2,1,.04);
  for(let j=-3;j<=3;j++){
   const y=h+.55+.28*Math.sin(x+j*1.95);
   if(kind==="gallery-score")box(j<0?wine:cloth,x+j*.25,h+.56,z-.27,.13,.6+.1*(j%3),.035);
   else box(j%2?ivory:glow,x+j*.267,y,z-.27,.084,.084,.035,Math.PI/4);
  }
  box(ivory,x-.31,h+.036,z+.18,.8,.072,.51,0,.11);
  box(brass,x+.42,h+.036,z+.28,.49,.07,.06);
 }else if(kind==="gallery-case"||kind==="gallery-pigment"){
  for(let i=0;i<6;i++){
   const px=x+(i-2.5)*.335,k=(i+Math.round(Math.abs(x)))%4;
   const m=[cloth,leaf,wine,ivory][k];
   if(kind==="gallery-case"){
    box(m,px,h+.3,z,.304,.6,.66);
    box(brass,px,h+.43,z+.34,.17,.061,.034);
   }else{
    cyl(m,px,h+.16,z,.272,.32,6);cyl(brass,px,h+.35,z,.20,.07,6);
   }
  }
 }else if(kind==="gallery-plumb"){
  for(const s of [-1,1])box(wood,x+s*.68,h+.81,z,.13,1.62,.2);
  box(brass,x,h+1.62,z,1.58,.13,.22);
  box(dark,x,h+.98,z,.043,1.24,.043);
  box(brass,x,h+.38,z,.3,.3,.24,Math.PI/4);
 }else{
  const shield=kind==="gallery-shield",clock=kind==="gallery-clock";
  box(wood,x,h+.57,z-.1,.18,1.15,.2);
  for(const [offset,r,m] of [[0,1.44,brass],[.064,1.29,shield?wine:dark],[.13,.31,glow]])
   cyl(m,x,h+.94,z+offset,r,.09,12,Math.PI/2);
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4;
   foil(ivory,x+.51*Math.sin(a),h+.94+.51*Math.cos(a),z+.118,.053,.135,0,0,-a);
  }
  if(!shield)box(brass,x,h+.94,z+.20,.054,1.04,.058,clock?.46:-.84);
 }
}
