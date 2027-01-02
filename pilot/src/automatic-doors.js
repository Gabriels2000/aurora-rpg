// Local hinged doors; static navigation describes the opening and this state
// handles proximity and the moving leaf. No timers, audio or physics engine.
import {Mesh, MeshBuilder, TransformNode} from "@babylonjs/core";

export const AUTO_DOOR=Object.freeze({openDistance:2.9,closeDistance:4.2,speed:4.2,halfWidth:1.45,leafLength:1.40,clearFraction:.88});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(door,p)=>Math.hypot(p.x-door.x,p.z-door.z);
const threshold=(door,p)=>Math.abs(p.x-door.x)<.55&&Math.abs(p.z-door.z)<AUTO_DOOR.halfWidth+.34;
const sweep=(door,p)=>Math.abs(p.x-door.x)<AUTO_DOOR.leafLength+.45&&Math.abs(p.z-door.z)<AUTO_DOOR.halfWidth+.45;
export function newDoorState(){return {fraction:0,requested:false};}
export function advanceDoor(door,state,player,allowed,dt){
  const near=distance(door,player);
  const permitted=allowed===true;
  const requested=permitted&&(near<AUTO_DOOR.openDistance||(state.requested&&near<AUTO_DOOR.closeDistance)||sweep(door,player));
  let fraction=clamp(state.fraction+(requested?1:-1)*AUTO_DOOR.speed*clamp(Number(dt)||0,0,.10),0,1);
  // Loading a legacy save in the threshold must never imprison the player.
  // For a public/authorized door, clear the sweep immediately if necessary.
  if(requested&&threshold(door,player))fraction=1;
  // A revoked permission cannot admit someone from outside, but the leaf
  // must not physically close on a person already standing in its threshold.
  if(!permitted&&state.fraction>0&&threshold(door,player))fraction=1;
  return {fraction,requested};
}
function pointSegmentDistance(p,a,b){
  const dx=b.x-a.x,dz=b.z-a.z,n=dx*dx+dz*dz;
  const q=n?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/n,0,1):0;
  return Math.hypot(p.x-a.x-q*dx,p.z-a.z-q*dz);
}
function hitsLeaf(door,state,p){
  const angle=state.fraction*Math.PI/2;
  return [-1,1].some(sign=>{
    const a={x:door.x,z:door.z+sign*AUTO_DOOR.halfWidth};
    const b={x:a.x+door.side*AUTO_DOOR.leafLength*Math.sin(angle),z:a.z-sign*AUTO_DOOR.leafLength*Math.cos(angle)};
    return pointSegmentDistance(p,a,b)<.41;
  });
}
export function doorBlocks(door,state,next,current={x:Infinity,z:Infinity},allowed=true){
  if(!allowed)return threshold(door,next)&&!threshold(door,current);
  if(state.fraction<AUTO_DOOR.clearFraction)
    return threshold(door,next)&&!threshold(door,current);
  // A player found in the sweep after reloading or turning can move out.
  // Never freeze a player already alongside the open leaf.
  return hitsLeaf(door,state,next)&&!hitsLeaf(door,state,current);
}

export function mountAutomaticWingDoors(scene,parent,rooms,{wood,trim,authorize=d=>!d.permission}={}){
  const root=new TransformNode("Portas automáticas • salas do térreo",scene);
  root.parent=parent;
  const entries=rooms.map(room=>{
    const door={id:"door-"+room.id,label:room.label,x:room.side*23.85,z:room.z,side:room.side,permission:room.permission??null};
    const leaves=[-1,1].map(sign=>{
      const pivot=new TransformNode(door.id+" • dobradiça "+sign,scene);
      pivot.position.set(door.x,0,door.z+sign*AUTO_DOOR.halfWidth);pivot.parent=root;
      const make=(name,x,y,z,width,height,depth)=>{
        const m=MeshBuilder.CreateBox(name,{width,height,depth},scene);m.position.set(x,y,z);return m;
      };
      const middle=-sign*AUTO_DOOR.leafLength/2;
      const panels=[
        make("folha",0,1.37,middle,.13,2.74,AUTO_DOOR.leafLength-.04),
        ...[.25,1.37,2.50].map(y=>make("travessa",0,y,middle,.18,.11,AUTO_DOOR.leafLength-.09))
      ];
      const ornaments=[
        make("filete",.085,1.36,middle,.035,2.3,.045),
        make("maçaneta",.13,1.15,-sign*(AUTO_DOOR.leafLength-.17),.14,.09,.12),
        make("maçaneta reversa",-.13,1.15,-sign*(AUTO_DOOR.leafLength-.17),.14,.09,.12)
      ];
      for(const [parts,mat,name] of [[panels,wood,"madeira"],[ornaments,trim,"ferragens"]]){
        const batch=Mesh.MergeMeshes(parts,true,true);batch.name=door.id+" • "+name;batch.material=mat;batch.parent=pivot;batch.isPickable=false;
      }
      return {pivot,sign};
    });
    return {door,leaves,state:newDoorState()};
  });
  let previous=null,disposed=false;
  function update(player,now){
    if(disposed)return;
    const dt=previous===null?0:Math.max(0,now-previous);previous=now;
    for(const e of entries){
      e.state=advanceDoor(e.door,e.state,player,authorize(e.door),dt);
      for(const leaf of e.leaves)leaf.pivot.rotation.y=-leaf.sign*e.door.side*e.state.fraction*Math.PI/2;
    }
  }
  return {root,update,blocked(x,z,current){
    if(disposed)return false;
    const next={x,z};
    return entries.some(e=>doorBlocks(e.door,e.state,next,current,authorize(e.door)));
  },snapshot:()=>entries.map(e=>({id:e.door.id,x:e.door.x,z:e.door.z,permission:e.door.permission,...e.state})),
  dispose(){if(disposed)return;disposed=true;root.dispose(false,false);}};
}
