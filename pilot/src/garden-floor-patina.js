// One local mineral/soil grain tile used by the existing three garden finish
// batches. World-meter UVs remove the previous giant uniform rectangles.
import {RawTexture,Texture,VertexBuffer} from "@babylonjs/core";
const N=128;
let cache;
export function gardenPatinaPixels(){
 if(cache)return cache;
 cache=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N*2*Math.PI,v=y/N*2*Math.PI;
  // Periodic in both axes, so repeating across adjacent paving is seamless.
  const strata=Math.sin(u*3+v*2)*Math.cos(v*4-u*2);
  const mineral=Math.sin(u*2+v*3+.62*Math.sin(v))*Math.cos(v*2+Math.sin(u));
  const seam=Math.pow(Math.max(0,1-Math.abs(Math.sin(u*2+v+.5*Math.sin(v)))*7),3);
  const fleck=Math.sin(u*17+v*13)*Math.cos(v*19-u*11);
  const grain=Math.sin(u*37-v*29)*Math.cos(u*21+v*31);
  const c=Math.round(Math.max(158,Math.min(255,230+23*strata+15*mineral+10*fleck+4*grain-18*seam)));
  cache.set([c,c,c,255],4*(y*N+x));
 }
 return cache;
}
export function makeGardenPatina(scene){
 const t=RawTexture.CreateRGBATexture(gardenPatinaPixels(),N,N,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 t.name="Aurora • pátina mineral dos jardins";t.gammaSpace=false;t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;
 t.anisotropicFilteringLevel=2;return t;
}
export function mapGardenPatinaUV(mesh,finish="mineral"){
 const p=mesh.getVerticesData(VertexBuffer.PositionKind),n=mesh.getVerticesData(VertexBuffer.NormalKind),w=mesh.computeWorldMatrix(true).m;
 const uv=new Float32Array(p.length/3*2);
 for(let i=0,j=0;i<p.length;i+=3,j+=2){
  const x=p[i]*w[0]+p[i+1]*w[4]+p[i+2]*w[8]+w[12],y=p[i]*w[1]+p[i+1]*w[5]+p[i+2]*w[9]+w[13],z=p[i]*w[2]+p[i+1]*w[6]+p[i+2]*w[10]+w[14];
  const nx=Math.abs(n[i]*w[0]+n[i+1]*w[4]+n[i+2]*w[8]),ny=Math.abs(n[i]*w[1]+n[i+1]*w[5]+n[i+2]*w[9]),nz=Math.abs(n[i]*w[2]+n[i+1]*w[6]+n[i+2]*w[10]);
  const horizontal=(nx>ny&&nx>nz?z:x),vertical=(ny>=nx&&ny>=nz?z:y);
  const a=finish==="wood"?1.30:finish==="metal"?1.90:.72,b=finish==="wood"?.31:finish==="metal"?.62:.72;
  uv[j]=horizontal*a;uv[j+1]=vertical*b;
 }
 mesh.setVerticesData(VertexBuffer.UVKind,uv);
}
