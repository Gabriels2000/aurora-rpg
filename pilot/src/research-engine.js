import {RESEARCH_RUNES,researchAuthorizationChoices} from "./research-data.js";
export {RESEARCH_RUNES,researchAuthorizationChoices};
const ids=new Set(RESEARCH_RUNES.map(r=>r.id));
export function emptyResearch(){return {consulted:false,authorized:false,inspected:false,ghostConsulted:false,runes:[]};}
export function validResearch(r){
  return !!r&&["consulted","authorized","inspected","ghostConsulted"].every(k=>typeof r[k]==="boolean")&&
    Array.isArray(r.runes)&&r.runes.every(id=>ids.has(id))&&new Set(r.runes).size===r.runes.length&&
    (!r.authorized||r.consulted)&&(!r.inspected||r.authorized)&&
    (!r.runes.includes("ael")||r.inspected)&&(!r.runes.includes("lun")||r.runes.includes("ael"))&&
    (!r.ghostConsulted||r.runes.includes("lun"))&&
    (!(r.runes.includes("mor")||r.runes.includes("vor"))||r.ghostConsulted);
}
export function researchCoherent(r,guardianReported,facts){
  return validResearch(r)&&(!r.consulted||guardianReported&&facts.registered)&&
    (!(r.runes.includes("lun")||r.runes.includes("mor"))||facts.clarusDone);
}
export function normalizeResearch(r){
  if(!validResearch(r))return emptyResearch();
  return {consulted:r.consulted,authorized:r.authorized,inspected:r.inspected,ghostConsulted:r.ghostConsulted,runes:[...r.runes]};
}
export function runeActorAvailable(actor,research){
  if(actor==="research-medallion")return !!research?.authorized;
  if(actor==="ghost_aurora")return !!research?.runes?.includes("lun");
  if(actor==="research-mor"||actor==="research-vor")return !!research?.ghostConsulted;
  return false;
}
export function researchSpellForActor(actor,research,clarusMastered){
  if(!runeActorAvailable(actor,research))return null;
  if(actor==="research-medallion"){
    if(!research.inspected)return null;
    if(!research.runes.includes("ael"))return "lumen";
    if(!research.runes.includes("lun")&&clarusMastered)return "clarus";
    return null;
  }
  const rune=RESEARCH_RUNES.find(r=>r.actor===actor);
  return rune&&!research.runes.includes(rune.id)&&(rune.spell!=="clarus"||clarusMastered)?rune.spell:null;
}
export function researchAction(research,guardianReported,facts,action){
  const r=normalizeResearch(research);
  const unhandled={handled:false,changed:false,research:r,message:""};
  if(!guardianReported||!facts.registered)return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,research:r,message,...extra});
  const change=(patch,message,extra={})=>({...respond(message,extra),changed:true,research:{...r,...patch}});
  if(action?.actor==="elowen"){
    if(action.type==="interact"){
      if(!r.consulted)return change({consulted:true},"Mestra Elowen • Você contextualizou a anotação da guardiã. Ótimo. Quero que observe o medalhão do pátio, mas antes precisamos combinar as condições de pesquisa.");
      if(!r.authorized)return respond("Mestra Elowen • Como deve proceder ao investigar o medalhão?",{prompt:true});
      return respond("Mestra Elowen • A pesquisa está autorizada. Examine o medalhão antes de usar Lumen; só aplique Clarus depois de dominá-lo em aula. Não force selos nem trate pistas como conclusões.");
    }
    if(action.type==="answer"&&r.consulted&&!r.authorized){
      if(action.choice==="survey")return change({authorized:true},"Autorização registrada. Mestra Elowen • Examine o medalhão do pátio, use Lumen no sinal inicial e complete as aulas antes de experimentar Clarus.");
      return respond("Mestra Elowen • Não podemos forçar selos. Observe com autorização, escolha alvos seguros e documente a evidência.",{prompt:true});
    }
    return unhandled;
  }
  if(!runeActorAvailable(action?.actor,r))return unhandled;
  if(action.actor==="research-medallion"){
    if(action.type==="interact"){
      if(!r.inspected)return change({inspected:true},"Você percebe dois traços discretos no medalhão. Elowen autorizou a observação: use Lumen para revelar o primeiro.");
      if(!r.runes.includes("ael"))return respond("O primeiro traço é pouco nítido. Use Lumen.");
      if(!facts.clarusDone)return respond("Ael já foi registrado. O segundo traço exige Clarus: conclua primeiro a aula canônica de Magia 10 e suas anteriores.");
      if(!r.runes.includes("lun"))return respond("Ael está registrado. Agora use Clarus no segundo traço.");
      return respond("O medalhão contém dois sinais registrados. O Guardião da Casa Aurora pode orientar a leitura no térreo, na Ala Leste.");
    }
    if(action.type!=="cast")return unhandled;
    if(!r.inspected)return respond("Examine o medalhão antes de conjurar.");
    if(action.spell==="lumen"){
      if(r.runes.includes("ael"))return respond("Ael já registrado. Não há segunda recompensa por lançar Lumen novamente.");
      return change({runes:[...r.runes,"ael"]},"Runa Ael · luz. O traço se ilumina e é copiado no grimório. O segundo sinal exige Clarus.",{cast:"lumen",rune:"ael"});
    }
    if(action.spell==="clarus"){
      if(!facts.clarusDone)return respond("Clarus ainda não foi dominado na aula correspondente.");
      if(!r.runes.includes("ael"))return respond("Revele o sinal inicial com Lumen antes de refinar a leitura com Clarus.");
      if(r.runes.includes("lun"))return respond("Lun já registrado; a observação está concluída.");
      return change({runes:[...r.runes,"lun"]},"Runa Lun · lua. Clarus torna o segundo traço legível. Procure o Guardião da Casa Aurora na Ala Leste. A observação noturna ainda será necessária.",{cast:"clarus",rune:"lun"});
    }
    return respond("Use Lumen ou Clarus, quando dominado, no traço correspondente.");
  }
  if(action.actor==="ghost_aurora"){
    if(action.type!=="interact")return unhandled;
    if(!r.ghostConsulted)return change({ghostConsulted:true},"Guardião da Casa Aurora • A luz revelou Ael e Lun, mas não toda a história. Na Galeria de Retratos e Estátuas, procure Mor com Clarus. Na Galeria de Clubes, ilumine Vor com Lumen. Registre apenas o que conseguir observar.");
    return respond("Guardião da Casa Aurora • Continue a investigação com cuidado. Mor na Galeria de Retratos, Vor na Galeria de Clubes. As outras memórias exigirão novos encontros.");
  }
  const rune=RESEARCH_RUNES.find(rune=>rune.actor===action.actor);
  if(!rune)return unhandled;
  if(r.runes.includes(rune.id))return respond(rune.name+" já está registrado no grimório.");
  if(action.type==="interact")return respond("A inscrição ainda está pouco legível. Use "+(rune.spell==="clarus"?"Clarus":"Lumen")+", como orientou o guardião.");
  if(action.type!=="cast"||action.spell!==rune.spell)return respond("Este traço exige "+(rune.spell==="clarus"?"Clarus":"Lumen")+".");
  if(rune.spell==="clarus"&&!facts.clarusDone)return respond("Clarus ainda não foi dominado na aula correspondente.");
  return change({runes:[...r.runes,rune.id]},"Runa "+rune.name+" · "+rune.meaning+". Inscrição observada e registrada no grimório.",{cast:rune.spell,rune:rune.id});
}
