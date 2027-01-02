// Structural sector registry. Proposed layout; not yet connected to gameplay.
// Coordinates are local to each sector, allowing lazy loading on mobile.
const floor = (id, label, rooms) => Object.freeze({id,label,rooms:Object.freeze(rooms.map(([id,label],i)=>Object.freeze({id,label,x:i%2===0?-7:7,z:-6-8*Math.floor(i/2),width:10,depth:7})))});
export const castleFloors = Object.freeze([
 floor("basement","Subsolo",[["kitchen","Cozinha Central"],["storage","Depósitos"],["potions","Sala de Poções"],["secret","Passagem secreta"]]),
 floor("ground","Térreo",[["reception","Recepção"],["registry","Secretaria acadêmica"],["director","Diretoria"],["ceremony","Salão de cerimônias"],["banquet","Salão de banquetes"],["first-light","Câmara da Primeira Luz"]]),
 floor("first","1º andar",[["charms","Sala de Feitiços"],["transfiguration","Sala de Transfiguração"],["history","Sala de História"],["infirmary","Enfermaria"],["library","Biblioteca"]]),
 floor("second","2º andar",[["defense","Sala de Defesa"],["runes","Sala de Runas"],["alchemy","Sala de Alquimia"],["practice","Sala Precisa"],["library-mezzanine","Mezanino da biblioteca"]]),
 floor("third","3º andar",[["aurora-common","Comunal Aurora"],["aurora-dorm","Dormitório Aurora"],["brumafria-common","Comunal Brumafria"],["brumafria-dorm","Dormitório Brumafria"],["raizalta-common","Comunal Raizalta"],["raizalta-dorm","Dormitório Raizalta"]]),
 floor("clock-tower","Torre do Relógio",[["clock-stairs","Escadaria da torre"],["clock-chamber","Câmara do relógio"]]),
 floor("second-tower","Segunda torre",[["tower-stairs","Escadaria da torre"],["tower-room","Sala da torre"]]),
 floor("gardens","Jardins",[["greenhouse-1","Estufa 1"],["greenhouse-2","Estufa 2"],["greenhouse-3","Estufa 3"],["reserve","Reserva botânica"]])
]);
export const castleRooms = Object.freeze(castleFloors.flatMap(f=>f.rooms.map(r=>Object.freeze({...r,sector:f.id}))));
export function roomById(id){return castleRooms.find(r=>r.id===id)??null;}
// Fail closed until narrative permissions are wired. No calendar-only unlocks.
export function canAccessRoom(id,permissions=[]){return roomById(id)!==null && Array.isArray(permissions) && permissions.includes(id);}
export function roomPrompt(id,permissions=[]){const room=roomById(id);return room?{title:room.label,locked:!canAccessRoom(id,permissions)}:null;}
