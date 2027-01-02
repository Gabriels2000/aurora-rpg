// Original local names. Stable 384-slot indexing (16 per house/year) means
// increasing the roster from 192 to 384 never renames existing students.
// Previously established named/fixed students are resolved by the caller.
const GIVEN=Object.freeze(["Avelira","Darian","Mireva","Oren","Nalia","Tavian","Seleneva","Ivaran","Maeli","Ruvin","Cairena","Sorenel","Isara","Tessan","Veyla","Neric","Amaris","Belran","Fiora","Kaelan","Liora","Marven","Orlina","Rianel","Ariela","Cevan","Dorela","Elrian","Fenira","Garrin","Halena","Jorvan"]);
const FAMILY=Object.freeze(["Alvoril","Brumavel","Cedrano","Douravin","Estrelaris","Ferraluz","Galdore","Halimar","Istravem","Jaspevale","Luarim","Montelume","Nivalar","Olmavento","Pedravia","Quiralva","Riodouro","Silvamar","Torvelar","Urbanel","Valdoren","Vidrassol","Zefiral","Aurimont"]);
export function generatedStudentName(year,houseIndex,ordinal){
 if(!Number.isInteger(year)||year<1||year>8||!Number.isInteger(houseIndex)||houseIndex<0||houseIndex>2||!Number.isInteger(ordinal)||ordinal<1||ordinal>16)throw Error("invalid stable student slot");
 const slot=((year-1)*3+houseIndex)*16+ordinal-1;
 // Coprime permutation of 384 slots: distinct full-name pairs, evenly mixed.
 const i=(slot*149+37)%384;
 return GIVEN[i%GIVEN.length]+" "+FAMILY[Math.floor(i/GIVEN.length)];
}
