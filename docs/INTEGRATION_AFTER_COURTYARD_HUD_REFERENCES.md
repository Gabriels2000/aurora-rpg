# Integração — cutscene pós-pátio, HUD e referências externas

Status: pacote criado na branch `rebuild/blender-babylon-pilot`. A cutscene está ligada ao fluxo após a cerimônia da casa. O HUD é um módulo pronto para integração, mas fica deliberadamente fora da tela de jogo até existir uma fonte real de HP e os assets oficiais do protagonista/brasões.

## 1. Cutscene pós-pátio

Arquivos:
- `pilot/src/cutscenes/after-courtyard.js`
- integração em `pilot/src/main.js`

Fluxo:
1. O estudante conclui a seleção da casa e fecha o diálogo da cerimônia.
2. Elowen entrega a carta da Direção.
3. O estudante lê a carta e recebe orientação para preparar a bolsa.
4. Abre a lista do Mercado de Aurora.
5. O estudante confirma os materiais ou adia a compra.
6. O callback grava os itens e o saldo em `aurora-rpg-economy-v1`, chave separada do save narrativo/posicional.

Economia de prólogo:
- Saldo inicial: 12 moedas estudantis (valor já declarado em `pilot/data/economy-balance.json` como weeklyAllowance).
- Caderno: 2; tinteiro e pena: 1; estojo de runas iniciais: 3; bolsa de ingredientes básicos: 2; capa opcional: 4.
- Os quatro materiais básicos custam 8; o conjunto com a capa custa 12.
- Preços são valores iniciais de playtest, não balanceamento final.
- A compra não é uma transação real. Não há pagamento externo, rede, CDN ou serviço adicional.

Integração já conectada:
```js
import { mountAfterCourtyardCutscene } from "./cutscenes/after-courtyard.js";

mountAfterCourtyardCutscene({
  balance: player.studentCoins,
  onComplete: ({ items, spent, remaining }) => {
    inventory.addMany(items);
    economy.setStudentCoins(remaining);
    saveGame();
  }
});
```

No runtime atual, o callback concreto usa localStorage isolado para evitar alterar o formato dos saves existentes. A loja 3D física/rua comercial ainda não existe: esta versão usa um overlay jogável e não finge que um mapa comercial já foi construído.

## 2. HUD inferior — módulo integrado ao pátio

Arquivo: `pilot/src/ui/corner-hud.js`.

```js
import { mountCornerHud } from "./ui/corner-hud.js";

const hud = mountCornerHud({
  getState: () => ({
    name: player.displayName || "Estudante",
    hp: player.hp,
    maxHp: player.maxHp,
    house: player.house,
    portraitUrl: assets.portrait,
    crestUrl: assets.houseCrest
  })
});

// Atualizar quando HP, nome, casa ou assets mudarem — não a cada frame.
hud.update({ hp: player.hp });
hud.setVisible(false); // esconder durante diálogos/cutscenes, se necessário
// hud.destroy(); // ao desmontar a cena
```

- Retrato e brasão são URLs locais fornecidas pelo jogo; sem assets, o módulo mostra placeholders CSS.
- O módulo já é importado por `pilot/src/main.js` e aparece no pátio.
- HP inicial: 100/100, persistido em `aurora-rpg-vitals-v1`; os métodos `window.__auroraPlayerVitals.damage/heal/reset` atualizam o valor e o HUD. Ainda não há combate que aplique dano automaticamente.
- Não foram criados retratos nem brasões oficiais: placeholders CSS são usados até os assets autorais estarem prontos.
- O nome atual é “Estudante”, porque o protagonista é fixo e ainda não há nome próprio definido nesta fatia.
- Em telas pequenas, o HUD é estreito e fica acima do direcional; durante a cutscene ele é ocultado e reaparece ao retornar ao pátio.

## 3. Arquitetura independente do Aurora

Aurora mantém seus próprios sistemas, dados e interface. Nenhum jogo externo, classe, aba, habilidade, backend ou pacote de outro projeto é dependência desta base.

