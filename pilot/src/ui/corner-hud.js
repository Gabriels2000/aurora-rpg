/**
 * Aurora RPG — HUD compacto de canto inferior.
 * Sem dependências, assets remotos ou alterações no motor Babylon.
 *
 * Uso:
 * const hud = mountCornerHud({
 *   getState: () => ({ name:"Estudante", hp:84, maxHp:100, house:"Aurora" }),
 *   root: document.body
 * });
 * hud.update({ hp: 76 });
 * hud.destroy();
 *
 * portraitUrl e crestUrl são opcionais; sem eles, o módulo usa placeholders
 * CSS neutros. Os assets oficiais de retrato/brasões ainda precisam ser criados.
 */
const STYLE_ID = "aurora-corner-hud-style";
const ROOT_ID = "aurora-corner-hud";

function injectStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${ROOT_ID}[hidden]{display:none!important}\n    #${ROOT_ID}{position:fixed;z-index:25;left:calc(14px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;width:min(340px,calc(100vw - 28px - env(safe-area-inset-left) - env(safe-area-inset-right)));min-height:74px;padding:9px 12px;border:1px solid #d8bd806b;border-radius:16px;background:linear-gradient(145deg,#14263bea,#091522f0);box-shadow:0 10px 30px #0007,inset 0 1px #ffffff20;color:#f5efe3;font:12px/1.35 system-ui,-apple-system,sans-serif;pointer-events:none;backdrop-filter:blur(10px)}
    #${ROOT_ID} *{box-sizing:border-box}
    #${ROOT_ID} .ch-portrait{width:42px;height:56px;flex:0 0 42px;overflow:hidden;border-radius:12px;border:1px solid #e4c98f99;background:radial-gradient(circle at 50% 28%,#8c9caa,#31465a 62%,#172638);display:grid;place-items:center}
    #${ROOT_ID} .ch-portrait img{width:100%;height:100%;object-fit:cover;display:block}
    #${ROOT_ID} .ch-fallback{font:28px/1 Georgia,serif;color:#f4dfb2;text-shadow:0 2px 4px #0008}
    #${ROOT_ID} .ch-main{min-width:0;flex:1}
    #${ROOT_ID} .ch-name-row{display:flex;align-items:center;gap:8px;min-width:0}
    #${ROOT_ID} .ch-name{font-weight:800;font-size:13px;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #${ROOT_ID} .ch-house{font-size:9px;color:#e4c98f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #${ROOT_ID} .ch-hp-row{display:flex;align-items:center;gap:7px;margin-top:8px}
    #${ROOT_ID} .ch-hp-label{font-size:9px;letter-spacing:.12em;color:#d4dce4;font-weight:800}
    #${ROOT_ID} .ch-track{height:8px;flex:1;min-width:40px;border-radius:99px;background:#ffffff22;overflow:hidden;border:1px solid #ffffff1c}
    #${ROOT_ID} .ch-fill{display:block;height:100%;width:100%;border-radius:99px;background:linear-gradient(90deg,#9c3d46,#e46f69);transition:width .18s ease}
    #${ROOT_ID} .ch-hp-value{min-width:48px;text-align:right;font:700 10px/1 ui-monospace,monospace;color:#f4e5d0;font-variant-numeric:tabular-nums}
    #${ROOT_ID} .ch-crest{width:42px;height:48px;flex:0 0 42px;display:grid;place-items:center;clip-path:polygon(50% 0,94% 14%,88% 72%,50% 100%,12% 72%,6% 14%);background:linear-gradient(145deg,#d6b878,#765d35);color:#172638;font:700 18px/1 Georgia,serif;text-shadow:0 1px #fff8}
    #${ROOT_ID}[data-house="aurora"] .ch-crest{background:linear-gradient(145deg,#dfc488,#9b743e);color:#11474c}
    #${ROOT_ID}[data-house="brumafria"] .ch-crest{background:linear-gradient(145deg,#d4e5ed,#7795bc);color:#153b62}
    #${ROOT_ID}[data-house="raizalta"] .ch-crest{background:linear-gradient(145deg,#c3d99f,#6a9b64);color:#1d4c32}
    #${ROOT_ID}[data-hp-state="low"] .ch-fill{background:linear-gradient(90deg,#8f2938,#e34b55)}
    #${ROOT_ID}[data-hp-state="mid"] .ch-fill{background:linear-gradient(90deg,#a66d2e,#e8b85d)}
    @media(max-width:600px){#${ROOT_ID}{left:calc(8px + env(safe-area-inset-left));bottom:calc(148px + env(safe-area-inset-bottom));min-height:62px;padding:7px 9px;gap:8px;width:min(265px,calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));border-radius:13px;backdrop-filter:none;box-shadow:0 5px 16px #0006}#${ROOT_ID} .ch-portrait{width:44px;height:44px;flex-basis:44px}#${ROOT_ID} .ch-crest{width:34px;height:40px;flex-basis:34px}#${ROOT_ID} .ch-main{min-width:0;overflow:visible}#${ROOT_ID} .ch-name-row{flex-wrap:wrap;gap:2px 6px}#${ROOT_ID} .ch-name,#${ROOT_ID} .ch-house{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere;line-height:1.2}#${ROOT_ID} .ch-name{font-size:12px}#${ROOT_ID} .ch-house{font-size:10px}}
    @media(pointer:coarse) and (min-width:601px){#${ROOT_ID}{bottom:calc(176px + env(safe-area-inset-bottom));width:min(285px,calc(100vw - 28px));min-height:64px}}
    #${ROOT_ID} .ch-portrait{position:relative}
    #${ROOT_ID} .ch-change{position:absolute;inset:0;display:grid;place-items:center;background:#341b26;color:#ffb7ac;font:bold 13px system-ui}
    #${ROOT_ID} .ch-change:empty{display:none}
    #${ROOT_ID} .ch-change[data-heal=true]{background:#10332f;color:#9ff4cd}
    #${ROOT_ID}[data-hp-state=normal] .ch-fill{background:linear-gradient(90deg,#35ad9d,#aff5ce)}
    #${ROOT_ID}[data-hp-state=low] .ch-fill{background:repeating-linear-gradient(120deg,#ff9384 0 4px,#b83745 4px 7px)}
    #${ROOT_ID}[data-hp-state=low] .ch-hp-value{color:#ffb7ac}
    #${ROOT_ID}[data-hp-state=low] .ch-portrait{border-color:#ff9384}
    @media(prefers-reduced-motion:reduce){#${ROOT_ID} .ch-fill{transition:none}}
  `;
  doc.head.append(style);
}

function safeNumber(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function mountCornerHud({ root = document.body, getState = () => ({}), initialState = {}, onPortraitClick = null } = {}) {
  const doc = root.ownerDocument || document;
  injectStyles(doc);
  doc.getElementById(ROOT_ID)?.remove();

  const host = doc.createElement("aside");
  host.id = ROOT_ID;
  host.setAttribute("aria-label", "Status do personagem");
  host.innerHTML = `
    <div class="ch-portrait" data-role="portrait" aria-hidden="true"><span class="ch-fallback">✦</span></div>
    <div class="ch-main">
      <div class="ch-name-row"><strong class="ch-name" data-role="name">Estudante</strong><span class="ch-house" data-role="house">Academia Aurora</span></div>
      <div class="ch-hp-row"><span class="ch-hp-label">HP</span><div class="ch-track" role="progressbar" aria-label="Pontos de vida" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" data-role="track"><span class="ch-fill" data-role="fill"></span></div><output class="ch-hp-value" data-role="value">100/100</output></div>
    </div>
    <div class="ch-crest" data-role="crest" aria-label="Brasão da casa">A</div>`;
  root.append(host);

  const portrait = host.querySelector('[data-role="portrait"]');
  const name = host.querySelector('[data-role="name"]');
  const house = host.querySelector('[data-role="house"]');
  const track = host.querySelector('[data-role="track"]');
  const fill = host.querySelector('[data-role="fill"]');
  const value = host.querySelector('[data-role="value"]');
  const crest = host.querySelector('[data-role="crest"]');
  const change = doc.createElement("span");
  change.className = "ch-change";
  let previousHp, clearChange;
  let state = { ...initialState };

  function update(next = {}) {
    state = { ...state, ...(typeof next === "object" && next ? next : {}) };
    const maxHp = Math.max(1, safeNumber(state.maxHp, 100));
    const hp = Math.min(maxHp, Math.max(0, safeNumber(state.hp, maxHp)));
    const percent = Math.round((hp / maxHp) * 100);
    const characterName = String(state.name || "Estudante");
    const houseName = String(state.house || "Academia Aurora");
    name.textContent = characterName;
    house.textContent = houseName;
    host.dataset.house=houseName.toLowerCase().replace(/^casa /,"");
    fill.style.width = percent + "%";
    const reading = Math.round(hp) + "/" + Math.round(maxHp);
    if (value.textContent !== reading) value.textContent = reading;
    track.setAttribute("aria-valuetext", reading + (percent <= 25 ? " · Vida baixa" : ""));
    const delta = Math.round(hp) - previousHp;
    previousHp = Math.round(hp);
    if (Number.isFinite(delta) && delta !== 0) {
      clearTimeout(clearChange);
      change.dataset.heal = String(delta > 0);
      change.textContent = (delta > 0 ? "+" : "−") + Math.abs(delta);
      clearChange = setTimeout(() => { change.textContent = ""; }, 1600);
    }
    track.setAttribute("aria-valuemax", String(Math.round(maxHp)));
    track.setAttribute("aria-valuenow", String(Math.round(hp)));
    host.dataset.hpState = percent <= 25 ? "low" : percent <= 55 ? "mid" : "normal";

    const portraitUrl = typeof state.portraitUrl === "string" ? state.portraitUrl : "";
    portrait.replaceChildren();
    if (portraitUrl) {
      const img = doc.createElement("img");
      img.alt = "";
      img.decoding = "async";
      img.src = portraitUrl;
      img.onerror = () => { portrait.replaceChildren(); const fallback=doc.createElement("span");fallback.className="ch-fallback";fallback.textContent="✦";portrait.append(fallback); };
      portrait.append(img);
    } else {
      const fallback = doc.createElement("span");
      fallback.className = "ch-fallback";
      fallback.textContent = String(state.initials || (percent <= 25 ? "!" : "♥")).slice(0, 2);
      portrait.append(fallback);
    }

    portrait.append(change);
    const crestUrl = typeof state.crestUrl === "string" ? state.crestUrl : "";
    crest.replaceChildren();
    if (crestUrl) {
      const img = doc.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.style.cssText = "width:70%;height:70%;object-fit:contain";
      img.src = crestUrl;
      img.onerror = () => { crest.textContent = String(state.houseInitial || houseName.slice(0, 1)).slice(0, 1).toUpperCase(); };
      crest.append(img);
    } else {
      crest.textContent = String(state.houseInitial || houseName.slice(0, 1) || "A").slice(0, 1).toUpperCase();
    }
    return { hp, maxHp, percent, name: characterName, house: houseName };
  }

  if (typeof onPortraitClick === "function") {
    portrait.style.pointerEvents = "auto";
    portrait.style.cursor = "pointer";
    portrait.setAttribute("role", "button");
    portrait.removeAttribute("aria-hidden");
    portrait.setAttribute("aria-label","Editar identificação do estudante");
    portrait.title="Editar seu nome";
    portrait.setAttribute("tabindex", "0");
    const activate = () => onPortraitClick({ ...state });
    portrait.addEventListener("click", activate);
    portrait.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(); } });
  }

  let initial = {};
  try { initial = getState() || {}; } catch {}
  update({ ...initialState, ...initial });

  return {
    update,
    getState: () => ({ ...state }),
    setVisible: visible => { host.hidden = !visible; },
    destroy: () => { clearTimeout(clearChange); host.remove(); },
    element: host
  };
}
