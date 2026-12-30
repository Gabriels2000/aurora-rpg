// Interior-only masonry shell for the canonical service level. All walls,
// portals and room spans come from the existing collision plan. The shell is
// visual: no new walk mesh, physical obstacle, light, texture or authorization.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
const CORRIDOR_SPRING=3.60,ROOM_SPRING=4.45,UNDERGROUND_APEX=5.64;
const palette={
 stone:"#8B9190",stoneDark:"#687779",stoneWarm:"#A9A18D",
 vault:"#778588",vaultShade:"#677779",rib:"#AEAB9A",ribShadow:"#758181",
 cap:"#B5AD97",iron:"#4A5756",brass:"#AA8950",amber:"#D9BA7B",wood:"#795E45"
};
function nearInside(plan,camera){
 if(camera?.mode!==0||!camera.position||!camera.target||camera.position.y<.2)return false;
 const inPlan=q=>plan.walkable.some(r=>q.x>=r.minX-.10&&q.x<=r.maxX+.10&&q.z>=r.minZ-.10&&q.z<=r.maxZ+.10)&&!plan.rooms.some(r=>r.locked&&q.x>=r.minX+.18&&q.x<=r.maxX-.18&&q.z>=r.minZ+.18&&q.z<=r.maxZ-.18);
 if(!inPlan(camera.position)||!inPlan(camera.target))return false;
 // Preserve the interior while users tilt/zoom within its real available
 // headroom. A camera temporarily outside the roof gets the established
 // cutaway, not a blocked or black screen.
 const cameraRoom=plan.rooms.find(r=>!r.locked&&camera.position.x>=r.minX+.10&&camera.position.x<=r.maxX-.10&&camera.position.z>=r.minZ+.10&&camera.position.z<=r.maxZ-.10);
 const span=Math.min(1,Math.abs(camera.position.x)/3.9);
 const roof=cameraRoom?ROOM_SPRING:CORRIDOR_SPRING+(UNDERGROUND_APEX-CORRIDOR_SPRING)*Math.sqrt(1-span*span);
 return camera.position.y<roof-.23;
}
function colorMesh(mesh,color){
 const c=Color3.FromHexString(palette[color]),rgba=new Float32Array(mesh.getTotalVertices()*4);
 for(let i=0;i<rgba.length;i+=4){rgba[i]=c.r;rgba[i+1]=c.g;rgba[i+2]=c.b;rgba[i+3]=1;}
 mesh.setVerticesData(VertexBuffer.ColorKind,rgba,false);
 return mesh;
}
function worldUV(mesh,x,y,z){
 const pos=mesh.getVerticesData(VertexBuffer.PositionKind),normal=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind);
 for(let i=0,j=0;i<pos.length;i+=3,j+=2){const ax=Math.abs(normal[i]),ay=Math.abs(normal[i+1]),az=Math.abs(normal[i+2]);const xx=pos[i]+x,yy=pos[i+1]+y,zz=pos[i+2]+z;
  if(ay>=ax&&ay>=az){uv[j]=xx*.59;uv[j+1]=zz*.59;}else if(ax>az){uv[j]=zz*.59;uv[j+1]=yy*.59;}else{uv[j]=xx*.59;uv[j+1]=yy*.59;}
 }
 mesh.setVerticesData(VertexBuffer.UVKind,uv,false);
}
export function mountBasementEnvelope(scene,parent,plan,ashlarTexture){
 if(plan?.id!=="academic-basement"||!plan.accessible)throw new Error("subsolo inválido");
 const root=new TransformNode("Subsolo • arquitetura interior",scene);root.parent=parent;
 const stoneMat=new StandardMaterial("academic-basement-envelope-masonry",scene);
 stoneMat.diffuseColor=Color3.White();stoneMat.diffuseTexture=ashlarTexture??null;stoneMat.specularColor=new Color3(.055,.055,.050);stoneMat.emissiveColor=new Color3(.052,.050,.043);
 const trimMat=new StandardMaterial("academic-basement-envelope-trim",scene);
 trimMat.diffuseColor=Color3.White();trimMat.specularColor=new Color3(.11,.09,.055);trimMat.emissiveColor=new Color3(.035,.029,.018);
 const masonry=[],trim=[];let disposed=false,active=false;
 const box=(group,color,x,y,z,w,h,d,rz=0,rx=0)=>{
   const mesh=MeshBuilder.CreateBox("Cantaria subterrânea",{width:w,height:h,depth:d},scene);mesh.position.set(x,y,z);mesh.rotation.set(rx,0,rz);colorMesh(mesh,color);
   if(group===masonry)worldUV(mesh,x,y,z);group.push(mesh);return mesh;
 };
 const stone=(...args)=>box(masonry,...args),detail=(...args)=>box(trim,...args);
 const X=3.9,hall=plan.walkable[0],z0=hall.minZ+.80,z1=hall.maxZ+.15,zc=(z0+z1)*.5,dz=z1-z0;
 // Extend the precise low-wall geometry. Headers begin above 2.95 m and
 // maintain the full existing doorway clearance across the entire opening.
 for(const wall of plan.walls){
   const h=ROOM_SPRING-wall.h;
   stone("stone",wall.x,wall.h+h*.5,wall.z,wall.w,h,wall.d);
   const longX=wall.w>wall.d;
   detail("ribShadow",wall.x,3.39,wall.z,wall.w+(longX?0:.14),.19,wall.d+(longX?.14:0));
   detail("cap",wall.x,3.61,wall.z,wall.w+(longX?0:.12),.105,wall.d+(longX?.12:0));
 }
 for(const door of plan.doors){
   const y0=3.05,h=ROOM_SPRING-y0;
   stone("stoneDark",door.x,y0+h*.5,door.z,.34,h,door.width+.04);
   // Lock geometry already exists below: a masonry over-door crown simply
   // closes the side wall without revealing any room. Decorative arch from
   // the canonical sector is kept in front of this backing.
   detail("cap",door.x,3.66,door.z,.43,.12,door.width+.16);
   if(door.locked)detail("wood",door.x,2.745,door.z,.24,.23,door.width);
 }
 // The original stair vestibule is wider than the central hall and its
 // visible walls ended earlier than the actual walkable rectangle. Close that
 // exterior void at the existing navigable limit, never inside the floor.
 const vestibuleStart=plan.walls.filter(w=>Math.abs(w.x)===X&&w.z>-.6&&w.z<0).reduce((z,w)=>Math.max(z,w.z+w.d*.5),1.0);
 const vestibuleDepth=z1-vestibuleStart,vestibuleZ=(z1+vestibuleStart)*.5;
 for(const side of [-1,1]){
  const edge=side*hall.maxX;
  stone("stone",edge+side*.17,ROOM_SPRING*.5,vestibuleZ,.34,ROOM_SPRING,vestibuleDepth+.08);
  detail("stoneWarm",edge+side*.12,1.56,vestibuleZ,.22,.12,vestibuleDepth);
  detail("cap",edge+side*.12,3.61,vestibuleZ,.22,.105,vestibuleDepth);
  stone("vault",side*(X+hall.maxX)*.5,CORRIDOR_SPRING+.06,vestibuleZ,hall.maxX-X+.25,.17,vestibuleDepth+.17);
  stone("stone",side*(X+hall.maxX)*.5,ROOM_SPRING*.5,z1,hall.maxX-X+.22,ROOM_SPRING,.32);
  // Pilaster at the change of corridor width binds both wall systems.
  detail("rib",side*(X+.07),1.79,vestibuleStart,.29,3.58,.34);
 }
 // True faceted barrel vault; repeated transverse ribs connect to spring
 // mouldings, rather than plates suspended over the scene.
 const angles=Array.from({length:13},(_,i)=>Math.PI-i*Math.PI/12);
 const pts=angles.map(a=>({x:X*Math.cos(a),y:CORRIDOR_SPRING+(UNDERGROUND_APEX-CORRIDOR_SPRING)*Math.sin(a)}));
 const ribAt=z=>{
  for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1],dx=b.x-a.x,dy=b.y-a.y,span=Math.hypot(dx,dy),r=Math.atan2(dy,dx);
   stone("rib",(a.x+b.x)*.5,(a.y+b.y)*.5-.10,z,span+.08,.24,.36,r);
  }
 };
 for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1],dx=b.x-a.x,dy=b.y-a.y;
  stone(j%2?"vault":"vaultShade",(a.x+b.x)*.5,(a.y+b.y)*.5,zc,Math.hypot(dx,dy)+.065,.19,dz+.27,Math.atan2(dy,dx));
 }
 // Gables seal the exact ends, preventing a black triangle above the
 // existing end wall. Tall boxes are outside the interior navigable section.
 for(const z of [z0,z1])for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1],top=Math.max(a.y,b.y)+.08,base=ROOM_SPRING-.05;if(top>base)stone("stoneDark",(a.x+b.x)*.5,base+(top-base)*.5,z,Math.abs(b.x-a.x)+.08,top-base,.32);}
 for(let z=z0+1.85;z<z1-.7;z+=6.60){
  ribAt(z);
  // Frieze and bracketed amber sconce at both springlines. Keep below
  // the roofline and strictly within the existing wall collision footprint.
  for(const side of [-1,1]){
   const x=side*(X-.30);
   detail("iron",x,2.97,z,.18,.55,.25);
   detail("brass",x,3.02,z,.27,.10,.48);
   detail("amber",x,3.23,z,.18,.31,.22);
   detail("brass",x,3.40,z,.32,.09,.32);
  }
 }
 // Every room, including an unauthorized one, receives an opaque roof.
 // This is an exterior enclosure, never a permission or a visitable floor.
 // Each room has a believable stone roof and timber joists. The chambers
 // use stone ribs instead of wood to preserve their institutional identity.
 for(const r of plan.rooms){
   const width=r.maxX-r.minX,depth=r.maxZ-r.minZ;
   stone(r.kind==="seal"?"vaultShade":"vault",r.x,ROOM_SPRING+.08,r.z,width+.08,.20,depth+.08);
   const count=3;
   for(let j=0;j<count;j++){
    const z=r.minZ+depth*(j+1)/(count+1);
    detail(r.kind==="seal"?"rib":"wood",r.x,ROOM_SPRING-.13,z,width-.30,.21,.24);
    detail(r.kind==="seal"?"ribShadow":"iron",r.x,ROOM_SPRING-.25,z,width-.34,.055,.14);
   }
 }
 function batch(parts,mat,name){
   const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name=name;mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.checkCollisions=false;
   mesh.computeWorldMatrix(true);mesh.freezeWorldMatrix();mesh.setEnabled(false);return mesh;
 }
 const meshes=[batch(masonry,stoneMat,"academic-basement • abóbadas e paredes completas"),batch(trim,trimMat,"academic-basement • nervuras e lanternas fixas")];
 function update(camera=scene.activeCamera){
  if(disposed)return;const shown=nearInside(plan,camera);if(shown===active)return;active=shown;for(const mesh of meshes)mesh.setEnabled(shown);
 }
 const snapshot=()=>({active,batches:meshes.length,triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),corridorSpring:CORRIDOR_SPRING,roomSpring:ROOM_SPRING,apex:UNDERGROUND_APEX,coveredRooms:plan.rooms.length,lockedCovered:plan.rooms.filter(r=>r.locked).length});
 return {root,meshes,update,snapshot,dispose(){if(disposed)return;disposed=true;root.dispose(false,false);stoneMat.dispose(false,false);trimMat.dispose(false,false);}};
}
