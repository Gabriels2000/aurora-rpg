// Hand-crafted original house studies. Every ornament sits on an existing
// desk or study table within its collision footprint; no added interaction,
// physical effect, light, material or texture.
export const RESIDENCE_IDENTITY=Object.freeze({
 sol:Object.freeze({name:"Astrolábio solar da Aurora",desk:"Bússola de estudo solar"}),
 cristal:Object.freeze({name:"Conjunto cristalino de Brumafria",desk:"Amostra geométrica facetada"}),
 folha:Object.freeze({name:"Mostruário de raízes e folhas da Raizalta",desk:"Herbário de leitura portátil"})
});
const ring=(segments,radius,inner,depth,axis="front")=>{
 const pos=[],faces=[];
 for(let side=0;side<2;side++)for(let rim=0;rim<2;rim++)for(let i=0;i<segments;i++){
  const t=i*2*Math.PI/segments,r=rim?inner:radius,v=[Math.cos(t)*r,Math.sin(t)*r,(side-.5)*depth];
  pos.push(axis==="horizontal"?[v[0],v[2],v[1]]:axis==="side"?[v[2],v[1],v[0]]:v);
 }
 for(let i=0;i<segments;i++){
  const j=(i+1)%segments,N=segments,quad=(a,b,c,d)=>faces.push([a,b,c],[a,c,d]);
  quad(i,j,N+j,N+i);quad(2*N+i,3*N+i,3*N+j,2*N+j);
  if(depth>.001){quad(i,2*N+i,2*N+j,j);quad(N+i,N+j,3*N+j,3*N+i);}
 }
 return {pos,faces};
};
const crystal=(radius,height,lean=0,segments=5)=>{
 const pos=[],faces=[];for(let i=0;i<segments;i++){const t=i*2*Math.PI/segments;pos.push([Math.cos(t)*radius,0,Math.sin(t)*radius]);}
 for(let i=0;i<segments;i++){const t=i*2*Math.PI/segments+.14;pos.push([Math.cos(t)*radius*.78+lean,height*.74,Math.sin(t)*radius*.78]);}
 pos.push([lean*.7,height,0]);
 for(let i=0;i<segments;i++){const j=(i+1)%segments;faces.push([i,j,segments+j],[i,segments+j,segments+i],[segments+i,segments+j,2*segments]);}
 for(let i=1;i<segments-1;i++)faces.push([0,i+1,i]);
 return {pos,faces};
};
const blade=(w,l,lean=0)=>{
 const pos=[[0,0,0],[-w*.48,l*.45,lean*.35],[0,l,lean],[w*.48,l*.45,lean*.35],[0,l*.42,lean*.35+.032]];
 return {pos,faces:[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,4,1],[1,4,2],[2,4,3],[3,4,0]]};
};
export function residenceIdentityOrnament({box,cylinder,poly,palette,theme,x,y,z,large=false}){
 const {wood,lightwood,accent,linen,dark,paper,plant,earth}=palette;
 const add=(m,shape,dx,dy,dz,ry=0,rz=0)=>poly(m,shape,x+dx,y+dy,z+dz,ry,rz);
 if(theme==="sol"){
  if(large){
   box(wood,x,y+.055,z,.88,.11,.58);box(accent,x,y+.119,z,.73,.018,.43);
   box(dark,x,y+.24,z,.13,.24,.14);
   add(accent,ring(10,.36,.30,.035),0,.57,0);
   add(accent,ring(8,.30,.26,.025,"side"),0,.57,0);
   // A six-sided sun dial and opposite meridian; pieces are 3D.
   cylinder(linen,x,y+.57,z,.24,.075,6,Math.PI/2);
   box(accent,x,y+.57,z+.052,.66,.035,.028,0,.52);box(accent,x,y+.57,z+.052,.66,.035,.028,0,-.52);
  }else{
   // A horizontal dial instead of an upright replica on the smaller desk.
   box(wood,x,y+.042,z,.27,.084,.27,Math.PI/4);add(accent,ring(6,.13,.095,0,"horizontal"),0,.10,0);
   box(linen,x,y+.116,z,.20,.025,.04,0,.48);
  }
 }else if(theme==="cristal"){
  if(large){
   box(dark,x,y+.045,z,.89,.09,.61);box(accent,x,y+.10,z,.78,.025,.48);
   add(linen,crystal(.18,.74,.05,6),-.19,.11,-.02);add(accent,crystal(.15,.53,-.07,5),.17,.11,.07);
   add(linen,crystal(.12,.34,.05,5),.28,.11,-.12);add(accent,crystal(.10,.24,-.03,5),-.32,.11,.13);
   box(wood,x,y+.13,z+.24,.32,.045,.12);box(paper,x,y+.16,z+.24,.27,.014,.09);
  }else{
   box(dark,x,y+.035,z,.31,.07,.24);add(linen,crystal(.09,.24,.02,5),-.06,.07,0);add(accent,crystal(.06,.15,-.02,4),.065,.07,.035);
  }
 }else{
  if(large){
   // Raised open specimen display (not glass or a new physical plant).
   box(wood,x,y+.065,z,.92,.13,.61);box(earth,x,y+.14,z,.76,.03,.48);
   box(lightwood,x,y+.18,z-.23,.78,.08,.09);
   for(const dx of [-.38,.38])box(lightwood,x+dx,y+.18,z,.08,.08,.48);
   for(const k of [-1,1]){
    box(wood,x+k*.11,y+.28,z,.07,.29,.08,0,k*.61);
    box(wood,x+k*.20,y+.195,z+.09,.31,.055,.07,k*.4);
    add(plant,blade(.20,.42,k*.08),k*.15,.30,0,k*.55,k*.28);
    add(plant,blade(.15,.30,-k*.08),k*.22,.23,-.07,-k*.50,-k*.55);
   }
   box(wood,x,y+.40,z,.10,.53,.10);
   add(plant,blade(.19,.41,.09),0,.53,-.025,.65,.12);
   box(paper,x,y+.17,z+.20,.39,.022,.15);box(dark,x,y+.186,z+.20,.30,.012,.025);
  }else{
   // Open botanical folio: angled pages and a relief leaf.
   box(wood,x,y+.04,z,.36,.08,.27);
   box(paper,x-.085,y+.092,z,.16,.035,.23,0,-.18);box(linen,x+.085,y+.092,z,.16,.035,.23,0,.18);
   box(dark,x,y+.105,z,.028,.025,.24);
   const folio=blade(.11,.16,0);folio.pos=folio.pos.map(([px,py,pz])=>[px,pz,py]);add(plant,folio,.085,.116,-.075);
  }
 }
 return {name:large?RESIDENCE_IDENTITY[theme].name:RESIDENCE_IDENTITY[theme].desk,x,y,z,large};
}
