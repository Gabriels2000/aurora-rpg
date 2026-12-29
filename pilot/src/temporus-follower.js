// Single original visual companion. No acquisition, powers, inventory or story mutations.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";
export const TEMPORUS_ID="coelho_temporus";
export const TEMPORUS_NAME="Coelho Temporus";
const activeByScene=new WeakMap();
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y??0)&&Number.isFinite(p.z);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angleDelta=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const COLLISION_RADIUS=.24, FOLLOW_DISTANCE=1.35, MAX_STEP=.18, CULL_PLAYER_DISTANCE=7.5, DEFAULT_CAMERA_CULL=36;

// Geometry is assembled from our own proportions, then merged into three batches.
// A compact ground-level body, raised muzzle, long canted ears and hind paws are
// modeled in +Z facing coordinates. No imported model, texture, or audio asset.
function buildRabbit(scene,parent){
  const root=new TransformNode(TEMPORUS_ID+"-model",scene);root.parent=parent;
  const groups=new Map();
  function material(name,hex){
    const m=new StandardMaterial(TEMPORUS_ID+"-"+name,scene);
    m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.08,.08,.08);m.specularPower=24;
    groups.set(m,[]);return m;
  }
  const fur=material("fur","#f4f2eb"),rose=material("ear","#dca9ab"),dark=material("eyes","#30313d");
  // Maintain a soft white silhouette in dim mobile lighting without a new light.
  fur.emissiveColor=new Color3(.10,.095,.085);rose.emissiveColor=new Color3(.075,.038,.040);
  function oval(m,name,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,segments=5){
    const mesh=MeshBuilder.CreateSphere(name,{diameter:1,segments},scene);
    mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.rotation.set(rx,ry,rz);mesh.material=m;
    groups.get(m).push(mesh);
  }
  // Rounded haunch and tapered chest, joined by a narrow neck.
  oval(fur,"haunch",0,.285,-.11,.48,.47,.57);
  oval(fur,"chest",0,.29,.13,.39,.38,.44);
  oval(fur,"neck",0,.39,.24,.28,.29,.28,-.12);
  oval(fur,"head",0,.485,.34,.34,.35,.34,-.08);
  oval(fur,"muzzle",0,.414,.478,.21,.18,.16);
  for(const side of [-1,1]){
    oval(fur,"cheek",side*.082,.435,.451,.17,.17,.18);
    oval(fur,"hind-leg",side*.15,.175,-.17,.22,.26,.29,0,side*.10,0,4);
    oval(fur,"hind-paw",side*.158,.078,-.18,.19,.14,.34,-.035,side*.18,0,4);
    oval(fur,"front-leg",side*.111,.145,.21,.135,.22,.19,-.12,0,0,4);
    oval(fur,"front-paw",side*.112,.065,.25,.12,.115,.23,-.08,0,0,4);
    // Ears tilt away from one another: pink panels sit on the forward side.
    const y=side===-1?.801:.775, z=side===-1?.305:.315, tilt=-side*.20;
    oval(fur,"ear",side*.116,y,z,.13,.50,.105,-.10,0,tilt);
    oval(rose,"ear-inner",side*.122,y+.008,z+.042,.072,.39,.027,-.10,0,tilt);
    oval(dark,"eye",side*.143,.518,.414,.055,.073,.055);
    oval(fur,"eye-highlight",side*.152,.536,.43,.018,.02,.014,0,0,0,5);
  }
  oval(fur,"cotton-tail",0,.245,-.385,.20,.20,.20);
  oval(dark,"nose",0,.443,.548,.063,.038,.041,0,0,0,6);
  const batches=[];
  for(const [m,parts] of groups){
    const batch=Mesh.MergeMeshes(parts,true,true);
    if(!batch)throw new Error("Falha ao construir o único modelo leve do Coelho Temporus");
    batch.name=TEMPORUS_ID+"-"+m.name.split("-").at(-1);batch.parent=root;
    batch.isPickable=false;batch.checkCollisions=false;batch.receiveShadows=false;
    m.freeze();batches.push(batch);
  }
  return {root,batches,materials:[...groups.keys()]};
}

/**
 * Instantiate only after the game's explicit canonical unlock/permission.
 * isBlocked(x,z) is the current sector's existing collision probe; it must be
 * supplied for every live update and explicit scene reset. The companion has
 * no player collision body, never opens passages and never mutates game state.
 */
