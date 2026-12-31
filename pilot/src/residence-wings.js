// Private house wings are selected by the player, never inferred from appearance.
// A story-assigned resident can load only their own first-year wing. The old
// room remains a neutral arrival residence and preserves legacy saved positions.
import {residenceAnnex,splitResidenceWall,buildResidenceAnnex} from "./residence-annexes.js";
const freeze=Object.freeze;
const rect=(minX,maxX,minZ,maxZ)=>freeze({minX,maxX,minZ,maxZ});
const sideRect=(sign,minX,maxX,minZ,maxZ)=>sign===1?rect(minX,maxX,minZ,maxZ):rect(-maxX,-minX,minZ,maxZ);
const footprint=(x,z,w,d)=>rect(x-w/2,x+w/2,z-d/2,z+d/2);

export const residenceWings=freeze([
  freeze({id:"feminina",label:"Ala feminina",dorm:"Dormitório feminino · 1º ano",side:-1}),
  freeze({id:"masculina",label:"Ala masculina",dorm:"Dormitório masculino · 1º ano",side:1})
]);
export const wingById=id=>residenceWings.find(w=>id===w.id)??null;
export function validHousingWing(value){return value===null||value===undefined||wingById(value)!==null;}
export function wingAssignmentAllowed({ownHouse=false,registration,selectedWing}={}){
  return ownHouse===true&&registration===5&&(selectedWing===null||selectedWing===undefined);
}
export function canEnterPrivateWing(wing,{ownHouse=false,registration,selectedWing,year=1}={}){
  return ownHouse===true&&registration===5&&year===1&&wingById(wing)!==null&&selectedWing===wing;
}
const gateZ=5.75,gateHalf=1.42;
export const wingGateActors=freeze(residenceWings.map(w=>freeze({
  id:"residence-wing-"+w.id,label:w.label,x:w.side*6.78,z:gateZ,radius:1.55,wing:w.id
})));
export const wingGateBlockers=freeze(residenceWings.map(w=>freeze({
  wing:w.id,box:footprint(w.side*7.6,gateZ,.3,gateHalf*2)
})));
export const residenceSideWalls=freeze(residenceWings.flatMap(w=>[
  {x:w.side*7.6,z:(-12.8+gateZ-gateHalf)/2,width:.3,depth:gateZ-gateHalf+12.8,height:1.28},
  {x:w.side*7.6,z:(gateZ+gateHalf+8.8)/2,width:.3,depth:8.8-gateZ-gateHalf,height:1.28}
]).map(freeze));

const privatePlans=new Map();
for(const w of residenceWings){
  const sign=w.side,at=u=>u*sign,annex=residenceAnnex("private",sign);
  const walls=[
    {u:15.925,z:-2.85,width:16.55,depth:.3,height:3.1},
    {u:15.925,z:8.7,width:16.55,depth:.3,height:1.15},
    ...splitResidenceWall({min:-2.855,max:8.695,door:annex.door}).map(a=>({u:24.2,z:a.center,width:.3,depth:a.length,height:1.3})),
    {u:11.65,z:(-2.85+gateZ-gateHalf)/2,width:.30,depth:gateZ-gateHalf+2.85,height:1.1},
    {u:11.65,z:(gateZ+gateHalf+8.7)/2,width:.30,depth:8.7-gateZ-gateHalf,height:1.1},
    {u:7.6,z: -2.48,width:.3,depth:.74,height:1.28}
  ].map(freeze);
  const beds=[14.3,18.45,22.05].flatMap(u=>[-.98,6.86].map(z=>freeze({u,z,direction:z<3?1:-1})));
  const furniture=beds.flatMap(b=>[
    footprint(at(b.u),b.z,1.76,2.55),
    footprint(at(b.u),b.z+b.direction*1.72,1.05,.54),
    footprint(at(b.u+1.35),b.z,.71,1.12),
    footprint(at(b.u+1.35),b.z+b.direction*.94,.62,.60)
  ]);
  const corridor=sideRect(sign,7.08,11.52,-2.68,8.55);
  const dorm=sideRect(sign,11.82,24.02,-2.68,8.55),dormBounds=sideRect(sign,11.82,annex.far,-2.68,8.55);
  privatePlans.set(w.id,freeze({
    wing:w,walkable:freeze([sideRect(sign,6.7,12.05,gateZ-gateHalf,gateZ+gateHalf),corridor,dorm,sideRect(sign,10.95,12.6,gateZ-gateHalf,gateZ+gateHalf),...annex.walkable]),
    obstacles:freeze([...walls.map(a=>footprint(at(a.u),a.z,a.width,a.depth)),...furniture,...annex.obstacles]),
    walls:freeze(walls),beds:freeze(beds),annex,
    bounds:sideRect(sign,7.3,annex.far+.3,-3.0,8.85),
    rooms:freeze([freeze({id:w.id+"-corridor",label:w.label+" · Corredor",bounds:corridor}),freeze({id:w.id+"-year-1",label:w.dorm,bounds:dormBounds})]),
    anchors:freeze({
      ["private-annex-"+w.id]:freeze({id:"private-annex-"+w.id,label:"Saleta de armários · 1º ano",...annex.anchor}),
      ["private-corridor-"+w.id]:freeze({id:"private-corridor-"+w.id,label:w.label+" · Corredor",x:at(9.55),z:4.2}),
      ["private-room-"+w.id]:freeze({id:"private-room-"+w.id,label:w.dorm,x:at(15.4),z:3.15}),
      ["private-rest-"+w.id]:freeze({id:"residence-private-rest",label:"Descansar em sua cama · 1º ano",x:at(14.3),z:2.02,radius:1.34}),
      ["private-chest-"+w.id]:freeze({id:"residence-private-chest",label:"Baú individual",x:at(18.45),z:2.02,radius:1.34}),
      ["private-future-"+w.id]:freeze({id:"residence-future-years",label:"Dormitórios · 2º ao 8º ano (fechados)",x:at(9.55),z:-1.63,radius:1.35})
    })
  }));
}
export const privateResidenceWingPlan=wing=>privatePlans.get(wing)??null;
export function privateWingAt(wing,x,z){
  const p=privateResidenceWingPlan(wing);
  if(!p||!Number.isFinite(x)||!Number.isFinite(z)||x*p.wing.side<7.6)return null;
  return x*p.wing.side>=11.65?p.rooms[1]:p.rooms[0];
}
export function privateWingInteractions(wing){
  const p=privateResidenceWingPlan(wing);
  if(!p)return [];
  return Object.values(p.anchors).filter(a=>a.radius&&a.id.startsWith("residence-")&&!a.id.startsWith("residence-wing-"));
}

