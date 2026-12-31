# Refinamento visual das dez magias e Defesa — Lote 8
Base local f33bdc7. Custo adicional R$0; todos os materiais/meshes procedurais originais. Sem alteração de aquisição, escola, feitiços, recepção de ação, permissões, recompensas, alvos ou dano. Nenhum novo deploy.

| Magia | Preparação · trajetória · impacto | Aplicação ambiental anteriormente implementada |
|---|---|---|
| Lumen | Roseta · cometa · auréola de oito raios (anterior, preservado) | Luz sustentada de três orbes, lanternas e inscrições autorizadas. |
| Clarus | Abertura facetada · feixe bifacetado · moldura de leitura | Inscrições/runa contextual autorizada. |
| Ventus | Correntes · fitas · turbilhão | Mostrador dos ventos na Galeria de Clubes. |
| Motus | Setas · trilhas direcionais · frentes (anterior, preservado) | Placa no trilho da Galeria da Taça; desafio de treino de asa. |
| Aqua Minor | Gotas suspensas · filete · respingo/ondulações | Recipiente de aferição dos jardins. |
| Flamma Minor | Selo âmbar · pulso · mostrador radial | Aferidor arcano fictício da Galeria de Clubes. Não simula fogo/calor. |
| Aeris Levitas | Marcas ascendentes · fios · aferidor vertical | Ficha inanimada no aferidor da Galeria de Clubes. |
| Sphaera | Equador/meridiano · contorno · forma estabilizada | Modelo esférico da Galeria de Clubes. |
| Custodia Minor | Escudo · emblema · película | Placa de conservação do Salão de Convivência, estação fictícia Enfermaria. |
| Refectio Minor | Facetas · filamentos convergentes · junções | Rosácea fragmentada do Salão de Convivência. |
| Dissipatio Minor (Defesa, fora das dez) | Coroa de ecos, facetas dispersam suavemente; protege os marcadores autorizados | Bandeja Defesa, suporte Biblioteca, índice Biblioteca Proibida. |
| Transfiguração (fora das dez) | Forma muda com topologia fixa; campo dourado e, na pedra, campo angular prata/menta acompanha forma origem/destino e reversão | Cinco exercícios físicos na Sala de Demonstrações. Não há transformação livre do mobiliário/castelo. |

A existência de alvo ambiental não comprova esta nova apresentação em dispositivo. A maioria dos alvos representa descobertas registradas uma vez; não afirmar que feitiços alteram arbitrariamente objetos, pessoas, portas, combate, acesso, fogo/água real, personagens ou protegidos. O uso fora da sala continua restrito a alvos compatíveis após domínio quando previsto. Não se adicionaram novos alvos neste patch.

## Implementação técnica
- 30 geometrias pré-alocadas, uma por fase por magia; uma mesh adicional ativa, um material compartilhado emissivo/vertex colors, sem textura, sem GlowLayer, sem nova luz dinâmica.
- 10.142 triângulos residentes nos 30 buffers, 563.496 bytes (~0,537 MiB) de atributos e índices contabilizados pelo NullEngine; não é VRAM real nem toda a memória. Só 56–944 triângulos da filigrana estão ativos por fase. Oito meshes antigas substituídas; sobreposição genérica duplicada removida para as novas oito, sem alterar Lumen/Motus. O traço de prática supervisionada continua íntegro e o impacto coincide com o alvo real.
- Dissipatio: uma coroa adicional com material próprio sem luz, só durante recibo de seleção verificado; fragmentos e coroa restaurados no save/reabertura, proteção das duas marcas e timing original de 1100 ms intactos.
- Campo da Transfiguração redesenhado para espécime de pedra sem criar novos buffers, mantendo 80 triângulos extras preexistentes por bancada, a cor original da madeira e a matéria das duas fichas; a peça não selecionada permanece idêntica. Retorno ao repouso sem novas conquistas.

## Validação
PASS: test-lote8-refined-vfx (30 geometrias, 10 × 4 fases, uma mesh, nenhum recurso novo em atualização), test-lote8-magic-effects (10 revisões + 8 práticas com recibos realmente produzidos pelo motor, fase de trajetória e impacto), test-lote8-magic-intent, test-magic-light-experiment, test-lumen-orb, test-castle-magic, test-defense-dissipatio-foundation, test-defense-dissipatio, test-dissipatio-library, test-forbidden-library, test-transfiguration-practice (5 exercícios e 32 ações, 11 batches / 21.874 triângulos).

Picos unidade NullEngine: efeitos ativos 3.458 triângulos (<6.000); revisão 6.482 triângulos (<7.500) e 17 meshes (<20); três luzes máximas. O primeiro teste expandido revelou 20 meshes na revisão Refectio: remoção da sobreposição antiga redundante trouxe a revisão Refectio para 17 meshes e 3.506 triângulos sem afetar a mecânica. Nenhuma flexibilização de gate. Não mede tempo por frame real, draw calls efetivos, iPhone ou WebKit.

Harness test-refined-all-review-browser: captura resposta de cada magia por revisão executada no jogo real, anota render interno nativo e telemetria e confirma posição/câmera/save inalterados. A maestria do checkpoint é fixture, não prova de aquisição ou percurso. AURORA_REVIEW_SPELLS seleciona subset; a matriz completa exige execução navegador e revisão dos pixels. Neste momento ainda não executado, aguardar janela de browser. Nenhum claim de aprovação artística final.
