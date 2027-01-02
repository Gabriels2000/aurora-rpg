// Small original ground-floor discoveries. Rewards use the existing portable
// economy record, not a second save key: the item itself is the claimed flag.
import { Color3, MeshBuilder, StandardMaterial, TransformNode } from "@babylonjs/core";

export const ECONOMY_KEY = "aurora-rpg-economy-v1";
export const discoveries = Object.freeze([
  Object.freeze({
    id:"discovery-archivists-chest", label:"Baú dos arquivistas", x:27.6, z:-46.6, radius:1.6,
    requiresLight:false, room:"Ala Leste",
    item:Object.freeze({id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1,
      detail:"A planta mais antiga da Academia guarda marcas de três mãos distintas. Os corredores foram pensados para que as três casas sempre se encontrassem."})
  }),
  Object.freeze({
    id:"discovery-guardian-seal", label:"Selo oculto da guardiã", x:-27.6, z:-36.2, radius:1.35,
    requiresLight:true, room:"Galeria de Retratos e Estátuas",
    item:Object.freeze({id:"aurora_page_guardian_secret",name:"Anotação da guardiã",quantity:1,
      detail:"A luz revela uma frase no relevo: ‘A Aurora não guarda seus segredos dos curiosos, mas dos que deixam de olhar.’"})
  })
]);
export function readDiscoveryItems(storage) {
  try {
    const wallet = JSON.parse(storage.getItem(ECONOMY_KEY) || "null");
    if (wallet?.version !== 1 || !Array.isArray(wallet.inventory)) return [];
    // Canonical page text is never taken from untrusted imported save strings.
    return discoveries.filter(d => wallet.inventory.some(i => i?.id === d.item.id && Number.isInteger(i.quantity) && i.quantity > 0));
  } catch { return []; }
}
export function claimDiscovery(storage, id, useLight = false) {
  const d = discoveries.find(entry => entry.id === id);
  if (!d) return {status:"unknown"};
  try {
    const wallet = JSON.parse(storage.getItem(ECONOMY_KEY) || "null");
    if (wallet?.version !== 1 || wallet.cutsceneCompleted !== true || !Array.isArray(wallet.inventory) ||
      !Number.isFinite(wallet.studentCoins)) return {status:"unavailable"};
    if (wallet.inventory.some(i => i?.id === d.item.id)) return {status:"claimed", discovery:d};
    if (d.requiresLight !== useLight) return {status:d.requiresLight ? "light-needed" : "interact-needed", discovery:d};
    const next = {...wallet,inventory:[...wallet.inventory,{...d.item}],updatedAt:Date.now()};
    // Persist first; only then change visuals/announce the reward.
    storage.setItem(ECONOMY_KEY, JSON.stringify(next));
    return {status:"collected",discovery:d};
  } catch { return {status:"unavailable",discovery:d}; }
}

// R$0: low-poly meshes on existing furniture, no external assets, collisions,
// textures, real lights or per-frame animation. All resources release with hall.
export function mountHallExploration(scene,parent,storage) {
  const root = new TransformNode("Exploração · Térreo",scene);
  root.parent=parent;
  const materials=[];
  function material(name,hex,emissive=0) {
    const m=new StandardMaterial(name,scene);
    m.diffuseColor=Color3.FromHexString(hex);
    m.emissiveColor=m.diffuseColor.scale(emissive);
    m.specularColor=new Color3(.14,.12,.08);
    materials.push(m); return m;
  }
  const oak=material("Baú · madeira","#55352b"), brass=material("Baú · latão","#c7a063"),
    parchment=material("Folha descoberta","#ddcba3",.12), rune=material("Selo · pedra gravada","#47606a",.16),
    litRune=material("Selo · Lumen","#f4bd63",.70);
  function box(name,node,m,x,y,z,width,height,depth) {
    const mesh=MeshBuilder.CreateBox(name,{width,height,depth},scene);
    mesh.parent=node;mesh.position.set(x,y,z);mesh.material=m;mesh.isPickable=false;
    return mesh;
  }
  // This bench is already part of the ground floor's obstacle plan.
  const chest=new TransformNode("Baú dos arquivistas",scene);
  chest.parent=root;chest.position.set(27.6,1.22,-45.25);
  box("Baú · caixa",chest,oak,0,.21,0,.72,.42,.52);
  const lid=new TransformNode("Baú · tampa articulada",scene);
  lid.parent=chest;lid.position.set(0,.42,-.26);
  box("Baú · tampa",lid,oak,0,.055,.26,.76,.11,.56);
  box("Baú · fecho",lid,brass,0,.006,.55,.13,.12,.055);
  for(const x of [-.245,.245]){
    box("Baú · cantoneira",chest,brass,x,.21,.265,.045,.40,.025);
    box("Baú · cinta da tampa",lid,brass,x,.115,.26,.045,.018,.56);
  }
  const page=box("Baú · folio",chest,parchment,0,.435,0,.35,.03,.25);
  page.rotation.y=.14;
  // Wall-facing engraved seal on the existing bust's plinth; no new obstruction.
  const seal=new TransformNode("Selo da guardiã",scene);
  seal.parent=root;seal.position.set(-28.45,.37,-36.2);
  const plaque=MeshBuilder.CreateCylinder("Selo · relevo",{diameter:.34,height:.035,tessellation:8},scene);
  plaque.parent=seal;plaque.rotation.z=Math.PI/2;plaque.isPickable=false;plaque.material=rune;
  const star=box("Selo · glifo",seal,brass,.03,0,0,.025,.165,.165);star.rotation.x=Math.PI/4;
  let collected=new Set();
  function refresh() {
    collected=new Set(readDiscoveryItems(storage).map(d=>d.id));
    const opened=collected.has(discoveries[0].id);
    lid.rotation.x=opened ? -1.25 : 0;
    page.setEnabled(!opened);
    plaque.material=collected.has(discoveries[1].id) ? litRune : rune;
  }
  refresh();
  return {
    actors:discoveries,
    isClaimed:id=>collected.has(id),
    interact(id,useLight) {
      const result=claimDiscovery(storage,id,useLight);
      if(result.status==="collected" || result.status==="claimed") refresh();
      return result;
    },
    dispose() { root.dispose(false,false);materials.forEach(m=>m.dispose(false,false)); }
  };
}
