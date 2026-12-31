# L8-CODEX-VIS-001 • Codex • parcial

- Branch `work/aurora-lote8-codex-visual`
- Base inicial do Dot `eb4501ca34c0e096c13668c8d25377a56115e92a`, auditoria consultada `e56f7f81986ee9b211ed614ca8dbee815cf8fbb4`.
- Implementação `058731a11d560ce71e677b7b97fc7ea5667bf436`. Candidato com teste `c5c8ee29ec6eaf63fe738569445442f9a4f0c7dd`.
- Arquivos em pilot/ — src/ui/corner-hud.js, src/ui/premium-hud.css, test-hud-vitals-browser.mjs, test-hud-map-spacing-browser.mjs.
- HUD com variação assinada durante 1,6 s, alerta textual e hachura até 25%. Sem mudanças em dano, cura, acesso, save ou campanha. Os botões Hoje e Salvar acompanham a altura do mapa. Fallback para navegadores sem CSS anchor não validado.

## Evidências

Pátio, x 0, z 0,2, dia 2 às 07h, câmera inicial, Chromium SwiftShader, toque emulado DPR 1. Dano diagnóstico de 80 em contexto descartável. [Antes](hud/antes20.png) • [Depois em paisagem](hud/hud-844.png) • [Retrato](hud/hud-390.png).

Em pilot/, com AURORA_CHROMIUM_PATH=/usr/bin/chromium e AURORA_PREVIEW_URL apontando para o build local, passaram `node test-hud-vitals-browser.mjs` (movimento reduzido, dano, cura) e `node test-hud-map-spacing-browser.mjs` (6 px livres em 844×390 e 390×844). Primeira comparação com CSS aplicado sobre build Vite e 404 de service worker antes de gerar manifesto.

Amostras de 3 s com 100 e 20 HP, respectivamente. Antes 5,22 e 3,56 FPS. Depois 3,91 e 5,89 FPS. RAF igual ao FPS nessas janelas, abaixo de 12. Carga concorrente de build. Sem conclusão de ganho. Percentis, draws, triângulos, MiB e luzes sem medição nesta fatia. Faltam aparelho físico, offline real, demais setores e câmeras. Sem merge ou deploy.

Atualizei a base para `1e8fd6012dd1111dc1d77b14e80640cfce30bc69` antes da entrega. O Dot alterou somente DOT.md e test-lote8-health-recovery-browser.mjs. O diff do código executável permaneceu idêntico. Teste isolado de vida repetido com sucesso.

Build completo por etapas. `npm run build` interrompido em test-exclusions por EPERM no spawnSync do sandbox. Retomado desde esse teste até o fim do script, sem omissões. Vite PASS, manifesto 0937d3c459ac3a11c31fdef7 (61 recursos, 11.761.671 bytes). Repetição de test-hud-map-spacing-browser.mjs no dist final c5c8ee29ec6e PASS, capturas atualizadas, sem erros no console ou pedidos externos.

## L8-CODEX-VIS-002 • Codex • parcial
Base 9aeb2521a64e2350faf744826d9de1ebd9bd24eb. Relevo 3D da entrada no pátio, sem interferir na campanha.

### L8-CODEX-VIS-002 • implementação e validação parcial

- Visual 0dd4917 e 8d91435. Pátio a 45° na clássica, luzes externas e internas recalibradas, portal com bandeiras, molduras de pedra e cobre, vitrais e almofadas de cedro. A primeira tentativa ocultou o vidro ao retirar faces. Correção validada no pátio com 59.775 triângulos estáticos e 25 chamadas da geometria do pátio. Duas luzes e 34,90 MiB na amostra, de 40 a 56 draws da cena.
- Movimento aditivo no rig do aluno durante parada, caminhada, mudança de direção e desnível. Respiração, postura e balanço do casaco usam os ossos existentes. O efeito é removido após o quadro. Pausa durante CastLume, poses exclusivas ou movimento reduzido. Nenhum novo clipe Blender. Não foram concluídas todas as ações de aula.
- Pregas de túnicas instanciadas, dobra e paleta das folhas, frisos nos livros, molduras e detalhes internos em quatro pinturas do atlas, frisos da escada e impulso de lançamento/resposta de magia. Não há comprovação individual dos 24 retratos nem dos seis fantasmas.
- PASS em test-diorama-motion, test-lote8-npc-art, test-lote8-magic-effects, test-enchanted-ambient, test-grand-staircase, test-potion-pour-rig, test-residence-pose e test-cast-presentation.
- [Pátio](visuais/run0.png) e [movimento](visuais/movimento.mp4), quadros nativos do canvas em 640×360 com zoom de inspeção, sem UI. Vídeo com 50 quadros a 15 fps de reprodução. [Pinturas](visuais/hall3.png) em câmera de inspeção.

