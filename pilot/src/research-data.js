// Ten canonical physically placed Year 1 clues.
// Names and meanings come from the canonical year1 glossary.
export const RESEARCH_RUNES=Object.freeze([
  Object.freeze({id:"ael",name:"Ael",meaning:"luz",spell:"lumen",room:"court",actor:"research-medallion",x:-.48,z:-8.4,y:.335,
    place:"Medalhão do Pátio",strokes:[[-.24,.22,0,-.22],[0,-.22,.24,.22],[-.13,.06,.13,.06]]}),
  Object.freeze({id:"lun",name:"Lun",meaning:"lua",spell:"clarus",room:"court",actor:"research-medallion",x:.48,z:-8.4,y:.335,
    place:"Medalhão do Pátio",strokes:[[-.22,-.23,-.22,.10],[-.22,.10,0,.26],[0,.26,.22,.10],[.22,.10,.22,-.23]]}),
  Object.freeze({id:"mor",name:"Mor",meaning:"memória",spell:"clarus",room:"hall",actor:"research-mor",x:-26.7,z:-40.8,y:.065,
    place:"Galeria de Retratos e Estátuas",strokes:[[-.22,.23,-.22,-.23],[-.22,-.23,0,.05],[0,.05,.22,-.23],[.22,-.23,.22,.23]]}),
  Object.freeze({id:"vor",name:"Vor",meaning:"proteção",spell:"lumen",room:"hall",actor:"research-vor",x:25.8,z:-49.5,y:.065,
    place:"Galeria de Clubes",strokes:[[-.25,-.23,0,.25],[0,.25,.25,-.23],[-.25,-.23,.25,-.23]]}),
  ...[
    ["syl","Syl","vida vegetal","lumen","garden",0,0,"Estufa de Ervas","herbDone",null,[[-.2,-.23,0,0],[0,0,.2,-.23],[0,0,0,.26]]],
    ["nym","Nym","água","clarus","academic-floor-5",-9.35,-8.6,"Laboratório de Poções","herbDone","botany-orientation",[[-.25,0,-.12,-.2],[-.12,-.2,0,0],[0,0,.12,.2],[.12,.2,.25,0]]],
    ["thal","Thal","terra","lumen","academic-floor-3",-9.35,-21.8,"Pátio de Treinamento","magicDone","defense-orientation",[[-.24,.22,.24,.22],[-.24,-.22,.24,-.22],[0,-.22,0,.22]]],
    ["ignis","Ignis","fogo","clarus","academic-floor-4",-9.35,-21.8,"Sala de Prática Supervisionada","clarusDone","orientation-first-year",[[0,-.25,-.2,.08],[-.2,.08,0,.23],[0,.23,.2,.08],[.2,.08,0,-.25],[0,.23,0,-.05]]],
    ["sol","Sol","sol","lumen","academic-floor-6",2.8,-37.4,"Biblioteca Central","historyDone","orientation-first-year",[[-.2,-.2,.2,-.2],[.2,-.2,.2,.2],[.2,.2,-.2,.2],[-.2,.2,-.2,-.2],[0,-.25,0,.25],[-.25,0,.25,0]]],
    ["aer","Aer","ar","clarus","academic-floor-8",2.8,-37.4,"Observatório da Torre Norte","runicDone","runes-guidance",[[-.25,-.16,.25,-.16],[-.25,.08,.25,.08],[.1,.08,.25,.23]]]
  ].map(([id,name,meaning,spell,room,x,z,place,requires,event,strokes])=>Object.freeze({id,name,meaning,spell,room,actor:"research-"+id,x,z,y:.065,place,requires,event,strokes}))
]);
export const RESEARCH_ACTORS=Object.freeze([
  Object.freeze({id:"research-medallion",label:"Medalhão da Primeira Luz",room:"court",x:0,z:-8.4,radius:1.65}),
  Object.freeze({id:"research-mor",label:"Inscrição da memória",room:"hall",x:-26.7,z:-40.8,radius:1.35}),
  Object.freeze({id:"research-vor",label:"Inscrição da proteção",room:"hall",x:25.8,z:-49.5,radius:1.35}),
  ...RESEARCH_RUNES.slice(4).map(r=>Object.freeze({id:r.actor,label:"Inscrição · "+r.place,room:r.room,x:r.x,z:r.z,radius:1.35})),
  Object.freeze({id:"research-seal",label:"Mecanismo do primeiro selo",room:"academic-basement",x:0,z:-35,radius:1.65})
]);
export const researchAuthorizationChoices=Object.freeze([
  Object.freeze({id:"force",label:"Tentar forçar o selo sem autorização"}),
  Object.freeze({id:"survey",label:"Observar com permissão, usar alvos seguros e registrar evidências"})
]);
