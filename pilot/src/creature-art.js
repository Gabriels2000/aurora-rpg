import {Mesh,VertexBuffer,VertexData,Color3,BoundingInfo,Vector3} from "@babylonjs/core";

// Local axes: Y up, nose +Z. One indexed colour stream per animal or swarm.
// Rigid islands share a pose buffer, so paws and wings need no extra draws.
const ball=VertexData.CreateIcoSphere({radius:.5,subdivisions:2,flat:true});
const small=VertexData.CreateIcoSphere({radius:.5,subdivisions:1,flat:true});
const point=VertexData.CreateCylinder({diameterTop:.03,diameterBottom:1,height:1,tessellation:6});
const gold="#f7c46a",ink="#172735",snow="#fff0d8",ice="#8bede6";
const sides=[-1,1];
export function creatureArt(scene,parent,material,name,count=1){
 const data=new VertexData(),p=[],colors=[],indices=[],parts=[];
 let origin=[0,0,0],group=null,creatureIndex=0;
 function bone(key,x=0,y=0,z=0,side=1){
   group={key,x:x+origin[0],y:y+origin[1],z:z+origin[2],side,creatureIndex,start:p.length,end:p.length};
   parts.push(group);
 }
 function form(x,y,z,w,h,d,hex,shape=small,roll=0){
   const base=p.length/3,c=Color3.FromHexString(hex),cos=Math.cos(roll),sin=Math.sin(roll);
   for(let i=0;i<shape.positions.length;i+=3){
     const u=shape.positions[i]*w,v=shape.positions[i+1]*h,q=shape.positions[i+2]*d;
     p.push(origin[0]+x+u*cos-v*sin,origin[1]+y+u*sin+v*cos,origin[2]+z+q);
     let k=.84+.23*v/h+.05*Math.cos(21*u+14*q);
     // Painted fur markings on the existing Raposa facets; never tint eyes,
     // cream muzzle, Lumifelis or other original materials.
     if(name==="raposa"&&(hex==="#af7964"||hex==="#e5b194")){
       const dorsal=Math.max(0,v/h+.16),ridge=.5+.5*Math.cos(32*q/d+5*Math.abs(u/w)+2*v/h);
       k*=.98-.18*dorsal-.10*ridge*(.45+dorsal);
     }
     colors.push(c.r*k,c.g*k,c.b*k,1);
   }
   for(const i of shape.indices)indices.push(base+i);
   group.end=p.length;
 }
 // One continuous tapered tail surface; shared pose buffer and no new draw.
 // The rings remain inside the old Raposa tail envelope, with a cream tip.
 function foxTail(){
   bone("fox-tail",0,.365,-.305);
   const n=10,base=p.length/3,rings=[
     [-.31,.37,.075,.088],[-.40,.40,.102,.115],[-.53,.445,.14,.141],
     [-.66,.49,.162,.155],[-.79,.55,.153,.141],[-.91,.607,.108,.097],
     [-1.025,.651,.038,.041],[-1.057,.658,.006,.007]
   ];
   const a=Color3.FromHexString("#af7964"),b=Color3.FromHexString("#e5b194"),c=Color3.FromHexString(snow);
   for(const [j,[z,y,rx,ry]] of rings.entries())for(let i=0;i<n;i++){
     const q=i*Math.PI*2/n,w=.91+.09*Math.cos(q*5+j*.8);
     p.push(Math.cos(q)*rx*w,y+Math.sin(q)*ry*w,z);
     const color=j<4?Color3.Lerp(a,b,j/4):Color3.Lerp(b,c,(j-4)/3);
     const shade=.82+.16*Math.sin(q)+.07*Math.cos(3*q+j*.87);
     colors.push(Math.min(1,color.r*shade),Math.min(1,color.g*shade),Math.min(1,color.b*shade),1);
     if(j){const prev=base+(j-1)*n+i,next=base+(j-1)*n+(i+1)%n;indices.push(prev,next,next+n,prev,next+n,prev+n);}
   }
   for(const j of [0,rings.length-1]){
     const [z,y]=rings[j],center=p.length/3,color=j?c:a;p.push(0,y,z);colors.push(color.r,color.g,color.b,1);
     for(let i=0;i<n;i++){const v=base+j*n+i,w=base+j*n+(i+1)%n;indices.push(...(j?[center,v,w]:[center,w,v]));}
   }
   group.end=p.length;
 }
 if(name==="pirilampo"){
   for(let i=0;i<count;i++){
     creatureIndex=i;origin=[(i-(count-1)/2)*.54,.83+(i%2)*.13,(i%2)*.31];
     bone("shell");
     form(0,0,-.045,.17,.17,.22,"#ffe567",ball);
     form(0,.008,.072,.136,.135,.14,ink);
     // Both eyes and antennae stay in the shell group (no eye flapping).
     for(const s of sides){
       form(.034*s,.02,.12,.032,.035,.035,ice);
       form(.037*s,.07,.12,.018,.08,.018,"#425e62",point,-s*.68);
     }
     form(0,.064,-.055,.067,.034,.155,"#b8a045",small);
     for(const s of sides){
       bone("wing",0,.025,0,s);
       form(s*.091,.039,0,.207,.038,.099,"#8dc6bb",small,.28*s);
       form(s*.069,.026,-.065,.156,.025,.071,"#c2f5dd",small,.19*s);
       form(s*.095,.052,.005,.16,.012,.016,"#456f70",small,.28*s);
       form(s*.073,.037,-.064,.11,.010,.012,"#618e81",small,.19*s);
     }
   }
 }else{
   const fox=name==="raposa",fur=fox?"#af7964":"#9276b9",shade=fox?"#584758":"#50436e",rim=fox?"#e5b194":"#cab1e2";
   bone("chest");
   form(0,.393,0,.44,.46,.85,fur,ball);
   form(0,.437,.23,.425,.45,.42,rim,ball);
   form(0,.392,.352,.29,.37,.16,snow,ball);
   for(const s of sides){
     form(s*.14,.49,.30,.19,.32,.18,snow,small,s*.49);
     for(let i=0;i<3;i++)form(s*(.195-i*.009),.47+i*.015,.085-i*.14,fox?.060:.052,fox?.159:.145,fox?.095:.061,fox?"#945f57":shade,small,-s*(fox?.43:.27));
   }
   bone("head",0,.51,.29);
   form(0,.604,.39,.47,.426,.435,fur,ball);
   const nose=fox?.76:.645;
   form(0,.542,fox?.59:.557,.251,.186,fox?.35:.181,snow,ball);
   form(0,.575,nose,.087,.061,.06,ink);
   for(const s of sides){
     form(s*.149,.825,.37,.208,fox?.364:.255,.16,shade,point,-s*.21);
     form(s*.15,.816,.416,.125,fox?.247:.18,.112,"#ecaaa0",point,-s*.21);
     form(s*.142,.549,.524,.206,.145,.125,rim,small,s*.34);
     bone("eye",0,.51,.29,s);
     form(s*.109,.64,.562,.109,.11,.071,ink,ball);
     form(s*.108,.642,.589,.066,.076,.028,fox?gold:ice,ball);
     form(s*.108,.644,.602,.023,.059,.016,ink);
     form(s*.096,.66,.612,.019,.021,.014,snow);
     bone("head",0,.51,.29);
   }
   form(0,.732,.564,.068,.118,.052,fox?snow:ice);
   for(const s of sides)for(const t of sides){
     bone("leg",s*.134,.345,t*.242,s*t);
     form(s*.134,.244,t*.242,.161,.294,.19,t<0?fur:rim,ball);
     form(s*.134,.124,t*.242,.112,.18,.12,shade);
     form(s*.134,.059,t*.242+.025,.153,.117,.185,fox?shade:snow,ball);
   }
   if(fox)foxTail();
   else for(let i=0;i<3;i++){
     bone("tail",0,.365,-.305,i);
     form(0,.407+i*.116,-.47-i*.208,fox?[.25,.34,.27][i]:.126,fox?.31:.155,.365,[fur,rim,fox?snow:ice][i],ball);
   }
 }
 const mesh=new Mesh(name+" · Aurora",scene);
 data.positions=Float32Array.from(p);data.indices=indices;data.colors=colors;data.normals=new Float32Array(p.length);
 VertexData.ComputeNormals(p,indices,data.normals);
 data.applyToMesh(mesh,true);mesh.material=material;mesh.parent=parent;mesh.isPickable=false;
 const bounds=mesh.getBoundingInfo().boundingBox,margin=new Vector3(.26,.22,.22);
 mesh.setBoundingInfo(new BoundingInfo(bounds.minimum.subtract(margin),bounds.maximum.add(margin)));
 const pos=data.positions.slice(),normal=data.normals.slice();
 let last=-Infinity;
 function pose(ms,walking=false){
   if(!Number.isFinite(ms)||!mesh.isEnabled()||ms-last<33&&ms>=last)return;
   last=ms;
   const time=ms*.001,stride=walking?Math.sin(time*12):0;
   const headTurn=(walking?.045:.14)*Math.sin(time*1.7);
   const blink=Math.max(0,1-Math.abs(time%(name==="raposa"?4.7:3.8)-1.6)/.11);
   const breath=.012*Math.sin(time*3)+.013*Math.abs(stride);
   for(const {key,start,end,x,y,z,side,creatureIndex} of parts){
     if(key==="fox-tail"){
       for(let i=start;i<end;i+=3){
         const f=Math.max(0,Math.min(1,(-p[i+2]-.305)/.752)),angle=f*(.24+.04*Math.abs(stride))*Math.sin(time*2.7-f*.65);
         const a=Math.cos(angle),b=Math.sin(angle),dx=p[i],dz=p[i+2]+.305;
         pos[i]=a*dx-b*dz;pos[i+2]=-.305+b*dx+a*dz;
         pos[i+1]=p[i+1]+f*.035*Math.sin(time*3.1-f*.9);
         normal[i]=a*data.normals[i]-b*data.normals[i+2];normal[i+1]=data.normals[i+1];normal[i+2]=b*data.normals[i]+a*data.normals[i+2];
       }
       continue;
     }
     const swarm=name==="pirilampo";
     const phase=creatureIndex*2.19;
     const hover=swarm?[.021*Math.sin(time*3.3+phase),.042*Math.sin(time*4.1+phase),.023*Math.cos(time*2.6+phase)]:[0,0,0];
     if(key==="shell"){if(swarm){for(let i=start;i<end;i+=3){pos[i]=p[i]+hover[0];pos[i+1]=p[i+1]+hover[1];pos[i+2]=p[i+2]+hover[2];}}continue;}
     const angle=key==="wing"?side*(.41+.48*Math.sin(time*29+x*4+phase)):
       key==="tail"?(.18+.061*side)*Math.sin(time*2.7-side*.33):
       key==="leg"?stride*side*.37:(key==="head"||key==="eye")?headTurn:0;
     const a=Math.cos(angle),b=Math.sin(angle);
     const lift=key==="leg"?Math.max(0,stride*side)*.038:(key==="chest"||key==="head"||key==="eye")?breath:key==="tail"?.045*side*Math.sin(time*3.2-side*.52):0;
     const u=key==="leg"?1:0,v=key==="wing"?1:2;
     const cu=u?y:x,cv=v===1?y:z;
     for(let i=start;i<end;i+=3){
       const du=p[i+u]-cu,dv=p[i+v]-cv;
       pos[i+u]=cu+a*du-b*dv;pos[i+v]=cv+b*du+a*dv;
       pos[i+1]=(u===1||v===1?pos[i+1]:p[i+1])+lift;
       if(key==="eye")pos[i+1]-=(p[i+1]-.64)*blink*.94;
       if(swarm){pos[i]+=hover[0];pos[i+1]+=hover[1];pos[i+2]=p[i+2]+hover[2];}
       normal[i+u]=a*data.normals[i+u]-b*data.normals[i+v];
       normal[i+v]=b*data.normals[i+u]+a*data.normals[i+v];
     }
   }
   mesh.updateVerticesData(VertexBuffer.PositionKind,pos);
   mesh.updateVerticesData(VertexBuffer.NormalKind,normal);
 }
 return {mesh,pose};
}
