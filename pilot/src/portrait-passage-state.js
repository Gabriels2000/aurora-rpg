// Local Year 1 circulation route. This is NOT the canonical Year 2
// Senha de Retrato/Corredor dos Retratos or the Year 4 Contrafortes.
export const PORTRAIT_PASSAGE=Object.freeze({id:"local-gallery-passage",label:"Atalho de circulação",x:-33.56,half:1.18,portraitZ:-43,trophyZ:-47.4});
const p=PORTRAIT_PASSAGE;
export const passageActors=Object.freeze([
 Object.freeze({id:"local-passage-portrait",label:"Quadro articulado",x:p.x,z:p.portraitZ+3.25,radius:1.25}),
 Object.freeze({id:"local-passage-trophy",label:"Painel de circulação",x:p.x,z:p.trophyZ-3.25,radius:1.25})
]);
export const passageDoorRects=Object.freeze([p.portraitZ,p.trophyZ].map(z=>Object.freeze({minX:p.x-p.half,maxX:p.x+p.half,minZ:z-.17,maxZ:z+.17})));
export function passageThreshold(x,z,margin=.34){
 return Number.isFinite(x)&&Number.isFinite(z)&&passageDoorRects.some(r=>x>=r.minX-margin&&x<=r.maxX+margin&&z>=r.minZ-margin&&z<=r.maxZ+margin);
}
export function passageSweep(x,z){
 // Panels rise outward from the two gallery walls. Reserve their worst-case
 // floor projection while they move; no permanent obstacle is added.
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x-p.x)<=p.half+.40&&
   (z>=p.portraitZ-.35&&z<=p.portraitZ+2.95||z<=p.trophyZ+.35&&z>=p.trophyZ-2.95);
}
export function passageCorridor(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x-p.x)<=p.half&&z>=p.trophyZ&&z<=p.portraitZ;}
export function eligiblePortraitPassage(progress,facts){
 return progress?.guardian?.reported===true&&progress?.research?.authorized===true&&progress?.fieldNotes?.catalog===true&&
 ["registered","light","magicDone","historyDone","architectPage","guardianPage"].every(k=>facts?.[k]===true);
}
export function validPortraitPassage(value){
 return value===undefined||!!value&&typeof value==="object"&&!Array.isArray(value)&&Object.keys(value).length===3&&value.version===1&&value.discovered===true&&typeof value.open==="boolean";
}
export function coherentPortraitPassage(value,progress,facts){return validPortraitPassage(value)&&(value===undefined||eligiblePortraitPassage(progress,facts));}
export function portraitPassageAction(progress,facts,action){
 const actor=passageActors.find(a=>a.id===action?.actor),current=progress?.portraitPassage;
 const unchanged=(message)=>({handled:true,changed:false,progress,message});
 if(!actor||action?.room!=="hall"||action.type!=="toggle")return{handled:false,changed:false,progress,message:""};
 if(!coherentPortraitPassage(current,progress,facts)||!eligiblePortraitPassage(progress,facts))
  return unchanged("O painel está fechado. Registre a leitura provisória com a guardiã, catalogue as duas fontes, conclua Magia e História e obtenha a autorização de pesquisa de Mestra Elowen.");
 const pos=action.position;
 if(!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.z)||Math.hypot(pos.x-actor.x,pos.z-actor.z)>actor.radius+.05)return unchanged("Aproxime-se do painel pelo lado da galeria.");
 if(!current&&actor.id!=="local-passage-portrait")return unchanged("O painel não possui abertura por este lado antes do registro da passagem.");
 if(passageThreshold(pos.x,pos.z,.65)||passageSweep(pos.x,pos.z))return unchanged("Afaste-se da porta antes de acionar a abertura.");
 const open=!current||!current.open;
 return{handled:true,changed:true,progress:{...progress,portraitPassage:{version:1,discovered:true,open}},
  message:open?(current?"Atalho de circulação aberto.":"Atalho de circulação registrado no grimório: liga duas galerias comuns do térreo. Nenhuma área restrita ou revelação histórica foi liberada."):"Atalho de circulação fechado. Seu registro permanece no grimório."};
}
