import {verifiedPracticeChallenge} from "./practice-challenge.js";
// Pure supervised practice rules. No renderer or real-time dependencies.
const spec=(id,name,lesson,x,z,approachX,color)=>Object.freeze({id:"practice-"+id,spell:id,label:name+" · alvo supervisionado",name,lesson,x,z,radius:1.35,approachX,color});
export const PRACTICE_STATIONS=Object.freeze([
 spec("ventus","Ventus","y1_magia_07",-16.77,-25.1,-15.40,"#9de0c6"),
 spec("motus","Motus","y1_magia_08",-16.77,-18.5,-15.40,"#c1a9ec"),
 spec("aqua","Aqua Minor","y1_magia_09",-7.53,-25.1,-8.88,"#78c8e7"),
 spec("flamma_minor","Flamma Minor","y1_magia_11",-7.53,-18.5,-8.88,"#f0a05b"),
 spec("aeris_levitas","Aeris Levitas","y1_magia_12",-12.15,-25.1,-10.8,"#b1efd6"),
 spec("sphaera","Sphaera","y1_magia_13",-12.15,-18.5,-10.8,"#eea9ca"),
 spec("custodia_minor","Custodia Minor","y1_magia_14",-12.15,-27.212,-10.8,"#68b8f3"),
 spec("refectio_minor","Refectio Minor","y1_magia_15",-12.15,-16.388,-10.8,"#f1dca0")
]);
// Actor anchors locate the interaction point; spell impact uses the separate physical object origin.
export const practiceActor=s=>Object.freeze({id:s.id,label:s.label,x:s.approachX,z:s.z,radius:s.radius,kind:"practice"});
const descriptions={
 ventus:"O pequeno cata-vento responde à corrente de ar e gira suavemente.",
 motus:"O objeto didático desloca-se entre as duas marcas, dentro do suporte.",
 aqua:"A água arcana preenche o recipiente de prática visual, sem misturar substâncias reais.",
 flamma_minor:"A placa fictícia revela a marca âmbar dentro do limite do indicador arcano. Não há calor, combustão ou fogo real.",
 aeris_levitas:"A ficha inanimada elevou-se até o aro autorizado e retornou à base sem sair do aparato supervisionado.",
 sphaera:"O modelo didático suavizou suas proporções até coincidir com o aro esférico; a forma estabilizou-se no suporte.",
 custodia_minor:"A película didática deteve a perturbação fictícia antes da placa; a área permanece inalterada e a proteção encerrou-se.",
 refectio_minor:"Os três fragmentos do disco didático foram reunidos gradualmente; o objeto recomposto coincide com o contorno da bandeja autorizada."
};
const keys=new Set(PRACTICE_STATIONS.map(s=>s.spell));
export function validPractice(record){
 return record===undefined||!!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&Array.isArray(record.completed)&&
 record.completed.length>0&&record.completed.length<=keys.size&&record.completed.every(k=>keys.has(k))&&new Set(record.completed).size===record.completed.length;
}
export function practiceCoherent(record,facts){
 return validPractice(record)&&(record===undefined||facts.registered&&facts.accessEvents?.includes("orientation-first-year")&&record.completed.every(id=>facts.practiceLessons?.includes(id))&&(!record.completed.includes("aeris_levitas")||record.completed.indexOf("flamma_minor")>=0&&record.completed.indexOf("flamma_minor")<record.completed.indexOf("aeris_levitas"))&&(!record.completed.includes("sphaera")||record.completed.indexOf("aeris_levitas")>=0&&record.completed.indexOf("aeris_levitas")<record.completed.indexOf("sphaera"))&&(!record.completed.includes("custodia_minor")||record.completed.indexOf("sphaera")>=0&&record.completed.indexOf("sphaera")<record.completed.indexOf("custodia_minor"))&&(!record.completed.includes("refectio_minor")||record.completed.indexOf("custodia_minor")>=0&&record.completed.indexOf("custodia_minor")<record.completed.indexOf("refectio_minor")));
}
export function practiceAction(record,facts,action){
 const station=PRACTICE_STATIONS.find(s=>s.id===action?.actor);
 const unhandled={handled:false,changed:false,practice:record,message:""};
 if(!station||action.room!=="academic-floor-4"||!facts.registered||!practiceCoherent(record,facts))return unhandled;
 const respond=(message,extra={})=>({handled:true,changed:false,practice:record,message,...extra});
 if(!facts.accessEvents?.includes("orientation-first-year"))return respond("Obtenha a autorização da sala supervisionada.");
 if(!facts.practiceLessons?.includes(station.spell))return respond("Domine a aula canônica de "+station.name+" antes de praticar neste alvo.");
 if(station.spell==="aeris_levitas"&&!record?.completed.includes("flamma_minor"))return respond("Conclua antes a aplicação supervisionada de Flamma Minor.");
 if(station.spell==="sphaera"&&!record?.completed.includes("aeris_levitas"))return respond("Conclua antes a aplicação supervisionada de Aeris Levitas.");
 if(station.spell==="custodia_minor"&&!record?.completed.includes("sphaera"))return respond("Conclua antes a aplicação supervisionada de Sphaera.");
 if(station.spell==="refectio_minor"&&!record?.completed.includes("custodia_minor"))return respond("Conclua antes a aplicação supervisionada de Custodia Minor.");
 if(action.type==="interact")return respond(station.name+" • Use a conjuração contextual no alvo didático. A primeira aplicação exige um desafio de controle.");
 if(action.type!=="cast"||action.spell!==station.spell)return respond("Este alvo foi preparado para "+station.name+".");
 if(record?.completed.includes(station.spell))return respond(descriptions[station.spell]+" Prática repetida; domínio já registrado.",{cast:station.spell,station});
 if(!verifiedPracticeChallenge(action.challengeReceipt,station.spell))return respond("Demonstre mira e controle da força antes de aplicar o feitiço.",{challengeRequired:true,station});
 return {...respond(descriptions[station.spell]+" Aplicação ambiental registrada no grimório.",{cast:station.spell,station}),changed:true,practice:{version:1,completed:[...(record?.completed||[]),station.spell]}};
}
