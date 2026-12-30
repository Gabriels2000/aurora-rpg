// Four visible glyph plates on the existing tabletop; only the two player
// plates rotate. Two separate movable batches + one merged reference batch,
// no added light, physics, floor obstruction, or external asset.
import {Mesh,MeshBuilder,StandardMaterial,TransformNode,Color3,VertexBuffer} from "@babylonjs/core";
import {RESEARCH_RUNES} from "./research-data.js";
import {CLUB_BENCH,CLUB_COOP_INITIAL,CLUB_COOP_TARGET,CLUB_COOP_ACTORS} from "./club-coop-layout.js";
const TAU=Math.PI*2;
export function mountClubCoop(scene,parent,{reducedMotion=false}={}){
 const root=new TransformNode("Galeria de Clubes · placas de treino",scene);root.parent=parent;
 const material=new StandardMaterial("Placas de estudo · cobre e marfim",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.12,.10,.07);
 const partsFor=(id,scale=1)=>{
  const parts=[],make=(name,x,y,z,w,h,d,hex,angle=0)=>{
   const m=MeshBuilder.CreateBox(name,{width:w*scale,height:h,depth:d*scale},scene);m.position.set(x*scale,y,z*scale);m.rotation.y=angle;
   const c=Color3.FromHexString(hex),colors=[];for(let i=0;i<m.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,colors);parts.push(m);
  };
  make("Base de cobre",0,.045,0,.76,.065,.76,"#b78a42");make("Pedra de treino",0,.084,0,.67,.025,.67,"#1e5153");
  const rune=RESEARCH_RUNES.find(x=>x.id===id);
  for(const [ax,az,bx,bz] of rune.strokes){
   const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
   make("Traço rúnico",(ax+bx)*.5,.104,(az+bz)*.5,len,.013,.045,"#e9d69a",-Math.atan2(dz,dx));
  }
  // A small raised direction notch makes rotation visible even for symmetry.
  make("Referência de orientação",0,.102,-.29,.16,.015,.045,"#e9ae43");
  return parts;
 };
 function merge(parts,n){const m=Mesh.MergeMeshes(parts,true,true);m.name=n;m.material=material;m.parent=root;m.isPickable=false;return m;}
 const moving=["ael","lun"].map((r,i)=>{
  const m=merge(partsFor(r),"Placa física "+r.toUpperCase());m.position.set(CLUB_COOP_ACTORS[i].x,CLUB_BENCH.top,CLUB_BENCH.z+.67);return m;
 });
 // Bake the reference pair's own orientations into one batch.
 const referenceParts=[];
 for(const [i,id] of ["ael","lun"].entries()){
  const a=CLUB_COOP_TARGET[i]*Math.PI/2,c=Math.cos(a),s=Math.sin(a),cx=CLUB_BENCH.x+(i===0?-.98:.98),cz=CLUB_BENCH.z-.73;
  for(const m of partsFor(id,.82)){const x=m.position.x,z=m.position.z;m.position.x=cx+x*c+z*s;m.position.z=cz-x*s+z*c;m.position.y+=CLUB_BENCH.top;m.rotation.y+=a;referenceParts.push(m);}
 }
 merge(referenceParts,"Duas referências de orientação");
 let angles=[...CLUB_COOP_INITIAL],started=0,from=[0,0],to=[0,0],duration=300;
 const snap=r=>{angles=[...(r?.angles??CLUB_COOP_INITIAL)];for(let i=0;i<2;i++)moving[i].rotation.y=angles[i]*Math.PI/2;from=moving.map(m=>m.rotation.y);to=[...from];started=0;};
 function apply(r,now){const next=r?.angles??CLUB_COOP_INITIAL;from=moving.map(m=>m.rotation.y);to=next.map((a,i)=>{let d=a*Math.PI/2-from[i];d=((d%TAU)+TAU)%TAU;return from[i]+(d>Math.PI?d-TAU:d);});angles=[...next];started=now||1;if(reducedMotion)snap(r);}
 function update(now,player){if(player){const visible=Math.hypot(player.x-CLUB_BENCH.x,player.z-CLUB_BENCH.z)<16;if(root.isEnabled()!==visible)root.setEnabled(visible);}if(!started)return;const t=Math.min(1,Math.max(0,(now-started)/duration)),ease=t*t*(3-2*t);for(let i=0;i<2;i++)moving[i].rotation.y=from[i]+(to[i]-from[i])*ease;if(t===1)started=0;}
 snap();
 return {root,actors:CLUB_COOP_ACTORS,snap,apply,update,busy:()=>!!started,snapshot:()=>({angles:[...angles],rotation:moving.map(m=>m.rotation.y),busy:!!started,batches:3}),dispose(){root.dispose(false,false);material.dispose();}};
}
