import {MeshBuilder,StandardMaterial,DynamicTexture,TransformNode,Color3,Mesh} from "@babylonjs/core";
import {astronomyLayout,astronomyActors,astronomyPracticeView} from "./astronomy-practice.js";
export function mountAstronomyPractice(scene,parent,plan,{reducedMotion=false}={}){
 const layout=astronomyLayout(plan);if(!layout)return null;
 const desk=layout.desk,root=new TransformNode("observatory-chart-orientation",scene);root.parent=parent;root.position.set(desk.x,desk.h+.09,desk.z);
 const board=MeshBuilder.CreateGround("observatory-physical-chart",{width:1.10,height:1.10},scene);board.parent=root;
 const tex=typeof document!=="undefined"?new DynamicTexture("observatory-chart-local",{width:512,height:320},scene,false):null,ctx=tex?.getContext();
 if(ctx){
  ctx.fillStyle="#243343";ctx.fillRect(0,0,512,320);ctx.strokeStyle="#d0ac68";ctx.lineWidth=5;ctx.strokeRect(8,8,496,304);ctx.lineWidth=1;ctx.strokeStyle="#789394";
  for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(256,160,49+i*43,29+i*31,0,0,Math.PI*2);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(256,24);ctx.lineTo(256,296);ctx.moveTo(32,160);ctx.lineTo(480,160);ctx.stroke();
  ctx.font="bold 29px sans-serif";ctx.fillStyle="#ffebcb";ctx.textAlign="center";ctx.fillText("N",256,35);ctx.fillText("S",256,306);ctx.fillText("O",27,171);ctx.fillText("L",485,171);
  ctx.fillStyle="#e8c478";ctx.beginPath();ctx.moveTo(408,141);ctx.lineTo(425,177);ctx.lineTo(391,177);ctx.closePath();ctx.fill();
  ctx.fillStyle="#85dde0";ctx.beginPath();ctx.arc(256,252,16,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#b99ad7";ctx.beginPath();ctx.moveTo(103,140);ctx.lineTo(121,160);ctx.lineTo(103,180);ctx.lineTo(85,160);ctx.closePath();ctx.fill();
  ctx.fillStyle="#f3e5ca";ctx.beginPath();ctx.arc(256,160,8,0,Math.PI*2);ctx.fill();// Ground UV v=0 is world north (-Z). False maps the canvas top (N)
  // to that edge, preserving east (+X) and west (-X).
  tex.update(false);
 }
 const mat=new StandardMaterial("observatory-chart-shared",scene);if(tex)mat.diffuseTexture=tex;else mat.diffuseColor=new Color3(.14,.21,.27);mat.emissiveColor=new Color3(.25,.25,.25);mat.specularColor=Color3.Black();board.material=mat;
 const frameMat=new StandardMaterial("observatory-chart-fixed-reference",scene);frameMat.diffuseColor=new Color3(.73,.54,.25);frameMat.specularColor=Color3.Black();
 const marks=[];
 const holder=MeshBuilder.CreateCylinder("observatory-chart-brass-holder",{diameter:1.17,height:.06,tessellation:20},scene);holder.parent=parent;holder.position.set(desk.x,desk.h+.035,desk.z);holder.material=frameMat;marks.push(holder);
 const marker=MeshBuilder.CreateBox("observatory-fixed-north-reference",{width:.28,height:.025,depth:.09},scene);marker.parent=parent;marker.position.set(desk.x,desk.h+.10,desk.z-.565);marker.material=frameMat;marks.push(marker);
 for(const a of layout.actors.filter(a=>["astronomy-point","astronomy-reference","astronomy-return"].includes(a.id))){const m=MeshBuilder.CreateDisc(a.id+"-inlay",{radius:.31,tessellation:12},scene);m.parent=parent;m.position.set(a.x,.035,a.z);m.rotation.x=Math.PI/2;m.material=frameMat;marks.push(m);}
 const fixed=Mesh.MergeMeshes(marks,true,true,undefined,false,true);if(fixed){fixed.parent=parent;fixed.material=frameMat;}
 let progress=null,angle=0,target=0,from=0,began=0,index=0,disposed=false;
 function refresh(p,animate=false,now=performance.now()){progress=p;const v=astronomyPracticeView(p);index=v.index;const next=index===1?v.quarter*Math.PI/2:0;if(animate&&index===1){from=angle;began=now;target=next;while(target<angle-.001)target+=Math.PI*2;}else{angle=target=next;root.rotation.y=angle;}}
 function update(now=performance.now()){if(disposed||angle===target)return;const t=reducedMotion?1:Math.min(1,Math.max(0,(now-began)/640));angle=from+(target-from)*(t*t*(3-2*t));if(t===1)angle=target;root.rotation.y=angle;}
 return {layout,get actors(){return astronomyActors(layout,progress)},refresh,update,status(){return {angle,target,index,animating:Math.abs(target-angle)>.001,actors:astronomyActors(layout,progress),practice:astronomyPracticeView(progress)};},dispose(){disposed=true;root.dispose(false,false);fixed?.dispose();mat.dispose(false,false);tex?.dispose();frameMat.dispose();}};
}
