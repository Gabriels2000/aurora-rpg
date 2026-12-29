// Original local SVG learning plates. Symbols indicate the actual exercise
// state, never autoplay a solution or depend on color alone/real-world time.
const NS="http://www.w3.org/2000/svg";
function svg(doc,w=240,h=104){
 const root=doc.createElementNS(NS,"svg");root.setAttribute("viewBox","0 0 "+w+" "+h);root.setAttribute("aria-hidden","true");return root;
}
function el(doc,parent,tag,attrs){const o=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))o.setAttribute(k,String(v));parent.append(o);return o;}
const palette={ink:"#173445",muted:"#65818a",gold:"#d8b775",leaf:"#6d9c79",light:"#f0d59c",dark:"#152532",paper:"#e7d6ae"};
function drawIcon(doc,parent,kind,x,y,s=1){
 const g=el(doc,parent,"g",{transform:"translate("+x+" "+y+") scale("+s+")",stroke:palette.light,"stroke-width":2.4,"stroke-linecap":"round","stroke-linejoin":"round",fill:"none"});
 const path=d=>el(doc,g,"path",{d});const circle=(cx,cy,r,fill="none")=>el(doc,g,"circle",{cx,cy,r,fill});const rect=(xx,yy,w,h,rx=2)=>el(doc,g,"rect",{x:xx,y:yy,width:w,height:h,rx});
 if(kind==="sun"){circle(0,0,8,palette.gold);for(let i=0;i<8;i++){const a=i*Math.PI/4;path("M"+(Math.cos(a)*12)+" "+(Math.sin(a)*12)+" L"+(Math.cos(a)*17)+" "+(Math.sin(a)*17));}}
 else if(kind==="moon"){path("M8 -16 A17 17 0 1 0 13 12 A13 13 0 0 1 8 -16Z");}
 else if(kind==="star"){path("M0 -17 L5 -5 L17 -5 L8 3 L11 16 L0 8 L-11 16 L-8 3 L-17 -5 L-5 -5 Z");}
 else if(kind==="triangle")path("M0 -15 L15 13 H-15 Z");
 else if(kind==="diamond")path("M0 -16 L15 0 L0 16 L-15 0 Z");
 else if(kind==="square")rect(-14,-14,28,28);
 else if(kind==="empty"){rect(-16,-15,32,30,4);path("M-8 0 H8");}
 else if(kind==="left"||kind==="right"||kind==="up"||kind==="down"||kind==="arrow"){const deg={left:180,right:0,up:-90,down:90,arrow:0}[kind];g.setAttribute("transform","translate("+x+" "+y+") scale("+s+") rotate("+deg+")");path("M-15 0 H15 M7 -8 L15 0 L7 8");}
 else if(kind==="slash")path("M-13 14 L13 -14");
 else if(kind==="backslash")path("M-13 -14 L13 14");
 else if(kind==="line")path("M-15 0 H15");
 else if(kind==="check")path("M-13 0 L-4 10 L15 -12");
 else if(kind==="warning"){path("M0 -16 L16 14 H-16 Z M0 -7 V4");circle(0,9,1.1,palette.light);}
 else if(kind==="eye"){path("M-17 0 Q0 -19 17 0 Q0 19 -17 0Z");circle(0,0,5);}
 else if(kind==="cloud")path("M-15 8 Q-22 1 -13 -5 Q-12 -17 0 -11 Q10 -18 15 -6 Q24 -2 16 8Z");
 else if(kind==="drop")path("M0 -16 C-6 -7 -14 2 -10 10 C-6 19 6 19 10 10 C14 2 6 -7 0 -16Z");
 else if(kind==="book"){path("M0 -12 Q-9 -17 -17 -11 V14 Q-8 10 0 15 Q8 10 17 14 V-11 Q9 -17 0 -12 V15");}
 else if(kind==="scroll"){rect(-12,-15,24,30);path("M-7 -7 H7 M-7 0 H7 M-7 7 H3");}
 else if(kind==="flask"){path("M-5 -15 H5 M-4 -15 V-3 L-13 12 Q0 19 13 12 L4 -3 V-15 M-8 6 Q0 3 8 6");}
 else if(kind==="village"){path("M-18 0 L-10 -9 L-2 0 V14 H-18Z M0 -4 L9 -15 L18 -4 V14 H0Z M6 14 V4 H12 V14");}
 else if(kind==="lily"||kind==="leaf"){path("M0 16 V-5 M0 8 Q-16 -2 -13 7 Q-8 13 0 8 M0 3 Q15 -9 15 0 Q8 7 0 3");if(kind==="lily"){for(let i=0;i<5;i++){const a=i*2*Math.PI/5;el(doc,g,"ellipse",{cx:Math.cos(a)*8,cy:-9+Math.sin(a)*8,rx:5,ry:4,fill:palette.paper});}circle(0,-9,3,palette.gold);}}
 else if(kind==="creature"){circle(-3,0,10);circle(10,-3,6);path("M7 -9 L4 -19 L10 -9 M13 -9 L17 -18 L16 -6 M-9 9 L-12 15 M3 9 L5 15");circle(-15,-1,3);}
 else circle(0,0,12);
 return g;
}
function text(doc,root,value,x,y,size=12,fill=palette.paper){
 const t=el(doc,root,"text",{x,y,"text-anchor":"middle","font-size":size,fill,"font-family":"system-ui, sans-serif","font-weight":600});t.textContent=value;return t;
}
export function lessonOptionArt(doc,kind){const art=svg(doc,48,48);art.classList.add("lesson-option-art");drawIcon(doc,art,kind,24,24,.92);return art;}
export function lessonPlate(doc,plate,step){
 const art=svg(doc,300,120);art.classList.add("lesson-plate-svg");
 el(doc,art,"rect",{x:1,y:1,width:298,height:118,rx:11,fill:"#122532",stroke:"#8aa9ad66"});
 const border=(x,y,w,h)=>el(doc,art,"rect",{x,y,width:w,height:h,rx:7,fill:"#244351",stroke:"#d4b77d88"});
 const label=(v,x,y)=>text(doc,art,v,x,y,11);
 if(plate.kind==="lavender"||plate.kind==="lily"){
  border(20,12,100,94);drawIcon(doc,art,plate.kind==="lavender"?"leaf":"lily",70,53,1.6);
  label(plate.kind==="lavender"?"Lavanda Lunar":"Lírio de Luz",70,99);
  border(136,12,144,94);drawIcon(doc,art,plate.variant==="unknown"?"warning":plate.kind==="lavender"?"moon":"star",209,47,1.32);
  label(plate.variant==="unknown"?"Etiqueta ilegível":"Etiqueta de estudo",209,93);
 }else if(plate.kind==="symbols"){
  border(25,12,116,94);border(160,12,116,94);
  drawIcon(doc,art,"square",83,54,1.1);label("Origem B",83,95);
  drawIcon(doc,art,plate.variant==="triangle-b"?"triangle":"diamond",218,54,1.2);
  label(plate.variant==="unknown"?"Marca ausente":"Destino B",218,95);
 }else if(plate.kind==="community"){
  for(const [i,kind] of ["village","scroll","book"].entries()){
   const x=12+i*97;border(x,12,88,94);drawIcon(doc,art,kind,x+44,51,1.45);label(["Mapa","Registro","Regras"][i],x+44,92);
  }
  if(plate.variant==="fragment"){const warn=el(doc,art,"circle",{cx:246,cy:52,r:22,fill:"#344753","stroke":"#d8b775"});drawIcon(doc,art,"warning",246,52,.94);}
 }else if(plate.kind==="sky"){
  const line=(x1,y1,x2,y2)=>el(doc,art,"line",{x1,y1,x2,y2,stroke:"#88a6ad88","stroke-width":1.5});
  line(150,17,150,103);line(60,60,240,60);
  label("N",150,13);label("S",150,115);label("O",45,64);label("L",255,64);
  el(doc,art,"circle",{cx:150,cy:60,r:29,fill:"none",stroke:"#88a6ad66"});drawIcon(doc,art,"diamond",150,60,.45);
  if(plate.variant!=="covered")drawIcon(doc,art,"star",plate.variant==="west"?93:150,plate.variant==="west"?60:32,.7);
  drawIcon(doc,art,"cloud",211,58,1.35);
 }else if(plate.kind==="lights"){
  const sequence=plate.variant==="b"?["diamond","sun","empty","sun"]:["sun","empty","diamond"];
  const w=sequence.length===4?62:80,start=(300-(w+7)*sequence.length+7)/2;
  sequence.forEach((kind,i)=>{const x=start+i*(w+7);border(x,12,w,94);drawIcon(doc,art,kind,x+w/2,52,1.20);label(step>i?"✓":String(i+1),x+w/2,94);});
 }else if(plate.kind==="creature"){
  border(25,12,124,94);border(160,12,115,94);drawIcon(doc,art,"creature",87,55,1.8);
  drawIcon(doc,art,plate.variant==="calm"?"eye":"left",218,51,1.5);label(plate.variant==="calm"?"Repouso":"Distância",218,92);
 }else if(plate.kind==="rune"){
  const lines=[[101,90,199,90],[101,90,150,25],[150,25,199,90],[124,62,176,62]];
  const show=plate.variant==="trace"?step:plate.variant==="fragment"?2:4;
  for(const [i,[x1,y1,x2,y2]] of lines.entries())el(doc,art,"line",{x1,y1,x2,y2,stroke:i<show?palette.light:"#708b9366","stroke-width":i<show?5:2,"stroke-linecap":"round",...(i>=show?{"stroke-dasharray":"4 5"}:{})});
  label("Thal · terra",150,108);
 }
 return art;
}
