// Original, locally authored icon illustrations. Symbolic UI art, not
// screenshots, creature discoveries or representation of hidden/restricted spaces.
const ink="#182d36",gold="#e1bd76",paper="#f3e7c6",teal="#80bcae",blue="#8fc8d8";
const scenes={
 magia:'<path d="M16 61 56 22l3 5-39 40Z" fill="#ac7952" stroke="#f2d8a2" stroke-width="2"/><circle cx="57" cy="20" r="8" fill="#a4e4df"/><path d="m58 6 2 9 8-4-5 8 9 3-9 2 4 8-8-5-3 8-1-8-8 4 5-8-10-2 10-2-3-8 8 5Z" fill="#fff0bb"/>',
 pocoes:'<path d="M30 13h18v7h-3v13L61 58q3 12-9 12H26q-12 0-9-12l16-25V20h-3Z" fill="#94c9bb" stroke="#f4e4bc" stroke-width="2"/><path d="M25 54q12-8 27 0l8 10q-1 6-8 6H26q-8 0-8-6Z" fill="#4c967f"/><circle cx="37" cy="47" r="3" fill="#fff2be"/><circle cx="44" cy="58" r="4" fill="#b9e0aa"/><path d="M30 14h18v8H30Z" fill="#b37b50" stroke="#e0bf82"/>',
 transfiguracao:'<path d="m12 34 20-10 20 10-20 12Z" fill="#d1ae70"/><path d="M12 34v23l20 12V46Z" fill="#8a7050"/><path d="m32 46 20-12v23L32 69Z" fill="#b5935d"/><path d="M42 18q18-10 27 8m-9-4 10 5-3-10" fill="none" stroke="#f8e5ab" stroke-width="3"/><circle cx="61" cy="45" r="13" fill="#6dadae" stroke="#e5d29f" stroke-width="2"/><path d="M52 38q10-8 19 1" fill="none" stroke="#d6e8d6" stroke-width="2"/>',
 herbologia:'<path d="M23 49h34l-6 24H29Z" fill="#ac6950" stroke="#e1bd76" stroke-width="2"/><path d="M40 49V17M40 40q-24-4-22-20 20-4 22 20m0-6q5-25 25-25-1 22-25 25m0 12q18-19 29-8-6 17-29 8" fill="#70a36a" stroke="#d1db9c" stroke-width="2"/>',
 historia:'<path d="M15 24h50v8H15zm0 13h50v9H15zm0 14h50v10H15Z" fill="#b8965c" stroke="#f4e3bd" stroke-width="2"/><path d="M15 24h12v8H15zm0 13h12v9H15zm0 14h12v10H15Z" fill="#6e7160"/><path d="M37 10q14 8 23 0l-7 17-18 4Z" fill="#f4e2ba" stroke="#ad925d"/>',
 caligrafia_runica:'<path d="M17 15h46v53H17Z" fill="#c2a66f" stroke="#f8e7b8" stroke-width="2"/><path d="M29 23v35m0-32 18 12-18 12m18-24v31m5-37 5 10-5 7" fill="none" stroke="#395d56" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="42" r="26" fill="none" stroke="#f1d99c" stroke-dasharray="3 5"/>',
 astronomia:'<circle cx="42" cy="36" r="22" fill="#466d7a" stroke="#efcd8a" stroke-width="2"/><ellipse cx="42" cy="36" rx="29" ry="10" transform="rotate(-28 42 36)" fill="none" stroke="#f3d59d" stroke-width="3"/><path d="M42 58v10m-22 1h44" stroke="#e9bb79" stroke-width="4"/><circle cx="57" cy="22" r="6" fill="#edc986"/><circle cx="23" cy="21" r="3" fill="#d9efd5"/>',
 musica_arcana:'<path d="M22 18q9-8 15 1l18 42m-9-44 15 41m-5-36 12 36" fill="none" stroke="#eac98f" stroke-width="4" stroke-linecap="round"/><path d="M20 18q-3 28 18 52h33" fill="none" stroke="#aa7750" stroke-width="9"/><path d="M9 14v12m-6-6h12M65 8v12m-6-6h12" stroke="#a4d3c2" stroke-width="2"/>',
 criaturas:'<path d="M19 54q-8-15 7-23 5-18 20-18 8 8 6 22 23 4 14 21-19 17-47-2Z" fill="#75969a" stroke="#e5d2a1" stroke-width="2"/><path d="M27 18 35 8l6 15m12 17 8 6-9 2" fill="#aebca9"/><circle cx="44" cy="30" r="4" fill="#f8d88b"/><circle cx="43" cy="30" r="1.5" fill="#1a3540"/><path d="M20 59 14 70m36-8 7 8" stroke="#d5bf91" stroke-width="3"/>',
 defesa:'<path d="m40 10 26 10v20q0 22-26 35-26-13-26-35V20Z" fill="#426f74" stroke="#e8c382" stroke-width="3"/><path d="m40 20 15 11-15 25-15-25Z" fill="#b5d7d0" stroke="#e0bf7b" stroke-width="2"/><path d="m40 20 1 36M25 31h30" stroke="#eaf3c9" stroke-width="2"/>',
 floor:'<path d="M7 68V33l12-10v45m8 0V16l14-9 14 9v52m8-1V27l10-9v50Z" fill="#9aa29a" stroke="#ecd5a5" stroke-width="2"/><path d="M34 68V52q7-11 14 0v16M34 25v10m14-10v10M10 42h7m48-2h8" stroke="#325b5c" stroke-width="4"/>',
 library:'<path d="M10 13h60v58H10Z" fill="#705a46" stroke="#d6b981" stroke-width="2"/><path d="M17 32h46M17 50h46M17 68h46" stroke="#d8bf8e" stroke-width="2"/><path d="M20 16v15m10-15v15m13-15v15m13-15v15m-33 4v14m13-14v14m18-14v14m-31 4v13m13-13v13m18-13v13" stroke="#729b88" stroke-width="5"/>',
 exterior:'<path d="M6 66 25 46 42 59 62 30l12 36Z" fill="#5b8070" stroke="#d5ddbc" stroke-width="2"/><circle cx="56" cy="16" r="9" fill="#e4c077"/><path d="M17 53V26m-11 16 11-19 11 19Z" fill="#81a179" stroke="#d8d6a5" stroke-width="2"/><path d="M9 71q28-18 54-1" stroke="#ead6ac" stroke-width="5" fill="none"/>',
 tower:'<path d="M28 27h25v44H28Z" fill="#93aaa3" stroke="#e8ce96" stroke-width="2"/><path d="m20 29 21-23 20 23Z" fill="#4f7377" stroke="#e8ce96" stroke-width="2"/><path d="M35 43v-8q6-9 11 0v8m-11 17v-7q6-10 11 0v7" fill="#31515f"/>',
 residence:'<path d="M12 32 40 11l28 21v40H12Z" fill="#92a79a" stroke="#f1d5a0" stroke-width="2"/><path d="M35 72V50q5-11 10 0v22" fill="#63564a" stroke="#eecb8e" stroke-width="2"/><path d="M19 39h11v13H19zm31 0h11v13H50Z" fill="#e8c68c"/>',
 quest:'<path d="M17 12h49l-4 47-23 13-23-13Z" fill="#d6bf8e" stroke="#f4e4b7" stroke-width="2"/><path d="m29 30 12-8 13 8-13 19Z" fill="#497675" stroke="#e7ce99" stroke-width="2"/><path d="M28 55h26" stroke="#6b755f" stroke-width="3"/>',
 memory:'<path d="M15 13h50v57H15Z" fill="#d4bd8e" stroke="#f1dfad" stroke-width="2"/><circle cx="40" cy="35" r="13" fill="#527a7d" stroke="#fff0b8" stroke-width="2"/><path d="M29 58h22m-16 6h10" stroke="#5e7c73" stroke-width="3"/>'
};
export function subjectArt(id){
 if(scenes[id])return id;
 const alias={historia_da_magia:"historia",runas:"caligrafia_runica",caligrafia:"caligrafia_runica",musica:"musica_arcana",introducao_criaturas:"criaturas",defesa_contra_artes_misticas:"defesa"};
 return alias[id]??(id?.includes("run")?"caligrafia_runica":id?.includes("music")?"musica_arcana":id?.includes("criatur")?"criaturas":id?.includes("defesa")?"defesa":id?.includes("hist")?"historia":"quest");
}
export function sectorArt(id=""){
 if(id.startsWith("residence"))return "residence";
 if(id==="court-artes")return "caligrafia_runica";
 if(id==="court-fundadores")return "historia";
 if(id==="garden")return "herbologia";
 if(id==="cloister")return "floor";
 if(id.includes("library")||id.includes("biblioteca")||id.includes("floor-6"))return "library";
 if(id.includes("tower")||id.includes("torre")||id.includes("floor-8"))return "tower";
 if(id.includes("garden")||id.includes("court")||id.includes("cloister")||id.includes("jardim"))return "exterior";
 if(id.includes("floor-4"))return "magia";
 if(id.includes("floor-5"))return "pocoes";
 if(id.includes("floor-3"))return "defesa";
 if(id.includes("floor-7"))return "caligrafia_runica";
 return "floor";
}
export function auroraUiArt(doc,kind){
 if(!doc.createElementNS){const fallback=doc.createElement("span");fallback.textContent="✦";return fallback;}
 const svg=doc.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 80 80");svg.setAttribute("class","aurora-ui-art");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");svg.dataset.illustration=kind;
 svg.innerHTML='<rect x="1" y="1" width="78" height="78" rx="12" fill="'+ink+'" stroke="'+gold+'" stroke-width="1"/><circle cx="40" cy="40" r="31" fill="#34545b" stroke="#789c94" stroke-width="1"/><path d="M40 4v5m0 62v5M4 40h5m62 0h5" stroke="'+paper+'"/>'+ (scenes[kind]??scenes.quest);
 const rendered=new Set(["magia","pocoes","transfiguracao","historia","herbologia","defesa","astronomia","musica_arcana","criaturas","caligrafia_runica","quest","floor","exterior","library","tower","residence"]);
 const renderId=kind==="memory"?"historia":kind;
 if(!rendered.has(renderId))return svg;
 // Real original still-life illustrations. Keep the authored SVG fallback
 // until the local WebP is decoded; unavailable files never hide a label.
 const wrap=doc.createElement("span");wrap.className="aurora-ui-art aurora-art-render";wrap.dataset.illustration=kind;wrap.setAttribute("aria-hidden","true");
 svg.setAttribute("class","aurora-art-fallback");
 const img=doc.createElement("img");img.alt="";img.width=320;img.height=320;img.decoding="async";img.hidden=true;
 img.addEventListener("load",()=>{img.hidden=false;svg.hidden=true;svg.style.display="none";},{once:true});
 img.addEventListener("error",()=>{img.remove();wrap.classList.add("art-fallback-used");},{once:true});
 img.src="/assets/ui-art/"+renderId+".webp";wrap.append(svg,img);return wrap;
}
