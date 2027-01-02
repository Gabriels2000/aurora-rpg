# Lote 8 · checkpoint 8A
Início: 29/12/2026 10:10 BRT. Branch isolada work/aurora-lote8-living-academy, criada da base publicada 65f8d555983f9a594ac18411b9fb207cc4fdec68.
## Baseline verificada do Lote 7
- Preview publicado e BUILD 65f8d555983f verificado via HTTP às 10:09 BRT; deploy dep-dcpr1f6i0phs738e6dvg. Rollback de referência: 35af6a6ff279dd861f713336d7745ef4c35d3b30.
- CI exato #989 run 52521687959: 56/56 gates, Chromium, WebKit, Android touch simulado; Vite, cânone, exclusões, licença, assets, saves e compatibilidade.
- 1838.46 s de benchmark ativo; 546 amostras, 14 ciclos, 20 setores percorridos; zero erro/externais e zero crescimento de meshes, materiais, texturas e geometrias por grupo estabilizado. Corujal: subida real, exportação, recarga no y=6 m e descida real.
- Picos durante estabilidade: 59 draw calls, 3 luzes, 34.64 MiB estimados. Não equivalem a RAM física nem FPS de iPhone. Renderização software medida, aparelho físico pendente.
- 9 capturas nativas 1920×1080 WebGL/CSS/DPR1 do SHA final; 255 capturas completas da geometria d3f7999d5e9ada232a9ce28a0dafe3aa026b0a22, sem mudanças posteriores em geometria. UI final revisada em 5 viewports. Não confundir versões.
- CI: https://github.com/Gabriels2000/aurora-rpg/actions/runs/52521687959
## Escopo e prioridades
Documentação integral: POST_LOTE7_BACKLOG.md e lote8-requisitos/ (100 seções consolidadas, protocolo de otimização, roteiro executivo Ano 1, ultimato de qualidade, 157 seções de imersão/52 fichas, originais e matrizes).
- Reconciliação de IDs, permissões, 40 aulas do roteiro vs 252 catalogadas, 12 capítulos/60 missões e 39 grupos de ações. Não considerar propostas implementadas.
- Ambiente-modelo: Biblioteca Central, Grande Salão, Poções, Grande Escadaria/Átrio, residência, fachada; depois demais recintos/estufas, subsolo e vida escolar. Cada fatia combina arte, geometria, interatividade, finalidade narrativa, performance e testes.
- Preservar base publicada e L7 final; sem deploy L8, main, produção, gastos, secrets/infrastrutura.
- Gates: 150 draws, 105 MiB estimados, 3 ambient + até 2 temporárias para magia somente se comprovado; 30 FPS físicos desejados/60 ideal, R$0. Sem CDN.
## Primeiro ajuste funcional
Feedback pós-publicação: agenda de consulta deve permitir movimento quando o mundo visível. Implementação inicial de controle não-modal com relógio avançando somente em movimento real; manter bloqueio de ações/magia e todas as interações modais. Teste direcionado de teclado, touch, rotação e modal de save; Atlas/grimório/diário ainda a reformular em fatias posteriores. Não alterar gates do L7 publicado.

## Baseline final do hotfix e início efetivo · 12h14 BRT
- BUILD 7451edfdbe81 publicado no Preview em 12h13:47; HTML público confirmado. SHA completo 7451edfdbe81c6d705231fcef53d6a2d4fef470f. L7 original 65f8 permanece referência de rollback.
- CI #994: 60/60; 1829.80 s de estabilidade, 546 amostras, 14 ciclos, 21 grupos estabilizados (zero deltas de recursos); seis capturas do hotfix. Pico 58 draw calls, 3 luzes, 34.64 MiB estimados, zero erros/requisições externas. Não medido no iPhone físico.
- Branch `work/aurora-lote8-living-academy` avançada para 7451, sem publicar L8. Originais de requisitos preservados byte a byte, cópias `.original.txt` quando a terminologia de cenário foi harmonizada para não confundir o gate de exclusões (ornamentação arquitetônica, não sistema de personalização); o gate permanece inalterado.
- 8M, autorizada 12h15, transversal às 12 etapas, total 13: frentes independentes com arquivos exclusivos, integração final em 8K/8L. Primeira rodada: Átrio vertical; Biblioteca/Poções; relações sociais; magia cinematográfica; campanha; câmera próxima; PWA/infra local. Nenhuma frente publicada.

## Primeiro checkpoint integrado B (12h40, ainda NÃO aprovado artisticamente)
Base remota hotfix 7451. Primeira rodada A capturou imagens WebGL nativas 1920×1080 de quatro ambientes e mesmas quatro no L7: átrio, biblioteca, Poções e mezanino. A câmera no Pátio passou em Chromium e WebKit (53 e 52 draws, 2 luzes, 34,64 MiB estimados); escada inferior real, save em altura e retorno passaram, pico 61 draws/3 luzes/33,15 MiB. PWA corrigiu preflight HEAD offline e recarga real passou após cache de 60 arquivos/11.296.121 bytes. Essas medições são do candidato local A/A2, não do SHA deste checkpoint nem de iPhone físico.
B inclui componentes iniciais integrados de câmera, atlas vertical, átrio (primeira rota superior condicionada por eventos), Biblioteca/Poções, Grande Salão, cozinha/depósito, memória social, manifestações de fantasmas, modelo híbrido original em protótipo sem identidade atribuída, motor da campanha e exercício de caderno C03.5, magia e revisão 3D, PWA. O professor ainda não aparece na partida, Odran manifestação espiritual depende de recinto canônico e os andares superiores cenográficos não contam como caminhar. Testes unitários e regressões locais realizados/pendentes registrados individualmente; screenshot A mostra arte insuficiente, sem permissão de publicação. A etapa de refinamento prioritário encontra-se em produção em paralelo.
Este commit será referência intermediária, não release. Variações de composição, paredes/tetos e terceiro-persona internas ainda em desenvolvimento, além de campanha completa, APK e validação física. Nenhum deploy L8, main/produção intocadas. Arquivo visual de referência grande permanece em Library, referenciado por nome/hash em nota; não é asset runtime.