### L8-CODEX-VIS-003 • interiores e passagem • parcial

Incorporei a correção de Transfiguração do Dot 09ba5fb como 2443d30. Terceira pessoa em dbb1a54, b867631. A tecla C continua alternando as vistas. A altura inicial do olho no Átrio caiu de 2,49 para 1,57 m para incluir a galeria e o vitral. A diagonal de 45° expunha cortes nas alas internas, por isso foi mantida apenas no exterior. O teste de setores revelou uma malha residual ao sair da perspectiva. Agora o módulo libera essa malha e respeita os interiores especiais ativos.

A envolvente acadêmica usa paredes e vãos da planta, frisos, lintéis, travessas, tetos, bandeiras no Salão e tramas de madeira na Biblioteca. Uma malha opcional em 11 setores, máximo 4.032 triângulos no ensaio. O subsolo mantém seu módulo próprio. Não confundir a validação de planta com validação artística individual. A malha de perspectiva é adicional às estatísticas estáticas do setor. O teste dos 52 recintos e rotas foi executado com NullEngine. Nenhum desbloqueio novo.

| Captura do canvas 960×540 | Draws | Luzes | MiB estimados | FPS informado | p50 / p95 / p99 em ms |
|---|---:|---:|---:|---:|---|
| [Átrio clássico, base](visuais/oldclassic.png) | 26 | 3 | 34,41 | 0,69 | 629 / 2151 / 2151 |
| [Átrio perto, base](visuais/oldnear.png) | 58 | 3 | 34,42 | 1,22 | 465 / 1626 / 2151 |
| [Átrio clássico, b867631](visuais/finalclassic.png) | 62 | 3 | 34,41 | 0,79 | 686 / 1596 / 1596 |
| [Átrio perto, b867631](visuais/finalnear.png) | 74 | 3 | 34,42 | 1,35 | 462 / 1292 / 1596 |
| [Caminhada, b867631](visuais/finalwalk.png) | 75 | 3 | 34,42 | 1,38 | 381 / 1596 / 1713 |
| [Acesso ao Grande Salão, dbb1a54](visuais/alanear.png) | 38 | 3 | 31,33 | 1,51 | 435 / 1378 / 2226 |

Átrio x=0 z=-47, ala x=0 z=-25. Chromium SwiftShader com escala 1 na captura. Os FPS e percentis vêm do histórico da telemetria, incluindo aquecimento e trocas de resolução. São amostras e não o protocolo contínuo por janelas. Metas de desempenho não comprovadas. Sem medição de iPhone. [Caminhada no Átrio](visuais/atrio.mp4) em 924fd10, 28 quadros de jogo renderizados a 640×360, reproduzidos a 12 fps. A velocidade do vídeo não mede desempenho.

Passagem física em 924fd10. Dobradiças, travessas e moldura acompanham ambos os pivôs com aceleração e frenagem graduais, preservando cinco malhas, bloqueio e descoberta. Testes test-portrait-passage e test-portrait-passage-browser PASS com toque, ida e volta física, fechamento, atlas, grimório, recarga e transferência de save. Evidências [fechada](visuais/portrait-closed.png), [aberta](visuais/portrait-open.png) e [no corredor](visuais/portrait-in-corridor.png), viewport 390×844 com escala do motor 0,9 no teste original. Sem atalhos narrativos adicionais.

PASS também em test-lote8-camera, test-lote8-camera-input, test-lote8-atrium-look-up, test-lote8-atrium-runtime, test-lote8-atrium-envelope, test-academic-vaults, test-academic-sectors, test-academic-detail, test-journey-integrity e test-lote8-campaign-integration.

### L8-CODEX-VIS-004 • administração e residências • parcial

