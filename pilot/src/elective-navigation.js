// Optional introductory review of prior learning, not official elective enrollment.
export const NAVIGATION_SECTOR="academic-floor-2",NAVIGATION_ROOM="orientacao_academica";
const tasks=Object.freeze([
 {id:"orientation-workshop-chart",label:"Oficina · carta do corredor",prompt:"Sem virar o mapa conforme a câmera, encontre a porta da sua sala. Para qual lado da carta você precisa seguir?",choices:[["west","Oeste, para a parede exterior"],["east","Leste, pela porta que conheço"],["north","Norte, pela parede entre salas"]],answer:"east",hint:"Compare a posição da porta e o lado do corredor na planta, não a direção da câmera."},
 {id:"orientation-workshop-route",label:"Oficina · plano de retorno",prompt:"O professor pediu que você volte ao térreo. Consulte a carta e escolha a rota que permanece aberta, mesmo com outras portas seladas.",choices:[["sealed","Tentar abrir o acesso selado"],["unknown","Seguir outra ala sem conferir"],["stairs","Retornar pelo corredor à escadaria conhecida"]],answer:"stairs",hint:"Uma marca na carta não é uma permissão de acesso. Use a escadaria já conhecida."}
]);
export const navigationEligible=f=>f?.registered===true&&f.completedLessonIds?.includes("y1_astronomia_01")===true&&["orientation-first-year","runes-guidance"].every(e=>f.accessEvents?.includes(e));
export const validNavigation=r=>r===undefined||!!r&&typeof r==="object"&&Object.keys(r).length===2&&r.version===1&&Number.isInteger(r.steps)&&r.steps>=1&&r.steps<=tasks.length;
export const navigationCoherent=(r,f)=>validNavigation(r)&&(r===undefined||navigationEligible(f));
const actorCache=new WeakMap();
export function navigationActors(plan){
 if(plan?.id!==NAVIGATION_SECTOR||!plan.accessible)return [];
 if(actorCache.has(plan))return actorCache.get(plan);
 const room=plan.rooms.find(r=>r.id===NAVIGATION_ROOM&&!r.locked);if(!room)return [];
 const desks=plan.props.filter(p=>p.kind==="desk"&&p.x>room.minX&&p.x<room.maxX&&p.z>room.minZ&&p.z<room.maxZ).sort((a,b)=>a.x-b.x||a.z-b.z);
 if(desks.length<4)return [];
 const actors=[desks[0],desks[3]].map((p,i)=>({id:tasks[i].id,label:tasks[i].label,x:p.x,z:p.z+p.d/2+.72,radius:.72,kind:"orientation-workshop",roomId:room.id}));actorCache.set(plan,actors);return actors;
}
// Read real geometry only: the orientation room, known corridor and return
// landing. Unexplored rooms and sealed routes are deliberately not drawn.
export function navigationChart(plan,actorId){
 if(plan?.id!==NAVIGATION_SECTOR||!plan.accessible)return null;
 const room=plan.rooms.find(r=>r.id===NAVIGATION_ROOM&&!r.locked),actor=navigationActors(plan).find(a=>a.id===actorId);
 const corridor=plan.walkable.find(r=>r.minX<=0&&r.maxX>=0&&r.minZ<room?.minZ&&r.maxZ>room?.maxZ);
 const stairs=plan.actors.find(a=>a.id==="academic-return");
 const door=plan.doors.find(d=>d.roomId===NAVIGATION_ROOM||d.room===NAVIGATION_ROOM);
 if(!room||!actor||!corridor||!stairs)return null;
 return {room:{minX:room.minX,maxX:room.maxX,minZ:room.minZ,maxZ:room.maxZ},corridor:{minX:corridor.minX,maxX:corridor.maxX,minZ:room.minZ,maxZ:corridor.maxZ},player:{x:actor.x,z:actor.z},stairs:actorId===tasks[1].id?{x:stairs.x,z:stairs.z}:null,door:door&&Number.isFinite(door.x)&&Number.isFinite(door.z)?{x:door.x,z:door.z}:null};
}
export function navigationAction(record,facts,{plan,actor,position,room,choice,isBlocked}={}){
 const a=navigationActors(plan).find(a=>a.id===actor?.id);
 if(!a)return {handled:false};
 const reject=message=>({handled:true,changed:false,message});
 if(room!==NAVIGATION_ROOM||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.hypot(position.x-a.x,position.z-a.z)>a.radius||typeof isBlocked!=="function"||isBlocked(position.x,position.z)||isBlocked(a.x,a.z))return reject("Aproxime-se da mesa autorizada e permaneça no corredor livre.");
 if(!navigationCoherent(record,facts)||!navigationEligible(facts))return reject("Oficina opcional de revisão: conclua a primeira aula de Astronomia e a orientação de circulação antes de participar.");
 const step=record?.steps??0;
 if(step===tasks.length)return reject("A nota de orientação já está no seu grimório. A oficina não concede nota, acesso ou magia.");
 const t=tasks[step];if(a.id!==t.id)return reject("Comece pela carta do corredor na mesa oeste.");
 if(choice===undefined)return {...reject(t.prompt),choices:t.choices};
 if(choice!==t.answer)return {...reject(t.hint+" Tente novamente."),choices:t.choices};
 return {handled:true,changed:true,record:{version:1,steps:step+1},message:step===0?"Referência conferida. Caminhe até a outra mesa da Orientação Acadêmica e prepare o retorno.":"Rota de retorno registrada no grimório. Oficina opcional concluída, sem alteração de notas ou autorizações.",completed:step+1===tasks.length};
}
export const navigationNote=r=>validNavigation(r)&&r?.steps===tasks.length?{title:"Oficina de Navegação e Orientação",place:"Orientação Acadêmica",detail:"Carta do corredor e rota de retorno conferidas em duas mesas. Acesso selado não é atalho. Revisão voluntária, não matrícula curricular."}:null;

