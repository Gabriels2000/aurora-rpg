import {advancedHerbologyBench} from "./herbology-advanced-lessons.js";
// Replaces only 12 generic plant silhouettes above EXISTING pots on four
// collection pedestals. No new material, batch, light, collider or loot.
export function renderAdvancedHerbologyModel(f,index,{materials,box,cylinder,leaf,x,z}){
 const spec=advancedHerbologyBench(f);if(!spec)return false;
 const {fern,leafLight,bloom,petal,stone,iron}=materials,full=index===0;
 // The middle pot carries a solid, marked silhouette reference. Each icon
 // is tied to the same physical actor coordinates and remains ornamental.
 if(index===1){
  box(stone,x,1.24,z,.24,.34,.19);
  if(spec.key==="iceRose"){cylinder(bloom,x,1.43,z,.15,.14,.05,6);for(let i=0;i<3;i++){const a=i*2.094;leaf(leafLight,x+Math.cos(a)*.04,1.39,z+Math.sin(a)*.04,.8,a,.5,.09,.14,.045);}}
  else if(spec.key==="silverIvy"){for(const s of [-1,1])leaf(leafLight,x+s*.06,1.32,z+s*.04,.5,s*.8,s*.65,.09,.19,.045);}
  else if(spec.key==="celestialDandelion"){for(let i=0;i<4;i++){const a=i*Math.PI/2;leaf(bloom,x+Math.cos(a)*.045,1.43,z+Math.sin(a)*.045,1.2,a,.12,.06,.15,.03);}}
  else{leaf(petal,x,1.38,z,.7,0,0,.16,.22,.045);leaf(bloom,x,1.29,z+.07,.8,.7,.6,.10,.11,.035);}
  return true;
 }
 cylinder(fern,x,1.23,z,.045,.06,.32,5);
 if(spec.key==="iceRose"){
  for(let i=0;i<(full?6:3);i++){const a=i*Math.PI*2/(full?6:3);leaf(leafLight,x+Math.sin(a)*.085,1.41,z+Math.cos(a)*.085,.95,a,.3,.19,.26,.06);}
  if(full)cylinder(bloom,x,1.43,z,.075,.08,.055,6);
 }else if(spec.key==="silverIvy"){
  for(let i=0;i<(full?5:2);i++){const sign=i%2?1:-1;leaf(leafLight,x+sign*.09,1.22+i*.055,z+(i-2)*.035,.44,sign*.8,sign*.95,.18,.25,.055);}
 }else if(spec.key==="celestialDandelion"){
  for(let i=0;i<(full?6:3);i++){const a=i*Math.PI/3;leaf(bloom,x+Math.cos(a)*.085,1.41,z+Math.sin(a)*.085,1.2,a,0,.11,.21,.04);}
  cylinder(leafLight,x,1.42,z,.12,.10,.095,6);
 }else{
  for(let i=0;i<4;i++){const a=i*Math.PI/2;leaf(petal,x+Math.sin(a)*.09,1.41,z+Math.cos(a)*.09,.86,a,.4,.16,.27,.055);}
  if(full)leaf(bloom,x,1.32,z+.11,.8,.25,.3,.18,.17,.05);
 }
 return true;
}
