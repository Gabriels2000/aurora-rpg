// Small geometry-only forge kit. A toroidal lip/handle uses 4-sided tube
// profile and 8–12 major sectors instead of a full N×N Babylon torus.
// Rotation is baked, so these remain original material-batched pieces.
export function potionRingData(diameter,thickness,segments=12,rx=0,ry=0){
 const n=Math.max(6,Math.floor(segments)),sides=4,R=diameter/2,r=thickness/2,positions=[],indices=[];
 const sx=Math.sin(rx),cx=Math.cos(rx),sy=Math.sin(ry),cy=Math.cos(ry);
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){
  const a=i*Math.PI*2/n,b=j*Math.PI*2/sides,rr=R+r*Math.cos(b);
  const x=rr*Math.cos(a),y=r*Math.sin(b),z=rr*Math.sin(a),yy=y*cx-z*sx,zz=y*sx+z*cx;
  positions.push(x*cy+zz*sy,yy,-x*sy+zz*cy);
 }
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=((i+1)%n)*sides+j,c=((i+1)%n)*sides+(j+1)%sides,d=i*sides+(j+1)%sides;
  indices.push(a,b,c,a,c,d);
 }
 return {positions,indices};
}
