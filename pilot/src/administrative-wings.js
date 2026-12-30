// Both historic service desks stay in their original antechambers. The
// galleries open through one clear bay, away from the Raizalta threshold.
export const officeBay={min:-18.35,max:-15.55};
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
export const offices=[-1,1].map(side=>{
  const area=(a,b,c,d)=>rect(side<0?-b:a,side<0?-a:b,c,d);
  const director=side>0;
  const furniture=[];
  function add(kind,x,z,w,d){
    furniture.push({kind,x:side*x,z,w,d,bounds:area(x-w/2,x+w/2,z-d/2,z+d/2)});
  }
  if(director){
    add("desk",20,-22.2,4.6,1.64);
    for(const x of [18.7,21.3])add("chair",x,-20.35,.84,.86);
    add("chair",20,-23.92,1.1,.9);
    add("relic",24.5,-17.5,1,1);
    // Reading nook in the west bay: two armchairs and a side table, clear
    // of the x=14.85 entry route and the desk approach.
    add("chair",15.75,-21.4,.9,.9);
    add("chair",15.75,-23.6,.9,.9);
    add("desk",16.95,-22.5,1.05,1.05);
    // Meeting pair along the south wall, clear of the z=-17.05 route.
    add("chair",17.6,-15.35,.84,.86);
    add("chair",19.1,-15.35,.84,.86);
    add("desk",18.35,-15.35,.62,.62);
  }else{
    add("counter",18.7,-20.3,6.4,1.25);
    add("desk",22.6,-23.4,3,1.36);
    for(const x of [17,20,23])add("bench",x,-15.45,2.14,.79);
    // Archive stacks on the east wall and a waiting pair in the west bay.
    add("files",25.0,-21.8,1.6,.8);
    add("files",25.0,-24.2,1.6,.8);
    add("chair",15.75,-22.6,.84,.86);
    add("chair",15.75,-23.9,.84,.86);
    add("desk",16.55,-23.25,.62,.62);
  }
  for(const x of [15.8,18.6,21.4,24.2])add(director?"library":"files",x,-25.23,2.7,.8);
  // Expansão lateral triplicada (pedido Gabriel): diretoria mágica com
  // mezanino/escadaria e secretaria longa de arquivo. Corredor z=-17.05 livre.
  if(director){
    add("desk",31,-22.4,5.2,1.8);
    for(const x of [29.4,32.6])add("chair",x,-20.4,.9,.9);
    add("chair",31,-24.2,1.15,.95);
    add("relic",36.8,-16.2,1.2,1.2);add("relic",28.2,-24.6,1,1);
    for(const x of [28.6,31.4,34.2,37])add("library",x,-25.23,2.7,.8);
    add("bench",34.5,-15.4,3.2,.85);add("chair",37.8,-21.5,.95,.95);add("chair",37.8,-23.7,.95,.95);
    add("desk",36.6,-22.6,1.1,1.1);
  }else{
    add("counter",31.5,-20.3,9.5,1.3);
    for(const x of [28,31,34,37])add("bench",x,-15.45,2.3,.8);
    for(const x of [28.6,31.4,34.2,37])add("files",x,-25.23,2.7,.8);
    for(const z of [-22.6,-23.9]){add("files",38.6,z,1.5,.85);add("chair",27.6,z,.86,.88);}
    add("desk",35.5,-23.6,3.4,1.4);
  }
  const walls=[
    [26.6,-25.88,26.1,.28],[26.6,-14.12,26.1,.28],[39.35,-20,.3,11.8],
    [13.82,(-26+officeBay.min)/2,.21,26+officeBay.min],
    [13.82,(-14+officeBay.max)/2,.21,-14-officeBay.max]
  ].map(([x,z,w,d])=>({x:x*side,z,w,d,bounds:area(x-w/2,x+w/2,z-d/2,z+d/2)}));
  return {side,director,walls,furniture,
    floor:area(13.68,39.5,-26,-14),threshold:area(12.7,14.55,officeBay.min,officeBay.max)};
});
export function drawOffices({box,cone,orb,picture,stone,oak,brass,walnut,shadow,blue,leaf,wine,ivory,ember,ice}){
  for(const {side,director,walls,furniture} of offices){
    const cloth=director?wine:blue;
    box(oak,side*26.59,-.105,-20,26.1,.201,12);
    box(brass,side*13.77,.017,-16.95,.53,.034,2.78);
    for(const {x,z,w,d} of walls){
      box(stone,x,.54,z,w,1.08,d);
      box(walnut,x,.15,z,w+.06,.30,d+.06);
      box(brass,x,1.07,z,w+.05,.075,d+.05);
    }
    box(cloth,side*26.6,.011,-20,23.6,.022,8.9);
    for(const x of [14.96,25.04])box(brass,side*x,.026,-20,.055,.01,8.64);
    for(const z of [-24.27,-15.73])box(brass,side*20,.026,z,10.1,.01,.055);
    for(const z of [-18.48,-15.42]){
      box(walnut,side*13.91,1.76,z,.45,3.52,.24);
      for(const y of [.26,3.32])box(brass,side*13.91,y,z,.50,.15,.3);
    }
    box(walnut,side*13.91,3.55,-16.95,.46,.31,3.36);
    // Book and eight-point crest over the public thresholds.
    box(walnut,side*10.1,2.98,-16.95,.33,.86,2.95);
    box(cloth,side*9.91,2.98,-16.95,.06,.70,2.74);
    for(const dz of [-.92,.92])box(brass,side*9.86,2.98,-16.95+dz,.05,.25,.25).rotation.x=Math.PI/4;
    if(director){
      for(let i=0;i<4;i++)box(brass,9.86,2.98,-16.95,.055,.58,.063).rotation.x=i*Math.PI/4;
    }else{
      for(const sign of [-1,1])box(ivory,-9.85,2.98,-16.95+sign*.22,.06,.46,.41).rotation.y=sign*.13;
    }
    // Wall-facing cabinet fronts and raised book spines.
    for(const {kind,x,z,w,d} of furniture){
      if(kind==="library"||kind==="files"){
        box(walnut,x,1.67,z,w,3.34,d);
        box(brass,x,3.35,z,w,.08,d+.1);
        for(let i=0;i<5;i++){
          const y=.44+i*.58;
          box(oak,x,y-.25,z+.38,w,.065,.16);
          if(kind==="files"){
            const drawerW=Math.min(1.15,w*.44),drawerX=Math.min(.62,w*.25);
            for(const dx of [-drawerX,drawerX]){
              box(oak,x+dx,y,z+.42,drawerW,.44,.09);
              box(ivory,x+dx,y+.05,z+.48,.41,.12,.035);
              box(brass,x+dx,y-.10,z+.5,.21,.06,.085);
            }
          }else for(let j=0;j<9;j++){
            const h=.31+((i*3+j*5)%7)*.028;
            box([wine,blue,leaf,ivory,shadow][(i+j*3)%5],x-1.06+j*.265,y-.21+h/2,z+.42,.22,h,.14);
          }
        }
      }else if(kind==="relic"){
        cone(walnut,x,.56,z,.65,.85,1.12,8);
        cone(brass,x,1.16,z,.85,.85,.12,8);
        orb(ice,x,1.54,z,.55,.55,.55);
        for(const a of [-.48,.48])box(brass,x,1.54,z,.06,1.12,.06).rotation.z=a;
      }else if(kind==="bench"||kind==="chair"){
        const front=z<-23?1:-1;
        for(const sx of [-1,1])for(const sz of [-1,1])
          box(walnut,x+sx*(w/2-.10),.24,z+sz*d*.36,.12,.48,.12);
        box(oak,x,.42,z,w*.98,.12,d*.97);
        box(cloth,x,.92,z-front*d*.35,w-.17,.51,.08);
        box(cloth,x,.54,z,w,.18,d);
        box(oak,x,.88,z-front*d*.44,w,kind==="chair"?1.11:.73,.13);
        box(brass,x,kind==="chair"?1.44:1.25,z-front*d*.44,w,.05,.16);
      }else{
        box(walnut,x,.55,z,w-.14,1.1,d-.1);
        box(oak,x,1.14,z,w,.14,d);
        for(const sign of [-1,1]){
          const px=x+sign*w*.31;
          box(oak,px,.57,z+d/2-.028,w*.26,.64,.067);
          box(walnut,px,.57,z+d/2+.016,w*.26-.13,.5,.036);
        }
        box(walnut,x,1.036,z,w+.07,.064,d+.07);
        for(const y of [.17,.98])box(brass,x,y,z+d/2,w,.047,.046);
        for(const sign of [-1,1]){
          box(ivory,x+sign*.45,1.23,z,.75,.04,.54).rotation.y=sign*.12;
          for(let i=0;i<4;i++)box(shadow,x+sign*.45,1.254,z-.13+.082*i,.4,.009,.018);
          const lx=x+sign*(w/2-.34);
          cone(brass,lx,1.47,z,.055,.17,.55,8);
          cone(ember,lx,1.87,z,.30,.55,.34,8);
          box(brass,lx,.54,z+d/2,.27,.27,.06).rotation.z=Math.PI/4;
        }
      }
    }
    // Recessed side bays with stepped capitals and paired sconces.
    for(const z of [-24.38,-21.5,-18.5,-15.62]){
      box(walnut,side*26,3.25,z,.23,6.5,.38);
      for(const y of [1.18,4.85,5.13])box(brass,side*25.96,y,z,.34,.11,.53);
      box(oak,side*25.91,5.42,z,.44,.48,.68);
      box(brass,side*25.75,2.8,z,.56,.1,.15);
      cone(ember,side*25.54,3.1,z,.25,.38,.55,8);
    }
    for(const dx of [-3.8,3.8])picture(side*20+dx,4.66,-25.58,director?(dx>0?1:0):2,1.45,1.94);
    for(const dx of [-1.5,0,1.5]){
      const x=side*20+dx;
      box(shadow,x,5,-25.57,1.37,2.89,.17);
      box(director?ember:ice,x,5,-25.45,1.14,2.71,.11);
      box(brass,x,5,-25.36,.07,2.74,.07);
      for(const y of [4.26,5.36])box(walnut,x,y,-25.36,1.16,.079,.06);
      for(const sign of [-1,1]){
        box(walnut,x+sign*.62,4.92,-25.29,.095,2.89,.13);
        box(brass,x+sign*.29,5.97,-25.25,.07,.94,.075).rotation.z=sign*.67;
        box(cloth,x+sign*.29,4.79,-25.35,.31,.31,.09).rotation.z=Math.PI/4;
      }
      box(oak,x,3.53,-25.34,1.48,.13,.37);
      box(brass,x,5.34,-25.30,.27,.27,.08).rotation.z=Math.PI/4;
    }
    // Instanced expansion detail, merged into the existing material
    // batches (no new draw calls, no new collision): wainscot stiles along
    // the south wall, rug diamonds, threshold cue and paired sconces.
    for(let x=14.6;x<=25.4;x+=1.35){
      box(walnut,side*x,.78,-14.33,.16,1.56,.14);
      box(brass,side*x,1.60,-14.33,.20,.07,.17);
      box(cloth,side*(x+.675),.78,-14.36,.95,1.30,.07);
    }
    for(let x=15.6;x<=24.4;x+=1.6)for(const z of [-23.2,-16.8])
      box(brass,side*x,.034,z,.30,.012,.30).rotation.y=Math.PI/4;
    // Entrance feedback: ember diamonds flanking the bay on both faces.
    for(const face of [12.95,14.35])for(const z of [officeBay.min+.25,officeBay.max-.25]){
      box(brass,side*face,.030,z,.34,.014,.34).rotation.y=Math.PI/4;
      box(ember,side*face,.042,z,.20,.014,.20).rotation.y=Math.PI/4;
    }
    for(const x of [16.4,20,23.6]){
      box(brass,side*x,2.55,-14.32,.10,.42,.12);
      cone(ember,side*x,2.92,-14.48,.24,.36,.42,8);
    }
    // --- Expansão triplicada: mezanino com escadaria interna (2 níveis),
    // itens mágicos flutuantes/escondidos e secretaria longa de arquivo.
    box(walnut,side*33,3.35,-24.1,13,.22,3.4); // laje do mezanino
    for(let x=27;x<=39;x+=1.5)box(brass,side*x,3.95,-22.55,.07,1.0,.07);
    box(oak,side*33,4.42,-22.55,13,.09,.12);
    for(let i=0;i<9;i++)box(oak,side*(38.6-i*.42),.2+i*.37,-18.6,1.5,.16,.95); // escadaria viva
    for(let i=0;i<9;i++)box(brass,side*(38.6-i*.42),.62+i*.37,-18.05,.06,.7,.06);
    if(director){
      // Globo estelar, relógio temporal, espelho de memórias, lareira, orbe, baús
      orb(ice,side*33,1.75,-21.6,.85,.85,.85);
      cone(walnut,side*33,.65,-21.6,.5,.9,1.3,8);
      for(const a of [0,1.05,2.1])box(brass,side*33,1.75,-21.6,.05,1.9,.05).rotation.z=a;
      box(walnut,side*38.9,2.6,-20,.35,3.6,1.5);
      orb(ivory,side*38.68,3.3,-20,.62,.62,.18);
      box(shadow,side*38.62,3.3,-20,.06,.5,.06).rotation.x=.7;
      box(brass,side*38.68,1.9,-20,.3,.75,.3).rotation.x=Math.PI/4;
      box(walnut,side*30,2.7,-14.45,2.2,3.1,.18);
      box(ice,side*30,2.7,-14.32,1.85,2.75,.08);
      box(ember,side*30,2.7,-14.26,.5,.5,.05).rotation.z=Math.PI/4;
      box(stone,side*35.5,.85,-14.55,2.6,1.7,.7);
      cone(ember,side*35.5,.62,-14.35,.75,1.0,.8,8);
      box(walnut,side*35.5,1.85,-14.5,2.9,.18,.85);
      for(const x of [27.6,37.9]){box(walnut,side*x,.42,-15.15,1.25,.84,.8);box(brass,side*x,.88,-15.15,1.3,.14,.85);box(ember,side*x,.55,-14.72,.2,.2,.06).rotation.z=Math.PI/4;}
      // Livros e itens sobrenaturais flutuando, alguns escondidos no mezanino
      for(let i=0;i<10;i++){
        const x=28+i*1.15,y=2.5+((i*37)%10)*.16,z=-19.5-((i*53)%10)*.42;
        box([wine,blue,leaf,ivory][i%4],side*x,y,z,.42,.09,.3).rotation.y=i*.7;
        if(i%3===0)orb(ember,side*x,y+.42,z,.13,.13,.13);
      }
      for(let i=0;i<6;i++)box([wine,leaf,blue][i%3],side*(28.5+i*1.9),3.85,-24.6,.5,.75,.16);
      for(const dx of [-4.5,0,4.5])picture(side*33+dx,5.6,-25.58,dx>0?1:0,1.6,2.1);
      for(const x of [29,33,37]){box(shadow,side*x,5.1,-14.4,1.5,3.0,.16);box(ember,side*x,5.1,-14.28,1.25,2.75,.1);box(brass,side*x,5.1,-14.2,.07,2.8,.07);}
    }else{
      // Secretaria longa: balcão contínuo, arquivo, velas de bancada, espera
      for(let x=27.4;x<=38.6;x+=1.6){box(ivory,side*x,1.32,-20.3,.8,.05,.55);cone(ember,side*x+.5,1.62,-20.65,.16,.3,.3,8);}
      for(let i=0;i<8;i++)box([blue,ivory,leaf][i%3],side*(28.4+i*1.45),3.85,-24.6,.55,.8,.18);
      for(const dx of [-4.5,0,4.5])picture(side*33+dx,5.6,-25.58,2,1.6,2.1);
      for(const x of [29,33,37]){box(shadow,side*x,5.1,-14.4,1.5,3.0,.16);box(ice,side*x,5.1,-14.28,1.25,2.75,.1);box(brass,side*x,5.1,-14.2,.07,2.8,.07);}
    }
    // Framed plaques on the east wall between the side bays.
    for(const z of [-22.9,-20,-17.1]){
      box(walnut,side*25.80,3.1,z,.14,1.45,1.10);
      box(brass,side*25.71,3.1,z,.06,1.28,.93);
      box(cloth,side*25.67,3.1,z,.05,1.10,.76);
      box(ember,side*25.63,3.1,z,.04,.34,.34).rotation.x=Math.PI/4;
    }
  }
}

