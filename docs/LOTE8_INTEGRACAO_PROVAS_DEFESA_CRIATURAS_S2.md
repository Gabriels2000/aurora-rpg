# Integração das avaliações S2 — Defesa e Criaturas
Base db19430. Os dois motores de prova semana 31 agora estão ligados ao runtime, docentes, estações, diálogo, persistência, importação/exportação, recuperação local, grimório e cobertura. Sem novos ambientes, poderes, recompensas ou custos.

- Voss e Whitethorn têm seletor 1º/2º semestre com botões e estado pressionado, como Música. Uma tentativa ativa por disciplina; S1 continua recuperável depois de uma S2 entregue. Tentar trocar durante uma prova ativa não altera outro registro.
- Campos independentes semesterDefenseFinal e semesterCreatureFinal. Coerência exige S1 válida, 14 lições do semestre, semana31 e rejeita tentativas concorrentes. Normalização conserva o registro legítimo da S1 e elimina somente S2 incompatível.
- Os casos físicos utilizam as estações existentes, presença/alcance do docente, objetos, gestos, feedback e animações. O jogo volta à prática correta após carregar o save. O grimório mostra cada nota S1/S2 separadamente, inclusive melhor nota durante recuperação.
- Cobertura do checkout isolado: 280/280 aulas autoradas, 13/20 avaliações integradas (inclui Música e as duas novas), não 280 concluídas pelo jogador ou aprovação gráfica/física.

Testes locais PASS: test-defense-final.mjs e test-creature-final.mjs agora incluem persistência portátil real, clonagem JSON, tentativa S1 posterior, conflito concorrente, ausência de S1 e cobertura; 20 e 54 ações no motor NullEngine. Regressões S1 e S2 anteriores de ambas disciplinas, Música S2, narrative, coverage e validate-canon PASS. Os testes já estavam incluídos nas sequências build/test:systems.

Harness Playwright test-defense-final-browser.mjs e test-creature-final-browser.mjs preparados, com checkpoint das 28 aulas e S1 produzido via motor, seleção das abas, aproximação física, prática e erro, captura, reload, recuperação e exportação; verificação de sintaxe apenas. Chromium e build pesado não executados conforme instrução; não afirmar aprovação visual/fluidez física nem deploy. Sem push/deploy. R$0.
