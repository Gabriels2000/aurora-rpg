import assert from "node:assert/strict";
import {ArcRotateCamera,NullEngine,Scene,Vector3} from "@babylonjs/core";
import {academicSectors,academicById,academicPlan,academicArrivalPosition,academicBlocked,academicLocation,academicActors,academicRouteChoices,canAccessAcademicSector,canAccessAcademicRoom,canRestoreAcademicPosition,makeAcademicSector} from "./src/academic-sectors.js";
import {SectorManager} from "./src/sector-manager.js";
const base={questStep:6,registration:5,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],selectedHouse:"Aurora",prepared:true,year:1,masteredYear:0,permissions:[]};
const all={...base,year:8,masteredYear:7,seals:[1],permissions:academicSectors.flatMap(s=>[s.id,...s.rooms.map(r=>r.id)])};
const first="academic-floor-2";
assert.deepEqual(academicSectors.filter(s=>/^academic-floor-/.test(s.id)).map(s=>s.floor),[2,3,4,5,6,7,8]);
assert.equal(new Set(academicSectors.map(s=>s.id)).size,academicSectors.length);
assert.equal(academicById("unknown"),null);
assert.deepEqual(academicRouteChoices(base).filter(s=>s.allowed).map(s=>s.id),[first]);
assert.deepEqual(academicRouteChoices({...base,year:8,masteredYear:7}).filter(s=>s.allowed).map(s=>s.id),[first],"advancing calendar/year cannot grant access");
assert(!canAccessAcademicSector(first,{...base,registration:4}));assert(!canAccessAcademicSector(first,{...base,spellUnlocked:false}));
assert(!canAccessAcademicSector(first,{...base,litLanterns:["lantern1","lantern1","lantern1"]}));
assert(!canAccessAcademicSector("academic-library-mezzanine",{...base,permissions:["academic-library-mezzanine"]}));
assert(canAccessAcademicRoom(first,"enfermaria",base));assert(!canAccessAcademicRoom(first,"sala_dos_professores",base));
assert(!canAccessAcademicRoom("academic-floor-6","broken_seals_archive_section",all));
assert(!canAccessAcademicRoom("academic-floor-4","sala_de_encantamentos",{...all,year:1}));
assert(!canAccessAcademicRoom("academic-basement","camara_da_primeira_luz",{...all,seals:[]}));
assert(canAccessAcademicRoom("academic-basement","camara_da_primeira_luz",all));
const p=academicPlan(first,base),wide=p.rooms.find(r=>r.wide);assert(wide.maxX-wide.minX>38&&wide.maxZ-wide.minZ>=18);
assert.equal(academicPlan(first,base),p,"plan cache must return same immutable instance");
assert(!academicBlocked(first,p.entry.x,p.entry.z,p));assert(academicBlocked(first,99,99,p));
assert(canRestoreAcademicPosition(first,p.entry.x,p.entry.z,base));assert(!canRestoreAcademicPosition("academic-floor-8",0,5.9,base));
function walkable(id,p){
  const step=.4,minX=p.bounds.minX,minZ=p.bounds.minZ,cols=Math.ceil((p.bounds.maxX-minX)/step)+1,rows=Math.ceil((p.bounds.maxZ-minZ)/step)+1;
  const coords=(i,j)=>({x:minX+i*step,z:minZ+j*step});const cell=(x,z)=>[Math.round((x-minX)/step),Math.round((z-minZ)/step)];
  const key=(i,j)=>j*cols+i;const available=new Uint8Array(cols*rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const {x,z}=coords(i,j);available[key(i,j)]=Number(!academicBlocked(id,x,z,p));}
  const [startI,startJ]=cell(p.entry.x,p.entry.z),seen=new Set(),q=[[startI,startJ]];assert(available[key(startI,startJ)]);seen.add(key(startI,startJ));
  for(let n=0;n<q.length;n++){const [i,j]=q[n];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+di,z=j+dj,k=key(x,z);if(x<0||x>=cols||z<0||z>=rows||!available[k]||seen.has(k))continue;seen.add(k);q.push([x,z]);}}
  return {reachable:(x,z)=>{const [i,j]=cell(x,z);return seen.has(key(i,j));},
    reachedRoom:r=>q.some(([i,j])=>{const {x,z}=coords(i,j);return x>=r.minX+.9&&x<=r.maxX-.9&&z>=r.minZ+.9&&z<=r.maxZ-.9;})};
}
const initial=walkable(first,p);for(const r of p.rooms){
  if(r.locked){assert(!initial.reachedRoom(r),"locked room bypass: "+r.id);assert(!academicActors(first,p).some(a=>a.roomId===r.id&&a.kind==="info"));}
  else{assert(initial.reachable(r.x,r.z),"room unreachable: "+r.id);assert.equal(academicLocation(first,r.x,r.z,p).id,r.id);}
}
for(const def of academicSectors.filter(s=>s.parent)){
  const annex=academicPlan(def.id,all),parent=academicPlan(def.parent,all);
  const back=annex.actors.find(a=>a.id==="academic-return");
  assert.equal(back.destination,def.parent);assert(!back.label.includes("térreo"));
  const link=parent.actors.find(a=>a.destination===def.id);assert(link);
  const point=academicArrivalPosition(def.parent,def.id,all);
  assert.deepEqual(point,{x:link.x,z:link.z});
  assert(!academicBlocked(def.parent,point.x,point.z,parent));
  assert(walkable(def.parent,parent).reachable(point.x,point.z));
  assert.equal(academicLocation(def.parent,point.x,point.z,parent).id,parent.rooms.find(r=>r.link===def.id).id);
  assert.equal(academicArrivalPosition(def.parent,def.id,base),null);
}
const engine=new NullEngine(),scene=new Scene(engine),manager=new SectorManager(),metrics=[];
const cutawayCamera=new ArcRotateCamera("academic-cutaway-test",Math.PI/2,1,22,Vector3.Zero(),scene);
scene.activeCamera=cutawayCamera;
const initialObservers=scene.onBeforeRenderObservable.observers.length;

