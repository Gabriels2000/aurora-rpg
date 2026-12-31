import {Quaternion} from "@babylonjs/core";

// Secondary motion follows the displacement accepted by the collision system.
// The imported clips own the base pose, including foot placement.
export function mountStudentMotion(scene,player,nodes,{walk,idle,cast,gesture,studyGesture},reduced){
  const bones=new Map(nodes.map(node=>[node.name,node]));
  const previous=player.position.clone();
  const rest=new Map(),pool=new Map();
  const offset=new Quaternion();
  let yaw=player.rotation.y, drive=0, bank=0, climb=0, time=0;
  function bend(name,pitch,turn,roll){
    const node=bones.get(name), q=node?.rotationQuaternion;
    if(!q)return;
    if(!pool.has(node))pool.set(node,new Quaternion());
    if(!rest.has(node))rest.set(node,pool.get(node).copyFrom(q));
    Quaternion.RotationYawPitchRollToRef(turn,pitch,roll,offset);
    q.multiplyInPlace(offset);
  }
  scene.onBeforeRenderObservable.add(()=>{
    const p=player.position, dt=Math.min(.1,Math.max(.001,scene.getEngine().getDeltaTime()/1000));
    const distance=Math.hypot(p.x-previous.x,p.z-previous.z);
    const dy=p.y-previous.y, delta=player.rotation.y-yaw;
    previous.copyFrom(p);
    yaw=player.rotation.y;
    if(cast.isPlaying&&!reduced.matches&&gesture)gesture(bend);
    if(reduced.matches||cast.isPlaying||(!walk.isPlaying&&!idle.isPlaying)||distance>1||Math.abs(dy)>.6){
      drive=bank=climb=0;
      return;
    }
    const blend=1-Math.exp(-11*dt);
    const speed=walk.isPlaying?Math.min(1,distance/(dt*4)):0;
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))/dt;
    drive+=(speed-drive)*blend;
    bank+=(Math.max(-1,Math.min(1,turn/6))*speed-bank)*blend;
    climb+=((speed?Math.max(-1,Math.min(1,dy/(dt*1.8))):0)-climb)*blend;
    time+=dt;
    // Short, non-magical classroom gestures only while the imported idle owns the pose.
    if(idle.isPlaying&&distance<.015&&!walk.isPlaying&&studyGesture)studyGesture(bend);
    const breath=Math.sin(time*1.85)*(1-drive);
    bend("spine",.065*drive+.095*climb+.016*breath,.09*bank,-.105*bank);
    bend("neck",-.04*drive-.052*climb,.18*bank,.045*bank);
    bend("head",-.012*breath,.038*Math.sin(time*.82)*(1-drive),0);
    bend("coat_skirt.back",-.11*drive-.042*climb,0,.085*bank);
    for(const side of [-1,1]){
      const suffix=side===1?"R":"L";
      bend("coat_skirt."+suffix,-.046*drive,0,side*.055*drive+.045*bank);
      bend("upper_arm."+suffix,0,0,side*(.015*breath+.035*drive));
    }
  });
  // Release the rig before a seat, potion or spell takes ownership.
  scene.onAfterRenderObservable.add(()=>{
    for(const [node,q] of rest)node.rotationQuaternion?.copyFrom(q);
    rest.clear();
  });
}
