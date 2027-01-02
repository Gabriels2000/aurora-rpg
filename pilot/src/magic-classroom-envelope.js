// Original room-local perspective shell. This is visual architecture only;
// the authoritative sector plan still owns every existing wall and door.
// Each completed room is one vertex-colored draw, enabled only for
// the room containing both camera and protagonist. Orthographic cutaway and other rooms stay untouched.
import {stripCoveredBoxContacts} from "./opaque-box-contact-culling.js";
import {Camera,Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
const ROOM_IDS=new Set(["sala_de_magia_i","sala_de_pratica_supervisionada"]);
const pallet={wall:"#76868a",wallTop:"#8e9a96",joint:"#465a62",base:"#b7a27b",beam:"#5d4738",beamHighlight:"#ae8659",vault:"#c3b9a1",shadow:"#6e7875",gold:"#ba9658",blue:"#375769",turquoise:"#497f86",amber:"#d5a55e",wine:"#804f65"};
const bounded=(r,p,margin=0)=>p&&p.x>=r.minX+margin&&p.x<=r.maxX-margin&&p.z>=r.minZ+margin&&p.z<=r.maxZ-margin;
const classify=(room,camera)=>{
 if(camera?.mode!==Camera.PERSPECTIVE_CAMERA||camera.radius>5.8||camera.position?.y>4.85||!bounded(room,camera.target,-.04))return [];
 const p=camera.position;return bounded(room,p,.05)?["envelope"]:[];
};
export function mountMagicClassroomEnvelope(scene,parent,plan){
 const root=new TransformNode("Sala de Magia • envolvente de perspectiva",scene);root.parent=parent;
 const material=new StandardMaterial(plan.id+"-envolvente-cantaria-policromada",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.06,.05,.04);
 let disposed=false,activeId=null,activeSides=[],rooms=[];
 const tint=(m,color)=>{const c=Color3.FromHexString(pallet[color]??color),rgba=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,rgba,false);m.material=material;return m;};
 for(const r of plan.rooms.filter(r=>ROOM_IDS.has(r.id)&&!r.locked)){
   const {minX,maxX,minZ,maxZ}=r,w=maxX-minX,d=maxZ-minZ,cx=r.x,cz=r.z;
   const parts=[];const contactBoxes=[];const batches={};
   const group=(_name,fn)=>{const box=(color,x,y,z,ww,h,dd,rz=0,ry=0,rx=0)=>{
      const m=MeshBuilder.CreateBox("envelope-part",{width:ww,height:h,depth:dd},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parts.push(tint(m,color));
      if(Math.abs(rx)+Math.abs(ry)+Math.abs(rz)<.00001)contactBoxes.push({mesh:m,min:[x-ww/2,y-h/2,z-dd/2],max:[x+ww/2,y+h/2,z+dd/2],visibility:"envelope"});return m;};
      fn(box);};
   // Tall masonry panels align with the collision-plan's actual low walls.
   // Each pilaster and narrow horizontal mortar strip is true geometry.
   for(const [name,z,sign] of [["north",minZ,1],["south",maxZ,-1]]){
     group(name,b=>{
       b("wall",cx,3.08,z,w,3.20,.28);b("joint",cx,1.66,z+sign*.17,w,.14,.16);b("base",cx,2.25,z+sign*.20,w,.12,.12);b("beam",cx,4.52,z+sign*.18,w,.27,.28);
       for(const t of [-.40,-.20,0,.20,.40]){const x=cx+w*t;b("shadow",x,3.00,z+sign*.18,.37,2.76,.22);b("wallTop",x,3.05,z+sign*.31,.25,2.56,.15);b("base",x,4.39,z+sign*.37,.50,.20,.30);}
       for(const t of [-.30,-.10,.10,.30]){const x=cx+w*t;b("blue",x,3.42,z+sign*.18,1.42,1.65,.10);b("shadow",x,4.25,z+sign*.20,.96,.40,.12,Math.PI/4);for(const u of [-1,1]){b("gold",x+u*.72,3.40,z+sign*.25,.085,1.84,.10);b("gold",x+u*.33,4.23,z+sign*.25,.085,.88,.09,u*Math.PI/4);b(u===-1?"turquoise":"wine",x+u*.29,3.38,z+sign*.27,.51,1.40,.055);}
       b("gold",x,3.04,z+sign*.31,1.42,.07,.06);b("gold",x,3.53,z+sign*.31,.07,1.54,.06);b("amber",x,3.71,z+sign*.33,.28,.28,.07,Math.PI/4);}
     });
   }
   for(const [name,x,sign] of [["west",minX,1],["east",maxX,-1]]){
     group(name,b=>{
       const door=plan.doors.find(a=>a.roomId===r.id&&a.axis==="x"&&Math.abs(a.x-x)<.1);
       if(door){for(const [a,z] of [[minZ,door.z-door.width/2],[door.z+door.width/2,maxZ]]){if(z>a+.1)b("wall",x,3.08,(a+z)/2,.28,3.2,z-a);}b("wall",x,4.13,door.z,.28,1.1,door.width);}
       else b("wall",x,3.08,cz,.28,3.2,d);
       b("beam",x+sign*.18,4.52,cz,.28,.27,d);
       for(const t of [-.37,-.19,.19,.37]){const z=cz+d*t;if(door&&Math.abs(z-door.z)<door.width*.5+.45)continue;b("shadow",x+sign*.18,3.02,z,.22,2.74,.38);b("wallTop",x+sign*.30,3.04,z,.15,2.56,.24);b("base",x+sign*.36,4.38,z,.30,.20,.50);}
       for(const t of [-.28,.28]){const z=cz+d*t;b("wine",x+sign*.20,3.30,z,.12,1.46,1.28);b("gold",x+sign*.29,4.02,z,.12,.10,1.44);b("gold",x+sign*.29,2.58,z,.12,.10,1.44);b("amber",x+sign*.32,3.34,z,.11,.30,.30,0,0,Math.PI/4);}
     });
   }
   group("ceiling",b=>{
     b("vault",cx,4.79,cz,w,.26,d);
     for(const t of [-.40,-.20,0,.20,.40]){const z=cz+d*t;b("beam",cx,4.56,z,w,.22,.26);b("beamHighlight",cx,4.43,z,w,.065,.19);}
     for(const t of [-.37,-.12,.12,.37]){const x=cx+w*t;b("beam",x,4.59,cz,.24,.18,d);b("beamHighlight",x,4.47,cz,.13,.065,d);}
     // Shallow central coffers with a painted celestial medallion, not
     // separate dynamic luminaires or a costly shadow caster.
     for(const z of [cz-d*.23,cz+d*.23]){
       b("blue",cx,4.61,z,2.36,.07,1.60);b("gold",cx,4.565,z,1.00,.06,1.00,0,Math.PI/4);b("turquoise",cx,4.52,z,.75,.05,.75,0,Math.PI/4);b("amber",cx,4.48,z,.29,.06,.29,0,Math.PI/4);
     }
   });
   const hiddenContactTriangles=stripCoveredBoxContacts(contactBoxes);
   // classify() proves the envelope is never enabled to a camera outside
   // the room nor above y=4.85. Those one-sided exterior faces cannot be
   // observed, including at the wall behind the physical doorway.
   let unreachableExteriorTriangles=0;
   for(const a of contactBoxes){const n=a.mesh.getVerticesData(VertexBuffer.NormalKind),idx=a.mesh.getIndices(),keep=[];
      for(let i=0;i<idx.length;i+=3){const k=idx[i]*3;
        if(n[k]<-.99&&a.min[0]<=minX||n[k]>.99&&a.max[0]>=maxX||n[k+2]<-.99&&a.min[2]<=minZ||n[k+2]>.99&&a.max[2]>=maxZ||n[k+1]>.99&&a.max[1]>4.85){unreachableExteriorTriangles++;continue;}
        keep.push(idx[i],idx[i+1],idx[i+2]);
      }
      if(keep.length!==idx.length)a.mesh.setIndices(keep);
   }
   const m=Mesh.MergeMeshes(parts,true,true);m.name=plan.id+" • "+r.id+" • envolvente perspectiva";m.parent=root;m.isPickable=false;m.freezeWorldMatrix();m.setEnabled(false);batches.envelope=m;rooms.push({r,batches,hiddenContactTriangles,unreachableExteriorTriangles});
 }
 function update(camera=scene.activeCamera){
   if(disposed)return;const room=rooms.find(({r})=>classify(r,camera).length>0),sides=room?classify(room.r,camera):[];
   if((room?.r.id??null)===activeId&&sides.join()===activeSides.join())return;
   activeId=room?.r.id??null;activeSides=sides;
   for(const group of rooms)for(const [key,mesh] of Object.entries(group.batches))mesh.setEnabled(group===room&&sides.includes(key));
 }
 const snapshot=()=>({rooms:rooms.map(g=>({id:g.r.id,hiddenContactTriangles:g.hiddenContactTriangles,unreachableExteriorTriangles:g.unreachableExteriorTriangles,draws:Object.keys(g.batches).length,triangles:Object.values(g.batches).reduce((n,m)=>n+m.getTotalIndices()/3,0)})),activeId,activeSides:[...activeSides]});
 return {root,meshes:rooms.flatMap(g=>Object.values(g.batches)),update,snapshot,dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose();rooms=[];}};
}
