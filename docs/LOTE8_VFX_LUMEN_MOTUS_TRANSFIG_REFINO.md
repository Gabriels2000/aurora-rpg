# Lote 8 — Refinamento original de Lumen, Motus e Transfiguração
**Estado:** código, unidade e três provas Chromium reais em cópia isolada da base `93cdea1` (build final testado `eb6099a`). Não alterou release/CI, main ou produção; não há deploy nem custo adicional. Aprovação artística do usuário, regressão integrada e desempenho físico pendentes. Não representa refinamento dos dez feitiços ou de todas as aulas.

- **Lumen:** roseta de concentração com filigrana dourada, facetas cor de marfim e sementes luminosas; na liberação, centelha com três filamentos afilados; na reação, auréola aberta de oito raios e duplo contorno. A geometria segue mão/traçado/objeto validado, com as fases do motor existente. As três orbes sustentadas, sua malha compartilhada, empréstimo de luz contextual, condições de escuridão e colisões permanecem intocados.
- **Motus:** concentração por setas de impulso violetas; projétil facetado com trilhas angulares e duas espirais; reação por três frentes de pressão orientadas para a direção real. Na aula supervisionada o projétil acompanha a cabeça da trilha da varinha existente, e a fase de reação termina no alvo autorizado. As condições de aprendizagem, desafio e aplicação são as anteriores.
- **Transfiguração:** preparação, deformação contínua e assentamento do espécime de madeira/pedra. Doze pequenas peças de filigrana e oito facetas orbitam somente o espécime transformado durante o movimento e desaparecem ao final. A geometria usa a mesma malha, material e posição final; nenhum efeito altera o objeto não escolhido, o colisor, a autoridade ou o resultado persistente. Sem física adicional ou troca instantânea de modelo.

Lumen/Motus utilizam seis malhas procedurais pré-construídas, com um único material sem iluminação e cores por vértice; só uma malha suplementar fica ativa por vez. A escala, orientação e transparência seguem fases existentes, reduzindo-se com dissipação. A transformação mantém um lote de renderização com faces degeneradas em repouso; os 80 triângulos adicionais preservam a topologia e não geram draw adicional. Nada de música, texturas externas, GlowLayer, física pesada ou novas luzes. A política explícita de até cinco luzes experimentais permanece intacta, sem autorização nova; padrão três.

## Unidades e medições geométricas
- `test-lote8-refined-vfx.mjs` PASS: Lumen 616/318/944 tri por fase e quatro cores; Motus 184/272/700 tri e três cores. Uma malha suplementar ativa, rastreio de trajetória/impacto e cabeça da trilha supervisionada, autorização negativa e reaproveitamento/descarte.
- `test-lote8-magic-effects.mjs`: pico unitário 3.476 tri nos efeitos (<6.000), revisão 6.482 (<7.500), 17 meshes (<20). Regressões de light pool, Lumen sustentado, intenções/obstáculos, alvo ambiental e Aurora.1 PASS.
- `test-transfiguration-practice.mjs`: 5 exercícios/32 ações com morfismo gradual, restauração, salvamento e outro espécime inalterado. Laboratório 11 lotes e 21.874 tri (<25.000), versus 21.794 na base, medição da geometria NullEngine e **não** FPS físico. Sem alteração da lista de magias.
- `capture-refined-phase.mjs` e modos opcionais `AURORA_REFINED_PHASES=1` dos testes de lanternas Lumen, Motus ambiental (`AURORA_CASTLE_MAGIC_FOCUS=motus`) e Transfiguração (`AURORA_TRANSFIG_FIRST_ONLY=1`) executados posteriormente conforme os resultados abaixo. Capturam somente fases naturais de ações legítimas, com 1920×1080 internos, metadados de fase, posição e renderer. Não há capturas artificiais nem reivindicação de ganho de FPS.

## Prova Chromium real — retificação após inspeção visual
A primeira execução `7a3a878` passou funcionalmente em 3/3 cenários, mas as filigranas avançadas surgiam escuras demais nas capturas, e a primeira fase foi fotografada antes de o efeito atingir escala perceptível. **Não foi aprovada visualmente.** Todos os arquivos e logs foram preservados como `refined-vfx-*-attempt1-evidence` / `*-attempt1-browser.log`. No build corregido `eb6099a`, emissivo compartilhado passou a acompanhar a identidade cromática de cada feitiço (sem nova luz ou shader), as facetas da transformação foram elevadas em torno do espécime, e as capturas passaram a aguardar uma fase natural bem visível e enquadramento mais próximo. A mesma lógica, autorização, topology, três orbes e limites dos efeitos foram preservados.

**3/3 testes reais passaram novamente** no build final `eb6099a` (base original 93cdea1). Vite + manifesto offline: PASS, 62 recursos, 12.426.931 bytes; zero erros ou chamadas externas nos testes.
- Lumen: aula inicial real com Elowen, gesto errado rejeitado e gesto correto, caminhada e conjuração nas três lanternas, progressão legítima e recarga. Três fases capturadas em 1920×1080 internos.
- Motus: caminhada até placa ambiental, feitiço incompatível rejeitado, Motus aprendido move a placa física em 0,27 m até a marca, registro, reabertura, grimório/atlas e exportação; pesquisa, permissões e prática não alteradas. Impacto real 1920×1080 em terceira pessoa. A filigrana violeta agora distingue-se claramente do ambiente; no enquadramento muito próximo o protagonista ainda pode ocluir parte do alvo.
- Transfiguração: primeira aula real, 21 deslocamentos de joystick, objeto/modelo incompatível rejeitado, morfismo progressivo de madeira quadrado→círculo e retorno, pedra inalterada, recuperação e exportação sem desbloqueio de feitiço. Fase de deformação real 1920×1080, com facetas em torno da peça; a leitura artística do movimento do personagem pode continuar refinada em etapa futura.

Caminhos de evidência: `refined-vfx-lumen-evidence/lumen-{gather,release,response}.png`, `refined-vfx-motus-evidence/motus-impacto-real.png`, `refined-vfx-transfiguration-evidence/transfig-1-reshape-real.png`, arquivos JSON individuais e relatórios. Capturas obtidas no renderer do jogo através de ações reais, sem gerar imagem sintética ou editar o estado da missão.

| Cena/fase | Draw calls (média desde início) | Triângulos ativos | MiB gráficos estimados | Luzes ativas |
|---|---:|---:|---:|---:|
| Lumen preparação | 64 | 79.561 | 35,94 | 3 |
| Lumen liberação | 59 | 79.453 | 35,94 | 3 |
| Lumen resposta | 60 | 80.811 | 35,98 | 3 |
| Motus resposta | 77 | 100.526 | 38,96 | 3 |
| Transfiguração deformação | 70 | 59.520 | 33,88 | 3 |

Os gates observados de 150 draw calls, 105 MiB estimados e três luzes foram preservados em todas as provas. São medições do Chromium SwiftShader, não desempenho físico. Não medir FPS sustentado a partir da captura nativa isolada. As demais magias e transfigurações não são reivindicadas como visualmente aprovadas; não há deploy automático, e a aprovação artística do usuário continua necessária.