- O HUD é um overlay de estado do personagem, separado da navegação e do motor 3D.
- HP, inventário, economia, missão, agenda e progressão permanecem em módulos/estruturas independentes.
- Novas classes, habilidades ou abas só entram se forem aprovadas no próprio cânone e no escopo do Aurora.
- Não importar código, assets, layout, mecânicas ou dependências de projetos externos.

## 4. Base HD-2D — o que observar, sem portar o renderer

O projeto Aurora atual usa Babylon.js 8.x; o HD-2D Rendering Lab usa Three.js. A referência é visual/arquitetural, não uma dependência de runtime.

Princípios úteis:
- comparar a mesma composição com câmera e distância constantes;
- observar a leitura da silhueta, contraste do protagonista e hierarquia de luz;
- testar DoF e glow como opções visuais separadas, não como defaults;
- o README do lab descreve instancing por tipo de sprite (~140 draw calls no próprio demo) e glow em buffers de meia/quarta resolução; esses números pertencem ao lab, não são benchmark do Aurora;
- no Aurora, priorizar materiais emissivos e iluminação já existentes, sem adicionar passes fullscreen antes de medir no Intel UHD 620 e Safari iPhone.

Não copiar nem importar `src/post.js`, shaders ou dependências Three.js para o bundle Babylon. Não usar CDN. A validação inicial é por comparação visual/capturas externas, antes de qualquer mudança no núcleo.

## 5. Referências externas — finalidade, licença e limites

### Rendering e geração

