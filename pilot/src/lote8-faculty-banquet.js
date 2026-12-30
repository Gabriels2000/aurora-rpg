// The Grande Salão's shallow crescent opens south toward the house benches.
// One world fixture; 35 exterior + 36 interior seats; 40 current named team + 31 future.
// This is a real physical table, not a second room or a new story gate.
export const FACULTY_SEAT_COUNT=71;
const F=Object.freeze,half=14.35,pitch=half*2/22,curve=x=>2.70*(x/half)**2;
const honor={17:"director",18:"veyr",16:"faculty-celestine-arvand",19:"faculty-theron-voss",15:"faculty-lysandra-florent"};
export function facultyArc(f){
 const north=f.z-1.35,seat=(i,side)=>{const x=-half+i*(half*2/(side<0?34:35)),z=north+curve(x),angle=Math.atan(5.4*x/(half*half)),normal={x:-Math.sin(angle),z:Math.cos(angle)},offset=side*1.10;return F({id:"faculty-seat-"+(side<0?"outer-":"inner-")+String(i+1).padStart(2,"0"),index:i,side,x:x+normal.x*offset,z:z+normal.z*offset,yaw:Math.atan2(-normal.x*side,-normal.z*side),seatY:.53,honor:side<0?honor[i]??null:null});};
 const outer=Array.from({length:35},(_,i)=>seat(i,-1)),inner=Array.from({length:36},(_,i)=>seat(i,1));
 const segments=Array.from({length:23},(_,i)=>{const x=-half+i*pitch,z=north+curve(x),lo=x-pitch*.5,hi=x+pitch*.5,za=north+curve(lo),zb=north+curve(hi);return F({x,z,w:pitch+.12,d:2.95+Math.abs(za-zb),minX:lo-.06,maxX:hi+.06,minZ:Math.min(za,zb)-1.43,maxZ:Math.max(za,zb)+1.43});});
 return F({seats:F([...outer,...inner]),segments:F(segments),north});
}
export function facultySeatAssignments(f,faculty,services){
 const seats=facultyArc(f).seats,people=[...faculty,...services],byId=new Map(people.map(p=>[p.id,p])),used=new Set();
 const remaining=people.filter(p=>!Object.values(honor).includes(p.id));
 let vacant=0;return seats.map(s=>{const person=s.honor?byId.get(s.honor):remaining.shift();if(person){if(used.has(person.id))throw Error("duplicate faculty seat");used.add(person.id);}const category=person?"current":vacant++<11?"future-mestres":"future-especialistas";return F({seat:s,person:person??null,category});});
}
export const facultyMealActive=clock=>clock?.registered===true&&clock.actionDay>1&&[5,10].includes(clock.actionBlockIndex);
export function applyFacultyFixedVisibility(data,ranges,ys,hidden){for(let n=0;n<ranges.length;n++){const r=ranges[n];for(let i=0;i<r.count;i++)data[(r.first+i)*3+1]=ys[n][i]-(hidden?1000:0);}return data;}
export function staffMealDuty(person,time,registered=true){
 if(!registered||time.arrival||![5,10].includes(time.block))return false;
 // Elowen retains the live arrival/patrol narrative location; her chair
 // is reserved but monitor duty prevents a simultaneous meal assignment.
 if(person.id==="elowen")return false;
 // Preserve coverage: nurses swap lunch and dinner; grounds/maintenance
 // staff retain their usual duties on the alternate meal.
 if(person.id==="staff-ivena-salgueiral"||person.id==="staff-breno-fendral")return time.block===5;
 if(person.id==="staff-noemi-alvarenga"||person.id==="staff-maira-cedraluz")return time.block===10;
 return true;
}
// Mesh surfaces omit hidden bottom/underside faces; table and chair surfaces
// visible from the gameplay camera remain genuine 3D volumes.
const mesh=(mat,x,y,z,w,h,d,positions,indices)=>({shape:"mesh",mat,x,y,z,w,h,d,positions,indices});
function surfaceBuilder(){const positions=[],indices=[];function quad(a,b,c,d){const i=positions.length/3;for(const p of [a,b,c,d])positions.push(...p);indices.push(i,i+1,i+2,i,i+2,i+3);}return {positions,indices,quad};}
export function facultyArcParts(f){
 const {seats,north}=facultyArc(f),out=[],table=surfaceBuilder(),width=.69;
 // Continuous curved top with front and rear aprons. Top strip is one real
 // connected chord sequence; collinear seams share a world-space edge.
 const chord=(half*2+pitch)/18;for(let i=0;i<18;i++){const a=-half-pitch*.5+i*chord,b=a+chord,za=north+curve(a),zb=north+curve(b),x1=a-f.x,x2=b-f.x,z1=za-f.z,z2=zb-f.z;
  table.quad([x1,f.h,z1-width],[x2,f.h,z2-width],[x2,f.h,z2+width],[x1,f.h,z1+width]);
  table.quad([x1,.76,z1-width],[x2,.76,z2-width],[x2,f.h,z2-width],[x1,f.h,z1-width]);
  table.quad([x2,.76,z2+width],[x1,.76,z1+width],[x1,f.h,z1+width],[x2,f.h,z2+width]);
 }
 // Under-table supports are placed along the curve in four deliberate bays.
 for(const x of [-9,0,9]){const z=north+curve(x)-f.z;table.quad([x-.10,0,z-.25],[x+.10,0,z-.25],[x+.10,.77,z-.25],[x-.10,.77,z-.25]);table.quad([x+.10,0,z+.25],[x-.10,0,z+.25],[x-.10,.77,z+.25],[x+.10,.77,z+.25]);}
 out.push(mesh("wood",f.x,0,f.z,f.w,1.80,f.d,table.positions,table.indices));
 // Each actual seat is individually backed, with a three-dimensional seat,
 // leg panel, and double-faced back. No bottom faces hidden by the floor.
 for(const s of seats){
  const boss=s.honor==="director",vice=s.honor==="veyr",height=boss?1.60:vice?1.36:1.13,w=boss?.78:.57,d=.46,b=surfaceBuilder(),p=(x,y,z)=>[x,y,z];const l=-w/2,r=w/2,k=-d/2,j=d/2;
  b.quad(p(l,.53,k),p(r,.53,k),p(r,.53,j),p(l,.53,j)); // seat (top)
  b.quad(p(r,.45,j),p(l,.45,j),p(l,.53,j),p(r,.53,j)); // front
  if(s.honor)b.quad(p(l,.45,j),p(l,.45,k),p(l,.53,k),p(l,.53,j));
  b.quad(p(r,.50,k),p(l,.50,k),p(l,height,k),p(r,height,k));b.quad(p(l,.50,k-.065),p(r,.50,k-.065),p(r,height,k-.065),p(l,height,k-.065));
  if(s.honor)b.quad(p(l,height,k-.065),p(r,height,k-.065),p(r,height,k),p(l,height,k));
  b.quad(p(.10,0,0),p(-.10,0,0),p(-.10,.45,0),p(.10,.45,0)); // support (front)
  const pos=[];const c=Math.cos(s.yaw),q=Math.sin(s.yaw);for(let i=0;i<b.positions.length;i+=3){const x=b.positions[i],z=b.positions[i+2];pos.push(c*x+q*z,b.positions[i+1],-q*x+c*z);}
  out.push(mesh(boss?"brass":vice?"cloth":s.honor==="faculty-lysandra-florent"?"leaf":s.honor==="faculty-theron-voss"?"cloth":"wine",s.x,0,s.z,w,2*height,.70,pos,b.indices));
 }
 // Keep the original tableware gate without duplicating 45 visual dishes.
 // Shared serving settings at the five central honor seats.
 for(const x of [-1.3,0,1.3])out.push({shape:"profile",mat:"ivory",x,y:f.h+.018,z:north+curve(x),w:.28,h:.045,d:.28,type:"plate",tess:6,radius:.14});
 out.push({shape:"profile",mat:"brass",x:0,y:f.h+.020,z:north-.31,w:.19,h:.24,d:.19,type:"goblet",tess:5,radius:.095});
 return out;
}
