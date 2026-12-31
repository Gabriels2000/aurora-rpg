# Lote 8 — presença docente e caderno de consulta
Base: 478f320c1b08bf5fbff6ac013b22e2cb929d1e05. Runtime demonstrado BUILD f273022. Alterações posteriores da fatia são somente nos testes/documentação.

## Correção
- Antes, Caderno e Grimório podiam iniciar, retomar e avançar aulas; placas também abriam aula sem docente.
- Placas apontam rota acadêmica. Aulas incompletas no Caderno/Grimório só exibem situação, rota e notas já alcançadas, sem botão de progresso ou respostas.
- Professor real, acessível por deslocamento físico, abre a próxima aula com pré-requisitos satisfeitos. Verifica identidade, recinto, horário interno, matrícula e permissão a cada ação. Não cria registro paralelo no save.
- Ao fechar ou recarregar, progresso permanece. Retomar com professor, inclusive após prática física obrigatória. Não há tempo real obrigatório.
- Aulas concluídas permanecem. Lumen de Elowen conserva a sequência especial original. Magias ambientais preservam alvos, requisitos e domínio. Não altera 280 aulas catalogadas, 20 provas, IDs, missões ou permissões. Não implementa novas aulas/provas.
- Grimório pode ajustar rótulos «Abrir/Continuar aula» para «Consultar/traçar rota» pela frente de UI separada; a lógica funcional está no Caderno.

## Cobertura e limites
| Disciplina | Unidade NullEngine: docente, sala, horário, autorização | Navegador |
|---|---|---|
| Magia — Celestine Arvand | PASS | PASS, caminho real 1,36 m, caderno bloqueia, etapa 1, recarga, contato docente e etapa 2. |
| Poções — Dorian Ashcombe | PASS | Pendente. |
| Transfiguração — Eveline Thorne | PASS | Pendente. |
| História da Magia — Magnus Everhart | PASS | Pendente. |
| Herbologia — Lysandra Florent | PASS | PASS, toque real 2,21 m, caderno bloqueia, etapa 1, caderno read-only e retorno docente etapa 2. |
| Defesa Contra as Artes Místicas — Theron Voss | PASS | Pendente. |
| Astronomia — Isolde Ravenshade | PASS | Pendente. |
| Música Arcana — Lucien Bellamy | PASS | Pendente; estação introdutória no Ateliê, sala avançada fechada. |
| Introdução às Criaturas — Morgana Whitethorn | PASS | Pendente; estação introdutória na Sala de Estudo Silencioso, sala avançada fechada. |
| Caligrafia Rúnica — Elias Runehart | PASS | Pendente. |

A unidade verifica 10 identidades docentes, horários, caminhos físicos válidos, descarte de recursos, ausência, horário errado, professor/recinto incorreto, matrícula/autorização e consulta sem contexto. Não prova o ano inteiro.

test-teaching-presence-browser: Chromium/software, 1920×1080 nas duas capturas. Herbologia dia 9 bloco 4, posição inicial (-15,-2,5), chegada (-15,-4,7092), sem erros/requisições externas ou alteração de permissão. Retomada 59 draw calls, 34,69 MiB estimados, 2 luzes. Não é desempenho físico de iPhone.
test-presencial-matrix-browser: por padrão dez disciplinas; AURORA_SUBJECTS=magia executado e aprovado. Checkpoint estrutural usa motores de calendário e permissões existentes, não injeta estado da aula, não prova travessia integral. Contato, caminhada, avanço, recarga e novo contato reais. Não afirmar 10/10 navegador até executar tudo.
test-lesson-browser: primeira execução falhou após 90s aguardando setor, autosave de pagehide substituiu checkpoint. Falha preservada. Helper aplica checkpoint no documento seguinte; a amostra Magia aprova esse caminho. Gate completo precisa ser reexecutado.

Migração de harnesses CI: test-lesson-browser, test-magic-lessons-browser, test-all-lessons-browser, test-lesson-plates-browser, test-narrative-browser, test-research-browser, test-rune-close-browser. Mantêm ações e verificações, trocam acesso pelo Caderno por contacto real. Checkpoints estruturais não provam que permissões/calendário foram obtidos por exploração nessa prova. O teste de fechamento do selo retoma aulas só após descanso canônico, preservando selo. Todos os 7 gates completos exigem nova execução; não há CI verde nesta fatia.
Outros harnesses especializados fora desses gates também usam Caderno e devem migrar para helper ou rota física: test-creature-06-08, test-transfiguration-practice, test-lesson-gesture-game, test-lesson-gesture, test-herbology-practice, test-creature-study, test-herbology-more, test-astronomy-practice, test-history-study, test-lesson-assessment, test-astronomy-four-charts, test-lesson-regressions, test-herbology-continuation, test-creature-continuation, test-visual-rhythm, test-runic-continuation, test-astronomy-continuation (todos browser).

Unidades: test-teaching-presence, test-quick-spells, test-lote8-magic-intent, test-lessons PASS. Vite e manifesto offline (67 recursos, 12.877.959 B), sem deploy.
