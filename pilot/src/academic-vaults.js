import {AERIAL_PORTALS,aerialPortalWallSegments,cutAerialPortals} from "./aerial-bridge-geometry.js";
import {atelierWallParts} from "./atelier-wall-art.js";
import {addCoves} from "./vault-coves.js";
import {fanlight} from "./academic-fanlights.js";
import {Camera,Color3,Mesh,StandardMaterial,VertexData} from "@babylonjs/core";

// Upper masonry follows the authoritative segments, including door gaps.
// The floor and collision map remain owned by academicPlan.
const dedicated=new Set(["laboratorio_de_pocoes","sala_de_magia_i","sala_de_pratica_supervisionada"]);
const openAir=/^(patio_|terraco_|mirante_|jardim_|circuito_|ponte_)/;
const stone="#667784",slate="#283946",oak="#573a2b",gold="#cc9a53";
const top=6.2;
// Pick a bright existing ashlar texel for untextured pigment/wood vertices.
// A 3x3 minimum avoids selecting a single speck that would darken under
// bilinear filtering; nothing is written into the shared texture.
export function vaultNeutralUV(pixels,size){
 let best=-1,bx=1,by=1;
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
  let min=255,sum=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const v=pixels[((y+j)*size+x+i)*4];min=Math.min(min,v);sum+=v;}
  const value=min+sum/9000;
  if(value>best){best=value;bx=x;by=y;}
 }
 return [(bx+.5)/size,(by+.5)/size];
}
export function vaultGeometry(plan,neutralUV=[.5,.5]){
  const unit=VertexData.CreateBox({size:1}),data=new VertexData();
  const pos=[],norm=[],colors=[],idx=[],uv=[];
  const padUV=()=>{while(uv.length<pos.length/3*2)uv.push(...neutralUV);};
  function block(x,y,z,w,h,d,color,angle=0,yaw=0,faceOnly=false){
    padUV();
    const base=pos.length/3,c=Color3.FromHexString(color),cs=Math.cos(angle),sn=Math.sin(angle),cy=Math.cos(yaw),sy=Math.sin(yaw);
    for(let i=0;i<unit.positions.length;i+=3){
      const dx=w*unit.positions[i],dy=h*unit.positions[i+1];
      const lx=cs*dx-sn*dy,lz=d*unit.positions[i+2];pos.push(x+cy*lx+sy*lz,y+sn*dx+cs*dy,z-sy*lx+cy*lz);
      const [nx,ny,nz]=unit.normals.slice(i,i+3);
      const lxN=cs*nx-sn*ny;norm.push(cy*lxN+sy*nz,sn*nx+cs*ny,-sy*lxN+cy*nz);
      // The same physical scale as the lower ashlar. Frames, paintings,
      // wood and stained glass sample only the high neutral texel.
      if(color===stone){const j=pos.length-3,ax=Math.abs(norm[j]),ay=Math.abs(norm[j+1]),az=Math.abs(norm[j+2]);
        uv.push((ax>ay&&ax>az?pos[j+2]:pos[j])*.62,(ay>=ax&&ay>=az?pos[j+2]:pos[j+1])*.62);
      }else uv.push(...neutralUV);
      const shade=.8+.32*unit.positions[i+1];
      colors.push(c.r*shade,c.g*shade,c.b*shade,1);
    }
    for(let k=0;k<unit.indices.length;k+=3){const face=unit.indices.slice(k,k+3);if(faceOnly&&!face.every(i=>unit.normals[i*3+2]>.99))continue;for(const i of face)idx.push(base+i);}
  }
  const mezz=plan.id==="academic-library-mezzanine";
  const bridgePortals=plan.aerialPortals??(plan.aerialBridgeOpen?[{...AERIAL_PORTALS[plan.id],open:true}]:[]);
  for(const {x,z,w,d,h} of cutAerialPortals(plan.walls,bridgePortals.filter(g=>g.open))){
    if(mezz&&z===plan.rooms[0].minZ)continue;
    block(x,(top+h)/2,z,w-.025,top-h,d-.025,stone);
    block(x,top-.31,z,w+.1,.24,d+.1,slate);
    block(x,top-.47,z,w+.13,.05,d+.13,gold);
  }
  for(const g of bridgePortals.filter(g=>g.open)){block(g.x,(top+3.16)/2,g.z,.31,top-3.16,g.halfWidth*2,stone);}
  for(const door of plan.doors){
    const side=door.axis==="x",span=door.width+.08;
    block(door.x,5,door.z,side?.32:span,2.4,side?span:.32,stone);
    block(door.x,3.84,door.z,side?.48:span,.14,side?span:.48,oak);
    if(door.locked)block(door.x,1.9,door.z,side?.21:span,3.8,side?span:.21,oak);
  }
  const end=plan.walkable[0].minZ+.85;
  block(0,top, (end+7.75)/2,8.1,.26,7.95-end,slate);
  for(let z=6.8;z>end;z-=3.3){
    block(0,5.78,z,7.85,.31,.32,oak);
    block(0,5.56,z,.56,.16,.51,gold);
    block(0,5.41,z,.32,.18,.32,"#ffd491");
    for(const sign of [-1,1])block(sign*3.23,5.19,z,1.66,.2,.23,oak,-sign*.8);
  }
  for(const r of plan.rooms){
    // Locked rooms keep their ceiling in near view; only an unlocked
    // dedicated room is skipped, because its own envelope draws the roof.
    if(dedicated.has(r.id)&&!r.locked)continue;
    if(openAir.test(r.id)){
      if(r.kind==="training"&&!r.locked){
        for(const offset of [-.32,-.16,0,.16,.32]){
          const px=(r.minX+r.maxX)/2+offset*(r.maxX-r.minX);
          fanlight({pos,norm,colors,idx},px,4.43,r.minZ+.26,1.18,["377f90","a14056","f5ba76"]);
          block(px,3.04,r.minZ+.25,2.88,.15,.45,gold);
        }
      }
      continue;
    }
    const w=r.maxX-r.minX,d=r.maxZ-r.minZ,x=(r.maxX+r.minX)/2,z=(r.minZ+r.maxZ)/2;
    if(r.kind==="detention"){
      // Humble manual workroom: full upper walls, roof and plain timber
      // beams; no duplicative ornate fanlights/coves from lecture halls.
      block(x,top+.1,z,w+.1,.25,d+.1,slate);
      for(const offset of [-.28,.28])block(x,top-.24,z+d*offset,w,.42,.29,oak);
      continue;
    }
    if(r.locked){
      // Ceiling slab and beams only: the ornate interior vault work stays
      // out of a room the player cannot enter (and out of the tri budget).
      const high=r.monumental?10.6:top;
      if(high>top)for(const sign of [-1,1]){
        block(x+sign*w/2,(high+top)/2,z,.31,high-top,d,stone);
        block(x,(high+top)/2,z+sign*d/2,w,high-top,.31,stone);
      }
      block(x,high+.1,z,w+.1,.25,d+.1,slate);
      const bays=Math.ceil(d/5);
      for(let i=0;i<bays;i++)block(x,high-.22,r.minZ+(i+.5)*d/bays,w,.4,.29,oak);
      continue;
    }
    for(const composition of atelierWallParts(r).filter(g=>g.range==="upper")){
      for(const a of composition.parts)block(a.x,a.y,a.z,a.w,a.h,a.d,a.hex,a.rz,a.ry,a.shape==="face");
    }
    const library=["library","archive","mezzanine"].includes(r.kind);
    const banquet=r.kind==="banquet",celestial=["observatory","clock","runes"].includes(r.kind);
    const high=r.monumental?10.6:top;
    const rib=library||banquet?oak:celestial?gold:slate;
    addCoves({pos,norm,colors,idx},r,high,library?[.57,.36,.24]:celestial?[.22,.27,.51]:
      banquet?[.47,.19,.23]:r.kind==="health"?[.43,.68,.65]:[.4,.49,.59]);
    if(high>top){
      for(const sign of [-1,1]){
        block(x+sign*w/2,(high+top)/2,z,.31,high-top,d,stone);
        block(x,(high+top)/2,z+sign*d/2,w,high-top,.31,stone);
      }
    }
    block(x,high+.1,z,w+.1,.25,d+.1,celestial?"#172843":library?"#69472f":"#596474");
    const glass=library?["9b4052","367e83","c78748"]:celestial?["575797","3c9da4","edbe75"]:
      banquet?["335575","b15a52","cf984d"]:r.kind==="health"?["91d6c1","6693ac","efe3be"]:
      ["356d85","9c4558","68aa9d","ce984b"];
    const radius=high>top?1.62:1.04;
    const center=high>top?7.65:4.47;
    for(const offset of (r.wide?[-.29,0,.29]:[-.21,.21])){
      const px=x+w*offset;
      fanlight({pos,norm,colors,idx},px,center,r.minZ+.21,radius,glass);
      block(px,center-radius*1.14,r.minZ+.29,2.35*radius,.14,.42,oak);
    }
    const bays=Math.ceil(d/(library?4:5));
    for(let i=0;i<bays;i++){
      const zz=r.minZ+(i+.5)*d/bays;
      block(x,high-.22,zz,w,.4,.29,rib);
      for(const sign of [-1,1]){
        const edge=x+sign*w/2;
        block(edge-sign*.14,high-.98,zz,.32,2,.43,rib);
        block(edge-sign*1.01,high-1.1,zz,2.52,.23,.25,rib,-sign*.78);
        block(edge-sign*.15,high-2,zz,.39,.12,.5,gold);
        if(banquet){
          block(edge-sign*.43,high-3.18,zz,.09,3.24,1.38,i%2?"#893949":"#18555a");
          block(edge-sign*.43,high-4.7,zz,.12,.1,1.4,gold);
        }
      }
      if(celestial)block(x,high-.51,zz,.48,.48,.16,gold,Math.PI/4);
      if(library){
        for(const sign of [-1,1])block(x+sign*w*.28,high-.36,zz,.23,.35,d/bays,oak);
      }
    }
  }
  padUV();
  Object.assign(data,{positions:pos,normals:norm,colors,indices:idx,uvs:uv});
  return data;
}

