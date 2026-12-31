import {paintSurface} from "./surface-patina.js";
// Three original study objects. They sit on existing furniture, so no
// new collision footprint, no new lights and no new quest/reward state.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,Vector3} from "@babylonjs/core";

export function forbiddenRelics(north,lowerY,upperY,actor){
 const defs=[
  {id:"forbidden-relic-grimoire",label:"Grimório dos Juramentos",x:-7,z:north-27,y:lowerY+.87,floor:lowerY,ax:-7,az:north-25.55,zone:{minX:-8.8,maxX:-5.2,minZ:north-25.8,maxZ:north-23.8},message:"O grimório flutua preso a correntes de bronze. O fecho carrega o juramento dos antigos arquivistas: conhecimento preservado, nunca possuído. A cota permanece indecifrada; não é permitido retirá-lo."},
  {id:"forbidden-relic-astrolabe",label:"Astrolábio das Inscrições Errantes",x:7,z:north-27,y:lowerY+.87,floor:lowerY,ax:7,az:north-25.55,zone:{minX:5.2,maxX:8.8,minZ:north-25.8,maxZ:north-23.8},message:"As inscrições giram em órbitas independentes. A antiga oficina cartográfica registrava alinhamentos arcanos através de símbolos móveis, não de mapas fixos. Observe sem tocar nos anéis."},
  {id:"forbidden-relic-echo",label:"Relicário das Memórias Luminosas",x:29,z:north-33,y:upperY+.72,floor:upperY,ax:29,az:north-34.3,zone:{minX:27,maxX:31.5,minZ:north-36.5,maxZ:north-33.85},message:"Fragmentos de luz circulam dentro da armação de bronze. São ecos preservados de antigos pesquisadores da Academia, sem palavras audíveis. O relicário é parte do acervo; não pode ser levado."}
 ];
 return Object.freeze(defs.map(d=>Object.freeze({...d,zone:Object.freeze(d.zone),anchor:actor(d.id,d.label,d.ax,d.az,{kind:"forbidden-index",radius:1.15,approach:true})})));
}
export function mountForbiddenRelics(scene,parent,defs,mats){
 const {paper,brass,wood,wine,green,amber,dark}=mats;
 const entries=[];
 // Only the redoma needs a new material, no maps or extra lights.
 const glass=new StandardMaterial("forbidden-relic-aged-glass",scene);
 glass.diffuseColor=new Color3(.27,.53,.55);glass.specularColor=new Color3(.45,.57,.58);
 glass.emissiveColor=new Color3(.014,.028,.027);glass.alpha=.16;glass.backFaceCulling=true;glass.disableDepthWrite=true;
 // Bake the existing matte palette into vertex colours, one material per
 // animated group rather than one draw per colour. Amber retains its
 // original emissive shader and glass retains its separate alpha pass.
 const painted=new StandardMaterial("forbidden-relic-painted-palette",scene);
 painted.diffuseColor=Color3.White();painted.specularColor=new Color3(.06,.06,.06);
 const add=(list,material,mesh,x,y,z,rx=0,ry=0,rz=0)=>{mesh.material=material;mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.isPickable=false;
   // Preserve Muse's surface relief on the approved, recovered geometry.
   if(material===brass||material===wood||material===wine||material===paper)
     paintSurface(mesh,material===brass?"metal":"grain",x*7+y*11);
   list.push(mesh);};
 const box=(l,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>add(l,m,MeshBuilder.CreateBox("relic-component",{width:w,height:h,depth:d},scene),x,y,z,rx,ry,rz);
 const ring=(l,m,x,y,z,d,t,rx=0,ry=0,rz=0,segments=16)=>add(l,m,MeshBuilder.CreateTorus("relic-ring",{diameter:d,thickness:t,tessellation:segments},scene),x,y,z,rx,ry,rz);
 const prism=(l,m,x,y,z,diameter,h)=>add(l,m,MeshBuilder.CreateCylinder("relic-prism",{diameterTop:diameter*.1,diameterBottom:diameter,height:h,tessellation:5},scene),x,y,z);
 const cylinder=(l,m,x,y,z,dt,db,h,n=10)=>add(l,m,MeshBuilder.CreateCylinder("relic-turned-piece",{diameterTop:dt,diameterBottom:db,height:h,tessellation:n},scene),x,y,z);
 function stroke(l,m,x1,y1,x2,y2,z,width=.012){box(l,m,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1)+width,width,.012,0,0,Math.atan2(y2-y1,x2-x1));}
 // Original angular archivist signs. Drawn in geometry, so the brass
 // engravings read in both cameras without loading textures.
 function sign(l,m,x,y,z,n,size=.045){
   const forms=[[[0,1],[1,0],[0,-1],[-1,0],[0,1]], [[-1,-1],[0,1],[1,-1],[-1,-1]], [[-1,1],[1,1],[0,0],[1,-1],[-1,-1]], [[0,1],[0,-1],[-1,0],[1,0]], [[-1,-1],[-1,1],[1,0],[-1,-1]]];
   const p=forms[n%forms.length];for(let k=1;k<p.length;k++)stroke(l,m,x+p[k-1][0]*size,y+p[k-1][1]*size,x+p[k][0]*size,y+p[k][1]*size,z,.011);
 }
 function merge(list,node,id){
   const groups=new Map();for(const mesh of list){
     if(mesh.material!==glass&&mesh.material!==amber){const c=mesh.material.diffuseColor,prior=mesh.getVerticesData("color"),colors=new Float32Array(mesh.getTotalVertices()*4);
       for(let i=0;i<colors.length;i+=4){colors[i]=c.r*(prior?.[i]??1);colors[i+1]=c.g*(prior?.[i+1]??1);colors[i+2]=c.b*(prior?.[i+2]??1);colors[i+3]=1;}mesh.setVerticesData("color",colors,false,4);mesh.material=painted;}
     if(!groups.has(mesh.material))groups.set(mesh.material,[]);groups.get(mesh.material).push(mesh);
   }
   for(const [material,parts] of groups){const mesh=parts.length===1?parts[0]:Mesh.MergeMeshes(parts,true,true);if(mesh){mesh.name="relic-"+id+"-"+material.name;mesh.parent=node;mesh.material=material;mesh.isPickable=false;}}
 }
 for(const d of defs){
   const root=new TransformNode(d.id,scene);root.parent=parent;root.position.set(d.x,d.y,d.z);
   const moving=new TransformNode(d.id+"-moving",scene);moving.parent=root;
   const accent=new TransformNode(d.id+"-accent",scene);accent.parent=root;
   const third=new TransformNode(d.id+"-third",scene);third.parent=root;
   const fixed=[],animated=[],secondary=[],tertiary=[];
   if(d.id.endsWith("grimoire")){
     // A raised, bound-leather volume, chained to four riveted mounting
     // blocks on its own layered carved-oak reading pedestal.
     box(fixed,wood,0,.07,0,1.12,.12,.74);box(fixed,brass,0,.155,0,1.02,.045,.65);
     box(fixed,wood,0,.24,0,.82,.13,.52);box(fixed,dark,0,.315,0,.88,.035,.59);
     for(const sx of [-1,1])for(const sz of [-1,1]){
       box(fixed,brass,sx*.45,.20,sz*.27,.11,.13,.10);
       cylinder(fixed,brass,sx*.45,.315,sz*.27,.105,.14,.08,8);
       ring(fixed,brass,sx*.45,.38,sz*.23,.15,.032,Math.PI/2,0,0,10);
       for(let i=0;i<6;i++){const k=i/5;
         ring(fixed,brass,sx*(.45-.16*k),.39+i*.107,sz*(.20-.065*k),.14,.024,Math.PI/2,i%2?Math.PI/2:0,sx*.23,8);}
     }
     moving.position.y=.96;
     box(animated,paper,0,0,0,.62,.82,.19);
     for(let p=0;p<10;p++){const yy=-.34+p*.075;box(animated,brass,0,yy,.101,.59,.008,.012);box(animated,dark,.314,yy,0,.012,.009,.18);}
     for(const face of [-1,1]){
       const zz=face*.14;
       box(animated,wine,0,0,zz,.72,.91,.08);box(animated,wood,0,0,zz+face*.043,.59,.76,.018);
       for(const sx of [-1,1])box(animated,brass,sx*.302,0,zz+face*.055,.024,.74,.024);
       for(const sy of [-1,1])box(animated,brass,0,sy*.383,zz+face*.055,.61,.024,.024);
       for(const sx of [-1,1])for(const sy of [-1,1]){
         box(animated,brass,sx*.287,sy*.368,zz+face*.062,.11,.05,.025,0,0,sx*sy*.55);
         box(animated,amber,sx*.287,sy*.368,zz+face*.079,.032,.032,.025,0,0,Math.PI/4);
       }
       ring(animated,brass,0,.045,zz+face*.066,.30,.024,Math.PI/2,0,0,18);
       sign(animated,amber,0,.045,zz+face*.091,0,.088);
       for(let n=0;n<5;n++){sign(animated,brass,(n-2)*.097,.25,zz+face*.077,n,.026);sign(animated,brass,(n-2)*.097,-.218,zz+face*.077,4-n,.026);}
       box(animated,brass,.27,-.06,zz+face*.077,.16,.12,.039);box(animated,dark,.27,-.06,zz+face*.103,.036,.055,.018);
     }
     // A ribbed rounded spine, two hinge bars, clasp and page marker.
     box(animated,wine,-.33,0,0,.08,.91,.30);
     for(const yy of [-.33,-.17,.17,.33])box(animated,brass,-.33,yy,0,.095,.048,.32);
     for(const sx of [-1,1])for(const sz of [-1,1])ring(animated,brass,sx*.29,-.26,sz*.145,.105,.025,Math.PI/2,0,0,8);
     box(animated,green,.11,-.44,.035,.055,.15,.015,0,0,-.12);
   }else if(d.id.endsWith("astrolabe")){
     // Turned three-tier plinth, fixed calibrated meridian and distinct
     // independently articulated rings with numeral-like angular signs.
     cylinder(fixed,wood,0,.07,0,.79,.91,.12,12);cylinder(fixed,brass,0,.155,0,.73,.81,.047,12);
     cylinder(fixed,wood,0,.24,0,.42,.62,.13,12);cylinder(fixed,brass,0,.36,0,.29,.45,.14,10);
     cylinder(fixed,dark,0,.43,0,.29,.34,.055,10);
     for(let i=0;i<12;i++){const a=i*Math.PI/6;box(fixed,brass,Math.cos(a)*.34,.19,Math.sin(a)*.34,.065,.065,.035,0,-a);}
     const centerY=1.02;moving.position.y=accent.position.y=third.position.y=centerY;
     ring(fixed,brass,0,centerY,0,1.16,.045,Math.PI/2,0,0,24);
     ring(fixed,dark,0,centerY,0,1.04,.035,Math.PI/2,0,0,20);
     for(let i=0;i<24;i++){const a=i*Math.PI/12;box(fixed,brass,Math.cos(a)*.535,centerY+Math.sin(a)*.535,.033,i%3===0?.064:.034,.018,.021,0,0,a);if(i%4===0){for(const face of [-1,1])sign(fixed,amber,Math.cos(a)*.46,centerY+Math.sin(a)*.46,face*.052,i/4,.022);}}
     for(const side of [-1,1])cylinder(fixed,brass,side*.57,centerY,0,.11,.13,.065,8);
     ring(animated,brass,0,0,0,.92,.045,Math.PI/2,0,0,20);
     for(let i=0;i<12;i++){const a=i*Math.PI/6;box(animated,amber,Math.cos(a)*.435,Math.sin(a)*.435,.02,.044,.066,.033,0,0,a);if(i%3===0)sign(animated,brass,Math.cos(a)*.36,Math.sin(a)*.36,.036,i,.022);}
     ring(secondary,green,0,0,0,.70,.032,Math.PI/2,Math.PI/2,0,18);
     ring(secondary,brass,0,0,0,.62,.024,0,0,0,18);
     for(let i=0;i<8;i++){const a=i*Math.PI/4;box(secondary,brass,Math.cos(a)*.30,.018,Math.sin(a)*.30,.037,.022,.065,0,-a);}
     ring(tertiary,brass,0,0,0,.38,.027,Math.PI/2,0,0,14);
     prism(tertiary,amber,0,0,0,.16,.28);box(tertiary,brass,0,0,0,.032,.35,.029,0,0,Math.PI/3);
   }else{
     // Bell-shaped, faceted glass dome on a substantial brass/wood foot.
     // Tall forged frame reads in silhouette even with glass disabled.
     cylinder(fixed,wood,0,.075,0,.72,.86,.13,12);cylinder(fixed,brass,0,.16,0,.70,.76,.06,12);
     cylinder(fixed,wood,0,.25,0,.58,.67,.12,10);cylinder(fixed,dark,0,.32,0,.70,.63,.04,12);
     ring(fixed,brass,0,.35,0,.68,.042,0,0,0,18);
     const profile=[new Vector3(.33,.36,0),new Vector3(.33,.86,0),new Vector3(.31,1.05,0),new Vector3(.25,1.20,0),new Vector3(.13,1.33,0),new Vector3(0,1.37,0)];
     add(fixed,glass,MeshBuilder.CreateLathe("relicarium-aged-redoma",{shape:profile,tessellation:18,cap:Mesh.CAP_START},scene),0,0,0);
     for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a),z=Math.sin(a);
       cylinder(fixed,brass,x*.32,.39,z*.32,.082,.12,.10,6);
       box(fixed,brass,x*.326,.65,z*.326,.043,.58,.043);
       box(fixed,brass,x*.30,.99,z*.30,.046,.30,.046,0,-a,a>Math.PI?-.18:.18);
       box(fixed,brass,x*.20,1.20,z*.20,.041,.28,.041,0,-a,a>Math.PI?-.40:.40);
       box(fixed,amber,x*.36,.19,z*.36,.055,.055,.055,0,-a,Math.PI/4);
     }
     ring(fixed,brass,0,.94,0,.65,.028,0,0,0,18);ring(fixed,brass,0,1.33,0,.25,.034,0,0,0,12);
     cylinder(fixed,brass,0,1.37,0,.18,.26,.09,10);prism(fixed,brass,0,1.47,0,.19,.16);
     ring(fixed,brass,0,1.58,0,.15,.029,Math.PI/2,0,0,10);
     moving.position.y=.78;accent.position.y=.78;third.position.y=.78;
     for(let i=0;i<7;i++){const a=i*Math.PI*2/7;prism(animated,amber,Math.cos(a)*.19,(i%3-1)*.128,Math.sin(a)*.19,.075,.14);}
     ring(animated,green,0,0,0,.39,.022,0,0,.42,18);
     prism(secondary,amber,0,0,0,.15,.35);prism(secondary,amber,0,-.09,0,.12,.22);
     ring(tertiary,brass,0,0,0,.43,.018,Math.PI/2,0,0,16);
   }
   merge(fixed,root,d.id+"-fixed");merge(animated,moving,d.id+"-animated");merge(secondary,accent,d.id+"-accent");merge(tertiary,third,d.id+"-third");
   root.setEnabled(false);entries.push({d,root,moving,accent,third,baseY:moving.position.y});
 }
 return {
   inspect(id){
     const a=entries.find(item=>item.d.id===id);
     if(!a?.root.isEnabled())return false;
     a.started=null;
     return true;
   },
   update(position,near,t,inside){
    for(const a of entries){const visible=inside&&Math.hypot(a.d.x-position.x,a.d.z-position.z)<(near?10:17);
      if(a.root.isEnabled(false)!==visible)a.root.setEnabled(visible);
      if(!visible){a.started=undefined;continue;}
      if(a.started===null)a.started=t;
      const phase=a.started===undefined?1:Math.min(1,(t-a.started)/1.45);
      const pulse=phase===1?0:Math.sin(Math.PI*phase)**2;
      a.inspection=pulse;
      if(a.d.id.endsWith("grimoire")){a.moving.position.y=a.baseY+Math.sin(t*1.4)*.035;a.moving.rotation.y=Math.sin(t*.7)*.075+.46*pulse;}
      else if(a.d.id.endsWith("astrolabe")){a.moving.rotation.z=t*.32+pulse*1.18;a.accent.rotation.y=t*.54-pulse*.78;a.third.rotation.x=-t*.69;}
      else{a.moving.position.y=a.baseY+Math.sin(t*1.1)*.045+.18*pulse;a.moving.rotation.y=t*.47;a.accent.rotation.z=t*.23;a.third.rotation.y=-t*.39;}
    }
   },
   dispose(){glass.dispose();painted.dispose();},
   status:()=>entries.map(a=>({id:a.d.id,visible:a.root.isEnabled(),inspection:a.inspection??0,meshes:a.root.getChildMeshes().length,triangles:a.root.getChildMeshes().reduce((n,m)=>n+m.getTotalIndices()/3,0),position:a.moving.position.asArray(),rotation:a.moving.rotation.asArray(),accent:a.accent.rotation.asArray(),third:a.third.rotation.asArray()}))
 };
}
