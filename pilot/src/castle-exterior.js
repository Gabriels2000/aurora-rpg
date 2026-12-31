import {makeLancetAtlas,mapLancetUV} from "./exterior-lancet-atlas.js";
import {aerialBridgeGeometry,bridgeWorldPoint,BRIDGE_SCENIC_LENGTH} from "./aerial-bridge-geometry.js";
// Aurora Academy — original monumental exterior and distant garden LOD.
// The volumes are scenic architecture only. The eight playable levels,
// permissions, portals and collision plans remain the existing sector system.
import {Color3,Mesh,MeshBuilder,PBRMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";

import {mapDistantMasonryUV,makeDistantMasonryAtlas} from "./distant-masonry-atlas.js";
import {stripCoveredBoxContacts} from "./opaque-box-contact-culling.js";
import {offices} from "./administrative-wings.js";
export const EXTERIOR_DEPTH_PROFILE=Object.freeze({horizon:Object.freeze([.21,.29,.33]),nearBlend:.035,farBlend:.20,maxHeightLift:.05});
// Distant masonry only: baked gradient by world depth, preserving silhouettes,
// materials, lights and warm glass. No screen blur or costly fog pass.
export function distantMasonryTint(rgb,depth,height){
 const clamp=v=>Math.max(0,Math.min(1,v));
 const end=clamp((depth-28)/17),lift=clamp(height/21);
 const {horizon,nearBlend,farBlend,maxHeightLift}=EXTERIOR_DEPTH_PROFILE;
 const f=nearBlend+(farBlend-nearBlend)*end+maxHeightLift*lift;
 return rgb.map((v,i)=>v+(horizon[i]-v)*f);
}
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
  const opaque=[],luminous=[],contacts=[],convexSolids=[];
  const ox=x=>offsetX+x*scale,oy=y=>offsetY+y*scale,oz=z=>offsetZ+z*scale;
  const detail=sector==="court";
  function tint(mesh,hex,target=opaque,surface="neutral"){
    const color=Color3.FromHexString(hex),v=new Float32Array(mesh.getTotalVertices()*4);
    const depthTint=!detail&&target===opaque;
    const p=depthTint?mesh.getVerticesData(VertexBuffer.PositionKind):null;
    const w=depthTint?mesh.computeWorldMatrix(true).m:null;
    for(let i=0;i<v.length;i+=4){
      if(depthTint){
        const j=i/4*3,x=p[j],y=p[j+1],z=p[j+2];
        const worldY=x*w[1]+y*w[5]+z*w[9]+w[13],worldZ=x*w[2]+y*w[6]+z*w[10]+w[14];
        const t=distantMasonryTint([color.r,color.g,color.b],-worldZ,worldY);
        // Lift the broad stone field slightly; recesses remain painted, not extra lights.
        const lift=surface==="wall"||surface==="grandWall"||surface==="tower"?1.24:surface==="slate"?1.12:1;
        v[i]=Math.min(1,t[0]*lift);v[i+1]=Math.min(1,t[1]*lift);v[i+2]=Math.min(1,t[2]*lift);
      }else{const lift=target===opaque&&["wall","grandWall","tower","slate","stoneClose"].includes(surface)?1.16:1;v[i]=Math.min(1,color.r*lift);v[i+1]=Math.min(1,color.g*lift);v[i+2]=Math.min(1,color.b*lift);}
      v[i+3]=1;
    }
    mesh.setVerticesData(VertexBuffer.ColorKind,v);if(target===opaque)mapDistantMasonryUV(mesh,surface);else mapLancetUV(mesh,mesh.name==="exterior-lancet");target.push(mesh);return mesh;
  }
  function box(x,y,z,w,h,d,color,rx=0,rz=0,target=opaque){
    const m=MeshBuilder.CreateBox("exterior-volume",{width:w*scale,height:h*scale,depth:d*scale},scene);
    m.position.set(ox(x),oy(y),oz(z));m.rotation.set(rx,0,rz);
    if(target===opaque&&(rx||rz))convexSolids.push(m);
    if(target===opaque&&!rx&&!rz)contacts.push({mesh:m,min:[ox(x-w/2),oy(y-h/2),oz(z-d/2)],max:[ox(x+w/2),oy(y+h/2),oz(z+d/2)],visibility:"exterior-opaque"});
    return tint(m,color,target,PALETTE.stone.includes(color)?(h>=3&&w>=10&&d>=8?"grandWall":"wall"):color===PALETTE.slate?"slate":color===PALETTE.earth?"stoneClose":"neutral");
  }
  function cyl(x,y,z,top,bottom,h,color,axis="y",target=opaque){
    const m=MeshBuilder.CreateCylinder("exterior-tower",{diameterTop:top*scale,diameterBottom:bottom*scale,height:h*scale,tessellation:8,subdivisions:1},scene);
    m.position.set(ox(x),oy(y),oz(z));if(axis==="z")m.rotation.x=Math.PI/2;if(target===opaque)convexSolids.push(m);return tint(m,color,target,PALETTE.stone.includes(color)?"tower":color===PALETTE.slate?"slate":"neutral");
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
  // Flush attached geometry: the rear contact is already hidden by
  // the structural wall. Outer faces keep real inclined depth.
  const art={cornices:0,buttresses:0,windowReveals:0,towerCollars:0,rearSideLancets:0};
  function poly(name,positions,indices,color,surface="neutral",uv=null){
    const m=new Mesh(name,scene),vd=new VertexData(),normals=[];
    VertexData.ComputeNormals(positions,indices,normals);
    vd.positions=positions;vd.indices=indices;vd.normals=normals;
    vd.uvs=uv??positions.flatMap((v,i)=>i%3===0?[0,0]:[]);
    vd.applyToMesh(m);m.convertToFlatShadedMesh();
    // Meter-defined solid faces get their own in-cell normalized UV span;
    // don't clamp absolute world coordinates into the atlas edge.
    const p=m.getVerticesData(VertexBuffer.PositionKind),n=m.getVerticesData(VertexBuffer.NormalKind),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],tex=[];
    for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[i+k]);hi[k]=Math.max(hi[k],p[i+k]);}
    for(let i=0;i<p.length;i+=3){
      const a=[Math.abs(n[i]),Math.abs(n[i+1]),Math.abs(n[i+2])],axis=a.indexOf(Math.max(...a)),u=axis===0?2:0,v=axis===1?2:1;
      tex.push((p[i+u]-lo[u])/Math.max(.001,hi[u]-lo[u]),(p[i+v]-lo[v])/Math.max(.001,hi[v]-lo[v]));
    }
    m.setVerticesData(VertexBuffer.UVKind,tex);return tint(m,color,opaque,surface);
  }
  function cornice(x,y,z,w,d){
    const h=.22,lowW=w+.025,lowD=d+.025,highW=w+.28,highD=d+(z-d/2<=-37.8?.15:.28);
    const xyz=[];for(const [yy,ww,dd] of [[y-h/2,lowW,lowD],[y+h/2,highW,highD]])for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])xyz.push(ox(x+a*ww/2),oy(yy),oz(z+b*dd/2));
    // Full beveled collar; top and bottom cap remain where protrusion
    // extends beyond the masonry. Same twelve triangles as the former box.
    const m=poly("exterior • beveled storey course",xyz,[0,2,1,0,3,2,4,5,6,4,6,7,0,5,4,0,1,5,1,6,5,1,2,6,2,7,6,2,3,7,3,4,7,3,0,4],PALETTE.pale,"stoneClose");
    art.cornices++;return m;
  }
  function buttress(cx,z,y1,width,projection,rot){
    // Wedge joins the actual wall, sloped arris visible in perspective,
    // with no hidden rear or bottom faces. Never a door or collision.
    const xy=[[-width/2,0,0],[width/2,0,0],[-width/2,0,projection],[width/2,0,projection],[-width/2,y1,0],[width/2,y1,0]];
    const s=Math.sin(rot),c=Math.cos(rot),p=xy.flatMap(([u,v,l])=>[ox(cx+u*c+l*s),oy(v),oz(z-u*s+l*c)]);
    poly("exterior • masonry buttress",p,[2,4,5,2,5,3,0,4,2,1,3,5],PALETTE.pale,"stoneClose");art.buttresses++;
  }
  function reveal(x,y,z,w,h,rot){
    // Hollow raised five-sided stone frame; actual glass remains at its
    // original recessed plane. No fake opening through the solid volume.
    const shape=(ww,hh)=>[[-ww/2,-hh/2],[ww/2,-hh/2],[ww/2,hh*.16],[0,hh/2],[-ww/2,hh*.16]];
    const s=Math.sin(rot),c=Math.cos(rot),p=[];
    for(const [width,height,depth] of [[w+.26,h+.28,.14],[w,h,0]])for(const [u,v] of shape(width,height))
      p.push(ox(x+u*c+depth*s),oy(y+v),oz(z-u*s+depth*c));
    const indices=[];for(let i=0;i<5;i++){const n=(i+1)%5;indices.push(i,n+5,n,i,i+5,n+5);}
    poly("exterior • beveled lancet reveal",p,indices,PALETTE.pale,"stoneClose");art.windowReveals++;
  }
  function lancet(x,y,z,w,h,lit,rot=0,deep=false){
    // Pale stone surrounds and deeply recessed warm panes. Both are
    // coplanar decorative faces offset by 1.6cm; no extra draw groups.
    if(deep)reveal(x,y,z,w,h,rot);
    else if(rot===0&&((detail&&y>12)||(!detail&&y>8)))pane(x-Math.sin(rot)*.016,y,z-Math.cos(rot)*.016,w+.22,h+.27,PALETTE.pale,rot);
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
      if(detail||i%2===1||i===levels-1)cornice(x,(i+1)*levelH-.035,z,w,d);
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
          lancet(px,y+.10,front,.95,1.76,(i*3+j+phase)%5!==0,0,depth>=14&&i>=4&&j===Math.floor(bays/2)&&(detail?i%2===0&&!(x===0&&i===6):i===levels-1));
          if(detail&&i>=levels-3&&j%2===0)lancet(px,y+.10,z-d/2-.038,.62,1.22,(i+j)%2===0,Math.PI,depth>=14&&i===levels-1&&j===0);
        }
      }
      if(detail&&i%2===1)for(const side of [-1,1])for(let j=0;j<sideBays;j++){
        const zz=z+(j-(sideBays-1)/2)*d*.48;
        lancet(x+side*(w/2+.038),y+.10,zz,.66,1.24,(i+j+side+phase)%3!==0,side*Math.PI/2);
      }
    }
    // Lower-wall buttresses articulate both front and rear of all five
    // wing volumes; larger wings have a second visible corner support.
    for(const sign of [-1,1])for(const side of (detail?[-1,1]:[sign])){
      if(sign===-1&&depth<14){
        // The narrow rear service terrace approaches the previous outer
        // envelope; move the rear supports onto its lateral facade instead.
        buttress(x+side*widths[0]/2,z-nd(0)*.28,Math.min(6.05,levels*levelH-.2),.62,detail?.56:.42,side*Math.PI/2);
      }else buttress(x+side*(widths[0]/2-.66),z+sign*nd(0)/2,Math.min(6.05,levels*levelH-.2),.62,detail?.62:.45,sign===1?0:Math.PI);
    }
    // Distant LOD previously had no rear/side lancets; provide a sparse
    // readable architectural indication on those faces, not interior access.
    if(!detail){const mid=Math.min(levels-1,Math.max(1,levels-2)),y=(mid+.5)*levelH,w=widths[mid],d=nd(mid);
      lancet(x,y,z-d/2-.038,.67,1.34,false,Math.PI).metadata={rearSideLancet:true};art.rearSideLancets++;
      const side=x<0?-1:1;lancet(x+side*(w/2+.038),y,z,.67,1.34,false,side*Math.PI/2).metadata={rearSideLancet:true};art.rearSideLancets++;
    }
    const w=widths.at(-1),d=nd(levels-1);
    pitchedRoof(x,z,w,d,levels*levelH,roofRise);
    if(!detail&&depth>=14){
      // Real lower corner buttresses at the two full-width storeys.
      // The actual inclined buttresses above replace the former flat piers.
      // Shallow slate eave along the visible roof edge; original ridge and
      // tower profiles, Corujal and all bounds remain unchanged.
      box(x,levels*levelH+.055,z+d/2+.24,w+.44,.14,.15,PALETTE.ridge);
    }
  }
  // Central entrance remains the already approved imported front/portal.
  // A connected, setback stone terrace underpins the expanded rear volume.
  // Continuous non-walkable rocky podium reaches under the projecting
  // administrative annexes: the exterior must not read as floating wings.
  // Kept within the already approved scenic AABB; no new accessible floor.
  box(0,-.38,-25.9,79.0,.72,23.8,PALETTE.earth);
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

    // A raised gallery collar with open rear/upper contact against the tapered tower.
    // Real octagonal stone arris above the adjacent roof, not a new access level.
    {
      const y=height*(clock?.89:.87),r=diameter*(1-.09*y/height)/2,p=[],indices=[];
      for(const [hh,rr] of [[y-.18,r+.07],[y+.10,r+.19]])for(let i=0;i<8;i++){
        const a=i*Math.PI/4;p.push(ox(x+Math.cos(a)*rr),oy(hh),oz(z+Math.sin(a)*rr));
      }
      for(let i=0;i<8;i++){const n=(i+1)%8;indices.push(i,n,n+8,i,n+8,i+8);}
      poly("exterior • tower gallery collar",p,indices,PALETTE.pale,"stoneClose");art.towerCollars++;
    }
    const windows=detail?[.47,.59,.71,.83,.93]:[.64,.85];
    for(const t of windows){
      // Octagonal wall has a flat approach face at z≈r*cos(pi/8).
      const front=z+diameter*.51+.035;
      lancet(x,height*t,front,.78,1.55,true);
      if(detail&&t>.6){
        if(t===.71){lancet(x,height*t,z-diameter*.51-.035,.57,1.18,false,Math.PI).metadata={rearSideLancet:true};art.rearSideLancets++;}
        else lancet(x+diameter*.51+.035,height*t,z,.57,1.18,(phase+Math.round(t*10))%2===0,Math.PI/2);
      }
    }
    if(!detail){lancet(x,height*.87,z-diameter*.51-.035,.57,1.18,false,Math.PI).metadata={rearSideLancet:true};art.rearSideLancets++;}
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
    const roof=new Mesh("exterior-messenger-gable",scene),vd=new VertexData();VertexData.ComputeNormals(positions,indices,normals);vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=v.flatMap(([x,y])=>[x/w+.5,(y-base)/(peak-base)]);vd.applyToMesh(roof);roof.convertToFlatShadedMesh();tint(roof,PALETTE.slate,opaque,"slate");
  }
  cornice(M.x,11.4,M.z,6,5.8);cornice(M.x,16.9,M.z,5.1,5);
  reveal(M.x,19.1,M.z+2.12,1.56,2.1,0);
  pane(M.x,19.1,M.z+2.12,1.56,2.1,PALETTE.glass,0,luminous);

  // Same local bridge profile as the traversable streamed sector, attached
  // physically into both tower volumes. It does not create a portal for a
  // player in the old exterior/scenic camera or bypass endpoint permission.
  const bridge=aerialBridgeGeometry(BRIDGE_SCENIC_LENGTH),bridgeTint={stone:PALETTE.pale,trim:PALETTE.stone[1],shadow:PALETTE.trim};
  const drawBridge=(name,positions,indices,color)=>{
    const points=[];for(let i=0;i<positions.length;i+=3){const q=bridgeWorldPoint(positions[i],positions[i+1],positions[i+2]);points.push(ox(q.x),oy(q.y),oz(q.z));}
    const m=poly("exterior • aerial bridge "+name,points,indices,bridgeTint[color],"stoneClose");m.metadata={aerialBridge:true};
  };
  for(const a of bridge.boxes){
    const unit=VertexData.CreateBox({size:1}),p=[];for(let i=0;i<unit.positions.length;i+=3)p.push(a.x+unit.positions[i]*a.w,a.y+unit.positions[i+1]*a.h,a.z+unit.positions[i+2]*a.d);
    drawBridge(a.kind,p,unit.indices,a.color);
  }
  for(const a of bridge.parts)drawBridge(a.kind,a.positions,a.indices,a.color);
  const removed=stripCoveredBoxContacts(contacts);
  let buried=0;const eps=.0002;
  const worldVertices=mesh=>{const p=mesh.getVerticesData(VertexBuffer.PositionKind),w=mesh.computeWorldMatrix(true).m,coords=[];
    for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];coords.push([x*w[0]+y*w[4]+z*w[8]+w[12],x*w[1]+y*w[5]+z*w[9]+w[13],x*w[2]+y*w[6]+z*w[10]+w[14]]);}return coords;};
  // Additional proof for original rotated boxes and octagonal solid cylinders.
  // Planes come from actual transformed triangle vertices, with their normals
  // oriented away from the convex centroid; no approximation to a sphere.
  const convex=convexSolids.map(mesh=>{
    const p=worldVertices(mesh),idx=mesh.getIndices(),center=[0,1,2].map(k=>p.reduce((n,v)=>n+v[k],0)/p.length),planes=[];const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
    for(let i=0;i<idx.length;i+=3){const [a,b,c]=[idx[i],idx[i+1],idx[i+2]].map(k=>p[k]),u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);if(len<1e-8)continue;n=n.map(x=>x/len);if(dot(n,center.map((x,k)=>x-a[k]))>0)n=n.map(x=>-x);
      const t=dot(n,a);if(!planes.some(q=>Math.abs(q.t-t)<eps&&q.n.every((v,k)=>Math.abs(v-n[k])<eps)))planes.push({n,t});
    }
    // Every original vertex must actually be inside each plane. Degenerate
    // or nonconvex accidental input cannot become an opaque occluder.
    if(!planes.length||planes.some(q=>p.some(v=>dot(q.n,v)>q.t+eps)))return null;
    return {mesh,planes,min:[0,1,2].map(k=>Math.min(...p.map(v=>v[k]))),max:[0,1,2].map(k=>Math.max(...p.map(v=>v[k])))};
  }).filter(Boolean);
  // A render triangle is removed only if every transformed vertex lies
  // strictly inside the same existing opaque solid. The convex box then
  // contains its entire surface, irrespective of viewing angle.
  for(const mesh of [...opaque,...luminous]){
    const p=mesh.getVerticesData(VertexBuffer.PositionKind),indices=mesh.getIndices(),w=mesh.computeWorldMatrix(true).m,coords=[];
    for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];coords.push([x*w[0]+y*w[4]+z*w[8]+w[12],x*w[1]+y*w[5]+z*w[9]+w[13],x*w[2]+y*w[6]+z*w[10]+w[14]]);}
    const keep=[];
    for(let i=0;i<indices.length;i+=3){
      const face=[indices[i],indices[i+1],indices[i+2]];
      const points=face.map(v=>coords[v]);
      const candidates=[...contacts,...convex].filter(b=>b.mesh!==mesh&&[0,1,2].every(k=>Math.max(...points.map(p=>p[k]))>=b.min[k]-eps&&Math.min(...points.map(p=>p[k]))<=b.max[k]+eps));
      const inside=(triangle,b)=>b.planes?b.planes.every(q=>triangle.every(p=>q.n.reduce((n,v,i)=>n+v*p[i],0)<=q.t+eps)&&!triangle.every(p=>Math.abs(q.n.reduce((n,v,i)=>n+v*p[i],0)-q.t)<=eps)):triangle.every(p=>p.every((c,k)=>c>=b.min[k]-eps&&c<=b.max[k]+eps))&&
        // A coplanar exposed face is deliberately NOT an interior proof.
        [0,1,2].every(k=>!triangle.every(p=>Math.abs(p[k]-b.min[k])<=eps)&&!triangle.every(p=>Math.abs(p[k]-b.max[k])<=eps));
      const covered=(triangle,depth)=>{
        if(candidates.some(b=>inside(triangle,b)))return true;
        if(!depth||candidates.length<2)return false;
        const [a,b,c]=triangle,m=(p,q)=>p.map((v,i)=>(v+q[i])/2),ab=m(a,b),bc=m(b,c),ca=m(c,a);
        return [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]].every(t=>covered(t,depth-1));
      };
      const hidden=covered(points,2);
      if(hidden)buried++;else keep.push(...face);
    }
    if(keep.length!==indices.length)mesh.setIndices(keep);
  }
  for(let i=opaque.length-1;i>=0;i--)if(!opaque[i].getTotalIndices()){opaque[i].dispose();opaque.splice(i,1);}
  for(let i=luminous.length-1;i>=0;i--)if(!luminous[i].getTotalIndices()){luminous[i].dispose();luminous.splice(i,1);}
  const retained={};
  for(const mesh of opaque.filter(m=>m.name.startsWith("exterior •"))){const k=mesh.name.slice(11),r=retained[k]??={parts:0,triangles:0};r.parts++;r.triangles+=mesh.getTotalIndices()/3;if(k==="tower gallery collar")(r.centers??=[]).push(mesh.getBoundingInfo().boundingBox.center.asArray());}
  const rear=opaque.filter(m=>m.metadata?.rearSideLancet),bridgeVisible=opaque.filter(m=>m.metadata?.aerialBridge);return {opaque,luminous,art:{...art,contactTrianglesRemoved:removed,buriedTrianglesRemoved:buried,retained,aerialBridgeRetained:{parts:bridgeVisible.length,triangles:bridgeVisible.reduce((n,m)=>n+m.getTotalIndices()/3,0)},rearSideRetained:{parts:rear.length,triangles:rear.reduce((n,m)=>n+m.getTotalIndices()/3,0)}}};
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
  const {opaque,luminous,art}=createParts(scene,{sector,scale,offsetX,offsetY,offsetZ});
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
  const materials=[],atlas=makeDistantMasonryAtlas(scene),lancets=makeLancetAtlas(scene);
  function batch(parts,name,emissive){
    const m=Mesh.MergeMeshes(parts,true,true);m.name="Aurora Exterior | "+name+" | "+sector;
    const mat=new PBRMaterial(m.name+" material",scene);mat.albedoColor=Color3.White();mat.metallic=0;mat.roughness=.94;mat.maxSimultaneousLights=3;
    if(atlas&&!emissive)mat.albedoTexture=atlas;
    if(emissive){mat.emissiveColor=new Color3(.34,.13,.028);mat.albedoTexture=lancets;mat.emissiveTexture=lancets;}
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
  return {root,batches,bounds,art,updateVisibility,dispose(){
    if(disposed)return;disposed=true;if(observer)scene.onBeforeRenderObservable.remove(observer);
    root.dispose(false,false);for(const m of materials)m.dispose(false,false);atlas?.dispose();lancets.dispose();
  }};
}
