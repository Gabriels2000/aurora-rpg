// Proposed integrated projects. No additional elective slots, unlocks or XP.
const roster=[
 ["Fundamental",4,36,34,14,"226575",["Celestine Arvand","Eveline Thorne","Theron Voss"],["Feitiços","Transformação","Defesa"]],
 ["Elementar",5,40,38,15,"467153",["Celestine Arvand","Lysandra Florent","Dorian Ashcombe","Cassian Windermere"],["Terra","Água","Vento","Fogo contido"]],
 ["dos Encantamentos",7,34,42,16,"754072",["Selene Nightingale","Elias Runehart","Eveline Thorne","Theron Voss"],["Inscrições","Mecanismos","Galeria de provas"]],
 ["das Relíquias",6,44,38,16,"8b4d36",["Magnus Everhart","Helena Blackthorn","Arabella Mooncrest","Victor Draven"],["Restauro","Manuscritos","Investigação"]],
 ["Superior",4,42,44,18,"31578c",["Celestine Arvand","Aurora Valehart","Gideon Forge","Elara Moonveil"],["Elementos","Cura","Artefatos","Proteção"]],
 ["Transcendente",8,40,46,22,"443d7d",["Alistair Crowe","Nerissa Vane","Rowan Greymoor","Lucien Bellamy"],["Rotas","Silêncio","Observação","Harmonia"]],
 ["Arcana",null,70,60,28,"215f62",[],["Runas","Voo","Contenção","Pesquisa","Levitação","Travessia","Magia antiga"]],
 ["Mística",8,54,54,23,"154d60",["Aurelia Veymont","Cassiel Ardenthal","Ilyra Caelborne","Darian Noctevor"],["Coordenação","Potência","Precisão","Contenção"]]
];
export const plans=roster.map(([name,floor,width,depth,height,accent,teachers,zones],i)=>({
 year:i+1,id:i===7?"escala_mistica":"projeto_escala_"+(i+1),name:"Escala "+name,floor,width,depth,height,accent,teachers,zones,
 status:i===7?"PLANNED":"PROPOSED"
}));
export const firstStations=[
 ["lumen","Lanterna de iniciação",-10,7],
 ["motus","Trilho de deslocamento",-10,-2],
 ["clarus","Lente de inscrição",0,-9],
 ["custodia_minor","Escudo da galeria",10,-2],
 ["aeris_levitas","Suporte de levitação",10,7]
].map(([spell,label,x,z])=>({id:"scale-"+spell,spell,label,x,z}));
