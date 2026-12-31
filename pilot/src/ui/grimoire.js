import {mountBoundedPages,shortScreen} from "./bounded-pages.js";
import {auroraUiArt,subjectArt} from "./aurora-ui-art.js";
import {year1Coverage} from "../year1-coverage.js";
import {CREATURE_STUDY_IDS,CREATURE_EXERCISES,creatureStudyView} from "../creature-study.js";
import {transfigurationPracticeView,TRANSFIG_EXERCISES} from "../transfiguration-practice.js";
import {defensePracticeView} from "../defense-practice.js";
import {potionPracticeView,POTION_MEASURES_ID,POTION_IDENTIFY_ID,POTION_LAVENDER_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID} from "../potion-lab.js";
import {notebookEvidenceFigure} from "../lote8-year1-mission-notebook-ui.js";
// The grimoire is a read-only view of actual journey records. It never awards
// a title, spell, studied recipe, discovery or lesson; future content is marked.
import {PRACTICE_STATIONS} from "../practice-progress.js";
import {LESSONS, lessonRecord, normalizeLessonProgress} from "../lesson-engine.js";
import {discoveries as availableDiscoveries} from "../exploration.js";
import glossary from "../../data/year1/glossary.json";

const TAB_DATA=Object.freeze([
  ["overview","Visão geral","sun"],["spells","Feitiços","wand"],
  ["potions","Poções","flask"],["lessons","Aulas","book"],
  ["bestiary","Monstruário","paw"],["achievements","Conquistas","shield"],
  ["relics","Relíquias","seal"],["history","História","quill"]
]);
const ICON_PATHS=Object.freeze({
  sun:"M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3M12 7l5 5-5 5-5-5z",
  wand:"m4 20 12-12 3 3L7 23zM17 2v4m-2-2h4m2 2v4m-2-2h4M9 1v4M7 3h4",
  flask:"M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8m-5 3h2",
  book:"M12 5Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 0zm0 0v15M5 8l4 1m6-1 4-1M5 12l4 1m6-1 4-1",
  paw:"M7 13c2-2 3-3 5-3s3 1 5 3c3 3 4 6 1 7-2 1-4-1-6-1s-4 2-6 1c-3-1-2-4 1-7zM3 7a2 3 0 1 0 4 0 2 3 0 1 0-4 0zm6-3a2 3 0 1 0 4 0 2 3 0 1 0-4 0zm7 3a2 3 0 1 0 4 0 2 3 0 1 0-4 0z",
  shield:"M12 2 3 6v7c0 5 4 8 9 10 5-2 9-5 9-10V6zM12 7l1.6 3.4 3.8.6-2.7 2.7.6 3.8-3.3-1.8-3.3 1.8.6-3.8L6.6 11l3.8-.6z",
  seal:"M4 3h16v13H4zm3 4h10M7 10h10M8 16v6l4-2 4 2v-6",
  quill:"M4 20 20 4M5 17c-1-5 8-14 16-14 0 8-9 17-14 16M12 9v5m-5 0h5M2 22h10",
  lock:"M6 10h12v11H6zm2 0V6a4 4 0 0 1 8 0v4m-4 4v3",
  star:"M12 2 15 9l7 3-7 3-3 7-3-7-7-3 7-3z"
});
const STATUS_LABEL={registered:"Registrado",available:"Disponível",progress:"Em estudo",planned:"Ainda não estudado",locked:"Bloqueado"};
const list=v=>Array.isArray(v)?v:[];
const cap=(n,min,max)=>Math.min(max,Math.max(min,Number.isFinite(Number(n))?Number(n):min));
const normalize=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const houseName=h=>["Aurora","Brumafria","Raizalta"].includes(h)?h:null;

