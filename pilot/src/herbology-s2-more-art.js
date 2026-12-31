import {s2MoreHerbologyBench} from "./herbology-s2-more-lessons.js";
// Three actual model stations per existing fixture. Five-pot beds retain
// their two intermediate ornamental plants. Shared original batches/materials.
export function renderS2MoreHerbologyModel(f,j,{materials,box,cylinder,leaf,x,z}){
 const v=s2MoreHerbologyBench(f);if(!v)return false;
 const count=f.kind==="collection-pedestal"?3:5;if(count===5&&j%2)return false;
 const {fern,leafLight,bloom,petal,stone,iron,soil,wood}=materials,first=j===0,marker=j===(count-1)/2;
 const blade=(m,dx,y,dz,a,w,l)=>leaf(m,x+dx,y,z+dz,.62,a,.38,w,l,.055);
 const tablet=()=>{box(stone,x,1.23,z,.29,.32,.13);box(iron,x,1.37,z-.075,.23,.035,.025);};
 if(marker){
  tablet();
  if(v.key==="crystalSprout")for(let i=-1;i<=1;i++)blade(bloom,i*.075,1.33,-.09,i*.55,.065,.14);
  else if(v.key==="mandrakeReplica"){box(bloom,x,1.09,z,.34,.018,.26);box(bloom,x,1.30,z-.08,.21,.035,.022);}
  else if(v.key==="plantHealth"){blade(fern,-.05,1.28,-.10,-.6,.09,.16);blade(petal,.05,1.30,-.10,.6,.07,.12);}
  else if(v.key==="growthRecord")for(let i=0;i<3;i++)box(bloom,x-.08+i*.08,1.22+i*.05,z-.09,.035,.10+i*.06,.025);
  else if(v.key==="habitatCompare"){box(soil,x-.07,1.29,z-.08,.12,.12,.025);box(fern,x+.07,1.29,z-.08,.12,.12,.025);}
  else for(let i=0;i<3;i++)box(leafLight,x,1.17+i*.07,z-.09,.19,.02,.02);
  return true;
 }
 if(v.key==="crystalSprout"){
  cylinder(fern,x,1.20,z,.05,.06,.24,5);
  for(let i=0;i<3;i++){const a=i*2.094;blade(leafLight,Math.cos(a)*.08,1.18,Math.sin(a)*.08,a,.13,.23);}
  for(const k of (first?[-1,0,1]:[-1,1])){const a=k*.85;blade(bloom,k*.095,1.38,0,a,.12,.30);blade(petal,k*.095,1.42,.02,a,.07,.20);}
 }else if(v.key==="mandrakeReplica"){
  // All objects are sealed, inert sculptural mockups.
  cylinder(stone,x,1.15,z,.29,.31,.10,6);
  if(first){cylinder(wood,x,1.28,z,.12,.21,.24,6);for(const k of [-1,1])blade(wood,k*.06,1.16,.02,k*.8,.07,.19);for(let i=0;i<4;i++){const a=i*Math.PI/2;blade(fern,Math.sin(a)*.075,1.41,Math.cos(a)*.075,a,.13,.26);}}
  else{cylinder(wood,x,1.28,z,.27,.30,.29,8);cylinder(iron,x,1.45,z,.32,.31,.045,8);}
  box(bloom,x,1.07,z-.16,.30,.02,.028);
 }else if(v.key==="plantHealth"){
  cylinder(fern,x,1.23,z,.05,.06,.30,5);
  for(let i=0;i<4;i++){const a=i*Math.PI/2;blade(first?leafLight:fern,Math.sin(a)*.11,1.32,Math.cos(a)*.11,a,first?.23:.15,first?.38:.27);}
  if(!first)for(const k of [-1,1])blade(petal,k*.11,1.34,.04,k*.85,.075,.10);
 }else if(v.key==="growthRecord"){
  cylinder(fern,x,1.20,z,.045,.05,.26,5);for(let i=0;i<(first?2:3);i++)blade(leafLight,(i%2?1:-1)*.10,1.24+i*.075,0,i*.6,.15,.25);
  for(let i=0;i<(first?2:3);i++)box(bloom,x-.12,1.17+i*.075,z+.09,.07,.024,.024);
 }else if(v.key==="habitatCompare"){
  cylinder(first?stone:soil,x,1.12,z,.30,.29,.065,6);for(let i=0;i<3;i++){const a=i*2.094;blade(first?fern:leafLight,Math.sin(a)*.07,1.20,Math.cos(a)*.07,a,first?.12:.23,first?.18:.34);}
  if(!first)for(const k of [-1,1])blade(fern,k*.09,1.15,.04,k*.5,.12,.13);
 }else{
  cylinder(fern,x,1.23,z,.045,.06,.30,5);for(let i=0;i<4;i++){const a=i*Math.PI/2;blade(leafLight,Math.sin(a)*.08,1.29,Math.cos(a)*.08,a,.17,.29);}
  box(stone,x+.10,1.15,z-.09,.12,.15,.035);if(first)for(let i=0;i<2;i++)box(iron,x+.10,1.13+i*.05,z-.112,.075,.018,.012);
 }
 return true;
}
