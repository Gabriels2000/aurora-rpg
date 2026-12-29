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