Consultei a continuação do Dot e DOT.md antes de cada integração. Trouxe 5b927a0 (Poções 02, Defesa e Uma Voz na Galeria) em 3ae225d. Alterações gráficas em 5c3e218 e candidato 9f78191361427e35a7eac1d3ad1495d1a2da9d09, manifesto 002fd9b6b13fd96b013756f4. A atualização posterior d743fe5d1921447e7603e296657abb40e3fd5579 do Dot foi incorporada em fceaa0d1c983bc7f0a6ed529ba3dd373b0b56dd6. Os conflitos eram imports no início de main.js e reception.js, preservados os dois lados. Os testes de jogo abaixo identificam a revisão capturada. Nenhum push na continuação do Dot, merge em main, deploy ou gasto.

**Coordenadas para o Dot.** Novos anexos no térreo com |x| de 13,68 a 26,35 e z de −26 a −14. Entrada pelo vão lateral entre z −18,35 e −15,55. Diretoria no lado positivo, Secretaria no negativo. Pontos de teste x ±19,7 e z −17,7. Os registros continuam em (−7, −18,35) e (7, −18,35). O gabinete e a área de espera estendem fisicamente os locais de serviço. Nenhum ator, rotina ou objetivo foi transferido. Cobertura e corte superior no modelo do térreo. Não houve reconstrução do GLB da fachada exterior para essas dimensões.

A Secretaria tem balcão, arquivo, mesa e bancos. O gabinete recebeu biblioteca, mesa, assentos, artefato e vitrais. Sinais geométricos de livro e estrela. As três casas mantêm as verificações de autorização, com novos detalhes nas portas móveis, camas e luminárias. O primeiro ensaio atingiu 12.584 triângulos em uma ala. Otimização das faces inferiores e frisos resultou em 11.328 para Aurora, 10.578 para Brumafria e 10.856 para Raizalta por variante de ala. Aberturas e dispositivos de acesso continuam usando a lógica preexistente.

**Capturas em 1920 × 1080.** capture-administrative-comparison.mjs usa câmeras fixas de inspeção e posicionamento por fixture, sem interface. Revisões 924fd10 e 9f78191. Os testes com controles nativos estão na tabela seguinte.

| Antecâmara | Clássica | Orbital |
|---|---|---|
| Diretoria | [Antes](visuais/diretoria-classica-antes.png) · [Depois](visuais/diretoria-classica-novo.png) | [Antes](visuais/diretoria-orbital-antes.png) · [Depois](visuais/diretoria-orbital-novo.png) |
| Secretaria | [Antes](visuais/secretaria-classica-antes.png) · [Depois](visuais/secretaria-classica-novo.png) | [Antes](visuais/secretaria-orbital-antes.png) · [Depois](visuais/secretaria-orbital-novo.png) |

| Câmera de jogo em 9f78191 | Draws | Luzes | MiB | FPS | p50 / p95 / p99 em ms |
|---|---:|---:|---:|---:|---|
| [Gabinete clássico](visuais/gabineteclassic.png) | 54 | 3 | 32,73 | 0,38 | 1357 / 4026 / 4026 |
| [Gabinete perto](visuais/gabinetenear.png) | 82 | 3 | 32,73 | 0,34 | 2734 / 4642 / 5445 |
| [Secretaria clássica](visuais/atendimentoclassic.png) | 20 | 3 | 32,73 | 0,80 | 353 / 1294 / 1294 |
| [Secretaria perto](visuais/atendimentonear.png) | 69 | 3 | 32,73 | 0,78 | 742 / 2662 / 4009 |

Chromium local em SwiftShader, 1920 × 1080 internos verificados. Amostras simultâneas a outras verificações, sem equivalência com hardware físico. Gates de recursos atendidos nas amostras, desempenho insuficiente. Testes de navegador com AURORA_TEST_URL e AURORA_CHROMIUM em pilot/. test-administrative-wings-browser.mjs restaurou as duas posições, alternou C, caminhou e retornou à clássica. test-admin-registration-browser.mjs usou fixture pós-cerimônia, posicionou o aluno nos cinco pontos e acionou as interações reais, incluindo Lumen, com registro 5 preservado na recarga. Não constitui um percurso contínuo da campanha desde o início.

PASS em test-administrative-wings, test-gallery-expansion (33.567 posições antigas livres), test-ground-floor, test-house-portals, test-house-residence, test-residence-wings, test-residence-annexes, test-automatic-doors e test-atlas-cartography. No desenvolvimento, corrigi uma sonda que parava sobre o pedestal e distingui o limite amplo do save da verificação de colisão ao restaurar. A primeira captura também revelou painéis baixos atravessando os vãos, retirados em 9f78191.

