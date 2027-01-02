// Generate distributor-readable upstream licensing notices from the exact
// dependencies installed for this build. Local files only, no network.
// Run before Vite: node scripts/write-third-party-notices.mjs
import {readFileSync,readdirSync,existsSync,mkdirSync,writeFileSync} from "node:fs";
import {dirname,join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
const pilot=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const output=process.argv[2]?resolve(process.argv[2]):join(pilot,"public","THIRD_PARTY_NOTICES.txt");
// Include distributed engine packages and conservative build/optional dependency
// notices; test tooling is listed separately, not claimed to ship in runtime.
const selected=[
  ["@babylonjs/core","runtime (Bundled Babylon engine)"],
  ["@babylonjs/loaders","runtime (Bundled glTF loaders)"],
  ["meshoptimizer","declared dependency; GLB Meshopt compression not currently enabled"],
  ["vite","build tooling / generated runtime helpers"],
  ["playwright","test tooling only; not claimed to be bundled into the game"]
];
const chunks=["AURORA RPG — third-party notices","Generated from locally installed package files. Original game assets and their provenance are recorded separately in docs/assets-manifest.json.","No hosted API or external resource is required to read these notices."];
for(const [name,role] of selected){
 const folder=join(pilot,"node_modules",name);
 const pkg=JSON.parse(readFileSync(join(folder,"package.json"),"utf8"));
 const files=readdirSync(folder).filter(f=>/^(?:licen[cs]e|notice)(?:[._-].*)?$/i.test(f)&&existsSync(join(folder,f))).sort();
 if(!files.some(f=>/^licen[cs]e/i.test(f)))throw Error("No upstream LICENSE found for "+name+"@"+pkg.version);
 if(name==="@babylonjs/core"&&!files.some(f=>/^notice/i.test(f)))throw Error("Missing Babylon core upstream NOTICE");
 chunks.push("\n"+"=".repeat(78)+"\n"+name+"@"+pkg.version+" — "+role+"\nDeclared license: "+(typeof pkg.license==="string"?pkg.license:JSON.stringify(pkg.license)));
 for(const file of files)chunks.push("\n--- "+name+"/"+file+" ---\n"+readFileSync(join(folder,file),"utf8").trimEnd()+"\n");
}
chunks.push("\nAsset credit: Four local diffuse textures from Poly Haven (https://polyhaven.com), CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). Forest Ground 01 and Roof Slates 03: Rob Tuytel; Weathered Planks: Dario Barresi (processing), Dimitrios Savva (original image); Brass Pan 01 diffuse: Rico Cilliers. No live API in game runtime.\n");
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,chunks.join("\n"),"utf8");
console.log("AURORA_LOCAL_THIRD_PARTY_NOTICES_WRITTEN",output);
