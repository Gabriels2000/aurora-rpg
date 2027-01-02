// Shallow stained-glass relief recessed between the roof supports. All panes
// share the sector vertex buffer. No new textures, light sources or pickers.
export function fanlight({pos,norm,colors,idx},x,y,z,r,palette){
 function face(points,hex){
   const base=pos.length/3,value=parseInt(hex,16);
   for(const [u,v,layer] of points){
     pos.push(x+r*u,y+r*v,z+layer);
     norm.push(0,0,1);
     colors.push((value>>16)/255,((value>>8)&255)/255,(value&255)/255,1);
   }
   for(let i=1;i<points.length-1;i++)idx.push(base,base+i+1,base+i);
 }
 function rect(u,v,w,h,layer,color){
   face([[u,v,layer],[u+w,v,layer],[u+w,v+h,layer],[u,v+h,layer]],color);
 }
 const radial=(a,k,d)=>[Math.cos(a)*k,Math.sin(a)*k,d];
 const brass="e3b364",shadow="243445";
 rect(-1.09,-1.1,2.18,1.11,0,shadow);
 rect(-1.04,-1.03,2.08,1.04,.018,brass);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)
   rect(-.995+.405*i,-.997+j*.336,.372,.305,.037,palette[(i+2*j)%palette.length]);
 for(let i=0;i<10;i++){
   const a=i*Math.PI/10,b=a+Math.PI/10;
   face([radial(a,.05,0),radial(a,1.1,0),radial(b,1.1,0),radial(b,.05,0)],shadow);
   face([radial(a,.09,.018),radial(a,1.035,.018),radial(b,1.035,.018),radial(b,.09,.018)],brass);
   face([radial(a+.024,.30,.04),radial(a+.024,.99,.04),radial(b-.024,.99,.04),radial(b-.024,.30,.04)],palette[i%palette.length]);
 }
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+Math.PI/4;
   face([[0,0,.09],radial(a,.25,.06),radial(b,.25,.06)],i%2?"ffe6a5":"ba7e39");
 }
}
