import {understory} from "./study-objects.js";
// All teaching props are inert. Routing, save validation, labels and scenery
// consume the same footprints. The old botanical beds stay in place.
export const wings=[-1,1].map(side=>{
 const west=side<0;
 const id=west?"garden-canopy-walk":"garden-prism-walk";
 const items=[];
 const place=(kind,x,z,w,d)=>items.push({kind,x:side*x,z,w,d});
 for(const [x,z] of [[16,-41],[20,-31.3],[29,-41],[32,-32],[32,-38],[15.5,-31.2]])place("tree",x,z,1.12,1.12);
 for(const [x,z] of [[18.2,-38.9],[23,-32],[28.2,-39.7],[29.1,-31.3]])place("collection",x,z,3.15,1.96);
 for(const x of [22,26])for(const z of [-40,-36.1])place("post",x,z,.32,.32);
 place("bench",24,-39.7,2.3,.82);
 place("instruments",24,-36.1,2.45,.76);
 place("sign",17.7,-33.3,.68,.26);
 const rect={minX:west?-34:13.5,maxX:west?-13.5:34,minZ:-43.4,maxZ:-29.3};
 const obstacles=items.map(({x,z,w,d})=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}));
 for(const z of [-43.25,-29.45])obstacles.push({...rect,minZ:z-.16,maxZ:z+.16});
 obstacles.push({...rect,minX:side*33.83-.16,maxX:side*33.83+.16});
 const label=west?"Bosque das Copas":"Alameda dos Prismas";
 const actors=[
   {id:id+"-guide",label:"Ler placa · "+label,x:side*17.7,z:-34.45,radius:1.42,message:west?"Repare nos três níveis de folhagem. Os brotos à sombra têm folhas mais largas que os ramos altos. Observe sem colher.":"Observe as flores de dois ângulos. As pétalas se sobrepõem como lâminas de um prisma. Não remova amostras."},
   {id:id+"-table",label:west?"Examinar o herbário":"Examinar os prismas",x:side*24,z:-37.4,radius:1.42,message:west?"Uma nervura corre de ponta a ponta na folha prensada. As duas menores se ramificam junto à haste.":"As faces inclinadas dos prismas repetem o contorno das flores. A base de latão sustenta as três amostras."}
 ];
 return {id,label,side,items,rect,obstacles,actors};
});

export function renderWing(wing,{box,cyl,ico,leaf,bench,sign,C}){
 const {side,items}=wing,west=side<0;
 const hue=west?C.leaf:"#8aa68c";
 const sampleHues=["#9DBA83","#B69AA7","#D6B77B","#86AEB0"];
 for(const z of [-43.25,-29.45])box(20.5,.26,.32,side*23.75,.54,z,C.stone);
 box(.32,.26,14.1,side*33.83,.54,-36.35,C.stone);
 for(let i=0;i<17;i++){
   const z=-35.2-.78*Math.sin(i*.52);
   box(1.18,.036,2.12,side*(14.05+i*1.09),.022+i*.0006,z,i%3?C.stone:C.cut).rotation.y=side*.22*Math.cos(i*.52);
 }
 for(const [i,p] of items.entries()){
   const {x,z,w,d}=p;
   if(p.kind==="bench")bench(p);
   if(p.kind==="sign")sign(p);
   if(p.kind==="tree"){
     const h=west?4.8+i*.44:3.2+i*.28;
     cyl(h,.24,.68,x,h/2,z,C.wood,7);
     if(west){
       for(let j=0;j<4;j++)ico(x+.83*Math.cos(j*2),h-.61+j*.46,z+.8*Math.sin(j*2),3.35-j*.23,2.45,3.18,j%2?C.pineLight:C.pine);
     }else for(let j=0;j<3;j++)cyl(2.31,.08,3.15-j*.56,x,h-1+j*1.07,z,j===2?C.leaf:C.fern,7);
   }
   if(p.kind==="collection"){
     box(w,.48,d,x,.24,z,C.stone);box(w-.16,.12,d-.16,x,.5,z,C.soil);
     for(const {x:px,z:pz,height:h} of understory(p,i,west)){
       if(west){
         cyl(h,.067,.096,px,.56+h/2,pz,C.stone,5);
         cyl(.12,.054,.27,px,.60+h,pz,i%2?C.bloom:C.petal,6);
       }else{
         cyl(h,.14,.10,px,.56+h/2,pz,sampleHues[((i+Math.round(px*3))%4+4)%4],5);
         cyl(.105,.01,.14,px,.61+h,pz,"#dfc6ff",5);
       }
     }
     for(let j=0;j<5;j++){
       const px=x+(j-2)*.53,pz=z+(j%2?-.38:.36),h=.42+.17*((i+j)%4);
       cyl(h,.05,.08,px,.55+h/2,pz,C.fern,5);
       for(let k=0;k<4;k++)leaf(px,.69+h*.46,pz,k*1.57,.88,.45,h,.24,k%2?C.leaf:C.fern);
       if(west)ico(px,.55+h,pz,.46,.29,.46,i%2?C.petal:C.bloom);
       else leaf(px,.63+h,pz,j,.04,.42,.83,.44,sampleHues[(i+j)%sampleHues.length]);
     }
   }
   if(p.kind==="post"){box(w,3.7,d,x,1.85,z,C.wood);box(.43,.6,.43,x,.3,z,C.stone);box(.41,.12,.41,x,3.42,z,C.brass);}
   if(p.kind==="instruments"){
     box(w,.15,d,x,1,z,C.wood);
     for(const s of [-1,1])box(.16,.98,.61,x+s,.49,z,C.wood);
     for(let j=-1;j<=1;j++){
       const px=x+j*.62;
       cyl(.11,.47,.5,px,1.13,z,C.brass,8);
       leaf(px,west?1.22:1.47,z,.4,j*.26,.44,west?.11:.76,.41,hue);
     }
   }
 }
 for(const z of [-40,-36.1])box(4.8,.23,.31,24*side,3.67,z,C.wood);
 for(let i=-3;i<=3;i++){
   const x=side*24+i*.7;
   box(.2,.21,4.62,x,3.91,-38,C.wood);
   for(const zz of [-40,-36.1]){
     ico(x,3.94,zz,.99,.53,.90,i%2?C.fern:C.pine);
     if((i+side)%2===0)continue;
     const drop=2+Math.abs(i+side)%3;
     for(let j=0;j<drop;j++){
       const dx=.083*Math.sin(j*2+i),y=3.63-j*.213;
       leaf(x+dx,y,zz+.13,i+.6*j,.3,.26,.39,.095,j%2?C.fern:C.leaf);
       if(j===drop-1)ico(x+dx,y-.19,zz+.13,.15,.23,.14,west?C.bloom:"#cfadf1");
     }
   }
 }
}
