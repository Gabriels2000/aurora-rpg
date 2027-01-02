/**
 * Aurora RPG — cutscene modular pós-pátio.
 * Overlay jogável: carta, orientação, seleção e compra de materiais.
 * Sem dependências, assets remotos, áudio ou alterações no motor 3D.
 *
 * Integração:
 * import { mountAfterCourtyardCutscene } from "./cutscenes/after-courtyard.js";
 * const cutscene = mountAfterCourtyardCutscene({
 *   balance: player.studentCoins,
 *   onComplete: ({ items, spent, remaining }) => {
 *     inventory.addMany(items);
 *     economy.setStudentCoins(remaining);
 *     saveGame();
 *   }
 * });
 *
 * O callback é o único ponto que altera o estado do jogo. A cena comercial 3D
 * ainda não existe; este módulo entrega a experiência de compra em overlay.
 */
const STYLE_ID = "aurora-after-courtyard-style";
const ROOT_ID = "aurora-after-courtyard";

export const STARTING_SUPPLIES = Object.freeze([
  { id: "field_notebook", name: "Caderno de campo", detail: "Para anotações de aulas e descobertas.", price: 2, required: true },
  { id: "ink_and_quill", name: "Tinteiro e pena", detail: "Material básico para registros e exercícios.", price: 1, required: true },
  { id: "beginner_rune_kit", name: "Estojo de runas iniciais", detail: "Pequeno estojo de prática, sem runas avançadas.", price: 3, required: true },
  { id: "ingredient_pouch", name: "Bolsa de ingredientes básicos", detail: "Amostras didáticas para as primeiras práticas.", price: 2, required: true },
  { id: "weather_cloak", name: "Capa de viagem", detail: "Uma capa simples para o frio do vale.", price: 4, required: false }
]);

const script = [
  { speaker: "Elowen", title: "Uma carta para você", body: "Antes de seguir para o Salão Central, há algo que precisa receber. Esta carta chegou com seu nome. Leia com calma: ela explica o que fazer antes do primeiro dia de aulas." },
  { speaker: "Narrador", title: "O selo da Academia", body: "O papel traz o brasão da Academia Aurora e uma lista curta de materiais. Não é uma prova nem uma ordem urgente — é o primeiro passo para preparar sua chegada." },
  { speaker: "Elowen", title: "Uma última orientação", body: "A rua comercial fica logo depois do portão. Escolha o que falta, confira sua bolsa e volte quando estiver pronto. Você não precisa comprar tudo agora." },
  { speaker: "Narrador", title: "Mercado de Aurora", body: "As lojas estão abertas para os novos estudantes. Você recebeu 12 moedas estudantis para começar. Os preços são valores iniciais de playtest e poderão ser balanceados." }
];

