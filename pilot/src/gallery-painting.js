// Glazes are painted once into the existing four tiles. Keep the eye
// rectangles clear for the separate blink and gaze updates.
export function finishGalleryPainting(ctx,index){
  ctx.save();
  const oval=(x,y,w,h,color,a=0)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);ctx.fill();
  };
  const arc=(x,y,u,v,a,b,color,width=2)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(u,v,a,b);ctx.stroke();
  };
  if(index<2){
    const silver=index===1;
    const hair=silver?"#aca79c":"#492c29",glint=silver?"#f3dfc2":"#a35b36";
    for(const side of [-1,1]){
      // Arched brows, reflected cheek light, ear and embroidered mantle.
      const x=128+side*17;
      arc(x-10,94,x,88+(silver?2:0),x+10,94,silver?"#726059":"#4c3029",3);
      oval(128+side*23,116,10,5,"#a1493d55");
      oval(128+side*41,107,5,11,"#995c4b");
      oval(128+side*42,118,3,4,"#f7cb70");
      for(let n=0;n<6;n++){
        const t=n/6;
        oval(128+side*(64-24*t),202-32*t,2.5,6,"#dba761",side*.7);
        arc(128+side*(71-4*n),239,128+side*(66-3*n),216,128+side*(56-4*n),205,"#100f242e",3);
      }
      if(silver){
        ctx.lineWidth=2;ctx.strokeStyle="#f1d696";ctx.beginPath();ctx.arc(x,104,13,0,2*Math.PI);ctx.stroke();
      }
    }
    if(silver)arc(124,102,128,99,132,102,"#f1d696");
    arc(129,104,127,117,123,120,"#905442");
    arc(123,120,128,123,132,120,"#e0a880");
    for(let k=0;k<9;k++){
      const x=86+k*9,y=61+k*.85;
      oval(x,y,11,14-(k%3),hair,.64);
      arc(x-8,y+2,x-6,y-9,x+4,y-10,glint,1.7);
    }
    if(!silver)for(let n=0;n<7;n++){
      oval(82+n*1.6,83+n*12,10,11,hair,n%2?.7:-.7);
      oval(79+n*1.6,79+n*12,3,6,glint,.5);
    }
    oval(128,208,6,7,silver?"#255e64":"#872b48");oval(126,206,2,2,"#ffe0a3");
  }else if(index===2){
    for(const [x,y,w] of [[38,109,47],[88,76,62],[155,120,56]]){
      ctx.fillStyle="#14223388";ctx.fillRect(x+w*.67,y,w*.33,223-y);
      for(let k=0;k<3;k++){
        const ax=x+9+k*(w-16)/2;
        ctx.fillStyle=k===1?"#f5bf67":"#283c54";ctx.fillRect(ax,y+13,5,14);
        oval(ax+2.5,y+13,2.5,4,ctx.fillStyle);
      }
      for(let n=0;n<5;n++)arc(x+n*3,y-n*5,x+w*.25,y-n*5,x+w-3*n,y-n*5,"#cfa66366",1);
    }
    for(let n=0;n<11;n++)arc(30+n*18,220,45+n*18,193-n%4*9,51+n*18,220,"#172c34",8);
  }else{
    for(let n=0;n<6;n++){
      const side=n%2?1:-1,x=128+(side>0?30:-26),y=64+n*25;
      arc(116,y+11,x,y,x+19*side,y-12,"#efd498",1.8);
      for(let j=-1;j<=1;j++)oval(x+j*6,y-13+j*j*3,3,4,"#d68158");
    }
  }
  const edge=ctx.createRadialGradient(123,104,70,128,128,159);
  edge.addColorStop(0,"#17112100");edge.addColorStop(1,"#0c142b99");
  ctx.fillStyle=edge;ctx.fillRect(15,15,226,226);
  ctx.restore();
}
