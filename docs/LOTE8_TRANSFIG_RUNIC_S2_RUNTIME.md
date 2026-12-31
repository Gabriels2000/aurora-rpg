# Ano 1 — Transfiguração e Caligrafia Rúnica, provas S2 integradas

Base db19430. Os dois módulos S2 já presentes passam a ser acionados pelo
professor real, na sala e horário canônicos. Guias selecionam a avaliação em
andamento antes das abas de semestre; não permitem duas tentativas ativas da
mesma disciplina. Os botões S1 mantêm seletores existentes. S2 usa
`data-semester-transfiguration-s2-exam-action`,
`data-semester-runic-s2-exam-action`, `data-runic-s2-exam-answer`.
Os gestos S2 utilizam o padrão retornado pelo motor, não um padrão S1 fixo.
Bancada, posição, acesso, colisões e supervisão existentes preservados.

Campos independentes em narrativa: `semesterTransfigurationS2Exam` e
`semesterRunicExamS2`. Validação de forma/coerência, recuperação de save e
clone preservam S1, melhor nota e campos de outras disciplinas. O pacote
portátil rejeita prova sem S1, recibo parcial forjado ou tentativas
simultâneas. Descarregamento/reentrada recriam a geometria controlada
pela avaliação ativa. Grimório mostra nota de cada semestre, _coverage_
passa de 11 para 13 avaliações implementadas nesta base, não 13 concluídas
pelo jogador. Nenhuma nova geometria, textura, luz ou permissão nesta
integração; sem deploy, custo R$0.

**Unidade/NullEngine:** S2 Transfiguração e Runic, S1 de ambas, Música S2 e
coverage 280/20 aprovados; ambas provas S2 demonstram 86→100
em recuperação, pacote portátil e rejeição de dados ilegítimos.
**Navegador:** harnesses preparados, não executados
(`test-transfiguration-s2-semester-exam-browser.mjs`,
`test-runic-s2-semester-exam-browser.mjs`). Usam checkpoint estrutural de
28 aulas, S1 real no motor, calendário semana31, interação física do
professor e bancada, gestos, erros, nota, recarga, exportação; não representam
conclusão das aulas anteriores jogada em navegador. A validação no hardware
físico continua pendente.
