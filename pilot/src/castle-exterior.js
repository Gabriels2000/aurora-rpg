// Aurora Academy — original monumental exterior and distant garden LOD.
// The volumes are scenic architecture only. The eight playable levels,
// permissions, portals and collision plans remain the existing sector system.
import {Color3,Mesh,MeshBuilder,PBRMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";

import {offices} from "./administrative-wings.js";
const PALETTE=Object.freeze({
  stone:["#1c2a37","#22313d","#1a2936","#243543"],
  trim:"#111e2b",pale:"#354653",slate:"#091525",ridge:"#17283c",earth:"#101b17",
  glass:"#a77846",glassDim:"#46515a",clock:"#5b4932",clockFace:"#d1ae66"
});
export const EXTERIOR_PROFILE=Object.freeze({
  levelCount:8,levelHeight:3.10,coreLevels:[24,24,24,23.5,23.5,22.5,21.5,20],
  // Eight actual successive solid storeys, not eight inaccessible room claims.
  scenicOnly:true,canonicalTowers:["Torre do Relógio","Torre Norte","Torre Sul"],
  footprint:"visual-only",lod:"court-geometry / garden-distant",
  messengerTower:Object.freeze({label:"Torre dos Mensageiros",levels:3,x:-29.3,z:-34.5,minY:0,maxY:24.2,scenicOnly:true}),
});

function createParts(scene,{sector,scale,offsetX,offsetY,offsetZ}){
  const opaque=[],luminous=[];
  const ox=x=>offsetX+x*scale,oy=y=>offsetY+y*scale,oz=z=>offsetZ+z*scale;
  const detail=sector==="court";
  function tint(mesh,hex,target=opaque){
    const color=Color3.FromHexString(hex),v=new Float32Array(mesh.getTotalVertices()*4);
    for(let i=0;i<v.length;i+=4){v[i]=color.r;v[i+1]=color.g;v[i+2]=color.b;v[i+3]=1;}
    mesh.setVerticesData(VertexBuffer.ColorKind,v);target.push(mesh);return mesh;
  }
  function box(x,y,z,w,h,d,color,rx=0,rz=0,target=opaque){
    const m=MeshBuilder.CreateBox("exterior-volume",{width:w*scale,height:h*scale,depth:d*scale},scene);
    m.position.set(ox(x),oy(y),oz(z));m.rotation.set(rx,0,rz);return tint(m,color,target);
  }
  function cyl(x,y,z,top,bottom,h,color,axis="y",target=opaque){
    const m=MeshBuilder.CreateCylinder("exterior-tower",{diameterTop:top*scale,diameterBottom:bottom*scale,height:h*scale,tessellation:8,subdivisions:1},scene);
    m.position.set(ox(x),oy(y),oz(z));if(axis==="z")m.rotation.x=Math.PI/2;return tint(m,color,target);
  }
  // Flat pointed panes on genuine exterior surfaces. The solid wall behind
  // each pane supplies volume, and a single face avoids redundant geometry.
  function pane(x,y,z,w,h,color,rot=0,target=opaque,triangle=false){
    const xy=triangle?[[-w/2,-h/2],[w/2,-h/2],[0,h/2]]:[[-w/2,-h/2],[w/2,-h/2],[w/2,h*.16],[0,h/2],[-w/2,h*.16]];
    const pos=[],uv=[],idx=[],normals=[];
    for(const [vx,vy] of xy){pos.push(vx*scale,vy*scale,0);uv.push(vx/w+.5,vy/h+.5);normals.push(0,0,1);}
    for(let i=1;i<xy.length-1;i++)idx.push(0,i+1,i);
    const m=new Mesh("exterior-lancet",scene);
    m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,normals);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);
    m.position.set(ox(x),oy(y),oz(z));m.rotation.y=rot;return tint(m,color,target);
  }
  function lancet(x,y,z,w,h,lit,rot=0){
    // Pale stone surrounds and deeply recessed warm panes. Both are
    // coplanar decorative faces offset by 1.6cm; no extra draw groups.
    if(rot===0&&((detail&&y>12)||(!detail&&y>8)))pane(x-Math.sin(rot)*.016,y,z-Math.cos(rot)*.016,w+.22,h+.27,PALETTE.pale,rot);
    return pane(x,y,z,w,h,lit?PALETTE.glass:PALETTE.glassDim,rot,lit?luminous:opaque);
  }
  const levelH=EXTERIOR_PROFILE.levelHeight;
  function pitchedRoof(x,z,w,d,y,rise){
    const half=d/2+.25,angle=Math.atan2(rise,half);
    for(const side of [-1,1])
      box(x,y+rise/2,z+side*half/2,w+.45,.16,Math.hypot(half,rise)+.12,PALETTE.slate,side*angle);
    // End gables are closed triangular surfaces; the pitched sheets are real
    // volumes. Narrow ridge line reinforces the old slate palette.
    box(x,y+rise+.03,z,w+.53,.14,.20,PALETTE.ridge);
    for(const side of [-1,1])pane(x+side*(w/2+.02),y+rise/2,z,d+.38,rise,PALETTE.stone[1],side*Math.PI/2,opaque,true);
  }
  function storeys({x,z,widths,depth,frontBays=4,sideBays=1,phase=0,roofRise=2.65}){
    const levels=widths.length;
    const nd=i=>depth-(i>=levels-2?.60:0);
    for(let i=0;i<levels;i++){
      const w=widths[i],d=nd(i),y=(i+.5)*levelH;
      const shell=box(x,y,z,w,levelH,d,PALETTE.stone[(i+phase)%PALETTE.stone.length]);
      // Cull buried undersides and tops covered by continuous stone courses.
      const indices=shell.getIndices(), normals=shell.getVerticesData(VertexBuffer.NormalKind);
      shell.setIndices(Array.from(indices).filter(vertex=>normals[3*vertex+1]>-.99&&((!detail&&i!==levels-1)||normals[3*vertex+1]<.99)));
      // A continuous shallow stone course marks every physical storey.
      if(detail||i%2===1||i===levels-1)box(x,(i+1)*levelH-.035,z,w+.15,.11,d+.15,PALETTE.trim);
      const front=z+d/2+.038,bays=detail?frontBays:Math.max(2,frontBays-2);
      // Narrow projecting corner piers organize the front masonry into
      // repeated vertical bays in addition to its horizontal stone courses.
      if(detail&&i%2===1)for(const side of [-1,1])pane(x+side*(w/2-.35),y,z+d/2+.045,.30,levelH-.14,PALETTE.pale);
      // The scenic distant academy formerly read as flat horizontal blocks.
      // Main wings get slender vertical stone courses above the two genuine
      // projecting foundation buttresses. The already capped court mesh is
      // intentionally unaffected; no added material, light or access claim.
      if(!detail&&depth>=14&&i>=2)for(const side of [-1,1])pane(x+side*(w/2-.42),y,front+.014,.39,levelH-.09,PALETTE.pale);

      // At distance, omit alternating lower panes; upper storeys remain legible.
      if(detail||i%2===0||i>=levels-2){
        for(let j=0;j<bays;j++){
          const px=x+(j-(bays-1)/2)*(w-3.8)/Math.max(1,bays-1);
          lancet(px,y+.10,front,.67,1.34,(i*3+j+phase)%5!==0);
          if(detail&&i>=levels-3&&j%2===0)lancet(px,y+.10,z-d/2-.038,.62,1.22,(i+j)%2===0,Math.PI);
        }
      }
      if(detail&&i%2===1)for(const side of [-1,1])for(let j=0;j<sideBays;j++){
        const zz=z+(j-(sideBays-1)/2)*d*.48;
        lancet(x+side*(w/2+.038),y+.10,zz,.66,1.24,(i+j+side+phase)%3!==0,side*Math.PI/2);
      }
    }
    const w=widths.at(-1),d=nd(levels-1);
    pitchedRoof(x,z,w,d,levels*levelH,roofRise);
    if(!detail&&depth>=14){
      // Real lower corner buttresses at the two full-width storeys.
      for(const side of [-1,1])box(x+side*(widths[0]/2-.55),levelH,z+depth/2+.07,.52,levelH*2,.20,PALETTE.pale);
      // Shallow slate eave along the visible roof edge; original ridge and
      // tower profiles, Corujal and all bounds remain unchanged.
      box(x,levels*levelH+.055,z+d/2+.24,w+.44,.14,.15,PALETTE.ridge);
    }
  }
  // Central entrance remains the already approved imported front/portal.
  // A connected, setback stone terrace underpins the expanded rear volume.
  box(0,-.38,-26.5,65.6,.72,22.1,PALETTE.earth);
  box(0,2.5,-15.85,13.8,5,2.0,PALETTE.stone[0]);
  // Project the annexes from the same perimeter used for indoor navigation.
  for(const {floor,side} of offices){
    const x=(floor.minX+floor.maxX)/2,w=floor.maxX-floor.minX;
    const front=floor.maxZ,back=-18.4;
    const height=side>0?8.3:7.25;
    box(x,height/2,(front+back)/2,w,height,front-back,PALETTE.stone[1]);
    box(x,height,(front+back)/2,w+.24,.24,front-back+.24,PALETTE.trim);
    if(detail){
      box(x,3.06,front+.08,w+.09,.16,.23,PALETTE.trim);
      for(const dx of [-4,-2,0,2,4])pane(x+dx,6.06,front+.07,1.38,.63,PALETTE.pale,0,opaque,true);
    }
    for(const dx of (detail?[-4,-2,0,2,4]:[-4,0,4]))
      pane(x+dx,4.6,front+.035,1.16,2.85,side>0?PALETTE.glass:PALETTE.glassDim,0,luminous);
  }
  storeys({x:0,z:-24.6,widths:EXTERIOR_PROFILE.coreLevels,depth:17.8,frontBays:5,sideBays:2,phase:0,roofRise:3.35});
  storeys({x:-20.0,z:-24.25,widths:[15.7,15.7,15.7,15.3,15.0,14.2],depth:14.0,frontBays:3,sideBays:1,phase:1,roofRise:2.65});
  storeys({x:20.5,z:-25.6,widths:[16.8,16.8,16.8,16.4,16.0,15.4,14.6],depth:15.0,frontBays:4,sideBays:1,phase:2,roofRise:2.85});
  // Lower service/academic annex wings reserve coherent courtyards beyond
  // the playable boundary. No visual false doorway, bridge or access claim.
  storeys({x:-27,z:-32.8,widths:[11.2,11.2,10.8],depth:9.0,frontBays:2,sideBays:1,phase:1,roofRise:1.95});
  storeys({x:27,z:-33.3,widths:[11.4,11.4,11.0,10.6],depth:9.2,frontBays:2,sideBays:1,phase:3,roofRise:2.05});
  function tower(x,z,height,diameter,roofH,phase,clock=false){
    cyl(x,height/2,z,diameter*.91,diameter,height,PALETTE.stone[phase%4]);
    cyl(x,height-.25,z,diameter*1.05,diameter*.91,.48,PALETTE.trim);
    cyl(x,height+roofH/2,z,.06,diameter*1.09,roofH,PALETTE.slate);
    if(detail)cyl(x,height*.62,z,diameter*.97,diameter*.97,.15,PALETTE.trim);
    const windows=detail?[.47,.59,.71,.83,.93]:[.64,.85];
    for(const t of windows){
      // Octagonal wall has a flat approach face at z≈r*cos(pi/8).
      const front=z+diameter*.51+.035;
      lancet(x,height*t,front,.57,1.18,true);
      if(detail&&t>.6)lancet(x+diameter*.51+.035,height*t,z,.57,1.18,(phase+Math.round(t*10))%2===0,Math.PI/2);
    }
    if(clock){
      const front=z+diameter*.46+.075,cy=height-.95;
      cyl(x,cy,front,1.90,1.90,.10,PALETTE.clock,"z");
      cyl(x,cy,front+.068,1.53,1.53,.045,PALETTE.clockFace,"z",luminous);
      if(detail){
        box(x,cy+.30,front+.11,.075,.62,.04,PALETTE.trim);
        box(x+.23,cy-.08,front+.11,.50,.075,.04,PALETTE.trim);
      }
    }
  }
  // The three canonical towers retain distinct silhouettes, not a new tower
  // substituted for any existing named tower. The messenger annex is separate.
  tower(0,-34.3,29.6,5.5,4.20,1,true);
  tower(-24.5,-28.2,25.8,4.65,4.05,0,false);
  tower(24.8,-28.6,26.7,4.8,3.75,2,false);
  // Corujal: three stepped stone volumes rise from the existing west
  // service terrace, behind (not replacing) the canonical North Tower.
  // The 47 additional triangles stay in the existing two batches and
  // bounds. No outdoor door, walkable floor or collision is advertised.
  const M=EXTERIOR_PROFILE.messengerTower;
  box(M.x,5.7,M.z,6,11.4,5.8,PALETTE.stone[1]);
  box(M.x,14.15,M.z,5.1,5.5,5.0,PALETTE.stone[2]);
  box(M.x,19.15,M.z,4.25,4.5,4.2,PALETTE.stone[0]);
  // Closed triangular-prism slate gable, distinct from conical towers.
  {
    const w=4.4,d=4.35,base=21.4,peak=M.maxY;
    const v=[[-w/2,base,d/2],[w/2,base,d/2],[0,peak,d/2],[-w/2,base,-d/2],[w/2,base,-d/2],[0,peak,-d/2]];
    const positions=v.flatMap(([x,y,z])=>[ox(M.x+x),oy(y),oz(M.z+z)]),indices=[0,2,1,3,4,5],normals=[];
    for(const [a,b] of [[0,1],[1,2],[2,0]])indices.push(a,b,b+3,a,b+3,a+3);
    const roof=new Mesh("exterior-messenger-gable",scene),vd=new VertexData();VertexData.ComputeNormals(positions,indices,normals);vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=v.flatMap(([x,y])=>[x/w+.5,(y-base)/(peak-base)]);vd.applyToMesh(roof);roof.convertToFlatShadedMesh();tint(roof,PALETTE.slate);
  }
  pane(M.x,19.1,M.z+2.12,1.56,2.1,PALETTE.glass,0,luminous);

  return {opaque,luminous};
}

