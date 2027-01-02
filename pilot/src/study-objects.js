// One record per object, independent of the number of render primitives.
export function studyShelf({x,z,w,d,h,kind}){
  if(w<1.35||d<.65||h<.79)return [];
  const flip=Math.round(x*7+z*11)%2?1:-1;
  const items=[{type:"prateleira",x,y:.29,z,w:w*.81,h:.068,d:d*.81,mat:"wood"}];
  for(let i=0;i<3;i++){
    const size=.19+.045*(Math.abs(Math.round(x+z)+i)%3);
    items.push({type:"volume",x:x+flip*(i*.112-w*.27),y:.324+size/2,z,w:.105,h:size,d:.32,mat:["dark","wood","brass"][i]});
  }
  items.push({type:["lab","mineral"].includes(kind)?"estojo":"arquivo",x:x+flip*w*.155,y:.405,z,w:w*.28,h:.162,d:.36,mat:"dark"});
  return items;
}
export function understory(p,i,west){
  return Array.from({length:5},(_,j)=>({
    type:west?"cogumelo":"broto de cristal",x:p.x+(j-2)*.53+.12,
    z:p.z+(j%2?.58:-.59),height:.16+.044*((i+j*3)%4)
  }));
}
