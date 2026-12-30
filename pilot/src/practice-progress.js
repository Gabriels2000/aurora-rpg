import {verifiedPracticeChallenge} from "./practice-challenge.js";
// Pure supervised practice rules. No renderer or real-time dependencies.
const spec=(id,name,lesson,x,z,approachX,color)=>Object.freeze({id:"practice-"+id,spell:id,label:name+" · alvo supervisionado",name,lesson,x,z,radius:1.35,approachX,color});
export const PRACTICE_STATIONS=Object.freeze([
 spec("ventus","Ventus","y1_magia_07",-16.77,-25.1,-15.40,"#9de0c6"),
 spec("motus","Motus","y1_magia_08",-16.77,-18.5,-15.40,"#c1a9ec"),
 spec("aqua","Aqua Minor","y1_magia_09",-7.53,-25.1,-8.88,"#78c8e7"),
 spec("flamma_minor","Flamma Minor","y1_magia_11",-7.53,-18.5,-8.88,"#f0a05b")
]);
// Actor anchors locate the interaction point; spell impact uses the separate physical object origin.
export const practiceActor=s=>Object.freeze({id:s.id,label:s.label,x:s.approachX,z:s.z,radius:s.radius,kind:"practice"});
const descriptions={
 ventus:"O pequeno cata-vento responde à corrente de ar e gira suavemente.",
 motus:"O objeto didático desloca-se entre as duas marcas, dentro do suporte.",
 aqua:"A água arcana preenche o recipiente de prática visual, sem misturar substâncias reais.",
 flamma_minor:"A placa fictícia revela a marca âmbar dentro do limite do indicador arcano. Não há calor, combustão ou fogo real."
};
const keys=new Set(PRACTICE_STATIONS.map(s=>s.spell));
export function validPractice(record){
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&Array.isArray(record.completed)&&
 record.completed.length>0&&record.completed.length<=keys.size&&record.completed.every(k=>keys.has(k))&&new Set(record.completed).size===record.completed.length;
}
export function practiceCoherent(record,facts){
 return validPractice(record)&&(record===undefined||facts.registered&&facts.accessEvents?.includes("orientation-first-year")&&record.completed.every(id=>facts.practiceLessons?.includes(id)));
}
export function practiceAction(record,facts,action){
 const station=PRACTICE_STATIONS.find(s=>s.id===action?.actor);
 const unhandled={handled:false,changed:false,practice:record,message:""};
 if(!station||action.room!=="academic-floor-4"||!facts.registered||!practiceCoherent(record,facts))return unhandled;
 const respond=(message,extra={})=>({handled:true,changed:false,practice:record,message,...extra});
 if(!facts.accessEvents?.includes("orientation-first-year"))return respond("Obtenha a autorização da sala supervisionada.");
 if(!facts.practiceLessons?.includes(station.spell))return respond("Domine a aula canônica de "+station.name+" antes de praticar neste alvo.");
 if(action.type==="interact")return respond(station.name+" • Use a conjuração contextual no alvo didático. A primeira aplicação exige um desafio de controle.");
 if(action.type!=="cast"||action.spell!==station.spell)return respond("Este alvo foi preparado para "+station.name+".");
 if(record?.completed.includes(station.spell))return respond(descriptions[station.spell]+" Prática repetida; domínio já registrado.",{cast:station.spell,station});
 if(!verifiedPracticeChallenge(action.challengeReceipt,station.spell))return respond("Demonstre mira e controle da força antes de aplicar o feitiço.",{challengeRequired:true,station});
 return {...respond(descriptions[station.spell]+" Aplicação ambiental registrada no grimório.",{cast:station.spell,station}),changed:true,practice:{version:1,completed:[...(record?.completed||[]),station.spell]}};
}
