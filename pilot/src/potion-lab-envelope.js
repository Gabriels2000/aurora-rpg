// Laboratory architecture authored for Poções only. Copper pipework,
// dark green-grey masonry, ventilation lancets and exposed timber ribs.
// One vertex-colored perspective shell; classical cutaway remains.
import {Camera,Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
const within=(r,p,margin=0)=>p&&p.x>=r.minX+margin&&p.x<=r.maxX-margin&&p.z>=r.minZ+margin&&p.z<=r.maxZ-margin;
const palette={wall:"#667575",cornice:"#95a197",dark:"#3d5559",stone:"#84928e",copper:"#b47e48",bronze:"#765331",wood:"#71513a",beam:"#503d33",vault:"#8d7f6d",amber:"#d4a65f",glass:"#547f83",glassLight:"#7da4a0",cream:"#c2b796",shadow:"#31494f"};
export function mountPotionLabEnvelope(scene,parent,plan){
 const r=plan.id==="academic-floor-5"?plan.rooms.find(r=>r.id==="laboratorio_de_pocoes"&&!r.locked):null;
 if(!r)return null;
 const root=new TransformNode("Poções · estrutura de laboratório em perspectiva",scene);root.parent=parent;
 const mat=new StandardMaterial(plan.id+"-pocoes-cantaria-cobre",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.12,.09,.055);
 const parts=[],{minX,maxX,minZ,maxZ}=r,w=maxX-minX,d=maxZ-minZ,cx=r.x,cz=r.z;
 function color(m,kind){const c=Color3.FromHexString(palette[kind]);const values=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<values.length;i+=4){values[i]=c.r;values[i+1]=c.g;values[i+2]=c.b;values[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,values);m.material=mat;parts.push(m);return m;}
 function box(kind,x,y,z,ww,h,dd,rz=0,ry=0,rx=0){const m=MeshBuilder.CreateBox("pocoes-shell-part",{width:ww,height:h,depth:dd},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return color(m,kind);}
 function cyl(kind,x,y,z,diam,h,rx=0,rz=0){const m=MeshBuilder.CreateCylinder("pocoes-shell-part",{diameter:diam,height:h,tessellation:8},scene);m.position.set(x,y,z);m.rotation.set(rx,0,rz);return color(m,kind);}
 function strut(kind,x1,y1,x2,y2,z,thickness,depth){return box(kind,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),thickness,depth,Math.atan2(y2-y1,x2-x1));}
 function wallWindow(x,z,sign){
   // Distinct narrow lancets with amber upper ventilation panels, not the
   // classroom's broad emblem windows. Decorative metalwork only.
   box("dark",x,3.21,z+sign*.17,.94,1.52,.14);
   box("glass",x,3.11,z+sign*.25,.76,1.17,.06);
   for(const side of [-1,1]){
     box("stone",x+side*.48,3.20,z+sign*.27,.15,1.51,.22);
     strut("cream",x+side*.48,3.94,x,4.28,z+sign*.31,.13,.19);
     strut("copper",x+side*.36,3.81,x,4.09,z+sign*.33,.062,.09);
     box("bronze",x+side*.23,3.10,z+sign*.30,.052,1.18,.06);
     box("glassLight",x+side*.10,3.33,z+sign*.31,.12,.65,.04);
   }
   box("copper",x,3.10,z+sign*.33,.81,.065,.08);
   box("copper",x,3.61,z+sign*.33,.81,.055,.08);
   box("amber",x,3.80,z+sign*.33,.49,.28,.05);
   box("cream",x,2.43,z+sign*.26,1.04,.13,.30);
 }
 for(const [z,sign] of [[minZ,1],[maxZ,-1]]){
   box("wall",cx,3.05,z,w,3.12,.29);
   box("dark",cx,1.65,z+sign*.18,w,.16,.15);
   box("cornice",cx,2.10,z+sign*.21,w,.12,.12);
   box("wood",cx,4.56,z+sign*.22,w,.28,.35);
   // Copper service header with thick bronze junction collars.
   cyl("bronze",cx,2.25,z+sign*.28,.17,w-.35,0,Math.PI/2);
   cyl("copper",cx,2.25,z+sign*.32,.11,w-.35,0,Math.PI/2);
   for(const t of [-.43,-.22,0,.22,.43]){
     const x=cx+w*t;box("dark",x,3.10,z+sign*.22,.39,2.65,.20);
     box("stone",x,3.18,z+sign*.36,.26,2.46,.16);box("cream",x,4.39,z+sign*.40,.54,.17,.31);
     if(t!==0)cyl("copper",x,2.25,z+sign*.32,.19,.14,0,Math.PI/2);
   }
   for(const t of [-.32,-.11,.11,.32])wallWindow(cx+w*t,z,sign);
 }
 for(const [x,sign] of [[minX,1],[maxX,-1]]){
   const door=plan.doors.find(a=>a.roomId===r.id&&a.axis==="x"&&Math.abs(a.x-x)<.1);
   if(door){for(const [a,z] of [[minZ,door.z-door.width/2],[door.z+door.width/2,maxZ]])if(z>a+.1)box("wall",x,3.05,(a+z)/2,.29,3.12,z-a);box("wall",x,4.15,door.z,.29,.92,door.width);}
   else box("wall",x,3.05,cz,.29,3.12,d);
   box("wood",x+sign*.20,4.55,cz,.34,.28,d);
   for(const t of [-.38,-.20,.20,.38]){
     const z=cz+d*t;if(door&&Math.abs(z-door.z)<door.width/2+.45)continue;
     box("dark",x+sign*.18,3.05,z,.19,2.69,.38);box("stone",x+sign*.30,3.11,z,.16,2.48,.25);
     box("cream",x+sign*.36,4.38,z,.28,.16,.53);
   }
   // Two decorative brass instrument plates on the upper side walls. They
   // don't invent interactable valves or another potion recipe.
   for(const t of [-.26,.26]){
     const z=cz+d*t;box("dark",x+sign*.20,3.43,z,.09,1.18,.98);
     const dial=cyl("bronze",x+sign*.28,3.43,z,.55,.08,0,Math.PI/2);dial.rotation.z=Math.PI/2;
     cyl("cream",x+sign*.34,3.43,z,.38,.04,0,Math.PI/2);
     box("copper",x+sign*.39,3.53,z+.055,.07,.27,.055,0,0,-.42);
   }
 }
 box("vault",cx,4.80,cz,w,.24,d);
 // Three solid transverse segmented stone/wood arches. Their crown and
 // supports physically meet ceiling and side walls, without floating beams.
 for(const t of [-.35,0,.35]){
   const z=cz+d*t;let lx=minX+.1,ly=3.69;
   box("bronze",cx,4.34,z,.48,.26,.48);
   box("cream",cx,4.18,z,.28,.18,.28);
   for(let k=1;k<=8;k++){
     const u=k/8,nx=minX+.1+(w-.2)*u,ny=3.69+.87*Math.sin(Math.PI*u);
     strut("beam",lx,ly,nx,ny,z,.25,.32);strut("copper",lx,ly-.10,nx,ny-.10,z+.13,.075,.075);lx=nx;ly=ny;
   }
 }
 // Exposed wooden ribs with two low-profile ventilation panels.
 for(const x of [cx-w*.29,cx,cx+w*.29])box("wood",x,4.59,cz,.22,.22,d);
 for(const z of [cz-d*.19,cz+d*.19]){
   box("dark",cx,4.62,z,1.20,.08,2.2);
   for(let i=0;i<5;i++)box("bronze",cx,4.55,z-.8+i*.4,1.16,.07,.10);
 }
 const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name=plan.id+" • envolvente própria de Poções";mesh.parent=root;mesh.material=mat;mesh.isPickable=false;mesh.freezeWorldMatrix();mesh.setEnabled(false);
 let active=false,disposed=false;
 function update(camera=scene.activeCamera){if(disposed)return;const visible=camera?.mode===Camera.PERSPECTIVE_CAMERA&&camera.radius<5.8&&camera.position?.y<4.85&&within(r,camera.target,-.04)&&within(r,camera.position,.05);if(visible!==active){active=visible;mesh.setEnabled(visible);}}
 return {root,meshes:[mesh],update,snapshot:()=>({active,roomId:r.id,batches:1,triangles:mesh.getTotalIndices()/3}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);mat.dispose();}};
}
