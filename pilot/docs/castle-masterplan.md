# Planta mestre — Lote 7

A fonte das dimensões é a mesma planta de colisão/geração de cada setor (hallPlan, academicPlan, residencePlan, gardenPlan e metadata do pátio). As coordenadas são **locais**. O castelo não é uma única malha contínua: escadarias são transições entre setores descarregáveis. A visão geral não inventa distância ou posição global entre torres, jardins e andares.

- 8 níveis (térreo + 7 superiores).
- 52 recintos acadêmicos definidos nos planos dos níveis 2–8, subsolo e anexos. Este número **não** inclui térreo, os três comuns/dormitórios das residências, estufas ou circulação externa.
- 22 setores com planta atual (pátio, câmara cerimonial, térreo, jardim, Claustro dos Arcos, Pátio das Artes Arcanas, Pátio dos Fundadores, três residências, 12 acadêmicos). Este inventário foi validado por unidade no checkpoint integrado do Lote 7.
- Estado inicial: 1 setor acessível, 0 recintos acadêmicos acessíveis. Após as três lanternas e antes da escolha da casa, a Câmara da Cerimônia de Seleção se torna acessível como segundo setor; após escolha, volta a ficar fechada.
- Matrícula completa: 5 setores acessíveis, 4 recintos acadêmicos acessíveis.
- Após todas as autorizações reais de orientação de Ano 1 (sem primeiro selo): 19 setores acessíveis, 22 recintos acadêmicos acessíveis, 30 selados.
- Uma planta definida não implica malha já instanciada, conteúdo de aula concluído, nem acesso. Cada setor ainda é carregado sob demanda. O acesso é calculado pelo mesmo motor do jogo.
- As saídas são ancoradas nos atores/entradas existentes; portal e portão, menu da escadaria, retorno e três escadarias anexas (mezanino, Torre Norte e Torre Sul). As últimas não surgem como rota jogável até o ponto de ligação estar de fato presente no recinto autorizado.
- A área informada pelo módulo é a união das superfícies de piso caminháveis declaradas (sem descontar a mobília/obstáculos); não é área líquida de circulação nem metros quadrados do modelo externo.
- O Claustro dos Arcos é uma planta física integrada à chegada pela orientação acadêmica; o aceite integrado Chromium confirmou autorização, colisão, atlas, reload e retorno. Artes Arcanas e Fundadores são setores físicos ligados ao Claustro, cada qual requer sua orientação acadêmica real; a validação unitária integrada mantém portas seladas até autorização. Os demais pátios provisórios e o futuro anexo dos Mensageiros ainda não integram esta contagem de vinte e dois setores. Não inventar rotas, permissões ou coordenadas para plantas futuras.
- Sem teletransporte via atlas, sem nova chave de save, sem CDN; o atlas não dispara áudio. A ambiência contextual opcional autorizada é independente do atlas e da progressão. O mapa detalhado existente continua acessível pelos seus botões originais.
