// Portraits on every face of the stair well, plus a spiral and a near-vertical
// flight. Scenic only: no light, no texture, no collision, no new walk route.
import {Color3,Mesh,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";

const FRAME=[.62,.46,.22],IVORY=[.88,.78,.66];
const PAINTS=[[.42,.16,.24],[.18,.40,.46],[.22,.28,.46],[.30,.40,.28],[.55,.32,.22],[.36,.22,.40]];
const ROWS=[2.55,7.15,11.75,16.35,21.15];

function bucket(){return {p:[],c:[],i:[]};}
function addBox(dst,cx,cy,cz,w,h,d,rgb){
  const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2,base=dst.p.length/3;
  dst.p.push(
    x0,y0,z1, x1,y0,z1, x1,y1,z1, x0,y1,z1,
    x0,y0,z0, x0,y1,z0, x1,y1,z0, x1,y0,z0,
    x0,y1,z0, x0,y1,z1, x1,y1,z1, x1,y1,z0,
    x0,y0,z1, x0,y0,z0, x1,y0,z0, x1,y0,z1,
    x1,y0,z1, x1,y0,z0, x1,y1,z0, x1,y1,z1,
    x0,y0,z0, x0,y0,z1, x0,y1,z1, x0,y1,z0
  );
  for(let n=0;n<24;n++)dst.c.push(rgb[0],rgb[1],rgb[2],1);
  for(const f of [[0,1,2,0,2,3],[4,5,6,4,6,7],[8,9,10,8,10,11],[12,13,14,12,14,15],[16,17,18,16,18,19],[20,21,22,20,22,23]])
    dst.i.push(base+f[0],base+f[1],base+f[2],base+f[3],base+f[4],base+f[5]);
}
function portrait(dst,axis,sign,x,y,z,paint){
  const w=.92,h=1.28,t=.045;
  const face=[paint[0]*.42,paint[1]*.4,paint[2]*.42];
  if(axis==="x"){
    const cx=x+sign*.03;
    addBox(dst,cx,y,z,t,h*.86,w*.82,paint);
    addBox(dst,cx+sign*.02,y-h*.08,z,t*.5,h*.34,w*.26,face);
    addBox(dst,cx+sign*.025,y+h*.22,z,t*.4,h*.16,w*.16,IVORY);
    addBox(dst,x,y+h/2,z,.07,.055,w,FRAME);addBox(dst,x,y-h/2,z,.07,.055,w,FRAME);
    addBox(dst,x,y,z-w/2,.07,h,.05,FRAME);addBox(dst,x,y,z+w/2,.07,h,.05,FRAME);
  }else{
    const cz=z+sign*.03;
    addBox(dst,x,y,cz,w*.82,h*.86,t,paint);
    addBox(dst,x,y-h*.08,cz+sign*.02,w*.26,h*.34,t*.5,face);
    addBox(dst,x,y+h*.22,cz+sign*.025,w*.16,h*.16,t*.4,IVORY);
    addBox(dst,x,y+h/2,z,w,.055,.07,FRAME);addBox(dst,x,y-h/2,z,w,.055,.07,FRAME);
    addBox(dst,x-w/2,y,z,.05,h,.07,FRAME);addBox(dst,x+w/2,y,z,.05,h,.07,FRAME);
  }
}
function finish(scene,name,parent,dst,material){
  const normals=[];VertexData.ComputeNormals(dst.p,dst.i,normals);
  const mesh=new Mesh(name,scene),data=new VertexData();
  data.positions=dst.p;data.indices=dst.i;data.normals=normals;data.colors=dst.c;
  data.applyToMesh(mesh,true);
  mesh.parent=parent;mesh.material=material;mesh.useVertexColors=true;mesh.isPickable=false;mesh.checkCollisions=false;
  return mesh;
}

export function mountStairwellGallery(scene,parent){
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches===true;
  const root=new TransformNode("Átrio • galeria de quadros",scene);
  root.parent=parent;
  const material=new StandardMaterial("Átrio • quadros do vão",scene);
  material.diffuseColor=Color3.Black();material.specularColor=Color3.Black();material.emissiveColor=Color3.White();
  material.disableLighting=true;material.backFaceCulling=false;
  const wall=bucket();
  let n=0;
  const paint=()=>PAINTS[n++%PAINTS.length];
  for(const y of ROWS){
    for(const z of [-55.7,-54.05,-52.4,-50.75]){portrait(wall,"x",1,-13.15,y,z,paint());portrait(wall,"x",-1,13.35,y,z,paint());}
    for(const x of [-11.2,-7.4,-3.6,3.6,7.4,11.2]){portrait(wall,"z",-1,x,y,-56.55,paint());portrait(wall,"z",1,x,y,-48.72,paint());}
  }
  const stairs=bucket();
  const cx=-2.15,cz=-52.35;
  for(let i=0;i<30;i++){
    const a=i*.62,y=1.7+i*.68;
    if(y>23.6)break;
    addBox(stairs,cx+Math.cos(a)*1.42,y,cz+Math.sin(a)*1.05,.78,.1,.4,i%2?[.62,.58,.52]:[.5,.46,.4]);
  }
  addBox(stairs,cx,12.2,cz,.28,21.2,.28,[.42,.4,.38]);
  for(let i=0;i<22;i++)addBox(stairs,6.35,1.8+i*.92,-55.35,.7,.1,.22,[.55,.5,.44]);
  addBox(stairs,6.85,12,-55.35,.08,20.4,.08,[.48,.4,.28]);
  const shell=finish(scene,"Átrio • quadros nas quatro faces",root,wall,material);
  const flights=finish(scene,"Átrio • caracol e lance vertical",root,stairs,material);
  const awake=[];
  const awakeAt=[{x:-13.15,y:4.85,z:-51.15,axis:"x",sign:1},{x:13.35,y:9.45,z:-53.2,axis:"x",sign:-1},{x:-7.4,y:14.05,z:-56.55,axis:"z",sign:-1},{x:7.4,y:18.75,z:-48.72,axis:"z",sign:1},{x:-3.6,y:9.45,z:-48.72,axis:"z",sign:1},{x:3.6,y:4.85,z:-56.55,axis:"z",sign:-1}];
  for(const spec of awakeAt){
    const pivot=new TransformNode("Átrio • quadro desperto",scene);
    pivot.parent=root;pivot.position.set(spec.x,spec.y,spec.axis==="x"?spec.z:spec.z);
    const local=bucket();
    portrait(local,spec.axis,spec.sign,0,0,0,paint());
    const mesh=finish(scene,"Átrio • quadro que olha",pivot,local,material);
    mesh.position.set(0,0,0);
    awake.push({pivot,phase:awake.length*.9});
  }
  const dropDefault=()=>{const def=scene.getMaterialByName("default material");if(def&&scene.meshes.every(m=>m.material!==def))def.dispose();};
  dropDefault();
  root.setEnabled(false);
  return {
    setEnabled(on){root.setEnabled(on);},
    update(now){
      if(!root.isEnabled()||reduced||!Number.isFinite(now))return;
      for(const a of awake)a.pivot.rotation.y=Math.sin(now*.45+a.phase)*.14;
    },
    dispose(){material.dispose();dropDefault();}
  };
}