function addStyles(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${ROOT_ID}{position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:calc(16px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) calc(16px + env(safe-area-inset-bottom)) calc(14px + env(safe-area-inset-left));background:radial-gradient(ellipse at 50% 42%,#263b4bF2,#08111ef5 78%);color:#f5efe3;font:14px/1.5 system-ui,-apple-system,sans-serif}
    #${ROOT_ID} *{box-sizing:border-box}
    #${ROOT_ID} .ac-card{width:min(620px,100%);max-height:min(88vh,760px);overflow:auto;border:1px solid #d6b878aa;border-radius:20px;background:linear-gradient(145deg,#172c41f5,#0a1727f7);box-shadow:0 24px 80px #000a;padding:clamp(18px,4vw,30px)}
    #${ROOT_ID} .ac-kicker{font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:#e3c68c;font-weight:800}
    #${ROOT_ID} h2{font:600 clamp(22px,4vw,30px)/1.15 Georgia,serif;margin:8px 0 12px;color:#fff3d8}
    #${ROOT_ID} p{margin:0 0 16px;color:#dce4eb;line-height:1.65}
    #${ROOT_ID} .ac-letter{border:1px solid #d6b87855;border-radius:14px;padding:18px;background:linear-gradient(135deg,#f2e7c9,#d9c89f);color:#2c2a24;margin:14px 0 18px;box-shadow:inset 0 0 24px #8a6b3820}
    #${ROOT_ID} .ac-letter p{color:#353126;font:15px/1.7 Georgia,serif;white-space:pre-line}
    #${ROOT_ID} .ac-list{display:grid;gap:8px;margin:16px 0}
    #${ROOT_ID} .ac-item{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #ffffff26;border-radius:12px;background:#ffffff08}
    #${ROOT_ID} .ac-item input{width:20px;height:20px;accent-color:#d6b878;flex:0 0 auto}
    #${ROOT_ID} .ac-item strong{display:block;color:#fff1d5;font-size:13px}
    #${ROOT_ID} .ac-item small{display:block;color:#b9c7d3;font-size:11px}
    #${ROOT_ID} .ac-tag{margin-left:auto;color:#e4c98f;font-size:10px;white-space:nowrap}
    #${ROOT_ID} .ac-wallet{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid #d6b87866;border-radius:10px;color:#f3d99d;font-weight:800;font-size:12px}
    #${ROOT_ID} .ac-error{color:#ffb5a8!important;margin-top:8px;font-size:12px}
    #${ROOT_ID} .ac-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin-top:18px}
    #${ROOT_ID} button{min-height:46px;padding:11px 18px;border-radius:12px;border:1px solid #d6b878;color:#152236;background:linear-gradient(135deg,#f0d49a,#bb9050);font-weight:800;cursor:pointer}
    #${ROOT_ID} button.secondary{background:#ffffff0b;color:#f5efe3;border-color:#ffffff35}
    #${ROOT_ID} button:focus-visible,#${ROOT_ID} input:focus-visible{outline:3px solid #9fcbd7;outline-offset:3px}
    #${ROOT_ID} .ac-progress{height:4px;background:#ffffff20;border-radius:9px;margin:16px 0 20px;overflow:hidden}
    #${ROOT_ID} .ac-progress span{display:block;height:100%;background:#d6b878;transition:width .18s}
    @media(max-width:600px){#${ROOT_ID} .ac-card{border-radius:16px;padding:18px}#${ROOT_ID} .ac-actions button{flex:1}}
    @media(prefers-reduced-motion:reduce){#${ROOT_ID} *{transition:none!important}}
  `;
  doc.head.append(style);
}

export function mountAfterCourtyardCutscene({
  root = document.body,
  onComplete = () => {},
  onCancel = () => {},
  supplies = STARTING_SUPPLIES,
  balance = 12,
  completionLabel = "Voltar ao pátio",
  letter = "A Academia Aurora confirma sua chegada.\n\nApresente esta carta no primeiro dia e leve consigo os materiais básicos indicados. A equipe de acolhimento estará disponível para orientar você.\n\nCom estima,\nDireção da Academia Aurora.",
  title = "A carta de boas-vindas"
} = {}) {
  const doc = root.ownerDocument || document;
  addStyles(doc);
  doc.getElementById(ROOT_ID)?.remove();

  const host = doc.createElement("section");
  host.id = ROOT_ID;
  host.setAttribute("role", "dialog");
  host.setAttribute("aria-modal", "true");
  host.setAttribute("aria-labelledby", "ac-title");
  host.innerHTML = `
    <article class="ac-card">
      <div class="ac-kicker">Academia Aurora · Prólogo</div>
      <div class="ac-progress" aria-hidden="true"><span id="ac-progress"></span></div>
      <div id="ac-content" aria-live="polite"></div>
      <div class="ac-actions" id="ac-actions"></div>
    </article>`;
  root.append(host);

  let page = 0;
  const wallet = Math.max(0, Math.floor(Number(balance) || 0));
  const selected = new Set(supplies.filter(item => item.required).map(item => item.id));
  const content = host.querySelector("#ac-content");
  const actions = host.querySelector("#ac-actions");
  const progress = host.querySelector("#ac-progress");
  let finished = false;

  function button(label, handler, secondary = false) {
    const el = doc.createElement("button");
    el.type = "button";
    el.className = secondary ? "secondary" : "";
    el.textContent = label;
    el.addEventListener("click", handler);
    actions.append(el);
  }
  function setProgress(value) { progress.style.width = `${value}%`; }
  function renderDialogue(index) {
    const item = script[index];
    content.replaceChildren();
    const speaker = doc.createElement("div"); speaker.className = "ac-kicker"; speaker.textContent = item.speaker;
    const heading = doc.createElement("h2"); heading.id = "ac-title"; heading.textContent = item.title;
    const body = doc.createElement("p"); body.textContent = item.body;
    content.append(speaker, heading, body);
    if (index === 1) {
      const paper = doc.createElement("div"); paper.className = "ac-letter";
      const letterText = doc.createElement("p"); letterText.textContent = letter;
      paper.append(letterText); content.append(paper);
    }
    actions.replaceChildren();
    setProgress((index + 1) / (script.length + 1) * 100);
    button(index === script.length - 1 ? "Abrir a lista de materiais" : "Continuar", () => {
      page = index + 1;
      render();
    });
  }
  function renderShop() {
    content.replaceChildren();
    const kicker = doc.createElement("div"); kicker.className = "ac-kicker"; kicker.textContent = "Lista de acolhimento";
    const heading = doc.createElement("h2"); heading.id = "ac-title"; heading.textContent = "Escolha seus materiais";
    const intro = doc.createElement("p"); intro.textContent = title + ". Os materiais obrigatórios vêm primeiro; a capa é opcional.";
    const walletBox = doc.createElement("div"); walletBox.className = "ac-wallet";
    const walletLabel = doc.createElement("span"); walletLabel.textContent = "Sua bolsa";
    const walletValue = doc.createElement("span"); walletValue.id = "ac-wallet-value"; walletValue.textContent = wallet + " moedas";
    walletBox.append(walletLabel, walletValue);
    const list = doc.createElement("div"); list.className = "ac-list";
    const error = doc.createElement("p"); error.className = "ac-error"; error.id = "ac-error"; error.setAttribute("role", "alert");
    content.append(kicker, heading, intro, walletBox, list, error);

    for (const item of supplies) {
      const label = doc.createElement("label"); label.className = "ac-item";
      const input = doc.createElement("input"); input.type = "checkbox";
      input.checked = selected.has(item.id); input.disabled = Boolean(item.required);
      input.addEventListener("change", () => input.checked ? selected.add(item.id) : selected.delete(item.id));
      const description = doc.createElement("span");
      const name = doc.createElement("strong"); name.textContent = item.name;
      const detail = doc.createElement("small"); detail.textContent = item.detail;
      description.append(name, detail);
      const tag = doc.createElement("span"); tag.className = "ac-tag"; tag.textContent = item.price + " moedas" + (item.required ? " · básico" : "");
      label.append(input, description, tag); list.append(label);
    }
    actions.replaceChildren();
    setProgress(88);
    button("Confirmar compra", () => {
      const items = supplies.filter(item => selected.has(item.id));
      const spent = items.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0), 0);
      if (spent > wallet) {
        error.textContent = "Moedas insuficientes. Retire um item opcional para continuar.";
        return;
      }
      const purchased = items.map(({ id, name, price }) => ({ id, name, quantity: 1, price }));
      const remaining = wallet - spent;
      content.replaceChildren();
      const doneKicker = doc.createElement("div"); doneKicker.className = "ac-kicker"; doneKicker.textContent = "Preparação concluída";
      const doneHeading = doc.createElement("h2"); doneHeading.id = "ac-title"; doneHeading.textContent = "Sua bolsa está pronta";
      const doneText = doc.createElement("p"); doneText.textContent = `Compra concluída: ${purchased.length} itens, ${spent} moedas gastas e ${remaining} restantes. A carta está guardada.`;
      const doneList = doc.createElement("div"); doneList.className = "ac-list";
      for (const item of purchased) { const row = doc.createElement("div"); row.className = "ac-item"; const strong = doc.createElement("strong"); strong.textContent = item.name; row.append(strong); doneList.append(row); }
      content.append(doneKicker, doneHeading, doneText, doneList);
      actions.replaceChildren(); setProgress(100);
      button(completionLabel, () => finish({ items: purchased, spent, remaining }));
    });
    button("Concluir sem comprar", () => finish({ items: [], spent: 0, remaining: wallet }), true);
  }
  function render() {
    if (page < script.length) renderDialogue(page);
    else renderShop();
  }
  function finish(result) {
    if (finished) return;
    finished = true; host.remove();
    onComplete({ ...result, cutsceneId: "after-courtyard-letter-supplies", completed: true });
  }
  function cancel() {
    if (finished) return;
    finished = true; host.remove();
    onCancel({ cutsceneId: "after-courtyard-letter-supplies" });
  }
  render();
  host.querySelector("button")?.focus();
  return { destroy: cancel, element: host, get selectedItems() { return [...selected]; } };
}
