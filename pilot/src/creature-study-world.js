import {Mesh,MeshBuilder,VertexBuffer,VertexData,StandardMaterial,DynamicTexture,Color3} from "@babylonjs/core";
import {creatureStudyLayout,creatureStudyView} from "./creature-study.js";
// A model and habitat in a single colored low-poly batch. Movable replicas
// are rigid wooden miniatures; no immersive simulation of animal handling.
export function mountCreatureStudy(scene,parent,plan){
 const layout=creatureStudyLayout(plan);if(!layout)return null;const d=layout.desk;
 const mat=new StandardMaterial("creature-study-wood-painted",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();mat.emissiveColor=new Color3(.13,.13,.12);
 const build=(name,parts)=>{const meshes=parts.map(p=>{const m=p.shape==="sphere"?MeshBuilder.CreateSphere(name,{diameter:1,segments:6},scene):MeshBuilder.CreateBox(name,{size:1},scene);
 m.position.set(p.x,p.y,p.z);m.scaling.set(p.w,p.h,p.d);m.rotation.z=p.tilt??0;const color=Color3.FromHexString(p.color);m.setVerticesData(VertexBuffer.ColorKind,Array.from({length:m.getTotalVertices()},()=>[color.r,color.g,color.b,1]).flat(),false);m.computeWorldMatrix(true);return m;});
 const m=Mesh.MergeMeshes(meshes,true,true,undefined,false,true);m.name=name;m.parent=parent;m.material=mat;return m;};
 const sx=d.w/3.5,sz=d.d/1.15;
 const b=(x,y,z,w,h,depth,color,shape="box",tilt=0)=>y>.16?({x:d.x+(x-d.x)*sx,y,z:d.z+(z-d.z)*sz,w:w*sx,h,d:depth*sz,color,shape,tilt}):({x,y,z,w,h,d:depth,color,shape,tilt}),base=d.h+.07;
 const scenery=[b(d.x-.53,base+.04,d.z,2.22,.08,1.04,"#887859"),b(d.x-.53,base+.09,d.z+.31,2.20,.025,.30,"#baba84"),
 b(d.x-.53,base+.10,d.z-.29,2.18,.025,.43,"#51664c"),b(d.x-1.18,base+.32,d.z-.35,.90,.48,.36,"#415748"),
 b(d.x-1.18,base+.59,d.z-.36,1.03,.13,.45,"#66553a")];
 for(let j=0;j<5;j++)scenery.push(b(d.x-1.49+j*.45,base+.22,d.z+.03,.08,.29,.08,"#c4a16a"));
 scenery.push(b(d.x-.58,base+.32,d.z+.03,1.91,.055,.07,"#c4a16a"));
 for(const a of layout.actors.filter(a=>a.key==="path"||a.key==="retreat"||a.key==="observe")){
 scenery.push(b(a.x,.085,a.z,.66,.035,.39,a.key==="retreat"?"#e4c67d":"#83a6a0"));
 scenery.push(b(a.x,.108,a.z,.28,.012,.09,"#293b43"));
 }
 const fixed=build("creature-study-habitat-and-floor-marks",scenery);
 function replica(name,x,z,tensed){const y=base+.12,c="#b59b79",head=tensed?y+.22:y+.34;return build(name,[
 b(x,y+.13,z,.47,.28,.31,c,"sphere"),b(x+.24,head,z,.22,.22,.22,c,"sphere"),b(x+.28,head+.18,z-.062,.075,.25,.08,"#d2b78c","sphere",tensed?-.61:.08),b(x+.28,head+.18,z+.062,.075,.25,.08,"#d2b78c","sphere",tensed?-.61:.08),
 b(x-.24,y+.15,z,.13,.13,.13,c,"sphere"),b(x+.10,y+.023,z+.09,.13,.06,.10,"#907758"),b(x+.10,y+.023,z-.09,.13,.06,.10,"#907758"),b(x+.32,head+.025,z+.08,.035,.035,.035,"#3e392c","sphere")
 ]);}
 const calm=replica("creature-study-replica-a",d.x+.31,d.z-.21,false),withdrawn=replica("creature-study-replica-b",d.x-.70,d.z-.20,true);
 // Separate original maquettes for the two canonical study names, not live
 // species assets. Exactly one replica is enabled for the current exercise.
 const cat=(name,x,z,covered)=>{const y=base+.11,col="#a98cbd",head=y+.34;return build(name,[b(x,y+.18,z,.48,.29,.29,col,"sphere"),b(x+.25,head,z,.24,.25,.25,col,"sphere"),b(x+.22,head+.16,z-.08,.09,.19,.09,"#ddc19d","sphere",-.14),b(x+.22,head+.16,z+.08,.09,.19,.09,"#ddc19d","sphere",-.14),b(x+.32,head+.025,z+.10,.045,.04,.04,"#344c55","sphere"),b(x+.12,y+.022,z-.09,.115,.08,.095,"#d6b7cd"),b(x+.12,y+.022,z+.09,.115,.08,.095,"#d6b7cd"),...(!covered?[b(x-.35,y+.29,z,.29,.09,.09,"#b49dca","sphere",-.55)]:[])]);};
 const owl=(name,x,z,open)=>{const y=base+.12,col="#b99766";return build(name,[b(x,y+.23,z,.35,.45,.29,col,"sphere"),b(x+.02,y+.51,z,.32,.30,.28,"#e2c990","sphere"),b(x+.09,y+.54,z+.105,.083,.083,.055,"#34454e","sphere"),b(x-.07,y+.54,z+.105,.083,.083,.055,"#34454e","sphere"),b(x+.01,y+.47,z+.18,.085,.09,.07,"#dda457","sphere"),b(x-.15-(open?.15:0),y+.26,z,.19+(open?.32:0),.34,.065,"#8b7452","sphere",open?-.7:0),b(x+.15+(open?.15:0),y+.26,z,.19+(open?.32:0),.34,.065,"#8b7452","sphere",open?.7:0),b(x,y+.01,z,.45,.09,.33,"#6a624c")]);};
 const catA=cat("Lumifelis · modelo A",d.x+.31,d.z-.21,false),catB=cat("Lumifelis · modelo B",d.x-.70,d.z-.20,true),owlA=owl("Corujalume · modelo A",d.x+.31,d.z-.21,false),owlB=owl("Corujalume · modelo B",d.x+.31,d.z-.21,true),replicas=[calm,withdrawn,catA,catB,owlA,owlB];
 const fox=(name,x,z,covered)=>{const y=base+.13,col="#a98562";return build(name,[b(x,y+.19,z,.66,.30,.29,col,"sphere"),b(x+.34,y+.34,z,.25,.24,.24,col,"sphere"),b(x+.48,y+.31,z,.20,.14,.15,"#d5b28b","sphere"),b(x+.53,y+.34,z+.035,.05,.045,.05,"#35414a","sphere"),b(x+.31,y+.54,z-.08,.11,.24,.10,"#ddbb99","box",-.25),b(x+.31,y+.54,z+.08,.11,.24,.10,"#ddbb99","box",-.25),b(x-.36,y+.17,z,.42,.18,.19,"#94673e","sphere",-.35),...(!covered?[b(x-.54,y+.22,z,.15,.14,.17,"#eee1bf","sphere")]:[]),b(x-.20,y+.01,z-.09,.115,.07,.1,"#856245"),b(x+.20,y+.01,z+.09,.115,.07,.1,"#856245")]);};
 const crystal=(name,x,z,darkVariant)=>{const y=base+.12,c=darkVariant?"#567b9c":"#8fc3d3",accent=darkVariant?"#8699c2":"#d0e4de";return build(name,[b(x,y+.17,z,.40,.33,.38,c,"sphere"),b(x+.21,y+.35,z,.25,.25,.23,accent,"sphere"),b(x+.21,y+.58,z-.08,.10,.31,.12,c,"box",-.1),b(x+.21,y+.58,z+.08,.10,.31,.12,c,"box",.1),b(x-.21,y+.2,z,.14,.14,.14,accent,"sphere"),b(x+.28,y+.4,z+.09,.043,.043,.043,"#35535f","sphere"),b(x+.06,y+.035,z+.1,.23,.09,.16,accent,"sphere")]);};
 const sparks=(name,x,z,covered)=>build(name,[b(x,base+.025,z,.53,.04,.44,"#51664c"),...[[-.16,-.09],[.14,-.10],[0,.12]].slice(0,covered?2:3).map(([dx,dz])=>b(x+dx,base+.12,z+dz,.09,.09,.09,"#debd6d","sphere")),...(covered?[b(x,base+.10,z+.13,.23,.19,.13,"#354b43")]:[])]);
 const additional=[fox("Raposa-de-Bruma · modelo A",d.x+.31,d.z-.21,false),fox("Raposa-de-Bruma · modelo B",d.x-.70,d.z-.20,true),crystal("Coelho-de-Cristal · modelo A",d.x+.31,d.z-.21,false),crystal("Coelho-de-Cristal · modelo B",d.x+.31,d.z-.21,true),sparks("Pirilampo-real · modelo A",d.x+.31,d.z-.21,false),sparks("Pirilampo-real · modelo B",d.x-.70,d.z-.20,true)];replicas.push(...additional);
 const page=new Mesh("creature-study-ficha",scene);page.parent=parent;const x=d.x+1.19*sx,z=d.z;
 const vd=new VertexData();vd.positions=[x-.42*sx,base+.018,z-.48*sz,x+.42*sx,base+.018,z-.48*sz,x+.42*sx,base+.018,z+.48*sz,x-.42*sx,base+.018,z+.48*sz];vd.indices=[0,1,2,0,2,3];vd.normals=[0,1,0,0,1,0,0,1,0,0,1,0];vd.uvs=[1,0,0,0,0,1,1,1];vd.applyToMesh(page);
 const tex=typeof document!=="undefined"?new DynamicTexture("creature-study-local-sign",{width:512,height:512},scene,false):null,ctx=tex?.getContext();
 const paper=new StandardMaterial("creature-study-ficha-material",scene);paper.diffuseColor=Color3.White();paper.specularColor=Color3.Black();paper.emissiveColor=new Color3(.18,.18,.16);if(tex)paper.diffuseTexture=tex;page.material=paper;
 let progress=null,last="";
 function refresh(p){progress=p;const v=creatureStudyView(p),k=v.index+":"+v.step;if(k===last)return;last=k;
 const active=v.index>=3?(v.index-2)*2+v.model:v.model;replicas.forEach((m,i)=>m.setEnabled(i===active));if(!ctx)return;
 ctx.fillStyle="#e1d3a8";ctx.fillRect(0,0,512,512);ctx.strokeStyle="#6d7757";ctx.lineWidth=8;ctx.strokeRect(15,15,482,482);
 ctx.fillStyle="#263a38";ctx.font="bold 32px sans-serif";ctx.fillText("WHITETHORN",40,67);ctx.font="bold 27px sans-serif";ctx.fillText(v.index===3?"LUMIFELIS · MODELOS":v.index===4?"CORUJALUME · MODELOS":v.index===5?"RAPOSA-DE-BRUMA":v.index===6?"COELHO-DE-CRISTAL":v.index===7?"PIRILAMPO-REAL":"RÉPLICAS DE ESTUDO",40,105);ctx.fillRect(40,122,432,5);
 ctx.font="25px sans-serif";const lines=["Observar sem tocar","Caminho permitido","Abrigo preservado","Modelo "+(v.model===0?"A":"B"),"Registro "+v.step+" / "+v.total];lines.forEach((l,i)=>ctx.fillText(l,40,178+i*58));tex.update(false);
 }
 return {layout,actors:layout.actors,refresh,status(){return {practice:creatureStudyView(progress),actors:layout.actors,replica:creatureStudyView(progress).model===0?"A":"B",activeReplicas:replicas.filter(m=>m.isEnabled()).map(m=>m.name),inanimate:true};},dispose(){for(const m of [fixed,...replicas,page])m.dispose();mat.dispose();paper.dispose();tex?.dispose();}};
}
