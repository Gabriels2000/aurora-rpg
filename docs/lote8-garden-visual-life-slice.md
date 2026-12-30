# Lote 8 — Fatia isolada: vida ornamental dos Jardins
Base `a8f8110`; não publicar esta fatia até revisão visual real, gates de navegador e integração. Custo de ferramentas adicional R$0.

## Contagem verificável (unidade = objeto ornamental distinto, não polígonos)
| Família | Base implementada | Novos objetos | Total | Crescimento |
|---|---:|---:|---:|---:|
| Espécimes nos 4 canteiros centrais da Reserva | 24 | 48 | 72 | +200% |
| Espécimes nas 4 coleções do Bosque das Copas | 40 | 80 | 120 | +200% |
| Espécimes nas 4 coleções da Alameda dos Prismas | 40 | 80 | 120 | +200% |
| Ninféias no lago | 8 | 16 | 24 | +200% |
| Vasos suspensos novos, 3 estufas + 3 anexos | 0 desta família | 42 | 42 | nova |
| Brotos animados nas copas das árvores existentes | 0 desta família | 84 | 84 | nova |
| Pássaros ornamentais animados novos na mesma fatia | 0 desta família | 28 | 28 | nova |

378 novas unidades, dentre elas 48 nos canteiros centrais, 160 nos dois bosques, 16 no lago, 42 vasos, 84 brotos e 28 pássaros. Os 224 espécimes/ninféias adicionais triplicam exclusivamente essas quatro famílias (112 → 336). Não confundir com triplicação de todos os móveis, objetos, recintos ou pátios. A ornamentação não concede novos itens coletáveis, recompensas, permissões, aulas, combate ou acesso. Nenhuma alteração no plano de colisão, navegação, atores, portas ou saves.

## Custo adicional medido no motor NullEngine
4 protótipos de baixa geometria, cores por vértice, material comum, sem texturas novas, sem shaders próprios, sem luz adicional. A animação mexe nos brotos da copa, não na árvore inteira; os pássaros fazem um percurso cíclico com inclinação e oscilação, não um voo de esqueleto completo. Limitação por chunks reais da Reserva + distância de 21 m + máximo de 96 instâncias (4 grupos / 5.200 triângulos). Atualização no máximo a cada 100 ms, nenhuma animação fora do setor dos Jardins. A seleção de objetos por distância evita renderizar todo o catálogo simultaneamente; grupos inexistentes são descartados. Nas 8 posições do teste: pico 3 grupos, 2.700 triângulos adicionais contabilizando cada instância e 96 instâncias. Janela de desempenho SwiftShader e memória GPU global ainda NÃO MEDIDAS. Não se afirma que todos os objetos estejam simultaneamente visíveis, nem que a aparência esteja aprovada.

## Evidências de teste
`node pilot/test-outdoor-life-details.mjs`: contagem, colisor preexistente das novas mudas e ninféias, altura mínima dos pássaros, geometria real por instância, movimento de pássaro e descarte, cadência e orçamento.
`node pilot/test-garden-reserve-lake.mjs`: 35.628 células conectadas, legado de 19.341 células preservado, caminhabilidade, pontes, águas, permissões e saves; malha existente inalterada, orçamento de chunks original preservado (11.872 triângulos, 3 lotes na janela testada).
Revisão visual antes/depois e medição em navegador WebGL/SwiftShader; validação física iPhone Galaxy Tab; permanecem pendentes.

## Continuidade
Revisar os cinco pátios, acessos exteriores, muralhas, pontes e corredores externos, caminhos e estufas como áreas completas. Nesta fatia estufas/anexos receberam vasos/pássaros, não triplicação de todas as bancadas e objetos de ensino. Medir item a item antes/depois, aplicar materiais e variações adequados ao recinto, e não sacrificar acesso, qualidade ou os gates de desempenho. Preservar todas as demais alterações independentes de arquitetura, animação, NPCs, história, magia e PWA.

## Segunda fatia — mais variedade, sobretudo na Reserva e estufas
Base integrada `b6921f6`, sem alteração de entradas, caminhos, permissões, missões, luzes ou materiais novos.
- +32 plantas baixas de borda nos quatro canteiros centrais (72 → 104 espécimes físicos incluindo as mudas de borda).
- +24 brotos de sub-bosque nos seis suportes circulares já sólidos das árvores.
- +12 treliças floridas nas três estufas, +18 nos três anexos; cinco travessas/posts facetados por unidade, presas às paredes existentes.
- +24 vasos ornamentais fixados nas muretas/guarda-corpos da Reserva, bosque e lago.
- +6 flores aquáticas menores nas zonas de água já inacessíveis.
- Variação orgânica de volume e altura das mudas e quatro tons nos espécimes prismáticos (verde suave, rosa antigo, dourado, turquesa discreto), sem substituir o sistema de estudo nem as formas existentes.
**116 novos objetos nesta rodada, 378 → 494 objetos adicionados acumulados** (+30,7% sobre a primeira rodada). O limite do lote adicional continua 4 grupos/5.200 triângulos e zero luzes/texturas extras; a capacidade de instâncias locais sobe de 96 a 120 (+25%) mantendo seleção por distância, prioridade de famílias visuais e descarte. Pico em oito posições do NullEngine: 4 grupos, 4.312 triângulos e 120 instâncias. Os 4.312 correspondem ao máximo local novo, não à Academia completa. Sem captura real desta segunda rodada nem ganho de FPS demonstrado: repetir protocolo de navegador e revisão visual no candidato integrado.
