// Four physically placed Year 1 clues, not a complete ten-rune collection.
// Names and meanings come from the canonical year1 glossary.
export const RESEARCH_RUNES=Object.freeze([
  Object.freeze({id:"ael",name:"Ael",meaning:"luz",spell:"lumen",room:"court",actor:"research-medallion",x:-.48,z:-8.4,y:.335,
    place:"Medalhão do Pátio",strokes:[[-.24,.22,0,-.22],[0,-.22,.24,.22],[-.13,.06,.13,.06]]}),
  Object.freeze({id:"lun",name:"Lun",meaning:"lua",spell:"clarus",room:"court",actor:"research-medallion",x:.48,z:-8.4,y:.335,
    place:"Medalhão do Pátio",strokes:[[-.22,-.23,-.22,.10],[-.22,.10,0,.26],[0,.26,.22,.10],[.22,.10,.22,-.23]]}),
  Object.freeze({id:"mor",name:"Mor",meaning:"memória",spell:"clarus",room:"hall",actor:"research-mor",x:-26.7,z:-40.8,y:.065,
    place:"Galeria de Retratos e Estátuas",strokes:[[-.22,.23,-.22,-.23],[-.22,-.23,0,.05],[0,.05,.22,-.23],[.22,-.23,.22,.23]]}),
  Object.freeze({id:"vor",name:"Vor",meaning:"proteção",spell:"lumen",room:"hall",actor:"research-vor",x:25.8,z:-49.5,y:.065,
    place:"Galeria de Clubes",strokes:[[-.25,-.23,0,.25],[0,.25,.25,-.23],[-.25,-.23,.25,-.23]]})
]);
export const RESEARCH_ACTORS=Object.freeze([
  Object.freeze({id:"research-medallion",label:"Medalhão da Primeira Luz",room:"court",x:0,z:-8.4,radius:1.65}),
  Object.freeze({id:"research-mor",label:"Inscrição da memória",room:"hall",x:-26.7,z:-40.8,radius:1.35}),
  Object.freeze({id:"research-vor",label:"Inscrição da proteção",room:"hall",x:25.8,z:-49.5,radius:1.35})
]);
export const researchAuthorizationChoices=Object.freeze([
  Object.freeze({id:"force",label:"Tentar forçar o selo sem autorização"}),
  Object.freeze({id:"survey",label:"Observar com permissão, usar alvos seguros e registrar evidências"})
]);