[Inventário visual](INVENTARIO-VISUAL.md) gerado com node audit-visual-spaces.mjs em pilot/. 177 itens de referência e dois anexos. As conexões novas do Dot ligam zonas existentes. Ainda faltam auditoria de jogo por item, fachada integral, personalização de todas as áreas, animações específicas de aula, validação em dispositivo físico e desempenho. As alterações desta rodada são de Babylon.js, sem exportação Blender.

Build Vite integrado fceaa0d PASS. Manifesto offline 33fee15ea7ad3813572c2b94, 61 recursos, 11.830.114 bytes. PASS após atualização do Dot em test-exterior-circuit, test-patrol-mission, test-potion-identify, test-castle-magic, test-administrative-wings, test-house-portals, test-gallery-expansion, test-portrait-passage e test-journey-integrity. O inventário regenerado foi idêntico. Não executei a suíte completa nem repeti todos os testes de navegador neste último SHA.

## VIS-005 a VIS-008 · revisão 0e9cc38

- 995ce21 inclui Dot 1f670ae. 4841cdf e c057e26 ajustam câmera, anexos, fachadas, trajes, gestos e interiores. Build completo c057e26 aprovado, manifesto 0be282a33d3bf9cc5d54a80e. Testes Chromium de matrícula, anexos, câmera, escadaria, residências e exterior passaram. Falhas por timeout em PWA, magia, circuito e smoke. Execução interrompida após sete etapas do fluxo CI. Sem aprovação.
- Em SwiftShader a 1920×1080, nas janelas de três segundos da Diretoria e Secretaria, base 995ce21 com 0,33/0,64 FPS e 1/2 RAF, revisão c057e26 com 0,66/0,33 FPS e 2/1 RAF. Retrato 390×844 de 1,32 FPS e 4 RAF para 1,99 e 6. Todas reprovadas. Carga concorrente de build impede atribuir diferenças à arte. Sem aferição física. Amostras brutas e tentativas anteriores em /workspace/validacao.
- 465231d e 2b5200a integram até Dot 0c15d7e. 3e6ff23 inclui scripts/defense-cast.py e src/defense-* com elenco experimental, HUD e efeitos. Somente a resposta dos aparelhos de aula e o despertar estão ligados ao jogo. Elenco e HUD isolados, sem regras ou novos poderes. Testes de estúdio, práticas de Defesa, inscrições, astronomia, cooperação e observação passaram.
- da7e28f e 302429b incluem src/academic-fanlights.js, academic-vaults.js, academic-sectors.js e training-fittings.js. Inventário regenerado com 179 itens físicos e de circulação. Conclave futuro. O dado de 400 áreas ainda carece de identificação por ID. Testes dos setores e das abóbadas passaram.
- Capturas nativas no Pátio de Treinamento nas duas câmeras, posição (-12,15, -21,8), 995ce21 e 71339c0. Corrigida referência de resolução no verificador 0e9cc38. Após a mudança, 36 draws médios, 35.114 triângulos ativos, 31,31 MiB estimados e três luzes. Reproduzir com capture-training.mjs. Vídeos do Átrio e Diretoria usam quadros reais reproduzidos a 8 fps, sem valor de benchmark.
- Consultados DOT.md e CRIATURAS_HANDOFF.md em ac44ba0. CODEX.md só existe na visual. Dot já corrigiu Pirilampo-real. Não substituir suas criaturas ou lógica. Sem deploy. Próxima fatia em garden-reserve-plan.js e garden-reserve-render.js, preservar centro e lago, testar extensão lateral e validar com Dot antes da integração.

## VIS-009/010 · 9be621f7cc79daf43fe4a746ebbd728a8fd20541
Pátio oeste +10 m e quatro bancadas. Reserva lateral em garden-reserve-*, reserve-wings.js e data/world.json. Mesma permissão, quatro pontos de observação. Inventário 181. Grade de 20 cm em −43,4 ≤ z < −29,3 com 232,72 → 588,16 m². Testes focados e npm run build PASS, be99cdba0f055995c2c824c1, 61 recursos. Base funcional 0c15d7e. Dot deve conciliar com ac44ba0 ou posterior, preservar Pirilampo e validar transições de LOD, Atlas, salvamento e desempenho. Sem aprovação ou deploy.

