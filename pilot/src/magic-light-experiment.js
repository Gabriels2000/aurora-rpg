// Candidate-only allowance. Never inferred from device storage, auto profile
// or an older save. The query opt-in is deliberately not a saved preference.
export const DEFAULT_MAGIC_LIGHT_CAP=3,EXPERIMENTAL_MAGIC_LIGHT_CAP=5;
export function magicLightExperimentPolicy({candidate=false,requested="auto",preset="low",webglVersion=0,maxFragmentUniformVectors=0,webkit=false,integrated=false,unknown=false,reducedMotion=false}={}){
 const eligible=candidate===true&&requested==="high"&&preset==="high"&&webglVersion>=2&&maxFragmentUniformVectors>=256&&!webkit&&!integrated&&!unknown&&!reducedMotion;
 return Object.freeze({candidate:candidate===true,enabled:eligible,cap:eligible?EXPERIMENTAL_MAGIC_LIGHT_CAP:DEFAULT_MAGIC_LIGHT_CAP});
}
export function clearMagicLightPool(pool){
 for(const light of pool){light.intensity=0;if(light.isEnabled())light.setEnabled(false);}
}
// Capacity is prepared only when opting into Alta for the candidate. Keep
// original capacities in a WeakMap: disposed sector materials are never
// retained. Disabled lights have no active contribution when the cast ends.
export function createMagicMaterialCapacityController(scene){
 const originals=new WeakMap();
 function sync(enabled){
  let adjusted=0;
  for(const material of scene.materials){
   if(!enabled){if(originals.has(material)){const old=originals.get(material);if(material.maxSimultaneousLights!==old)material.maxSimultaneousLights=old;originals.delete(material);adjusted++;}continue;}
   if(material.disableLighting===true||!Number.isFinite(material.maxSimultaneousLights)||material.maxSimultaneousLights>=5)continue;
   if(!originals.has(material))originals.set(material,material.maxSimultaneousLights);
   material.maxSimultaneousLights=5;adjusted++;
  }
  return adjusted;
 }
 return Object.freeze({sync});
}
