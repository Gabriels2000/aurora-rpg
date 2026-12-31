import {finalHerbologyBench} from "./herbology-year1-final-lessons.js";
// Replace only three existing pot-top ornamental models per bench; no
// change to pot, footprint, materials, lights, or the four magical specimens.
export function renderFinalHerbologyModel(f,j,{materials,box,cylinder,leaf,x,z}){
 const spec=finalHerbologyBench(f);if(!spec||j%2)return false;const first=j===0,marker=j===2;
 const {stone,wood,iron,fern,leafLight,bloom,petal,soil}=materials;
 const plaque=(complete=true)=>{box(stone,x,1.22,z,.28,.30,.16);box(iron,x,1.32,z-.09,.20,.025,.025);if(complete)box(bloom,x,1.24,z-.09,.13,.07,.022);};
 const foliage=(size=.19)=>{cylinder(fern,x,1.20,z,.045,.06,.24,5);for(let k=0;k<3;k++){const a=k*2.094;leaf(leafLight,x+Math.sin(a)*.06,1.31,z+Math.cos(a)*.06,.6,a,.36,size,.25,.045);}};
 if(marker){plaque();for(let k=0;k<3;k++)box(leafLight,x,1.12+k*.055,z-.095,.18,.02,.018);return true;}
 if(spec.key==="supervised"){foliage();box(stone,x+.11,1.14,z-.10,.12,.15,.055);if(first)box(bloom,x+.11,1.17,z-.133,.075,.045,.025);}
 else if(spec.key==="handlingReview"){foliage(.16);box(wood,x,1.09,z,.29,.03,.25);box(bloom,x+(first?0:.10),1.11,z-.05,.11,.025,.055);}
 else if(spec.key==="folioRegister"){box(wood,x,1.10,z,.29,.065,.26);box(stone,x-.068,1.15,z,.125,.025,.22);box(stone,x+.068,1.15,z,.125,.025,.22);box(iron,x,1.17,z,.025,.025,.22);for(let k=0;k<(first?3:1);k++)box(fern,x+.065,1.17,z-.06+k*.05,.08,.012,.018);}
 else{box(wood,x,1.10,z,.30,.06,.27);for(const k of [-1,1]){box(soil,x+k*.07,1.16,z,.12,.055,.18);leaf(fern,x+k*.07,1.23,z,.65,k*.5,.27,.10,.16,.035);if(first||k<0)box(bloom,x+k*.07,1.21,z-.10,.08,.075,.025);}}
 return true;
}