## VIS-011 · 442dd32d423670e4aa2584c77d185493a743194d
src/scales, academic-sectors e main. Entrada física no extremo norte do corredor do piso 4, condicionada ao acesso a Magia I. Revisões visuais sem recompensa. Sete estudos futuros fora do jogo. Testes scale-fundamental, scales, academic-sectors, academic-vaults e lote8-magic-intent PASS. Vite e manifesto 8a429c3b1f8e9a9f0955ddaa PASS. Dot deve validar galeria, foco de interação, gestos e percurso após conciliar main.js e academic-sectors.js com a própria continuação. Não substituir suas implementações de criaturas e mesa de 71 lugares.

## VIS-012 · 71e4f6e265e3099230bea55eab530a78389afe9a
Rig e dez perfis em spell-motion, diorama-motion, main, cast-presentation e lote8-magic-effects. Testes de perfis, rig, apresentação e efeitos PASS após corrigir início do feixe. Vite + manifesto 3e553c174653bedbc538dd2c PASS. Conferir contato da mão e duração no gameplay integrado. Nenhuma mudança de dano, domínio ou luzes.

## VIS-013 · 2b1248473c5112cb8863144c67b07b396cee434a
scenic-ground.js, scales/kit e main. Teste em 23 setores PASS, até 4.404 triângulos no lote cenográfico sem colisão. Vite + manifesto 2be8ae0c0d23351160caa65e PASS. Dot deve verificar silhuetas, enquadramento, recorte do terreno, água e custo com rotação completa.

## VIS-014 · 6d20f7bd14ef8051f575364c8999f16747b9ae27
interior-canopies, house-residence, reception e main. Coberturas em terceira pessoa. Testes de nove configurações residenciais, alas, galerias e casas PASS. Vite + manifesto 7108d649d0b10aedd5b6e28c PASS. Dot deve conferir junções, câmera e desempenho.

## VIS-015 · e11623f39f86d4f0b6ffee0e264e3df65d593d7d
vault-coves e academic-vaults. Teste de geometria PASS em 11 setores, máximo 5.690 triângulos na malha de cobertura. Vite + manifesto d0f814eddbe69730f713d93e PASS. Conferir juntas e custo. Dot 460e871 consultado, integração pendente.

## VIS-016 · 799f4bf43c1c08b8b0d14e44645060cdd7f5f24c
study-objects, academic-sectors, reserve-wings, scales/kit e audit-objects. Inventário parcial de adições decorativas em objetos-VIS-016.json (480 no jogo, 456 em projetos). Primeira distribuição excedeu 25 mil triângulos nos pisos 2/4/6. Após limitar prateleiras, academic-detail, academic-sectors, scales, scale-fundamental e reserve-wings PASS. Vite + manifesto 3ff50e2c68fec300f5c46e12 PASS. ZIP cumulativo para revisão local. Pendentes interações, meta por área, integração e gates de gameplay.

## VIS-017 · 193a868fd27f4c2da380c9df0187bfae8024fc9e
court-collections, outdoor-districts, audit-objects e test-outdoor-districts. Artes +35 e Fundadores +44, dois pontos de leitura. Teste de rotas, permissões, saves e descarte PASS, 8.947/8.961 triângulos em sete lotes por pátio. Vite + manifesto 7a22c3370f8d6da7057e7ea2 PASS. ZIP para revisão visual sobre fed2cf7. Não inclui 5b32343 do Dot. Integrar preservando a validação do atlas do Dot e repetir CI e gates antes de Preview.

## VIS-018 · 856d906ecd949ceb3123e698a638afab3d73a2fc
d01bf57 integra Dot 5b32343 e VIS-017. surface-patina, greenhouse-garden, garden-reserve-render, forbidden-library e forbidden-relics. Folhagem, pedra, latão, detalhes do grimório e astrolábio. Testes locais forbidden-library, garden-reserve-lake, reserve-wings, outdoor-districts e player-profile PASS. Vite + manifesto 67bc922dc151ec93304713fe PASS. smoke-test espera o nome padrão Gabriel. Seis falhas de navegador no CI anterior, sem validação integral deste SHA. Ver MUSE-VIS-018.md. Sem deploy.

## VIS-019 · 955f44737a429be573c0277a7fd5daac9efe6549
Dot 7697947 e 5b32343 já ancestrais. creature-art, creature-encounter-world, corujal, lote8-book-trial, main e art/creatures. Quatro encontros e livro preservados, cinco GLBs animados sem novos encontros. Testes locais de arte, encontros, Corujal e livro PASS. Vite e 67 entradas do manifesto 1708a2b3815c4d9b78f2e189 PASS. CI 52778223400 iniciado, pendentes validação visual, desempenho e aprovações. Sem deploy. Ver MUSE-VIS-019.md.