// Upper wall segments use the same sightline test as the existing wings.
export function officeRoofs({scene,root,Mesh,MeshBuilder,upperWall,walnut}){
  const roofs=offices.map(({side,walls,director})=>{
    const height=director?8.3:7.25;
    for(const wall of walls)upperWall(wall,1.08,height);
    upperWall({x:side*13.82,z:-16.95,w:.21,d:2.8},3.65,height);
    const parts=[];
    function beam(x,y,z,width,h,depth,angle=0){
      const m=MeshBuilder.CreateBox("Estrutura",{width,height:h,depth},scene);
      m.position.set(side*x,y,z);m.rotation.z=side*angle;parts.push(m);
    }
    beam(20,height,-20,12.84,.24,12.18);
    // Roof over the old desks and the passage connecting both floor slabs.
    beam(8.93,4.31,-20,9.81,.16,10.36);
    for(const z of [-24.5,-21.7,-18.7,-15.4])beam(8.92,4.13,z,9.8,.24,.22);
    for(const [a,b] of [[-25,officeBay.min],[officeBay.max,-15]]){
      beam(10.1,3.21,(a+b)/2,.27,2.02,b-a);
    }
    beam(10.1,3.81,-16.95,.27,.96,2.8);
    for(const z of [-15,-25])beam(7.08,3.96,z,6.14,.64,.29);
    for(const z of [-24.9,-21.7,-18.5,-15.3]){
      beam(20,height-.4,z,12.55,.56,.32);
      for(const sign of [-1,1])beam(20+sign*5.25,height-1.27,z,2.64,.29,.29,-sign*.79);
    }
    for(const x of [16,20,24])beam(x,height-.24,-20,.27,.26,12);
    // Coffered ceiling grid, instanced into the same merged roof mesh.
    for(let z=-24.9;z<=-15.1;z+=1.63)beam(20,height-.52,z,12.55,.20,.18);
    for(const x of [14.6,17.8,22.2,25.4])beam(x,height-.52,-20,.18,.20,11.6);
    for(const x of [16.2,20,23.8])for(const z of [-23.3,-20,-16.7])
      beam(x,height-.78,z,.42,.30,.42);
    const mesh=Mesh.MergeMeshes(parts,true,true);
    mesh.parent=root;mesh.material=walnut;mesh.isPickable=false;
    mesh.name=director?"Diretoria • tesouras de cedro":"Secretaria • forro de madeira";
    mesh.setEnabled(false);
    return {mesh,side};
  });
  // Hysteresis bounds tied to the office/passage footprint: the old
  // x*side>5 test kept the roof (and its passage slab) hanging over the
  // reception desks after leaving the room, with no exit threshold.
  const shown=roofs.map(()=>false);
  return (position,camera,near)=>{
    roofs.forEach(({mesh,side},i)=>{
      const inside=position.x*side>(shown[i]?8.4:9.2)&&position.z>-27.5&&position.z<-12.5;
      const show=near&&camera.y<7.4&&inside;
      if(shown[i]!==show){shown[i]=show;mesh.setEnabled(show);}
    });
  };
}
