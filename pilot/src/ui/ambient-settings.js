import {createAmbientEngine,AMBIENT_DEFAULT_VOLUME} from "../ambient-engine.js";
import "./ambient-settings.css";
const PREF_KEY="aurora-ambient-settings-v1", LEGACY_VOL_KEY="aurora-ambient-volume-v1"; // independent device preference; not story or portable save.
export function mountAmbientSettings({getState,clearInput,doc=document}){
 const host=doc.getElementById("technicalHudControls");
 if(!host)return null;
 const button=doc.createElement("button");button.id="ambientSettingsOpen";button.type="button";button.className="chip";
 button.textContent="Ambiente";button.setAttribute("aria-label","Configurar ambiente sonoro");button.setAttribute("aria-haspopup","dialog");host.append(button);
 const panel=doc.createElement("dialog");panel.id="ambientSettings";panel.setAttribute("aria-labelledby","ambientSettingsTitle");
 panel.innerHTML='<header><h2 id="ambientSettingsTitle">Ambiente sonoro</h2><button id="ambientSettingsClose" type="button" aria-label="Fechar ambiente sonoro">×</button></header><p>Som ambiente original, sem música ou vozes. O jogo abre silencioso a cada acesso.</p><output id="ambientStatus" aria-live="polite"></output><div class="ambient-switches"><button type="button" id="ambientEnable">Ativar ambiente</button><button type="button" id="ambientMute" disabled>Silenciar</button></div><label for="ambientVolume">Volume <output id="ambientVolumeValue">30%</output></label><input id="ambientVolume" type="range" min="0" max="100" step="5" value="30" aria-label="Volume ambiente">';
 doc.body.append(panel);
 const $=id=>doc.getElementById(id);const enable=$("ambientEnable"),mute=$("ambientMute"),slider=$("ambientVolume"),value=$("ambientVolumeValue"),status=$("ambientStatus");
 function render(s){
  slider.value=String(s.volume);value.textContent=s.volume+"%";
  enable.textContent=s.enabled?"Desativar ambiente":"Ativar ambiente";enable.disabled=s.failed;
  mute.disabled=!s.enabled||s.failed;mute.textContent=s.muted?"Retomar ambiente":"Silenciar";
  status.textContent=s.failed?"Ambiente indisponível neste navegador; o jogo continua silencioso.":s.enabled?(s.muted?"Ambiente silenciado":s.contextState==="running"?"Ambiente ativo":"Ambiente pausado"):(s.desiredEnabled?(s.muted?"Preferência salva: ambiente silenciado. Ative a sessão para usar.":"Preferência salva: ambiente ativo. Toque para retomar."):"Ambiente desligado");
 }
 const engine=createAmbientEngine({getState,readPreferences:()=>{try{const x=localStorage.getItem(PREF_KEY);if(x!==null)return JSON.parse(x);const old=localStorage.getItem(LEGACY_VOL_KEY);return {volume:old===null?AMBIENT_DEFAULT_VOLUME:Number(old)};}catch{return {volume:AMBIENT_DEFAULT_VOLUME};}},writePreferences:p=>localStorage.setItem(PREF_KEY,JSON.stringify(p)),onChange:render});
 render(engine.status());
 button.addEventListener("click",()=>{if(doc.querySelector("dialog[open]"))return;clearInput?.();panel.showModal();});
 $("ambientSettingsClose").addEventListener("click",()=>panel.close());panel.addEventListener("close",()=>clearInput?.());
 enable.addEventListener("click",()=>{if(engine.status().enabled)engine.disable();else void engine.enableFromGesture();});
 mute.addEventListener("click",()=>{if(engine.status().muted)void engine.unmuteFromGesture();else engine.mute();});
 slider.addEventListener("input",()=>engine.setVolume(Number(slider.value)));
 doc.addEventListener("visibilitychange",engine.visibility);
 window.addEventListener("pagehide",()=>engine.stopSession()); // no background audio or unexpected restart.
 return engine;
}
