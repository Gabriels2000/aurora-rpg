# Ala interditada — primeira licença de serviço do Relógio

A fatia não cria setor/recinto, não amplia ano e não abre rota clandestina. Usa `academic-clock-tower` → `escada_manutencao_relogio` (recinto canônico Ano 1 sob licença). Acervo dos Selos Partidos, Terraço, Cúpula, Mirante, Contrafortes, Portais e os sete selos restantes permanecem bloqueados. O portão existente tem placa de serviço afixada; nenhuma informação secreta é criada no atlas. Quadro/G05/Odran intactos.

1. Matrícula encerrada e autorização de serviço canônica da Coordenação.
2. Primeiro selo conquistado e quatro registros da revisão da Primeira Luz efetivamente concluídos, incluindo relato à Elowen.
3. Voltar fisicamente à Coordenação no nível 2; o botão opcional de licença aparece junto da avaliação já existente. Ao solicitar, ler o limite e aceitar separadamente a licença restrita. A mesma avaliação e seus controles continuam disponíveis.
4. A licença é registrada no save (`narrativeProgress.maintenanceLicense`), estritamente validada com os pré-requisitos; não é uma nova permissão genérica. Em seguida visitar o Relógio pela rota acadêmica existente, sair do corredor e caminhar através da abertura real no ponto (3,9; −7,4) até o interior (8,15; −7,4). O retorno usa a mesma abertura. Não existe menu ou teleporte para adentrar esta sala.
5. A autorização abrange somente a entrada e inspeção desta sala. Escada vertical, patamar superior e futuras alas clandestinas exigem implementação e cânone adicionais; não são alegadas jogáveis.

## Evidência executada

- `test-journey-integrity.mjs`: 43 saves válidos e 48 inválidos; precondições negadas, ação fora do raio, em setor errado, falta de revisão, licença falsificada, posição em recinto fechado rejeitadas; licença legítima sobrevive a restore; 434 amostras de movimento (≤10 cm) pelo plano de colisão real, ida e volta. Outras salas e restrições temporárias preservadas.
- `test-academic-access.mjs` PASS, oito eventos/34 grants originais intactos.
- `test-maintenance-license-render.mjs`: 11.948 tri / 9 lotes fechado, 11.924 / 9 autorizado; quatro texturas existentes, zero luz extra, descarte total.
- Suite global `test-academic-sectors.mjs` reproduz mesma falha pré-existente no checkout base, piso4 25.176 >25.000 tris; nenhum relaxamento; não é falha do novo portão. Outras equipes resolvem orçamento.
- Browser opcional real touch (`AURORA_MAINTENANCE_FIXTURE=/tmp/aurora-maintenance-fixture.json node test-journey-integrity.mjs`, depois `node test-maintenance-license-browser.mjs`) preparado, não executado até slot serial. Sem captura ou prova de iPhone físico/CI/deploy nesta fatia.
