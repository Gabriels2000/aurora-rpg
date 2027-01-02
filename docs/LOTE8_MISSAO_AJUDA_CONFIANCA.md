# Lote 8 — C04.5 Ajuda e confiança (cooperação)

**Estado:** fatia isolada implementada e comprovada em navegador automatizado. Base local de ensaio `32a2ae0` (snapshot da integração `882e084` com C04.4, Defesa04 e Poções04); build de prova `77167b8c6b70`. A integração final exige regressão conjunta. Não houve deploy ou alteração de produção. R$ 0,00, sem dependência externa.

## Jogabilidade

- A missão `y1_ch04_classmate` conserva os requisitos narrativos e não abre salas/alas nem altera a investigação principal.
- Um estudante real do primeiro ano, presente pela agenda do clube leste da galeria, oferece ajuda. Recusar/fechar não registra falsa cooperação. Não há NPC duplicado ou teleportado. A alternativa solo tem orientação de Elowen e não concede vínculo de amizade.
- Duas placas tridimensionais (Ael e Lun) giram fisicamente sobre a bancada existente. A conferência depende da posição, ângulo, etapa, animação concluída e presença real do colega escolhido. A referência pictográfica permite interpretar a posição correta. Erros mantêm a atividade retomável. A última ação confirma a comparação na bancada.
- O save Aurora.1 guarda o progresso e o colega, com validação causal. A ausência temporária bloqueia o trabalho em equipe; a agenda legítima permite reencontrar o mesmo colega, preservando a etapa. Troca voluntária de parceiro reinicia somente o exercício. A memória da atividade e +20 de confiança (limitada a 100) são derivados uma única vez do registro legítimo, sem recompensa duplicada.
- Estado do catálogo após integração isolada: 46/60 missões estruturadas; 14 planejadas. Isso não significa 46 missões completas validadas ponta a ponta, nem Ano 1 concluído.

## Provas

`node pilot/test-club-coop-mission.mjs`: passou. Exercitou população e presença física, três lotes de objetos, animação de giro, distância, linha livre, requisitos, persistência/adulteração, ausência/troca, auxílio solo e memória idempotente. Regressões de população, social, narrativa, campanha, ronda, retratos, herbário, jornada, diário, galeria e circulação passaram.

`node pilot/test-club-coop-browser.mjs`: passou (`CLUB_COOP_REAL_TOUCH_EXISTING_PEER_ROTATING_PLATES_RELOAD_MEMORY_EXPORT_PASS`). Nove movimentos reais de joystick, colega `student-y1-brumafria-08` identificado no pool ativo; recusa sem avanço; aceitação explícita; conferência incorreta sem progresso; rota e rotações até A; recarga; colega ausente no bloco 1, impedindo B; retorno legítimo no bloco 3; B, conferência final, repetição sem prêmio duplicado, reencontro com memória, exportação Aurora.1 válida. Sem alteração de inventário, permissão da pesquisa ou acesso. Zero erro JS e zero requisição externa. Fixture inicial representa o pré-requisito do capítulo para isolar a atividade e não prova campanha integral.

Evidências reais 1920 × 1080, build identificado: `club-coop-evidence/01-colega-referencia.png` a `05-colega-lembra.png`, metadados JSON por captura e `report.json`. Log `club-coop-browser.log`. As capturas são demonstrações da jogabilidade atual, não conceito ou aprovação artística definitiva do ambiente. A alternativa solo foi validada no teste lógico, não em percurso Chromium separado.

Amostra isolada de renderização SwiftShader 58×126 DPR 0,15: 82 draw calls, 32,85 MiB gráficos estimados, 3 luzes, FPS médio 27,67; frame p95 37,3 ms, p99 106,4 ms, pico 1372,8 ms. A amostra não é um gate formal e esse FPS não representa desempenho no iPhone. As capturas foram realizadas após troca para 1920×1080 interno; não misturar essa resolução com a amostra técnica. Manifesto offline: 61 recursos (11.851.841 bytes). Vite passou. Performance física, auditoria integrada prolongada e estética definitiva seguem pendentes.
