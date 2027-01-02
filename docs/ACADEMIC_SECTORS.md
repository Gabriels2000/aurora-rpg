# Setores acadêmicos — expansão do 1º ano

A arquitetura modular acrescenta sete níveis superiores ao térreo existente, além do subsolo autorizado, mezanino da Biblioteca, Torre Norte, Torre Sul e Torre do Relógio. Cada setor é construído localmente com cantaria em corte, corredores largos, portas físicas, mobiliário de sua função, mapa e colisões provenientes da mesma planta. São 12 setores e 52 recintos modelados, com 8–11 lotes de geometria por setor. O setor atual é descarregado antes de outro ser criado. A escadaria é uma transição silenciosa entre setores; não é uma subida contínua em Y.

## Acesso e persistência

- Matrícula concluída e domínio introdutório de Lumen abrem o nível de Vida Acadêmica. Orientação, enfermaria, coordenação e Grande Salão/Refeitório são acessíveis; a sala dos professores apresenta porta fechada.
- Interações de orientação acadêmica, coordenação, Magia I, Botânica, Biblioteca, Runas e bases das torres emitem convites permanentes de circulação específicos durante o 1º ano. Não concedem domínio de disciplina nem progressão de ano. Salas avançadas e áreas seladas continuam fisicamente fechadas. O Acervo dos Selos Partidos permanece proibido.
- `academicAccess` é um campo opcional no registro de história Aurora.1 (os cinco registros não mudam). Os eventos de convite são conhecidos e ordenados pela cadeia de permissões, e a lista permanente é derivada e validada. Cópias legadas continuam aceitas. Abrir uma sala depende do convite conquistado, não de a aula estar no dia ou ano do calendário. Restrições temporárias explícitas podem bloquear a entrada sem apagar a permissão; a autoridade narrativa para anos posteriores ainda precisa ser integrada.
- `academicBlocked` e `canRestoreAcademicPosition` usam a planta real para impedir atravessar portas fechadas e restaurar coordenadas inválidas. Não há novas dependências ou áudio.

## Validação e limites

`node test-academic-sectors.mjs` constrói os 12 setores com Babylon NullEngine, testa alcançabilidade por grade de cada recinto autorizado, isolamento de cada recinto fechado e descarregamento integral. `node test-academic-access.mjs` verifica a cadeia dos oito eventos de convite do 1º ano, persistência, rejeição de registros inventados e bloqueio de salas avançadas. `npm run test:academic-browser` testa a escadaria, movimentação WASD, convites conquistados, Atlas, recarga, exportação e importação em contexto móvel e retorno ao térreo. Os testes são pré-requisitos de publicação; dispositivos físicos e qualidade visual final precisam de verificação própria.

A presença física desses recintos não equivale à implementação de aulas práticas, duelos, provas, NPCs de ensino, equipamentos interativos avançados, selos posteriores ou passagens históricas. Esses sistemas continuam condicionados ao cânone e aos lotes próprios.

## Lote 7 — alas monumentais da Biblioteca e do Grande Salão

Três recintos existentes foram estendidos para o norte, preservando o eixo da escadaria, as entradas, os atores, a ligação Biblioteca → Mezanino e os objetos anteriores. A expansão não cria um novo setor nem altera convite, selo ou permissão. Grande Salão e Biblioteca Central passam de 40,8 × 18 m para 40,8 × 54 m; o mezanino passa de 24,8 × 13 m para 24,8 × 39 m. A projeção de planta de cada recinto é triplicada; o espaço livre real desconta mobiliário e a margem do protagonista.

As alas novas contêm as três mesas identificadas pelas cores de Aurora, Brumafria e Raizalta, mesa dos professores, aparadores, estantes duplas e mesas de leitura, corredores livres entre os objetos e faixas de orientação no piso. Os arcos superiores são abertos e fazem parte dos lotes de corte da câmera, sem teto que esconda toda a cena. O mezanino continua sendo um setor de transição autorizado, não uma subida contínua na mesma geometria do piso inferior.

Os novos objetos sólidos só ocupam áreas além do antigo limite norte. A mesa/estrado e os guarda-corpos antigos permanecem no lugar, e os corredores laterais conectam a área antiga à ala nova. As rotas de NPCs antigas permanecem válidas; os percursos e pontos de leitura/refeição novos são verificados por colisão e usam o mesmo pool limitado de população.

O gate `test-monumental-expansion.mjs` verifica a planta anterior congelada, posições válidas legadas, permissões, dimensões, conectividade, mobiliário, rotas de NPCs e coordenadas de retorno. `npm run test:monumental-browser` verifica percurso WASD real, Atlas, recarga de uma posição na ala nova, backup portátil em contexto touch e retorno pela escadaria original. Não altera o formato de save Aurora.1. As chamadas gráficas e a memória observadas em software não são uma medição em iPhone físico.
