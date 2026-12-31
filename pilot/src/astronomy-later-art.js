import {Mesh,MeshBuilder,Color3,VertexBuffer} from "@babylonjs/core";
const titles=["REGISTRO DE POSIÇÃO","NOITES DIDÁTICAS A / B","CALENDÁRIO CELESTE","INSTRUMENTO DIDÁTICO","ESCALA APARENTE","CARTA CELESTE","PADRÃO REPETIDO","CONDIÇÕES A / B","LIMITE DE EVIDÊNCIA","ROTA DE ESTUDO","LOCALIZAÇÃO RELATIVA","REVISÃO A / B","PERCURSO GUIADO","CARTA INDIVIDUAL","CORREÇÃO A / B","ARO DE OBSERVAÇÃO","GUIA G-25","ARCO DE ACHADOS","REVISÃO DE EXTENSÕES","MAPA PESSOAL"];
const colors={blue:"#79c1d0",gold:"#e5bd69",silver:"#c5d2da",ink:"#263947",bronze:"#a98651",red:"#a26c64"};
export function paintLaterAstronomyChart(ctx,index,variant){
 const title=titles[index-8];if(!title)return;
 ctx.fillStyle="#243343";ctx.fillRect(15,39,482,265);ctx.strokeStyle="#789394";ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(256,83);ctx.lineTo(256,287);ctx.moveTo(45,177);ctx.lineTo(467,177);ctx.stroke();
 ctx.textAlign="center";ctx.fillStyle="#f6e6c6";ctx.font="bold 19px sans-serif";ctx.fillText(title,256,64);
 const dot=(x,y,r,color,kind="circle")=>{ctx.fillStyle=color;ctx.beginPath();if(kind==="diamond"){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();}else if(kind==="triangle"){ctx.moveTo(x,y-r);ctx.lineTo(x+r,y+r);ctx.lineTo(x-r,y+r);ctx.closePath();}else ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
 const text=(label,x,y)=>{ctx.font="bold 17px sans-serif";ctx.fillStyle="#e7dfcd";ctx.fillText(label,x,y);};
 dot(256,94,7,colors.bronze);text("N",256,83);
 if(index===8||index===13){dot(108,177,17,colors.blue,"diamond");dot(402,177,17,colors.gold,"triangle");dot(256,257,15,colors.silver);text("O",108,211);text("L",402,211);text("S",256,287);if(index===13)text("LEGENDA: LOSANGO · CÍRCULO · TRIÂNGULO",256,119);}
 else if(index===9){dot(108,177,14,colors.blue);dot(variant?402:256,variant?177:225,14,colors.gold);text("A · REFERÊNCIA FIXA",117,211);text(variant?"B · COMPARADA":"B · A CONFERIR",variant?402:256,variant?211:259);}
 else if(index===10){ctx.strokeStyle=colors.bronze;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(256,177,152,82,0,0,Math.PI*2);ctx.stroke();dot(104,177,13,colors.blue);dot(256,94,13,colors.silver,"triangle");dot(408,177,13,colors.gold,"diamond");text("JANELA I",104,214);text("II",256,127);text("III",408,214);text("ORDEM SIMULADA",256,268);}
 else if(index===11){ctx.strokeStyle=colors.bronze;ctx.lineWidth=4;ctx.beginPath();ctx.arc(256,176,67,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=colors.gold;ctx.beginPath();ctx.moveTo(256,176);ctx.lineTo(variant?256:340,variant?100:204);ctx.stroke();dot(402,177,14,variant?colors.blue:colors.red);text(variant?"ALINHADO":"A CONFERIR",402,220);text("MARCO FIXO",256,278);}
 else if(index===12){dot(110,177,19,colors.blue);dot(400,177,40,colors.gold);for(let i=0;i<8;i++){ctx.fillStyle=colors.silver;ctx.fillRect(212+i*12,224,2,12);}text("MENOR",110,220);text("MAIOR",400,233);text(variant?"DISTÂNCIA NÃO DETERMINADA":"RÉGUA DE COMPARAÇÃO",256,278);}
 else if(index===14){dot(108,177,17,colors.blue,"diamond");dot(402,177,17,colors.blue,"diamond");dot(256,257,15,colors.silver);text("REPETIÇÃO",256,120);}
 else if(index===15){dot(108,177,14,colors.blue);if(variant){ctx.fillStyle="#435365";ctx.fillRect(335,113,126,125);ctx.strokeStyle=colors.silver;ctx.strokeRect(335,113,126,125);text("ENCOBERTO",398,178);}else dot(402,177,14,colors.gold);text(variant?"B · CONDIÇÃO":"A · LEGÍVEL",256,266);}
 else if(index===16){dot(90,177,10,colors.blue);dot(132,177,10,colors.gold);text("PAR",112,211);text("SEM ESCALA",390,177);}
 else if(index===17){ctx.strokeStyle=colors.gold;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(108,177);ctx.lineTo(256,94);ctx.lineTo(402,177);ctx.stroke();dot(108,177,14,colors.blue);dot(256,94,14,colors.silver);dot(402,177,14,colors.gold);text("I",108,211);text("II",256,126);text("III",402,211);}
 else if(index===18){dot(108,177,17,colors.blue,"diamond");dot(402,177,18,colors.gold,"triangle");dot(256,257,12,colors.silver);text("IDENTIFICAR CADA MARCA",256,120);}
 else if(index===19){dot(108,177,13,colors.blue,"diamond");dot(256,257,14,colors.silver);if(variant)dot(402,177,15,colors.gold,"triangle");text(variant?"B · MARCA ADICIONAL":"A · REGISTRO INICIAL",256,120);}
 else if(index===20){dot(108,177,14,colors.blue);dot(402,177,14,colors.gold);text("I · OESTE",108,213);text("II · LESTE",402,213);text("REFERÊNCIA PRIMEIRO",256,118);}
 else if(index===21){dot(108,177,17,colors.gold,"triangle");dot(256,257,14,colors.silver);dot(402,177,17,colors.blue,"diamond");text("LEITURA INDIVIDUAL",256,118);}
 else if(index===22){dot(108,177,15,colors.blue);ctx.strokeStyle=colors.red;ctx.strokeRect(335,145,130,64);text(variant?"B · AZUL O":"A · AZUL L?",400,180);text(variant?"CORREÇÃO REGISTRADA":"CONFERIR A REFERÊNCIA",256,266);}
 else if(index===23){ctx.strokeStyle=colors.bronze;ctx.lineWidth=4;ctx.beginPath();ctx.arc(256,176,65,0,Math.PI*2);ctx.stroke();ctx.strokeStyle=colors.gold;ctx.beginPath();ctx.moveTo(256,176);ctx.lineTo(variant?256:326,variant?95:146);ctx.stroke();dot(402,177,14,variant?colors.blue:colors.red);text(variant?"ARO ALINHADO":"ARO A CONFERIR",398,222);}
 else if(index===24){dot(108,177,16,colors.silver);dot(402,177,17,colors.blue,"diamond");text("G-25",108,211);text("SEM ESCALA",402,211);text("CÓDIGO · REFERÊNCIA · LIMITE",256,270);}
 else if(index===25){ctx.strokeStyle=colors.gold;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(108,177);ctx.quadraticCurveTo(256,300,402,177);ctx.stroke();dot(108,177,13,colors.blue);dot(256,239,13,colors.silver);dot(402,177,13,colors.gold);text("ARCO DIDÁTICO",256,120);}
 else if(index===26){dot(108,177,11,colors.blue);dot(256,257,21,colors.silver);dot(402,177,33,colors.gold);text("PEQUENO",108,211);text("MAIOR APARENTE",395,230);}
 else if(index===27){dot(108,177,17,colors.blue,"diamond");dot(256,257,14,colors.silver);dot(402,177,17,colors.gold,"triangle");text(variant?"MAPA PESSOAL · CONFERIDO":"MAPA PESSOAL · EM LEITURA",256,120);}


}
export function createAstronomyLaterModel(scene,parent,material,index,variant){
 if(index<8||index>27)return null;
 const parts=[],make=(shape,name,x,y,z,w,h,d,color,rotation=0)=>{
  const m=shape==="sphere"?MeshBuilder.CreateSphere(name,{diameter:1,segments:5},scene):(shape==="disc"||shape==="triangle")?MeshBuilder.CreateCylinder(name,{diameter:1,height:1,tessellation:shape==="triangle"?3:12},scene):shape==="ring"?MeshBuilder.CreateTorus(name,{diameter:1,thickness:.06,tessellation:16},scene):MeshBuilder.CreateBox(name,{size:1},scene);
  m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.y=rotation;
  const c=Color3.FromHexString(color),a=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<a.length;i+=4)a.set([c.r,c.g,c.b,1],i);m.setVerticesData(VertexBuffer.ColorKind,a);m.computeWorldMatrix(true);parts.push(m);return m;
 };
 const mark=(shape,x,z,size,color)=>make(shape,"observatory-marker",x,.055,z,size,.055,size,color,shape==="box"?Math.PI/4:0);
 const ruler=(x,z)=>{make("box","Scale rail",x,.03,z,.42,.026,.055,colors.bronze);for(let i=0;i<7;i++)make("box","Scale tick",x-.18+i*.06,.052,z,.012,.013,.066,colors.silver);};
 if(index===8||index===13){
  mark("box",-.33,0,.12,colors.blue);mark("disc",0,.32,.11,colors.silver);make("triangle","Triangular reference",.33,.05,0,.12,.055,.12,colors.gold,Math.PI/4);
  mark("box",0,-.36,.07,colors.bronze);if(index===13){ruler(0,.17);make("box","Legend plaque",0,.026,-.2,.33,.027,.075,colors.ink);}
 }else if(index===9){
  mark("box",0,-.36,.07,colors.bronze);mark("disc",-.33,0,.13,colors.blue);mark("disc",variant?.33:0,variant?0:.22,.13,colors.gold);
  make("box","Common reference",0,.031,-.12,.33,.025,.025,colors.bronze);
 }else if(index===10){
  make("ring","Calendar ring",0,.039,0,.83,.54,.83,colors.bronze);
  mark("disc",-.34,0,.12,colors.blue);mark("triangle",0,-.35,.11,colors.silver);mark("box",.34,0,.12,colors.gold);
  make("box","Calendar reference",0,.041,.17,.035,.028,.28,colors.bronze);
 }else if(index===11){
  make("disc","Instrument base",0,.031,0,.37,.06,.37,colors.bronze);make("disc","Instrument pillar",0,.16,0,.09,.24,.09,colors.bronze);
  const ring=make("ring","Instrument sighting ring",0,.27,0,.32,.86,.32,colors.bronze);ring.rotation.z=Math.PI/2;ring.rotation.y=variant?0:.47;
  const bar=make("box","Alignment pointer",0,.26,0,.035,.035,.39,colors.gold,variant?0:.65);
  mark("box",0,-.35,.08,colors.silver);mark("disc",.33,0,.11,variant?colors.blue:colors.red);
 }else if(index===14){
  mark("box",-.33,0,.12,colors.blue);mark("box",.33,0,.12,colors.blue);mark("disc",0,.32,.11,colors.silver);mark("box",0,-.36,.07,colors.bronze);
 }else if(index===15){
  mark("disc",-.33,0,.12,colors.blue);mark("box",0,-.36,.07,colors.bronze);
  if(variant)make("box","Máscara de condição",.33,.075,0,.30,.09,.34,colors.ink);else mark("disc",.33,0,.12,colors.gold);
 }else if(index===16){
  mark("disc",-.38,0,.085,colors.blue);mark("disc",-.25,0,.085,colors.gold);mark("box",0,-.36,.07,colors.bronze);make("box","Placa sem escala",.33,.04,0,.27,.045,.14,colors.ink);
 }else if(index===17){
  for(const sign of [-1,1]){make("box","Trilho de rota",sign*.165,.037,-.175,.025,.026,.49,colors.bronze,sign*.76);}
  mark("disc",-.33,0,.13,colors.blue);mark("disc",0,-.35,.13,colors.silver);mark("disc",.33,0,.13,colors.gold);
 }else if(index===18||index===19){
  mark("box",-.33,0,.12,colors.blue);mark("disc",0,.32,.11,colors.silver);mark("box",0,-.36,.07,colors.bronze);
  if(index===18||variant)mark("triangle",.33,0,.12,colors.gold);
  make("box","Legenda de posição",0,.034,-.17,.31,.028,.055,colors.ink);
 }else if(index===20){
  mark("disc",-.33,0,.12,colors.blue);mark("disc",.33,0,.12,colors.gold);mark("box",0,-.36,.07,colors.bronze);ruler(0,.18);
 }else if(index===21){
  mark("triangle",-.33,0,.12,colors.gold);mark("disc",0,.32,.11,colors.silver);mark("box",.33,0,.12,colors.blue);mark("box",0,-.36,.07,colors.bronze);
 }else if(index===22){
  mark("disc",-.33,0,.13,colors.blue);mark("box",0,-.36,.07,colors.bronze);make("box","Ficha A/B",.32,.045,0,.29,.04,.24,variant?colors.blue:colors.red);
  make("box","Registro preservado",.32,.052,.22,.19,.015,.065,colors.ink);
 }else if(index===23){
  make("disc","Base de aro",0,.031,0,.37,.06,.37,colors.bronze);make("disc","Pilar de aro",0,.16,0,.09,.24,.09,colors.bronze);
  const ring=make("ring","Aro de observação",0,.27,0,.32,.86,.32,colors.bronze);ring.rotation.z=Math.PI/2;ring.rotation.y=variant?0:.5;
  make("box","Ponteiro alinhável",0,.26,0,.035,.035,.39,colors.gold,variant?0:.65);
  mark("box",0,-.35,.08,colors.silver);mark("disc",.33,0,.10,variant?colors.blue:colors.red);
 }else if(index===24){
  mark("disc",-.33,0,.12,colors.silver);mark("box",.33,0,.12,colors.blue);mark("box",0,-.36,.07,colors.bronze);make("box","Ficha de referência G-25",-.25,.028,.23,.38,.025,.10,colors.ink);
 }else if(index===25){
  for(const sign of [-1,1])make("box","Trilho do arco",sign*.165,.037,.15,.025,.026,.44,colors.bronze,-sign*.8);
  mark("disc",-.33,0,.12,colors.blue);mark("disc",0,.28,.12,colors.silver);mark("disc",.33,0,.12,colors.gold);
 }else if(index===26){
  mark("disc",-.33,0,.09,colors.blue);mark("disc",0,.32,.15,colors.silver);mark("disc",.33,0,.24,colors.gold);mark("box",0,-.36,.07,colors.bronze);
 }else if(index===27){
  mark("box",-.33,0,.12,colors.blue);mark("disc",0,.32,.11,colors.silver);mark("triangle",.33,0,.12,colors.gold);mark("box",0,-.36,.07,colors.bronze);
  make("box","Ficha do mapa pessoal",0,.035,-.18,.32,.03,.08,variant?colors.gold:colors.ink);
 }else{
  mark("disc",-.32,0,.13,colors.blue);mark("disc",.31,0,.27,colors.gold);ruler(0,.22);
  if(variant)make("box","Unmeasured range plaque",0,.031,-.18,.40,.035,.075,colors.ink);
 }
 const mesh=Mesh.MergeMeshes(parts,true,true,undefined,false,true);mesh.parent=parent;mesh.name=titles[index-8]+" · modelo "+variant;mesh.material=material;mesh.isPickable=false;return mesh;
}
