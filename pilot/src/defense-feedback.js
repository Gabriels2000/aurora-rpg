import {MeshBuilder,StandardMaterial,Vector3} from "@babylonjs/core";

// This view accepts resolved endpoints, including the endpoint of a miss.
// It never reads input or writes back HP, resistance or spell state.
export function defenseFeedback(scene,parent,host,{reduced=false}={}){
 const doc=host.ownerDocument,bar=doc.createElement("aside");
 bar.style.cssText="position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);max-width:90%;display:flex;gap:16px;align-items:center;padding:6px 12px;border:1px solid #b88f53;border-radius:10px;background:#101b28e6;color:#ffe9ca;font:14px system-ui;pointer-events:none";
 const meters=["Vida","Resistência"].map((name,i)=>{
   const label=doc.createElement("label"),meter=doc.createElement("progress"),text=doc.createElement("span");
   meter.style.cssText="display:block;width:min(24vw,140px);accent-color:"+(i?"#80e4e9":"#e6a167");
   label.append(text,meter);bar.append(label);return {name,meter,text};
 });
 const cue=doc.createElement("span");cue.setAttribute("role","status");bar.append(cue);
 const mat=new StandardMaterial("Defesa • pulso",scene);
 mat.disableLighting=true;
 const bolt=MeshBuilder.CreateSphere("Trajeto",{diameter:.15,segments:5},scene);
 const ripple=MeshBuilder.CreateTorus("Contato",{diameter:.58,thickness:.041,tessellation:18},scene);
 for(const mesh of [bolt,ripple]){mesh.parent=parent;mesh.isPickable=false;mesh.material=mat;}
 const hide=()=>{bar.remove();bolt.setEnabled(false);ripple.setEnabled(false);};
 hide();
 let previous="";
 function draw(frame){
   if(!frame?.visible){hide();return;}
   if(!bar.parentNode)host.append(bar);
   for(const [i,m] of meters.entries()){
     const data=i?frame.resistance:frame.life;
     const valid=Number.isFinite(data?.value)&&data.value>=0&&Number.isFinite(data?.max)&&data.max>0&&data.value<=data.max;
     m.text.parentNode.hidden=!valid;
     if(valid){
       m.meter.max=data.max;m.meter.value=data.value;
       const label=m.name+" "+data.value+"/"+data.max;
       if(m.text.textContent!==label)m.text.textContent=label;
     }
   }
   const message=({telegraph:"Ataque iminente",miss:"Errou",evade:"Esquiva",block:"Defesa",impact:"Acerto"})[frame.phase]||"";
   if(previous!==message){previous=message;cue.textContent=message;}
   const {start,end,phase}=frame,t=Math.min(1,Math.max(0,frame.progress??0));
   const flying=!!start&&!!end&&phase==="flight",contact=!!end&&["impact","block","telegraph"].includes(phase);
   bolt.setEnabled(flying);ripple.setEnabled(contact);
   mat.emissiveColor.copyFromFloats(...(phase==="telegraph"?[1,.42,.16]:frame.defensive?[.27,.92,1]:[1,.68,.32]));
   if(flying){
     Vector3.LerpToRef(start,end,reduced?1:t,bolt.position);
     if(!reduced)bolt.position.y+=.22*Math.sin(Math.PI*t);
   }
   if(contact){
     ripple.position.copyFrom(end);ripple.rotation.x=phase==="telegraph"?0:Math.PI/2;
     ripple.scaling.setAll(reduced?1:phase==="telegraph"?2.3-t:.38+t*1.8);
   }
 }
 return {draw,hide,dispose(){hide();bolt.dispose();ripple.dispose();mat.dispose();}};
}