## VIS-020 · 078571d166f3048f23729ffd55ff2df16c9bfdd9
Local, separado do candidato VIS-019. wardrobe-textile, school-population, lote8-npc-art. Sarja compartilhada por grupo e bordados no dorso. Testes de roupa, NPC, população, equipe de serviço e circulação PASS. Máximo 3.140 triângulos por corpo testado. Vite + manifesto a950a428499c02563c3ce6ba PASS. Pendente inspeção visual e desempenho. Reconciliar correções do Muse antes de enviar.

## VIS-021 · 0fc86f28e4bdc1493606ba7f2a3a69913f5924b1
Inclui fcd23a4 e Dot 7697947. Galerias acadêmicas, reserva, tecidos, NPCs, criaturas, guia manual. CI 1010 reproduzido no térreo e corrigido em gallery-expansion, reception e enchanted-ambient (duas penas com IDs próprios). Build Vite e ZIP íntegros, 67 entradas offline. Chromium passou pátio inicial sem orbe e galeria animada. Filtro de Astronomia e Caligrafia 06 passaram no diálogo Chromium/WebKit após aguardar persistência do erro. Suíte completa e desempenho pendentes. Sem deploy.

## VIS-022/023 · adb4adf0cadac67b5b55e8a72e10fe98eb66aa16
Base Muse fcd23a4 e Dot 7697947. UI de crônicas, aulas e grimório, rotas de aula, controle por toque, zoom, cortes acadêmicos, vitrais, arandelas, pinturas, inspeção de três relíquias. Testes adicionais em 640816d52061311a054cb6f2514104669a6b2732.
CI 1011 falhou em comentário de wardrobe-textile. Verificador passou após correção. npm run build local parou no corte distante. Corrigido e retestado com câmera próxima e distante. Pátio inicialmente acima de 60 mil triângulos, corrigido para 59.503 e 25 chamadas do pátio. Fachada, rotação móvel e descarte interior passaram no Chromium. Grimório em quatro formatos, campanha, biblioteca proibida, câmera e diálogos Astronomia/Caligrafia Chromium/WebKit passaram nos testes específicos. Vite + manifesto offline e ZIP local íntegro. Suíte integral e dispositivos físicos pendentes. Sem deploy. Confirmar demais seis artefatos com Dot.

### Integração Muse · e6e8cd01af4bf29c3dbf63a6f0dc2bad3b6a02e5
Inclui ce64829, pausa de renderização na aula e IDs únicos com guia manual preservado. Vite e ZIP íntegro, manifesto offline de 67 arquivos. Campanha, objetos encantados e WebKit passaram. No Chromium o envio simultâneo de pontos impediu ativar Conferir meu traço. Restaurado envio sequencial em lesson-test-actions.mjs, reteste Chromium aprovado com rota, opções neutras, oito aulas de Astronomia e Caligrafia 06. Sem mudança no bundle. Aguardando CI integral.

### VIS-024–026 · work/aurora-lote8-codex-presencial

- Base visual 478f320c1b08bf5fbff6ac013b22e2cb929d1e05. Dot remoto 7697947144cf9fc9456a0464c8f4e982b1ef1d15. Candidato local 53f1352 indisponível. Sem alterações em Santuário, Fundadores ou Transfiguração.
- Build 49fca498529c381dd9168684e3ea56f2d6d1dbcc. Inventário e teste de rota e02d0caf2a821c39bec4d2bca2964cb1ae562af2, sem mudanças no cliente. Arquivos por bloco em git diff --name-only 478f320..e02d0ca.
- main, classroom-desk, ui e lote8-campaign-ui vinculam agenda, grimório e missão à rota, professor e carteira. academic-sectors e runic-replicas adicionam uma estação com seis modelos alternáveis, três nomes provisórios. Sem liberar arquivo ou conceder relíquias.
- visual-rhythm-practice e visual-rhythm-continuation-lessons passam de 5 para 8 roteiros, 16 padrões e 89 ações. Ano 1 de 98 para 101/280 roteiros. audit-visual-spaces.mjs gera inventario-presencial.json. 183 itens espaciais sem nova sala, 53 recintos acadêmicos com portas em 12 setores. audit-objects parcial com 75 linhas e 1015 adições históricas, sem comprovação de duplicação geral.
- npm run build PASS, manifesto offline 67 entradas, aviso Vite de chunks acima de 500 kB. Testes Node de presença, réplicas, ritmo e aulas PASS. Chromium local PASS em Herbologia etapa 1, seis réplicas por toque e grimório em quatro resoluções após timeout inicial. Aula em 1920×1080 internos, 50 draws médios desde início, 34,72 MiB estimados e duas luzes. Amostra isolada.
- Pendente em test-visual-rhythm-browser após ajustar relógio do teste, timeout no deslocamento até a bancada após falar com Bellamy. Repetir em build isolado e verificar trajeto. Migrar testes legados que abrem aula pelo caderno. Sem suíte completa de navegador, gates finais, offline real ou hardware. Faltam 179 roteiros nesta base, reconciliação do Dot, avaliações, encerramento, ampliação artística e inventário de materiais. Sem deploy.

