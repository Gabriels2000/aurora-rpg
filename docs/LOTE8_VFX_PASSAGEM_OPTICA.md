# Lote 8 — passagem óptica em cinco efeitos
Delta incremental sobre 117b9a5, mantendo Lumen e Motus aprovados e a passagem espectral de Ventus/Aqua/Refectio.

- Clarus: abertura facetada em fios com núcleo claro, feixe convergente estreito, segunda lente horizontal para leitura por outros ângulos.
- Flamma Minor: indicador arcano âmbar com raios afilados, centelha central e pulso controlado; não representa fogo/calor real.
- Aeris Levitas: fios ascendentes, marcas leves de alturas e segmentos delicados acompanhando o alvo inanimado.
- Sphaera: meridianos finos, núcleo e forma regularizada; não representa escudo ou dano.
- Custodia Minor: contornos graduais e membrana convexa translúcida construída em malha; alpha centro 0,20/bordas 0,025. Não adiciona lógica defensiva, preserva alvo autorizado.
- A intensidade dos cinco acompanha a fase (envelope), com variação pequena de escala conforme função e dissipação; sem criar partículas contínuas. Os motes são limitados, parte da mesma malha e desaparecem junto ao estágio. Lumen/Motus continuam iguais; três espectrais anteriores conservam respiração.
- Um único material compartilhado; uma mesh suplementar ativa por fase, 30 prealocadas, 11.590 triângulos residentes e 683.736 bytes (~0,652 MiB) estimados dos buffers. Sem nova textura, material, luz ou GlowLayer.

Unidade: test-lote8-refined-vfx PASS, incluindo gradientes em 24 geometrias dos 8 efeitos e conferência das duas magias aprovadas. test-lote8-magic-effects PASS, 10 revisões e 8 práticas, pico efeitos 3458 (<6000), revisão 6482 (<7500), 17 meshes (<20); test-magic-light-experiment, test-lote8-magic-intent, test-castle-magic, test-lumen-orb PASS. Os números do integrado precisam de nova medição; sem claim de desempenho físico.

Prancha de engenharia com projeção CPU das geometrias reais e seus valores RGBA demonstra o refinamento, mas não é captura do motor. A revisão visual real do candidato integrado ainda precisa ocorrer e não se declara qualidade premium aprovada. Sem deploy.
