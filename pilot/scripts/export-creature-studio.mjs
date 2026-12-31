// Reproducible studio review of actual Babylon geometry. $baseline must
// reside in pilot/src or another checkout with Babylon installed.
import {NullEngine,Scene,TransformNode,StandardMaterial} from "@babylonjs/core";
import {writeFileSync,mkdirSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {creatureArt as after} from "../src/creature-art.js";
const [baseline,out="/tmp"]=process.argv.slice(2);
if(!baseline)throw Error("Supply the original creature-art.js path");
const {creatureArt:before}=await import(pathToFileURL(resolve(baseline)));
mkdirSync(out,{recursive:true});const e=new NullEngine(),s=new Scene(e),root=new TransformNode("habitat",s),mat=new StandardMaterial("shared",s);
for(const species of ["raposa","pirilampo"])for(const [label,make] of [["before",before],["after",after]]){
 const a=make(s,root,mat,species,species==="pirilampo"?3:1);a.pose(340,true);
 const m=a.mesh,arr=k=>Array.from(m.getVerticesData(k));
 writeFileSync(resolve(out,"aurora-creature-"+species+"-"+label+".json"),JSON.stringify({positions:arr("position"),indices:Array.from(m.getIndices()),colors:arr("color"),normals:arr("normal")}));m.dispose();
}
mat.dispose();root.dispose();s.dispose();e.dispose();