#### Reconciliação local · base Dot 178d27f + Codex 4bf6f311

- As linhas acima e `inventario-presencial.json` são o registro histórico **da branch original Codex**, não deste candidato. O inventário foi reexecutado na reconciliação: 183 entradas de inspeção, 12 setores acadêmicos, 111 roteiros de aula (108 anteriores + Música 06–08), 169 ainda ausentes. Não é auditoria visual nem prova de aula jogada.
- Conservam-se a autorização presencial via `lessonPresenceMode`/verificação real do docente, consulta/revisão no caderno, paginação, atlas, História/avaliação, Lumen e materiais Dot. Integram-se o próximo horário, sincronização de foco da missão, demonstração silenciosa, três roteiros de Música, seis réplicas didáticas sem autorizar acesso ou conceder relíquias.
- A carteira de campo Codex permanece fonte ainda não montada. O original fechava o diálogo (que libera o docente), retirava a verificação presencial anterior, e podia impedir a aula legítima se não houvesse espaço para uma carteira gerada. Antes de habilitá-la, exige-se uma sessão física segura/limpa, teste de sentar/levantar/retomar e verificação dos dez docentes em espaço livre ou mobiliário real.
- Testes unitários/NullEngine: catálogo 111, prática musical oito roteiros/16 padrões/89 ações com saves legados, seis réplicas, presença dez disciplinas, campanha, HUD e cartografia passaram localmente. O teste real de Música continua pendente pelo timeout informado pelo Codex; os demais gates browser, CI, hardware físico e deploy não foram executados nesta reconciliação. Sem alegar aprovação integral.

## Prova presencial de Música e encontros do Ano 1

