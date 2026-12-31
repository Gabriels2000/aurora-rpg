// Original Aurora annex. Local coordinates are never treated as global world coordinates.
const F=Object.freeze,R=(minX,maxX,minZ,maxZ)=>F({minX,maxX,minZ,maxZ});
export const SANCTUARY_ID='sanctuary-springs',SANCTUARY_LABEL='Santuário das Nascentes Arcanas';
export const SANCTUARY_PORTAL=F({id:'sanctuary-hall-door',kind:'sanctuary-door',label:SANCTUARY_LABEL,x:0,z:-55.30,radius:.70,approach:true,destination:SANCTUARY_ID});
export const SANCTUARY_RETURN=F({id:'sanctuary-return',kind:'return',label:'Voltar pela porta do Átrio',x:0,z:11.8,radius:1.4,approach:true});
export const SANCTUARY_SPAWN=F({x:0,z:10.2}),SANCTUARY_HALL_RETURN=F({x:0,z:-55.1});
export const STAIR=F({width:7.2,steps:18,run:.5,rise:.24,topZ:3,bottomZ:-6,bottomY:-4.32});
export const sanctuaryHeight=(x,z)=>!Number.isFinite(x)||!Number.isFinite(z)?0:z>=STAIR.topZ?0:z<=STAIR.bottomZ?STAIR.bottomY:-(STAIR.topZ-z)*STAIR.rise/STAIR.run;
const bounds=R(-28,28,-74,14),foyer=R(-8,8,3,13),stair=R(-3.6,3.6,-7.1,4),plaza=R(-24,24,-13.2,-6),spine=R(-5,5,-66.5,-12),banks=[R(-24,-10,-67,-12),R(10,24,-67,-12)],end=R(-24,24,-73.5,-65.2);
const bridges=[-19,-41,-59].flatMap(z=>[R(-11,-4,z-2.3,z+2.3),R(4,11,z-2.3,z+2.3)]);
const waterAreas=[R(-10,-5,-65.2,-13.2),R(5,10,-65.2,-13.2)];
const room=(id,label,b,kind='gallery')=>F({id,label,kind,...b,bounds:b,x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2});
export const sanctuaryRooms=F([room('sanctuary-vestibule','Vestíbulo das Nascentes',foyer),room('sanctuary-stair','Escadaria Antiga',stair,'stair'),room('sanctuary-plaza','Átrio das Águas',plaza),room('sanctuary-spine','Galeria das Correntes',spine),room('sanctuary-garden-w','Jardim Luminoso Oeste',banks[0],'garden'),room('sanctuary-garden-e','Jardim Luminoso Leste',banks[1],'garden'),room('sanctuary-founders','Galeria dos Três Fundadores',end),...bridges.map((b,i)=>room('sanctuary-bridge-'+i,'Ponte Antiga '+(i+1),b,'bridge'))]);
const solid=(id,x,z,w,d,type)=>F({id,x,z,w,d,type,bounds:R(x-w/2,x+w/2,z-d/2,z+d/2)});
export const sanctuaryProps=F([
 solid('sanctuary-ancient-light-tree',0,-31.6,3.7,3.7,'ancient-tree'),
 ...[-14,0,14].map((x,i)=>solid('sanctuary-founder-'+i,x,-70.35,5.4,4.0,'founder')),
 ...[-1,1].flatMap(s=>[-27,-49].map((z,i)=>solid('sanctuary-luminous-'+s+'-'+i,s*19.2,z,4.6,5.4,'luminous-bed'))),
 ...[-1,1].flatMap(s=>[-35,-56].map((z,i)=>solid('sanctuary-artifact-'+s+'-'+i,s*14.2,z,2.0,1.8,'artifact'))),
 ...[-1,1].flatMap(s=>[-16,-44,-63].map((z,i)=>solid('sanctuary-pier-'+s+'-'+i,s*23.2,z,.9,.9,'pier'))),
 ...[-1,1].flatMap(s=>[-18,-37,-58].map((z,i)=>solid('sanctuary-reliquary-'+s+'-'+i,s*20.4,z,2.3,2.4,'reliquary'))),
 ...[-1,1].flatMap(s=>[-23,-46,-61].map((z,i)=>solid('sanctuary-obelisk-'+s+'-'+i,s*13.3,z,1.6,1.6,'obelisk'))),
 ...[-1,1].flatMap(s=>[-41,-66].map((z,i)=>solid('sanctuary-instrument-'+s+'-'+i,s*20.7,z,2.7,2.7,'instrument'))),
 ...[-1,1].map(s=>solid('sanctuary-plaque-'+s,s*6.6,6.4,1.2,.85,'plaque'))
]);
const actor=(id,label,x,z,message,radius=1.5)=>F({id,label,x,z,radius,approach:true,message});
const actors=F([SANCTUARY_RETURN,actor('sanctuary-inscription','Inscrição do vestíbulo',4.8,6.4,'As marcas na pedra orientam a passagem. Seu sentido histórico precisa de estudo.'),actor('sanctuary-tree-observe','Árvore das Nascentes',0,-28.6,'As folhas antigas irradiam luz e o pólen percorre o ar. A árvore permanece protegida no Santuário.',1.5),actor('sanctuary-water','Observar o curso das nascentes',0,-15.3,'O fluxo percorre os canais; atravesse as pontes de pedra. As águas não concedem item ou domínio.'),...[-1,1].map(s=>actor('sanctuary-garden-'+s,'Jardim luminoso',s*15.9,-27,'Modelos luminosos de folhas e cristais. Não recolher flora nem relíquias.')),...[-1,1].flatMap(s=>[-18,-37,-58].map((z,i)=>actor('sanctuary-reliquary-inspect-'+s+'-'+i,'Observar relicário antigo',s*18.7,z,'O receptáculo preserva minerais e inscrições antigas. A peça permanece no Santuário.',1.3))),actor('sanctuary-three-founders','Monumento aos três fundadores',0,-66.0,'Três figuras de pedra portam os emblemas das casas atuais. A identidade e a história dependem dos registros preservados.'),...[-14,0,14].map((x,i)=>actor('sanctuary-founder-inspect-'+i,'Figura fundadora · emblema de '+['Aurora','Brumafria','Raizalta'][i],x,-67.05,'A inscrição antiga aguarda a leitura de registros preservados.',1.2))]);
const structural=[...[-1,1].flatMap(s=>[...Array.from({length:6},(_,j)=>[-68+j*10.8,s*24]),...[-65,-54,-43,-32,-21,-10].map(z=>[z,s*23.6])]),...[-21,-9,9,21].map(x=>[-73.05,x])].map(([z,x])=>R(x-.66,x+.66,z-.66,z+.66));
structural.push(...[-1,1].map(s=>R(s*7.75-.66,s*7.75+.66,3.84,5.16)));
structural.push(R(-23.7,-3.7,-6.6,-6.0),R(3.7,23.7,-6.6,-6.0));
const parapets=[-1,1].flatMap(s=>[-19,-41,-59].flatMap(z=>[-1,1].map(e=>R(s*7.5-3,s*7.5+3,z+e*2.28-.195,z+e*2.28+.195))));
const walkable=F([foyer,stair,plaza,spine,...banks,...bridges,end]),obstacles=F([...sanctuaryProps.map(p=>p.bounds),...structural,...parapets]);
export const sanctuaryPlan=F({id:SANCTUARY_ID,bounds,walkable,obstacles,waterAreas:F(waterAreas),rooms:sanctuaryRooms,anchors:F(Object.fromEntries(actors.map(a=>[a.id,a]))),entry:SANCTUARY_SPAWN});
const contains=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
export function sanctuaryBlocked(x,z){return ![x,z].every(Number.isFinite)||!walkable.some(r=>contains(r,x,z,.34))||obstacles.some(r=>contains(r,x,z,-.34));}
export const sanctuaryLocation=(x,z)=>sanctuaryRooms.find(r=>r.id.startsWith('sanctuary-bridge-')&&contains(r.bounds,x,z))??sanctuaryRooms.find(r=>r.id==='sanctuary-founders'&&contains(r.bounds,x,z))??sanctuaryRooms.find(r=>contains(r.bounds,x,z)&&(r.id!=='sanctuary-vestibule'||z>=3)&&(r.id!=='sanctuary-stair'||z<3&&z>-6))??{id:SANCTUARY_ID,label:SANCTUARY_LABEL};
export const sanctuaryDef=F({id:SANCTUARY_ID,label:SANCTUARY_LABEL,gate:SANCTUARY_PORTAL,ret:SANCTUARY_RETURN,spawn:SANCTUARY_SPAWN,returnSpawn:SANCTUARY_HALL_RETURN,parent:'hall',orientation:'orientation-first-year',routes:[],rooms:sanctuaryRooms,actors,props:sanctuaryProps,plan:sanctuaryPlan});
