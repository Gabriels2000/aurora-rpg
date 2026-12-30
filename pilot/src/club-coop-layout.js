// Existing L7 club workbench: no new floor footprint, room or population slot.
export const CLUB_COOP_ROUTE="l7-gallery-east-club";
export const CLUB_REFERENCE_STATION=Object.freeze({x:38.9,z:-53.9,yaw:Math.PI/2});
export const CLUB_BENCH=Object.freeze({x:42.5,z:-55.8,w:4.3,d:2.25,top:.895});
export const CLUB_COOP_ACTORS=Object.freeze([
 Object.freeze({id:"club-coop-a",kind:"club-coop",label:"Placa de treino Ael",x:41.05,z:-53.92,radius:.9,approach:true,plate:0}),
 Object.freeze({id:"club-coop-b",kind:"club-coop",label:"Placa de treino Lun",x:43.95,z:-53.92,radius:.9,approach:true,plate:1}),
 Object.freeze({id:"club-coop-reference",kind:"club-coop",label:"Referências da bancada de clubes",x:42.5,z:-53.92,radius:.72,approach:true})
]);
export const CLUB_COOP_INITIAL=Object.freeze([1,2]);
export const CLUB_COOP_TARGET=Object.freeze([0,1]);
