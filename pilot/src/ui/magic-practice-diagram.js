// Low-cost inline SVG for the current accepted step of a classroom simulation.
// No renderer scene, audio, external asset, or world spell state is involved.
const svgNS="http://www.w3.org/2000/svg";
const kinds=new Set(["focus","stance","lumen","trace","beam","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera","custodia_minor","refectio_minor","clarus","rune","rune-evidence","sky-navigation","visual-rhythm-a","visual-rhythm-b","creature-observation","vor"]);
export function magicPracticeDiagram(doc,kind,step,total,gesturePattern=null){
  if(!kinds.has(kind))return null;
  const svg=doc.createElementNS(svgNS,"svg");
  const create=(tag,attrs)=>{const node=doc.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));svg.append(node);return node;};
  const shape=(x,y,w,h,fill,stroke="#c5b27c",rx=5)=>create("rect",{x,y,width:w,height:h,rx,fill,stroke,"stroke-width":2});
  const circle=(cx,cy,r,fill,stroke="#c5b27c")=>create("circle",{cx,cy,r,fill,stroke,"stroke-width":2});
  const path=(d,stroke="#c6dbe3",width=3,fill="none",extra={})=>create("path",{d,fill,stroke,"stroke-width":width,"stroke-linecap":"round","stroke-linejoin":"round",...extra});
  const active=step/Math.max(1,total);
  svg.setAttribute("viewBox","0 0 280 90");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("focusable","false");
  svg.classList.add("magic-practice-svg");
  shape(2,2,276,86,"#102533","#748c9b",11);
  path("M18 71H262","#52728a",1);
  if(kind==="focus"){
    circle(90,43,27,"#253d4f");circle(90,43,9,step?"#edcf80":"#546779");
    circle(190,43,27,"#253d4f","#688497");circle(190,43,9,"#445c6e","#688497");
    if(step>0)circle(90,43,18,"none","#ecc66d");
    if(step>1)path("M90 11V23M90 63V75M58 43H70M110 43H122","#9ed7e7",2);
  }else if(kind==="stance"){
    circle(140,20,8,"#d9bf8b");
    path("M140 29V52M140 52L115 72M140 52L165 72","#d9bf8b",4);
    path(step?"M140 34L162 42L179 35":"M140 34L151 53L166 57","#b9d8da",4);
    path("M140 34L125 46L114 43","#b9d8da",4);
    shape(105,73,70,4,step?"#72ab95":"#658093",step?"#72ab95":"#658093",2);
  }else if(kind==="lumen"){
    shape(185,25,53,36,"#273845");
    path("M204 38H224M200 46H222M205 54H217",step>1?"#fff2b5":"#617c8b",2);
    path("M48 55L77 43","#ac8f5b",5);
    if(step>1){path("M78 43L186 25L186 61Z","#dfbc65",1,"#d7af5950");circle(79,43,6,"#ffdf8d","#fff1af");}
  }else if(kind==="trace"&&gesturePattern){
    const p=q=>[35+210*q[0],8+74*q[1]];
    path("M"+gesturePattern.points.map(q=>p(q).join(" ")).join("L"),"#c7c9a4",2,"none",{"stroke-dasharray":"5 5"});
    gesturePattern.waypoints.forEach((q,i)=>circle(...p(q),3.8,i===0?"#ffe49c":"#486c73"));
  }else if(kind==="trace"){
    const points=[[42,55],[95,23],[156,56],[232,24]];
    const n=total===3?3:4;
    const guide=points.slice(0,n).map(p=>p.join(" ")).join("L");
    path("M"+guide,"#678295",2,"none",{"stroke-dasharray":"4 5"});
    const segmentCount=Math.min(n-1,step);
    if(segmentCount>0)path("M"+points.slice(0,segmentCount+1).map(p=>p.join(" ")).join("L"),"#f2d889",4);
    for(let i=0;i<n;i++)circle(...points[i],4,i<=segmentCount&&step>0?"#ffe69e":"#3f5868");
  }else if(kind==="beam"){
    for(const [x,y] of [[226,22],[226,45],[226,68]])circle(x,y,9,y===45&&step>1?"#d0aa68":"#31465a");
    path("M48 54L77 45","#ae9865",5);
    if(step>0)path("M78 45H214",step>1?"#ffe09a":"#6b96ab",step>1?3:1,"none",step>1?{}:{"stroke-dasharray":"5 6"});
  }else if(kind==="ventus"){
    shape(31,55,218,16,"#293e4c","#857a57",4);
    path("M200 52V72","#d0bc80",2);
    const x=step>1?187:72;
    path(`M${x} 53q14 -29 28 -24q-6 23 -28 24Zm0 0l19 -13`,"#e4cf9b",2,"#8daab5");
    if(step>0)for(let i=0;i<3;i++)path(`M33 ${20+i*11}q65 -12 132 9`,"#91dce2",2,"none",{"stroke-dasharray":step>1?"":"4 5"});
  }else if(kind==="motus"){
    shape(31,48,217,23,"#334f57","#807c55",3);
    shape(199,45,32,29,"#142f42","#8ac3a7",3);
    const x=step>1?202:60;
    shape(x,48,26,23,"#bd9b5b","#f1d68b",2);
    if(step===1)path("M85 42H214M205 34L215 42L205 50","#8ed3ed",2);
  }else if(kind==="aqua"){
    for(const x of [82,164]){
      path(`M${x} 22L${x+5} 72H${x+42}L${x+47} 22`,"#b5ccd9",3);
      path(`M${x+5} 47H${x+42}`,"#ddb975",1,"none",{"stroke-dasharray":"4 4"});
      if(active>=.5&&(x===82||active>=.75))shape(x+7,48,33,20,"#4d9dc5","#81d9e4",2);
    }
    if(step===1)path("M60 12Q84 16 102 31","#91dce2",2);
  }else if(kind==="flamma_minor"){
    shape(38,48,65,20,"#52616b","#d8b77c");shape(48,36,45,12,step>1?"#f0a05b":"#726050");
    shape(134,27,106,30,"#283d49");shape(151,37,71,10,"#102533","#748c9b",2);
    shape(177,37,17,10,"#d99658","#e9c48c",2);
    if(step>=3)shape(151,37,33,10,"#f0a05b","#e9c48c",2);
    path("M100 41L130 41","#e9b477",step>1?3:1);
    if(step>=4)path("M240 63L248 70L261 56","#90d7b3",3);
  }else if(kind==="aeris_levitas"){
    shape(96,67,88,8,"#826d4a","#e5cb93");path("M86 64V14H194V64","#a1b8bf",3);path("M94 26H186","#b1efd6",2,"none",{"stroke-dasharray":"5 4"});
    const y=step===3?26:60;shape(128,y-7,24,9,"#b1efd6","#eef7db");if(step===3)path("M109 53V31M104 37L109 28L114 37","#b1efd6",2);if(step>=4)path("M200 57L211 64L224 51","#90d7b3",3);
  }else if(kind==="sphaera"){
    circle(140,42,30,"none","#d6c2aa");const el=doc.createElementNS("http://www.w3.org/2000/svg","ellipse");el.setAttribute("cx","140");el.setAttribute("cy","42");el.setAttribute("rx",step>=3?"28":"17");el.setAttribute("ry",step>=3?"28":"34");el.setAttribute("fill","#eea9ca");el.setAttribute("stroke","#f9deea");svg.append(el);if(step>=4)path("M185 60L194 68L210 52","#90d7b3",3);
  }else if(kind==="custodia_minor"){
    shape(166,24,52,43,"#596d83","#d8bb84");path("M145 18Q112 42 145 72",step>=2?"#68b8f3":"#8da2b0",step>=2?5:2);const xx=step===3?119:54;circle(xx,44,8,"#ffe0a4");if(step>=3)path("M99 33L111 44L99 55","#68b8f3",3);if(step>=4)path("M229 57L238 65L252 51","#90d7b3",3);
  }else if(kind==="refectio_minor"){
    circle(140,43,32,"none","#d6bd87");const offset=step>=3?0:18;
    for(let i=0;i<3;i++){const a=i*2*Math.PI/3,dx=Math.cos(a)*offset,dy=Math.sin(a)*offset;const x=140+dx,y=43+dy,b=a+2*Math.PI/3;path("M"+x+" "+y+"L"+(x+25*Math.cos(a))+" "+(y+25*Math.sin(a))+"A25 25 0 0 1 "+(x+25*Math.cos(b))+" "+(y+25*Math.sin(b))+"Z","#fff1c5",2,"#c7a76c");}if(step>=4)path("M187 62L197 70L211 55","#90d7b3",3);
  }else if(kind==="sky-navigation"){
    shape(35,8,210,70,"#1a3444","#9db6be",6);
    // Printed practice chart, not live sky data or a real-world clock.
    for(const [x,y] of [[71,22],[98,34],[155,18],[192,31]])circle(x,y,2.5,step>=3?"#f7de97":"#7793a7");
    path("M52 65H74M56 60H78M60 55H82","#adbdc7",2);
    circle(213,58,11,step>=1?"#c7a76b":"#546d7c");
    if(step>=2)path("M70 56L103 50L164 50L213 58","#a3d4bd",3,"none",{"stroke-dasharray":"5 4"});
    if(step>=4)path("M207 65L158 69L108 66L65 66M75 60L65 66L75 71","#f0d39b",2);
  }else if(kind==="visual-rhythm-a"||kind==="visual-rhythm-b"){
    const marks=kind==="visual-rhythm-a"?["circle","circle","pause","diamond"]:["diamond","pause","circle","diamond"];
    for(const [i,mark] of marks.entries()){
      const x=62+i*52,done=i<step,ink=done?"#eed08a":"#8ca7b7";
      shape(x-23,18,46,50,done?"#284f43":"#203846",i===step?"#ffdf99":"#678293",6);
      if(mark==="circle")circle(x,43,9,done?"#c6a763":"none",ink);
      else if(mark==="pause")path("M"+(x-12)+" 43H"+(x+12),ink,3);
      else path("M"+x+" 30L"+(x+11)+" 43L"+x+" 56L"+(x-11)+" 43Z",ink,3,done?"#9a7740":"none");
    }
  }else if(kind==="creature-observation"){
    path("M34 60H104","#9bb6c4",2);circle(38,55,6,step?"#b6dcac":"#778f9a");
    path("M111 16V68","#e0b879",2,"none",{"stroke-dasharray":"4 5"});
    const shift=step>=2?20:0;
    circle(170+shift,54,13,"#a2a68e","#dcc6a5");circle(190+shift,44,11,"#a2a68e","#dcc6a5");
    path("M"+(186+shift)+" 35L"+(183+shift)+" 19M"+(193+shift)+" 35L"+(198+shift)+" 18","#dcc6a5",5);
    if(step>=2)path("M148 67H201M194 61L201 67L194 73","#a3d7bd",2);
  }else if(kind==="vor"){
    shape(75,8,130,70,"#263a46","#b7a573",8);
    ["M102 60L140 21","M140 21L178 60","M102 60H178"].forEach((d,i)=>path(d,step>i?"#f9db93":"#627f8d",step>i?4:2,"none",step>i?{}:{"stroke-dasharray":"4 6"}));
  }else if(kind==="rune"||kind==="rune-evidence"){
    shape(75,8,130,70,"#263a46","#b7a573",8);
    const stroke="#f9db93",guide="#627f8d",evidence=kind==="rune-evidence";
    const lines=["M102 60L140 21","M140 21L178 60","M117 45H163"];
    lines.forEach((d,i)=>path(d,(evidence?i<2:step>=i+2)?stroke:guide,(evidence?i<2:step>=i+2)?4:2,"none",(evidence?i<2:step>=i+2)?{}:{"stroke-dasharray":"4 6"}));
    if(step>0)path("M86 72H194","#9acbb1",2);
    if(evidence&&step>=2)circle(140,45,30,"none","#9adce9");
  }else if(kind==="clarus"){
    shape(47,18,76,47,"#2b4a58");shape(155,18,76,47,"#2b4a58");
    const sharp=step>1;
    path("M65 51L84 31L105 51",sharp?"#ccf6ff":"#688b9c",sharp?4:2,"none",sharp?{}:{"stroke-dasharray":"2 5"});
    path("M173 51L192 31L212 51Z",sharp?"#b1cfda":"#688b9c",sharp?3:2,"none",sharp?{}:{"stroke-dasharray":"2 5"});
    if(step>2)path("M66 74L75 80L89 68","#90d7b3",3);
  }
  return svg;
}
