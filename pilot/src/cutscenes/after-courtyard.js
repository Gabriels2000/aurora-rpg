/**
 * Aurora RPG — cutscene modular pós-pátio.
 * Sem dependências, assets remotos, áudio ou alterações no motor 3D.
 *
 * Integração:
 *   import { mountAfterCourtyardCutscene } from "./cutscenes/after-courtyard.js";
 *   await mountAfterCourtyardCutscene({ onComplete: ({ items }) => grantStartingItems(items) });
 *
 * O fluxo usa somente DOM/CSS e callbacks do jogo. Não teleporta o player nem
 * assume que uma loja/rua 3D já exista: a compra é uma sequência narrativa
 * jogável no overlay até a cena de comércio ser implementada.
 */
const STYLE_ID = "aurora-after-courtyard-style";
const ROOT_ID = "aurora-after-courtyard";

export const STARTING_SUPPLIES = Object.freeze([
  { id: "field_notebook", name: "Caderno de campo", detail: "Para anotações de aulas e descobertas.", price: 0, required: true },
  { id: "ink_and_quill", name: "Tinteiro e pena", detail: "Material básico para registros e exercícios.", price: 0, required: true },
  { id: "beginner_rune_kit", name: " estojo de runas iniciais".trim(), detail: "Pequeno estojo de prática, sem runas avançadas.", price: 0, required: true },
  { id: "ingredient_pouch", name: "Bolsa de ingredientes básicos", detail: "Amostras didáticas para as primeiras práticas.", price: 0, required: true },
  { id: "weather_cloak", name: "Capa de viagem", detail: "Uma capa simples para o frio do vale.", price: 0, required: false }
]);

const script = [
  { speaker: "Elowen", title: "Uma carta para você", body: "Antes de seguir para o Salão Central, há algo que precisa receber. Esta carta chegou com seu nome. Leia com calma: ela explica o que fazer antes do primeiro dia de aulas." },
  { speaker: "Narrador", title: "O selo da Academia", body: "O papel traz o brasão da Academia Aurora e uma lista curta de materiais. Não é uma prova nem uma ordem urgente — é o primeiro passo para preparar sua chegada." },
  { speaker: "Elowen", title: "Uma última orientação", body: "A rua comercial fica logo depois do portão. Escolha o que falta, confira sua bolsa e volte quando estiver pronto. Você não precisa comprar tudo agora." },
  { speaker: "Narrador", title: "Mercado de Aurora", body: "As lojas estão abertas para os novos estudantes. Os materiais obrigatórios são fornecidos pelo kit de acolhimento nesta versão do prólogo; a capa é opcional." }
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
    #${ROOT_ID} .ac-letter p{color:#353126;font:15px/1.7 Georgia,serif}
    #${ROOT_ID} .ac-list{display:grid;gap:8px;margin:16px 0}
    #${ROOT_ID} .ac-item{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #ffffff26;border-radius:12px;background:#ffffff08}
    #${ROOT_ID} .ac-item input{width:20px;height:20px;accent-color:#d6b878;flex:0 0 auto}
    #${ROOT_ID} .ac-item strong{display:block;color:#fff1d5;font-size:13px}
    #${ROOT_ID} .ac-item small{display:block;color:#b9c7d3;font-size:11px}
    #${ROOT_ID} .ac-tag{margin-left:auto;color:#e4c98f;font-size:10px;white-space:nowrap}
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
  letter = "A Academia Aurora confirma sua chegada. Apresente esta carta no primeiro dia e leve consigo os materiais básicos indicados. A equipe de acolhimento estará disponível para orientar você.",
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
    el.addEventListener("click", handler, { once: true });
    actions.append(el);
  }
  function setProgress(value) { progress.style.width = `${value}%`; }
  function renderDialogue(index) {
    const item = script[index];
    content.innerHTML = `<div class="ac-kicker">${item.speaker}</div><h2 id="ac-title">${item.title}</h2><p>${item.body}</p>`;
    actions.replaceChildren();
    setProgress((index + 1) / (script.length + 1) * 100);
    button(index === script.length - 1 ? "Preparar materiais" : "Continuar", () => {
      page = index + 1;
      render();
    });
  }
  function renderShop() {
    content.innerHTML = `<div class="ac-kicker">Lista de acolhimento</div><h2 id="ac-title">Confira sua bolsa</h2><p>${title}. Os itens obrigatórios fazem parte do kit inicial. A capa pode ser deixada para depois.</p><div class="ac-list" id="ac-items"></div>`;
    const list = content.querySelector("#ac-items");
    for (const item of supplies) {
      const label = doc.createElement("label");
      label.className = "ac-item";
      const input = doc.createElement("input");
      input.type = "checkbox";
      input.checked = selected.has(item.id);
      input.disabled = Boolean(item.required);
      input.addEventListener("change", () => input.checked ? selected.add(item.id) : selected.delete(item.id));
      const description = doc.createElement("span");
      const name = doc.createElement("strong"); name.textContent = item.name;
      const detail = doc.createElement("small"); detail.textContent = item.detail;
      description.append(name, detail);
      const tag = doc.createElement("span"); tag.className = "ac-tag"; tag.textContent = item.required ? "KIT INICIAL" : "OPCIONAL";
      label.append(input, description, tag); list.append(label);
    }
    actions.replaceChildren();
    setProgress(88);
    button("Concluir compra", () => {
      const items = supplies.filter(item => selected.has(item.id)).map(({ id, name }) => ({ id, name, quantity: 1 }));
      content.innerHTML = `<div class="ac-kicker">Preparação concluída</div><h2 id="ac-title">Sua bolsa está pronta</h2><p>Você recebeu ${items.length} itens. A carta e os materiais estão guardados. O próximo passo é voltar à Academia e iniciar o primeiro dia.</p><div class="ac-list">${items.map(item => `<div class="ac-item"><strong>${item.name}</strong></div>`).join("")}</div>`;
      actions.replaceChildren();
      setProgress(100);
      button("Voltar ao pátio", () => finish(items));
    });
    button("Agora não", () => finish([]), true);
  }
  function render() {
    if (page < script.length) renderDialogue(page);
    else renderShop();
  }
  function finish(items) {
    if (finished) return;
    finished = true;
    host.remove();
    onComplete({ items, cutsceneId: "after-courtyard-letter-supplies", completed: true });
  }
  function cancel() {
    if (finished) return;
    finished = true;
    host.remove();
    onCancel({ cutsceneId: "after-courtyard-letter-supplies" });
  }
  render();
  const firstButton = host.querySelector("button");
  firstButton?.focus();
  return { destroy: cancel, element: host, get selectedItems() { return [...selected]; } };
}
