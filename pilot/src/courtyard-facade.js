// Original Aurora entrance ornament. The original GLB's lancet panes sit
// behind the courtyard-facing masonry plane (z=-13.2). This exterior relief
// puts the readable face of the school on the playable side, without altering
// its collision model, navigation anchors, doors, or exported geometry.
// Two static vertex-colour batches, one original focal atlas, no transparency or new light.
import {Color3, Mesh, MeshBuilder, PBRMaterial, VertexData, VertexBuffer, RawTexture, Texture, Vector3} from "@babylonjs/core";

import {thresholdUV,thresholdAtlasBytes,THRESHOLD_ATLAS_SIZE} from "./threshold-surface-atlas.js";

export function makeCourtyardFacade(scene) {
  const opaque=[], luminous=[],paintedPortal=new Map();
  function paintPortal(mesh,kind){paintedPortal.set(mesh,kind);return mesh;}
  const colors={
    stone:"#66727c", cut:"#92978f", shadow:"#23343f", wood:"#594039",
    darkWood:"#322c34", gold:"#b49a62", pale:"#e5c181", jade:"#29747a",
    glass:"#ca8248", paleGlass:"#f9cc78", slate:"#1c2638", slateEdge:"#2d3c51", slateDark:"#182231"
  };
  function tint(mesh, color, target=opaque) {
    const rgb=Color3.FromHexString(color);
    const vertexColors=new Float32Array(mesh.getTotalVertices()*4);
    for(let i=0;i<vertexColors.length;i+=4){
      vertexColors[i]=rgb.r;vertexColors[i+1]=rgb.g;vertexColors[i+2]=rgb.b;vertexColors[i+3]=1;
    }
    mesh.setVerticesData(VertexBuffer.ColorKind,vertexColors);
    target.push(mesh);return mesh;
  }
  function box(w,h,d,x,y,z,color,target=opaque) {
    const m=MeshBuilder.CreateBox("facade-piece",{width:w,height:h,depth:d},scene);
    // Rear faces of wall trim are enclosed by the courtyard masonry.
    if(z>=-13.2 && z<-12.2 && y>0){
      const indices=Array.from(m.getIndices());
      indices.splice(6,6);
      m.setIndices(indices);
    }
    m.position.set(x,y,z);return tint(m,color,target);
  }
  function beam(a,b,thick,depth,color){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const m=box(thick,Math.hypot(dx,dy)+thick*.25,depth,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,color);
    // Intersecting frame rails conceal both end caps.
    if(a[2]===-12.73||a[2]===-12.65)m.setIndices(m.getIndices().slice(0,-12));
    m.rotation.z=-Math.atan2(dx,dy);return m;
  }
  function polygon(points,z,color,depth=.07,target=opaque){
    const pos=[],idx=[];
    for(const d of [-depth/2,depth/2]) for(const [x,y] of points)pos.push(x,y,z+d);
    const n=points.length;
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,n,n+i,n+i+1);
    for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(i,j,n+i,j,n+j,n+i);}
    const mesh=new Mesh("facade-relief",scene);
    mesh.setVerticesData(VertexBuffer.PositionKind,pos);
    const normals=[];
    VertexData.ComputeNormals(pos,idx,normals);
    mesh.setVerticesData(VertexBuffer.NormalKind,normals);
    mesh.setVerticesData(VertexBuffer.UVKind,new Float32Array(points.length*4));mesh.setIndices(idx);
    return tint(mesh,color,target);
  }
  function points(x,y,w,h){
    return [[x-w/2,y],[x+w/2,y],[x+w/2,y+h*.68],[x,y+h],[x-w/2,y+h*.68]];
  }
  for(const y of [1.6,4.95])for(const x of [-7.4,-3.8,3.8,7.4]){
    const outer=points(x,y,1.52,2.45);
    polygon(outer,-12.94,colors.shadow,.22);
    polygon(points(x,y+.12,1.18,2.12),-12.79,colors.glass,.08,luminous);
    for(let i=0;i<outer.length;i++){
      const a=outer[i],b=outer[(i+1)%outer.length];
      beam([...a,-12.73],[...b,-12.73],.13,.13,colors.cut);
    }
    beam([x,y+.15,-12.65],[x,y+2.18,-12.65],.075,.10,colors.shadow);
    beam([x-.57,y+.87,-12.65],[x+.57,y+.87,-12.65],.075,.10,colors.shadow);
    beam([x-.57,y+1.42,-12.65],[x+.57,y+1.42,-12.65],.065,.10,colors.gold);
    box(1.82,.15,.34,x,y-.08,-12.82,colors.cut);
  }
  // Copper, dark cedar and pale sandstone: a distinct First Light entrance.
  paintPortal(box(5.45,5.25,.20,0,3.25,-12.98,"#83918f"),"stone");
  polygon(points(0,.52,3.82,4.96),-12.89,colors.shadow,.20);
  paintPortal(polygon(points(0,.60,3.37,4.68),-12.74,"#78543d",.14),"wood");
  for(const x of [-1.32,-.87,-.43,0,.43,.87,1.32]){
    box(.045,2.91,.065,x,2.11,-12.64,colors.darkWood);
  }
  for(const y of [1.23,2.12,3.04])box(3.33,.115,.11,0,y,-12.62,colors.gold);
  const arch=points(0,.52,4.78,5.42);
  for(let i=0;i<arch.length;i++){
    const a=arch[i],b=arch[(i+1)%arch.length];paintPortal(beam([...a,-12.67],[...b,-12.67],.28,.32,"#a2aaa0"),"stone");
  }
  for(const x of [-2.42,2.42]){
    paintPortal(box(.45,.20,.57,x,.58,-12.58,colors.stone),"stone");
    for(const y of [1.28,2.12,2.96,3.80])paintPortal(box(.49,.11,.4,x,y,-12.56,colors.stone),"stone");
  }
  for(const x of [-.21,.21])box(.12,.24,.18,x,2.05,-12.48,colors.pale);
  // An original eight-spoke aurora star, not an existing franchise emblem.
  const crestY=6.55,crestZ=-12.63;
  const shield= [[-.84,crestY+.52],[.84,crestY+.52],[.72,crestY-.34],[0,crestY-.91],[-.72,crestY-.34]];
  paintPortal(polygon(shield,crestZ,colors.gold,.17),"metal");
  polygon(shield.map(([x,y])=>[x*.83,crestY+(y-crestY)*.82]),crestZ+.13,colors.jade,.12);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, length=i%2?.32:.50;
    beam([0,crestY,crestZ+.23],[Math.cos(a)*length,crestY+Math.sin(a)*length,crestZ+.23],.075,.045,colors.pale);
  }
  box(1.98,.15,.38,0,crestY+.68,crestZ-.08,colors.cut);
  // Distinct horizontal bands catch the ambient dusk and visually divide levels.
  for(const y of [4.54,7.72])box(18.2,.17,.24,0,y,-12.99,colors.stone);
  for(const x of [-9.32,-5.35,5.35,9.32]) {
    box(.21,5.95,.16,x,4.57,-12.86,colors.cut);
    for(const y of [1.55,4.54,7.58])box(.47,.18,.39,x,y,-12.78,colors.stone);
  }
  // Paired wall lanterns on the stone piers. Shared amber and masonry batches.
  for(const x of [-9.32,-5.35,5.35,9.32]){
    box(.34,.74,.13,x,2.82,-12.70,colors.slateDark);
    box(.26,.45,.24,x,2.84,-12.47,colors.paleGlass,luminous);
    for(const s of [-1,1]){
      box(.39,.07,.36,x,2.84+s*.26,-12.48,colors.gold);
      box(.036,.47,.035,x+s*.13,2.84,-12.34,colors.darkWood);
    }
    polygon([[x-.22,3.13],[x,3.36],[x+.22,3.13]],-12.44,colors.slateEdge,.18);
  }
  // A pitched roof silhouette reads as an actual academy from every quarter.
  // The original low GLB roof courses remain as eaves. All added shapes are
  // above or behind the wall, part of the original opaque/glass batches.
  const roofRise=1.42,roofHalf=1.46,roofAngle=Math.atan2(roofRise,roofHalf);
  for(const x of [-6.8,6.8]){
    for(const side of [-1,1]){
      const z=-14.2+side*roofHalf/2,y=9.48+roofRise/2;
      box(6.72,.15,Math.hypot(roofHalf,roofRise)+.14,x,y,z,colors.slate).rotation.x=side*roofAngle;
      // Low-profile horizontal slate courses, placed on the slope.
      for(const t of [.20,.42,.64,.86]){
        const rz=-14.2+side*roofHalf*t,ry=9.48+roofRise*(1-t)+.10;
        box(6.76,.055,.10,x,ry,rz,colors.slateEdge).rotation.x=side*roofAngle;
      }
      if(side===1)for(const [t,offset] of [[.32,0],[.75,.40]])for(const dx of [-1.88,0,1.88]){
        const rz=-14.2+side*roofHalf*t,ry=9.48+roofRise*(1-t)+.101;
        box(.025,.028,.36,x+dx+offset,ry,rz,colors.slateDark).rotation.x=side*roofAngle;
      }
      box(6.83,.14,.17,x,9.43,-14.2+side*roofHalf,colors.slateDark);
    }
    box(6.84,.14,.26,x,10.91,-14.2,colors.slateEdge);
    // End gable fills the triangular volume at the far/right ends.
    for(const end of [-1,1]){
      const endX=x+end*3.35;
      const gable=polygon([[-roofHalf,9.49],[roofHalf,9.49],[0,10.92]],0,colors.slateDark,.13);
      gable.rotation.y=Math.PI/2;gable.position.set(endX,0,-14.2);
    }
  }
  // Central high gable establishes the original Aurora entrance silhouette.
  // The teal oculus echoes the star-shaped crest below, not any franchise mark.
  const centralBase=8.08,centralTop=10.85,centralHalf=2.92;
  for(const z of [-12.97,-15.18])
    polygon([[-centralHalf,centralBase],[centralHalf,centralBase],[0,centralTop]],z,colors.stone,.16);
  for(const side of [-1,1]){
    const slope=box(Math.hypot(centralHalf,centralTop-centralBase)+.18,.18,2.66,
      side*centralHalf/2,(centralBase+centralTop)/2,-14.08,colors.slate);
    slope.rotation.z=-side*Math.atan2(centralTop-centralBase,centralHalf);
    beam([0,centralTop,-12.73],[side*centralHalf,centralBase,-12.73],.17,.20,colors.slateEdge);
  }
  box(6.16,.20,.36,0,8.13,-12.90,colors.slateDark);
  const circle=(x,y,r,n=16)=>Array.from({length:n},(_,i)=>[x+Math.cos(i*Math.PI*2/n)*r,y+Math.sin(i*Math.PI*2/n)*r]);
  polygon(circle(0,9.28,.59),-12.69,colors.shadow,.12);
  polygon(circle(0,9.28,.47),-12.595,colors.glass,.06,luminous);
  const ring=circle(0,9.28,.55);
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    beam([...a,-12.51],[...b,-12.51],.07,.065,colors.gold);
  }
  for(const a of [0,Math.PI/3,2*Math.PI/3]){
    const u=Math.cos(a)*.43,v=Math.sin(a)*.43;
    beam([-u,9.28-v,-12.51],[u,9.28+v,-12.51],.035,.04,colors.shadow);
  }
  // Enamel and lead inlay on the front plane. One quad per strip, sharing
  // the masonry batch. The deeper stone mouldings retain their side faces.
  function inlay(x,y,z,w,h,color,angle=0) {
    const m=box(w,h,.012,x,y,z,color);
    m.setIndices(m.getIndices().slice(0,6));
    m.rotation.z=angle;return m;
  }
  const bronze="#956132", brass="#efbb60", enamel="#0b424b", ink="#131c2a";
  for(const x of [-7.4,-3.8,3.8,7.4])for(const y of [1.6,4.95]){
    // Two-tone stained panes and carved drip courses below the sill.
    for(const sign of [-1,1]){
      const cx=x+sign*.29;
      polygon([[cx-.17,y+1.14],[cx,y+.95],[cx+.17,y+1.14],[cx,y+1.33]],-12.67,
        y>4?"#94c6b3":"#ffd795",.022,luminous);
      inlay(x+sign*.64,y-.29,-12.67,.095,.16,bronze);
    }
    // Twin pointed lights with diamond tracery and a deep, stepped sill.
    for(const side of [-1,1]){
      const cx=x+side*.29;
      for(const dir of [-1,1]){
        inlay(cx+dir*.135,y+1.60,-12.57,.046,.49,ink,dir*.62);
        for(const row of [0,1])
          inlay(cx+dir*.135,y+.36+row*.34,-12.57,.032,.46,enamel,(row?1:-1)*dir*.65);
      }
      inlay(x+side*.52,y+.89,-12.60,.072,1.43,bronze);
    }
    inlay(x,y+1.43,-12.54,.19,.19,brass,Math.PI/4);
    inlay(x,y+1.43,-12.52,.12,.12,enamel,Math.PI/4);
    box(1.63,.12,.28,x,y-.21,-12.85,colors.shadow);
    inlay(x,y-.075,-12.63,1.79,.045,brass);
  }
  for(const side of [-1,1]){
    // Recessed archivolt and clustered jambs framing the double doors.
    const x=side*2.05;
    box(.46,3.47,.26,x,2.34,-12.65,ink);
    for(const offset of [-.14,.14]){
      paintPortal(box(.117,3.48,.23,x+offset,2.33,-12.49,"#a2a693"),"stone");
      inlay(x+offset,2.33,-12.36,.035,3.46,brass);
    }
    for(const y of [.79,3.83]){
      paintPortal(box(.63,.27,.41,x,y,-12.47,"#61706e"),"stone");
      box(.68,.079,.44,x,y+.12,-12.47,brass);
    }
    for(const [dy,w,color] of [[0,.34,ink],[.11,.06,brass],[-.11,.06,bronze]]){
      beam([0,5.48+dy,-12.50],[side*2.24,3.84+dy,-12.50],w,.09,color)
        .position.z+=dy===0?0:.06;
    }
    // Copper fanlight and panelled cedar leaves.
    for(const dx of [.42,1.25])for(const y of [1.67,2.58]){
      inlay(side*dx,y,-12.60,.70,.72,colors.darkWood);
      paintPortal(inlay(side*dx,y,-12.58,.58,.60,"#976846"),"wood");
      inlay(side*dx,y,-12.56,.21,.21,bronze,Math.PI/4);
    }
    for(const y of [1.23,2.12,3.04])for(const dx of [.45,1.27,1.53])
      inlay(side*dx,y,-12.54,.078,.078,brass,Math.PI/4);
    // Close the gap under the roof, with a shaded cornice and copper drip edge.
    box(6.69,1.24,1.34,side*6.8,8.84,-13.58,colors.slateDark);
    box(6.83,.18,.49,side*6.8,9.28,-12.86,bronze);
    for(let i=0;i<10;i++)
      inlay(side*(3.85+i*.65),8.99,-12.85,.24,.35,colors.slateEdge);
    // Academy standards on the stone piers.
    for(const pier of [5.35,9.32]){
      const px=side*pier;
      box(.89,.085,.11,px,7.27,-12.43,brass);
      for(const [w,z,color] of [[.66,-12.52,brass],[.56,-12.48,enamel]]){
        const bottom=color===brass?5.05:5.14;
        polygon([[px-w/2,bottom+.32],[px,bottom],[px+w/2,bottom+.32],
          [px+w/2,7.26],[px-w/2,7.26]],z,color,.03);
      }
      for(let i=0;i<4;i++)inlay(px,6.36,-12.43,.048,i%2?.37:.5,brass,i*Math.PI/4);
      inlay(px,5.81,-12.43,.05,.54,brass);
    }
  }
  polygon(circle(0,4.04,.69,20),-12.58,ink,.08);
  polygon(circle(0,4.04,.54,20),-12.49,colors.paleGlass,.05,luminous);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/8;
    inlay(0,4.04,-12.44,.045,1.1,bronze,a);
  }
  inlay(0,4.04,-12.41,.32,.32,enamel,Math.PI/4);
  inlay(0,4.04,-12.39,.19,.19,brass,Math.PI/4);
  // Portal close-view pass: retain the physical doorway/transition and all
  // prior facade geometry. Relief is confined behind z=-12.2 and merges into
  // the existing opaque masonry batch. No surface/lights/mesh asset added.
  const portalStart=opaque.length,portalGroups={voussoirs:0,grainMarks:0,hinges:0,handles:0,carvedGlyphs:0};
  const sandstone=["#88948e","#9fa49a","#858e8b","#919b91"],weathered=["#3c2f2d","#976348","#a97855","#523c35"];
  // Outer pointed archivolt: articulated stone wedges with small dark joints.
  // They are outside the cedar face and existing inner moulding.
  for(const side of [-1,1]){
    const ax=0,ay=5.59,bx=side*2.37,by=3.85,dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy),nx=side*-dy/l,ny=Math.abs(dx)/l;
    for(let j=0;j<6;j++){
      const t0=(j+.055)/6,t1=(j+.945)/6,r=.08,w=.145;
      const p0=[ax+dx*t0+nx*r,ay+dy*t0+ny*r],p1=[ax+dx*t1+nx*r,ay+dy*t1+ny*r];
      paintPortal(polygon([p0,p1,[p1[0]+nx*w,p1[1]+ny*w],[p0[0]+nx*w,p0[1]+ny*w]],-12.46,sandstone[(j+(side>0?1:0))%sandstone.length],.09),"stone");
      portalGroups.voussoirs++;
    }
    // Hand-painted cedar streaks on existing panels; each is a slim flat
    // painted incision rather than a new plank or duplicated texture.
    for(const [i,cx] of [.42,1.25].entries())for(const [j,y] of [1.67,2.58].entries())for(const k of [0,1,2]){
      const x=side*cx+side*(.13+k*.045),yy=y-.18+(i+j+k)%3*.08;
      inlay(x,yy,-12.525,.014+(k%2)*.006,.21+(k%3)*.065,weathered[(i+j+k)%weathered.length],side*(k-1)*.07);
      portalGroups.grainMarks++;
    }
    // Longer subtle grain where the broad cedar is otherwise blank; paired
    // irregular tapered marks on each leaf avoid uniform "scratch" noise.
    for(let k=0;k<5;k++){
      const x=side*(.24+k*.29),y=.91+(k%2)*.06;
      inlay(x,y,-12.59,.013,.32+(k%3)*.03,weathered[(k+1)%weathered.length],side*(k%3-1)*.055);
      portalGroups.grainMarks++;
    }
    // Two pale carved capital tablets, set on the existing outer jamb. A
    // tapered engraving catches light on the way into the arch.
    for(const y of [1.46,3.27]){
      const x=side*2.35;
      paintPortal(polygon([[x-.08,y],[x,y+.14],[x+.08,y],[x,y-.14]],-12.475,"#a7a995",.045),"stone");
      inlay(x,y,-12.444,.025,.19,"#645d51");
      portalGroups.carvedGlyphs++;
    }
    // Narrow door hinges, secured to the existing brass rails, not extending
    // into the approach. The iron plates have a bevel-like central highlight.
    for(const y of [1.23,3.04]){
      box(.39,.145,.055,side*1.37,y,-12.50,colors.slateDark);
      inlay(side*1.37,y,-12.465,.31,.035,"#8d7757");
      for(const dx of [-.11,.11])inlay(side*1.37+dx,y,-12.456,.055,.055,brass,Math.PI/4);
      portalGroups.hinges++;
    }
    // Small original star/leaf carving across the two column capitals.
    // Stem and asymmetric branches imply a stone botanical relief, not a rune
    // the player must cast or a separate interactable object.
    for(const y of [1.02,3.67]){
      const x=side*2.39;
      inlay(x,y,-12.405,.027,.21,"#d0c3a3");
      inlay(x-side*.052,y+.042,-12.402,.035,.115,"#b5a98b",side*.65);
      inlay(x+side*.052,y-.024,-12.402,.035,.115,"#b5a98b",-side*.65);
      portalGroups.carvedGlyphs++;
    }
    // Bronze pull rings: 10-sided open annulus, shallow raised metal, with
    // no isolated material or full torus tessellation. Existing escutcheon
    // stays behind the actual relief.
    const ringX=side*.21,ringY=1.945,z=-12.37,N=10,positions=[],indices=[],uv=[];
    for(const layer of [0,1])for(const r of [.085,.13])for(let i=0;i<N;i++){
      const a=i*Math.PI*2/N;positions.push(ringX+Math.cos(a)*r,ringY+Math.sin(a)*r,z-layer*.035);uv.push(.5+Math.cos(a)*.4,.5+Math.sin(a)*.4);
    }
    for(let i=0;i<N;i++){const j=(i+1)%N;
      // front annulus plus outside wall; rear is seated against door plate.
      indices.push(i,j,N+j,i,N+j,N+i,N+i,N+j,3*N+j,N+i,3*N+j,3*N+i);
    }
    const handle=new Mesh("Threshold | aged bronze ring",scene),data=new VertexData(),normal=[];data.positions=positions;data.indices=indices;data.uvs=uv;VertexData.ComputeNormals(positions,indices,normal);data.normals=normal;data.applyToMesh(handle);
    paintPortal(tint(handle,"#dbb476"),"metal");portalGroups.handles++;
  }
  polygon([[0,5.70],[-.14,5.53],[0,5.38],[.14,5.53]],-12.43,"#b49a62",.055);
  portalGroups.carvedGlyphs++;
  const portalParts=opaque.slice(portalStart),portalBounds=portalParts.map(bounds),portalStats={...portalGroups,parts:portalParts.length,triangles:portalParts.reduce((sum,m)=>sum+m.getTotalIndices()/3,0),maxZ:Math.max(...portalBounds.map(b=>b.maxZ)),minY:Math.min(...portalBounds.map(b=>b.minY))};
  if(portalStats.maxZ>=-12.2||portalStats.minY<.5)throw Error("Portal approach clearance");
  if(portalStats.triangles>490)throw Error("Portal detail triangle budget");
  // Sparse ashlar courses and raised foundation blocks cast readable relief
  // without replacing the approved AO-baked stone or adding textures/lights.
  for(const side of [-1,1]){
    for(const x of [2.95,5.65,8.95]){
      for(const y of [.85,1.25,4.22,4.55,7.64]){
        const xx=side*x;
        box(.46,.085,.105,xx,y,-13.10,colors.slateDark);
        box(.58,.10,.12,xx,y+.08,-13.075,colors.stone);
      }
    }
    for(const x of [5.3,9.34]){
      const xx=side*x;
      for(const y of [1.08,4.35,7.38])
        box(.61,.15,.27,xx,y,-12.79,colors.stone);
    }
  }
  // Larger distant architecture now uses its own two occlusion-aware
  // batches in castle-exterior.js. The approved entrance is unchanged.
  // Original architectural pieces have an independent safety boundary. The
  // terrain finish merges into the same opaque batch without hiding its bounds.
  function bounds(mesh){
    mesh.computeWorldMatrix(true);
    const b=mesh.getBoundingInfo().boundingBox;
    return {minX:b.minimumWorld.x,maxX:b.maximumWorld.x,minY:b.minimumWorld.y,maxY:b.maximumWorld.y,minZ:b.minimumWorld.z,maxZ:b.maximumWorld.z};
  }
  const facadeZMax={opaque:Math.max(...opaque.map(m=>bounds(m).maxZ)),luminous:Math.max(...luminous.map(m=>bounds(m).maxZ))};
  if(facadeZMax.opaque>=-12.2||facadeZMax.luminous>=-12.2)throw Error("Courtyard architecture clearance");
  const terrainBounds=[];
  // Baked ground is a 42×34m slab, top plane y=.012. Only flush color relief
  // (<.026m) may be over the walkable lawn. Any upright element belongs
  // strictly outside the original full walkable rectangle (not just inset).
  function terrain(mesh,kind){
    const b=bounds(mesh);
    const clear=b.maxX<=-12.05||b.minX>=12.05||b.maxZ<=-12.05||b.minZ>=13.05;
    if(kind==="edge"&&!clear)throw Error("Courtyard edge overlaps walkable rectangle");
    if(kind==="moss"&&b.maxY>.026)throw Error("Courtyard lawn relief is not flush");
    if(kind==="base"&&b.maxY>-.02)throw Error("Courtyard foundation above terrain");
    terrainBounds.push({kind,...b});
    return mesh;
  }
  const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  function customTerrain(name,positions,indices,uv,color,kind,vertexColors=null){
    const mesh=new Mesh(name,scene),normals=[];
    // Mesh is double-sided for low open relief; opposite render indices
    // must not cancel each other during normal accumulation.
    const seen=new Set(),normalIndices=[];
    for(let i=0;i<indices.length;i+=3){
      const tri=indices.slice(i,i+3),key=[...tri].sort((a,b)=>a-b).join(",");
      if(!seen.has(key)){seen.add(key);normalIndices.push(...tri);}
    }
    VertexData.ComputeNormals(positions,normalIndices,normals);
    if(name.includes("moss coloration")||name.includes("ground leaf"))
      for(let i=0;i<normals.length;i+=3){normals[i]=0;normals[i+1]=1;normals[i+2]=0;}
    mesh.setVerticesData(VertexBuffer.PositionKind,positions);
    mesh.setVerticesData(VertexBuffer.NormalKind,normals);
    mesh.setVerticesData(VertexBuffer.UVKind,uv);
    // The first triangle winding is outward/upward (the same orientation
    // used for normal accumulation). Closed stone and flush moss need no
    // duplicate reverse face. Only open leaves remain double-sided.
    mesh.setIndices(name.includes("ground leaf")?indices:normalIndices);
    tint(mesh,color);
    if(vertexColors)mesh.setVerticesData(VertexBuffer.ColorKind,vertexColors);
    return terrain(mesh,kind);
  }
  // A beveled earth/stone cut beneath the existing ground visually anchors
  // the little landscape. The ragged corners remain below the baked slab.
  const footprint=(w,d,c)=>[[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c]];
  {
    const pos=[],uv=[],idx=[],vc=[];
    const layers=[[20.94,16.94,.18,-.34,"#10170e"],[20.86,16.86,.22,-.51,"#0b1009"],[20.61,16.61,.32,-.78,"#080b07"]];
    for(const [w,d,c,y,color] of layers)for(const [x,z] of footprint(w,d,c)){
      pos.push(x,y,z);uv.push((x+21)/42,(z+17)/34);const rgb=Color3.FromHexString(color);vc.push(rgb.r,rgb.g,rgb.b,1);
    }
    for(let k=0;k<layers.length-1;k++)for(let i=0;i<8;i++){
      const j=(i+1)%8,a=k*8+i,b=k*8+j;idx.push(a,b,a+8,b,b+8,a+8,a,a+8,b,b,a+8,b+8);
    }
    customTerrain("courtyard cut earth",pos,idx,uv,"#1d211a","base",vc);
  }
  // Irregular ashlar fragments: faceted, not rigid box planters. Staggered
  // broken runs leave the original gate, path, and existing objects alone.
  const stones=["#19251c","#20291e","#2b3024","#1e2b21","#273024"];
  function roughStone(x,z,w,d,h,n){
    const pos=[],uv=[],idx=[],vc=[],sides=6;
    const color=Color3.FromHexString(stones[n%stones.length]);
    for(let layer=0;layer<3;layer++)for(let j=0;j<sides;j++){
      const a=2*Math.PI*j/sides,rad=(.89+.2*hash(n*17+j))*(layer===0?.82:layer===1?1:.85);
      const px=x+Math.cos(a)*w/2*rad,pz=z+Math.sin(a)*d/2*rad;
      pos.push(px,layer===0?.024:layer===1?h*.49:h*(.82+.18*hash(n+j+17)),pz);
      uv.push((px-x+w/2)/w,(pz-z+d/2)/d);
      const f=layer===0?.65:layer===1?.88:1.04;vc.push(color.r*f,color.g*f,color.b*f,1);
    }
    for(let layer=0;layer<2;layer++)for(let j=0;j<sides;j++){
      const k=(j+1)%sides,a=layer*sides+j,b=layer*sides+k;
      idx.push(a,b,a+sides,b,b+sides,a+sides,a,a+sides,b,b,a+sides,b+sides);
    }
    for(let j=1;j<sides-1;j++)idx.push(2*sides,2*sides+j,2*sides+j+1,2*sides,2*sides+j+1,2*sides+j);
    return customTerrain("court weathered edging",pos,idx,uv,stones[n%stones.length],"edge",vc);
  }
  for(const side of [-1,1]){
    for(let i=0;i<16;i++){
      if(i%5===3||i===14)continue;
      const n=i+(side>0?29:0),z=-10.35+i*1.43;
      roughStone(side*(12.87+.14*hash(n)),z,.76+.12*hash(n+1),1.29+.20*hash(n+2),.17+.11*hash(n+3),n);
      if(i%3===1)roughStone(side*(13.44+.10*hash(n+4)),z+.25,.57,.53,.13,n+71);
    }
  }
  // Front broken boundary, with a generous open visual approach in the
  // center and around the existing Gardens gate on the right-hand side.
  for(let i=0;i<12;i++){
    const x=-11.1+i*1.55;
    if(Math.abs(x)<2.75||x>6.65)continue;
    roughStone(x,13.66+.12*hash(i+101),1.14+.20*hash(i+111),.53,.17+.09*hash(i+121),i+101);
  }
  // Small flat mottled moss patches add local color to the otherwise broad
  // grass, never placed over the central paver path, gate, or tall furniture.
  const mossLight=["#0b1807","#0e1b0a","#0d1708","#101909"],mossEdge="#0d120b";
  function mossPatch(x,z,w,d,n,kind="moss",y=.024){
    const pos=[x,y,z],uv=[.5,.5],idx=[],vc=[];
    const middle=Color3.FromHexString(mossLight[n%mossLight.length]),edge=Color3.FromHexString(mossEdge),sides=8;
    vc.push(middle.r,middle.g,middle.b,1);
    for(let i=0;i<sides;i++){
      const a=i*Math.PI*2/sides,rad=.76+.24*hash(n*13+i);
      const xx=x+Math.cos(a)*w/2*rad,zz=z+Math.sin(a)*d/2*rad;
      pos.push(xx,y,zz);uv.push((xx-x+w/2)/w,(zz-z+d/2)/d);vc.push(edge.r,edge.g,edge.b,1);
    }
    for(let i=1;i<=sides;i++){const j=i===sides?1:i+1;idx.push(0,i,j,0,j,i);}
    customTerrain("courtyard moss coloration",pos,idx,uv,mossEdge,kind,vc);
  }
  for(const side of [-1,1])for(let i=0;i<10;i++){
    // One scattered patch per broad lawn area; no new paths.
    const n=150+i+(side>0?30:0),z=-9.7+i*2.32+.45*hash(150+i);
    const x=side*(5.25+4.8*hash(n));
    if(side>0&&z>9)continue; // keep Gardens entry visibly clear
    mossPatch(x,z,1.45+1.10*hash(n+1),.83+.90*hash(n+2),n);
  }
  // Clumps of low leaves and roots at the foot of the old perimeter trees.
  // Each blade is an angular double-sided leaf, all one opaque batch.
  for(const side of [-1,1])for(let i=0;i<5;i++)
    mossPatch(side*13.18,-9.2+i*4.85,1.75,3.2,410+i+(side>0?5:0),"edge");
  const leafColors=["#071906","#0b1e09","#122709","#17260c"];
  function tuft(x,z,n,scale=1){
    const positions=[],uv=[],idx=[],vc=[];
    for(let i=0;i<6;i++){
      const angle=(i/6)*Math.PI*2+.5*hash(n+i),len=(.27+.31*hash(n*7+i))*scale,width=.09*scale;
      const dx=Math.cos(angle),dz=Math.sin(angle),px=-dz,pz=dx;
      const base=positions.length/3,verts=[
        // A blade tapers to a single petiole. Retain the shoulder, tip,
        // six blades per plant and both visible sides in the same batch.
        [x,.025,z],
        [x+dx*len*.40+px*width,.15*scale,z+dz*len*.40+pz*width],
        [x+dx*len*.40-px*width,.15*scale,z+dz*len*.40-pz*width],
        [x+dx*len,.24*scale,z+dz*len]
      ];
      const rgb=Color3.FromHexString(leafColors[(n+i)%leafColors.length]);
      for(const [xx,yy,zz] of verts){positions.push(xx,yy,zz);uv.push(.5,.5);vc.push(rgb.r,rgb.g,rgb.b,1);}
      idx.push(base,base+2,base+1,base+1,base+2,base+3,base,base+1,base+2,base+1,base+3,base+2);
    }
    return customTerrain("courtyard fern-like ground leaf",positions,idx,uv,leafColors[n%leafColors.length],"edge",vc);
  }
  for(const side of [-1,1])for(let i=0;i<9;i++){
    const n=220+i+(side>0?31:0),x=side*(14.3+1.25*hash(n)),z=-10.3+i*2.85;
    mossPatch(x,z,1.45,1.55,n,"edge");
    roughStone(x+side*.44,z-.36,.72,.65,.25,n);
    for(let j=0;j<3;j++)tuft(x+side*(j-1)*.43,z+.35+.16*hash(n+j),n+j*5,.75+.34*hash(n+j+4));
  }
  for(const x of [-10.8,-7.5,-5.0,4.5,6.15]){
    const n=Math.round((x+12)*17)+340;tuft(x,14.65,n,.95);tuft(x+.45,14.76,n+3,.70);
    roughStone(x-.35,14.46,.74,.57,.23,n);
  }
  // Portal focal material in the existing opaque batch. Leave every
  // unrelated part on the exact white cell (white sRGB→linear=1), with
  // original vertex colours/normals/positions untouched.
  const paintedCounts={wood:0,stone:0,metal:0},paintedVertices={wood:0,stone:0,metal:0},neutralUV=thresholdUV("neutral");let neutralVertices=0;
  for(const mesh of opaque){
    const kind=paintedPortal.get(mesh),count=mesh.getTotalVertices();
    const uv=new Float32Array(count*2);
    if(kind){
      const pos=mesh.getVerticesData(VertexBuffer.PositionKind),mat=mesh.computeWorldMatrix(true),points=[];
      for(let i=0;i<pos.length;i+=3)points.push(Vector3.TransformCoordinates(new Vector3(pos[i],pos[i+1],pos[i+2]),mat));
      const xs=points.map(p=>p.x),ys=points.map(p=>p.y),minX=Math.min(...xs),minY=Math.min(...ys),w=Math.max(.01,Math.max(...xs)-minX),h=Math.max(.01,Math.max(...ys)-minY);
      for(let i=0;i<count;i++)uv.set(thresholdUV(kind,(points[i].x-minX)/w,(points[i].y-minY)/h),i*2);
      paintedCounts[kind]++;paintedVertices[kind]+=count;
    }else{for(let i=0;i<count;i++)uv.set(neutralUV,i*2);neutralVertices+=count;}
    mesh.setVerticesData(VertexBuffer.UVKind,uv);
  }
  const focalAtlas=RawTexture.CreateRGBATexture(thresholdAtlasBytes(),THRESHOLD_ATLAS_SIZE,THRESHOLD_ATLAS_SIZE,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
  focalAtlas.name="Aurora • portal cedar and limestone atlas";focalAtlas.gammaSpace=true;focalAtlas.hasAlpha=false;focalAtlas.wrapU=Texture.CLAMP_ADDRESSMODE;focalAtlas.wrapV=Texture.CLAMP_ADDRESSMODE;
  const portalTextureStats={paintedCounts,paintedVertices,neutralVertices,atlasMiB:1/3};
  function batch(name,parts,emissive=false){
    const m=Mesh.MergeMeshes(parts,true,true);
    m.name=name;
    const mat=new PBRMaterial(name+" material",scene);
    mat.albedoColor=Color3.White();mat.metallic=0;mat.roughness=.93;
    mat.maxSimultaneousLights=3;
    if (emissive)mat.emissiveColor=new Color3(.65,.22,.055);else mat.albedoTexture=focalAtlas;
    m.material=mat;m.isPickable=false;m.checkCollisions=false;
    m.metadata={facadeZMax:emissive?facadeZMax.luminous:facadeZMax.opaque,terrainBounds:emissive?[]:terrainBounds,portalRefinement:emissive?null:portalStats,portalTexture:emissive?null:portalTextureStats};
    return m;
  }
  return [batch("Aurora First Light | exterior masonry and cedar",opaque),batch("Aurora First Light | lancet amber panes",luminous,true)];
}
