# Ano 1 — conciliação entre horários, docentes e espaços de ensino

O horário interno do cânone (`data/schedule.json`) contém dez disciplinas. O registro nominal está em `data/faculty.json`. O professor faz parte do mesmo pool virtualizado de 192 estudantes/36 docentes, não é uma segunda cópia de um personagem. O docente aparece na rotina de seu bloco letivo, usando uma rota/posição física do setor aberto. Não existe convocação por teletransporte ao abrir o caderno nem autorização inferida do relógio.

| Disciplina | Docente | Local autorizado para o Ano 1 |
|---|---|---|
| Magia | Celestine Arvand | Sala de Magia I, 4º nível |
| Poções | Dorian Ashcombe | Laboratório de Poções, 5º nível |
| Transfiguração | Eveline Thorne | Sala de Demonstrações, 4º nível |
| História da Magia | Magnus Everhart | Biblioteca Central, 6º nível |
| Herbologia | Lysandra Florent | Estufa de Botânica, jardins |
| Defesa Contra as Artes Místicas | Theron Voss | Sala de Defesa, 3º nível |
| Astronomia | Isolde Ravenshade | Observatório da Torre Norte, 8º nível |
| Caligrafia Rúnica | Elias Runehart | Ateliê de Runas e Artes, 7º nível |
| Música Arcana | Lucien Bellamy | Ateliê de Runas e Artes, **estação introdutória**, horário próprio e notação visual silenciosa |
| Introdução às Criaturas | Morgana Whitethorn | Sala de Estudo Silencioso, **estação introdutória**, fichário/silhuetas, sem coleta ou pet |

As duas últimas estações conciliam a grade do Ano 1 com os recintos especializados do Ano 2: **Sala de Música Arcana Visual e Observatório de Criaturas continuam fechados**. A localização introdutória é sempre identificada na agenda e no diálogo. Nenhum recinto, mobiliário, chave, magia ou permissão novo é concedido por esta conciliação. Não há som novo para Música Arcana.

Uma aula presencial pode ser iniciada pelo diálogo com o professor correto, em alcance físico, no recinto autorizado e horário correspondente. O caderno continua acessível para autoestudo e retomada; não se apresenta como presença física. Nenhuma etapa, avaliação, prática física ou feitiço é concedido pela abertura da aula. As validações e saves acadêmicos existentes permanecem soberanos. A rotina por blocos já existente não é substituída por simulação de travessia de todo o castelo: o docente tem uma posição e rota validadas no setor, com a identidade alocada unicamente ao bloco correspondente.

Auditoria: o teste `pilot/test-teaching-presence.mjs` confirma 10/10 identidades, horários, rotas, contato, respeitando colisões, bloqueios e descarte em cenas Babylon.js NullEngine. A prova de navegador `pilot/test-teaching-presence-browser.mjs` é independente e comprova uma amostra de interação com a professora de Herbologia, não todo o percurso letivo nem FPS no dispositivo físico. Não confundir validação de rotina e presença docente com validação cinematográfica ou conclusão de todas as aulas.
