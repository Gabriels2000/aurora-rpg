import {VertexBuffer} from "@babylonjs/core";

// Bake local relief into the existing batch. No image downloads or new samplers.
export function paintSurface(mesh,finish,seed=0){
 const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind);
 const colors=mesh.getVerticesData(VertexBuffer.ColorKind)??new Float32Array(p.length/3*4).fill(1);
 for(let i=0,j=0;i<p.length;i+=3,j+=4){
  const x=p[i],y=p[i+1],z=p[i+2];
  let r,g,b;
  if(finish==="leaf"){
   const rib=Math.max(0,1-3*Math.abs(x)),sun=.76+.22*y+.08*Math.sin(seed)+.14*rib;
   r=sun+.12*rib;g=sun+.09;b=sun-.06*rib;
  }else if(finish==="ancient-stone"){
   // Subtle mineral veins, damp foot and weathered upper arris, baked into
   // existing vertices: helps the ancient vertical masonry read at scale.
   const base=.85+.07*n[i+1]+.055*Math.sin(11*x+17*z+seed);
   const damp=.07*Math.max(0,Math.min(1,-y))*(.65+.35*Math.cos(seed+x*2));
   const grain=.025*Math.sin(31*x+19*z+7*y+seed);
   r=base-damp+grain;g=base+.018-damp*.52+grain;b=base+.041-damp*.65+grain;
  }else if(finish==="stone"){
   const mineral=.84+.075*n[i+1]+.065*Math.sin(11*x+17*z+seed);
   r=mineral;g=mineral+.018;b=mineral+.046;
  }else if(finish==="canopy"){
   // Cool undersides and warm tips, baked once in the sector vertex stream.
   const light=.76+.19*y+.047*Math.sin(seed+3*x+z);
   r=light+.07*y;g=light+.046;b=.8+.095*y;
  }else if(finish==="metal"){
   const gleam=.78+.17*n[i+1]+.11*Math.cos(17*y+11*z+seed);
   r=gleam;g=gleam+.04;b=gleam+.12*(1-gleam);
  }else{
   const grain=.85+.08*Math.sin(75*y+13*x+seed)+.06*n[i+1];
   r=grain+.05;g=grain;b=grain-.03;
  }
  colors[j]*=Math.min(1,r);colors[j+1]*=Math.min(1,g);colors[j+2]*=Math.min(1,b);
 }
 mesh.setVerticesData(VertexBuffer.ColorKind,colors);
 return mesh;
}
