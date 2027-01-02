# Aurora RPG — matriz de validação do piloto

## Antes de testar
1. Instalar Node.js 20+.
2. Executar `npm install` dentro de `pilot/`.
3. Executar `npm run build`; o comando precisa terminar sem erros.
4. Executar `npm run dev` e abrir a URL local no navegador.

## Automated browser smoke test
- CI downloads the generated Blender GLB and places it in `pilot/public/assets/`.
- Playwright opens the Vite preview in headless Chromium with SwiftShader.
- The Chromium pass validates GLB/animation loading, collision probes, a maximum of three active lights, camera rotation/follow/bounds, all eight movement directions and facing, quality/DPR caps, no external requests/audio UI, and localStorage position restore.
- G0 additionally samples all four side-passage paths (west/east × north/south), verifies side-wall/outer-boundary/pillar collisions, saves and reloads from inside the east wing, and captures both wing interiors.
- It also walks the complete first-arrival mission: portal → Elowen → notice board → Lumen → three lanterns → house choice, then verifies the saved quest state. The minimap must load all six courtyard anchors, and the Hoje panel must show the current mission, three Monday classes and all thirteen daily schedule blocks.
- A separate Playwright WebKit pass checks the mobile HUD, safe areas, character framing, all four D-pad directions through pointer and touch paths, and visible load-error diagnostics.
- These are automated browser-engine checks; they do not prove physical iPhone Safari behavior or performance on Intel UHD 620 / a physical Galaxy Tab.

## PC de referência
- Intel Core i5 de 8ª geração.
- Intel UHD Graphics 620.
- 8 GB RAM.
- SSD 256 GB.
- Windows e navegador Chromium/Firefox/Safari quando disponível.

| Teste | Resultado esperado | Evidência |
|---|---|---|
| Inicialização WebGL | Cena renderiza sem erro de shader | Console + captura |
| Perfil Auto | Seleciona perfil econômico no PC de referência | HUD |
| Movimento WASD/setas | Movimento contínuo em 8 direções | Vídeo curto |
| Colisão | Personagem não atravessa paredes nem troncos | Vídeo curto |
| Câmera | Segue personagem sem saltos | Vídeo curto |
| FPS | Registrar média, mediana/p95 de frame time e quedas durante 60 s; conferir renderer e preset efetivo | Captura HUD + telemetria |
| Memória | Sem crescimento contínuo após 10 min | Medição do navegador |
| Salvamento | Recarregar e restaurar posição aproximada | Teste manual |
| Build | Vite gera pasta dist sem erro | Log do terminal |

## Celular
- Safari iOS em iPhone real.
- Verificar controles táteis, rolagem/zoom acidental, área segura e orientação.
- Colocar Safari em segundo plano e retornar; estado deve permanecer salvo.
- Testar carregamento em rede móvel e em Wi-Fi.
- Registrar FPS, aquecimento e estabilidade por pelo menos 10 minutos.

## Critério de aprovação
Não aprovar a engine nem anunciar compatibilidade até todos os testes críticos passarem nos dois ambientes. O resultado visual atual é blockout; aprovação técnica não equivale a aprovação artística.

- G0 includes two lateral halls and four open passages (Z=-50.5 and Z=-39.5 on both sides); Playwright checks wall/furniture collisions, traverses all four passages with WASD, saves/restores inside a wing, and captures east/west evidence.
