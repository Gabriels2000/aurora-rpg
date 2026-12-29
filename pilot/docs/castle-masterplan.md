# Planta mestre — Lote 7

A fonte das dimensões é a mesma planta de colisão/geração de cada setor (hallPlan, academicPlan, residencePlan, gardenPlan e metadata do pátio). As coordenadas são **locais**. O castelo não é uma única malha contínua: escadarias são transições entre setores descarregáveis. A visão geral não inventa distância ou posição global entre torres, jardins e andares.

- 8 níveis (térreo + 7 superiores).
- 52 recintos acadêmicos definidos nos planos dos níveis 2–8, subsolo e anexos. Este número **não** inclui térreo, os três comuns/dormitórios das residências, estufas ou circulação externa.
- 18 setores com planta atual (pátio, térreo, jardim, três residências, 12 acadêmicos).
- Estado inicial: 1 setor acessível, 0 recintos acadêmicos acessíveis.
- Matrícula completa: 5 setores acessíveis, 4 recintos acadêmicos acessíveis.
- Após todas as autorizações reais de orientação de Ano 1 (sem primeiro selo): 16 setores acessíveis, 22 recintos acadêmicos acessíveis, 30 selados.
- Uma planta definida não implica malha já instanciada, conteúdo de aula concluído, nem acesso. Cada setor ainda é carregado sob demanda. O acesso é calculado pelo mesmo motor do jogo.
- As saídas são ancoradas nos atores/entradas existentes; portal e portão, menu da escadaria, retorno e três escadarias anexas (mezanino, Torre Norte e Torre Sul). As últimas não surgem como rota jogável até o ponto de ligação estar de fato presente no recinto autorizado.
- A área informada pelo módulo é a união das superfícies de piso caminháveis declaradas (sem descontar a mobília/obstáculos); não é área líquida de circulação nem metros quadrados do modelo externo.
- As cinco propostas de pátios provisórios e o futuro anexo dos Mensageiros **permanecem planejamento não jogável**. Não estão entre os 18 setores, não têm rotas/autorização no atlas e não recebem coordenadas fictícias. Só serão contabilizados quando suas plantas físicas e pontos de transição forem implementados e validados.
- Sem teletransporte via atlas, sem nova chave de save, sem áudio/CDN. O mapa detalhado existente continua acessível pelos seus botões originais.
