# Aurora RPG — matriz de validação do piloto

## Antes de testar
1. Instalar Node.js 20+.
2. Executar `npm install` dentro de `pilot/`.
3. Executar `npm run build`; o comando precisa terminar sem erros.
4. Executar `npm run dev` e abrir a URL local no navegador.

## Automated browser smoke test
- CI downloads the generated Blender GLB and places it in `pilot/public/assets/`.
- Playwright opens the Vite preview in headless Chromium with SwiftShader.
- The test waits for the courtyard GLB, skinned protagonist GLB and exported walk-cycle animation group, starts the clip for a browser capture, moves the player, verifies localStorage autosave, reloads the page and confirms the saved position is restored. It also checks page/request errors and saves a real browser screenshot.
- This validates Chromium asset loading only; it does not prove performance on Intel UHD 620 or Safari iOS.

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
| FPS | Registrar média e quedas durante 60 s | Captura HUD |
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
