// Original stone bridge kit for both exterior representation and the actual
// streamed traversal. Local X follows the span, Z across its guardrails.
// A and B are existing tower centers; the deck ends extend into masonry.
export const BRIDGE_SCENIC_A=Object.freeze({x:-29.3,z:-34.5});
export const BRIDGE_SCENIC_B=Object.freeze({x:-24.5,z:-28.2});
export const BRIDGE_SCENIC_ELEVATION=19.55;
export const BRIDGE_CLEAR_WIDTH=2.9;
export const BRIDGE_SCENIC_LENGTH=Math.hypot(BRIDGE_SCENIC_B.x-BRIDGE_SCENIC_A.x,BRIDGE_SCENIC_B.z-BRIDGE_SCENIC_A.z);
const F=Object.freeze;
// Geometry descriptors contain actual solid floor and safety parapets, plus
// arch supports. Colors choose existing scenic material palette.
export function aerialBridgeGeometry(length,width=BRIDGE_CLEAR_WIDTH){
 const half=length/2,d=width/2;
 const boxes=[F({kind:"deck",x:0,y:-.19,z:0,w:length,h:.38,d:width,color:"stone"}),
  ...[-1,1].map(s=>F({kind:"guard",x:0,y:.53,z:s*(d-.085),w:length,h:1.06,d:.17,color:"trim"}))];
 // Four-segment arch, 8 actual faces per side and eight inner soffit
 // triangles. Its top touches the solid deck; both ends enter tower walls.
 const curve=[[-half,-1.62],[-half*.50,-.74],[0,-.39],[half*.50,-.74],[half,-1.62]],parts=[];
 for(const side of [-1,1]){
  const z=side*(d-.035),p=curve.flatMap(([x,y])=>[x,-.38,z,x,y,z]),idx=[];
  for(let i=0;i<4;i++){const a=i*2,tri=[a,a+2,a+3,a,a+3,a+1];idx.push(...(side>0?tri:tri.flatMap((v,j)=>j%3===0?[v,tri[j+2],tri[j+1]]:[])));}
  parts.push(F({kind:"arch-side",positions:F(p),indices:F(idx),color:"stone"}));
 }
 const p=curve.flatMap(([x,y])=>[x,y,-d+.035,x,y,d-.035]),idx=[];
 for(let i=0;i<4;i++){const a=i*2;idx.push(a,a+3,a+2,a,a+1,a+3);}
 parts.push(F({kind:"soffit",positions:F(p),indices:F(idx),color:"shadow"}));
 return F({boxes:F(boxes),parts:F(parts)});
}
export function bridgeWorldPoint(x,y,z,{a=BRIDGE_SCENIC_A,b=BRIDGE_SCENIC_B,elevation=BRIDGE_SCENIC_ELEVATION}={}){
 const length=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
 return {x:(a.x+b.x)/2+dx*x-dz*z,y:elevation+y,z:(a.z+b.z)/2+dz*x+dx*z};
}
// The newer Corujal has a curved staircase at its east side. Mount this
// bridge on the free WEST wall of level 3, never on the curved stair mouth.
export const AERIAL_BRIDGE_ID="bridge-messengers-north";
export const AERIAL_PORTALS=Object.freeze({
 "messenger-tower":Object.freeze({x:3,z:-7.5,y:6,halfWidth:1.26,trigger:3.45,normal:-1,spawnX:4.15,spawnZ:-7.5}),
 "academic-north-tower":Object.freeze({x:-12.4,z:-7.4,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.4,spawnZ:-7.4})
});
export function aerialPortalWallSegments(wall,portal){
 if(!portal||Math.abs(wall.x-portal.x)>.001||wall.w>.45)return [wall];
 const lo=wall.z-wall.d/2,hi=wall.z+wall.d/2,a=portal.z-portal.halfWidth,b=portal.z+portal.halfWidth;
 if(a<=lo||b>=hi)return [wall]; // never cut a neighboring wall
 return [{...wall,z:(lo+a)/2,d:a-lo},{...wall,z:(b+hi)/2,d:hi-b}];
}

// Additional tower portals: separate thresholds, never a shared ambiguous exit.
export const TOWER_CIRCUIT_PORTALS=Object.freeze({
 "bridge-north-clock":Object.freeze({
  "academic-north-tower":Object.freeze({x:-12.4,z:-4.15,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.4,spawnZ:-4.15,axis:"x"}),
  "academic-clock-tower":Object.freeze({x:-12.4,z:-7.4,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.4,spawnZ:-7.4,axis:"x"})}),
 "bridge-clock-south":Object.freeze({
  "academic-clock-tower":Object.freeze({x:-12.4,z:-10.65,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.80,spawnZ:-10.65,axis:"x"}),
  "academic-south-tower":Object.freeze({x:-12.4,z:-7.4,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.4,spawnZ:-7.4,axis:"x"})}),
 "bridge-south-messengers":Object.freeze({
  "academic-south-tower":Object.freeze({x:-12.4,z:-4.15,y:0,halfWidth:1.26,trigger:-11.95,normal:-1,spawnX:-11.4,spawnZ:-4.15,axis:"x"}),
  "messenger-tower":Object.freeze({x:5.3,z:-14,y:6,halfWidth:1.26,trigger:-13.55,normal:-1,spawnX:5.3,spawnZ:-13.1,axis:"z"})})
});
export const bridgePortalEntries=sector=>Object.entries({[AERIAL_BRIDGE_ID]:AERIAL_PORTALS,...TOWER_CIRCUIT_PORTALS}).filter(([,map])=>map[sector]).map(([id,map])=>({id,...map[sector]}));
export function cutAerialPortals(walls,portals){
 return portals.reduce((segments,g)=>segments.flatMap(w=>{
  if((g.axis??"x")==="x")return aerialPortalWallSegments(w,g);
  return aerialPortalWallSegments({x:w.z,z:w.x,w:w.d,d:w.w,h:w.h},{x:g.z,z:g.x,halfWidth:g.halfWidth}).map(q=>({...w,x:q.z,z:q.x,w:q.d,d:q.w}));
 }),walls);
}
