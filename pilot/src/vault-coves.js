// Quarter vaults between the existing ribs. Each strip faces into the room.
// The copper reveal and spring line are part of the same sector buffer.
export function addCoves({pos,norm,colors,idx},room,roof,tint){
  const span=Math.min(1.95,(room.maxX-room.minX)*.17);
  const rise=room.monumental?2.35:1.65;
  const profile=[0,.08,.35,.68,.72,1.02,1.31,Math.PI/2];
  for(const side of [-1,1]){
    const edge=side===1?room.maxX:room.minX;
    function point(a,z,paint){
      const u=Math.cos(a),v=Math.sin(a);
      pos.push(edge-side*(.08+span*(1-u)),roof-.045-rise*(1-v),z);
      const len=Math.hypot(rise*u,span*v);
      norm.push(-side*rise*u/len,-span*v/len,0);
      const shade=.54+.46*v;
      colors.push(...paint.map(c=>c*shade),1);
    }
    for(let i=1;i<profile.length;i++){
      const paint=i===1||i===4?[.98,.72,.32]:tint;
      const k=pos.length/3;
      for(const a of [profile[i-1],profile[i]]){
        point(a,room.minZ,paint);
        point(a,room.maxZ,paint);
      }
      if(side===1)idx.push(k,k+2,k+1,k+1,k+2,k+3);
      else idx.push(k,k+1,k+2,k+1,k+3,k+2);
    }
  }
}
