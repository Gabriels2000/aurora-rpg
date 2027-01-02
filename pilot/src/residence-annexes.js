// Original house extensions are additive to the legacy residence grid. Each
// is a real annex with a short physical portal, furnishings and colliders.
const lock=Object.freeze;
const rect=(minX,maxX,minZ,maxZ)=>lock({minX,maxX,minZ,maxZ});
const footprint=(x,z,width,depth)=>rect(x-width/2,x+width/2,z-depth/2,z+depth/2);
const definitions={
  common:{axis:"z",sign:1,old:8.7,door:3.15,lo:-7.45,hi:7.45,length:9.8,kind:"study"},
  dorm:{axis:"z",sign:-1,old:12.7,door:5.35,lo:-7.45,hi:7.45,length:9.7,kind:"storage"},
  private:{axis:"x",sign:1,old:24.2,door:3.15,lo:-2.68,hi:8.55,length:11.95,kind:"storage"}
};
export function splitResidenceWall({min,max,door,half=1.18}){
  return [[min,door-half],[door+half,max]].filter(([a,b])=>b>a).map(([a,b])=>({center:(a+b)/2,length:b-a}));
}
export function residenceAnnex(kind,side=1){
  const cfg=definitions[kind];if(!cfg)throw new RangeError("Anexo residencial desconhecido");
  const {axis,old,door,lo,hi,length}=cfg,sign=kind==="private"?side:cfg.sign,half=1.18;
  const near=old+.95,far=near+length,mid=(lo+hi)/2,world=(u,v)=>axis==="z"?{x:v,z:u*sign}:{x:u*sign,z:v};
  const dims=(du,dv)=>axis==="z"?{width:dv,depth:du}:{width:du,depth:dv};
  const item=(u,v,du,dv,height,type="wall")=>lock({...world(u,v),...dims(du,dv),height,type,u,v,du,dv});
  const area=(u0,u1,v0,v1)=>{const a=world(u0,v0),b=world(u1,v1);return rect(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z));};
  const walls=[
    ...splitResidenceWall({min:lo-.15,max:hi+.15,door}).map(a=>item(near-.15,a.center,.30,a.length,1.12)),
    item(far+.15,mid,.30,hi-lo+.30,kind==="dorm"?2.65:1.20),
    item((near+far)/2,lo-.15,length,.30,1.18),
    item((near+far)/2,hi+.15,length,.30,1.18),
    item((old+near)/2,door-half-.15,near-old,.30,1.08),
    item((old+near)/2,door+half+.15,near-old,.30,1.08)
  ];
  const f=(u,v,du,dv,type)=>item(near+u,mid+v,du,dv,0,type);
  const furnishings=kind==="common"?[
    f(4.0,-4.7,1.2,2.6,"table"),f(5.65,-4.7,.78,2.6,"bench"),
    f(4.4,4.75,1.2,2.1,"table"),f(8.1,5.35,.75,2.25,"cabinet")
  ]:kind==="dorm"?[
    ...[-4.75,0,4.75].map(v=>f(8.6,v,.72,2.15,"cabinet")),f(4.0,-5.0,.75,2.45,"trunk"),f(4.3,5.0,.75,2.45,"bench")
  ]:[
    ...[-3.65,0,3.65].map(v=>f(10.8,v,.72,1.85,"cabinet")),f(5.35,3.5,1.12,2.1,"table"),f(5.35,-3.45,.75,1.9,"trunk")
  ];
  const anchor=world(near+length*.48,mid);
  return lock({kind,sign,axis,old,near,far,lo,hi,door,half,anchor,lounge:area(near,far,lo,hi),
    walkable:lock([area(old-.8,near+.8,door-half,door+half),area(near,far,lo,hi)]),
    walls:lock(walls),furnishings:lock(furnishings),
    obstacles:lock([...walls,...furnishings].map(a=>footprint(a.x,a.z,a.width,a.depth))),
    floor:lock([item((near+far)/2,mid,length,hi-lo,0,"floor"),item((old+near)/2,door,near-old,half*2,0,"floor")]),
    areaM2:length*(hi-lo)});
}
export const commonAnnex=residenceAnnex("common"),dormAnnex=residenceAnnex("dorm");
export function buildResidenceAnnex(plan,{box,lamp,motif,palette}){
  const {stone,trim,wood,lightwood,fabric,accent,rug,linen,paper,dark}=palette;
  const at=(p,m,y,h,w=p.width,d=p.depth)=>box(m,p.x,y,p.z,w,h,d);
  for(const p of plan.floor){at(p,stone,-.22,.42);at(p,wood,-.012,.028);}
  for(const w of plan.walls){at(w,stone,w.height/2,w.height);at(w,accent,w.height-.006,.025);}
  // One central runner and a side furniture grouping. All solid pieces below
  // exactly fit their collision rectangles; ornaments sit on the furniture.
  const main=plan.floor[0];
  if(plan.axis==="z")box(rug,main.x,.02,main.z,2.25,.025,main.depth-.5);
  else box(rug,main.x,.02,main.z,main.width-.5,.025,2.25);
  for(const sign of [-1,1])motif?.(main.x+(plan.axis==="x"?sign*main.width*.31:0),main.z+(plan.axis==="z"?sign*main.depth*.31:0),.70);
  for(const f of plan.furnishings){
    if(f.type==="cabinet"){
      at(f,wood,.88,1.76);
      const face=plan.axis==="z"?-plan.sign:0;
      if(plan.axis==="z"){
        for(const side of [-1,1]){
          box(lightwood,f.x+side*f.width*.24,1.0,f.z+face*(f.depth/2+.019),f.width*.43,1.41,.035);
          box(accent,f.x+side*f.width*.08,1.01,f.z+face*(f.depth/2+.043),.055,.12,.03);
        }
      }else for(const side of [-1,1]){
        box(lightwood,f.x-plan.sign*(f.width/2+.019),1.0,f.z+side*f.depth*.24,.035,1.41,f.depth*.43);
        box(accent,f.x-plan.sign*(f.width/2+.043),1.01,f.z+side*f.depth*.08,.03,.12,.055);
      }
      at(f,lightwood,1.79,.10);
    }else if(f.type==="table"){
      at(f,lightwood,.74,.15);
      for(const dx of [-1,1])for(const dz of [-1,1])box(wood,f.x+dx*(f.width/2-.12),.34,f.z+dz*(f.depth/2-.12),.11,.68,.11);
      box(paper,f.x,.83,f.z,.37,.035,.31);box(linen,f.x,.855,f.z,.32,.018,.27);
      lamp(f.x+(f.width>.9?.28:0),.82,f.z+(f.depth>.9?-.31:0));
    }else if(f.type==="bench"){
      at(f,wood,.28,.46);at(f,fabric,.54,.19,f.width*.95,f.depth*.92);
    }else{
      at(f,wood,.27,.54);at(f,lightwood,.57,.11);
      for(const side of [-1,1]){
        if(plan.axis==="z")box(accent,f.x+side*f.width*.30,.32,f.z,.09,.59,f.depth);
        else box(accent,f.x,.32,f.z+side*f.depth*.30,f.width,.59,.09);
      }
      box(dark,f.x,.64,f.z,.28,.055,.10);
    }
  }
}