Branch work/aurora-lote8-codex-prova sobre facbb47b6e383954dc3224d87ab379134d65b82d (#6). Comparação com #7 3bb45e051f7889546478a747073459ff0cdff6e0 — 586 arquivos diferentes. Dos 22 tocados pela #7 desde 478f320, 3 idênticos e 19 com diferenças. Nenhum ausente. Conciliar por comportamento em main.js, lesson-engine e visual-rhythm-practice. Preservada a autoridade da integração em lesson-presence. Cobertura estrutural 280 roteiros e 20 avaliações, sem novas aulas.

- f361bcdbc32145755ca42e39f519180a90ea18d3 — pilot/src/main.js aciona reação após persistência, diálogo e descoberta. cutscenes/year1-conversations.js enquadra colega, docente, visita residencial e baú, com saída pelo diálogo. visual-rhythm-practice.js, visual-rhythm-response.js e visual-rhythm-world.js dão pistas por operação e movimento à ficha tocada. Sem alteração de controles, permissões ou recompensas.
- 6d796b95e5faee69137f9709700131139e0939bb — somente test-visual-rhythm-browser.mjs, entrada física opcional. Timeout inicial na ficha de pausa. Após soltar, aluno a 0,527 m para alcance de 0,38. Teste agora mede após soltar e corrige pelo analógico dentro dos mesmos 45 s.
- PASS npm run build em f361bcdbc321, manifesto offline 81db52bff018df830ca8ac98, 83 arquivos. Aviso de chunks acima de 500 kB. PASS node test-*.mjs para visual-rhythm-response, visual-rhythm-practice, year1-conversation-shot (24 saídas em NullEngine), year1-encounters, year1-coverage, rhythm-semester-exam e rhythm-s2-semester-exam.
- PASS Chromium por toque em paisagem. Executar test-visual-rhythm-browser.mjs com uma variável AURORA_RHYTHM_CONTINUATION, AURORA_RHYTHM_NEW, AURORA_RHYTHM_S2 ou AURORA_RHYTHM_FINAL igual a 1 por vez. AURORA_RHYTHM_CAPTURE_ONE=1 e AURORA_RHYTHM_WALK_IN=1 a partir de 09. AURORA_NATIVE_SHOTS=1 em 04, 15 e 21. 04–08 em cópia Vite anterior ao ajuste final das cenas, início no Ateliê. 09–14 no Vite atualizado. 15–20 e 21–28 no dist f361bcdbc321. Histórico anterior preparado por bloco. Lucien Bellamy, prática física assistida por roteiro de teste, 50 erros recuperados, domínio, Grimório, recarga e exportação. 379 amostras, máximos 63 draws, 41,9 MiB estimados e 3 luzes. Ver musica-prova.json. Pose null, sentar e levantar sem prova.
- PASS test-year1-encounters-browser.mjs no dist com histórico preparado, Liora e Celestine, 4 deslocamentos, reload e exportação. Amostra emulada 3,09 FPS abaixo de 3,5, mediana 112,5 ms, p95 401,2 ms, 90 draws. Sem aprovação de desempenho. Falta revisar visualmente as cenas, visita e baú no navegador, capítulos e aulas restantes por disciplina. Preservadas cenas existentes de selo e desfecho. Dot mantém auditoria integrada e hardware. Sem merge ou publicação.

## Ateliê presencial e validação acadêmica

Branch work/aurora-lote8-codex-academico sobre a0d2c9bcb88074c31189dc9203d99ac2bfba4909. PRs 6 e 7 preservadas.

- e583a42691584fcebb03627d219db2eb5347e11b introduz banco fixo, fichas esmaltadas, diagramas por disciplina e agrupamento de materiais no piso 4 (11 para 9 lotes). Primeiro build falhou com 16.962 triângulos ante os 16.802 anteriores.
- 86dd30fa226839ec646ae46a4f5484f3e788fdc3 remove faces de contato ocultas no piso 7. Exigência estática agora 15.768, abóbadas 4.346. npm run build PASS, manifesto offline 29a2b542c8bc782b16d307da, 83 arquivos, aviso de chunks acima de 500 kB. Arquivos posteriores são testes e evidências.
- Conciliação por comportamento em pilot/src/main.js na abertura de scheduledLessonStart e liberação da presença. atelier-seat.js usa o rig existente sem alterar coordenadas lógicas. Em academic-sectors.js manter o colisor do banco e verificar com circulação nova do Dot. academic-density-art.js e visual-rhythm-world.js usam desenhos originais Aurora, sem assets externos. Não substituímos movimento, menus ou navegação.
- Chromium PASS em Música 01–28 com Lucien, 56 presenças sentadas, 418 amostras, erros recuperados, retorno, Grimório, reload e exportação. 04–08 em desenvolvimento antes do acabamento, 01–03 no Vite e 09–28 no dist de 86dd30f. Cada bloco prepara o histórico anterior. Banco sem bloqueio fora do alcance. WebKit e Chromium com perfil Android passaram interrupção, retomada e teclado no dist.
- Provas de Música S1 e S2 PASS 98/100 com histórico prévio preparado, em e583a42. Caligrafia 12–14 PASS com Elias na mesma versão. Magia 16 PASS em 86dd30f após rejeição real por força excessiva e nova tentativa por toque. Testes rhythm-touch.mjs e test-practice-challenge-actions.mjs preservam prazos, faixas e exigência de domínio.
- test-academic-proof.mjs verifica 280 roteiros, horários, 1.960 recusas e 20 escopos de prova. aulas-prova.tsv separa 32 aulas percorridas de 248 sem prova individual nesta rodada. Faltam outras 18 avaliações em navegador nesta rodada, oficinas, campanha contínua e importação.
- prova-academica contém logs, imagens nativas e metadados. Comparativo da etapa 15 em f361bcdbc321 e 86dd30fa2268. Encontros PASS funcional, mas 4 e 6 deslocamentos diferentes. FPS emulado 3,09 para 3,68, draws 90 para 87, mediana 112,5 para 178,5 ms e p95 401,2 para 764,7 ms. Desempenho não aprovado. Pendentes janelas oficiais, dispositivos físicos e demais áreas. Sem publicação.
