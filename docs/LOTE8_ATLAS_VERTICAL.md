# Lote 8 — Atlas vertical, camadas e HUD discreto
## Implementação entregue
- `pilot/src/ui/lote8-atlas.js` e CSS: elevação esquemática artística original, oito níveis, subsolo, torres Norte/Sul/Relógio, mezanino e Corujal. Usa DOM/CSS, não novo cenário, câmera, textura, luz, render pass ou serviço externo.
- Estado **Você está aqui**, **Selecionado**, **Autorizado** e **Selado** distintos; seleção consulta a planta já existente, jamais viaja. Só indica conexão presente em `master.edges` com `allowed === true`. Diferencia escada física, menu de escadaria, porta, portão, portal e retorno. Não representa distâncias externas; nenhum caminho inventado para anexos.
- Descobertas exclusivamente a partir dos registros existentes validados: página do baú, anotação da guardiã, atalho de circulação legitimamente descoberto (aberto/fechado), observações das estufas e catálogo. Marcadores dourados apenas quando há coordenada real; catálogo sem ponto inventado. Não cria histórico fictício de visita. Setores selados não mostram registros nem conexões.
- Véu sobre o interior dos recintos acadêmicos fechados no atlas e minimapa, preservando limites da planta; esconde mobiliário/nomes de spoilers e mantém marcador de porta selada na âncora real do corredor. Planta, colisão, permissões, save e engine permanecem intactos.
- Mantém seletor anterior, mapa detalhado, pan/pinça, legenda, panorama, árvore de setores e elevação anterior sob opção adicional. HUD continua discreto, sem novo botão flutuante, classe usa o mesmo painel e mantém uma única área de toque. Informação de local truncada visualmente apenas no cabeçalho curto; valor acessível continua no atlas/aria.
 
## Integração
Patch separado `/tmp/lote8-atlas-integration.patch` (2 arquivos existentes, não aplicados pela frente). Em `castle-master-atlas.js`, montar componente dentro do disclosure já existente, manter elevação antiga sob disclosure. Em `main.js`: ler descoberta ao abrir atlas, sincronizar seleção, pintar véu e pins; no minimapa acadêmico já existente, apenas véu. Os dois módulos novos não têm loop de atualização próprio. Acrescentar o teste `node test-lote8-atlas.mjs` à suíte. 
 
## Evidências
- `node test-lote8-atlas.mjs`: PASS — world source inicial, pré-cerimônia e orientação, 8/23, anexos, acesso único, registros sem spoilers, ausência de rotas falsas, véu, DOM mock e contrato de seleção, master imutável.
- `node test-atlas-cartography.mjs`: PASS — pan/pinça, chamadas numeradas, não sobrepor labels.
- `node test-castle-masterplan.mjs`: PASS — 52 recintos acadêmicos, 20 setores autorizados após orientação, validação de portas/rotas/restauração.
- `node --check` de módulo e prévias do patch: PASS.
- **Pendente**: execução no navegador com candidato integrado, comparação nativa 390×844 e 844×390, teclado/toque e leitura real de rótulos, regressão de mapas gestuais, FPS físico, e estados dinâmicos de novos setores que outros módulos L8 acrescentem. Não confundir desenho esquemático com levantamento topográfico 3D ou teleporte. 
 
## Gate de navegador
1. Salvar posição inicial e abrir atlas: um setor autorizado, outros selados, oito níveis e os seis anexos; tocar nível selado não muda posição, planta oculta, nenhuma saída/segredo exibido.
2. Chegada/cerimônia/matrícula/orientação reais: estados de autorização reconciliados, nível atual distinto do selecionado, conexão de Corujal aparece somente onde source autoriza. Consultar anexos e voltar sem movimento. Antes/depois de descobrir baú/retrato/estufa, nenhuma pista revelada prematuramente, marca e registro após ação canônica.
3. Em recinto parcialmente aberto, véu cobre interior bloqueado, marcador de porta na posição verdadeira; zoom/pan/pinça não revelam mobiliário reservado, minimapa mantém orientação e player marker. Reabrir atlas na localização atual.
4. Testar 320×568, iPhone 390×844/844×390, tablet 800×1280, desktop; botões ≥44px e scroll acessível, fechar retomando inputs limpos, sem sobreposição do HUD. Capturas finais nativas com SHA, antes/depois. 
