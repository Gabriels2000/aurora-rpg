// Exact current courtyard materials only. The embedded AO-baked foliage
// textures are already dark/coloured; the old PBR tint multiplied them
// again (e.g. linear median luma .00376 -> .0007). Babylon multiplies the
// decoded linear texture by albedoColor, so correcting this material gain
// preserves the authored maps, geometry, UVs and natural variation.
// The tested final per-channel diffuse reflectance stays below 1.
import {Color3} from "@babylonjs/core";
const SURFACE_PROFILE_JSON = {
  "Evergreen highlight":{"size":256,"gain":[6.3,6.3,6.3],"oldGain":[0.08,0.19,0.14],"oldEmission":[0,0,0],"emission":[0,0,0],"textureSha256":"c3079203aba91b8343ae0788667c715daab8c2c5cf7777d02ee9b6604e3fbe1c"},
  "Deep evergreen":{"size":256,"gain":[5.1,5.1,5.1],"oldGain":[0.08,0.19,0.14],"oldEmission":[0,0,0],"emission":[0,0,0],"textureSha256":"66dd4cf641a5dcddd49832b3e0ff147b8a7fc83aa03ca3edc8e647bb4fadb175"},
  "Autumn amber foliage":{"size":256,"gain":[1.35,1.35,1.35],"oldGain":[0.68,0.39,0.13],"oldEmission":[0,0,0],"emission":[0,0,0],"textureSha256":"f49cbc880eee9a813826ce42d8677ae7248cbcd8dee95d8f25b0ec9c36a79fa4"},
  "Deep moss ground":{"size":512,"gain":[5.8,4.3,3.7],"oldGain":[0.72,0.8,0.68],"oldEmission":[0.035,0.055,0.03],"emission":[0.016,0.022,0.012],"textureSha256":"e9cb8162f21c37f45c64f589a593e62d388a227f9797c290ab5623b85ceda1bb"}
};
export const COURTYARD_SURFACE_PROFILE=Object.freeze(SURFACE_PROFILE_JSON);
// The alameda uses a distinct local CC0 moss map with much brighter
// reflectance. The tuned tint brings median daylight reflectance near the
// revised baked lawn, without swapping either texture or adding lights.
const ARRIVAL_PROFILE_JSON = {"path":"/assets/materials/moss-ground.webp","gain":[0.235,0.34,0.34],"oldGain":[0.262745098,0.356862745,0.317647059],"emission":[0.006,0.010,0.006],"textureSha256":"070614b2e6f1dd64ddb47a3767f487d46c96c477bd33c82d58e2c28c7d3862b9"};
export const ARRIVAL_SURFACE_PROFILE=Object.freeze(ARRIVAL_PROFILE_JSON);
export function calibrateCourtyardSurface(material){
  const profile=Object.prototype.hasOwnProperty.call(COURTYARD_SURFACE_PROFILE,material?.name??"")?COURTYARD_SURFACE_PROFILE[material.name]:null;
  if(!profile)return null; // Every unrelated baked asset keeps its approved material.
  const t=material.albedoTexture,size=t?.getSize?.();
  // Babylon reports gammaSpace=false when WebGL sRGB hardware decoding is
  // already enabled. The internal texture retains the original sRGB metadata.
  const linearizedSRGB=t?.gammaSpace===false&&t?._texture?._gammaSpace===true&&t?._texture?._useSRGBBuffer===true;
  const verified=!!t&&(t.gammaSpace===true||linearizedSRGB)&&t.name===material.name+" (Base Color)"&&size?.width===profile.size&&size?.height===profile.size&&"albedoColor" in material&&"emissiveColor" in material;
  // Unexpected replacement assets are not exposed to the old texture gain.
  // The static actual-byte test also rejects an unreviewed map in CI.
  if(!verified)return {material:material.name,status:"skipped-unverified-texture",textureName:t?.name??null,size:size??null};
  material.albedoColor=new Color3(...profile.gain);
  material.emissiveColor=new Color3(...profile.emission);
  return {material:material.name,status:"applied",textureName:t.name,size,gain:[...profile.gain],emission:[...profile.emission]};
}
export function balanceArrivalSurface(material,texture){
  const srgb=texture?.gammaSpace===true||(texture?.gammaSpace===false&&texture?._texture?._gammaSpace===true&&texture?._texture?._useSRGBBuffer===true);
  if(!texture||!srgb||!String(texture.url??"").endsWith(ARRIVAL_SURFACE_PROFILE.path))return false;
  material.albedoColor=new Color3(...ARRIVAL_SURFACE_PROFILE.gain);
  return true;
}
