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
    glass:"#ca8248", paleGlass:"#f9cc78"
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
