const MENU_ID = "aurora-start-menu";

export function mountStartMenu({ documentRef = document, storage = window.localStorage } = {}) {
  if (documentRef.getElementById(MENU_ID)) return documentRef.getElementById(MENU_ID);
  try {
    if (storage.getItem("aurora-started-v1") === "1") {
      window.__auroraStartMenuStatus = () => ({ visible: false, started: true });
      return null;
    }
  } catch {}
  const root = documentRef.createElement("section");
  root.id = MENU_ID;
  root.setAttribute("aria-label", "Menu inicial da Academia Aurora");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("role", "dialog");

  let hasSave = false;
  try {
    const save = JSON.parse(storage.getItem("aurora-rpg-save-v1") || "null");
    hasSave = Boolean(save && save.version === 1 && Number.isInteger(save.questStep) && save.questStep > 0);
  } catch {}

  root.innerHTML = `
    <div class="am-frame">
      <div class="am-topline"><span>ACADEMIA DE MAGIA</span><span>ANO I · OUTONO</span></div>
      <div class="am-crest" aria-hidden="true">
        <svg viewBox="0 0 120 140" role="presentation">
          <path d="M60 5 108 22v48c0 29-19 49-48 65C31 119 12 99 12 70V22z" fill="none" stroke="#BFA26A" stroke-width="3"/>
          <path d="M60 20 94 32v37c0 22-13 38-34 51C39 107 26 91 26 69V32z" fill="#20362F" stroke="#BFA26A" stroke-width="1.5"/>
          <path d="M60 35 68 57l22 2-17 14 6 22-19-13-19 13 6-22-17-14 22-2z" fill="#D6A85E"/>
          <path d="M60 24v15M60 96v18" stroke="#E6D7B8" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <p class="am-kicker">O PORTÃO ESTÁ ABERTO</p>
      <h1>Academia <em>Aurora</em></h1>
      <p class="am-copy">Um novo ciclo começa entre antigas pedras, caminhos de musgo e a luz que desperta no crepúsculo.</p>
      <button id="aurora-start-button" class="am-primary" type="button">${hasSave ? "CONTINUAR JORNADA" : "ENTRAR NA ACADEMIA"}<span aria-hidden="true">↗</span></button>
      <details class="am-controls">
        <summary>Controles da exploração</summary>
        <p><strong>WASD / setas</strong> para caminhar · <strong>E</strong> para interagir · <strong>1</strong> para lançar Lumen. Em telas sensíveis ao toque, use o direcional.</p>
      </details>
      <div class="am-bottom"><span>CREPÚSCULO DE OUTONO</span><span>UM MUNDO À SUA ESPERA</span></div>
    </div>`;
  const style = documentRef.createElement("style");
  style.id = "aurora-start-menu-style";
  style.textContent = `
    #${MENU_ID}{position:fixed;inset:0;z-index:200;display:grid;place-items:center;overflow:auto;padding:clamp(18px,4vw,48px);background:radial-gradient(ellipse at 50% 34%,#435448 0%,#1d302b 42%,#101b1b 100%);color:#f1e8d6;font-family:Georgia,serif}
    #${MENU_ID} *{box-sizing:border-box}
    #${MENU_ID}:before,#${MENU_ID}:after{content:"";position:absolute;pointer-events:none;border:1px solid #BFA26A38;border-radius:50%;width:min(78vw,780px);aspect-ratio:1}
    #${MENU_ID}:after{width:min(64vw,640px);border-color:#d9c18b22}
    #${MENU_ID} .am-frame{position:relative;z-index:1;width:min(680px,100%);min-height:min(700px,calc(100dvh - 36px));display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(24px,6vw,64px);border:1px solid #BFA26A88;background:linear-gradient(160deg,#14221fe8,#101a19ed);box-shadow:0 30px 100px #0009,inset 0 0 0 8px #BFA26A0c;text-align:center}
    #${MENU_ID} .am-topline,#${MENU_ID} .am-bottom{display:flex;justify-content:space-between;gap:20px;width:100%;font:700 9px/1.4 system-ui,sans-serif;letter-spacing:.2em;color:#c9b783}
    #${MENU_ID} .am-crest{width:100px;margin:clamp(24px,5vh,42px) 0 12px}
    #${MENU_ID} .am-crest svg{display:block;width:100%;height:auto}
    #${MENU_ID} .am-kicker{margin:8px 0 12px;color:#c7a96e;font:800 10px/1.4 system-ui,sans-serif;letter-spacing:.28em}
    #${MENU_ID} h1{margin:0;color:#f4ead5;font-size:clamp(42px,8vw,74px);font-weight:400;line-height:.98;letter-spacing:-.045em}
    #${MENU_ID} h1 em{display:block;color:#d7b777;font-weight:400}
    #${MENU_ID} .am-copy{max-width:420px;margin:22px auto 30px;color:#c6c9b8;font:14px/1.8 system-ui,sans-serif}
    #${MENU_ID} .am-primary{display:flex;align-items:center;justify-content:space-between;gap:38px;min-height:56px;padding:0 22px;border:1px solid #e2c78b;border-radius:3px;background:linear-gradient(135deg,#d8b775,#a77e43);color:#17201b;font:900 11px/1 system-ui,sans-serif;letter-spacing:.16em;cursor:pointer;box-shadow:0 8px 24px #0005}
    #${MENU_ID} .am-primary:hover{filter:brightness(1.08);transform:translateY(-1px)}
    #${MENU_ID} .am-primary:focus-visible,#${MENU_ID} summary:focus-visible{outline:3px solid #f4e4bc;outline-offset:4px}
    #${MENU_ID} .am-controls{width:min(420px,100%);margin-top:20px;color:#d7c69d;font:11px/1.6 system-ui,sans-serif}
    #${MENU_ID} summary{cursor:pointer;letter-spacing:.04em}
    #${MENU_ID} .am-controls p{color:#c2c9bf}
    #${MENU_ID} .am-bottom{margin-top:clamp(28px,6vh,56px);padding-top:16px;border-top:1px solid #BFA26A44}
    @media(max-width:520px){#${MENU_ID}{padding:12px}#${MENU_ID} .am-frame{min-height:calc(100dvh - 24px);padding:24px 20px}#${MENU_ID} .am-topline,#${MENU_ID} .am-bottom{font-size:8px;letter-spacing:.12em}#${MENU_ID} .am-crest{width:78px}#${MENU_ID} .am-copy{font-size:12px}}
    @media(prefers-reduced-motion:reduce){#${MENU_ID} .am-primary{transition:none}}
  `;
  documentRef.head.append(style);
  documentRef.body.append(root);
  root.querySelector("#aurora-start-button").focus({ preventScroll: true });
  root.querySelector("#aurora-start-button").addEventListener("click", () => {
    try { storage.setItem("aurora-started-v1", "1"); } catch {}
    root.remove();
    style.remove();
    window.__auroraStartMenuStatus = () => ({ visible: false, started: true });
  }, { once: true });
  window.__auroraStartMenuStatus = () => ({ visible: root.isConnected, started: false });
  return root;
}
