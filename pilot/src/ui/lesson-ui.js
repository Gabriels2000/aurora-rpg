import {HERBOLOGY_FINAL} from "../herbology-year1-final-lessons.js";
import {lessonCloseLifecycle} from "./lesson-close-lifecycle.js";
import {lessonAttendanceMode} from "../lesson-presence.js";
import {mountLessonCatalogPages} from "./lesson-catalog-pages.js";
import {CREATURE_STUDY_IDS,creatureStudyView} from "../creature-study.js";
import {DEFENSE_CONTINUATION_IDS,defenseContinuationView,defenseContinuationRequiredStep} from "../defense-continuation.js";
import {DEFENSE_LESSON_ID,defensePracticeView,defenseRequiredStep} from "../defense-practice.js";
import {lessonGesture,gesturePatternForStage} from "../lesson-gesture.js";
import {lessonGestureBoard,LESSON_GESTURE_CSS} from "./lesson-gesture-board.js";
import {isIndependentStage,assessmentOptions} from "../lesson-assessment.js";
import {lessonPlate,lessonOptionArt} from "./lesson-plates.js";
import {magicPracticeDiagram} from "./magic-practice-diagram.js";
import {VISUAL_RHYTHM_IDS,rhythmGlyph,rhythmColor,visualRhythmView} from "../visual-rhythm-practice.js";
import {HISTORY_STUDY_IDS,historyStudyView} from "../history-study.js";
import {HERBOLOGY_ADVANCED} from "../herbology-advanced-lessons.js";
import {HERBOLOGY_PHYSICAL_IDS,herbologyPracticeView} from "../herbology-practice.js";
import {ASTRONOMY_IDS,astronomyPracticeView} from "../astronomy-practice.js";
import {TRANSFIG_EXERCISES,transfigurationPracticeView} from "../transfiguration-practice.js";
import {POTION_LESSON_ID,POTION_MEASURES_ID,POTION_IDENTIFY_ID,POTION_LAVENDER_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_PHYSICAL_IDS,potionPracticeView} from "../potion-lab.js";
import { LESSONS, applyLessonAction, lessonRecord, completedLessons, lessonPhysicalRequirement } from "../lesson-engine.js";
export function mountLessonUI({getProgress,saveProgress,available,canOpen,clearInput,routeForLesson,lessonLockReason=()=>null,lessonAllowed=()=>true,doc=document}) {
  const element=(tag,text,cls)=>{
    const node=doc.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;
  };
  const style=element("style");
  style.textContent=`
    #lessonDialog{box-sizing:border-box;width:min(560px,calc(100vw - 24px));max-height:min(82vh,660px);overflow:auto;overscroll-behavior:contain;border:1px solid #d6b878;border-radius:17px;background:linear-gradient(145deg,#263a4b,#101b29);color:#f3ebd8;padding:18px;box-shadow:0 20px 50px #0009}
    #lessonDialog::backdrop{background:#051018bb}
    #lessonDialog header{display:flex;align-items:center;justify-content:space-between;gap:10px}
    #lessonDialog h2{font:700 21px Georgia,serif;margin:0;color:#f5dca7}
    #lessonDialog h3{font:700 18px Georgia,serif;margin:12px 0 5px;color:#ffe5af}
    #lessonDialog p{font:14px/1.58 system-ui,sans-serif;margin:8px 0}
    #lessonDialog button,#lessonOpen{border:1px solid #d6b878;border-radius:10px;min-height:46px;padding:8px 12px;background:#bfa16a;color:#162639;font-weight:800;cursor:pointer}
    #lessonDialog button:focus-visible,#lessonOpen:focus-visible{outline:3px solid #a0d4e5;outline-offset:2px}
    #lessonOpen{width:100%;margin:5px 0;font-size:12px}
    #lessonOpen:disabled,#lessonDialog button:disabled{opacity:.55;cursor:not-allowed}
    #lessonDialog .lesson-list,#lessonDialog .lesson-actions{display:grid;gap:8px}
    #lessonDialog .lesson-filters{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:10px 0}
    #lessonDialog .lesson-filters label{font:700 11px system-ui,sans-serif;color:#c1dce1;grid-column:span 1}
    #lessonDialog .lesson-filters input,#lessonDialog .lesson-filters select{box-sizing:border-box;display:block;width:100%;min-height:44px;margin-top:4px;padding:8px;border:1px solid #a7c6ce77;border-radius:9px;background:#122b39;color:#ffebc2;font-size:14px}
    #lessonDialog .lesson-filters label:first-child{grid-column:1/-1}
    #lessonDialog .lesson-group{border:1px solid #a7c6ce55;background:#162e3b;padding:9px;border-radius:11px;display:grid;gap:6px}
    #lessonDialog .lesson-group h3{font:700 14px Georgia,serif;color:#efd3a0;margin:0}
    #lessonDialog .lesson-group small{font-size:11px;color:#a9d2d4}
    #lessonDialog .lesson-list .lesson-card{text-align:left;display:block;font:700 13px system-ui,sans-serif;background:#243b4c;color:#f7e5c1;border-color:#8bafbb66}
    #lessonDialog .lesson-card[data-lesson-state="complete"]{border-color:#84c7b0;background:#23483d;color:#e2f5e9}
    #lessonDialog .lesson-card[data-lesson-state="locked"]{background:#182838;color:#d5dde0}
    #lessonDialog .lesson-card span{display:block;color:#a9d2d4;font-size:11px;margin-top:3px}
    #lessonDialog .lesson-card[data-lesson-state="complete"] span{color:#bce9d4}
    #lessonDialog .lesson-choice{display:block;text-align:left;background:#1b3447;color:#ffebc2;border-color:#8bafbb}
    #lessonDialog .lesson-teacher{color:#e2c181;font-weight:800;text-align:left}
    #lessonDialog .lesson-phase{font-size:11px;letter-spacing:.05em;font-weight:700;color:#a9d0d6}
    #lessonDialog .lesson-feedback{min-height:24px;color:#ffdfa3}
    #lessonDialog .lesson-feedback[data-tone="success"]{color:#b9ead0;border-left:3px solid #81c9ac;padding-left:9px}
    #lessonDialog .lesson-feedback[data-tone="blocked"]{color:#ffd5a5;border-left:3px solid #e8ae79;padding-left:9px}
    #lessonDialog .lesson-stage-track{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;margin:7px 0 12px}
    #lessonDialog .lesson-stage-track span{height:5px;background:#456072;border-radius:4px}
    #lessonDialog .lesson-stage-track span[data-state="done"]{background:#84c7b0}
    #lessonDialog .lesson-stage-track span[data-state="current"]{background:#eec375}
    #lessonDialog .lesson-mastery{padding:12px;border:1px solid #84c7b0;border-radius:12px;background:#23483d;line-height:1.5;color:#e2f5e9}
    #lessonDialog .lesson-choice[data-selected="true"]{border:2px solid #dcb978;background:#42545b}
    #lessonDialog .lesson-route{background:#142939;color:#f0cf91;border-color:#8e7952;margin-bottom:8px;touch-action:manipulation}
    #lessonDialog .lesson-practice-count{font-size:11px;color:#c6e1df;text-align:center;margin:2px 0 4px}
    #lessonDialog .lesson-field{position:relative;display:grid;place-items:center;margin:10px 0;height:68px;border-radius:14px;background:radial-gradient(ellipse,#527c8755,#101b29);border:1px solid #9fbece55}
    #lessonDialog .lesson-field:before{content:"";width:44px;height:44px;position:absolute;border-radius:50%;border:2px solid #c8b48b;box-shadow:inset 0 0 0 8px #7fb6c329}
    #lessonDialog .lesson-field span{z-index:1;color:#ffe1a6;font-weight:800;font-size:18px}
    #lessonDialog .lesson-simulation{padding:12px;border:1px solid #a7c6ce66;border-radius:12px;background:linear-gradient(140deg,#34536599,#102933);text-align:center}
    #lessonDialog .lesson-simulation strong{display:block;font:700 15px Georgia,serif;color:#f5dca7;margin-bottom:6px}
    #lessonDialog .magic-practice-svg{display:block;width:100%;height:85px;margin:0 auto 5px}
    #lessonDialog .lesson-simulation p{display:inline-block;padding:5px 8px;margin:2px 0;background:#0b1f30;border-radius:7px;color:#ffebc2;font-weight:700}

    #lessonDialog .lesson-workbench{display:grid;grid-template-columns:66px minmax(0,1fr);align-items:center;gap:12px;margin:10px 0;padding:10px;border:1px solid #9fbece55;border-radius:12px;background:#182d3b;min-height:74px}
    #lessonDialog .lesson-workbench[data-kind="potion"]{background:linear-gradient(125deg,#322a4c,#152a36);border-color:#bba1d477}
    #lessonDialog .lesson-workbench[data-kind="transform"]{background:linear-gradient(125deg,#273c58,#122835);border-color:#a9c6e777}
    #lessonDialog .lesson-workbench[data-kind="plant"]{background:linear-gradient(125deg,#294738,#122c31);border-color:#a0c39b88}
    #lessonDialog .lesson-workbench .lab-art{height:59px;display:grid;place-items:center;font-size:36px;font-weight:700;color:#ffe2ad;border-radius:10px;background:#102030b0;border:1px solid #ffffff22;text-align:center}
    #lessonDialog .lesson-workbench[data-kind="potion"] .lab-art{color:#c5deea}
    #lessonDialog .lesson-workbench[data-warning="true"] .lab-art{color:#ffb66b;border-color:#ffb66b}
    #lessonDialog .lesson-workbench[data-kind="plant"] .lab-art{color:#acd5a2}
    #lessonDialog .lesson-workbench .lab-copy{min-width:0}
    #lessonDialog .lesson-workbench .lab-copy strong{display:block;color:#ffe2ad;font-size:13px;line-height:1.3}
    #lessonDialog .lesson-workbench .lab-copy p{margin:4px 0;font-size:12px;line-height:1.4}
    #lessonDialog .lesson-workbench .lab-count{font-weight:700;color:#b3dbe2;font-size:11px}
    @media(max-height:460px){#lessonDialog .lesson-workbench{grid-template-columns:48px minmax(0,1fr);gap:8px;padding:7px;min-height:52px}#lessonDialog .lesson-workbench .lab-art{height:43px;font-size:27px}}
    #lessonDialog .lesson-plate{padding:8px;border:1px solid #a7c6ce66;border-radius:12px;background:#152e3a;margin:8px 0;text-align:center}
    #lessonDialog .lesson-plate strong{font:700 14px Georgia,serif;color:#f3dba3}
    #lessonDialog .lesson-plate-svg{display:block;width:100%;height:120px;max-height:24vh}
    #lessonDialog .lesson-actions[data-plate="true"]{grid-template-columns:repeat(2,minmax(0,1fr))}
    #lessonDialog .lesson-choice[data-visual="true"]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:76px;text-align:center;padding:7px 5px;font-size:12px;line-height:1.3}
    #lessonDialog .lesson-option-art{height:34px;width:34px;flex:none}
    @media(max-height:460px){#lessonDialog .lesson-plate-svg{height:76px}#lessonDialog .lesson-choice[data-visual="true"]{min-height:48px;flex-direction:row;text-align:left}#lessonDialog .lesson-option-art{width:26px;height:26px}}
    #lessonDialog .lesson-close{background:#1b3447;color:#ffebc2;min-width:46px}
    #lessonSummary{margin:4px 0;color:#d0dbe3;font-size:10px;line-height:1.45}
  `;
  style.textContent+=LESSON_GESTURE_CSS;
  doc.head.append(style);
  const section=element("section",undefined,"today-section");section.id="lessonAccess";
  const heading=element("h3","CADERNO ACADÊMICO");
  const button=element("button","Abrir caderno de aulas");button.type="button";button.id="lessonOpen";button.setAttribute("aria-describedby","lessonSummary");
  const summary=element("p");summary.id="lessonSummary";summary.setAttribute("aria-live","polite");
  section.append(heading,button,summary);
  const agenda=doc.getElementById("todayAgenda");
  // Positioned before the long daily schedule, including on small touch screens.
  const mission=doc.getElementById("todayMissionTitle")?.closest(".today-section");
  if(mission)mission.after(section);else agenda.closest(".today-section").before(section);
  const dialog=element("dialog");dialog.id="lessonDialog";dialog.setAttribute("aria-labelledby","lessonHeading");
  const header=element("header"),title=element("h2","Caderno de aulas");title.id="lessonHeading";
  const close=element("button","Fechar","lesson-close");close.type="button";close.setAttribute("aria-label","Fechar caderno de aulas");
  header.append(title,close);dialog.append(header);
  const body=element("div");body.id="lessonBody";dialog.append(body);doc.body.append(dialog);
  let attendance=null,active=null,feedback="",feedbackTone=null,selectedAnswer=null,reviewOpen=false,subjectFilter="all",stateFilter="all",searchQuery="";
  const prerequisitesMet=lesson=>lessonAllowed(lesson)&&!lessonLockReason(lesson)&&lesson.prerequisites.every(id=>lessonRecord(getProgress(),id)?.completed);
  function refresh(){
    const count=completedLessons(getProgress()).length;
    button.disabled=!available();
    summary.textContent=available()?count+" / "+LESSONS.length+" aulas concluídas no caderno. Outras lições aguardam abertura.":
      "As práticas-piloto ficam disponíveis depois do encerramento da chegada.";
  }
  function control(label,click,cls,id){
    const b=element("button",label,cls);b.type="button";if(id)b.dataset.lessonAction=id;b.addEventListener("click",click);return b;
  }
  function endAttendance(){const previous=attendance;attendance=null;previous?.release?.();}
  const closeLifecycle=lessonCloseLifecycle(()=>{endAttendance();clearInput();});
  function leaveLesson(){
    const presencial=!!attendance;
    closeLifecycle.end();dialog.close();
    if(presencial)doc.getElementById("renderCanvas")?.focus({preventScroll:true});
  }
  function perform(action){
    const lesson=LESSONS.find(l=>l.id===active);
    if(lessonLockReason(lesson)||!lessonAllowed(lesson)){feedback=lessonLockReason(lesson)??"Conclua a avaliação presencial do primeiro semestre.";feedbackTone="blocked";render();return;}
    if(lessonAttendanceMode(lesson,lessonRecord(getProgress(),active),attendance)!=="present"){
      endAttendance();feedback="Aproxime-se do professor da disciplina durante a aula para continuar.";feedbackTone="blocked";render();return;
    }
    const outcome=applyLessonAction(getProgress(),active,action);
    selectedAnswer=null;reviewOpen=false;
    if(outcome.changed && !saveProgress(outcome.progress)){
      feedback="Não foi possível guardar esta etapa. Confira o armazenamento e tente novamente.";feedbackTone="blocked";
      render();return;
    }
    feedback=outcome.message;feedbackTone=outcome.ok?"success":"blocked";
    const wasKeyboard=doc.activeElement?.matches?.("#lessonDialog button:focus-visible");
    refresh();render();
    if(wasKeyboard)body.querySelector(".lesson-actions button:not(:disabled)")?.focus({preventScroll:true});
  }
  let catalogPresentation=null;
  function render(){
    catalogPresentation?.dispose();catalogPresentation=null;
    dialog.classList.remove("gesture-active");
    body.replaceChildren();
    if(!active){
      body.append(element("p","Escolha uma disciplina ou procure pelo nome do professor."));
      const filters=element("div",undefined,"lesson-filters"),searchLabel=element("label","Buscar aula ou professor"),search=element("input");
      search.type="search";search.id="lessonSearch";search.placeholder="Ex.: Clarus, Herbologia";search.value=searchQuery;searchLabel.append(search);
      const subLabel=element("label","Disciplina"),subjects=element("select");subjects.id="lessonSubjectFilter";
      const subjectList=[...new Map(LESSONS.map(l=>[l.subjectId,l.discipline])).entries()];
      for(const [value,label] of [["all","Todas"],...subjectList]){const o=element("option",label);o.value=value;subjects.append(o);}subjects.value=subjectFilter;subLabel.append(subjects);
      const stateLabel=element("label","Situação"),states=element("select");states.id="lessonStateFilter";
      for(const [value,label] of [["all","Todas"],["available","Disponíveis"],["ongoing","Em andamento"],["complete","Concluídas"],["locked","Bloqueadas"]]){const o=element("option",label);o.value=value;states.append(o);}states.value=stateFilter;stateLabel.append(states);filters.append(searchLabel,subLabel,stateLabel);body.append(filters);
      const list=element("div",undefined,"lesson-list");list.id="lessonList";body.append(list);
      catalogPresentation=mountLessonCatalogPages({doc,dialog,body,list,subjects,search,states,subjectList,rows:()=>{const progress=getProgress();return subjectList.map(([id])=>{const entries=LESSONS.filter(l=>l.subjectId===id);return {id,total:entries.length,completed:entries.filter(l=>lessonRecord(progress,l.id).completed).length};});}});
      function fill(){
        list.replaceChildren();
        const clean=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),query=clean(searchQuery).trim(),progress=getProgress();let shown=0;
        for(const [subject,name] of subjectList){
          if(subjectFilter!=="all"&&subjectFilter!==subject)continue;
          const lessons=LESSONS.filter(l=>l.subjectId===subject),group=element("section",undefined,"lesson-group");
          group.append(element("h3",name),element("small",lessons.filter(l=>lessonRecord(progress,l.id).completed).length+" / "+lessons.length+" aulas concluídas no caderno"));
          let count=0;
          for(const lesson of lessons){
            const record=lessonRecord(progress,lesson.id),locked=!prerequisitesMet(lesson),state=record.completed?"complete":locked?"locked":record.stage?"ongoing":"available";
            if(stateFilter!=="all"&&state!==stateFilter||query&&!clean(lesson.title+" "+lesson.discipline+" "+lesson.teacher).includes(query))continue;
            const b=control(lesson.discipline+" · "+lesson.title,()=>{endAttendance();active=lesson.id;feedback="";feedbackTone=null;selectedAnswer=null;reviewOpen=false;render();},"lesson-card",lesson.id);
            b.dataset.lessonId=lesson.id;b.dataset.lessonState=state;b.disabled=locked;
            b.append(element("span",record.completed?"Concluída":locked?(lessonLockReason(lesson)??"Bloqueada: conclua a aula anterior"):record.stage?"Etapa "+(record.stage+1)+" / "+lesson.stages.length+" · procure o docente":"Consultar · procure o docente"));group.append(b);count++;shown++;
            const route=!locked&&!record.completed&&routeForLesson?.(lesson);
            if(route){
              const go=element("button","Traçar rota · "+route.label,"lesson-route");go.type="button";
              go.addEventListener("click",()=>{leaveLesson();route.start();});group.append(go);
            }
          }
          if(count)list.append(group);
        }
        if(!shown)list.append(element("p","Nenhuma aula corresponde aos filtros. Experimente outra disciplina ou termo."));
        catalogPresentation?.refresh();
      }
      search.addEventListener("input",()=>{searchQuery=search.value;fill();});subjects.addEventListener("change",()=>{subjectFilter=subjects.value;fill();});states.addEventListener("change",()=>{stateFilter=states.value;fill();});fill();return;
    }
    const lesson=LESSONS.find(l=>l.id===active),record=lessonRecord(getProgress(),active);
    body.append(control("← Voltar às aulas",()=>{endAttendance();active=null;feedback="";feedbackTone=null;selectedAnswer=null;reviewOpen=false;render();},"lesson-close","back"));
    body.append(element("h3",lesson.discipline+" · "+lesson.title),element("p",lesson.teacher,"lesson-teacher"));
    const presencial=lessonAttendanceMode(lesson,record,attendance)==="present";
    const context=element("p",presencial?"Iniciada presencialmente · "+attendance.place+(attendance.introductory?" · estação introdutória do Ano 1":"") :"Consulta ao caderno · a aula só avança presencialmente com o professor.","lesson-phase");context.dataset.lessonAttendance=presencial?"present":"notebook";body.append(context);
    const track=element("div",undefined,"lesson-stage-track");track.setAttribute("role","progressbar");track.setAttribute("aria-label","Etapas da aula");track.setAttribute("aria-valuenow",String(record.stage));track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax",String(lesson.stages.length));
    for(let i=0;i<lesson.stages.length;i++){const dot=element("span");dot.dataset.state=i<record.stage?"done":i===record.stage?"current":"pending";track.append(dot);}
    body.append(track);
    if(record.completed){
      body.append(element("p",lesson.stages.length+"/"+lesson.stages.length+" · Domínio registrado no grimório.","lesson-phase"),
        element("p","Prática acompanhada, exercício individual, feedback e aplicação final concluídos. A conquista está registrada no Grimório.","lesson-mastery"));
      if(POTION_PHYSICAL_IDS.includes(lesson.id)&&!potionPracticeView(getProgress(),lesson.id).done)body.append(element("p","Seu domínio anterior permanece válido. A nova prática física do Laboratório de Poções está disponível separadamente.","lesson-phase"));
      return;
    }
    if(!presencial){
      body.append(element("p","Para iniciar ou retomar, encontre o professor no recinto indicado durante a aula da disciplina. A agenda informa o horário interno. Nenhum progresso é concedido pelo caderno.","lesson-phase"));
      const route=routeForLesson?.(lesson);
      if(route)body.append(control("Traçar rota · "+route.label,()=>{leaveLesson();route.start();},"lesson-route","route-to-teacher"));
      if(record.stage>1)body.append(element("p","Notas da introdução", "lesson-phase"),element("p",lesson.stages[1].text));
      return;
    }
    const stage=lesson.stages[record.stage];
    const phase=element("p",(record.stage+1)+"/"+lesson.stages.length+" · "+stage.phase,"lesson-phase");phase.dataset.stage=String(record.stage);
    body.append(phase);
    const transfigIndex=TRANSFIG_EXERCISES.findIndex(ex=>ex.lesson===lesson.id);
    const physical=lessonPhysicalRequirement(getProgress(),lesson.id);
    if(physical){
      const requirement=element("section",undefined,"lesson-workbench");requirement.style.display="block";requirement.dataset.physicalRequirement=physical.kind;requirement.dataset.stage=String(record.stage);
      requirement.append(element("strong","Prática física obrigatória"),element("p",physical.kind==="magic-workshop"?"Magia · alvos supervisionados e objeto de conservação autorizado. Siga a instrução de Celestine.":physical.kind==="runic-workshop"?"Bancada de réplicas de Runehart · Ateliê de Runas e Artes · 7º nível.":physical.kind==="creature-study"?"Estação de réplicas de Whitethorn · Sala de Estudo Silencioso · 6º nível. Receba a Orientação Acadêmica. O Observatório de Criaturas permanece fechado.":physical.kind==="visual-rhythm"?"Bancada temporária de Bellamy · Ateliê de Runas e Artes · 7º nível. Receba a orientação da Biblioteca. A Sala de Música Arcana Visual de anos posteriores continua fechada.":physical.kind==="history-study"?"Sala de Estudo Silencioso · 6º nível. A Orientação Acadêmica concede a circulação na Biblioteca; não entre no Arquivo Histórico restrito.":physical.kind==="herbology"?(HERBOLOGY_FINAL.some(entry=>entry.id===lesson.id)?(HERBOLOGY_FINAL.find(entry=>entry.id===lesson.id).bench.center===0?"Viveiro de Ervas · Jardins.":"Galeria de Botânica · Jardins.")+" Visite os três suportes na ordem demonstrada e o fichário.":HERBOLOGY_ADVANCED.some(entry=>entry.id===lesson.id)?"Galeria de Coleções · Jardins. Compare as duas réplicas, a prancha e o fichário. A orientação da estufa permanece necessária.":"Estufa de Botânica · Jardins. Receba a orientação da estufa antes de manipular o fichário didático."):physical.kind==="astronomy"?"Observatório da Torre Norte · 8º nível. Confirme a orientação no Ateliê de Runas para obter circulação.":physical.kind==="transfiguration"?"Sala de Demonstrações · 4º nível. Se não tiver acesso, conclua a Orientação Acadêmica.":"Laboratório de Poções · 5º nível. Se não tiver acesso, conclua a orientação na Estufa de Botânica."),element("p",physical.step+" / "+physical.total+" ações verificadas · "+physical.objective),control(physical.kind==="magic-workshop"?"Voltar à exploração · praticar":physical.kind==="runic-workshop"?"Voltar à exploração · traçar na bancada":physical.kind==="creature-study"?"Voltar à exploração · observar réplicas":physical.kind==="visual-rhythm"?"Voltar à exploração · ir ao ateliê":physical.kind==="history-study"?"Voltar à exploração · consultar as fontes":physical.kind==="herbology"?"Voltar à exploração · ir à estufa":physical.kind==="astronomy"?"Voltar à exploração · ir ao observatório":"Voltar à exploração · ir ao laboratório",()=>leaveLesson(),"lesson-close",physical.kind==="magic-workshop"?"magic-workshop-return":physical.kind==="runic-workshop"?"runic-workshop-return":physical.kind==="creature-study"?"creature-study-return":physical.kind==="visual-rhythm"?"visual-rhythm-return":physical.kind==="history-study"?"history-study-return":physical.kind==="herbology"?"herbology-world-return":physical.kind==="astronomy"?"astronomy-world-return":physical.kind==="transfiguration"?"transfiguration-lab-return":"potion-lab-return"));body.append(requirement);return;
    }
    body.append(element("p",stage.text));
    if(CREATURE_STUDY_IDS.includes(lesson.id)&&record.stage>=3&&!creatureStudyView(getProgress(),lesson.id).done)body.append(element("p","A avaliação exige observar réplicas inanimadas, reconhecer a rota e registrar a evidência presencialmente.","lesson-phase"));
    if(VISUAL_RHYTHM_IDS.includes(lesson.id)&&record.stage===2){
      const strip=document.createElement("div");
      const names={circle:"Círculo",diamond:"Losango",double:"Duplo",pause:"Pausa"};
      const view=visualRhythmView(getProgress(),lesson.id);
      if(view.task.mode!=="copy"){const hint=element("p",view.task.clue,"lesson-phase");body.append(hint);}
      const cells=view.task.source.map((symbol,i)=>{
        const cell=document.createElement("span");
        cell.textContent=(view.task.labels?view.task.labels[i]+": ":"")+rhythmGlyph(symbol);
        cell.setAttribute("aria-label",names[symbol]);
        cell.style.cssText="display:inline-block;padding:.5em;border:1px solid currentColor;font-size:1.25em";
        if(view.task.mode==="color")cell.style.color=rhythmColor(symbol);strip.append(cell);
        return cell;
      });
      const replay=()=>cells.forEach((cell,i)=>{
        cell.getAnimations?.().forEach(a=>a.cancel());
        if(!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
          cell.animate?.([{backgroundColor:"#bc8c31",color:"#071e29"},{backgroundColor:"transparent"}],{duration:850,delay:i*900});
      });
      body.append(strip,control("Rever sequência",replay));
      replay();
    }
    if(VISUAL_RHYTHM_IDS.includes(lesson.id)&&record.stage>=3&&!visualRhythmView(getProgress(),lesson.id).done)body.append(element("p","A avaliação final exige dois padrões na bancada temporária de Bellamy, sem áudio ou limite de tempo.","lesson-phase"));
    if(HISTORY_STUDY_IDS.includes(lesson.id)&&record.stage>=3&&!historyStudyView(getProgress(),lesson.id).done)body.append(element("p","A avaliação final exige consultar e comparar três fontes físicas na Sala de Estudo Silencioso. São exercícios didáticos, não fatos novos da fundação.","lesson-phase"));
    if(HERBOLOGY_PHYSICAL_IDS.includes(lesson.id)&&record.stage>=3&&!herbologyPracticeView(getProgress(),lesson.id).done)body.append(element("p","A avaliação final exige a observação física das réplicas nas estufas indicadas na missão. Nenhuma planta será recolhida.","lesson-phase"));
    if(ASTRONOMY_IDS.includes(lesson.id)&&record.stage>=3&&!astronomyPracticeView(getProgress(),lesson.id).done)body.append(element("p","A avaliação final exige observar e registrar a carta física no Observatório da Torre Norte (8º nível).","lesson-phase"));
    if(transfigIndex>=0&&record.stage>=3&&transfigurationPracticeView(getProgress()).steps[transfigIndex]<TRANSFIG_EXERCISES[transfigIndex].actions.length)body.append(element("p","A aplicação final exige transformar, restaurar e verificar a ficha na Sala de Demonstrações (4º nível).","lesson-phase"));
    if(POTION_PHYSICAL_IDS.includes(lesson.id)&&record.stage>=3&&!potionPracticeView(getProgress(),lesson.id).done)body.append(element("p",lesson.id===POTION_LESSON_ID?"Para a aplicação final será necessário verificar a mistura-luz na bancada física do Laboratório de Poções (5º nível).":lesson.id===POTION_IDENTIFY_ID?"Para a aplicação final, confronte as etiquetas dos exemplares físicos e isole a divergência no Laboratório de Poções (5º nível).":lesson.id===POTION_LAVENDER_ID?"Para a aplicação final, compare a réplica lacrada da Lavanda Lunar com o índice e arquive a propriedade no Laboratório de Poções (5º nível).":lesson.id===POTION_SOLAR_ID?"Para a aplicação final, arquive as observações documentadas da Margarida Solar no Laboratório de Poções (5º nível).":lesson.id===POTION_ORDER_ID?"Para a aplicação final, confira a ordem das peças de treino em suportes separados no Laboratório de Poções (5º nível).":lesson.id===POTION_MIX_ID?"Para a aplicação final, observe e confirme o padrão de consistência no simulador fechado do Laboratório de Poções (5º nível).":lesson.id===POTION_TIME_ID?"Para a aplicação final, confira a faixa simbólica e os ciclos didáticos no Laboratório de Poções (5º nível).":lesson.id===POTION_INFUSION_ID?"Para a aplicação final, observe e arquive a demonstração visual da Infusão Calmante no Laboratório de Poções (5º nível).":lesson.id===POTION_GLOW_ID?"Para a aplicação final, observe a emissão do anel autorizado e restaure seu repouso no Laboratório de Poções (5º nível).":lesson.id===POTION_MEASURES_ID?"Para a aplicação final, confira as escalas A e B no medidor físico do Laboratório de Poções (5º nível).":"Para a aplicação final de "+lesson.title+", execute e confira a prática física correspondente no Laboratório de Poções (5º nível). "+potionPracticeView(getProgress(),lesson.id).objective,"lesson-phase"));
    const independent=isIndependentStage(stage);
    if(independent){
      body.append(element("p","Avaliação individual · sem indicação da resposta. "+(record.mistakes?"Tentativas incorretas acumuladas: "+record.mistakes+".":"Observe o cenário e decida antes de responder."),"lesson-phase"));
      const review=control(reviewOpen?"Ocultar notas de estudo":"Consultar notas de estudo",()=>{reviewOpen=!reviewOpen;render();},"lesson-close","review-study");
      review.setAttribute("aria-expanded",String(reviewOpen));body.append(review);
      if(reviewOpen){const notes=element("section",undefined,"lesson-workbench");notes.style.display="block";notes.append(element("strong","Notas da introdução"),element("p",lesson.stages[1].text));body.append(notes);}
    }
    const gesture=lessonGesture(lesson.id,record.stage,record.step,stage.order?.[record.step]);
    if(lesson.id===DEFENSE_LESSON_ID&&record.stage>=3){
      const practice=defensePracticeView(getProgress()),gate=defenseRequiredStep(record.stage);
      const notice=element("section",undefined,"lesson-workbench");notice.style.display="block";
      notice.append(element("strong","Sala de Defesa · prática física "+practice.step+"/"+practice.total),
        element("p",(practice.step<gate?"Etapa aguardando prática física. ":"")+practice.objective));
      if(practice.step<gate)notice.append(control("Voltar ao castelo",()=>{leaveLesson();doc.getElementById("todayClose")?.click();},"lesson-close","defense-go-world"));
      body.append(notice);
    }
    if(DEFENSE_CONTINUATION_IDS.includes(lesson.id)&&record.stage>=3){
      const practice=defenseContinuationView(getProgress(),lesson.id),gate=defenseContinuationRequiredStep(record.stage);
      const notice=element("section",undefined,"lesson-workbench");notice.style.display="block";
      notice.append(element("strong","Sala de Defesa · observação física "+practice.step+"/"+practice.total),element("p",(practice.step<gate?"Etapa aguardando prática física. ":"")+practice.objective));
      if(practice.step<gate)notice.append(control("Voltar ao castelo",()=>{leaveLesson();doc.getElementById("todayClose")?.click();},"lesson-close","defense-continuation-go-world"));
      body.append(notice);
    }
    if(stage.simulation){
      const sim=element("section",undefined,"lesson-simulation");
      sim.setAttribute("aria-label","Simulação de prática");
      sim.dataset.simulationStep=String(record.step);
      sim.append(element("strong",stage.simulation.caption));
      const diagram=gesture?null:magicPracticeDiagram(doc,stage.simulation.kind,record.step,stage.order.length,gesturePatternForStage(lesson.id,record.stage));
      if(diagram)sim.append(diagram);
      sim.append(element("p",stage.simulation.states[record.step]||"Aguardando ação"));
      body.append(sim);
    }
    const runic=(lesson.id==="y1_caligrafia_runica_01"||lesson.id==="y1_caligrafia_runica_02")&&stage.type==="sequence";
    if(runic){
      const sim=element("section",undefined,"lesson-simulation");sim.setAttribute("aria-label","Traçado rúnico de Ael");sim.dataset.simulationStep=String(record.step);
      sim.append(element("strong",record.stage===7?"Fragmento observado · não altere a inscrição":"Quadro rúnico · Ael"));
      sim.append(magicPracticeDiagram(doc,record.stage===7?"rune-evidence":"rune",record.step+(lesson.id==="y1_caligrafia_runica_02"&&record.stage===4?1:0),stage.order.length));
      sim.append(element("p",record.step+" / "+stage.order.length+" ações corretas","lesson-practice-count"));body.append(sim);
    }
    if(stage.plate){
      const field=element("section",undefined,"lesson-plate");field.dataset.plateKind=stage.plate.kind;field.dataset.step=String(record.step);field.setAttribute("aria-label",stage.plate.caption);
      field.append(element("strong",stage.plate.caption),lessonPlate(doc,stage.plate,record.step));
      if(stage.type==="sequence")field.append(element("p",record.step+" / "+stage.order.length+" ações corretas","lesson-practice-count"));
      body.append(field);
    }
    if(stage.board){
      const board=stage.board,state=board.states[record.step]??board.states[0];
      const field=element("div",undefined,"lesson-workbench");field.dataset.kind=board.kind;field.dataset.step=String(record.step);
      if(board.kind==="potion"&&board.label==="Aviso de instabilidade"&&record.step===0)field.dataset.warning="true";
      const glyph=board.kind==="potion"?"⚗":board.kind==="plant"?"❧":(state.match(/[□○△◇]/)?.[0]??"◇");
      const artwork=element("span",glyph,"lab-art");artwork.setAttribute("aria-hidden","true");
      const copy=element("div",undefined,"lab-copy");
      copy.append(element("strong",board.label),element("p",state));
      if(stage.type==="sequence")copy.append(element("span",record.step+" / "+stage.order.length+" ações corretas","lab-count"));
      field.append(artwork,copy);field.setAttribute("aria-label",board.label+" — "+state);body.append(field);
    }else if(stage.type==="sequence"&&!stage.simulation&&!runic&&!stage.plate){
      const field=element("div",undefined,"lesson-field");
      field.append(element("span",record.step+" / "+stage.order.length));field.setAttribute("aria-label","Etapas práticas concluídas");
      body.append(field);
    }
    if(!independent&&stage.type==="sequence"&&stage.guided&&!gesture){
      const hint=element("details");hint.append(element("summary","Pedir uma dica"),element("p",stage.options.find(o=>o.id===stage.order[record.step]).label));body.append(hint);
    }
    const message=element("p",feedback,"lesson-feedback");message.id="lessonFeedback";if(feedbackTone)message.dataset.tone=feedbackTone;message.setAttribute("role","status");message.setAttribute("aria-live","polite");body.append(message);
    if(gesture){
      dialog.classList.add("gesture-active");
      const context=element("div",undefined,"gesture-context");
      context.append(...Array.from(body.children));
      body.append(context,lessonGestureBoard(doc,gesture,perform));return;
    }
    const actions=element("div",undefined,"lesson-actions");
    if(stage.type==="dialogue")actions.append(control("Continuar",()=>perform({type:"continue"}),undefined,"continue"));
    else for(const option of assessmentOptions(stage,lesson.id,record)){
      const choice=control(option.label,()=>{if(independent&&stage.type==="choice"){selectedAnswer=option.id;render();}else perform({type:"select",id:option.id});},"lesson-choice",option.id);
      if(independent&&stage.type==="choice"){choice.setAttribute("aria-pressed",String(selectedAnswer===option.id));if(selectedAnswer===option.id)choice.dataset.selected="true";}
      if(stage.plate&&option.icon){actions.dataset.plate="true";choice.dataset.visual="true";choice.prepend(lessonOptionArt(doc,option.icon));}
      actions.append(choice);
    }
    body.append(actions);
    if(independent&&stage.type==="choice"){
      const submit=control("Registrar resposta",()=>selectedAnswer&&perform({type:"select",id:selectedAnswer}),undefined,"submit-answer");submit.disabled=!selectedAnswer;submit.style.width="100%";submit.style.marginTop="9px";body.append(submit);
    }
  }
  function open(id=null,context=null){
    if(!available()||!canOpen())return false;
    closeLifecycle.begin();clearInput();subjectFilter="all";stateFilter="all";searchQuery="";const requested=LESSONS.find(l=>l.id===id);active=requested&&prerequisitesMet(requested)?id:null;attendance=active&&context?.teacherName===requested.teacher&&typeof context.verify==="function"?{...context,lessonId:active}:null;feedback="";feedbackTone=null;selectedAnswer=null;reviewOpen=false;try{render();dialog.showModal();return true;}catch(error){closeLifecycle.end();throw error;}
  }
  button.addEventListener("click",()=>open());
  close.addEventListener("click",leaveLesson);
  dialog.addEventListener("cancel",event=>{event.preventDefault();leaveLesson();});
  dialog.addEventListener("close",()=>closeLifecycle.afterNativeClose(dialog.open));
  refresh();return {dialog,open,refresh};
}
