import {notebookEvidenceFigure} from "../lote8-year1-mission-notebook-ui.js";
import {YEAR1_NARRATIVE_DRAFT} from "../narrative-engine.js";
import {mountCampaignChecklist} from "../lote8-campaign-ui.js";
const phaseLabels=Object.freeze({complete:"Concluída",active:"Em andamento",locked:"Bloqueado",available:"Disponível",in_progress:"Em andamento",planned:"Planejada — não jogável"});
export function mountNarrativeUI({getView,campaignSession=null,onFocus,canOpen,clearInput,doc=document}){
  const node=(tag,text,cls)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const style=node("style");style.textContent=`
    #storyPanel.is-collapsed #narrativePanel{display:none!important}
    #narrativePanel{margin-top:8px;padding-top:8px;border-top:1px solid #ffffff24}
    #narrativePanel p,#narrativeAgenda p{font-size:10px;line-height:1.4;color:#d5e3e7;margin:4px 0}
    #narrativePanel button,#narrativeAgenda button{min-height:44px;width:100%;padding:7px;border-radius:9px;border:1px solid #d6b878;background:#243e52;color:#f8dfac;font-weight:800;cursor:pointer}
    #narrativeDialog{box-sizing:border-box;width:min(620px,calc(100vw - 24px));max-height:min(82vh,710px);overflow:auto;overscroll-behavior:contain;padding:16px;border:1px solid #d6b878;border-radius:16px;background:linear-gradient(145deg,#233b4d,#101e2e);color:#e9eef1}
    #narrativeDialog::backdrop{background:#071321bb}
    #narrativeDialog header{position:sticky;top:-16px;z-index:3;background:#102232;padding:10px 0;display:flex;align-items:center;justify-content:space-between;gap:10px}
    #narrativeDialog h2{font:700 21px Georgia,serif;color:#f7d9a1;margin:0}
    #narrativeDialog button{min-height:44px;padding:8px 12px;border:1px solid #d6b878;border-radius:10px;background:#1b3447;color:#ffebc2;font-weight:800;cursor:pointer}
    #narrativeDialog p{font:13px/1.5 system-ui,sans-serif;margin:8px 0}
    #narrativeDialog details{border:1px solid #7899a344;padding:9px;margin:7px 0;border-radius:10px;background:#172d3d}
    #narrativeDialog summary{font-weight:800;color:#f7dda5;cursor:pointer;min-height:44px;display:list-item;touch-action:manipulation;padding:9px 4px;box-sizing:border-box}
    #narrativeDialog details[data-state="complete"]{border-color:#71c59b66}
    #narrativeDialog details[data-state="active"]{border-color:#d6b878}
    #narrativeDialog h3{font-size:12px;color:#bcd9de;letter-spacing:.04em;margin:8px 0 4px}
    #narrativeDialog ol{list-style:none;margin:0;padding:0}
    #narrativeDialog li{padding:6px 2px;border-bottom:1px solid #ffffff16}
    #narrativeDialog li strong{display:block;font-size:13px}
    #narrativeDialog li span{display:block;color:#c1d8df;font-size:11px}
    #narrativeDialog li[data-state="planned"]{opacity:.8}
    #narrativeDialog li[data-state="complete"] strong{color:#b7ebc7}
    #narrativeDialog button{touch-action:manipulation}
    #narrativeDialog [data-campaign-focus]{width:100%;margin:6px 0}
    #narrativeDialog [data-campaign-focus][aria-pressed=true]{border-color:#ecc782;color:#ecc782}
    #narrativeDialog #campaignChecklistHost,#narrativeDialog details{scroll-margin-top:72px}
    #narrativeDialog li p{margin:2px 0;color:#d5e0e3;font-size:12px}
  `;doc.head.append(style);
  const dialog=node("dialog");dialog.id="narrativeDialog";dialog.setAttribute("aria-labelledby","narrativeHeading");
  const header=node("header"),title=node("h2","Crônicas de Aurora");title.id="narrativeHeading";
  const close=node("button","Fechar");close.type="button";close.id="narrativeClose";header.append(title,close);dialog.append(header);
  const campaignHost=node("div");campaignHost.id="campaignChecklistHost";dialog.append(campaignHost);
  const content=node("div");content.id="narrativeContent";dialog.append(content);doc.body.append(dialog);
  const checklist=campaignSession?mountCampaignChecklist({session:campaignSession,container:campaignHost,onChange:()=>{onFocus?.();syncFocus();},doc}):null;
  campaignHost.hidden=!checklist;
  function entry(id,target,before){
    const section=node("section");section.id=id;
    if(id==="narrativeAgenda"){section.className="today-section";section.append(node("h3","CRÔNICAS DO ANO"));}
    const button=node("button","Abrir crônicas do 1º ano");button.type="button";button.dataset.openNarrative=id;
    const info=node("p");info.setAttribute("aria-live","polite");section.append(button,info);
    if(before)target.insertBefore(section,before);else target.append(section);
    button.addEventListener("click",open);return info;
  }
  const hint=doc.getElementById("interactHint"),storyInfo=entry("narrativePanel",hint.parentElement,hint);
  const agenda=doc.getElementById("todayAgenda").closest(".today-section");
  const agendaInfo=entry("narrativeAgenda",agenda.parentElement,agenda);
  function refresh(){
    const view=campaignSession?campaignSession.view():getView(),count=view.completedChapters;
    const text=(view.current?view.current.title+" · ":"")+count+" / "+YEAR1_NARRATIVE_DRAFT.chapters.length+" capítulos concluídos · "+view.runes.length+" / "+view.runeTarget+" runas";
    storyInfo.textContent=text;agendaInfo.textContent=text;
    if(dialog.open)checklist?.refresh();
  }
  const followButtons=[];
  function syncFocus(){
    const id=campaignSession?.view().campaign.focus?.id;
    for(const b of followButtons){
      const selected=b.dataset.campaignFocus===id;
      b.setAttribute("aria-pressed",String(selected));b.textContent=selected?"Acompanhando":"Acompanhar missão";
    }
  }
  function list(group,heading,canonicalGroup=group){
    const h=node("h3",heading),ol=node("ol");
    for(const [index,mission] of group.entries()){
      const canonical=canonicalGroup[index]??mission;
      const li=node("li");
      // Stable internal selectors report the actual legacy engine state; the
      // displayed copy is the redacted campaign projection. Never use either
      // attribute as a game gate. Existing tests continue checking authority.
      li.dataset.missionId=canonical.id;li.dataset.state=canonical.status;
      const earnedAhead=mission.concealed&&canonical.status==="complete";
      const displayStatus=earnedAhead?"complete":mission.status;
      li.dataset.uiState=displayStatus;
      li.append(node("strong",earnedAhead?"Registro já conquistado":mission.title),node("span",phaseLabels[displayStatus]),
        node("p",earnedAhead?"Evidência preservada; seu contexto aparece quando o capítulo for aberto.":mission.detail));
      if(checklist&&mission.playable&&!mission.concealed&&["available","in_progress"].includes(mission.status)){
        const follow=node("button","Acompanhar missão");follow.type="button";follow.dataset.campaignFocus=mission.id;
        follow.addEventListener("click",()=>{const result=checklist.focus(mission.id);
          if(result.ok){
            onFocus?.();
            syncFocus();
          }
          campaignHost.scrollIntoView?.({block:"start"});});
        followButtons.push(follow);li.append(follow);
      }
      ol.append(li);
    }
    return [h,ol];
  }
  function render(){
    const canonical=getView(),view=campaignSession?campaignSession.view():canonical;
    checklist?.refresh();
    followButtons.length=0;
    const records=node("div");records.id="chronicleRecords";records.hidden=true;
    const toggle=node("button","Caderno de campo · "+view.runes.length+"/"+view.runeTarget+" runas");
    toggle.type="button";toggle.setAttribute("aria-controls",records.id);toggle.setAttribute("aria-expanded","false");
    toggle.addEventListener("click",()=>{records.hidden=!records.hidden;toggle.setAttribute("aria-expanded",String(!records.hidden));});
    content.replaceChildren(node("h3","Capítulos do ano"));
    // Do not reveal future outcomes in the player-facing chronicle. Evidence
    // already discovered may always be reviewed, irrespective of chapter focus.
    if(view.nightObserved||view.firstSeal)records.append(node("p",[
      ...(view.nightObserved?["Observação noturna: registrada"]:[]),
      ...(view.firstSeal?["Primeiro selo: aberto"]:[])
    ].join(" · ")));
    for(const r of view.runes)records.append(node("p","✦ "+r.name+" · "+r.meaning+" · "+r.place));
    if(view.fieldNotes?.length){records.append(node("h3","Anotações opcionais"));for(const note of view.fieldNotes){records.append(node("p",note.title+" · "+note.place+" — "+note.detail));const figure=notebookEvidenceFigure(note,doc);if(figure)records.append(figure);}}
    if(view.botanyNotes?.length){
      records.append(node("h3","CADERNO DE CAMPO · ECOS NAS ESTUFAS"));
      for(const note of view.botanyNotes){const p=node("p",note.title+" · "+note.place+" — "+note.detail);p.dataset.botanyNote="recorded";records.append(p);}
    }
    if(view.historyNotes?.length){
      records.append(node("h3","REGISTROS DA FUNDAÇÃO"));
      for(const note of view.historyNotes){const p=node("p",note.title+" · "+note.place+" — "+note.detail);p.dataset.historyNote="recorded";records.append(p);}
    }
    if(view.runicReviewNote)records.append(node("p",view.runicReviewNote.title+" · "+view.runicReviewNote.place+" — "+view.runicReviewNote.detail));
    if(view.translationCount)records.append(node("p","Conferência visual: "+view.translationCount+" / 10 significados rúnicos verificados."));
    if(view.castleNotes?.length){records.append(node("h3","ROTA E LIMIAR DA PRIMEIRA LUZ"));for(const note of view.castleNotes){const p=node("p",note.title+" · "+note.place+" — "+note.detail);p.dataset.castleNote="recorded";records.append(p);}}
    if(view.foundationAssessment?.answered)records.append(node("p","Avaliação parcial de fundamentos: "+view.foundationAssessment.answered+" / "+view.foundationAssessment.total+" competências verificadas. Encerramento final do ano permanece pendente."));
    for(const [chapterIndex,chapter] of [...view.chapters.entries()].sort((a,b)=>Number(b[1].status==="active")-Number(a[1].status==="active"))){
      const details=node("details");details.dataset.chapterId=chapter.id;details.dataset.state=chapter.status;
      details.open=chapter.status==="active";
      const done=chapter.main.filter(m=>m.status==="complete").length;
      details.append(node("summary",chapter.title+" · "+phaseLabels[chapter.status]+" · "+done+"/3 principais"));
      details.append(...list(chapter.main,"MISSÕES PRINCIPAIS",canonical.chapters[chapterIndex]?.main),...list(chapter.side,"OPCIONAIS",canonical.chapters[chapterIndex]?.side));
      content.append(details);
    }
    content.append(toggle,records);syncFocus();
  }
  function open(){
    if(!canOpen())return;
    clearInput();render();dialog.showModal();dialog.scrollTop=0;
  }
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",clearInput);
  refresh();return {dialog,refresh,open};
}
