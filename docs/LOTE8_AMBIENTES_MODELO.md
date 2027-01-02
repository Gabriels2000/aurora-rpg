# Lote 8M — ambientes-modelo: Biblioteca Central e Laboratório de Poções

**Primeira fatia artística, candidata local a partir da base 7451.** Arquitetura, permissões, progressão e física permanecem inalteradas. Nenhum asset externo, custo, CDN, API, áudio, textura, luz ou material novo. A integração do módulo ao renderer está em patch separado `aurora-lote8-room-art-check/academic-sectors-integration.patch`. A pasta de prova isolada contém a aplicação real do patch. Não há publicação/commit nesta fatia.

## Biblioteca / Mezanino

- 12 estantes monumentais de dupla face e 10 estantes laterais/convertidas reutilizam a planta original, mas passam a ter volumes sólidos agrupados, lombadas de livros individuais em pigmentos da academia e etiquetas discretas. Uma única face voltada para a ala por lombada evita doze triângulos de uma caixa para cada livro. O corpo agrupado dá profundidade real, prateleiras e montantes sustentam as peças. As estantes monumentais têm oito lombadas por face em cada um dos três níveis, as demais nove por nível; as cores variam por estante/linha. Capas escuras com estreita tira de latão distinguem estante do piso de madeira, corrigindo o problema de leitura aérea confirmado no Lote 7. Removida superfície central oculta das estantes de dupla face e simplificado o acabamento superior sem remover o volume visível.
- Mesas existentes de leitura com inserto escuro plano, livros e luminárias originais; sem novo mobiliário em corredores, sem novo inventário/colecionável. O mesmo contraste em mesas de arquivo sela a leitura visual, não a restrição narrativa.

## Poções

- Quatro bancadas sólidas já existentes recebem conjunto distinto de caldeirão com base, suporte, corpo arredondado, aro e alças, bandeja com três frascos, gargalos e rolhas, etiquetas discretas, medição/observação visual e utensílio. Quatro combinações variam pigmento e detalhes; não representam novas receitas ou feitiços. Tampos escuros contrastam com piso de cantaria (a mesma correção se aplica à bancada de Alquimia, selada). Armário de boticário existente com três prateleiras, quinze frascos de volume, moldura e acabamento metálico, etiquetas neutras. Sem novos coliders; todo adereço passa por prova de footprint.

## Prova objetiva (sem navegador nesta fatia)

`LOTE8_MODEL_ROOM_REAL_MESH_FOOTPRINT_BATCH_DISPOSAL_PASS`: 1.764 descritores montados nos ambientes, incluindo 1.021 faces de lombadas/etiquetas e quatro estações de Poções; 100% dentro dos footprints já sólidos. A contagem é de detalhes geométricos decorativos, não número de objetos interativos.

| Setor | Triângulos antes | Depois | Batches |
|---|---:|---:|---:|
| Alquimia e Ciências | 14.640 | 15.550 | 9 |
| Biblioteca Central | 24.680 | 24.704 | 11 |
| Mezanino | 10.324 | 10.244 | 11 |

Quatro texturas originais por setor; zero luz nova; zero vazamento após dispose. Gate legado 52 recintos, materiais e câmara/cola respeitado: `ACADEMIC_EIGHT_LEVEL_SECTORS_GATES_REACHABILITY_GEOMETRY_DISPOSAL_PASS`, `ACADEMIC_DETAIL_FURNITURE_REAL_MESHES_BUDGET_DISPOSAL_PASS`, `DISCIPLINE_COMPOSITIONS_FOOTPRINT_GEOMETRY_BUDGET_DISPOSAL_PASS`. Comparação exata das plantas nos quatro estados e 274.650 pontos de colisão `LOTE8_MODEL_ROOM_EXACT_PLAN_COLLISION_PARITY_PASS` (sem alterações de navegação/permissões). Os requisitos globais ≤150 draw calls/≤105 MiB/≤3 luzes exigem o navegador integrado e não são declarados medidos aqui.

Pendente visual: captura real antes/depois na mesma câmera/escala/DPR para Biblioteca e Poções, incluindo aérea (deve mostrar claramente os tampos e estantes), jogo touch e telemetria em integração serial. Não alegar resultados em iPhone físico antes de medir. Depois desta fatia, manter o pipeline de model-room: peças originais dentro de geometria já autorizada, revisão pelos pixels, custo por batch e preservação de circulação; não abrir salas futuras nem transformar toda ornamentação em interação.
