# Defesa Contra as Artes Místicas: Ano 1, semestre 2
Base 03d1e4d. Seis lições canônicas (15–20), com Theron Voss na Sala de Defesa do terceiro nível, após avaliação S1 submetida e semana 17 do calendário interno. O sistema não inventa licença, magia adicional, inimigo, HP, recompensa, nem altera outros recintos.

| Aula | Prática no recinto |
|---|---|
| 15 Identificação da origem de um efeito | distinguir fonte A, manifestação B e verificar referência C |
| 16 Neutralização de pulsos místicos | desviar A, interromper C e observar sem conjurar |
| 17 Dissipação de efeitos persistentes | classificar eco residual e traçar Dissipatio Minor canônico, confirmar suporte preservado |
| 18 Reversão de encantamentos didáticos | selecionar restauração, operar placa C, comparar posição de referência |
| 19 Estabilização de mecanismos | selecionar ajuste, estabilizar suporte A, verificar repouso |
| 20 Custodia Minor | requer domínio de Magia 14, selecionar objeto, gesto canônico sem guia, verificar película limitada |

Cada aula tem 8 fases, três ações físicas que bloqueiam o avanço das respostas, validação de alcance/linha livre/recinto, horários e presença de Voss, feedback/repetição e seis transições reais nos modelos. O registro de exame é independente do caderno; importações com S2 sem exame ou semana legítimos são negadas, e recuperação local elimina somente a cadeia S2 inválida. O material e modelo já existentes são reaproveitados (2698 triângulos no aparelho, sem novas luzes). O cronômetro é interno; a semana não é manipulada pelo relógio real.

Teste integrado `pilot/test-defense-semester-exam.mjs`: prova S1 com tentativas 86 e 100, avançar calendário legítimo, 18 ações e 6 animações via NullEngine, erros, distância, ausência de supervisão, bloqueio sem exame, normalização/portabilidade e regressão de magias. Caderno passa 155 lições autoradas de 280, não 155 lições jogadas no aparelho. Harness Playwright `pilot/test-defense-s2-browser.mjs` preparado para cada número 15–20 usando `AURORA_DEFENSE_LESSON_NUMBER`; checkpoint sintético via motor (não reivindica gameplay das lições anteriores), aula focal por professor real, toque/gesto, reload/export e capturas. Não executado aqui por exclusão do uso de Chromium; necessita auditoria integrada real. R$ 0, nenhum push/deploy.
