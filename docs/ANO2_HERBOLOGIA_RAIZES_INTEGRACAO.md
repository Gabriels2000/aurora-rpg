# Herbologia Ano 2: identificação por raízes — preparo isolado

Base 67209ca. Cânone planejado: `plan_y2_herbologia_c01`, Lysandra Florent; l01 (semana 1, introdução/demonstração/treino) e l02 (semana 2, desafio/correção/aplicação). O módulo é uma prática introdutória de observação e comparação, não uma matrícula oficial, não uma aula do Ano 1 e não comprova a conclusão de ambas as aulas do Ano 2. As duas aulas permanecem planejadas até existirem os registros e a ligação acadêmica oficial.

## Cena e ações

- Professora legítima na Estufa de Botânica: briefing presencial, seguido de duas réplicas inertes em relevo afixadas nas faces internas das prateleiras de etiquetas já existentes do Viveiro de Ervas. A raiz principal tem um eixo dominante e ramificações; o modelo fasciculado tem seis eixos semelhantes. Modelos em 2 batches e 584 tris somados, pigmento de vértice, zero luz nova, sem textura ou colisão adicional. O módulo não remove plantas, altera mobiliário ou ocupa rota.
- A(-2.25,-19.25), B(2.25,-19.25); cada âncora passa na colisão/área real do jardim. Comparação no centro (0,-14.5), seguida de retorno à professora. A escolha correta identifica estruturas, não espécies. Erro não avança, resposta e registro únicos.
- `ROOTS_ACTORS` fornece os 3 pontos (IDs a serem exibidos no mapa local somente quando autorizado); `rootsView` indica a etapa corrente; `rootsNote` gera uma anotação independente da grade do Ano 1. Nenhuma semente, cura, magia, espécie, licença, prêmio nem acesso novo.

## Integração no ingresso real

Na base 6d8d38c o ingresso oficial do Ano 2 passou a existir. A prática usa o calendário acadêmico derivado de recibo validado, nunca o dia ou uma flag isolada. `rootsEligible` requer `year2AcademicEntryCoherent`, abertura concluída, calendário ativo e docente canônico confirmado. A conversa ocorre com Lysandra na Estufa de Botânica, com a grade real do Ano 2 e o ator da população em atividade de ensino. Não usa a grade anterior como autorização.

O treino (briefing e duas observações) pode ser feito desde a semana 1; confronto individual e entrega somente a partir da semana 2, e em semana posterior às observações. Quem perdeu a semana inicial pode fazer a revisão sem pulo de calendário. Cada recibo conserva dia/bloco internos; recepção/entrega exigem horários canônicos de Herbologia. O registro fica em `narrativeProgress.year2Roots`, validado, clonado e recuperado junto do resto em Aurora.1. Nenhum campo de aula formal foi criado: é competência introdutória em duas fases, **não** duas aulas oficiais concluídas. A ficha do grimório permanece após o encerramento do ano; novos atos ficam bloqueados. Modelos e atores usam apenas a área/ciclo autorizado e são removidos na espera semanal/conclusão/revogação.

O teste `node test-year2-herbology-roots.mjs` utiliza o checkpoint completo de 280 aulas e 20 avaliações, a abertura e matrícula produzidas pelos motores reais, calendário avançado pelo motor, docente em horário válido, modelos NullEngine, bloqueios, semana1/2 e exportação Aurora.1 com recuperação isolada. Browser e dispositivos físicos não medidos.
