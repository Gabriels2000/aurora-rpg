// C06.4: match catalog copies to the two already discovered written sources.
// This optional route does not open Arquivo Histórico or add a source page.
import {historyInvestigationCoherent,historyCount} from "./history-investigation.js";
export const ARCHIVE_MISSION="y1_ch06_sources",ARCHIVE_SECTOR="academic-floor-6";
export const ARCHIVE_COPIES=Object.freeze([
 {id:"archive-copy-architect",code:"P-03",title:"Folha dos primeiros arquitetos",source:"Ala Leste · baú dos arquivistas",mark:"Três mãos; corredores entre casas.",x:-7.4,color:"#458a83"},
 {id:"archive-copy-guardian",code:"G-02",title:"Anotação da guardiã",source:"Galeria de Retratos · inscrição revelada",mark:"Inscrição revelada pela luz.",x:7.4,color:"#c7a14e"},
 {id:"archive-copy-directory",code:"C-01",title:"Diretório de circulação",source:"Consulta comum",mark:"Mapa de circulação; não é uma das duas fontes de fundação.",x:14,color:"#865975"}
]);
const requested=ARCHIVE_COPIES.slice(0,2).map(a=>a.id);
const plain=r=>r&&typeof r==="object"&&!Array.isArray(r);
export function archiveEligible(p,facts){
 return facts?.registered===true&&facts.architectPage===true&&facts.guardianPage===true&&facts.accessEvents?.includes("orientation-first-year")===true&&historyCount(p?.historyInvestigation)===3&&historyInvestigationCoherent(p.historyInvestigation,p.botany,p.research,facts);
}
export function validArchive(r){
 return r===undefined||plain(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.copies)&&r.copies.length<=2&&new Set(r.copies).size===r.copies.length&&r.copies.every(id=>requested.includes(id))&&typeof r.filed==="boolean"&&(!r.filed||r.copies.length===2);
}
export const archiveCoherent=(r,p,f)=>validArchive(r)&&(r===undefined||archiveEligible(p,f));
export const salvageArchive=(r,p,f)=>r&&archiveCoherent(r,p,f)?{...r,copies:[...r.copies]}:undefined;
export const archiveDone=r=>validArchive(r)&&r?.filed===true;
export const archiveNote=r=>archiveDone(r)?{title:"O índice do arquivo · cotas conferidas",place:"Sala de Estudo Silencioso / Biblioteca Central",detail:"P-03 — Folha dos primeiros arquitetos (baú da Ala Leste); G-02 — Anotação da guardiã (inscrição da galeria). Localizadas as cópias permitidas da Biblioteca; as fontes originais e seus limites permanecem inalterados."}:null;
export function archiveLayout(plan,blocked){
 if(plan?.id!==ARCHIVE_SECTOR||!plan.accessible)return [];
 const study=plan.rooms.find(r=>r.id==="sala_de_estudo_silencioso"&&!r.locked),library=plan.rooms.find(r=>r.id==="biblioteca_central"&&!r.locked);
 if(!study||!library)return [];
 const desks=plan.props.filter(f=>f.kind==="reading"&&f.x>study.minX&&f.x<study.maxX&&f.z>study.minZ&&f.z<study.maxZ);
 // Choose the desk nearest the side-room doorway, and mark its inner edge.
 const desk=desks.sort((a,b)=>b.x-a.x||b.z-a.z)[0];if(!desk)return [];
 const index={id:"archive-index",kind:"archive-index",label:"Índice de cotas",x:desk.x+desk.w/2+.74,z:desk.z,radius:1.07,approach:true,prop:desk};
 const actors=[index];
 for(const copy of ARCHIVE_COPIES){
  const prop=plan.props.filter(f=>f.kind==="monumental-stack"&&Math.abs(f.x-copy.x)<.01).sort((a,b)=>b.z-a.z)[0];
  if(!prop)return [];
  actors.push({id:copy.id,kind:"archive-copy",label:"Cota "+copy.code,x:prop.x,z:prop.z+prop.d/2+.76,radius:1.07,approach:true,prop,copy});
 }
 return actors.every(a=>!blocked(a.x,a.z))?actors:[];
}
function reachable(a,p,blocked){
 if(![p?.x,p?.z,p?.y].every(Number.isFinite)||Math.abs(p.y)>.3)return false;
 const d=Math.hypot(a.x-p.x,a.z-p.z);if(d>a.radius)return false;
 const n=Math.max(1,Math.ceil(d/.12));for(let i=0;i<=n;i++)if(blocked(p.x+(a.x-p.x)*i/n,p.z+(a.z-p.z)*i/n))return false;
 return true;
}
export function archiveAction(r,p,facts,action,layout,blocked){
 const unchanged={handled:false,changed:false,record:r},a=layout.find(a=>a.id===action?.actor);
 if(action?.room!==ARCHIVE_SECTOR||!a||!reachable(a,action.position,blocked)||!archiveCoherent(r,p,facts))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra});
 if(!archiveEligible(p,facts))return reply("Catálogo • Volte depois de verificar as duas fontes na investigação da fundação.");
 if(archiveDone(r))return reply("As cotas P-03 e G-02 já foram conferidas. O Arquivo Histórico continua sujeito à autorização.");
 if(a.kind==="archive-index"){
  if(!r&&action.type==="interact")return reply("Pedido de consulta • Localize P-03 (planta arquitetônica) e G-02 (anotação). As cotas estão nas estantes do salão de leitura. Não leve os originais nem entre no arquivo interditado.",{changed:true,record:{version:1,copies:[],filed:false}});
  if(r&&action.type==="file"&&r.copies.length===2)return reply("Índice conferido. As duas cotas e suas procedências foram registradas nas Crônicas; nenhum novo documento foi recolhido.",{changed:true,record:{...r,filed:true},completed:true});
  if(r&&action.type==="interact")return reply(r.copies.length===2?"As duas cópias foram cotejadas. Confira e devolva o pedido ao índice.":"Pedido em andamento: "+requested.filter(id=>!r.copies.includes(id)).map(id=>ARCHIVE_COPIES.find(c=>c.id===id).code).join(" e ")+".",{file:r.copies.length===2});
  return unchanged;
 }
 if(!r)return reply("Cópia de consulta • Consulte primeiro o pedido no índice da Sala de Estudo Silencioso.");
 const c=a.copy,info=c.code+" · "+c.title+" • "+c.source+" • "+c.mark;
 if(action.type==="interact")return reply(info,{inspect:true,collate:!r.copies.includes(c.id)});
 if(action.type!=="collate")return unchanged;
 if(!requested.includes(c.id))return reply(info+" Esta cota não corresponde ao pedido. Devolva a cópia.",{inspect:true});
 if(r.copies.includes(c.id))return reply(info+" Já conferida.",{inspect:true});
 return reply(info+" • Cota conferida. "+(r.copies.length===1?"Retorne ao índice.":"Procure a outra cota."),{changed:true,record:{...r,copies:[...r.copies,c.id]},inspect:true});
}