// Reuse the base residence's material batches and primitive helpers. This creates
// no separate light, texture, physics engine or persistent NPC.
export function buildPrivateResidenceWing({box,cylinder,cushion=box,canopy,lamp,motif,identity,palette,theme},wing){
  const p=privateResidenceWingPlan(wing);
  if(!p)return {beds:0,desks:0,chests:0};
  const {stone,trim,wood,lightwood,fabric,accent,rug,linen,paper,dark}=palette;
  const at=u=>u*p.wing.side;
  box(stone,at(15.7),-.22,2.92,17.3,.42,11.55);
  box(wood,at(15.7),-.012,2.92,16.75,.028,11.08);

  box(rug,at(9.55),.017,2.8,2.2,.021,10.8);
  box(rug,at(17.85),.017,3.15,11.8,.021,1.78);
  for(const z of [-2.35,7.95])box(accent,at(9.55),.033,z,2.10,.012,.06);
  for(const u of [8.56,10.54])box(accent,at(u),.033,2.8,.06,.012,10.5);
  for(const z of [2.34,3.96])box(accent,at(17.85),.033,z,11.6,.012,.055);
  for(const u of [13.5,17.85,22.4]){
    if(theme==="sol"){cylinder(accent,at(u),.036,3.15,.30,.012,8);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(accent,at(u)+Math.sin(a)*.29,.036,3.15+Math.cos(a)*.29,.055,.012,.20,a);}}
    else if(theme==="cristal"){box(accent,at(u),.036,3.15,.41,.012,.41,Math.PI/4);box(rug,at(u),.044,3.15,.30,.010,.30,Math.PI/4);}
    else {box(accent,at(u),.036,3.15,.06,.012,.60);for(const side of [-1,1])box(accent,at(u)+side*.12,.036,3.15,.07,.012,.38,side*.65);}
  }
  for(const a of p.walls){
    box(stone,at(a.u),a.height/2,a.z,a.width,a.height,a.depth);
    box(trim,at(a.u),.11,a.z,a.width+.045,.22,a.depth+.045);
    box(accent,at(a.u),a.height+.003,a.z,a.width+.04,.025,a.depth+.04);
  }
  // Back wall architectural rhythm and contrast; front remains a cutaway.
  for(const u of [12.2,15.8,20.0,23.65]){
    box(trim,at(u),1.55,-2.68,.19,2.85,.06);
    box(accent,at(u),2.99,-2.62,.29,.09,.16);
    box(stone,at(u),.27,-2.61,.28,.35,.17);
  }
  for(const y of [.50,2.88,3.02])box(trim,at(17.95),y,-2.68,11.8,.04,.035);
  for(const u of [11.65]){
    for(const d of [-1,1]){
      box(wood,at(u),1.27,gateZ+d*gateHalf,.40,2.54,.21);
      box(accent,at(u),2.52,gateZ+d*gateHalf,.44,.13,.32);
    }
    box(stone,at(u),2.69,gateZ,.42,.24,2.99);
    box(accent,at(u),2.83,gateZ,.38,.08,2.92);
  }
  // Locked upper-year staircase is a physical closed door, not fake rooms.
  box(trim,at(9.55),1.21,-2.64,2.06,2.42,.18);
  box(wood,at(9.55),1.12,-2.52,1.69,2.24,.14);
  box(accent,at(9.55),2.21,-2.43,1.62,.10,.035);
  box(accent,at(8.94),1.03,-2.42,.12,.12,.08);
  box(dark,at(9.55),2.43,-2.43,1.22,.25,.08);
  for(const u of [13.4,17.95,22.6]){
    box(fabric,at(u),1.98,-2.64,.92,1.45,.045);
    box(accent,at(u),2.73,-2.63,1.10,.10,.075);
    box(accent,at(u),1.23,-2.61,.91,.09,.06);
    if(theme==="sol")cylinder(accent,at(u),2.0,-2.59,.31,.035,12,Math.PI/2);
    else if(theme==="cristal")box(accent,at(u),2.0,-2.59,.31,.31,.035,0,Math.PI/4);
    else {box(accent,at(u),2.0,-2.59,.07,.43,.035,0,-.45);for(const side of [-1,1])box(accent,at(u)+side*.1,2.0,-2.57,.20,.075,.03,0,side*.46);}
  }
  for(const b of p.beds){
    const x=at(b.u),z=b.z,s=b.direction;
    box(wood,x,.28,z,1.76,.33,2.55);
    for(const dx of [-.72,.72])for(const dz of [-1.10,1.1])box(dark,x+dx,.12,z+dz,.13,.24,.13);
    box(linen,x,.53,z,1.64,.24,2.42);
    box(fabric,x,.70,z+.35*s,1.60,.12,1.62);
    box(accent,x,.77,z+1.04*s,1.60,.025,.12);
    cushion(linen,x,.75,z-.92*s,1.28,.23,.47);
    box(wood,x,.82,z-1.21*s,1.78,1.12,.13);
    box(accent,x,1.36,z-1.21*s,1.78,.09,.13);
    canopy(x,z,s);
    box(accent,x,.767,z+.62*s,1.41,.016,.05);
    box(accent,x,.77,z+.38*s,.24,.016,.24,Math.PI/4);
    const cz=z+s*1.72;
    box(wood,x,.27,cz,1.05,.54,.54);box(lightwood,x,.61,cz,1.07,.13,.55);
    for(const dx of [-.34,.34])box(accent,x+dx,.33,cz,.09,.62,.55);
    box(dark,x,.40,cz+s*.277,.35,.075,.045);
    for(const sign of [-1,1])box(accent,x+sign*.15,.40,cz+s*.287,.055,.12,.035);
    box(accent,x,.33,cz+s*.304,.065,.085,.015);
    const dx=at(b.u+1.35),chairZ=z+s*.94;
    box(lightwood,dx,.77,z,.71,.13,1.12);
    for(const i of [-.26,.26])box(wood,dx+i,.35,z+.47*s,.10,.70,.10);
    box(wood,dx,.36,z-.31*s,.64,.71,.48);
    box(lightwood,dx,.35,z-.065*s,.54,.59,.05);
    box(accent,dx,.38,z-.035*s,.16,.045,.028);
    if(identity)identity(dx,.835,z+.13*s);
    else{box(paper,dx,.855,z+.13*s,.44,.035,.45);box(linen,dx,.88,z+.13*s,.40,.016,.40);box(dark,dx,.894,z+.13*s,.015,.012,.38);}
    lamp(dx,.84,z-.34*s);
    box(wood,dx,.44,chairZ,.62,.13,.60);
    for(const i of [-.25,.25])for(const j of [-.23,.23])box(wood,dx+i,.22,chairZ+j,.08,.44,.08);
    box(lightwood,dx,.72,chairZ+s*.25,.62,.52,.09);
  }
  buildResidenceAnnex(p.annex,{box,lamp,motif,palette});
  for(const side of [-1,1])box(wood,at(p.annex.old),1.22,p.annex.door+side*(p.annex.half+.04),.30,2.44,.15);
  box(accent,at(p.annex.old),2.49,p.annex.door,.31,.13,p.annex.half*2+.3);
  return {beds:p.beds.length,desks:p.beds.length,chests:p.beds.length};
}