export function mountAcademicVaults(scene,parent,plan,{texture=null,neutralUV=[.5,.5]}={}){
  if(plan.id==="academic-basement")return null;
  const custom=plan.rooms.filter(r=>dedicated.has(r.id)&&!r.locked);
  const inside=(r,p)=>p&&p.x>r.minX+.05&&p.x<r.maxX-.05&&p.z>r.minZ+.05&&p.z<r.maxZ-.05;
  let mesh=null;
  const disposeMesh=()=>{if(!mesh)return;if(mesh.material)mesh.material.diffuseTexture=null;mesh.dispose(false,true);mesh=null;};
  return {
    update(camera){
      const active=camera?.mode===Camera.PERSPECTIVE_CAMERA&&camera.radius<=5.8&&
        !custom.some(r=>inside(r,camera.target)&&inside(r,camera.position));
      if(!active){
        disposeMesh();
        return;
      }
      if(!mesh){
        mesh=new Mesh(plan.id+" • abóbadas e cornijas",scene);
        vaultGeometry(plan,neutralUV).applyToMesh(mesh);
        mesh.parent=parent;
        mesh.isPickable=false;
        const mat=new StandardMaterial(mesh.name,scene);
        mat.specularColor=Color3.Black();
        mat.maxSimultaneousLights=3;mat.diffuseTexture=texture;
        mesh.material=mat;
      }

    },
    dispose(){disposeMesh();}
  };
}
