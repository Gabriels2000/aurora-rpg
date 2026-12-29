// Original Aurora entrance ornament. The original GLB's lancet panes sit
// behind the courtyard-facing masonry plane (z=-13.2). This exterior relief
// puts the readable face of the school on the playable side, without altering
// its collision model, navigation anchors, doors, or exported geometry.
// Two static vertex-colour batches, no textures, transparency, or new light.
import {Color3, Mesh, MeshBuilder, PBRMaterial, VertexData, VertexBuffer} from "@babylonjs/core";

export function makeCourtyardFacade(scene) {
  const opaque=[], luminous=[];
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
    m.position.set(x,y,z);return tint(m,color,target);
  }
  function beam(a,b,thick,depth,color){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const m=box(thick,Math.hypot(dx,dy)+thick*.25,depth,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,color);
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
  box(5.45,5.25,.20,0,3.25,-12.98,colors.stone);
  polygon(points(0,.52,3.82,4.96),-12.89,colors.shadow,.20);
  polygon(points(0,.60,3.37,4.68),-12.74,colors.wood,.14);
  for(const x of [-1.32,-.87,-.43,0,.43,.87,1.32]){
    box(.045,2.91,.065,x,2.11,-12.64,colors.darkWood);
  }
  for(const y of [1.23,2.12,3.04])box(3.33,.115,.11,0,y,-12.62,colors.gold);
  const arch=points(0,.52,4.78,5.42);
  for(let i=0;i<arch.length;i++){
    const a=arch[i],b=arch[(i+1)%arch.length];beam([...a,-12.67],[...b,-12.67],.28,.32,colors.cut);
  }
  for(const x of [-2.42,2.42]){
    box(.45,.20,.57,x,.58,-12.58,colors.stone);
    for(const y of [1.28,2.12,2.96,3.80])box(.49,.11,.4,x,y,-12.56,colors.stone);
  }
  for(const x of [-.21,.21])box(.12,.24,.18,x,2.05,-12.48,colors.pale);
  // An original eight-spoke aurora star, not an existing franchise emblem.
  const crestY=6.55,crestZ=-12.63;
  const shield= [[-.84,crestY+.52],[.84,crestY+.52],[.72,crestY-.34],[0,crestY-.91],[-.72,crestY-.34]];
  polygon(shield,crestZ,colors.gold,.17);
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
      for(const [t,offset] of [[.32,0],[.75,.40]])for(const dx of [-1.88,0,1.88]){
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
  // A distant, solid architectural silhouette represents the height of the
  // academy beyond the courtyard. These are NON-ENTERABLE exterior volumes:
  // academic access remains exclusively the existing authorized sector routes.
  // A rear plinth connects to the old foundation rather than floating behind it.
  const rearZ=-17.10,rearStone="#1d2d3a",rearTrim="#121e2d",rearSlate="#091523";
  box(20.25,.34,5.05,0,-.17,rearZ,"#101b17");
  box(13.1,13.4,4.4,0,6.7,rearZ,rearStone);
  box(13.4,.27,4.54,0,12.80,rearZ,rearTrim);
  for(const side of [-1,1]){
    const rise=1.38,half=2.28,a=Math.atan2(rise,half);
    box(13.55,.17,Math.hypot(rise,half)+.06,0,13.45+rise/2,rearZ+side*half/2,rearSlate).rotation.x=side*a;
  }
  box(13.62,.16,.23,0,14.86,rearZ,rearTrim);
  // Visible upper storey is only a silhouette/window treatment; no interior
  // model or entrance is implied. Upper slit windows sit in solid wall volume.
  for(const x of [-5.7,-1.94,1.94,5.7]){
    box(.24,3.25,.15,x,11.25,rearZ+2.245,rearTrim);
    box(.37,.16,.18,x,12.86,rearZ+2.31,rearTrim);
  }
  for(const x of [-3.8,0,3.8])for(const y of [10.46,12.03]){
    box(.80,1.28,.10,x,y,rearZ+2.245,rearTrim);
    box(.42,.87,.065,x,y+.025,rearZ+2.32,colors.glass,luminous);
  }
  function rearCylinder(x,y,z,top,bottom,height,color){
    const m=MeshBuilder.CreateCylinder("rear-volume",{diameterTop:top,diameterBottom:bottom,height,tessellation:8,subdivisions:1},scene);
    m.position.set(x,y,z);return tint(m,color);
  }
  for(const x of [-8.40,8.40]){
    const z=-17.05;
    rearCylinder(x,6.70,z,2.62,2.88,13.4,rearStone);
    rearCylinder(x,13.35,z,3.04,2.72,.27,rearTrim);
    rearCylinder(x,14.65,z,.10,3.14,2.43,rearSlate);
    for(const y of [11.55,12.73]){
      box(.63,.83,.11,x,y,z+1.35,rearTrim);
      box(.33,.57,.08,x,y,z+1.43,colors.glass,luminous);
    }
  }
  function batch(name,parts,emissive=false){
    const m=Mesh.MergeMeshes(parts,true,true);
    m.name=name;
    const mat=new PBRMaterial(name+" material",scene);
    mat.albedoColor=Color3.White();mat.metallic=0;mat.roughness=.93;
    mat.maxSimultaneousLights=3;
    if (emissive)mat.emissiveColor=new Color3(.65,.22,.055);
    m.material=mat;m.isPickable=false;m.checkCollisions=false;
    return m;
  }
  return [batch("Aurora First Light | exterior masonry and cedar",opaque),batch("Aurora First Light | lancet amber panes",luminous,true)];
}