// An actual local map is the puzzle object, not a technical paragraph. It
// reads the same coordinates as movement and exposes no hidden rooms.
export function renderNavigationChart(doc,chart){
 if(!chart)return null;const ns="http://www.w3.org/2000/svg",create=(tag,attrs,text)=>{const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text)e.textContent=text;return e;};
 const svg=create("svg",{viewBox:"0 0 260 98",role:"img","aria-label":"Carta da sala de Orientação, corredor e bússola"+(chart.stairs?", com a escadaria principal":"")});
 svg.style.cssText="display:block;width:100%;height:84px;grid-column:1/-1;border:1px solid #af9565;border-radius:6px;background:#182e3c";
 const scale=3.7,left=30,top=8,x=q=>left+(q-chart.room.minX)*scale,z=q=>top+(q-chart.room.minZ)*scale;
 const r=(r,fill)=>create("rect",{x:x(r.minX),y:z(r.minZ),width:(r.maxX-r.minX)*scale,height:(r.maxZ-r.minZ)*scale,rx:2,fill,stroke:"#d6c18c","stroke-width":.7});
 svg.append(r(chart.room,"#536f70"),r(chart.corridor,"#786e5a"));
 const label=(a,b,t,size=8)=>create("text",{x:a,y:b,fill:"#f0ddaa","font-size":size,"font-family":"Georgia, serif","text-anchor":"middle"},t);
 svg.append(label(x((chart.room.minX+chart.room.maxX)/2),z(chart.room.minZ)+12,"Orientação"),label(x(0),z(chart.room.minZ)+12,"Corredor",7));
 if(chart.door)svg.append(create("line",{x1:x(chart.door.x),x2:x(chart.door.x),y1:z(chart.door.z)-5,y2:z(chart.door.z)+5,stroke:"#f9d68c","stroke-width":3}));
 svg.append(create("circle",{cx:x(chart.player.x),cy:z(chart.player.z),r:3.4,fill:"#9be1b3",stroke:"#eaf5d8","stroke-width":.7}));
 if(chart.stairs){const sx=x(chart.stairs.x),sy=z(chart.stairs.z);for(let i=0;i<4;i++)svg.append(create("line",{x1:sx-5+i*1.8,x2:sx+5,y1:sy-4+i*2,y2:sy-4+i*2,stroke:"#efca79","stroke-width":1.1}));}
 svg.append(create("circle",{cx:209,cy:42,r:21,fill:"none",stroke:"#b89d60","stroke-width":.85}),create("path",{d:"M209 22L213 42L209 62L205 42Z M189 42L209 38L229 42L209 46Z",fill:"#c9ae77",stroke:"#2b4956","stroke-width":.65}));
 for(const [a,b,t] of [[209,17,"N"],[209,72,"S"],[181,45,"O"],[237,45,"L"]])svg.append(label(a,b,t,10));
 svg.append(create("circle",{cx:160,cy:82,r:2.8,fill:"#9be1b3"}),label(185,85,"Você",9));
 return svg;
}
