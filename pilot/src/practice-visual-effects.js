// Pooled original supervised-cast geometry. It follows the actual hand.R
// anchor supplied by gameplay and terminates at the authorized world target.
// No lights, audio, texture, automatic rewards or physics are added.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3,VertexBuffer,VertexData} from "@babylonjs/core";
const SPELLS=new Set(["ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor"]),SEGMENTS=16,SIDES=6,STRANDS=3;
const palette={ventus:"#7fe9c0",motus:"#bd86ff",aqua:"#35d0ff",flamma_minor:"#ff984e",aeris_levitas:"#a9f3ce",sphaera:"#eea9ca",custodia_minor:"#68b8f3",refectio_minor:"#f1dca0"};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const SUPERVISED_CAST_SECONDS=2.6;
export const SUPERVISED_RESPONSE_DELAY_MS=900;
export function supportsPracticeVisual(spell){return SPELLS.has(spell);}
export function makePracticeVisual(scene){
 const root=new TransformNode("Magia supervisionada · apresentação",scene);
 const wandRoot=new TransformNode("Magia supervisionada · varinha na mão",scene);wandRoot.parent=root;
 const wandMaterial=new StandardMaterial("Magia supervisionada · madeira e latão",scene);wandMaterial.diffuseColor=Color3.White();wandMaterial.specularColor=new Color3(.12,.10,.07);
 function tint(mesh,color){const c=Color3.FromHexString(color),rgba=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}mesh.setVerticesData(VertexBuffer.ColorKind,rgba);mesh.material=wandMaterial;return mesh;}
 function shaft(name,diameterTop,diameterBottom,height,z,color){const m=MeshBuilder.CreateCylinder(name,{diameterTop,diameterBottom,height,tessellation:8},scene);m.position.z=z;m.rotation.x=Math.PI/2;return tint(m,color);}
 const wand=Mesh.MergeMeshes([
  shaft("grip",.066,.082,.14,.04,"#66492f"),
  shaft("wand",.023,.060,.34,.25,"#9a7144"),
  shaft("collar",.068,.068,.035,.10,"#d6ad62"),
  shaft("tip",.018,.028,.055,.44,"#e0b86a")
 ],true,true);
 wand.name="Magia supervisionada · varinha física";wand.parent=wandRoot;wand.isPickable=false;
 const trailMaterial=new StandardMaterial("Magia supervisionada · trilha cromática",scene);
 trailMaterial.disableLighting=true;trailMaterial.specularColor=Color3.Black();trailMaterial.alpha=.95;
 // Three shaped strands share ONE dynamic mesh. 3*16*6*2 = 576
 // triangles independently of duration or repeated conjurations.
 const trail=new Mesh("Magia supervisionada · fluxo da varinha ao alvo",scene);trail.parent=root;trail.material=trailMaterial;trail.isPickable=false;
 const vertices=STRANDS*(SEGMENTS+1)*SIDES,positions=new Float32Array(vertices*3),normals=new Float32Array(vertices*3),indices=[];
 for(let s=0;s<STRANDS;s++)for(let i=0;i<SEGMENTS;i++)for(let k=0;k<SIDES;k++){
   const a=(s*(SEGMENTS+1)+i)*SIDES+k,b=(s*(SEGMENTS+1)+i)*SIDES+(k+1)%SIDES;
   indices.push(a,b,b+SIDES,a,b+SIDES,a+SIDES);
 }
 const vd=new VertexData();vd.positions=positions;vd.normals=normals;vd.indices=indices;vd.applyToMesh(trail,true);
 const tip=new Vector3(),direction=new Vector3(),side=new Vector3(),up=new Vector3(),head=new Vector3(),startPoint=new Vector3();
 let enabled=false,spell=null,state={active:false,wandVisible:false,trailVisible:false,source:null,tip:null,head:null,phase:null,alpha:0};
 const xyz=v=>({x:v.x,y:v.y,z:v.z});
 function start(id){if(!supportsPracticeVisual(id))return false;spell=id;enabled=true;root.setEnabled(true);wandRoot.setEnabled(true);trail.setEnabled(false);const c=Color3.FromHexString(palette[id]);trailMaterial.diffuseColor=c;trailMaterial.emissiveColor=c;state={...state,active:true};return true;}
 function stop(){enabled=false;root.setEnabled(false);wandRoot.setEnabled(false);trail.setEnabled(false);state={active:false,wandVisible:false,trailVisible:false,source:null,tip:null,head:null,phase:null,alpha:0};spell=null;}
 function update(hand,target,phase,elapsed){
  if(!enabled||!hand||!target)return false;
  // The visible wand is anchored at the actual animated hand, not at
  // the camera. Only its aim follows the validated physical object.
  startPoint.copyFrom(hand);direction.copyFrom(target).subtractInPlace(startPoint);const distance=direction.length();if(distance<.12){trail.setEnabled(false);return false;}
  direction.normalize();wandRoot.position.copyFrom(startPoint);wandRoot.lookAt(target);
  tip.copyFrom(startPoint).addInPlace(direction.scale(Math.min(.46,distance*.60)));
  const delta=target.subtract(tip),pathLength=delta.length();if(pathLength<.06)return false;
  const axis=delta.scale(1/pathLength);
  Vector3.CrossToRef(axis,Vector3.UpReadOnly,side);if(side.lengthSquared()<.001)side.set(1,0,0);else side.normalize();
  Vector3.CrossToRef(side,axis,up);up.normalize();
  const release=phase.phase==="release",impact=phase.phase==="response"||phase.phase==="dissipate";
  const show=release||impact;
  const reach=release?.34+.66*smooth(phase.progress):1;
  const alpha=show?(phase.phase==="dissipate"?.92*phase.envelope:.95):0;
  trail.setEnabled(show&&alpha>.04);
  if(show){
   trailMaterial.alpha=alpha;
   const t=elapsed,spread=spell==="ventus"?.15:spell==="motus"?.095:spell==="flamma_minor"?.055:.072;
   // Flow is curved but endpoints are unchanged. Geometry falls inside the
   // narrow authorized approach; alpha fades rather than clearing depth.
   for(let strand=0;strand<STRANDS;strand++)for(let i=0;i<=SEGMENTS;i++){
    const u=(i/SEGMENTS)*reach,center=tip.add(delta.scale(u));
    center.y+=Math.sin(Math.PI*u)*(spell==="aqua"?.28:spell==="ventus"?.14:spell==="aeris_levitas"?.37:spell==="flamma_minor"?.18:.08);
    const wave=Math.sin(Math.PI*u),turn=2*Math.PI*(u*(spell==="ventus"?1.35:spell==="aqua"?.65:.18)+strand/STRANDS-t*(spell==="ventus"?.65:.25));
    const off=spread*wave;
    center.addInPlace(side.scale(Math.cos(turn)*off)).addInPlace(up.scale(Math.sin(turn)*off));
    // Aqua minor reads as solid turquoise flowing water with taper; wind
    // is thinner and open; Motus has a strong, angular violet center.
    const radius=(spell==="ventus"?.028:spell==="motus"?.034:spell==="flamma_minor"?.032:.045)*(strand===0?1:.60)*(.64+.36*Math.sin(Math.PI*i/SEGMENTS));
    for(let k=0;k<SIDES;k++){const a=k*Math.PI*2/SIDES,n=side.scale(Math.cos(a)).add(up.scale(Math.sin(a))),v=center.add(n.scale(radius));const index=((strand*(SEGMENTS+1)+i)*SIDES+k)*3;positions[index]=v.x;positions[index+1]=v.y;positions[index+2]=v.z;normals[index]=n.x;normals[index+1]=n.y;normals[index+2]=n.z;}
   }
   trail.updateVerticesData(VertexBuffer.PositionKind,positions,true,false);trail.updateVerticesData(VertexBuffer.NormalKind,normals,false,false);
  }
  head.copyFrom(tip).addInPlace(delta.scale(reach));
  head.y+=Math.sin(Math.PI*reach)*(spell==="aqua"?.28:spell==="ventus"?.14:spell==="aeris_levitas"?.37:spell==="flamma_minor"?.18:.08);
  state={active:true,wandVisible:true,trailVisible:trail.isEnabled(),source:xyz(startPoint),tip:xyz(tip),head:xyz(head),target:xyz(target),phase:phase.phase,alpha};
  return true;
 }
 stop();return {root,start,update,stop,tip,head,status:()=>({...state}),dispose(){stop();root.dispose(false,false);wandMaterial.dispose();trailMaterial.dispose();}};
}