export function createTemporusFollower(scene,{cameraCullDistance=DEFAULT_CAMERA_CULL}={}){
  if(!scene)throw new TypeError("A scene is required");
  if(!Number.isFinite(cameraCullDistance)||cameraCullDistance<=0)throw new TypeError("Invalid culling distance");
  if(activeByScene.has(scene))throw new Error("Apenas um Coelho Temporus pode existir nesta cena.");
  const root=new TransformNode(TEMPORUS_ID,scene);
  const model=buildRabbit(scene,root);
  let enabled=false,positioned=false,culled=true,disposed=false,hopClock=0,idleClock=0,motionBlend=0,disposeObserver=null;
  root.setEnabled(false);
  function resetPose(){hopClock=0;idleClock=0;motionBlend=0;model.root.position.y=0;model.root.rotation.set(0,0,0);model.root.scaling.set(1,1,1);}
  function facePlayer(player,elapsed){if(dist(root.position,player)>.18){const facing=Math.atan2(player.x-root.position.x,player.z-root.position.z);root.rotation.y+=angleDelta(facing,root.rotation.y)*(1-Math.exp(-elapsed*4.5));}}
  function visible(){return enabled&&positioned&&!culled&&!disposed;}
  function applyVisibility(){if(!disposed&&root.isEnabled()!==visible())root.setEnabled(visible());}
  function isSafe(x,z,isBlocked){
    if(typeof isBlocked!=="function"||!Number.isFinite(x)||!Number.isFinite(z))return false;
    // Test the visual body footprint; never advance through a wall or narrow seam.
    for(const [dx,dz] of [[0,0],[COLLISION_RADIUS,0],[-COLLISION_RADIUS,0],[0,COLLISION_RADIUS],[0,-COLLISION_RADIUS],[.17,.17],[-.17,.17],[.17,-.17],[-.17,-.17]]){
      if(isBlocked(x+dx,z+dz))return false;
    }
    return true;
  }
  function clearSegment(x,z,nx,nz,isBlocked){
    const steps=Math.max(1,Math.ceil(Math.hypot(nx-x,nz-z)/MAX_STEP));
    for(let i=1;i<=steps;i++)if(!isSafe(x+(nx-x)*i/steps,z+(nz-z)*i/steps,isBlocked))return false;
    return true;
  }
  function chooseFollowTarget(player,yaw,isBlocked){
    const angles=[0,.62,-.62,1.3,-1.3,2.15,-2.15,Math.PI];
    for(const radius of [FOLLOW_DISTANCE,1.05,.85])for(const turn of angles){
      const x=player.x-Math.sin(yaw+turn)*radius,z=player.z-Math.cos(yaw+turn)*radius;
      if(isSafe(x,z,isBlocked))return {x,z};
    }
    return null;
  }
  function reset({playerPosition,playerYaw=0,isBlocked,heightAt}={}){
    if(disposed)return false;
    positioned=false;culled=true;resetPose();
    if(validPoint(playerPosition)&&Number.isFinite(playerYaw)){
      const candidate=chooseFollowTarget(playerPosition,playerYaw,isBlocked);
      if(candidate){
        root.position.set(candidate.x,typeof heightAt==="function"?heightAt(candidate.x,candidate.z):playerPosition.y??0,candidate.z);
        root.rotation.y=playerYaw;positioned=true;culled=false;
      }
    }
    applyVisibility();return positioned;
  }
  function placeEncounter({position,isBlocked}={}){
    if(disposed||!validPoint(position)||!isSafe(position.x,position.z,isBlocked))return false;
    root.position.set(position.x,position.y??0,position.z);root.rotation.y=.45;positioned=true;culled=false;resetPose();applyVisibility();return true;
  }
  function updateEncounter({dt,playerPosition,cameraPosition}={}){
    if(disposed||!enabled||!positioned||!validPoint(playerPosition))return false;
    const elapsed=clamp(Number.isFinite(dt)?dt:0,0,.05);idleClock+=elapsed;
    if(dist(root.position,playerPosition)<3)facePlayer(playerPosition,elapsed);
    model.root.scaling.y=1+.012*Math.sin(idleClock*3);
    model.root.rotation.x=.018*Math.sin(idleClock*2.4);
    const cameraFar=validPoint(cameraPosition)&&Math.hypot(root.position.x-cameraPosition.x,root.position.y-(cameraPosition.y??0),root.position.z-cameraPosition.z)>cameraCullDistance;
    culled=cameraFar||dist(root.position,playerPosition)>10;applyVisibility();return visible();
  }
  function setEnabled(value){if(disposed)return;enabled=Boolean(value);applyVisibility();}
  function update({dt,playerPosition,playerYaw=0,cameraPosition,isBlocked,heightAt}={}){
    if(disposed||!enabled)return false;
    if(!validPoint(playerPosition)||!Number.isFinite(playerYaw)||typeof isBlocked!=="function"){
      culled=true;applyVisibility();return false;
    }
    if(!positioned&&!reset({playerPosition,playerYaw,isBlocked,heightAt}))return false;
    const elapsed=clamp(Number.isFinite(dt)?dt:0,0,.05);
    let moved=0;
    // Do not teleport across a room. Explicit reset() belongs to an authorized
    // sector transition; ordinary updates steer locally around obstacles.
    const desired=chooseFollowTarget(playerPosition,playerYaw,isBlocked);
    const groundSafe=isSafe(root.position.x,root.position.z,isBlocked);
    if(!groundSafe){culled=true;applyVisibility();return false;}
    if(desired&&elapsed>0&&dist(root.position,desired)>.22){
      const direction=Math.atan2(desired.x-root.position.x,desired.z-root.position.z);
      const speed=clamp(dist(root.position,playerPosition)*2.8,1.1,6.1);
      const step=Math.min(speed*elapsed,dist(root.position,desired));
      for(const offset of [0,.50,-.50,1.05,-1.05,1.55,-1.55]){
        const angle=direction+offset,nx=root.position.x+Math.sin(angle)*step,nz=root.position.z+Math.cos(angle)*step;
        if(dist({x:nx,z:nz},playerPosition)<.62)continue;
        if(!clearSegment(root.position.x,root.position.z,nx,nz,isBlocked))continue;
        if(dist({x:nx,z:nz},desired)>dist(root.position,desired)+1e-5)continue;
        moved=Math.hypot(nx-root.position.x,nz-root.position.z);
        root.position.x=nx;root.position.z=nz;root.rotation.y+=angleDelta(angle,root.rotation.y)*Math.min(1,elapsed*15);break;
      }
    }
    // A land-based hop: the body returns to the floor at the end of every stride.
    root.position.y=typeof heightAt==="function"?heightAt(root.position.x,root.position.z):playerPosition.y??0;
    if(moved>1e-5){
      hopClock+=elapsed*(3.0+Math.min(2,moved/Math.max(.001,elapsed)*.25));
      motionBlend+=(1-motionBlend)*(1-Math.exp(-elapsed*14));
      model.root.position.y=.17*Math.abs(Math.sin(Math.PI*hopClock))*motionBlend;
      model.root.rotation.x=.10*Math.sin(2*Math.PI*hopClock);
    }else{
      idleClock+=elapsed;motionBlend*=Math.exp(-elapsed*12);if(motionBlend<.05)hopClock=0;
      if(dist(root.position,playerPosition)<3)facePlayer(playerPosition,elapsed);
      model.root.position.y*=Math.max(0,1-elapsed*22);
      model.root.rotation.x*=Math.max(0,1-elapsed*20);
    }
    model.root.scaling.y=1-.025*Math.cos(2*Math.PI*hopClock)*motionBlend+.008*Math.sin(idleClock*3)*(1-motionBlend);
    model.root.scaling.z=1+.017*Math.cos(2*Math.PI*hopClock)*motionBlend;
    const cameraFar=validPoint(cameraPosition)&&Math.hypot(root.position.x-cameraPosition.x,root.position.y-(cameraPosition.y??0),root.position.z-cameraPosition.z)>cameraCullDistance;
    culled=cameraFar||dist(root.position,playerPosition)>CULL_PLAYER_DISTANCE;
    applyVisibility();return visible();
  }
  function getStatus(){return {id:TEMPORUS_ID,enabled,positioned,culled,visible:visible(),disposed,position:{x:root.position.x,y:root.position.y,z:root.position.z},animation:{yaw:root.rotation.y,hop:model.root.position.y,blend:motionBlend},batches:disposed?0:model.batches.length,triangles:disposed?0:model.batches.reduce((n,m)=>n+(m.getTotalIndices?.()??0)/3,0)};}
  function dispose(){
    if(disposed)return {disposed:true,remainingChildren:0};
    const rootChildrenBefore=root.getChildMeshes(false).length;
    disposed=true;enabled=false;positioned=false;culled=true;root.dispose(false,false);
    for(const m of model.materials)m.dispose(false,false);
    if(disposeObserver)scene.onDisposeObservable?.remove(disposeObserver);
    activeByScene.delete(scene);
    return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};
  }
  const follower={root,setEnabled,reset,update,placeEncounter,updateEncounter,getStatus,dispose};
  activeByScene.set(scene,follower);
  disposeObserver=scene.onDisposeObservable?.addOnce(()=>dispose());
  return follower;
}
