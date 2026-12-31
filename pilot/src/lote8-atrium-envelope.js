// Original enclosed atrium envelope: U-shaped masonry, distinct academic
// levels, real west-gallery slabs, east stair shaft, sprung timber/stone vault.
// These decorative surfaces never authorize navigation. No external assets.
import {Color3,Mesh,MeshBuilder,RawTexture,StandardMaterial,Texture,TransformNode,Vector3,VertexBuffer,VertexData} from '@babylonjs/core';
import {ATRIUM_ELEVATIONS} from './lote8-vertical-nav.js';
import {mountAtriumWingShells} from './lote8-atrium-wing-shells.js';
const P={stone:'#969a99',shadow:'#53616a',trim:'#c4b99f',mortar:'#647078',wood:'#70513a',darkWood:'#49352a',iron:'#273943',brass:'#bb9558',teal:'#3a6c78',amber:'#e8ae62',glass:'#84c0b5',pale:'#d9cf9f',green:'#629482',violet:'#8184b3',wine:'#754c62',blue:'#578aa7',rust:'#9c6b43',paper:'#c9b483',roofSlate:'#526777',roofBlue:'#637785',roofPatina:'#697d78',roofUmber:'#796b60',coffer:'#a58561',honey:'#b89c70'};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const themes=[
 {name:'Matrícula',glass:'amber',trim:'trim',arch:'round',banner:'teal'},
 {name:'Vida acadêmica',glass:'pale',trim:'trim',arch:'round',banner:'teal'},
 {name:'Defesa',glass:'blue',trim:'shadow',arch:'pointed',banner:'wine'},
 {name:'Magia',glass:'violet',trim:'trim',arch:'pointed',banner:'teal'},
 {name:'Ciências',glass:'green',trim:'rust',arch:'round',banner:'green'},
 {name:'Biblioteca',glass:'amber',trim:'wood',arch:'round',banner:'wine'},
 {name:'Runas',glass:'pale',trim:'trim',arch:'pointed',banner:'blue'},
 {name:'Observatório',glass:'blue',trim:'trim',arch:'pointed',banner:'violet'}
];
export const ATRIUM_ENVELOPE_BOUNDS=Object.freeze({minX:-14.8,maxX:14.8,minZ:-57.35,maxZ:-39.30,minY:0,maxY:31.78});
export const ATRIUM_ENVELOPE_LEVELS=Object.freeze(themes.map((t,i)=>Object.freeze({...t,number:i+1,height:ATRIUM_ELEVATIONS[i]})));
// Procedural tile: 128² albedo includes soft contact AO in mortar; matching
// normal map is derived from height gradients, not an external photograph.
export function atriumMasonryPixels(size=128){
 const height=new Float32Array(size*size),albedo=new Uint8Array(size*size*4),normal=new Uint8Array(size*size*4);
 const hash=(x,y)=>{let h=Math.imul(x+91,0x45d9f3b)^Math.imul(y+137,0x119de1f3);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295;};
 const fract=x=>x-Math.floor(x),smooth=t=>t*t*(3-2*t);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,tau=Math.PI*2,yy=v*4+.025*Math.sin(tau*u*3),row=Math.floor(yy),shift=(row%2)*.5,xx=u*3+shift+.024*Math.sin(tau*v*4),col=Math.floor(xx),tx=fract(xx),ty=fract(yy),edge=Math.min(tx,1-tx,ty,1-ty);
  const mineral=.5*Math.sin(tau*(u*5+v*2)+.64*Math.sin(tau*v*3))+.5*Math.cos(tau*(u*2-v*7));
  const hairline=Math.max(0,1-Math.abs(Math.sin(tau*(u*4+v*3+.21*Math.sin(tau*v*3))))/.14);
  const chipped=edge+.012*Math.sin(tau*(u*19+v*13));
  const bevel=smooth(clamp((chipped-.016)/.060)),n=hash(x,y)-.5,variation=hash((col+3)%3,(row+4)%4)-.5;
  const h=.17+.65*bevel+bevel*(n*.039+mineral*.027-hairline*.018);height[y*size+x]=h;
  const edgeLight=bevel*((tx<.1||ty<.1?.065:0)-(tx>.9||ty>.9?.075:0));
  const shade=.50+bevel*.40+variation*.13+bevel*(mineral*.045+n*.055-hairline*.035)+edgeLight;
  const k=(y*size+x)*4;albedo[k]=Math.round(clamp(shade*1.015)*255);albedo[k+1]=Math.round(clamp(shade)*255);albedo[k+2]=Math.round(clamp(shade*.982)*255);albedo[k+3]=255;
 }
 const at=(x,y)=>height[((y+size)%size)*size+(x+size)%size];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let dx=(at(x+1,y)-at(x-1,y))*.7,dy=(at(x,y+1)-at(x,y-1))*.7;const len=Math.hypot(dx,dy,1),k=(y*size+x)*4;
  normal[k]=Math.round((.5-dx/len*.5)*255);normal[k+1]=Math.round((.5-dy/len*.5)*255);normal[k+2]=Math.round((.5+.5/len)*255);normal[k+3]=255;
 }
 return {albedo,normal,size};
}
function builder(scene,mat,name,{masonry=false}={}){
 const parts=[];let serial=0;
 function part(mesh,key){const c=Color3.FromHexString(P[key]),n=mesh.getTotalVertices(),rgba=new Float32Array(n*4);const normals=mesh.getVerticesData(VertexBuffer.NormalKind);mesh.computeWorldMatrix(true);const world=mesh.getWorldMatrix();for(let i=0;i<n;i++){const q=Vector3.TransformNormal(Vector3.FromArray(normals,i*3),world).normalize();const shade=.88+.12*Math.max(0,q.y)+.04*Math.max(0,-q.z);const warm=Math.max(0,-q.y)*.055;rgba.set([clamp(c.r*shade+warm),clamp(c.g*shade+warm*.63),clamp(c.b*shade+warm*.30),1],i*4);}mesh.setVerticesData(VertexBuffer.ColorKind,rgba);
  if(masonry){const p=mesh.getVerticesData(VertexBuffer.PositionKind),nor=mesh.getVerticesData(VertexBuffer.NormalKind),uv=mesh.getVerticesData(VertexBuffer.UVKind);mesh.computeWorldMatrix(true);const m=mesh.getWorldMatrix();
   for(let i=0,j=0;i<p.length;i+=3,j+=2){const w=Vector3.TransformCoordinates(Vector3.FromArray(p,i),m),normal=Vector3.TransformNormal(Vector3.FromArray(nor,i),m),ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);
    if(ay>=ax&&ay>=az){uv[j]=w.x*.47;uv[j+1]=w.z*.47;}else if(ax>=az){uv[j]=w.z*.47;uv[j+1]=w.y*.47;}else{uv[j]=w.x*.47;uv[j+1]=w.y*.47;}}
   mesh.setVerticesData(VertexBuffer.UVKind,uv);
  }
  mesh.material=mat;parts.push(mesh);return mesh;
 }
 function box(key,x,y,z,w,h,d,rx=0,rz=0,ry=0){const m=MeshBuilder.CreateBox(`${name}-${serial++}`,{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return part(m,key);}
 function beamYZ(key,x,y0,z0,y1,z1,w,depth){return box(key,x,(y0+y1)/2,(z0+z1)/2,w,Math.hypot(y1-y0,z1-z0)+depth*.12,depth,Math.atan2(z1-z0,y1-y0));}
 function beamXY(key,x0,y0,x1,y1,z,thickness,d){return box(key,(x0+x1)/2,(y0+y1)/2,z,thickness,Math.hypot(x1-x0,y1-y0)+thickness*.12,d,0,-Math.atan2(x1-x0,y1-y0));}
 function cylinder(key,x,y,z,dt,db,h,n=8){const m=MeshBuilder.CreateCylinder(`${name}-${serial++}`,{diameterTop:dt,diameterBottom:db,height:h,tessellation:n},scene);m.position.set(x,y,z);return part(m,key);}
 function polygonYZ(key,x,points,depth){
  const area=points.reduce((a,p,i)=>{const q=points[(i+1)%points.length];return a+p[0]*q[1]-q[0]*p[1];},0);if(area>0)points=points.slice().reverse();
  const pos=[],idx=[],uv=[],n=points.length;
  for(const side of [-1,1])for(const [y,z] of points){pos.push(x+side*depth/2,y,z);uv.push(z*.47,y*.47);}
  for(let j=1;j<n-1;j++)idx.push(0,j,j+1,n,n+j+1,n+j);
  for(let j=0;j<n;j++){const k=(j+1)%n;idx.push(j,k,n+j,k,n+k,n+j);}
  const normals=[];VertexData.ComputeNormals(pos,idx,normals);const m=new Mesh(`${name}-${serial++}`,scene);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,normals);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);return part(m,key);
 }
 function polygonXY(key,z,points,depth){
  const pos=[],idx=[],uv=[],n=points.length;
  const area=points.reduce((a,p,i)=>{const q=points[(i+1)%n];return a+p[0]*q[1]-q[0]*p[1];},0);if(area<0)points=points.slice().reverse();
  for(const side of [-1,1])for(const [x,y] of points){pos.push(x,y,z+side*depth/2);uv.push(x*.47,y*.47);}
  for(let j=1;j<n-1;j++)idx.push(0,j,j+1,n,n+j+1,n+j);
  for(let j=0;j<n;j++){const k=(j+1)%n;idx.push(j,k,n+j,k,n+k,n+j);}
  const normals=[];VertexData.ComputeNormals(pos,idx,normals);const m=new Mesh(`${name}-${serial++}`,scene);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,normals);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);return part(m,key);
 }
 function archBandXY(key,points,z,width,depth){
  // Continuous extruded masonry arch, fewer faces than independent boxes.
  const pos=[],idx=[],uv=[];const n=points.length,outer=[],inner=[];
  for(let i=0;i<n;i++){const a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len*width/2,ny=dx/len*width/2;outer.push([points[i][0]+nx,points[i][1]+ny]);inner.push([points[i][0]-nx,points[i][1]-ny]);}
  const quad=(a,b,c,d)=>{const base=pos.length/3;for(const p of [a,b,c,d]){pos.push(...p);uv.push(p[0]*.47,p[1]*.47);}idx.push(base,base+1,base+2,base,base+2,base+3);};const p=(q,side)=>[q[0],q[1],z+side*depth/2];
  for(let i=0;i<n-1;i++){const j=i+1;quad(p(outer[i],1),p(outer[j],1),p(inner[j],1),p(inner[i],1));quad(p(inner[i],-1),p(inner[j],-1),p(outer[j],-1),p(outer[i],-1));quad(p(outer[i],-1),p(outer[j],-1),p(outer[j],1),p(outer[i],1));quad(p(inner[i],1),p(inner[j],1),p(inner[j],-1),p(inner[i],-1));}
  quad(p(outer[0],-1),p(outer[0],1),p(inner[0],1),p(inner[0],-1));quad(p(inner[n-1],-1),p(inner[n-1],1),p(outer[n-1],1),p(outer[n-1],-1));
  const normals=[];VertexData.ComputeNormals(pos,idx,normals);const m=new Mesh(`${name}-${serial++}`,scene);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,normals);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);return part(m,key);
 }
 function finish(root){if(!parts.length)return null;const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.parent=root;m.material=mat;m.isPickable=false;m.checkCollisions=false;m.hasVertexAlpha=false;m.freezeWorldMatrix();return m;}
 return {box,beamYZ,beamXY,cylinder,polygonYZ,polygonXY,archBandXY,finish};
}
const wallX=14.35,z0=-56.92,z1=-39.65,roofBase=26.18,apex=31.48;
function sideArch(s,b,g,side,z,bottom,top,width,theme,ornate,detail){
 const x=side*(wallX-.18),slope=theme.arch==='pointed',spring=bottom+(top-bottom)*.48,half=width/2;
 // Thick jambs inside the actual masonry cutout. Side windows have real
 // depth and a recessed pane, not disconnected colored decals.
 for(const sign of [-1,1]){
  const zz=z+sign*half;
  s.box('stone',x,(bottom+spring)/2,zz,.44,spring-bottom,.27);
  s.box(theme.trim,x-side*.12,spring-.05,zz,.44,.13,.44);
  let q=[spring,zz];
  const count=detail?4:3;for(let j=1;j<=count;j++){const t=j/count,next=[spring+(top-spring)*(slope?t:Math.sin(t*Math.PI/2)),z+sign*half*(slope?1-t*t:Math.cos(t*Math.PI/2))];s.beamYZ(j%2===0?'trim':'stone',x,q[0],q[1],next[0],next[1],.42,.22);const poly=[q,[top,q[1]],[top,next[1]]];if(next[0]<top-.0001)poly.push(next);s.polygonYZ('stone',side*wallX,poly,.38);q=next;}
 }
 s.box('trim',x,bottom-.06,z,.62,.13,width+.55);
 // Recessed nontransparent stained panes. The higher point has a solid
 // relief arch; changing frame pattern by level creates a readable identity.
 g.box(theme.glass,side*(wallX+.11),(bottom+top)/2,z,.045,top-bottom-.03,width-.04);
 b.box('iron',x-side*.14,(bottom+top)/2-.09,z,.08,top-bottom-.22,.075);
 b.box('iron',x-side*.14,bottom+(spring-bottom)*.58,z,.08,.075,width-.14);
 if(ornate){for(const dz of [-width*.23,width*.23])g.box('amber',x-side*.08,bottom+(spring-bottom)*.78,z+dz,.055,.27,.27,Math.PI/4);}
 const motif={Defesa:['brass',.34,.18,0],Magia:['violet',.29,.29,Math.PI/4],Ciências:['rust',.17,.36,0],Biblioteca:['brass',.14,.40,0],Runas:['pale',.26,.26,Math.PI/4],Observatório:['brass',.24,.36,Math.PI/4]}[theme.name]??['brass',.27,.27,Math.PI/4];
 b.box(motif[0],x-side*.22,top+.08,z,.09,motif[1],motif[2],motif[3]);
}
function sideWing(s,b,g,side,detail){
 const bays=[-54.7,-50.6,-46.5,-42.4];
 // Ground structure beneath y3.65 already exists; additions stay in the
 // existing outer side-wall footprint, never block the two old portal gaps.
 for(const z of [-56.35,-48.42,-41.72]){
  s.box('stone',side*wallX,roofBase/2,z,.36,roofBase,.48);
  s.box('trim',side*(wallX-.08),roofBase-.28,z,.55,.25,.66);
 }
 for(let i=1;i<8;i++){
  const y=ATRIUM_ELEVATIONS[i],ceil=i===7?roofBase:ATRIUM_ELEVATIONS[i+1],lo=Math.max(y,3.65),h=ceil-lo,theme=themes[i];
  const sill=lo+.46,top=ceil-.48,width=i===2?1.40:i===5?2.55:i===7?2.37:2.05;
  // Solid masonry lower and upper bands plus piers between the four real
  // openings. No full wall panel secretly behind the visible apertures.
  s.box('stone',side*wallX,(lo+sill)/2,(z0+z1)/2,.38,sill-lo,z1-z0);
  s.box('stone',side*wallX,(top+ceil)/2,(z0+z1)/2,.38,ceil-top,z1-z0);
  let cursor=z0;
  for(const z of bays){const a=z-width/2-.20,c=z+width/2+.20;if(a>cursor)s.box('stone',side*wallX,(sill+top)/2,(cursor+a)/2,.38,top-sill,a-cursor);cursor=c;
    sideArch(s,b,g,side,z,sill,top,width,theme,detail&&(i<=3||i===7),detail);
  }
  if(cursor<z1)s.box('stone',side*wallX,(sill+top)/2,(cursor+z1)/2,.38,top-sill,z1-cursor);
  s.box(theme.trim,side*(wallX-.16),ceil-.07,(z0+z1)/2,.60,.15,z1-z0+.07);
  // Sculptural pilasters vary in cross section. Ground-level support already
  // runs on the canonical wall; upper pilasters terminate on each cornice.
  for(const z of detail?[-56.05,-52.65,-48.55,-44.45,-40.65]:[-56.05,-48.55,-40.65]){
    const w=i===2?.55:i===5?.37:.43;
    s.box('shadow',side*(wallX-.27),lo+h/2,z,w,h,.46);
    s.box('trim',side*(wallX-.42),lo+.12,z,w+.11,.24,.57);
    s.box('trim',side*(wallX-.42),ceil-.18,z,w+.16,.25,.60);
  }
  if(side<0){
    // The west return is an actual continuous supported scenic gallery slab,
    // joined to the north gallery. No collision/runtime route is claimed.
    const gx=-12.97,front=-40.15,back=-54.16,gz=(front+back)/2,len=front-back;
    s.box('stone',gx,y-.16,gz,2.68,.32,len);
    s.box('trim',-11.61,y+.025,gz,.19,.13,len);
    s.box('shadow',-11.77,y-.34,gz,.31,.15,len);
    b.box('wood',-11.60,y+1.02,gz,.15,.13,len);
    const count=detail?8:5;for(let j=0;j<=count;j++){const zz=back+len*j/count;b.box('iron',-11.60,y+.52,zz,.095,.92,.095);if(j<count&&i<=3&&detail)b.beamYZ('iron',-11.60,y+.18,zz+.08,y+.89,back+len*(j+1)/count-.08,.075,.05);}
    b.box('wood',gx,y+1.02,front,2.68,.13,.15);
    for(const xx of [-13.65,-12.9,-12.15])b.box('iron',xx,y+.52,front,.095,.92,.095);
    for(const z of [-52.65,-48.55,-44.45,-40.65]){
      s.box('stone',-13.76,y-.39,z,1.02,.26,.63);s.box('trim',-13.25,y-.24,z,1.85,.13,.48);
    }
    // Individual focal objects: all attached to side wall or behind the
    // scenic rail; no objects placed on the existing physical stair route.
    if(detail&&i===2){for(const z of [-52.7,-44.5]){b.box('darkWood',-13.87,y+1.38,z,.13,1.25,.96);b.box('brass',-13.76,y+1.38,z,.10,.70,.70,Math.PI/4);b.box('iron',-13.66,y+1.38,z,.07,.32,.32,Math.PI/4);}}
    else if(detail&&i===3){for(const z of [-52.7,-44.5]){b.box('teal',-13.82,y+1.35,z,.10,1.65,.94);b.box('brass',-13.75,y+1.36,z,.07,.54,.54,Math.PI/4);}}
    else if(detail&&i===4){for(const z of [-52.7,-44.5]){b.box('wood',-13.78,y+.94,z,.48,.11,1.65);for(const dz of [-.52,0,.52]){b.cylinder(dz?'green':'rust',-13.68,y+1.17,z+dz,.18,.30,.40,6);b.cylinder('brass',-13.68,y+1.42,z+dz,.15,.15,.11,6);}}}
    else if(detail&&i===5){for(const z of [-52.7,-44.5]){b.box('darkWood',-13.73,y+1.17,z,.65,2.25,2.20);for(const h of [.38,1.04,1.70]){b.box('wood',-13.31,y+h,z,.19,.085,2.16);for(let k=0;k<8;k++)b.box(['wine','teal','paper','green','rust'][k%5],-13.32,y+h+.20,z-.90+k*.25,.13,.33+(k%3)*.045,.20);}}}
    else if(detail&&i===6){for(const z of [-52.7,-44.5]){b.box('darkWood',-13.85,y+1.27,z,.12,1.6,1.15);for(let k=0;k<3;k++)b.box('brass',-13.74,y+1.0+k*.31,z,.07,.19,.19,Math.PI/4);}}
    else if(detail&&i===7){for(const z of [-52.7,-44.5]){b.box('blue',-13.82,y+1.45,z,.12,1.7,1.28);b.box('brass',-13.72,y+1.45,z,.08,.75,.055);b.box('brass',-13.70,y+1.45,z,.08,.055,.75);}}
  }
  // Warmer lamps on alternating pilasters. Actual lamp volumes, not lights.
  for(const z of detail?(i%2===0?[-52.65,-44.45]:[-48.55,-40.65]):[-48.55]){
    const x=side*(wallX-.65);b.box('iron',x,y+1.77,z,.35,.08,.34);g.box('amber',x,y+1.98,z,.25,.34,.25);b.cylinder('iron',x,y+2.22,z,.06,.37,.16,6);b.box('brass',x,y+1.58,z,.07,.28,.08);
  }
 }
}
function vault(s,b,g){
 const xs=Array.from({length:11},(_,i)=>-14.35+28.7*i/10),ys=xs.map(x=>roofBase+(apex-roofBase)*Math.sqrt(Math.max(0,1-(x/14.35)**2)));
 // Roof boards form a true curved sectional vault over the entire atrium.
 // Underlying ribs spring from both side-wall capitals.
 for(let i=0;i<xs.length-1;i++){
  const a=xs[i],c=xs[i+1],ya=ys[i],yc=ys[i+1],mid=(z0+z1)/2;
  b.box(i%2?'wood':'coffer',(a+c)/2,(ya+yc)/2,mid,Math.hypot(c-a,yc-ya)+.055,.26,z1-z0,0,Math.atan2(yc-ya,c-a));
  for(const z of [-56.65,-51.2,-45.8,-40.0]){s.beamXY(i===4||i===5?'trim':'stone',a,ya-.18,c,yc-.18,z,.36,.50);b.beamXY('honey',a,ya-.35,c,yc-.35,z,.095,.23);}
 }
 for(const x of [-10.4,-5.65,0,5.65,10.4]){
  const y=roofBase+(apex-roofBase)*Math.sqrt(1-(x/14.35)**2)-.20;
  b.box('honey',x,y,(z0+z1)/2,.24,.24,z1-z0);for(const z of [-51.2,-45.8])b.box('brass',x,y-.15,z,.31,.10,.44);
 }
 // One original suspended sun/star chandelier with emissive visual prisms;
 // keep the actual light budget unchanged. Position well above circulation.
 for(const z of [-51.2,-45.8]){
  b.box('brass',0,apex-.46,z,.82,.21,.79);
  g.box('amber',0,apex-.68,z,.34,.34,.34,0,Math.PI/4);
 }
 for(const z of [-50.8,-44.9]){b.box('iron',0,28.7,z,.10,4.6,.10);b.cylinder('brass',0,26.42,z,.24,.42,.23,8);g.cylinder('amber',0,26.20,z,.18,.32,.26,8);for(let i=0;i<8;i++){const a=i*Math.PI/4,next=a+Math.PI/4,x=Math.cos(a)*1.02,zz=z+Math.sin(a)*1.02,mx=Math.cos(next)*1.02,mz=z+Math.sin(next)*1.02;b.box('brass',(x+mx)/2,26.37,(zz+mz)/2,Math.hypot(mx-x,mz-zz)+.035,.14,.17,0,0,-Math.atan2(mz-zz,mx-x));if(i%2===0)b.box('brass',x*.5,26.42,z+(zz-z)*.5,1.02,.11,.12,0,0,-a);b.cylinder('brass',x,26.49,zz,.17,.24,.17,6);g.box('amber',x,26.24,zz,.19,.27,.19);}}
}
function front(s,b){
 // Front wall is a hinged cutaway by camera side. Large central arch into
 // the original hall, stern side bays, upper wall and vault springboards.
 const z=-39.68;
 for(const x of [-13.9,13.9]){s.box('stone',x,15.0,z,.90,22.7,.43);s.box('trim',x,26.0,z,1.18,.36,.66);}
 s.box('stone',0,24.43,z,27.4,3.5,.43);
 for(const x of [-11.6,11.6])s.box('shadow',x,15.7,z,4.25,14.5,.43);
 const left=-9.1,right=9.1,base=5.6,top=22.65;
 for(const side of [-1,1]){let q=[side*9.1,base];for(let i=1;i<=8;i++){const t=i/8,v=[side*9.1*Math.cos(t*Math.PI/2),base+(top-base)*Math.sin(t*Math.PI/2)];s.beamXY('stone',q[0],q[1],v[0],v[1],z,.56,.52);q=v;}}
 b.box('teal',0,24.20,z-.28,1.4,2.0,.10);b.box('brass',0,24.20,z-.35,.58,.58,.07,0,Math.PI/4);
}
function material(scene,name,glow=false){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.White();m.specularColor=Color3.Black();m.emissiveColor=glow?new Color3(.36,.29,.20):name.includes('pedra')?new Color3(.15,.12,.09):new Color3(.20,.15,.105);return m;}
export function atriumEnvelopeVisibility(player,camera,{active=false}={}){
 if(!player||!camera||![camera.x,camera.y,camera.z,player.z].every(Number.isFinite))return {west:false,east:false,roof:false,front:false};
 const near=active||player.z<=-37&&Math.abs(player.x)<=15;
 return {west:near&&camera.x>=-14.45,east:near&&camera.x<=14.45,roof:near&&camera.y<27.0,front:near&&camera.z<-39.95};
}
export function mountAtriumEnvelope(scene,parent,{normalMap=scene.getEngine().getCaps().standardDerivatives===true}={}){
 const root=new TransformNode('Átrio • envelope arquitetônico',scene);root.parent=parent;
 const stone=material(scene,'Átrio • pedra própria'),fittings=material(scene,'Átrio • madeira e ferragens'),glass=material(scene,'Átrio • vitrais acolhedores',true);
 const px=atriumMasonryPixels(),albedo=RawTexture.CreateRGBATexture(px.albedo,px.size,px.size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE),normal=RawTexture.CreateRGBATexture(px.normal,px.size,px.size,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 albedo.name='atrio-masonry-albedo-AO-local';normal.name='atrio-masonry-normal-local';for(const t of [albedo,normal]){t.wrapU=t.wrapV=Texture.WRAP_ADDRESSMODE;t.anisotropicFilteringLevel=2;}stone.diffuseTexture=albedo;if(normalMap){stone.bumpTexture=normal;stone.bumpTexture.level=.22;}
 const groups={};
 for(const key of ['west-near','east-near','west-far','east-far','roof','front']){
  const node=new TransformNode(`Átrio • ${key}`,scene);node.parent=root;const s=builder(scene,stone,`Átrio • ${key} cantaria`,{masonry:true}),b=builder(scene,fittings,`Átrio • ${key} ferragens`),g=builder(scene,glass,`Átrio • ${key} vitrais`);
  if(key.startsWith('west')||key.startsWith('east'))sideWing(s,b,g,key.startsWith('west')?-1:1,key.endsWith('near'));else if(key==='roof')vault(s,b,g);else front(s,b);
  const meshes=[s.finish(node),b.finish(node),g.finish(node)].filter(Boolean);node.setEnabled(false);groups[key]={node,meshes};
 }
 const wings=mountAtriumWingShells(root,name=>({s:builder(scene,stone,`${name} cantaria`,{masonry:true}),b:builder(scene,fittings,`${name} ferragens`),g:builder(scene,glass,`${name} vitrais`)}));
 let disposed=false,visibility={west:false,east:false,roof:false,front:false,lod:'far'};
 function updateView(player,camera,opts){if(disposed)return;wings.updateView(player,camera);const v=atriumEnvelopeVisibility(player,camera,opts),lod=opts?.active||player?.z<=-46?'near':'far';const next={...v,lod};for(const [key,g] of Object.entries(groups)){const on=key.includes('-')?v[key.split('-')[0]]&&key.endsWith(lod):v[key];if(g.node.isEnabled()!==on)g.node.setEnabled(on);}visibility=next;}
 function snapshot(){const meshes=Object.values(groups).flatMap(v=>v.meshes),active=meshes.filter(m=>m.isEnabled()),wing=wings.snapshot(),count=xs=>xs.reduce((t,m)=>t+m.getTotalIndices()/3,0),ownBytes=meshes.reduce((sum,m)=>sum+4*(m.getTotalIndices()+m.getVerticesDataKinds().reduce((n,k)=>n+m.getVerticesData(k).length,0)),0);return {visibility,levels:ATRIUM_ENVELOPE_LEVELS.length,batches:meshes.length+wing.batches,activeBatches:active.length+wing.activeBatches,triangles:count(meshes)+wing.triangles,activeTriangles:count(active)+wing.activeTriangles,textureCount:2,normalMapEnabled:!!stone.bumpTexture,lights:0,estimatedVertexIndexBytes:ownBytes+wing.estimatedVertexIndexBytes,centralEnvelope:{batches:meshes.length,activeBatches:active.length,triangles:count(meshes),activeTriangles:count(active),estimatedVertexIndexBytes:ownBytes},wings:wing};}
 function dispose(){if(disposed)return;disposed=true;wings.dispose();root.dispose(false,false);stone.diffuseTexture=null;stone.bumpTexture=null;for(const m of [stone,fittings,glass])m.dispose();albedo.dispose();normal.dispose();}
 return {root,masonryAlbedo:albedo,updateView,snapshot,dispose};
}