- [HD-2D Rendering Lab — demo](https://kumi0708.github.io/hd-2d-rendering-lab/): comparar câmera, leitura de cena, luz, sombras, glow e DoF com sliders. A demo pode ser consultada sem integrar código.
- [HD-2D Rendering Lab — fonte MIT](https://github.com/kumi0708/hd-2d-rendering-lab): referência para billboards, instancing, buffers reduzidos e orçamento de draw calls. O próprio README documenta ~140 calls e glow em 1/2 e 1/4 de resolução. Não é benchmark do Aurora.
- [Flindar/hero-kit — MIT](https://github.com/Flindar/hero-kit): referência para scripts Blender por código, proporções e padronização do herói. O kit inclui sons e pipeline de vídeo/ffmpeg; esses módulos devem ser excluídos. Usar apenas o fluxo de modelagem/test frames/sheet, nunca áudio nem render de vídeo no loop diário. O README testa Blender 5.3.1; compatibilidade com a versão Blender do Aurora precisa ser validada antes de copiar scripts.
- [Flindar/opus-5-6-starter-kit — MIT](https://github.com/Flindar/opus-5-6-starter-kit): quatro protótipos HTML isolados e offline; bom modelo para testar UI/fluxos em sandbox sem misturar no motor. Não importar como runtime.
- [SpriteCook](https://www.spritecook.ai/): rascunhos descartáveis de sprites/ícones. A página oficial informa 40 créditos grátis a cada 30 dias e uso comercial permitido inclusive no plano grátis; o Starter aparece a US$12/mês. O plano gratuito não oferece os recursos privados dos planos pagos, então não colocar brasões, personagens protegidos ou arte final nele. A afirmação de “galeria pública” não foi confirmada de forma explícita na documentação oficial consultada; tratar os resultados gratuitos como públicos por precaução. Nenhum crédito foi gasto.

### Lore e organização

- [Rune Hunters — wiki solicitada](https://runehunters.ai/wiki): o caminho `/wiki` não foi confirmado como acessível. A página raiz consultada descreve o jogo como closed alpha e informa Founder Pass de R$19,90. Usar apenas a ideia de organizar lore, itens e classes; não copiar layout, mecânicas ou conteúdo. Não comprar Founder Pass.
- Perfis `@agrande`, `@that1aiguy`, `@0chob`, `@albertoomagno`: referências de timing, animação e feedback visual; não são dependências nem especificações técnicas. `thebeat.dev` e Rune Hunters ficam limitados a inspiração/observação, sem conta paga ou compra.

### @adidotdev — demos e estudos de ritmo/HUD/câmera

- [Bike Around NYC](https://bikearoundnyc.com/): estudo de mapa compacto, câmera atrás do jogador e ritmo de exploração; o domínio redireciona para `bikenyc.netlify.app`.
- [Bogotown](https://bogo.town/): referência de HUD contextual, mapa, controles touch e opções de qualidade. Não copiar seus botões de som; Aurora continua sem áudio.
- [Boris Bikes](https://borisbikes.terminum.ai/): estudo de câmera, objetivos curtos, pontos de interesse e HUD minimalista. A própria página informa primeira carga em torno de 50 MB e que é orientado a desktop; não tomar seu orçamento de assets como meta mobile.
- [Ruhrside](https://ruhrside.com/): referência de ritmo de mundo e mini-atividades; a página consultada ainda apresenta o jogo como “coming soon” para browser, portanto é referência de apresentação, não validação de gameplay.
- [Second Reef](https://secondreef.surf/): referência de tutorial progressivo e lições curtas com controles touch. O jogo tem voz/áudio; não transportar áudio ou controles de som para Aurora.
- [Rocket](https://rocket.alexmichael.net/): página resolvida, mas a leitura textual não expôs detalhes suficientes para validar mecânicas; usar apenas como estudo visual/câmera, sem afirmar benchmark.
- [Tidetown](https://tidetown.chirostudio.xyz/): referência de UI para mudar paletas, materiais e compartilhar configurações; não portar seu construtor procedural.
- [Slopwater — Opus edition](https://games.tslop.org/slopwater-opus): link resolve, mas a página exige JavaScript para mostrar o jogo; usar apenas como referência exploratória, sem afirmar teste mobile.
- [Vancouver — Off the Page](https://danluu.com/game/vancouver/): referência de câmera, exploração, transição de estados visuais e loop curto; não copiar renderer nem assumir compatibilidade mobile.

Exclusões explícitas: `tesana.com/game/hockey-on-ice` não foi encontrado e não entra na lista; o post isolado de `@dextune` não abriu separadamente e não será usado como evidência.

## 6. Estado de integração e critérios de aceite

- Cutscene: integrada ao fluxo de seleção da casa; compra e persistência em chave separada.
- HUD: integrado ao pátio; HP básico persiste. Retrato/brasão ainda usam placeholders.
- Nenhum asset externo novo foi baixado; nenhum pacote ou dependência foi adicionado.
- Nenhum renderer Three.js foi adicionado; Babylon continua como núcleo.
- Nenhuma API/CDN, som, música, SFX, Web Audio, `<audio>` ou controle de som.
- Nenhuma alteração em `main`, produção, secrets ou Deploy Hook; Preview não deve ser atualizado sem CI verde e autorização explícita.

Aceite mínimo antes de integrar o HUD:
1. Fonte real de HP/maxHP com testes de limites 0, 1, max e dano/heal.
2. Retrato oficial do protagonista e brasões licenciados/autorais, com fallbacks.
3. Capturas em desktop 1920×1080 e mobile 390×844; confirmar que não cobre D-pad, Hoje, minimapa ou diálogos.
4. Teste Safari iPhone real e Chromium desktop; registrar FPS, memória, draw calls e tamanho de assets.

## 7. Perfil de desempenho adaptativo

- iPhone, iPadOS (inclusive Safari com user-agent de desktop) e tablets touch/coarse iniciam em qualidade baixa: escala de renderização 1.0, sombras desativadas e partículas reduzidas.
- PCs com GPU dedicada/integrada iniciam em equilibrada. Em `Auto`, se a taxa medida ficar abaixo de 48 FPS em três janelas consecutivas de 0,5 s, o jogo reduz para o preset leve; só tenta recuperar o preset equilibrado após 12 janelas acima de 56 FPS.
- Escolhas manuais Baixa/Equilibrada/Alta não são substituídas pelo ajuste automático.
- A renderização é suspensa quando a página fica oculta e retomada ao voltar. Redimensionamento, rotação e mudanças da visual viewport são agrupados num único resize por frame.
- O CI verifica o perfil e limites de escala, mas FPS de CI/SwiftShader não representa benchmark de GPU física. Intel UHD 620 e Safari em iPhone real continuam exigindo medição no dispositivo.
