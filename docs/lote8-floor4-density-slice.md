# Lote 8 — Densidade temática dos recintos do 4º piso (fatia isolada)

Base da auditoria: `a8f8110402eb0677c9d38cbbccb398fcbb290aca`.

A fatia acrescenta **48 composições posicionadas e 72 volumes físicos de livros** em Magia I, Demonstrações, Encantamentos e Transfiguração: 12 composições e 18 livros por sala. Folios, inscrições emissivas, pequenos instrumentos, prateleiras e molduras usam a paleta e os lotes de materiais existentes. Os livros desta fatia são estáticos; não fingem interações nem voos. Os objetos não ampliam a planta, não são novos obstáculos, não concedem técnicas e não alteram os professores. As duas salas do segundo ano continuam bloqueadas na fixture legítima do primeiro ano.

A métrica de densidade auditável desta fatia soma as antigas **âncoras físicas de mobiliário** às novas composições posicionadas. Não mede todos os objetos visuais já existentes; portanto não representa triplicação certificada da totalidade da ornamentação. O objetivo de três vezes mais itens por recinto completo continua aberto.

| Sala | Âncoras antigas | Novas composições | Soma | Livros incluídos |
|---|---:|---:|---:|---:|
| Magia I | 6 | 12 | 18 | 18 |
| Demonstrações | 6 | 12 | 18 | 18 |
| Encantamentos | 5 | 12 | 17 | 18 |
| Transfiguração | 6 | 12 | 18 | 18 |

## Orçamento geométrico (NullEngine, cenas equivalentes)

| Fixture | Triângulos base | Triângulos novos | Lotes base/novos | Texturas base/novas |
|---|---:|---:|---:|---:|
| Ano 1 | 21.212 | 21.794 | 11/11 | 4/4 |
| Ano 1, admitido na Fundamental | 21.256 | 21.834 | 11/11 | 4/4 |
| Todas as permissões de arte | 24.530 | 24.896 | 11/11 | 4/4 |
| Todas as permissões + admissão Fundamental | 24.574 | 24.936 | 11/11 | 4/4 |

O candidato inicial sem redução de superfícies escondidas excedeu 25.000 triângulos. O candidato final mantém o limiar estrito e elimina somente faces totalmente cobertas por outro sólido opaco da mesma visibilidade, usando grade de busca local. As novas incrustações são faces orientadas para a superfície visível. A envolvente interna usa o mesmo corte de contato, mais faces externas que a própria condição de ativação da câmera impede de enxergar. Não há luz dinâmica adicional, textura adicional, novo material ou colisão. Permanecem necessários captura de pixels, teste real de duas câmeras, RAF/SwiftShader, memória gráfica global e validação física. Nenhuma afirmação de 30/60 FPS.

Testes focados aprovados: `test-academic-density-art.mjs`, `test-academic-detail.mjs`, `test-academic-sectors.mjs`, `test-academic-vaults.mjs`, `test-lote8-room-art.mjs`, `test-academic-access.mjs`, `test-exclusions.mjs`, `check-exclusions.mjs`. O novo teste integra os scripts build e test:systems, sem relaxar os critérios existentes. Não houve deploy, push ou aprovação artística final.

## Próximos passos

Expandir os demais recintos em fatias, incluindo Prática Supervisionada e Magia II; estabelecer metodologia completa de inventário visual por sala existente, quantidade útil por categoria e densidade antes/depois. Revisar arquitetura, volumes de teto, acessos, oclusão e ornamentação temática de forma distinta por sala. Desenvolver loops de livros, fauna e vegetação em lotes separados, sujeitos a governança de objetos visíveis/runtime e protocolo multicâmera. Depois validar exteriores, subsolos, pátios, estufas e Reserva Botânica; não declarar os 54 recintos concluídos a partir desta entrega de quatro.