export function exteriorClearsSight(camera,target,bounds){
  // Exact 3D segment/AABB test, not a generic cone or player teleport.
  const from=[camera.x,camera.y,camera.z],to=[target.x,target.y+1.0,target.z];
  const lo=[bounds.minX,bounds.minY,bounds.minZ],hi=[bounds.maxX,bounds.maxY,bounds.maxZ];
  let enter=0,exit=1;
  for(let i=0;i<3;i++){
    const v=to[i]-from[i];
    if(Math.abs(v)<1e-6){if(from[i]<lo[i]||from[i]>hi[i])return true;continue;}
    let a=(lo[i]-from[i])/v,b=(hi[i]-from[i])/v;if(a>b)[a,b]=[b,a];
    enter=Math.max(enter,a);exit=Math.min(exit,b);if(enter>exit)return true;
  }
  return !(exit>=0&&enter<=1);
}

export function makeCastleExterior(scene,{sector="court",parent=null}={}){
  const garden=sector==="garden";
  // Garden expansion's north playable limit is -26.1m. The scaled distant
  // academy starts beyond -29m, not on any bridge, path, greenhouse or gate.
  const scale=garden ? .60 : 1,offsetZ=garden?-21.0:0,offsetX=0,offsetY=0;
  const {opaque,luminous}=createParts(scene,{sector,scale,offsetX,offsetY,offsetZ});
  function boxBounds(parts){
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
    for(const m of parts){m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;
      minX=Math.min(minX,b.minimumWorld.x);minY=Math.min(minY,b.minimumWorld.y);minZ=Math.min(minZ,b.minimumWorld.z);
      maxX=Math.max(maxX,b.maximumWorld.x);maxY=Math.max(maxY,b.maximumWorld.y);maxZ=Math.max(maxZ,b.maximumWorld.z);}
    return {minX,minY,minZ,maxX,maxY,maxZ};
  }
  const bounds=boxBounds([...opaque,...luminous]);
  // Architectural front remains safely outside the original courtyard
  // walkability; garden LOD is even farther beyond its expanded boundary.
  if(garden?bounds.maxZ>=-27:bounds.maxZ>=-12.2)throw Error("Monumental exterior intersects playable footprint");
  const root=new TransformNode("Aurora Exterior | "+sector,scene);
  if(parent)root.parent=parent;
  const materials=[];
  function batch(parts,name,emissive){
    const m=Mesh.MergeMeshes(parts,true,true);m.name="Aurora Exterior | "+name+" | "+sector;
    const mat=new PBRMaterial(m.name+" material",scene);mat.albedoColor=Color3.White();mat.metallic=0;mat.roughness=.94;mat.maxSimultaneousLights=3;
    if(emissive){mat.emissiveColor=new Color3(.34,.13,.028);}
    m.material=mat;m.parent=root;m.isPickable=false;m.checkCollisions=false;m.freezeWorldMatrix();mat.freeze();materials.push(mat);
    m.metadata={sector,lod:garden?"distant":"court",scenicOnly:true,levels:EXTERIOR_PROFILE.levelCount,bounds,triangles:m.getTotalIndices()/3};
    return m;
  }
  const batches=[batch(opaque,"masonry",false),batch(luminous,"lancets",true)];
  let disposed=false;
  function updateVisibility(camera,target){
    if(disposed||!camera||!target)return;
    const clear=exteriorClearsSight(camera,target,bounds);
    for(const m of batches)m.isVisible=clear;
  }
  // Garden uses the actual follow target and is only constructed while that
  // sector is active. The observer is removed on sector disposal.
  const observer=garden?scene.onBeforeRenderObservable.add(()=>updateVisibility(scene.activeCamera?.position,scene.activeCamera?.target)):null;
  return {root,batches,bounds,updateVisibility,dispose(){
    if(disposed)return;disposed=true;if(observer)scene.onBeforeRenderObservable.remove(observer);
    root.dispose(false,false);for(const m of materials)m.dispose(false,false);
  }};
}
