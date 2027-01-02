# Lote 8M — Grande Salão e Refeitório, modelo artístico

A área tratada é estritamente `grande_salao_e_refeitorio`, recinto canônico do segundo nível (`academic-floor-2`). O Salão de Cerimônias da matrícula no térreo e a Câmara de Seleção da Bacia permanecem distintos, sem alterações em `reception.js`, nas condições de acesso, nos diálogos ou nas cerimônias. A função de refeição e atos coletivos é preservada. Nenhuma nova ação de comer, coletar ou sentar foi alegada: nesta fatia objetos e assentos são cenográficos e fisicamente sólidos conforme plano anterior.

## Arte e composição

- Quatro mesas gerais preservadas, seis lugares em cada lado; três mesas de casas com **dez lugares de cada lado** (antes cinco), corredores, tapetes e limites intactos. Bancos de madeira com assentos pigmentados de suas casas, encostos, acabamentos e apoios; mesa docente com sete cadeiras apoiadas, louça e taças; dois buffets com recipientes e frisos. Mesa antiga/dais permanece na posição original, sem abrir passagem indevida. As mesas são mais densas sem introduzir mobiliário no chão livre.
- 119 pratos rasos ou de serviço de perfil côncavo, 40 taças com aba aberta, 14 travessas/tigelas e 17 suportes de castiçal, guardanapos e utensílios. A geometria dos pratos usa perfil real com fundo oculto omitido, normais verificadas (superfície recebe luz existente). Cada mesa usa materiais originais; nenhum novo som, luz ou comida interativa. A população continua no sistema já existente.
- Cinco vitrais pontiagudos no mesmo muro norte, 120 polígonos originais de campos coloridos, coroas triangulares, diamantes e caixilhos de cantaria. Os vidros são inlays opacos, não renderização transparente, novos materiais ou pós-processamento. As abóbadas abertas preservam vão central e cutaway existente, com pequenos frisos de latão alinhados aos arcos já sustentados. Não cobrir o avatar nem criar colisor ou teto navegável.

## Prova objetiva local

`LOTE8_GRAND_HALL_DISH_NORMALS_FOOTPRINT_STAINED_PANES_BATCH_DISPOSAL_PASS`: 629 elementos de mobiliário detalhado verificados dentro dos dez footprints sólidos já existentes (o antigo dais intacto), 120 polígonos de vitral, normais e áreas não degeneradas, grupos reais e descarregamento sem vazamentos.

| Métrica setor do 2º nível | Antes | Depois |
|---|---:|---:|
| Triângulos | 24.584 | 24.839 |
| Batches reais | 11 | 11 |
| Texturas de superfície | 4 | 4 |
| Novas luzes | 0 | 0 |

O limite de 25 mil do setor e o teto de 11 batches passam. Os 52 recintos passam no teste geométrico original. Plantas idênticas nos quatro estados de inspeção e paridade exata de 274.650 pontos no grid (`LOTE8_GRAND_HALL_EXACT_PLAN_COLLISION_PARITY_PASS`). Os testes acadêmicos de detalhe e da Biblioteca/Poções também passaram novamente. A composição não é uma alegação de desenho ou movimentação de cada NPC em refeição. Os testes de geometria são NullEngine, não prova de iPhone físico; faltam captura antes/depois com câmera/DPR iguais, inspeção humana de luminância e suporte dos vitrais/mesa, gameplay e telemetria integrada serial ≤150/105/3.

Arte local original (R$0), mesma renderização/batches, zero CDN, zero integração externa. Módulo `pilot/src/lote8-grand-hall.js`, teste `pilot/test-lote8-grand-hall.mjs`. Patch separado do renderer em `aurora-lote8-grand-hall-check/grand-hall-integration.patch` para integração pelo responsável. Nenhum push/deploy.