try{
  assert.throws(()=>makeAcademicSector(scene,"academic-floor-8",base),/não autorizado/);
  for(const def of academicSectors){
    const layout=academicPlan(def.id,all),access=walkable(def.id,layout);
    for(const r of layout.rooms){const msg=def.id+"/"+r.id;
      if(r.locked){assert(!access.reachedRoom(r),"locked room leaked: "+msg);assert(!academicActors(def.id,layout).some(a=>a.roomId===r.id&&a.kind==="info"));}
      else{assert(!academicBlocked(def.id,r.x,r.z,layout),"fixture blocks interaction: "+msg);assert(access.reachable(r.x,r.z),"room not traversable: "+msg);assert.equal(academicLocation(def.id,r.x,r.z,layout).id,r.id);}
    }
    for(const r of layout.rooms.filter(r=>r.gallery)){
      const anchor=layout.anchors["observe-"+r.id+"-gallery"];
      const oldNorth=2*r.z-r.maxZ;
      assert(Math.abs(oldNorth-r.minZ-r.gallery)<1e-6);
      const stations=layout.props.filter(f=>f.kind.startsWith("gallery-"));
      assert(stations.length>=6);
      for(const f of stations){
        assert(f.z+f.d/2<oldNorth && f.z-f.d/2>r.minZ);
        assert(academicBlocked(def.id,f.x,f.z,layout));
      }
      assert(!r.locked&&anchor&&access.reachable(anchor.x,anchor.z));
      assert(canRestoreAcademicPosition(def.id,anchor.x,anchor.z,all));
      assert(!canRestoreAcademicPosition(def.id,anchor.x,anchor.z,base));
      assert(!academicPlan(def.id,base).anchors[anchor.id]);
    }
    const room=manager.load(def.id,()=>makeAcademicSector(scene,def.id,all));
    // Babylon Observable.remove defers physical array removal to the next tick.
    await new Promise(resolve=>setTimeout(resolve,0));
    const expectedCutaway=["academic-floor-2","academic-floor-6","academic-library-mezzanine"].includes(def.id)?2:0;
    assert.equal(room.stats.cutawayBatches,expectedCutaway);
    assert.equal(scene.onBeforeRenderObservable.observers.length,initialObservers+((expectedCutaway||def.id==="academic-floor-4"||def.id==="academic-floor-5"||def.id==="academic-basement")?1:0),"cutaway observer leaked or missing");
    if(expectedCutaway){
      const upper=room.root.getChildMeshes(false).filter(m=>m.name.endsWith(" • corte"));
      assert.equal(upper.length,2);
      cutawayCamera.setPosition(new Vector3(0,12,-20));room.updateView();
      assert(upper.every(m=>!m.isEnabled()),"north-facing monumental shell must cut away");
      cutawayCamera.mode=0;cutawayCamera.setPosition(new Vector3(0,1.5,-3));room.updateView();
      assert(upper.every(m=>m.isEnabled()),"near interior must retain monumental shell when looking north");
      cutawayCamera.setPosition(new Vector3(0,12,20));room.updateView();
      assert(upper.every(m=>m.isEnabled()),"south-facing monumental shell must restore");
    }
    if(def.id==="academic-floor-4"){
      const r=layout.rooms.find(r=>r.id==="sala_de_magia_i");
      cutawayCamera.mode=0;cutawayCamera.target.set(r.x,1.2,r.z);cutawayCamera.setPosition(new Vector3(r.x,2.5,r.z+3.3));room.updateView();
      assert.equal(room.magicEnvelopeStatus().activeId,r.id);assert.deepEqual(room.magicEnvelopeStatus().activeSides,["envelope"]);
      assert.equal(room.root.getChildMeshes(false).filter(m=>m.name.includes("envolvente perspectiva")&&m.isEnabled()).length,1);
      cutawayCamera.mode=1;room.updateView();assert.equal(room.magicEnvelopeStatus().activeId,null);
      cutawayCamera.mode=0;cutawayCamera.setPosition(new Vector3(0,12,20));room.updateView();assert.equal(room.magicEnvelopeStatus().activeId,null);
    }
    if(def.id==="academic-floor-5"){
      const r=layout.rooms.find(r=>r.id==="laboratorio_de_pocoes");
      cutawayCamera.mode=0;cutawayCamera.target.set(r.x,1.2,r.z);cutawayCamera.setPosition(new Vector3(r.x,2.5,r.z+3.3));room.updateView();
      const envelope=room.potionEnvelopeStatus();assert(envelope.active&&envelope.batches===1&&envelope.roomId===r.id&&envelope.triangles<5000);
      assert.equal(room.root.getChildMeshes(false).filter(m=>m.name.includes("envolvente própria de Poções")&&m.isEnabled()).length,1);
      cutawayCamera.mode=1;room.updateView();assert(!room.potionEnvelopeStatus().active);
      cutawayCamera.mode=0;cutawayCamera.setPosition(new Vector3(0,12,20));room.updateView();assert(!room.potionEnvelopeStatus().active);
    }
    assert.equal(scene.textures.filter(t=>t.name.startsWith(def.id+"-surface-")).length,4);
    assert(room.stats.surfaceTextures===4&&room.stats.surfaceTextureBytes<.5*1024*1024);
    assert(scene.textures.every(t=>!t.name.includes("-surface-")||t.name.startsWith(def.id+"-")), "old academic textures leaked across sectors");
    assert.equal(Object.keys(room.stats.roomSetPieces).length,def.rooms.length);
    for(const r of def.rooms)assert(room.stats.roomSetPieces[r.id]?.length>0,"No subject set piece for "+r.id);
    const expectedFocus={
      orientacao_academica:"academy-map-desk",coordenacao_academica:"registry-bureau",enfermaria:"infirmary-canopy-bed",
      sala_de_defesa:"defense-shield-display",sala_de_defesa_teorica:"defense-theory-lectern",
      sala_de_magia_i:"magic-armillary",sala_de_demonstracoes:"three-material-demonstration",sala_de_magia_ii:"advanced-three-focus-array",
      laboratorio_de_pocoes:"potion-cauldron",laboratorio_de_alquimia:"alchemy-retort",sala_de_minerais_e_cristais:"crystal-specimen-tray",
      sala_de_estudo_silencioso:"silent-study-carrel",laboratorio_de_pesquisa_em_grupo:"group-research-workboard",broken_seals_archive_section:"sealed-record-chest",
      biblioteca_central:"library-reading-atlas",mezanino_leitura:"mezzanine-reading-nook",atelie_de_runas_e_artes:"engraving-table",
      sala_de_musica_arcana_visual:"silent-visual-score-board",sala_de_composicao_visual:"visual-composition-palette",
      observatorio_da_torre_norte:"mounted-brass-telescope",cozinha_central_do_castelo:"stone-kitchen-hearth",
      camara_da_primeira_luz:"first-light-ritual-plinth",altar_dos_oito_selos:"eight-empty-seal-sockets",vestibulo_relogio:"clock-face-and-gears",
      base_torre_norte:"tower-wayfinding-mural",base_acesso_torre_sul:"tower-wayfinding-mural"
    };
    for(const r of def.rooms)if(expectedFocus[r.id])assert(room.stats.roomSetPieces[r.id].includes(expectedFocus[r.id]),"Wrong focal set piece for "+r.id);
    assert.equal(room.root.getChildMeshes(false).length,room.stats.batches);assert(room.stats.batches<=11&&room.stats.triangles<(def.id==="academic-floor-5"?26500:25000),JSON.stringify(room.stats));
    assert(scene.meshes.every(m=>m.name.startsWith(def.id+" • ")),"leaked meshes from another sector");
    assert(scene.meshes.every(m=>!m.isPickable&&!m.checkCollisions));metrics.push(room.stats);
  }
  const dispose=manager.unload();await new Promise(resolve=>setTimeout(resolve,0));assert(dispose.disposed&&dispose.remainingChildren===0);assert.equal(scene.meshes.length,0);assert.equal(scene.materials.filter(m=>m.name.startsWith("academic-")).length,0);assert.equal(scene.textures.filter(t=>t.name.includes("-surface-")).length,0);assert.equal(scene.onBeforeRenderObservable.observers.length,initialObservers);
}finally{scene.dispose();engine.dispose();}
console.log("ACADEMIC_EIGHT_LEVEL_SECTORS_GATES_REACHABILITY_GEOMETRY_DISPOSAL_PASS",JSON.stringify({sectorCount:academicSectors.length,roomCount:metrics.reduce((n,m)=>n+m.rooms,0),metrics,firstFloorOpen:p.rooms.filter(r=>!r.locked).map(r=>r.label)}));
