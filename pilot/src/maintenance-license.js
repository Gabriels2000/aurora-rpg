// One explicitly licensed Year-1 service room, after the existing first-seal
// and completed castle review. No illicit shortcut, advanced area or lore.
import {castleReviewCount,castleReviewCoherent} from './castle-review.js';
export const MAINTENANCE_SECTOR='academic-clock-tower';
export const MAINTENANCE_ROOM='escada_manutencao_relogio';
export const MAINTENANCE_ISSUER=Object.freeze({room:'academic-floor-2',actor:'academic-info-coordenacao_academica',x:12.15,z:-21.8,radius:1.9});
const issued='coordination-first-light-review';
export function validMaintenanceLicense(record){return record===undefined||!!record&&typeof record==='object'&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&record.issuedBy===issued;}
export function hasMaintenanceLicense(record){return record!==undefined&&validMaintenanceLicense(record);}
export function maintenanceLicenseEligible(progress,facts){return facts?.registered===true&&facts.accessEvents?.includes('coordination-service-routes')===true&&progress?.research?.seal===true&&castleReviewCount(progress.castleReview)===4&&castleReviewCoherent(progress.castleReview,progress.translation,progress.research,facts);}
export function maintenanceLicenseCoherent(record,progress,facts){return validMaintenanceLicense(record)&&(record===undefined||maintenanceLicenseEligible(progress,facts));}
export function maintenanceLicenseAction(progress,facts,action){
 const no={handled:false,changed:false,record:progress?.maintenanceLicense};
 if(action?.room!==MAINTENANCE_ISSUER.room||action.actor!==MAINTENANCE_ISSUER.actor||![action.position?.x,action.position?.z].every(Number.isFinite)||Math.hypot(action.position.x-MAINTENANCE_ISSUER.x,action.position.z-MAINTENANCE_ISSUER.z)>MAINTENANCE_ISSUER.radius||!maintenanceLicenseEligible(progress,facts))return no;
 if(hasMaintenanceLicense(progress.maintenanceLicense))return {...no,handled:true,message:'Coordenação • Sua licença de serviço está registrada. A entrada da Escada de Manutenção do Relógio permanece autorizada; não inclui Terraço, Cúpula ou Mirante.'};
 if(action.type==='interact')return {...no,handled:true,prompt:true,message:'Coordenação • Seu relato da Primeira Luz foi conferido. Podemos emitir uma licença específica para inspecionar a entrada da Escada de Manutenção do Relógio. Os mecanismos e as áreas superiores continuam interditados.'};
 if(action.type!=='answer'||action.choice!=='accept-maintenance-license')return no;
 return {...no,handled:true,changed:true,record:{version:1,issuedBy:issued},message:'Licença de serviço registrada. Vá ao Vestíbulo da Torre do Relógio e atravesse a porta da Escada de Manutenção. Esta autorização não abre outros setores ou selos.'};
}