export function mountGrimoire(dialog,{onLessonOpen=()=>{},onTemporusOpen,onSpellReview,onArrivalAgenda,onMissionFocus,doc=dialog.ownerDocument}={}){
  const root=dialog.querySelector("#bookPages"),identity=dialog.querySelector("#grimoireIdentity");
  let state={},active="overview",query="",filter="all",searchable=[],disciplineFilter="all",cardPager=null,tilePager=null,overviewPager=null,lessonCatalog=null;
  function el(tag,cls,text){
    const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;
  }
  function glyph(name,cls="grim-icon"){
    const svg=doc.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("class",cls);svg.setAttribute("aria-hidden","true");
    const path=doc.createElementNS("http://www.w3.org/2000/svg","path");path.setAttribute("d",ICON_PATHS[name]||ICON_PATHS.star);svg.append(path);return svg;
  }
  const tabs=el("nav","grim-tabs");tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Capítulos do grimório");
  const main=el("div","grim-main");
  const pageFooter=el("div","grim-pager-footer");
  const tools=el("div","grim-tools");
  const searchLabel=el("label","grim-search");searchLabel.append(glyph("quill"));
  const search=el("input","grim-search-input");search.type="search";search.placeholder="Buscar nesta aba";search.setAttribute("aria-label","Buscar no capítulo do grimório");searchLabel.append(search);
  const select=el("select","grim-filter");select.setAttribute("aria-label","Filtrar registros por estado");
  for(const [value,label] of [["all","Todos"],["registered","Registrados"],["available","Disponíveis"],["locked","Bloqueados / planejados"]]){
    const o=el("option",null,label);o.value=value;select.append(o);
  }
  tools.append(searchLabel,select);
  const result=el("p","grim-result");result.setAttribute("aria-live","polite");
  const panel=el("section","grim-panel");panel.id="grimPanel";panel.setAttribute("role","tabpanel");panel.tabIndex=0;
  main.append(tools,result,panel,pageFooter);root.replaceChildren(tabs,main);
  const tabButtons=new Map();
  for(const [id,label,icon] of TAB_DATA){
    const b=el("button","grim-tab");b.type="button";b.id="grimTab-"+id;b.dataset.grimTab=id;b.setAttribute("role","tab");b.setAttribute("aria-controls",panel.id);b.append(glyph(icon),el("span",null,label));
    b.addEventListener("click",()=>openTab(id));tabs.append(b);tabButtons.set(id,b);
  }
  tabs.addEventListener("keydown",event=>{
    const i=TAB_DATA.findIndex(t=>t[0]===active);
    let next=null;if(event.key==="ArrowRight"||event.key==="ArrowDown")next=(i+1)%TAB_DATA.length;
    else if(event.key==="ArrowLeft"||event.key==="ArrowUp")next=(i+TAB_DATA.length-1)%TAB_DATA.length;
    else if(event.key==="Home")next=0;else if(event.key==="End")next=TAB_DATA.length-1;
    if(next===null)return;event.preventDefault();openTab(TAB_DATA[next][0]);tabButtons.get(active).focus();
  });
  search.addEventListener("input",()=>{query=search.value;applyFilters();});
  select.addEventListener("change",()=>{filter=select.value;applyFilters();});

  function addEntry(host,{title,description="",status="registered",badge,icon="star",meta="",detail="",bars=[],action,actionLabel,reviewId,locked=false}){
    const article=el("article","grim-card"+(locked?" grim-locked":""));article.dataset.status=status;
    const top=el("div","grim-card-top"),mark=el("div","grim-card-mark");const illustration=status==="registered"&&["wand","flask","paw"].includes(icon)?(icon==="wand"?"magia":icon==="flask"?"pocoes":"criaturas"):null;
    mark.append(illustration?auroraUiArt(doc,illustration):glyph(icon));
    const names=el("div","grim-card-title");names.append(el("h3",null,title));
    if(meta)names.append(el("p","grim-meta",meta));
    top.append(mark,names,el("span","grim-badge grim-badge-"+status,badge||STATUS_LABEL[status]||status));article.append(top);
    if(description)article.append(el("p","grim-description",description));
    for(const item of bars){
      const {label,value,max}=item;
      const meter=el("div","grim-meter");
      meter.append(el("span",null,label),el("span","grim-meter-count",String(value)+" / "+String(max)));
      const progress=el("progress");progress.max=Math.max(1,max);progress.value=cap(value,0,max);progress.setAttribute("aria-label",label);meter.append(progress);article.append(meter);
    }
    if(detail){const disclosure=el("details","grim-details");disclosure.append(el("summary",null,"Ler anotação"),el("p",null,detail));article.append(disclosure);}
    if(action&&actionLabel){const b=el("button","grim-action",actionLabel);b.type="button";if(reviewId)b.dataset.magicReview=reviewId;b.addEventListener("click",action);article.append(b);}
    host.append(article);searchable.push(article);return article;
  }
  function heading(title,sub,icon){
    const h=el("header","grim-chapter");
    const ornament=el("span","grim-chapter-icon");ornament.append(glyph(icon));const text=el("div");text.append(el("h2",null,title));if(sub)text.append(el("p",null,sub));h.append(ornament,text);panel.append(h);
  }
  function section(title,container=panel){const node=el("section","grim-section");node.append(el("h3","grim-section-title",title));container.append(node);return node;}
  function note(host,text){host.append(el("p","grim-note",text));}
  function stats(rows){
    const grid=el("div","grim-stats");
    for(const [label,value,icon]of rows){const card=el("div","grim-stat");card.append(glyph(icon),el("strong",null,value),el("span",null,label));grid.append(card);}
    panel.append(grid);
  }
  function found(){return list(state.discoveries);}
  function materialItems(){const pageIds=new Set(found().map(d=>d.item?.id));return list(state.inventory).filter(i=>i&&typeof i.name==="string"&&Number.isInteger(i.quantity)&&i.quantity>0&&!pageIds.has(i.id));}
  function lessons(){return LESSONS.map(l=>({lesson:l,record:lessonRecord(normalizeLessonProgress(state.lessonProgress),l.id)}));}
  function titles(){
    const base=Array.from(new Set(list(state.earnedTitles).filter(s=>typeof s==="string"&&s.trim())));
    if(state.registration===5)base.push("Selo de matrícula · Térreo");
    return base;
  }
  function learnedNames(){
    const provided=list(state.learnedSpells).map(v=>typeof v==="string"?v:v?.name).filter(Boolean);
    const known=provided.concat(state.spellUnlocked?["Lumen"]:[]);
    return glossary.spells.map(s=>s.uiName).filter(name=>known.includes(name));
  }
  function reviewAction(name){
    const spell=list(state.reviewSpells).find(s=>s?.name===name);
    return spell&&typeof onSpellReview==="function"?{action:()=>onSpellReview(spell.id),actionLabel:"Rever em 3D",reviewId:spell.id}:{};
  }
  function learnedSpellCards(host){
    const learned=learnedNames();
    spellsCard(host);
    if(state.narrativeView?.year2Nebella?.mastered===true)addEntry(host,{title:"Nebella Seca",icon:"wand",status:"registered",badge:"Competência · Ano 2",description:"Dispersão localizada de névoa na bancada supervisionada, registro docente concluído. Uso livre ainda não autorizado."});
    for(const name of learned.filter(n=>n!=="Lumen")){
      const detail=state.spellDetails?.[name];
      addEntry(host,{title:name,icon:"wand",status:"registered",badge:"Aprendido",description:typeof detail==="string"?detail:"Feitiço registrado pelo progresso da partida.",...reviewAction(name)});
    }
  }
  function spellsCard(host){
    const lit=cap(state.lanternCount,0,3);
    addEntry(host,{title:learnedNames().includes("Lumen")?"Lumen":"Lumen · ainda não aprendido",icon:"wand",status:learnedNames().includes("Lumen")?"registered":"locked",badge:learnedNames().includes("Lumen")?"Aprendido":"Bloqueado",
      description:learnedNames().includes("Lumen")?"Luz dourada. Aprendido com Mestra Elowen. Use a tecla 1 ou o botão de estrela.":"Encontre Elowen e conclua sua primeira lição.",
      meta:"Lanternas acesas · "+lit+" de 3",bars:[{label:"Primeira Luz",value:lit,max:3}],locked:!learnedNames().includes("Lumen"),...(learnedNames().includes("Lumen")?reviewAction("Lumen"):{})});
  }
  function discoveryCards(host,{includeUnknown=false}={}){
    const entries=found(),total=availableDiscoveries.length;
    host.append(el("p","grim-count",entries.length+" / "+total+" páginas encontradas no térreo."));
    for(const d of entries){
      if(!d.item)continue;
      addEntry(host,{title:d.item.name,icon:"seal",meta:d.room,description:"Página recuperada na Academia.",detail:d.item.detail,status:"registered",badge:"Descoberta"});
    }
    if(includeUnknown)for(let i=entries.length;i<total;i++)addEntry(host,{title:"Página não encontrada",icon:"lock",status:"locked",description:"Observe os objetos das galerias e procure inscrições ocultas.",locked:true});
    if(!entries.length&&!includeUnknown)note(host,"Observe os objetos das galerias e use Lumen em inscrições ocultas.");
  }
  function materialCards(host){
    const items=materialItems();
    if(!items.length){note(host,"Nenhum material adquirido.");return;}
    const grid=el("div","grim-materials");host.append(grid);
    for(const item of items)addEntry(grid,{title:item.name+" × "+item.quantity,icon:"book",status:"registered",badge:"Guardado"});
  }
  function achievementCards(host){
    const items=titles();
    if(!items.length){note(host,"Conclua a chegada e a primeira aula de luz para registrar títulos.");return;}
    for(const title of items)addEntry(host,{title,icon:"shield",status:"registered",badge:"Conquistado"});
  }
  function lessonCards(host,{onlyCompleted=false}={}){
    const records=lessons().filter(({record})=>!onlyCompleted||record.completed);
    if(!records.length){note(host,"Nenhuma aula concluída.");return;}
    for(const {lesson,record} of records){
      const prerequisitesMet=list(lesson.prerequisites).every(id=>lessonRecord(normalizeLessonProgress(state.lessonProgress),id).completed);
      const available=Boolean(state.lessonsAvailable)&&prerequisitesMet;
      const status=record.completed?"registered":!available?"locked":record.stage>0?"progress":"available";
      const card=addEntry(host,{title:lesson.title,icon:"book",meta:lesson.discipline+" · "+lesson.teacher,status,badge:record.completed?"Domínio":STATUS_LABEL[status],
        description:record.completed?"Domínio registrado no grimório.":!prerequisitesMet?"Domine as lições anteriores desta disciplina para desbloquear.":!available?"Disponível após encerrar a chegada.":"Progresso guardado; retome com o professor no local e horário da aula.",bars:[{label:"Etapas",value:record.stage,max:lesson.stages.length}],
        locked:!available&&!record.completed,action:available?()=>onLessonOpen(lesson.id):undefined,actionLabel:record.completed?"Rever aula":"Consultar / traçar rota"});
      card.dataset.grimLesson=lesson.id;card.dataset.grimSubject=lesson.subjectId;
    }
  }
  function companionCard(host){
    const bonded=state.temporus?.bonded===true||state.temporusBonded===true;
    const entry=addEntry(host,{title:"Coelho Temporus",icon:"paw",status:bonded?"registered":"locked",badge:bonded?"Vínculo registrado":"Vínculo bloqueado",
      description:bonded?"Companheiro acolhido nos Jardins. Pode farejar pessoas e pistas autorizadas, avisar sobre a ronda interna e marcar a trilha de retorno à Câmara, sem alterar o tempo.":state.gardenAvailable?"Dizem que um coelho branco costuma explorar os Jardins, perto da ponte ocidental.":"O vínculo ainda não foi conquistado.",locked:!bonded,
      action:bonded&&typeof onTemporusOpen==="function"?onTemporusOpen:undefined,actionLabel:"Pedir que Temporus fareje alguém próximo"});
    const sniff=entry.querySelector(".grim-action");if(sniff)sniff.id="temporusSniffButton";
    if(bonded&&typeof onTemporusOpen==="function"){
      for(const [mode,id,label] of [["clue","temporusClueButton","Farejar pista autorizada"],["patrol","temporusPatrolButton","Verificar ronda noturna"],["trail","temporusTrailButton","Marcar trilha para a Câmara"]]){
        const button=el("button","grim-action",label);button.type="button";button.id=id;button.addEventListener("click",()=>onTemporusOpen(mode));entry.append(button);
      }
    }
  }
  function chronicle(host,{showCurrent=false}={}){
    const progress=state.narrativeView;
    const y2=progress?.year2Opening;if(y2?.eligible)addEntry(host,{title:"O Sinal das Estufas",description:y2.done?"Relato preliminar registrado. O segundo selo continua protegido.":y2.count+"/"+y2.total+" · "+(y2.next?.label??"Retorno à Academia"),icon:"quill",status:y2.done?"registered":"available",badge:"Abertura do Ano 2"});
    const roots=progress?.year2Roots;if(roots?.eligible||roots?.done)addEntry(host,{title:"Herbologia · Identificação por raízes",description:roots.done?"Competência introdutória de comparação registrada.":roots.waitingWeek?"Treino guiado registrado. Comparação individual na semana "+roots.nextWeek+".":roots.trainingDone?"Treino registrado. Compare as réplicas e apresente o relato a Lysandra.":roots.step+"/3 · treino com Lysandra e réplicas do Viveiro de Ervas.",icon:"quill",status:roots.done?"registered":"available",badge:"Ano 2 · competência introdutória"});
    if(!progress)return;
    const chapters=list(progress.chapters);
    host.append(el("p","grim-count",cap(progress.completedChapters,0,chapters.length)+" / "+chapters.length+" capítulos concluídos (meta do 1º ano)."));
    if(showCurrent&&progress.current){
      const chapter=progress.current;
      const current=section("Capítulo atual · objetivos",host);
      const complete=list(chapter.main).filter(m=>m.status==="complete").length;
      addEntry(current,{title:chapter.title,icon:"book",status:"progress",badge:"Capítulo atual",bars:[{label:"Missões principais",value:complete,max:chapter.main.length}]});
      for(const mission of [...list(chapter.main),...list(chapter.side)].filter(m=>m.playable&&["available","in_progress"].includes(m.status))){
        addEntry(current,{title:mission.title,description:mission.next?.label??mission.detail,icon:"quill",status:mission.status==="in_progress"?"progress":"available",bars:mission.checklist?[{label:"Objetivos",value:mission.checklist.filter(x=>x.done).length,max:mission.checklist.length}]:[],action:typeof onMissionFocus==="function"?()=>onMissionFocus(mission.id):undefined,actionLabel:"Acompanhar missão"});
      }
      const planned=[...list(chapter.main),...list(chapter.side)].filter(m=>m.status==="planned").length;
      if(planned)note(current,planned+" etapas deste capítulo estão planejadas, ainda não jogáveis.");
    }
    if(showCurrent)host.append(el("h3","grim-section-title","Registros da jornada"));
    const entries=list(state.journalEntries);
    for(const e of entries){
      if(typeof e==="string")addEntry(host,{title:e,icon:"quill"});
      else if(e&&typeof e==="object"&&(e.title||e.label))addEntry(host,{title:e.title||e.label,description:e.description||e.text||e.detail||"",meta:e.day!==undefined?"Dia "+e.day:"",icon:"quill",status:"registered"});
    }
    if(!entries.length)note(host,"Nenhuma missão narrativa concluída registrada.");
    if(Number.isInteger(progress.runeTarget)){
      const runes=list(progress.runes);host.append(el("p","grim-count",runes.length+" / "+progress.runeTarget+" runas registradas; "+progress.placedRuneCount+" inscrições físicas nesta etapa."));
      for(const r of runes)addEntry(host,{title:r.name,description:r.meaning,meta:r.place,icon:"seal",status:"registered",badge:"Runa"});
    }
    for(const entry of list(progress.fieldNotes)){const card=addEntry(host,{title:entry.title,description:entry.detail,meta:entry.place,icon:"quill",status:"registered",badge:"Investigação opcional"});const figure=notebookEvidenceFigure(entry,doc);if(figure)card.append(figure);}
    for(const entry of list(progress.botanyNotes))addEntry(host,{title:entry.title,description:entry.detail,meta:entry.place,icon:"quill",status:"registered",badge:"Caderno de campo"});
    for(const entry of list(progress.historyNotes))addEntry(host,{title:entry.title,description:entry.detail,meta:entry.place,icon:"quill",status:"registered",badge:"Registro histórico"});
    if(progress.runicReviewNote)addEntry(host,{title:progress.runicReviewNote.title,description:progress.runicReviewNote.detail,meta:progress.runicReviewNote.place,icon:"seal",status:"registered",badge:"Leitura verificada"});
    if(progress.translationCount)addEntry(host,{title:"Conferência dos dez sinais",description:progress.translationCount+" / 10 significados verificados no Ateliê de Runas.",icon:"seal",status:progress.translationCount===10?"registered":"progress"});
    for(const entry of list(progress.castleNotes))addEntry(host,{title:entry.title,description:entry.detail,meta:entry.place,icon:"seal",status:"registered",badge:"Relato da Câmara"});
    if(progress.foundationAssessment?.answered)addEntry(host,{title:"Avaliação parcial de fundamentos",description:progress.foundationAssessment.answered+" / "+progress.foundationAssessment.total+" competências verificadas; não equivale à avaliação final do ano.",icon:"book",status:progress.foundationAssessment.reported?"registered":"progress"});
    for(const person of list(progress.contacts))addEntry(host,{title:person.name,description:person.kind==="teacher"?("Professor"+(person.subjects?.length?" · "+person.subjects.join(", "):"")):person.house+" · "+person.year+"º ano",icon:"quill",status:"registered",badge:"Pessoa conhecida"});
    for(const name of list(state.academicAreas))addEntry(host,{title:name,icon:"book",status:"registered",badge:"Área autorizada"});

  }
  function overview(){
    const identityLine=(houseName(state.selectedHouse)?"Casa "+state.selectedHouse:"Casa por escolher")+" · Dia "+cap(state.actionDay,1,9999);
    const profile=el("section","grim-profile");const portrait=el("img");
    portrait.src="/assets/aurora_protagonist_portrait.webp";portrait.alt="Retrato do protagonista de Aurora";portrait.loading="lazy";
    const info=el("div");info.append(el("h2",null,state.playerName||"Estudante"),el("p",null,identityLine+(state.narrativeView?.year2Calendar?.active?" · 2º ano · Semana "+state.narrativeView.year2Calendar.week:state.narrativeView?.year2Opening?.eligible?" · Ano 1 concluído":" · 1º ano")));profile.append(portrait,info);panel.append(profile);
    heading("A sua jornada",Number.isInteger(state.narrativeView?.runeTarget)?list(state.narrativeView.runes).length+" / "+state.narrativeView.runeTarget+" runas registradas":"Registro acadêmico e descobertas reais","sun");
    const complete=lessons().filter(r=>r.record.completed).length;
    stats([["Feitiços aprendidos",String(learnedNames().length),"wand"],["Aulas registradas",complete+" / "+LESSONS.length,"book"],["Descobertas",found().length+" / "+availableDiscoveries.length,"seal"]]);
    const next=section("Próximo passo");addEntry(next,{title:state.nextObjective?.title||"Explore a Academia",description:state.nextObjective?.detail||"",status:"available",badge:"Missão atual",icon:"quill",action:state.nextObjective?.action==="end-arrival"?onArrivalAgenda:undefined,actionLabel:"Abrir agenda Hoje"});
    const shelf=title=>{
      const group=el("details","grim-shelf");group.open=false;
      group.append(el("summary",null,title));panel.append(group);return group;
    };
    achievementCards(shelf("Conquistas e títulos"));
    learnedSpellCards(shelf("Magia"));
    discoveryCards(shelf("Descobertas da Academia"));
    lessonCards(shelf("Aulas registradas"),{onlyCompleted:true});
    if(state.narrativeView)chronicle(shelf("Crônicas de Aurora"));
    companionCard(shelf("Companheiro"));
    materialCards(shelf("Materiais"));
  }
  function spells(){
    heading("Feitiços","Luz, intenção e domínio. Só os feitiços aprendidos entram no seu registro.","wand");
    learnedSpellCards(panel);
    const practice=PRACTICE_STATIONS.filter(s=>!learnedNames().includes(s.name));
    if(practice.length){
      const targets=section("Aplicações supervisionadas");
      for(const s of practice){
        const mastered=lessonRecord(normalizeLessonProgress(state.lessonProgress),s.lesson)?.completed===true;
        addEntry(targets,{title:s.name,description:mastered?"Aula dominada. Conclua o desafio de mira e controle e aplique o feitiço no alvo físico autorizado para registrá-lo.":"Conclua a aula canônica e demonstre a aplicação supervisionada; nenhum domínio foi concedido.",status:mastered?"available":"locked",badge:mastered?"Prática disponível":"Aula pendente",icon:"wand",locked:!mastered});
      }
    }
    const planned=section("Estudos ainda não disponíveis");
    for(const spell of glossary.spells.filter(s=>s.uiName!=="Lumen"&&!learnedNames().includes(s.uiName)&&!PRACTICE_STATIONS.some(p=>p.name===s.uiName)))addEntry(planned,{title:spell.uiName,description:"Ainda não disponível para estudo no primeiro ano.",status:"planned",icon:"lock",locked:true});
  }
  function potions(){
    heading("Caderno de poções","Receitas aparecem somente após estudo ou experimento confirmado.","flask");
    const progress=normalizeLessonProgress(state.lessonProgress);
    const practices=[
      [null,"Mistura-luz"],[POTION_MEASURES_ID,"Utensílios e medidas"],[POTION_IDENTIFY_ID,"Identificação de ingredientes"],
      [POTION_LAVENDER_ID,"Lavanda Lunar e propriedades"],[POTION_SOLAR_ID,"Margarida Solar e propriedades"],
      [POTION_ORDER_ID,"Ordem de adição"],[POTION_MIX_ID,"Mistura e consistência"],[POTION_TIME_ID,"Temperatura e tempo"],
      [POTION_INFUSION_ID,"Infusão Calmante de Lavanda Lunar"],[POTION_GLOW_ID,"Poção de Brilho Suave"]
    ];
    for(const [index,[id,title]] of practices.entries()){
      const physical=id?potionPracticeView(progress,id):potionPracticeView(progress);
      // The future curriculum is in the lesson catalogue. This discovery
      // chapter must not reveal ingredient/recipe names before the study.
      const known=physical.ready||physical.done||physical.step>0;
      const card=addEntry(panel,{title:known?title+" · prática física":"Prática física "+(index+1)+" · não estudada",description:known?physical.step+" / "+physical.total+" etapas. "+physical.objective+" Registro didático, não uma receita completa.":"Termine a introdução e as práticas anteriores para descobrir esta atividade.",badge:physical.done?"Verificada":physical.ready?"Prática disponível":"Introdução pendente",status:physical.done?"registered":physical.ready?"available":"planned",icon:"flask",locked:!physical.ready});
      card.dataset.potionPractice=physical.lesson;
    }
    addEntry(panel,{title:"Nenhuma receita estudada integralmente",description:"Demonstrações e fichas físicas registram observações, mas não concedem uma receita completa. Os demais registros dependem de experiências efetivamente concluídas.",status:"planned",icon:"flask",locked:true});
    const grid=section("Folhas reservadas · "+glossary.potions.length+" previstas");
    const slots=el("div","grim-unknown-grid");grid.append(slots);
    for(let i=0;i<glossary.potions.length;i++)addEntry(slots,{title:"Receita não estudada "+(i+1),status:"planned",icon:"lock",locked:true});
  }
  function classes(){
    heading("Vida acadêmica","1º ano · Escolha a disciplina e consulte os registros reais.","book");
    if(state.registration===5&&!state.arrivalDayClosed)addEntry(panel,{title:"Próximo passo: encerrar a chegada",description:"Sua matrícula está confirmada. Abra a agenda Hoje e encerre o dia para desbloquear as práticas do primeiro ano.",status:"available",icon:"sun",action:onArrivalAgenda,actionLabel:"Abrir agenda Hoje"});
    const coverage=year1Coverage(state.lessonProgress,state.semesterMagicGrade,state.semesterHistoryGrade,state.semesterTransfigurationGrade,state.semesterHerbologyGrade,state.semesterDefenseGrade,state.semesterPotionGrade,state.semesterCreatureGrade,state.semesterAstronomyGrade,state.semesterRhythmGrade,state.semesterRunicGrade,{musica_arcana:state.semesterRhythmS2Grade,magia:state.semesterMagicS2Grade,historia:state.semesterHistoryS2Grade,astronomia:state.semesterAstronomyS2Grade,herbologia:state.semesterHerbologyS2Grade,pocoes:state.semesterPotionS2Grade,defesa_mistica:state.semesterDefenseFinalGrade,criaturas_intro:state.semesterCreatureFinalGrade,transfiguracao:state.semesterTransfigurationS2Grade,caligrafia_runica:state.semesterRunicS2Grade});
    if(state.semesterMagicS2Grade){const g=state.semesterMagicS2Grade;addEntry(panel,{title:"Magia · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterMagicGrade){const g=state.semesterMagicGrade;addEntry(panel,{title:"Magia · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterHistoryGrade){const g=state.semesterHistoryGrade;addEntry(panel,{title:"História da Magia · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterHistoryS2Grade){const g=state.semesterHistoryS2Grade;addEntry(panel,{title:"História da Magia · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterTransfigurationGrade){const g=state.semesterTransfigurationGrade;addEntry(panel,{title:"Transfiguração · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterTransfigurationS2Grade){const g=state.semesterTransfigurationS2Grade;addEntry(panel,{title:"Transfiguração · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterHerbologyGrade){const g=state.semesterHerbologyGrade;addEntry(panel,{title:"Herbologia · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterHerbologyS2Grade){const g=state.semesterHerbologyS2Grade;addEntry(panel,{title:"Herbologia · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterDefenseGrade){const g=state.semesterDefenseGrade;addEntry(panel,{title:"Defesa Contra as Artes Místicas · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterCreatureGrade){const g=state.semesterCreatureGrade;addEntry(panel,{title:"Introdução às Criaturas · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterAstronomyGrade){const g=state.semesterAstronomyGrade;addEntry(panel,{title:"Astronomia · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterAstronomyS2Grade){const g=state.semesterAstronomyS2Grade;addEntry(panel,{title:"Astronomia · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterRunicGrade){const g=state.semesterRunicGrade;addEntry(panel,{title:"Caligrafia Rúnica · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterRunicS2Grade){const g=state.semesterRunicS2Grade;addEntry(panel,{title:"Caligrafia Rúnica · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}

    if(state.semesterPotionGrade){const g=state.semesterPotionGrade;addEntry(panel,{title:"Poções · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterPotionS2Grade){const g=state.semesterPotionS2Grade;addEntry(panel,{title:"Poções · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterRhythmGrade){const g=state.semesterRhythmGrade;addEntry(panel,{title:"Música Arcana · 1º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterDefenseFinalGrade){const g=state.semesterDefenseFinalGrade;addEntry(panel,{title:"Defesa Contra as Artes Místicas · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterCreatureFinalGrade){const g=state.semesterCreatureFinalGrade;addEntry(panel,{title:"Introdução às Criaturas · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    if(state.semesterRhythmS2Grade){const g=state.semesterRhythmS2Grade;addEntry(panel,{title:"Música Arcana · 2º semestre",status:"registered",icon:"book",badge:"Avaliação registrada",description:"Nota "+g.total+"/100 · teoria "+g.theory+"/40 · prática "+g.practice+"/60 · tentativa "+g.attempt});}
    const tiles=section("Escolha a disciplina · Ano 1"),grid=el("div","grim-subject-grid");tiles.append(grid);
    const back=el("button","grim-action grim-catalog-back","‹ Disciplinas");back.type="button";back.hidden=true;
    const detailMode=()=>{lessonCatalog=true;tiles.hidden=true;back.hidden=false;back.textContent="‹ Disciplinas · "+(coverage.rows.find(r=>r.id===disciplineFilter)?.label??"Todas");listGroup.hidden=false;listGroup.open=true;applyFilters();panel.scrollTop=0;};
    back.addEventListener("click",()=>{disciplineFilter="all";lessonCatalog=false;query="";filter="all";search.value="";select.value="all";tiles.hidden=false;back.hidden=true;listGroup.open=false;listGroup.hidden=true;applyFilters();panel.scrollTop=0;});
    panel.append(back);
    const listGroup=el("details","grim-lesson-index");listGroup.id="grimLessonIndex";listGroup.append(el("summary",null,"Consultar todas as aulas do 1º ano"));
    const listBody=el("div");listGroup.append(listBody);
    for(const row of coverage.rows){
      const tile=el("button","grim-subject-tile");tile.type="button";tile.dataset.grimDiscipline=row.id;tile.setAttribute("aria-pressed","false");
      tile.append(auroraUiArt(doc,subjectArt(row.id)),el("strong",null,row.label),el("small",null,row.completed+"/"+row.total+" concluídas"),el("small",null,row.authored+" aulas no caderno"));
      tile.addEventListener("click",()=>{disciplineFilter=row.id;for(const b of grid.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===tile));listGroup.open=true;listGroup.querySelector("summary").textContent=row.label+" · aulas do 1º ano";detailMode();});grid.append(tile);
    }
    const all=el("button","grim-action","Ver todas as disciplinas");all.type="button";all.addEventListener("click",()=>{disciplineFilter="all";for(const b of grid.querySelectorAll("button"))b.setAttribute("aria-pressed","false");listGroup.open=true;listGroup.querySelector("summary").textContent="Consultar todas as aulas do 1º ano";detailMode();});
    const extraStart=Array.from(panel.children);
    stats([["Aulas concluídas",coverage.completed+" / "+coverage.total,"book"],["Aulas no caderno",coverage.authored+" / "+coverage.total,"quill"],["Provas semestrais",coverage.implementedSemesterExams+" / "+coverage.semesterExams,"shield"]]);
    const scope=el("details","grim-details");scope.dataset.curriculumCoverage="year1";scope.append(el("summary",null,"Currículo e avaliações por disciplina"));
    note(scope,"O currículo também reserva lições para estudo futuro. A avaliação dos nove fundamentos é uma etapa parcial e não é uma prova semestral.");
    for(const row of coverage.rows){const line=el("p","grim-note");line.dataset.curriculumSubject=row.id;line.textContent=row.label+" · "+row.category+" · "+row.completed+"/28 concluídas · "+row.authored+"/28 implementadas. "+row.semesters.map((s,i)=>"S"+(i+1)+": "+s.completed+"/14 concluídas · prova: "+({graded:"registrada",implemented:"implementada (ver critérios)", "not-implemented":"pendente"}[s.exam])).join("; ")+ ".";scope.append(line);}panel.append(scope);
    const tr=transfigurationPracticeView(normalizeLessonProgress(state.lessonProgress));
    const forms=section("Transfiguração · prática física independente dos feitiços");
    note(forms,tr.completed+" / 4 exercícios supervisionados. Sala de Demonstrações · 4º nível. A forma muda e retorna sem transformar matéria; nenhum novo feitiço é concedido.");
    for(const [i,ex] of TRANSFIG_EXERCISES.entries()){
      const done=tr.steps[i]===ex.actions.length,active=i===tr.index&&tr.ready;
      addEntry(forms,{title:ex.title+" · bancada",description:done?"Forma original e matéria restauradas; prática verificada.":active?tr.objective:i===tr.index?tr.objective:"Aguardando a prática anterior e a introdução da aula canônica.",status:done?"registered":active?"available":"planned",badge:done?"Verificada":active?"Prática disponível":"Pendente",icon:"book",locked:!active&&!done});
    }
    const defense=defensePracticeView(normalizeLessonProgress(state.lessonProgress));
    addEntry(panel,{title:"Defesa · prática com Voss",description:defense.step+" / "+defense.total+" etapas. "+defense.objective+" Sala de Defesa, terceiro nível. Técnicas didáticas sem desbloqueio de feitiço.",badge:defense.done?"Verificada":defense.ready?"Prática disponível":"Introdução pendente",status:defense.done?"registered":defense.ready?"available":"planned",icon:"book",locked:!defense.ready});
    const secondary=el("details","grim-academic-summary");secondary.append(el("summary",null,"Provas, currículo e práticas físicas"));for(const n of Array.from(panel.children).filter(n=>!extraStart.includes(n)))secondary.append(n);panel.append(secondary);
    const catalogActions=el("nav","grim-catalog-actions");catalogActions.setAttribute("aria-label","Outras consultas acadêmicas");const showSummary=el("button","grim-action","Currículo e provas");showSummary.type="button";showSummary.addEventListener("click",()=>{secondary.open=true;});catalogActions.append(all,showSummary);pageFooter.append(catalogActions);
    lessonCards(listBody);panel.append(listGroup);listGroup.hidden=true;
    // Paginated discipline card directory. Rich illustrations stay unchanged.
    tilePager=mountBoundedPages(doc,{host:pageFooter,label:"Páginas de disciplinas",items:()=>Array.from(grid.children),size:()=>shortScreen(doc)?3:4});
    lessonCatalog=false;tilePager.refresh();
    listGroup.addEventListener("toggle",()=>{if(listGroup.open&&!lessonCatalog)detailMode();});
    secondary.addEventListener("toggle",()=>{if(secondary.open){tiles.hidden=true;back.hidden=false;lessonCatalog="summary";applyFilters();panel.scrollTop=0;}});
    back.addEventListener("click",()=>{secondary.open=false;});
    note(listGroup,"Progresso guardado; consulte as anotações ou retome com o professor no local e horário da aula.");
  }
  function bestiary(){
    heading("Monstruário","Fichas das criaturas descobertas e estudos supervisionados, sem revelar espécies ainda desconhecidas.","paw");
    const observed=list(state.narrativeView?.creatureEntries);
    if(!observed.length)addEntry(panel,{title:"Nenhuma espécie viva registrada",description:"Os modelos de estudo não representam um encontro com uma criatura viva. Nomes e registros de espécies permanecem ocultos até uma observação legítima.",status:"planned",icon:"paw",locked:true});
    else {const sectionObserved=section("Fichas de campo · criaturas descobertas");for(const entry of observed){const card=addEntry(sectionObserved,{title:entry.title,description:entry.detail,meta:"Descoberta · "+entry.place,status:"registered",badge:"Observação presencial",icon:"paw"});card.dataset.creatureEncounter=entry.id;}}
    const practice=section("Práticas de estudo supervisionadas");
    const progress=normalizeLessonProgress(state.lessonProgress);
    for(const [i,id] of CREATURE_STUDY_IDS.entries()){
      const view=creatureStudyView(progress,id);const known=view.ready||view.done||view.step>0;
      const card=addEntry(practice,{title:known?CREATURE_EXERCISES[i].title:"Estudo "+(i+1)+" · pendente",description:known?view.step+" / "+view.total+" ações verificadas em réplicas inanimadas. "+view.objective:"Consulte Morgana Whitethorn na estação temporária da Sala de Estudo Silencioso.",status:view.done?"registered":known?"progress":"locked",badge:view.done?"Prática verificada":known?"Em estudo":"Pendente",icon:"paw",locked:!known});card.dataset.creatureStudy=id;
    }
    const unknown=Math.max(0,glossary.creatures.length-observed.length),creatures=section("Criaturas desconhecidas · "+unknown+" registros previstos");
    const grid=el("div","grim-unknown-grid");creatures.append(grid);
    for(let i=0;i<unknown;i++)addEntry(grid,{title:"Registro desconhecido "+(i+1),icon:"lock",status:"locked",locked:true});
    const plants=section("Herbário de consulta");
    const entries=list(state.narrativeView?.herbariumEntries);
    if(!entries.length)note(plants,"Nenhum espécime catalogado. A prática introdutória de Herbologia está no caderno de aulas.");
    for(const entry of entries)addEntry(plants,{title:entry.title,description:entry.detail,meta:entry.place,icon:"book",status:"registered",badge:"Observação conferida"});
    companionCard(section("Companheiro · registro separado do bestiário"));
  }
  function achievements(){
    heading("Conquistas","Títulos e selos registrados somente quando os objetivos são cumpridos.","shield");
    stats([["Títulos e selos",String(titles().length),"shield"]]);achievementCards(panel);
    const events=section("Eventos acadêmicos");
    for(const e of list(state.events)){
      const objectives=list(e.objectives),count=list(e.completedObjectives).length,done=e.status==="completed";
      addEntry(events,{title:e.title,icon:"shield",description:e.description||"",status:done?"registered":e.status==="active"?"progress":"locked",
        badge:done?"Concluído":e.status==="active"?"Em andamento":"Bloqueado",bars:[{label:"Objetivos",value:count,max:objectives.length}],locked:!e.status});
    }
  }
  function relics(){
    heading("Relíquias e descobertas","Páginas da Academia, vestígios e materiais guardados na sua jornada.","seal");
    discoveryCards(panel,{includeUnknown:true});
    materialCards(section("Materiais guardados"));
  }
  function history(){
    heading("História","Um diário de acontecimentos confirmados pela sua partida.","quill");
    if(state.narrativeView)chronicle(section("Crônicas de Aurora"),{showCurrent:true});
    const timeline=section("A chegada à Academia");
    const steps=list(state.storySteps).slice(0,6),completed=cap(state.questStep,0,6);
    for(let i=0;i<completed&&i<steps.length;i++)addEntry(timeline,{title:steps[i].title,icon:"quill",status:"registered",badge:"Concluído"});
    if(state.registration===5)addEntry(timeline,{title:"Matrícula confirmada",description:"Selo de matrícula registrado no térreo.",icon:"seal"});
    if(state.arrivalDayClosed)addEntry(timeline,{title:"Chegada encerrada",description:"Primeiros estudos disponíveis após o encerramento da chegada.",icon:"sun"});
    addEntry(timeline,{title:state.nextObjective?.title||"Próximo passo",description:state.nextObjective?.detail||"",icon:"quill",status:"available",badge:"Atual"});

  }
  function applyFilters(){
    const keyword=normalize(query);let visible=0;
    for(const card of searchable){
      const status=card.dataset.status;
      const canFilter=filter==="all"||(filter==="registered"&&status==="registered")||(filter==="available"&&["available","progress"].includes(status))||(filter==="locked"&&["locked","planned"].includes(status));
      const matchDiscipline=active!=="lessons"||disciplineFilter==="all"||!card.dataset.grimSubject||card.dataset.grimSubject===disciplineFilter;
      card.hidden=!(canFilter&&matchDiscipline&&(!keyword||normalize(card.textContent).includes(keyword)));
      if(!card.hidden)visible++;
    }
    for(const group of panel.querySelectorAll(".grim-shelf")){
      const searching=!!keyword||filter!=="all";
      const hit=!!group.querySelector(".grim-card:not([hidden])");
      group.hidden=searching&&!hit;
      if(searching)group.open=hit;
    }
    const lessonIndex=panel.querySelector("#grimLessonIndex");if(lessonIndex&&(keyword||filter!=="all")){lessonIndex.hidden=false;lessonIndex.open=true;lessonCatalog=true;panel.querySelector(".grim-subject-grid")?.parentElement.setAttribute("hidden","");const back=panel.querySelector(".grim-catalog-back");if(back)back.hidden=false;}
    if(active==="lessons"){
      panel.dataset.lessonDetail=lessonCatalog===true?"true":"false";
      const summary=panel.querySelector(".grim-academic-summary");if(summary)summary.hidden=lessonCatalog===true;const catalogActions=pageFooter.querySelector(".grim-catalog-actions");if(catalogActions)catalogActions.hidden=!!lessonCatalog;
      if(lessonIndex)lessonIndex.hidden=lessonCatalog!==true;
    }
    if(tilePager){tilePager.refresh(true);if(lessonCatalog)tilePager.nav.hidden=true;}
    cardPager?.refresh(true);overviewPager?.refresh(true);
    result.textContent=query||filter!=="all"?(visible?visible+" registro"+(visible===1?"":"s")+" encontrado"+(visible===1?"":"s"):"Nenhum registro corresponde à busca."):"";
  }
  function openTab(id){
    active=TAB_DATA.some(t=>t[0]===id)?id:"overview";disciplineFilter="all";
    for(const [key,b]of tabButtons){const selected=key===active;b.setAttribute("aria-selected",String(selected));b.tabIndex=selected?0:-1;}
    delete panel.dataset.lessonDetail;panel.setAttribute("aria-labelledby","grimTab-"+active);panel.replaceChildren();pageFooter.replaceChildren();searchable=[];cardPager=null;tilePager=null;overviewPager=null;lessonCatalog=null;
    const pages={overview,spells,potions,lessons:classes,bestiary,achievements,relics,history};pages[active]();
    query="";filter="all";search.value="";select.value="all";
    if(active==="overview"){
      overviewPager=mountBoundedPages(doc,{host:pageFooter,label:"Páginas da jornada",items:()=>Array.from(panel.children).filter(n=>!n.matches(".grim-chapter")),size:()=>shortScreen(doc)?1:3});
    }else{
      cardPager=mountBoundedPages(doc,{host:pageFooter,label:"Páginas do grimório",items:()=>active==="lessons"?(lessonCatalog===true?searchable.filter(c=>c.closest("#grimLessonIndex")):lessonCatalog==="summary"?searchable.filter(c=>c.closest(".grim-academic-summary")):[]):searchable,size:()=>shortScreen(doc)?1:2,onChange:(_,visible)=>{
        for(const group of panel.querySelectorAll(".grim-section"))if(group.querySelector(".grim-card"))group.toggleAttribute("data-paged-out",!Array.from(group.querySelectorAll(".grim-card")).some(c=>visible.has(c)));
      }});
    }
    applyFilters();panel.scrollTop=0;
  }
  function render(next){
    state=next||{};
    const house=houseName(state.selectedHouse);dialog.dataset.house=house?.toLowerCase()||"neutral";
    identity.textContent=(house?"Casa "+house:"Casa por escolher")+" · Dia "+cap(state.actionDay,1,9999);
    openTab("overview");
  }
  doc.defaultView?.addEventListener("resize",()=>{if(dialog.open){cardPager?.refresh();tilePager?.refresh();if(tilePager&&lessonCatalog)tilePager.nav.hidden=true;overviewPager?.refresh();}});
  return {render,openTab,get activeTab(){return active;}};
}
