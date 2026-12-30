# L8-CODEX-VIS-001 • Codex • parcial

- Branch `work/aurora-lote8-codex-visual`
- Base inicial do Dot `eb4501ca34c0e096c13668c8d25377a56115e92a`, auditoria consultada `e56f7f81986ee9b211ed614ca8dbee815cf8fbb4`.
- Implementação `058731a11d560ce71e677b7b97fc7ea5667bf436`. Candidato com teste `c5c8ee29ec6eaf63fe738569445442f9a4f0c7dd`.
- Arquivos em pilot/ — src/ui/corner-hud.js, src/ui/premium-hud.css, test-hud-vitals-browser.mjs, test-hud-map-spacing-browser.mjs.
- HUD com variação assinada durante 1,6 s, alerta textual e hachura até 25%. Sem mudanças em dano, cura, acesso, save ou campanha. Os botões Hoje e Salvar acompanham a altura do mapa. Fallback para navegadores sem CSS anchor não validado.

## Evidências

Pátio, x 0, z 0,2, dia 2 às 07h, câmera inicial, Chromium SwiftShader, toque emulado DPR 1. Dano diagnóstico de 80 em contexto descartável. [Antes](hud/antes20.png) • [Depois em paisagem](hud/hud-844.png) • [Retrato](hud/hud-390.png).

Em pilot/, com AURORA_CHROMIUM_PATH=/usr/bin/chromium e AURORA_PREVIEW_URL apontando para o build local, passaram `node test-hud-vitals-browser.mjs` (movimento reduzido, dano, cura) e `node test-hud-map-spacing-browser.mjs` (6 px livres em 844×390 e 390×844). Primeira comparação com CSS aplicado sobre build Vite e 404 de service worker antes de gerar manifesto.

Amostras de 3 s com 100 e 20 HP, respectivamente. Antes 5,22 e 3,56 FPS. Depois 3,91 e 5,89 FPS. RAF igual ao FPS nessas janelas, abaixo de 12. Carga concorrente de build. Sem conclusão de ganho. Percentis, draws, triângulos, MiB e luzes sem medição nesta fatia. Faltam aparelho físico, offline real, demais setores e câmeras. Sem merge ou deploy.

Atualizei a base para `1e8fd6012dd1111dc1d77b14e80640cfce30bc69` antes da entrega. O Dot alterou somente DOT.md e test-lote8-health-recovery-browser.mjs. O diff do código executável permaneceu idêntico. Teste isolado de vida repetido com sucesso.

Build completo por etapas. `npm run build` interrompido em test-exclusions por EPERM no spawnSync do sandbox. Retomado desde esse teste até o fim do script, sem omissões. Vite PASS, manifesto 0937d3c459ac3a11c31fdef7 (61 recursos, 11.761.671 bytes). Repetição de test-hud-map-spacing-browser.mjs no dist final c5c8ee29ec6e PASS, capturas atualizadas, sem erros no console ou pedidos externos.

## L8-CODEX-VIS-002 • Codex • parcial
Base 9aeb2521a64e2350faf744826d9de1ebd9bd24eb. Relevo 3D da entrada no pátio, sem interferir na campanha.
