# ACADEMIA AURORA RPG — COMANDO MESTRE CONSOLIDADO DE IMERSÃO TOTAL
## Lotes 8 e 9 · 105 diretrizes + 52 fichas individuais de recintos + expansão externa
**Destinatário: Dot | especificação de produção | 29/12/2026**

Este documento consolida as 105 seções anteriormente formuladas, preservando sua intenção e transformando cada recinto do inventário real em uma especificação individual de direção artística, gameplay e engenharia. É um comando de implementação, não evidência de execução. Os nomes e IDs dos 52 recintos vêm de Inventario-52-recintos.csv, checkpoint anterior; medidas são dimensões brutas registradas, não pé-direito nem área útil. Antes de alterar qualquer sala, confronte com o mapa e o SHA de trabalho atual e preserve mudanças mais recentes. Propostas de cores, mobiliário, eventos, animação, geometria e budgets abaixo não são medições atuais ou aprovações automáticas.

Travas: R$ 0,00 de custo adicional; assets próprios/procedurais ou CC0 autorizados locais; não reproduzir ambientes, personagens, puzzles ou interface de franquias existentes. Preservar Babylon.js/Blender e workflow atual, protagonista fixo, origem familiar e três casas. Não criar comércio escolar, customização de dormitório, estações climáticas ou jogos de mesa. Não adicionar áudio, alterar configuração sonora ou usar serviço externo. Não modificar main ou produção, nem fazer deploy automático. Finalizar o Lote 7 conforme autorização existente sem misturar melhorias estéticas. Lote 8: Ano 1 e bases reutilizáveis; Lote 9: anos 2–8 e carreiras. Preservar roteiro executivo do Ano 1, 12 capítulos/60 missões, 40 aulas catalogadas (reconciliar com currículo anterior), 39 grupos de ações de regressão, e demais critérios de entrega anteriormente aprovados.

# I — Diretrizes consolidadas (1–105)

## 1. Objetivo geral
Construir RPG escolar monumental, tridimensional, explorável, habitado e encantado. Integrar aventura, aprendizado, mistério, convivência e exploração original. O mundo precisa ter propósito, não apenas ornamentação. Nunca copiar arquitetura reconhecível, personagens, níveis, puzzles, melodias ou interface de outra obra.
## 2. Organização dos lotes
Fechar Lote 7 sem ampliar escopo. No 8, aperfeiçoar recintos, sistemas do Ano 1 e infraestrutura; no 9, abrir progressivamente os anos/recintos restantes. Construir ou polir a representação selada quando necessário, sem implementar conteúdo futuro como se já fosse acessível.
## 3. Reconstrução artística das estufas
Criar volumes de vidro e metal, perfis estruturais, vegetação suspensa, luz difusa, bancadas, irrigação, canais e caminhos. Dar identidade às três estufas. Usar transparência simples, sem refração pesada, e culling de telhado com câmera interna.
## 4. Estufa de Ervas
Especializar em fundamentos, folhas, caules, raízes visíveis e fichas. Rega, identificação e transplante supervisionado somente se conteúdo autorizado. Bancadas à altura coerente e interação por aproximação.
## 5. Estufa de Coleções
Especializar em conservação e comparação de espécimes, vitrines abertas à observação, etiquetas, fichas e recipientes. Proibir coleta de raridades sem permissão.
## 6. Terceira estufa
Preservar os nomes do código: Estufa 1 · Botânica, Estufa 2 · Ervas, Estufa 3 · Coleções. A estufa de Botânica recebe formação introdutória e mudas; experimentação supervisionada somente se o currículo autorizar. Não criar quarta estufa para corrigir a numeração editorial.
## 7. Plantas encantadas
Animações contextuais de folhas, flores, raízes, brilho e resposta a cuidados e magias válidas. Instanciar vegetação; shader de vento simples, congelar fora de visibilidade, sem esqueleto individual por folha.
## 8. Sistema botânico
Catalogar espécies fictícias, aparência, local, característica observável e aplicação canônica. Registrar somente exemplares examinados. Conectar herbário à aula, à pesquisa, a Poções e ao trabalho profissional futuro.
## 9. Reserva botânica
Conectar jardins, pontes, estufas e setores de reserva progressivos, com sinalização e trilhas. Não transformar jardim existente em comprovação da reserva integral.
## 10. Floresta Encantada
Proposta Floresta dos Ecos, sujeita ao cânone; criar mosaico de setores de árvores antigas, riachos, clareiras, ruínas e habitats. Carregar apenas zona ativa e vizinhança leve. Não copiar floresta de jogo externo.
## 11. Progressão da floresta
Ano 1: bosque supervisionado proposto; 2: trilhas históricas; 3: botânica/criaturas; 4: fenômenos e mecanismos; 5: transformação; 6: cartografia; 7: estágios; 8: núcleo narrativo. Não liberar por calendário isolado, exigir competência, arco e autorização. Não anunciar terreno não construído como explorável.
## 12. Expedições acadêmicas
Preparação em aula, itens, responsável, rota física autorizada, observações, ação contextual, relatório e retorno. Reusar motor de missão. Não exigir deslocamento pago ou espera real.
## 13. Criaturas encantadas
Criar silhuetas originais, anatomia, habitat e comportamento coerentes: repouso, andar, alimentação, cautela, curiosidade e conforto. Não tratar todas como inimigos nem reproduzir criaturas de franquia.
## 14. Estudos de criaturas
Observar a distância, reconhecer sinais, catalogar, cuidar somente se autorizado. Responder ao desconforto recuando. NPC e criatura não podem bloquear corredor. Separar modelo didático de espécime vivo.
## 15. Fenômenos mágicos naturais
Plantas luminosas, pedras reativas, globos, inscrições e padrões de árvores com função contextual. Fazer efeito partir do objeto/protagonista e retornar ao estado seguro. Evitar partículas infinitas.
## 16. Código disciplinar
Diário consultável de circulação, horário, segurança, respeito e permissões. Exibir motivo de recusa antes da ação. A regra vale igualmente às casas.
## 17. Circulação noturna
Relógio fictício e ronda contextual; licenças de atividade específicas. Observação supervisionada de Elowen às 21h internas preservada. Alternativa de avançar horário sem espera real, sem creditar aulas.
## 18. Advertências
Somente por ação deliberada validada. Distinguir tentativa inválida, erro de controle e bug; não penalizar acessibilidade. Aviso, diálogo e chance de correção.
## 19. Detenções
Atividades educativas, supervisionadas, jogáveis: reordenar livros, limpar bancada virtual, cuidar de planta, revisar segurança ou restaurar peça permitida. Objetivo, ação, conclusão, registro, retomada. Sem humilhação, perda de progresso ou tempo real bloqueado.
## 20. Recuperação de confiança
Reincidência contextual e recuperação por conduta real. Não impedir história obrigatória permanentemente. Se o sistema não tiver regra aprovada, testar como proposta e não atribuir sanções automáticas.
## 21. Reputação acadêmica
Registrar competência, colaboração, responsabilidade e método por contexto; relação com professores e colegas pode variar. Não condensar valor do aluno em um único número nem duplicar afinidade.
## 22. Deveres de casa
Cada atividade: origem em aula dada, enunciado, objeto/local, prazo fictício flexível, ação, entrega, feedback, revisão e save. Usar IDs estáveis; conciliar com 60 missões, não inflar contagem.
## 23. Deveres de Magia
Treinar gesto, alvos seguros, precisão e controle de magias ensinadas. A ação deve alterar o alvo válido, não só botão.
## 24. Deveres de Poções
Identificar ingredientes fictícios, medidas abstratas, bancada e procedimento de segurança; ver resultado visual. Não usar receituários reais.
## 25. Deveres de Herbologia
Examinar espécies, comparar folhas, cuidar quando permitido, preencher ficha e herbário. Nunca registrar espécime não observado.
## 26. Deveres de Transfiguração
Identificar forma/matéria e alvo, comparar transformação autorizada e retornar ao estado original; onde o recinto futuro estiver fechado, usar estação introdutória autorizada sem abrir ala.
## 27. Deveres de História
Comparar fontes e testemunhos, ordenar cronologia documentada, registrar divergência e hipótese, pesquisar acervo permitido.
## 28. Deveres de Astronomia
Orientação celeste e constelações originais, carta e observação supervisionada. Instrumento avançado só quando liberado.
## 29. Deveres de Caligrafia Rúnica
Traçar, comparar, interpretar glifos próprios; alternativas de toque por nós. A leitura não concede proteção ou acesso universal.
## 30. Deveres de Música Arcana
Sequências de formas, pulsos visuais e correspondências, com alternativa sem exigência de tempo preciso. Nenhuma geração de áudio.
## 31. Deveres de Introdução às Criaturas
Fichas de comportamento, habitat, distância e resposta segura. Estação introdutória autorizada se observatório avançado ainda fechado.
## 32. Trabalhos em dupla
Colega NPC ajuda, gesto, diálogo e ações complementares; alternativa solo ou docente. Afinidade contextual sem bloquear obrigatório.
## 33. Projetos acadêmicos
Fundamentos nos anos iniciais, pesquisa aplicada nos intermediários, estágios e projeto final nos avançados. Entregas demonstráveis com objetos e ação.
## 34. Boletim escolar
Registro de competência prática, participação, avaliação, trabalho e recuperação. Avaliação parcial de fundamentos não equivale à anual. Preservar requisitos reconciliados.
## 35. Recuperação acadêmica
Feedback específico, refazer item ou prática, manter o já aprovado. Não reiniciar ano inteiro por erro isolado.
## 36. Monitoria
Monitores orientam novatos, identificam áreas e ajudam nas regras. Protagonista recebe responsabilidade apenas nos anos autorizados.
## 37. Pontuação das casas
Proposta de reconhecimento coletivo por mérito comprovado, colaboração e responsabilidade; três casas canônicas, sem privilégios irreversíveis. Eventos idempotentes e auditáveis.
## 38. Taça das casas
Cerimônia e resultado a partir das regras aprovadas, não manipulado arbitrariamente por roteiro. Se pontuação ainda não canônica, exigir decisão antes de ativar.
## 39. Clubes acadêmicos
Astronomia, Botânica, Investigação, Runas, Alquimia, Práticas Mágicas; originais. Reutilizar motores de aula/missão, obedecer licença; não abrir recinto avançado para título de clube.
## 40. Duelos supervisionados
Circuitos de controle, defesa, alvo e precisão em áreas legalmente liberadas. Arena de Duelos consta como Ano 2; não abrir no Ano 1 por este comando. Treino inicial no Pátio de Treinamento.
## 41. Torneios acadêmicos
Competições progressivas de controle, interpretação, mecanismos, botânica e pesquisa, critérios e resultados reais; sem comprar vantagem.
## 42. Desafios ambientais
Luz, foco, pequenos deslocamentos, símbolos, organização, restauração, comparação de registros. Cada puzzle original deve ter pista, feedback, reintento, solução acessível e persistência; não copiar puzzle existente.
## 43. Passagens secretas
Portas e mecanismos físicos com origem e retorno coerentes. Testar colisão fechada/aberta, autorização, save e travessia. Não usar teleporte para simular escada ou burlar acesso.
## 44. Objetos colecionáveis
Páginas, documentos, cartas, diagramas, herbários, artefatos originais. Identificador e contexto únicos; não contar duplicatas ou centenas de brindes vazios.
## 45. Relíquias e artefatos
História, forma, estado, reação e uso permitido. Examinar, catalogar e restaurar em estação aprovada; não ativar relíquia desconhecida por mera coleta.
## 46. Enfermaria
Camas, biombos e atendimento contextual; recuperação narrativa sem espera real. Não simular medicina real nem punir jogador por falha técnica.
## 47. Cozinha e Grande Salão
Refeições, convivência, equipe de cozinha, bancos e eventos. Gestos compartilhados, objetos em instâncias e poucos personagens próximos. Sem comércio escolar.
## 48. Correspondências familiares
Cartas relacionadas à matrícula, estudo e descobertas reais; origem familiar preservada. Não inventar segredos da família sem aprovação. Estado de lida/respondida.
## 49. Corujal funcional
Receber, consultar, responder conforme sistema aprovado; três níveis físicos e quatro corujas existentes preservados. Separar entrega real do voo decorativo; save de piso e carta.
## 50. Professores presentes
Rotinas lógicas e pontos de aula/atendimento; diálogos coerentes com disciplina e progresso. NPC localizável ou próximo horário interno explícito.
## 51. Estudantes com rotinas
Aulas, leitura, refeições, circulação, convivência; agentes distantes representados por agenda barata. Renderizar somente próximos/visíveis e evitar congestionamento.
## 52. Relações sociais
Memória de ações, agradecimento, discordância, ajuda e despedida. Não conceder amizade máxima em um toque. Escolhas persistentes com caminhos alternativos.
## 53. Fantasmas
Seis previstos com identidade e relatos canônicos. Preservar Guardião Aurora; não confundir com retrato. Transparência econômica e no máximo efeitos locais necessários.
## 54. Retratos encantados
Olhar/girar cabeça, reconhecer acontecimentos, relatar lembrança não infalível e indicar passagem se autorizado. Não transformar toda moldura em pista.
## 55. Torre do Relógio
Mecanismos, pêndulo, escadas, galerias e contexto original; Odran Bellaforte único, Q24 e comportamento canônico preservados, sem antecipar arco futuro.
## 56. Grande Átrio dos Oito Níveis
Estrutura vertical compartilhada monumental, escadas e galerias fisicamente conectadas. Níveis distantes LOD e silhuetas; nível ativo detalhado. Portas futuras seladas.
## 57. Espaços secretos e interditados
Exibir existência por porta, placa e arquitetura, sem revelar resposta ou conteúdo futuro. Testar colisões, magia, save e câmera contra bypass.
## 58. Atividades livres
Ler, sentar, repousar, dialogar, observar, praticar e consultar. Sem energia artificial, espera real, comércio ou personalização de dormitórios.
## 59. Acontecimentos espontâneos
Microeventos por proximidade e horário interno, cooldown e flags únicas. Não iniciar cutscene involuntária a cada passagem; prioridade ao controle.
## 60. Enciclopédia
Grimório com plantas, criaturas, NPCs, fantasmas, retratos, magias, runas, artefatos, história, recintos e mistérios. Apenas fatos legitimamente descobertos.
## 61. Progressão anual
Cada ano amplia competências, responsabilidade, setores e escolhas. Aulas anteriores continuam relevantes. Abertura por arco e domínio, não só data.
## 62. Vida profissional
Dez carreiras previstas, especialização, estágio e aplicação real; no Ano 1 apenas preparação narrativa, sem emprego antes da formatura.
## 63. Cinematografia
Planos curtos dentro do motor, alvo/efeito/reação, pulável com estado seguro; preservar controles e câmera inicial. Sem vídeos pesados ou áudio novo.
## 64. Otimização de estufas e floresta
Instância de folhas e árvores, atlas, LOD e culling por setor; reduzir sobreposição transparente, sombras e partículas. Manter silhuetas e vegetação detalhadas perto.
## 65. Otimização de personagens
Skeleton compartilhado, animações reaproveitadas, atualização distante reduzida, pool. Separar lógica e render. Não simular todos os habitantes.
## 66. Otimização de interações
Índice espacial, ativação por proximidade e eventos; não percorrer todo inventário do mundo por frame. Separar mesh decorativa de collider/ator lógico.
## 67. Salvamento
Preservar autosave/manual/exportação/importação e migrar estado: agenda, deveres, sanções, relações, cartas, competências, altura, permissões, selos. Recompensa única, rollback ao último estado válido.
## 68. Acessibilidade
Alvos de toque legíveis, alternativa para gesto preciso, tempo tolerante, orientação retrato/paisagem, safe areas e cancelamento. Erro de toque não é infração.
## 69. Critérios de entrega
Provar ação, resultado, persistência, falha/retry, permissões, captura e telemetria. Não contar NPC parado como vida, planta como estufa operacional, texto como dever nem contador como disciplina implementada.
## 70. Ordem de imersão
Executar primeiro o Ano 1 e bases reutilizáveis, depois expansão dos outros anos. Sem ampliar Lote 7, custo ou deploy. Consolidar com 71–105 e fichas 106–157.
## 71. Proibição de repetição arquitetônica
Não copiar a mesma sala retangular mudando tapete e quadro. Compartilhar peças modulares, variar composição, ritmo, alturas sugeridas, layout, materiais e foco.
## 72. Personalidade individual
Cada recinto: planta, escala, volumetria, paleta, iluminação, mobiliário, equipamento, ornamento, animação, interação, finalidade, desempenho e permissão.
## 73. Reconhecimento imediato
Comparar capturas sem texto/HUD/placa, mesma escala e câmera. Se duas disciplinas não se distinguem pelo ambiente, revisar forma, material, mobiliário e ação.
## 74. Inventário dos 52
Conferir IDs, dimensões, setor, andar, ano e acessos. 52 recintos não são 52 disciplinas. Estufas, exterior, Corujal, residências e átrio são complementares, sem inflar denominador.
## 75. Magia teórica
Pedra, azul e dourado, inscrições, mesas e demonstração. A Sala de Magia I precisa comunicar fundamentos e segurança, sem reproduzir academia externa.
## 76. Magia prática
Plataformas, alvos e objetos reativos; espaço desimpedido, gesto e resultado, não misturar sala de demonstração e prática como cópias.
## 77. Poções
Laboratório com cobre, vidro, armários e bancadas específicas; instrumentos, medidas fictícias e segurança. Diferenciar Poções de Alquimia avançada.
## 78. Caldeirões
Mistura, mudança de cor, bolhas limitadas e nível simbólico por estado de exercício; shader simples, sem fluido real, efeito interrompível.
## 79. Transfiguração
Mármore, violeta e volumes geométricos; ferramentas e bancada de forma/matéria, clara distinção de Magia inicial.
## 80. Transformação
Morph ou interpolação compatível, transição material, colisão e confirmação no estado final. Retorno reversível. Não trocar mesh instantaneamente como padrão.
## 81. História
Mapas próprios, documentos e relíquias, mobiliário histórico. Inventário tem Arquivo Histórico, não sala separada de História; Ano 1 usa espaços autorizados de estudo e Biblioteca conforme roteiro.
## 82. Arquivos
Catalogação, gavetas, vitrines, mesa de consulta e restrição distinta de biblioteca livre. Páginas verdadeiras, sem expor documentos futuros.
## 83. Caligrafia Rúnica
Ateliê de Runas e Artes com placas, mesas inclinadas, ferramentas, pergaminhos e padrões visuais. Traçado por toque ou alternativa.
## 84. Aplicação rúnica
Comparar glifo, contexto e propriedade; efeito local em placa, não autorização de portas. Preservar dez runas canônicas.
## 85. Astronomia teórica
Carta original, globos e referência celeste; distinguir observatório, cartografia e câmara de instrumentos.
## 86. Observatórios
Telescópio articulado, mecanismo celeste e plataformas seguras. Visualização econômica do céu sem render target pesado.
## 87. Estufas
Especializar as três conforme seções 3–8 e anexo externo. Não duplicar planta/vegetação indiscriminadamente.
## 88. Estudo botânico interno
Se previsto pelo mapa, estações de observação, fichas e conservação; não inventar uma sala adicional dentro dos 52.
## 89. Música Arcana
Ressonância visual, cristais, sequências e dispositivos reativos sem áudio. Recintos próprios pertencem a Ano 2; preservar estações introdutórias legítimas.
## 90. Criaturas
Habitat e área de observação, cuidado e fichas; recinto específico de Ano 2 selado, Ano 1 usa atividade didática autorizada.
## 91. Defesa
Barreiras didáticas, alvos, procedimentos, precisão. Distinguir teoria, treino, circuito e arena; preservar anos.
## 92. Salas avançadas
Instrumentos e aplicação mais complexos, não apenas escala maior. Não abrir antecipadamente, nem declarar conteúdo futuro jogável.
## 93. Professores
Objetos de especialidade, presença e gestos canônicos. Evitar inventar nome, função, posse de artefato ou passado.
## 94. Mobiliário
Kits próprios por função: bancada de Poções, mesa de transfiguração, placa/ateliê, estação celeste, bancada botânica, instrumento visual, habitat.
## 95. Arquitetura
Abóbadas, arcos, colunas, cúpulas, vitrais, mezaninos, painéis, cantaria e pisos conforme função. Usar recortes de câmera e preservar collider. Não alterar volume externo sem cotejar masterplan.
## 96. Iluminação
Paletas e atmosfera por sala; três luzes ambientais compartilhadas, até duas temporárias exclusivas de feitiço condicionadas a testes. Emissivos, luz pré-calculada, vertex color; sem luz individual por vela.
## 97. Encantamento ambiental
Livros, placas, instrumentos, plantas, cristais e mecanismos com animação local acionada por contexto. Desativar fora de câmera e não conceder progressão decorativa.
## 98. Aulas contextualizadas
Interação física com ferramenta, alvo e resultado; caldeirão, telescópio, manuscrito e glifo não podem usar prática idêntica disfarçada. Preservar oito etapas e ações existentes.
## 99. Deveres no mundo
Pesquisa, prática, entrega e feedback nos recintos apropriados, sem interface substituir todo o jogo. Rota legítima e save de progresso.
## 100. Cinematografia de primeira visita
Plano breve, pulável, mostra volume, instrumento e atividade. Controle retorna com câmera estável, sem repetição a cada entrada; não remover acesso por sair da cena.
## 101. Diversidade modular
Reutilizar atlas, materiais e malhas com composição, escala, cores e acessórios distintos. Não duplicar textura/mesh para pequena variação. Instâncias e batches sem perder atores interativos.
## 102. Orçamento por recinto
Medir triângulos, draw calls, materiais, texturas, recursos estimados, luzes, NPCs, partículas e frame time. Incluir corredor, vizinhos visíveis e pico de transição; não somar metas individuais como franquia.
## 103. Auditoria comparativa
52 fichas e capturas por recinto autorizado, com mesmo enquadramento; selados: inspeção de build isolado rotulada, sem fingir acesso de jogador. Registrar arquitetura, interação, estado e evidência.
## 104. Qualidade 0–5
0 ausente, 1 especificado, 2 parcial, 3 jogável, 4 refinado, 5 refinado/testado/aprovado. Avaliar arquitetura, identidade, luz, objetos, animação, interação, narrativa e performance; nenhuma nota 5 sem evidência.
## 105. Ordem de especialização
Consolidar estas 105 diretrizes com as 52 fichas seguintes e anexos. Lote 8: recintos necessários ao Ano 1 e visual legítimo das áreas seladas; Lote 9: desbloqueios e funcionalidades avançadas. Preservar roteiro, permissões, R$0, controle iPhone e gates. Não tocar no Lote 7 nem autorizar deploy.

# II — Contrato técnico das fichas individuais

Cada ficha possui dados do inventário e proposta de produção. M/O/S representam acesso na fixture de matrícula, orientação e primeiro selo do checkpoint do inventário; não são permissões universais. Ano no inventário é requisito mínimo de referência, não substitui autorização. Recintos de Ano 1 fechados sob licença (Sala dos Professores, Escada de Manutenção, Patamar de Observação) continuam fechados. Câmara da Primeira Luz no subsolo aparece liberada apenas após primeiro selo na fixture; não confundir com cerimônia inicial da Bacia nem alterar o evento existente. O inventário não lista as estufas, nem sala independente de Herbologia/História; não criar duplicata para encaixar disciplinas. Aulas de Transfiguração, Criaturas e Música Arcana do Ano 1 devem utilizar estações introdutórias legitimamente mapeadas; salas específicas no inventário são Ano 2. Registrar a conciliação antes de movimentar aula.

**Perfis locais propostos, não medidos:** C (compacto: 12–25 mil triângulos estáticos visíveis, 8–18 draws locais); M (médio: 20–45 mil, 12–28 draws locais); G (grande: 40–85 mil, 20–45 draws locais); X (monumental: 55–110 mil, 25–55 draws locais). Valores são ponto de partida para modelagem, não teto global, nem garantia. Geometria/contagem inclui móveis e detalhes, não é orçamento adicional ao limite da cena. Medir total real com NPCs, VFX, corredor e teto/recortes; cumprir 150 draw calls e 105 MiB de recursos gráficos estimados já estabelecidos, com margem e comparação A/B; não confundir estimativa com RAM física. Se dois recintos visíveis excederem, culling/LOD e material compartilhado antes de degradar qualidade próxima.

**Arte e plataforma:** estilo diorama 3D estilizado, câmera 3/4 ortográfica ou perspectiva controlada conforme motor vigente, silhueta limpa, piso legível, materiais locais e detalhe pintado. Atlas compartilhados 512–2048 conforme necessidade medida; texturas pequenas para detalhes repetidos, mipmaps, compressão compatível testada em Safari e fallback local. Evitar 4K por sala; UI/texto legível renderizado em fonte/HTML local, nada de texto 3D minúsculo. LOD para grupos distantes, uso de meshes instanciadas, geometria de recorte de teto sem colisor extra. Propostas de cores hex em cada ficha são paletas, não novos brasões. Animações iniciam por evento, concluídas com estado lógico; manter alternativa por toque. 3 luzes ambientais compartilhadas; 4ª e 5ª somente temporárias de magia se aprovadas; fallback emissivo. Sem áudio/serviço pago/CDN.

**Escadas e câmera:** cada escada tem degraus legíveis, espelho, patamar, guarda-corpo, encontro real com piso e colisão estável (rampa invisível de navegação se adequada, degraus visuais e pés adaptados); subir/descer, virar, parar, recarregar em altura, retorno e câmera. Preservar dimensões de passagem e bounds existentes salvo alteração explícita validada. Não confundir parede visual de 1,5m do cutaway com pé-direito real. Pé-direito sugerido nas fichas é volumetria visual; validar contra estrutura externa e oclusão antes de construir.

**Aceite comum:** captura geral e gameplay, ator e objeto interativo distinguidos; entrada e retorno por percurso legítimo, bloqueio coerente, save e reentrada; ações válidas/erradas e recuperação, nenhum prêmio repetido; cena local comparada à referência anterior, teste em retrato/paisagem, WebKit e Safari físico separado. Provar presença de NPC contextual e não só malha estática. Cada ficha indica prova específica adicional. No selo futuro, testar bloqueio em jornada normal e usar fixture isolada apenas para validar construção, com identificação.


# Índice dos 52 recintos reais

| Seção | Recinto | Andar | Ano mínimo | M/O/S |
|---:|---|---:|---:|---|
| 106 | Orientação Acadêmica | 2 | 1 | Sim/Sim/Sim |
| 107 | Sala dos Professores | 2 | 1 | Não/Não/Não |
| 108 | Enfermaria | 2 | 1 | Sim/Sim/Sim |
| 109 | Coordenação Acadêmica | 2 | 1 | Sim/Sim/Sim |
| 110 | Grande Salão e Refeitório | 2 | 1 | Sim/Sim/Sim |
| 111 | Sala de Defesa | 3 | 1 | Não/Sim/Sim |
| 112 | Sala de Defesa Teórica | 3 | 1 | Não/Sim/Sim |
| 113 | Pátio de Treinamento | 3 | 1 | Não/Sim/Sim |
| 114 | Circuito de Obstáculos | 3 | 2 | Não/Não/Não |
| 115 | Arena de Duelos | 3 | 2 | Não/Não/Não |
| 116 | Sala de Magia I | 4 | 1 | Não/Sim/Sim |
| 117 | Sala de Demonstrações | 4 | 1 | Não/Sim/Sim |
| 118 | Sala de Prática Supervisionada | 4 | 1 | Não/Sim/Sim |
| 119 | Sala de Magia II | 4 | 2 | Não/Não/Não |
| 120 | Sala de Encantamentos | 4 | 2 | Não/Não/Não |
| 121 | Sala de Transfiguração | 4 | 2 | Não/Não/Não |
| 122 | Laboratório de Poções | 5 | 1 | Não/Sim/Sim |
| 123 | Observatório de Criaturas | 5 | 2 | Não/Não/Não |
| 124 | Laboratório de Alquimia | 5 | 3 | Não/Não/Não |
| 125 | Sala de Minerais e Cristais | 5 | 3 | Não/Não/Não |
| 126 | Sala de Estudo Silencioso | 6 | 1 | Não/Sim/Sim |
| 127 | Arquivo Histórico | 6 | 2 | Não/Não/Não |
| 128 | Laboratório de Pesquisa em Grupo | 6 | 3 | Não/Não/Não |
| 129 | Acervo dos Selos Partidos | 6 | 8 | Não/Não/Não |
| 130 | Biblioteca Central | 6 | 1 | Não/Sim/Sim |
| 131 | Ateliê de Runas e Artes | 7 | 1 | Não/Sim/Sim |
| 132 | Sala de Música Arcana Visual | 7 | 2 | Não/Não/Não |
| 133 | Sala de Composição Visual | 7 | 2 | Não/Não/Não |
| 134 | Arquivo de Partituras Visuais | 7 | 2 | Não/Não/Não |
| 135 | Acesso à Torre Sul | 7 | 1 | Não/Sim/Sim |
| 136 | Sala de Cartografia Celeste | 8 | 2 | Não/Não/Não |
| 137 | Câmara de Instrumentos Astronômicos | 8 | 2 | Não/Não/Não |
| 138 | Sala de Cartografia de Rotas | 8 | 6 | Não/Não/Não |
| 139 | Observatório da Torre Norte | 8 | 1 | Não/Sim/Sim |
| 140 | Cozinha Central do Castelo | 0 | 1 | Não/Sim/Sim |
| 141 | Depósitos autorizados | 0 | 1 | Não/Sim/Sim |
| 142 | Passagem dos Contrafortes | 0 | 4 | Não/Não/Não |
| 143 | Estação de Portais Selados | 0 | 6 | Não/Não/Não |
| 144 | Câmara da Primeira Luz | 0 | 1 | Não/Não/Sim |
| 145 | Altar dos Oito Selos | 0 | 1 | Não/Não/Sim |
| 146 | Mezanino de leitura | 6 | 1 | Não/Sim/Sim |
| 147 | Vestíbulo do Relógio | 8 | 1 | Não/Sim/Sim |
| 148 | Escada de Manutenção | 8 | 1 | Não/Não/Não |
| 149 | Terraço do Relógio | 8 | 2 | Não/Não/Não |
| 150 | Cúpula Interna do Relógio | 8 | 8 | Não/Não/Não |
| 151 | Mirante dos Fundadores | 8 | 8 | Não/Não/Não |
| 152 | Base de Acesso | 8 | 1 | Não/Sim/Sim |
| 153 | Patamar de Observação | 8 | 1 | Não/Não/Não |
| 154 | Observatório Superior | 8 | 2 | Não/Não/Não |
| 155 | Base da Torre Sul | 7 | 1 | Não/Sim/Sim |
| 156 | Ateliê Visual | 7 | 2 | Não/Não/Não |
| 157 | Mirante Protegido | 7 | 2 | Não/Não/Não |

# Fichas 106–157 — direção artística, gameplay e iPhone


## 106. Orientação Acadêmica

**ID:** `orientacao_academica` · **Setor:** `academic-floor-2` · **Andar:** 2 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Sim/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Vestíbulo de orientação, duas alas de atendimento e ilha cartográfica baixa; entrada enxergando o mural, circulação central 2–3 m proposta, arcos e placas de setores.
- **Cores, materiais e iluminação:** #D8C5A0 #295264 #B8904D; cantaria clara, nogueira e latão, luz difusa quente no mural e no mapa, emissivo leve nos destinos.
- **Objetos e mobiliário:** Mapa tátil em relevo, mural de agenda, bancos, balcão, fichas de orientação e caixas de materiais.
- **Animações e respostas:** Página desliza, marcador do mapa muda, atendente aponta a rota, aluno acena; animações curtas por evento.
- **Interações e finalidade:** Consultar mural, confirmar rota, encontrar atendente, examinar material, sentar; desbloqueio apenas pela matrícula/orientação real.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Mapa em plano texturizado com pins reutilizáveis; bancos instanciados, apenas um ponto de diálogo ativo; teste da chegada e retorno do controle após mapa.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 107. Sala dos Professores

**ID:** `sala_dos_professores` · **Setor:** `academic-floor-2` · **Andar:** 2 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Acesso condicionado à autorização de um responsável.

- **Arquitetura, composição e circulação:** Sala reservada com mesa oval de reunião, nichos de trabalho e canto de leitura; porta de acesso restrita e antecâmara visual sem passagem falsa.
- **Cores, materiais e iluminação:** #48382D #465D58 #BCA16D; madeira escura, tecido verde discreto e luz de mesa simulada, clima de recolhimento.
- **Objetos e mobiliário:** Mesa oval, cadeiras, quadros de pauta, estantes de documentos privados, vasos e bandeja de correspondência.
- **Animações e respostas:** Professor folheia pauta, levanta e gesticula, porta abre somente por licença; papéis sem física solta.
- **Interações e finalidade:** Solicitar entrada a responsável, atendimento autorizado, consulta a pauta permitida; nunca inspecionar documentos privados ou entrar pela câmera.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Batches por estante, documentos ilegíveis de longe, LOD de cadeiras; testar recusa com save Ano 1 e atendimento por fixture autorizado sem conceder licença.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 108. Enfermaria

**ID:** `enfermaria` · **Setor:** `academic-floor-2` · **Andar:** 2 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Sim/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Enfermaria em duas fileiras laterais de camas e corredor livre até balcão; biombos curtos, pilares suaves, janela estilizada e zona de espera.
- **Cores, materiais e iluminação:** #E4DCC8 #829D90 #B69A67; pedra marfim, roupa de cama sálvia, iluminação ampla sem sombras duras.
- **Objetos e mobiliário:** Camas, biombos, mesa de registro, armário fechado, bancos, frascos fictícios identificados e bacia decorativa.
- **Animações e respostas:** Sentar, deitar/levantar, atendente consulta ficha, cortina desliza por tween; nenhuma simulação clínica.
- **Interações e finalidade:** Receber atendimento narrativo, repousar e obter orientação; nenhum tratamento real/tempo de espera obrigatório; ficha só do próprio jogador.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Instância de camas e tecido rígido; sem cloth simulation, biombos com cutaway; testar interação cama e retomada após save sem ficar preso.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 109. Coordenação Acadêmica

**ID:** `coordenacao_academica` · **Setor:** `academic-floor-2` · **Andar:** 2 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Sim/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Gabinete administrativo em eixo de fila, balcão de licença, estação de prova e mesa de entrega; armários atrás da área de atendimento.
- **Cores, materiais e iluminação:** #40586A #E0CBA4 #8B643D; pedra fria, madeira e selo âmbar de documento, luz de leitura por textura.
- **Objetos e mobiliário:** Livro de matrícula, fichas de licença, quadro de requisitos, mesa de avaliação, carimbos, arquivo fechado.
- **Animações e respostas:** Carimbo desce, livro abre, funcionário vira página, entrega documento e aponta falta.
- **Interações e finalidade:** Confirmar licença, entregar relatórios, avaliar fundamentos, consultar boletim parcial e anual distintos; recibo único e restrição efetiva.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Atlas de formulários, UI legível fora do modelo; só balcão ativo e NPC próximo. Testar permissão de subsolo, avaliação parcial e bloqueio de encerramento incompleto.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 110. Grande Salão e Refeitório

**ID:** `grande_salao_e_refeitorio` · **Setor:** `academic-floor-2` · **Andar:** 2 · **Ano de referência:** 1.

**Planta bruta registrada:** 40,8 × 54,0 m, 2203,2 m². **Fixture M/O/S:** Sim/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Nave de banquete longitudinal com arcadas, grandes janelas altas originais, três áreas de casa e mesa docente; conservar entrada larga, corredores entre mesas e patamar realmente acessível.
- **Cores, materiais e iluminação:** #263E4C #BA9251 #CDBDA1; cores oficiais das três casas em tecido, não alterar brasões. Contraste quente das mesas e frio das janelas por bake.
- **Objetos e mobiliário:** Mesas longas, bancos, copos, pratos, bandejas, brasões, púlpito cerimonial, candelabros emissivos, portas e escadas físicas.
- **Animações e respostas:** Sentar/levantar, servir gesto curto, erguer copo, professor se volta, bandeira por vértice, luz cerimonial em sequência.
- **Interações e finalidade:** Banquete, refeição, diálogos de casa, eventos escolares e boletim; reconhecer casa escolhida sem bloquear convívio público.
- **Otimização iPhone/iPad e aceite específico (perfil X proposto):** Instâncias de louça/mesa/banco, NPC próximos em pool, longe poses agrupadas, janelas bake; benchmark em banquete com maior fila e câmera panorâmica.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 111. Sala de Defesa

**ID:** `sala_de_defesa` · **Setor:** `academic-floor-3` · **Andar:** 3 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Sala prática de Defesa de planta em U, ilha central de demonstração, nichos de escudos didáticos e duas rotas laterais livres.
- **Cores, materiais e iluminação:** #263C4B #8D7654 #D5C8AE; ardósia e madeira resistente, luz concentrada no alvo sem spot real adicional.
- **Objetos e mobiliário:** Escudos de treino, placas de alvo, bancada docente, cavaletes, painel de regras, suportes de prática.
- **Animações e respostas:** Escudo responde a gesto válido com pulso leve, placa inclina, professor mostra parada/cancelamento.
- **Interações e finalidade:** Demonstrar seleção segura, identificar barreira, interromper prática; não conceder nova magia ou duelos antes do currículo.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Um pool de VFX + alvo articulado 1 eixo; materiais combinados, sem física rígida contínua; testar alvo errado, cancelamento e retorno.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 112. Sala de Defesa Teórica

**ID:** `sala_de_defesa_teorica` · **Setor:** `academic-floor-3` · **Andar:** 3 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Anfiteatro didático baixo em semicírculo, quadro grande e mesa com modelos seccionados; sem imitar área de duelo.
- **Cores, materiais e iluminação:** #4B5564 #C9B28C #966A4D; madeira média, cortina bordô discreta, luz homogênea para ler diagrama.
- **Objetos e mobiliário:** Diagramas de proteção, placas de comparação, pequenos modelos, bancos com acesso lateral, livros de instrução.
- **Animações e respostas:** Professor vira painel, aponta componentes, aluno escolhe placa, modelo acende região específica.
- **Interações e finalidade:** Classificar proteção, limite de autorização e efeito seguro, consultar notas; prova teórica distinta de treino.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Diagramas em atlas/UI, poucas malhas articuladas; bancos instanciados; validar distinção visual/funcional com sala anterior.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 113. Pátio de Treinamento

**ID:** `patio_de_treinamento` · **Setor:** `academic-floor-3` · **Andar:** 3 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Pátio de treinamento em piso de lajes largas, círculo marcado, quatro estações de alvos com faixa livre e arco de acesso; cobertura recortada se prevista.
- **Cores, materiais e iluminação:** #73857E #C2A36A #344C57; pedra fria, aro dourado, claridade difusa e destaque emissivo do alvo.
- **Objetos e mobiliário:** Bonecos de treino, pedras leves, discos de referência, marca Thal canônica, suporte de objetos.
- **Animações e respostas:** Boneco inclina e volta, peças percorrem trajetórias curtas, aro pulsa, alvo leve vibra.
- **Interações e finalidade:** Treinar Lumen, Ventus, Motus e demais magias aprendidas em alvo correto; revelar Thal só sob condições canônicas.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Instanciar bonecos e decal de círculo, pooling de feixes, colisão simplificada; testar oposição de alvos, Thal, e não entrar no circuito futuramente selado.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 114. Circuito de Obstáculos

**ID:** `circuito_de_obstaculos` · **Setor:** `academic-floor-3` · **Andar:** 3 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Circuito em zigue-zague amplo com duas faixas e ilha de descanso; obstáculos modulares de alturas diferentes, passagem alternativa acessível.
- **Cores, materiais e iluminação:** #6C6657 #44717A #DABB73; pedra áspera, madeira e marcadores amarelo suave, luz difusa.
- **Objetos e mobiliário:** Blocos de treino, plataformas de alinhamento, sinalizadores, painel de percurso, checkpoint.
- **Animações e respostas:** Bloco desloca via tween validado, sinal muda, plataforma encaixa no estado final.
- **Interações e finalidade:** Resolver sequência com controle e planejamento, retomar checkpoint, sem velocidade obrigatória; exclusivo Ano 2+ conforme licença.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Colliders simples, 1 obstáculo móvel ativo por vez, sem física pesada; testar bloqueio Ano 1, falha/retry, suspensão durante movimento.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 115. Arena de Duelos

**ID:** `arena_de_duelos` · **Setor:** `academic-floor-3` · **Andar:** 3 · **Ano de referência:** 2.

**Planta bruta registrada:** 40,8 × 18,0 m, 734,4 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Arena original elíptica dentro do salão largo; ringue central, corredor perimetral e bancos baixos de observação, sem plataforma de franquia.
- **Cores, materiais e iluminação:** #344658 #B08B56 #9B5453; piso mineral, faixas terracota, luz de ringue simulada por cor de vértice.
- **Objetos e mobiliário:** Círculo de treino, placas de limite, bonecos, marcador de resultado, bancos e entrada do supervisor.
- **Animações e respostas:** Início de rodada com marcador, resposta a defesa, gesto e reação, término e devolução de controle.
- **Interações e finalidade:** Duelos supervisionados e treino autorizado, regra de segurança, precisão e interrupção; sem combate obrigatório no Ano 1.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Pool limitado de projéteis, NPC espectador em poses agrupadas, ringue decal; testar 2 efeitos temporários, limites e interrupção sem contornar selo.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 116. Sala de Magia I

**ID:** `sala_de_magia_i` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Sala introdutória com arco de quadro, mesas em leque para demonstrador central e bancada acessível; faixa de movimento atrás.
- **Cores, materiais e iluminação:** #253C57 #E9D8B3 #C99C49; mármore claro com linhas azuis, latão fosco, quente no professor e frio nas bordas.
- **Objetos e mobiliário:** Lanternas de treino, placas de gesto, livro de fundamentos, bancadas de alvo e painel didático.
- **Animações e respostas:** Celestine demonstra preparo/gesto, lanterna acende, placa responde, aluno repete e retorna ao idle.
- **Interações e finalidade:** As dez aulas canônicas de Magia em sua cadeia, iniciando segurança e chegando a Clarus; iniciação Lumen não substitui aula formal.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Atlas de placas, meshes de lanterna instanciadas, apenas alvo ativo atualiza; testar progressão de 10 aulas, sem duplicação e distinção de Lumen/Clarus.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 117. Sala de Demonstrações

**ID:** `sala_de_demonstracoes` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Sala de demonstrações em leque largo, pedestal central octogonal original, nichos laterais de observação e rota para examinar alvo.
- **Cores, materiais e iluminação:** #344E62 #C9AB75 #E5DDD0; pedra clara, pedestal escuro e linhas luminosas suaves.
- **Objetos e mobiliário:** Prismas, placas, recipientes vazios, alvos por efeito, suportes para instrumentos, banco docente.
- **Animações e respostas:** Pedestal gira lentamente apenas durante apresentação, objeto reage, câmera aproxima e restaura.
- **Interações e finalidade:** Rever demonstrações de magias aprendidas, comparar antes/depois, selecionar efeito apropriado, sem creditar aula por assistir.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Troca de prop em pool, um pedestal renderizado, sem vídeo; testar pular cena e retomar input/estado.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 118. Sala de Prática Supervisionada

**ID:** `sala_de_pratica_supervisionada` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Oficina com quatro estações periféricas e corredor cruzado livre; sinais de segurança por piso e guarda de objetos.
- **Cores, materiais e iluminação:** #40545E #C5A269 #A6B2AE; pedra cinza, bancada nogueira, faixas de treino claras.
- **Objetos e mobiliário:** Alvos funcionais, recipiente, peça leve, placas de nitidez, Ignis canônica, instrumentos de revisão.
- **Animações e respostas:** Recipiente mostra nível abstrato, objeto desloca, feixe e glifo reagem, professor corrige gesto.
- **Interações e finalidade:** Executar exercícios reais de magias conhecidas, descobrir Ignis com Clarus e orientação; avaliação por estação, sem liberar fogo por runa.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Propriedades por material e 1–2 efeitos ativos; instanciar bancadas, usar collider AABB; testar Ignis, todos alvos e erro sem progresso.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 119. Sala de Magia II

**ID:** `sala_de_magia_ii` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Sala avançada de estudo em anel interrompido, prateleiras de instrumentos e plataforma de correspondências; mais sofisticação, não copiar I.
- **Cores, materiais e iluminação:** #23384B #8CAAB6 #B99561; pedra azul e metal envelhecido, luz suave de placas.
- **Objetos e mobiliário:** Instrumentos compatíveis com currículo Ano 2, placas de comparação, bancada de foco e registro.
- **Animações e respostas:** Instrumento ajusta, placas alinhadas ativam visual, professor demonstra controle avançado.
- **Interações e finalidade:** Aplicar magias de Ano 2 quando catálogo aprovado, comparar e validar alvo; não liberar pela visita.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Reusar kit de Magia I mas geometria central diferente, VFX no pool; validar bloqueio Ano 1 e futuro exercício em fixture.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 120. Sala de Encantamentos

**ID:** `sala_de_encantamentos` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Galeria de encantamentos com nichos em arco, bancada central alongada e objetos separados em suportes seguros.
- **Cores, materiais e iluminação:** #493D62 #D6B774 #E0D5C3; pedra creme, tecido violeta e latão, emissores pequenos em peças.
- **Objetos e mobiliário:** Objetos de encantamento originais, pedestais, placas de condição, ferramentas e registro.
- **Animações e respostas:** Objeto vibra/rotaciona em eixo curto, brilho de inscrição aumenta, retorna a repouso.
- **Interações e finalidade:** Inspecionar estado e aplicar encantamento autorizado do currículo futuro; não desbloquear por efeito decorativo.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Somente objeto selecionado anima, atlas de inscrições, sem física contínua; testar alvos proibidos e estado após recarga em fixture.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 121. Sala de Transfiguração

**ID:** `sala_de_transfiguracao` · **Setor:** `academic-floor-4` · **Andar:** 4 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Ateliê escultórico com bancadas radiais, pedestais de forma original visíveis, mesa de material e corredor externo.
- **Cores, materiais e iluminação:** #6A527F #E3D9D0 #9C7A52; mármore, madeira escura, metal bronze, luz difusa para ler contorno.
- **Objetos e mobiliário:** Volumes geométricos didáticos, placas de material, suportes, instrumentos de retorno, caderno.
- **Animações e respostas:** Morph reversível e transição material em 1–4 s proposta; colisor muda somente após confirmação.
- **Interações e finalidade:** Selecionar alvo, descrever forma, transformar quando ensinado, reverter e comparar; Área Ano 2, usar estação autorizada para introdução Ano 1.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Um morph ativo, vértices compatíveis e sprite leve de transição, sem duplicar modelos simultâneos distantes; testar reversão, interrupção e bloqueio.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 122. Laboratório de Poções

**ID:** `laboratorio_de_pocoes` · **Setor:** `academic-floor-5` · **Andar:** 5 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Laboratório em ilhas de duas bancadas e balcão frontal; nichos de frascos agora contrastam com mesas, corredor e circulação claros.
- **Cores, materiais e iluminação:** #37504A #A96D3C #E4CF9C; cobre, pedra verde-cinza, tampo claro e suportes escuros; calor âmbar em bake.
- **Objetos e mobiliário:** Caldeirões, frascos fictícios, instrumentos de medida, etiquetas, armário, Nym no ponto canônico.
- **Animações e respostas:** Tampa sobe, gesto mexe, líquido muda cor/nível por shader, bolhas limitadas, docente demonstra.
- **Interações e finalidade:** Identificar utensílio, selecionar medida abstrata, misturar somente segundo aula e registrar; Nym com Clarus e permissões reais.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Atlas de frascos instanciados, material líquido opaco/semitransparente simples, uma bancada animada por vez; testar contraste mesa, Nym e prática em iPhone.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 123. Observatório de Criaturas

**ID:** `observatorio_de_criaturas` · **Setor:** `academic-floor-5` · **Andar:** 5 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Recinto de observação com corredor protegido, três nichos de habitat didático, vidro apenas em faixas e mesa de fichas.
- **Cores, materiais e iluminação:** #667A58 #8B6246 #B3C9C5; madeira, pedra natural e sálvia, luz difusa sobre habitat.
- **Objetos e mobiliário:** Modelos de habitats, fichas de espécies, barreiras, comedouro fictício e visor simples; criatura original apenas conforme cânone.
- **Animações e respostas:** Criatura idle, olha/recuo breve; barreira e marcador de distância sem física pesada.
- **Interações e finalidade:** Observar sinais, escolher ação respeitosa, registrar sem aproximação indevida; Ano 2, não usar como rota do Ano 1.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Pool de criaturas, LOD e lógica distante congelada; transparência mínima; testar distância e recusa, não liberar habitat pelo painel.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 124. Laboratório de Alquimia

**ID:** `laboratorio_de_alquimia` · **Setor:** `academic-floor-5` · **Andar:** 5 · **Ano de referência:** 3.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Oficina alquímica avançada com bancada em L, torre de instrumentos e zona experimental isolada, distinta da sala de Poções.
- **Cores, materiais e iluminação:** #223B45 #9E693D #CCD5B8; bronze oxidado, ardósia, vidro fosco e luz de bancada por emissivo.
- **Objetos e mobiliário:** Aparelhos fictícios de separação, recipientes simbólicos, balança visual, suporte de componentes e ficha.
- **Animações e respostas:** Pistão desloca, válvula gira em tween, cor muda, sequência visual confirma estado.
- **Interações e finalidade:** Experimentos exclusivamente fictícios do Ano 3, diagnóstico de estabilidade e registro; não criar receita real.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Uma estação ativa, instâncias de tubos opacos, sem cenários de fluido/refração, mesh agrupada; teste de ordem e interrupção em fixture e bloqueio inicial.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 125. Sala de Minerais e Cristais

**ID:** `sala_de_minerais_e_cristais` · **Setor:** `academic-floor-5` · **Andar:** 5 · **Ano de referência:** 3.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Galeria mineralógica com vitrines baixas e mesa central de amostras, nichos de pedra aparente e corredor livre.
- **Cores, materiais e iluminação:** #59677A #9B805E #B7D4CD; basalto, bronze e cristal fosco, brilho suave sem luz própria.
- **Objetos e mobiliário:** Cristais facetados, amostras, lupa didática, suporte de comparação, etiquetas e caixas.
- **Animações e respostas:** Cristal gira somente examinado, padrão interno muda material, ficha abre.
- **Interações e finalidade:** Comparar forma/propriedade fictícia documentada, catalogar e separar evidência; não conceder poder por coleta.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Facetados low-poly, instâncias, emissivo sem refração; um objeto em destaque, nenhum bloom pesado; teste de exame e restrição Ano 3.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 126. Sala de Estudo Silencioso

**ID:** `sala_de_estudo_silencioso` · **Setor:** `academic-floor-6` · **Andar:** 6 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Sala silenciosa com cabines laterais individuais, mesa comum curta e corredor central; biombos/estantes baixas não ocultam ator.
- **Cores, materiais e iluminação:** #C2B597 #4F675A #594635; madeira clara, tecido oliva e luz de leitura simulada, atmosfera calma.
- **Objetos e mobiliário:** Índice de consulta, mesas, cadeiras, livros abertos/fechados, luminárias emissivas e relógio visual.
- **Animações e respostas:** Página vira, sentar/levantar, colega lê, índice se abre sem pan brusco.
- **Interações e finalidade:** História 02, consulta a índice em C06, revisão de fontes e deveres; não liberar arquivos restritos.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Atlas de livros, instanciar divisórias, uma página dinâmica; testar históriaConsulted e retorno após diálogo.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 127. Arquivo Histórico

**ID:** `arquivo_historico` · **Setor:** `academic-floor-6` · **Andar:** 6 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Arquivo em corredores curtos com gaveteiros numerados por código real e ampla mesa de catalogação; arco de acesso protegido.
- **Cores, materiais e iluminação:** #59483D #A08C6C #B8AD8D; madeira antiga e pedra quente, luz baixa porém legível.
- **Objetos e mobiliário:** Caixas, inventário, fichas, vitrines protegidas, manuscritos, equipamento de conservação fictício.
- **Animações e respostas:** Gaveta desliza, papel abre, responsável indica índice.
- **Interações e finalidade:** Acesso Ano 2, comparar documentação legítima, registrar procedência e lacunas; sem entregar documentos futuros.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Gavetas agrupadas, poucos objetos abertos, textura de lombadas; teste de consulta autorizada e porta selada no Ano 1.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 128. Laboratório de Pesquisa em Grupo

**ID:** `laboratorio_de_pesquisa_em_grupo` · **Setor:** `academic-floor-6` · **Andar:** 6 · **Ano de referência:** 3.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Projeto colaborativo em mesa poligonal central, estações laterais de consulta e espaço para docentes/duplas; corredores amplos.
- **Cores, materiais e iluminação:** #46616A #C6AC76 #DCD5BD; madeira natural, quadro escuro e luz uniforme.
- **Objetos e mobiliário:** Quadro de hipóteses, documentos compartilhados, fichas de papéis, suportes de instrumentos.
- **Animações e respostas:** Colegas apontam, alternam posição, placa de progresso local muda, professor revisa.
- **Interações e finalidade:** Trabalho em grupo de Ano 3, alternativa individual, evidência documentada e entrega; sem amizade obrigatória.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Pool de 2–4 NPC próximos proposto, poucos papéis móveis e mesa em batch; testar cancelamento/retorno e bloqueio.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 129. Acervo dos Selos Partidos

**ID:** `broken_seals_archive_section` · **Setor:** `academic-floor-6` · **Andar:** 6 · **Ano de referência:** 8.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Acervo protegido. Acesso público proibido; não há passagem disponível.

- **Arquitetura, composição e circulação:** Acervo lacrado com antecâmara e nichos protegidos, estantes em camadas e mesa de inspeção isolada; aparência antiga, sem spoiler.
- **Cores, materiais e iluminação:** #363344 #766B56 #AAA28C; pedra fria, ferro escuro, selo opaco e brilho mínimo.
- **Objetos e mobiliário:** Caixas seladas, catálogo com campos ocultos, suportes vazios de consulta, porta mecânica.
- **Animações e respostas:** Indicador de acesso permanece fechado no Ano 1; após autorização futura, abrir nicho e folhear original previsto.
- **Interações e finalidade:** Somente Ano 8 e condições canônicas; nenhuma descrição da trama futura não aprovada.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Mesh estática perto da porta e interior descarregado até autorização; zero VFX fora de contexto; testar que câmera/mapa não revelam conteúdo.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 130. Biblioteca Central

**ID:** `biblioteca_central` · **Setor:** `academic-floor-6` · **Andar:** 6 · **Ano de referência:** 1.

**Planta bruta registrada:** 40,8 × 54,0 m, 2203,2 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Biblioteca monumental de eixo central, estantes altas, mesas iluminadas, passagem real ao mezanino, pilares e arcos que deixam leitura da circulação; respeitar planta grande.
- **Cores, materiais e iluminação:** #624734 #315966 #C7A56B; nogueira, pedra creme, tapete azul-petróleo, luz quente de mesa e fria de janelas.
- **Objetos e mobiliário:** Estantes variadas, catálogos, mesas, livros examináveis, escada, corrimão, registro Sol, mapa de setores.
- **Animações e respostas:** Página vira, livro selecionado desliza, NPC lê ou anda, escada adaptada, uma pequena peça encantada reage.
- **Interações e finalidade:** Consultar livros e Sol sob autorização, comparar páginas, localizar índice e subir ao mezanino por rota legítima.
- **Otimização iPhone/iPad e aceite específico (perfil X proposto):** Instâncias de livros/lombadas via atlas, estantes distantes como planos/malhas LOD, culling por corredor e oclusão do teto; medir biblioteca+mezanino visível e testar C06.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 131. Ateliê de Runas e Artes

**ID:** `atelie_de_runas_e_artes` · **Setor:** `academic-floor-7` · **Andar:** 7 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Ateliê em quatro estações inclinadas com placas distintas, mesa do professor e corredor para prática de postura, nichos de pigmentos fictícios.
- **Cores, materiais e iluminação:** #364D5A #BD9858 #D5C6AA; pedra azul-cinza, couro e madeira, brilho dourado em sulcos.
- **Objetos e mobiliário:** Placas rúnicas, instrumentos de traço, pergaminhos, guia original, mesas inclinadas e quadro de glifos.
- **Animações e respostas:** Traço surge por segmento, pena se move, placa reage e professor aponta; alternativa de nós.
- **Interações e finalidade:** Elias: Postura e Traço, Ael, Vor, Nym, Thal; associar 10 sinais em C08 conforme conteúdo real; leitura não abre porta.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Geometry/atlas de glifos reutilizados, dyn texture pequena só alvo ativo ou segmentos mesh; testar traçado e orientação retrato.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 132. Sala de Música Arcana Visual

**ID:** `sala_de_musica_arcana_visual` · **Setor:** `academic-floor-7` · **Andar:** 7 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Sala de ressonância visual em anel segmentado, plataformas baixas e nichos de instrumentos; não confundir com ateliê rúnico.
- **Cores, materiais e iluminação:** #4B466D #96B5C3 #D2B675; violeta, cobre e vidro fosco, pulsos emissivos suaves sem flashes.
- **Objetos e mobiliário:** Cristais de padrão, instrumentos visuais originais, cartões de formas, plataforma de demonstração.
- **Animações e respostas:** Pulsos em sequência e mudança de cor/forma, gesto de acompanhamento, pausa e repetição.
- **Interações e finalidade:** Reproduzir padrões visuais no Ano 2 autorizado, sem tempo rígido e sem áudio; intro Ano 1 em estação permitida.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Material compartilhado com parâmetro emissivo e 1 sequência ativa, não usar luz por cristal; teste de resposta acessível e bloqueio.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 133. Sala de Composição Visual

**ID:** `sala_de_composicao_visual` · **Setor:** `academic-floor-7` · **Andar:** 7 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Sala de composição com longas mesas modulares, quadros de sequência e círculos pequenos separados, focada em elaborar padrão.
- **Cores, materiais e iluminação:** #655273 #D1B78B #AAC5B7; madeira clara, tecido violeta e placas discretas, luz uniforme.
- **Objetos e mobiliário:** Cartões, blocos geométricos, reservatórios de luz visual, painel de composição.
- **Animações e respostas:** Arrastar/selecionar peças, sequência anima ao validar, mostra erro por segmento.
- **Interações e finalidade:** Montar e testar composição inédita de acordo com currículo Ano 2; guardar versão aprovada.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Peças instanciadas, animação procedural curta, UI de seleção sem render target; teste de erro, retomar composição, sem liberar cedo.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 134. Arquivo de Partituras Visuais

**ID:** `arquivo_partituras_visuais` · **Setor:** `academic-floor-7` · **Andar:** 7 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Arquivo compacto de partituras visuais com gavetas largas, painéis horizontais e mesa de consulta; sem aparência de arquivo histórico genérico.
- **Cores, materiais e iluminação:** #6F5F76 #C4AD91 #E1D7CB; madeira fumê, tecido lilás e iluminação suave.
- **Objetos e mobiliário:** Folhas de sequências, pasta de cores/formas, gavetas, índice e mesa.
- **Animações e respostas:** Gaveta abre, folha desdobra, sequência visual demonstra apenas após ação.
- **Interações e finalidade:** Localizar padrões catalogados, comparar e registrar fonte visual, Ano 2; não tocar áudio.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Atlas de folhas e um painel dinâmico, sem mídia de vídeo; testar índice e filtro de licença.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 135. Acesso à Torre Sul

**ID:** `base_torre_sul` · **Setor:** `academic-floor-7` · **Andar:** 7 · **Ano de referência:** 1.

**Planta bruta registrada:** 40,8 × 18,0 m, 734,4 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Galeria de acesso larga à Torre Sul, eixo de caminhada com arcos sucessivos, patamar, sinalização e vistas recortadas; função de conexão, não sala de aula.
- **Cores, materiais e iluminação:** #52676A #C1A66E #B8C9C1; cantaria verde-cinza, latão, luz fria e sinal quente.
- **Objetos e mobiliário:** Corrimãos, placas, bancos de espera, coluna e marco de rota.
- **Animações e respostas:** Gestos de orientação, passos em patamar, portas liberam em estado confirmado.
- **Interações e finalidade:** Percorrer rota, consultar placa, sentar, pedir acesso adicional; não confundir com base menor da torre.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Batches de arcos, LOD de vista, sem carregar interior superior; teste de rota e sentido inverso, porta fechada.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 136. Sala de Cartografia Celeste

**ID:** `cartografia_celeste` · **Setor:** `academic-floor-8` · **Andar:** 8 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Cartografia celeste em planta de mesa circular larga e suportes de cartas laterais, com janela/recorte celestial e corredor.
- **Cores, materiais e iluminação:** #243E62 #8DAAC6 #CCB076; azul noturno, bronze e pergaminho, luz simulada da carta.
- **Objetos e mobiliário:** Globo celeste original, cartas, marcadores, régua fictícia e instrumentos de orientação.
- **Animações e respostas:** Mapa gira, marcador desliza e constelação se destaca; sem render de universo em tempo real.
- **Interações e finalidade:** Orientar e comparar cartas do Ano 2; identificar referências, registrar resultado.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Globo low-poly com atlas, estrelas por pontos/sprites, uma carta ativa; testar orientação e bloqueio de acesso inicial.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 137. Câmara de Instrumentos Astronômicos

**ID:** `camara_instrumentos` · **Setor:** `academic-floor-8` · **Andar:** 8 · **Ano de referência:** 2.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Câmara de instrumentos com balcões semicirculares, suportes de telescópio armazenados, bancada de ajuste e passagem central.
- **Cores, materiais e iluminação:** #344959 #AE8457 #D0D4D8; metal bronze, pedra fria, vidro fosco sem reflexo caro.
- **Objetos e mobiliário:** Orrery original, lentes didáticas, telescópios, engrenagens, medidas fictícias e suportes.
- **Animações e respostas:** Anéis giram em eixo, instrumento inclina, régua move, estado de calibração indica resultado.
- **Interações e finalidade:** Calibrar, comparar instrumento e referência no Ano 2 com tutorial; não antecipar aula avançada.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Hierarquia rígida simples, mesh repetida de engrenagem, sem física ou reflection probe; testar calibração e save, licença.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 138. Sala de Cartografia de Rotas

**ID:** `cartografia_rotas` · **Setor:** `academic-floor-8` · **Andar:** 8 · **Ano de referência:** 6.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Cartografia de Rotas como oficina de mapas de expedição, mesa comprida atravessável pelas laterais, painéis de trajetos e gavetas de registro.
- **Cores, materiais e iluminação:** #365C61 #C7AB7C #775944; azul-esverdeado, pergaminho e madeira, luz homogênea.
- **Objetos e mobiliário:** Atlas original, régua, fichas de rota, marcadores, mapas de áreas já descobertas.
- **Animações e respostas:** Mapa desdobra, fio/linha aparece por etapas, marcador gira semanticamente.
- **Interações e finalidade:** Ano 6: construir rota legal, comparar mapa e caminho físico, validar retorno; não mostrar localização futura em Ano 1.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Linhas em decal/UI, mapa de resolução sob demanda; interior descarregado até licença. Testar caminho e segredo preservado.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 139. Observatório da Torre Norte

**ID:** `observatorio_da_torre_norte` · **Setor:** `academic-floor-8` · **Andar:** 8 · **Ano de referência:** 1.

**Planta bruta registrada:** 40,8 × 18,0 m, 734,4 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Observatório da Torre Norte em salão largo com área central de instrumento, plataformas laterais acessíveis e janela celeste original; não confundir com observatório superior.
- **Cores, materiais e iluminação:** #203952 #9DB8CC #D1A867; azul noturno, bronze, pedra e luz fria, brilho contido nos instrumentos.
- **Objetos e mobiliário:** Telescópio de treino se autorizado, cartas, plataforma, marca Aer canônica, guarda-corpos.
- **Animações e respostas:** Telescópio gira/inclina com limite, carta muda orientação, Aer reage a Clarus e regra existente.
- **Interações e finalidade:** Astronomia introdutória conforme aula, orientar céu e consultar Aer via runes-guidance e runicDone; não abrir patamar restrito/superior.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Céu em malha/sprite, sem cubemap dinâmico/refração de lente; só instrumento ativo; verificar Aer, retorno e frame time na vista.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 140. Cozinha Central do Castelo

**ID:** `cozinha_central_do_castelo` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Cozinha funcional em corredor de serviço central com ilhas de preparo, zonas de armazenagem e passagem de equipe; sem comércio nem minijogo culinário obrigatório.
- **Cores, materiais e iluminação:** #854D31 #C6A376 #54685A; terracota, cobre e pedra quente, brilho de forno por emissivo.
- **Objetos e mobiliário:** Bancadas, panelas, bandejas, estantes, lavatório simbólico, caixas e porta de serviço.
- **Animações e respostas:** Equipe carrega bandeja, tampa abre, vapor em sprite reduzido, limpeza por gesto.
- **Interações e finalidade:** Conversar com equipe, observar preparo e tarefa escolar autorizada; sem vender/comprar ou receitas reais.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Instância de utensílios, vapor local, poucos NPC e animação de bancada; teste de circulação e licença.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 141. Depósitos autorizados

**ID:** `subsolo_autorizado` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Depósitos em corredor com estantes baixas e caixas organizadas; mapa/placa perto do retorno, áreas de inspeção acessíveis e portas seladas distintas.
- **Cores, materiais e iluminação:** #414A4D #79644B #C3A46B; pedra escura, madeira crua e luz quente localizada por bake.
- **Objetos e mobiliário:** Caixas, etiquetas, planta do subsolo, lanternas, marcos de rota, chave/registro se canônico.
- **Animações e respostas:** Tampa abre quando permitido, papel desdobra, placa de rota destaca ponto.
- **Interações e finalidade:** C09 conferir licença de serviço, planta, percurso e retorno; sem acesso automático por fixture de orientação.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Batches de caixas, objetos interativos separados, corredor culling; testar routeVerified, sem atravessar passagem selada.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 142. Passagem dos Contrafortes

**ID:** `passagem_contrafortes` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 4.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Passagem dos Contrafortes como corredor estrutural de nervuras e suportes, nichos de inspeção e trechos de vista interna, sem labirinto inventado.
- **Cores, materiais e iluminação:** #4B5554 #937E61 #A7AAA1; pedra úmida estilizada, metal envelhecido, luz indireta de fenda sem sombra cara.
- **Objetos e mobiliário:** Contrafortes, placas de manutenção, suportes, mecanismo original apenas conforme arco Ano 4.
- **Animações e respostas:** Peça de inspeção desloca suavemente em atividade futura, portas fechadas permanecem imóveis.
- **Interações e finalidade:** Ano 4: acesso responsável e inspeção documentada; rota de retorno; não abrir no Ano 1.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Geometria modular de arcos, instâncias, sem água/reflexo real; teste de bloqueio e travessia em fixture.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 143. Estação de Portais Selados

**ID:** `estacao_portais` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 6.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Estação de Portais Selados com pilares e plataformas em nichos separados, corredor de inspeção, portal visualmente inativo até arco legítimo.
- **Cores, materiais e iluminação:** #3F495D #6F6C8B #AD915F; pedra escura e metal, inscrição opaca sem efeitos permanentes.
- **Objetos e mobiliário:** Arcos originais, suportes de selos, mesa de cartografia e placa de segurança.
- **Animações e respostas:** Indicador inativo estável; futura ativação breve somente se evento canônico definido, sem simulação de portal contínua.
- **Interações e finalidade:** Ano 6, diagnóstico e uso conforme catálogo e permissões; não usar portal como atalho para salas fechadas.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Portal é mesh/material inativo, sem câmera secundária; VFX por pool quando legítimo. Testar nenhum bypass e save em transição futura.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 144. Câmara da Primeira Luz

**ID:** `camara_da_primeira_luz` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Câmara da Primeira Luz do inventário no subsolo: composição radial original, limiar físico e pedestal/inscrições; não confluir com Bacia ritual de chegada se o mapa distingue.
- **Cores, materiais e iluminação:** #263E4B #C19A53 #E4D1A2; cantaria azul, latão e brilho quente reservado à reação do primeiro selo.
- **Objetos e mobiliário:** Mecanismo existente, placas e referência de pesquisa, passagem de retorno, suportes canônicos.
- **Animações e respostas:** Clarus torna sulcos legíveis, peças giram e abrem progressivamente no evento legítimo; estado estável após save.
- **Interações e finalidade:** Entrar pela abertura autorizada, examinar e retornar; respeitar research-engine e primeiro selo, não repetir conquista.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Peças em hierarquia rígida, emissivo fallback, sem luz contínua adicional; testar cast errado, requisitos, abertura física e recarga após animação.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 145. Altar dos Oito Selos

**ID:** `altar_dos_oito_selos` · **Setor:** `academic-basement` · **Andar:** 0 · **Ano de referência:** 1.

**Planta bruta registrada:** 16,5 × 13,2 m, 217,8 m². **Fixture M/O/S:** Não/Não/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Altar dos Oito Selos em composição circular de oito posições originais, corredor perimetral e acesso visual inequívoco à primeira posição.
- **Cores, materiais e iluminação:** #31495A #C6A45D #747C7D; pedra escura, primeiro emissivo dourado, sete indicadores opacos sem revelar segredos.
- **Objetos e mobiliário:** Altar e oito indicadores canônicos, registro de observação e caminho para limiar.
- **Animações e respostas:** Primeiro indicador pulsa uma vez, restantes permanecem inertes; câmera curta devolve controle.
- **Interações e finalidade:** Examinar o primeiro selo, confirmar os outros sete protegidos, registrar altarVerified, voltar a Elowen.
- **Otimização iPhone/iPad e aceite específico (perfil M proposto):** Instanciar bases, variantes de material, uma animação e no máximo luz mágica condicional; testar sete inacessíveis e conquista única.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 146. Mezanino de leitura

**ID:** `mezanino_leitura` · **Setor:** `academic-library-mezzanine` · **Andar:** 6 · **Ano de referência:** 1.

**Planta bruta registrada:** 24,8 × 39,0 m, 967,2 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Mezanino em galeria com guarda-corpo contínuo, mesa de comparação e ilhas de estantes; manter vista do vazio e escada física conectada.
- **Cores, materiais e iluminação:** #644C39 #38616A #CBAA73; madeira e azul-petróleo, luz de leitura, contraste de guarda-corpo.
- **Objetos e mobiliário:** Estantes, mesas, livros, duas fontes de C06, corrimão, bancos e placa de retorno.
- **Animações e respostas:** Subir/descer com pés coerentes, página lado a lado, sentar/levantar, colega folheia.
- **Interações e finalidade:** Comparar Folha dos primeiros arquitetos e Anotação da guardiã; retornar por escada e relatório; acesso legítimo.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** LOD da biblioteca abaixo, culling de estantes e piso distante, sem desenhar duplicata de biblioteca; teste de save em altura, comparação C06 e descida.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 147. Vestíbulo do Relógio

**ID:** `vestibulo_relogio` · **Setor:** `academic-clock-tower` · **Andar:** 8 · **Ano de referência:** 1.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Vestíbulo do Relógio com mecanismo focal atrás de limite, nicho de observação e entrada para manutenção restrita; pêndulo legível da câmera.
- **Cores, materiais e iluminação:** #3B4C58 #A77D48 #D1B888; ferro azulado, latão gasto, luz quente local pré-calculada.
- **Objetos e mobiliário:** Engrenagens, pêndulo, quadro de inspeção, balcão e presença única de Odran no Q24 canônico quando aplicável.
- **Animações e respostas:** Engrenagem e pêndulo em ciclos simples sincronizados; Odran com regra de atlas/alcance vigente, sem duplicata.
- **Interações e finalidade:** Examinar relógio e registro autorizado, ouvir orientação contextual sem liberar arco futuro; manutenção fechada.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Rotação procedural suspensa fora de frustum, relógio lógico independente, atlas Odran previsto; teste de unicidade e nenhuma abertura.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 148. Escada de Manutenção

**ID:** `escada_manutencao_relogio` · **Setor:** `academic-clock-tower` · **Andar:** 8 · **Ano de referência:** 1.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Acesso condicionado à autorização de um responsável.

- **Arquitetura, composição e circulação:** Escada de Manutenção compacta com degraus, patamar e guarda-corpo, nichos de ferramentas fora do percurso; conexão física conforme volume real.
- **Cores, materiais e iluminação:** #51595A #8C7453 #BDB7A2; ferro escuro, cantaria, latão discreto e luz de baliza emissiva.
- **Objetos e mobiliário:** Corrimãos, degraus, placas, ferramenta decorativa, portão e marco de nível.
- **Animações e respostas:** Passos com adaptação visual, porta responde apenas a licença, pêndulo distante em LOD.
- **Interações e finalidade:** Acesso Ano 1 mas condicionado a responsável; subir/descer somente autorizado, inspecionar ponto de segurança.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Instância de degraus e collider contínuo simplificado, culling vertical; teste bloqueio mesmo Ano 1 e reabertura em fixture, save em altura.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 149. Terraço do Relógio

**ID:** `terraco_do_relogio` · **Setor:** `academic-clock-tower` · **Andar:** 8 · **Ano de referência:** 2.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Terraço do Relógio com guarda-corpo de cantaria, duas zonas de instrumento e abertura para vista distante; rota não invade volume externo.
- **Cores, materiais e iluminação:** #638093 #B9A16F #546574; céu frio, pedra azul e latão, luz difusa sem sombra distante.
- **Objetos e mobiliário:** Telescópios, marca de orientação, mesa de observação, placas e grade.
- **Animações e respostas:** Instrumento inclina, marcador muda e tecido pequeno move, sem câmera externa pesada.
- **Interações e finalidade:** Ano 2: observar relações celestes e relógio conforme currículo, registrar; não abrir antes.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Exterior LOD/impostor e frustum, apenas instrumento ativo, sem reflexo; teste da vista e retorno, restrição inicial.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 150. Cúpula Interna do Relógio

**ID:** `cupula_relogio` · **Setor:** `academic-clock-tower` · **Andar:** 8 · **Ano de referência:** 8.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Cúpula Interna do Relógio com estrutura nervurada, engrenagem monumental visível por recorte, corredores seguros de manutenção; não inventar prova final.
- **Cores, materiais e iluminação:** #2F3946 #A58A54 #827A68; bronze escuro, pedra azul e luz de inspeção; brilho reservado à função.
- **Objetos e mobiliário:** Engrenagens, indicadores de sincronização, bancada protegida, suporte canônico e portão.
- **Animações e respostas:** Rotação sincronizada por tempo lógico, parada/retomada e reação local futura.
- **Interações e finalidade:** Ano 8: inspeção e operação apenas conforme arco aprovado; não revelar solução ou enredo por ornamentação.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Poucas engrenagens repetidas de LOD, sem simulação física, material comum; teste de estado persistente e acesso bloqueado.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 151. Mirante dos Fundadores

**ID:** `mirante_fundadores` · **Setor:** `academic-clock-tower` · **Andar:** 8 · **Ano de referência:** 8.

**Planta bruta registrada:** 24,8 × 13,0 m, 322,4 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Mirante dos Fundadores com galeria aberta, guarda-corpo, plintos e enquadramento amplo da Academia; preservar simbologia canônica e vista.
- **Cores, materiais e iluminação:** #526D85 #C4AD7C #AAB5BC; pedra fria, bronze e céu difuso, contraste de plintos.
- **Objetos e mobiliário:** Placas históricas autorizadas, corrimãos, bancos e referências de vista; sem estátua de fundador não aprovada.
- **Animações e respostas:** Bandeiras/tecido leve por shader e personagem aponta paisagem.
- **Interações e finalidade:** Ano 8: observar, conversar, consultar legado somente conforme roteiro futuro; retorno físico.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Impostores/cascatas LOD exterior, sem sombras de toda escola, NPC reduzidos; testar panorama/frame time e não antecipar informações.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 152. Base de Acesso

**ID:** `base_torre_norte` · **Setor:** `academic-north-tower` · **Andar:** 8 · **Ano de referência:** 1.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Base de Acesso da Torre Norte em compacto vestíbulo com escada/patamar protegido, sinal de direção e espaço de encontro.
- **Cores, materiais e iluminação:** #4A6578 #BEA26A #CDD4CF; pedra fria e metal fosco, balizas emissivas sem spots.
- **Objetos e mobiliário:** Guarda-corpo, degraus, placas, banco e mapa de acesso.
- **Animações e respostas:** Ato de apontar, passo em patamar e porta, câmera adapta recorte.
- **Interações e finalidade:** Entrar/retornar por rota autorizada, solicitar orientação; não passar ao Patamar de Observação sem licença.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Módulos de degrau instanciados, culling de níveis, collider estável; teste save/retorno e bloqueio lateral.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 153. Patamar de Observação

**ID:** `patamar_observacao` · **Setor:** `academic-north-tower` · **Andar:** 8 · **Ano de referência:** 1.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Acesso condicionado à autorização de um responsável.

- **Arquitetura, composição e circulação:** Patamar de Observação reservado com guarda-corpo e linha de instrumento; vista estreita e mesa de notas, distinto da base de circulação.
- **Cores, materiais e iluminação:** #2C4262 #9BBDD0 #BBA477; azul celeste, bronze, luz baixa de observação e piso legível.
- **Objetos e mobiliário:** Telescópios, cartas, bancos e marcador de orientação.
- **Animações e respostas:** Telescópio inclina e zoom estilizado via overlay, personagem anota.
- **Interações e finalidade:** Ano 1 sob autorização responsável, não universal; observar e registrar segundo atividade canônica.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Céu em overlay/textura local sem segunda câmera, um instrumento ativo; teste de permissão, retomada e guarda-corpo.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 154. Observatório Superior

**ID:** `observatorio_superior` · **Setor:** `academic-north-tower` · **Andar:** 8 · **Ano de referência:** 2.

**Planta bruta registrada:** 24,8 × 13,0 m, 322,4 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Observatório Superior em plataforma larga com cúpula visual recortável, banco instrumental e faixa segura perimetral, volume maior que patamar.
- **Cores, materiais e iluminação:** #233451 #B5CFE2 #B99B5C; azul noturno, bronze e pedra, linhas celestes emissivas discretas.
- **Objetos e mobiliário:** Telescópio avançado, mecanismo orbital original, cartas e suporte de calibração.
- **Animações e respostas:** Instrumento articulado e anéis em rotação simples, mapa celeste responde.
- **Interações e finalidade:** Ano 2, observação avançada conforme currículo, referência e relatório; não acessar por Base de Acesso.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Atlas celeste e sprites, sem render target ou reflexão; medir cúpula + exterior e testar bloqueio Ano 1.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 155. Base da Torre Sul

**ID:** `base_acesso_torre_sul` · **Setor:** `academic-south-tower` · **Andar:** 7 · **Ano de referência:** 1.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Sim/Sim. **Permissão registrada:** Concedida na fixture legítima de orientação/selo; não implica domínio

- **Arquitetura, composição e circulação:** Base da Torre Sul em vestíbulo pequeno com arco de acesso, patamar e placa de direção, identidade visual diferente da base Norte.
- **Cores, materiais e iluminação:** #59646B #AD8260 #D6BCA0; pedra quente cinzenta, bronze e luz difusa rosada discreta.
- **Objetos e mobiliário:** Degraus, guarda-corpos, placa, banco, pequeno padrão visual decorativo.
- **Animações e respostas:** Passos, gesto de orientação e padrão imóvel fora de contexto.
- **Interações e finalidade:** Conectar à galeria de acesso e solicitar permissão, retornar; não confundir com Acesso à Torre Sul grande nem liberar Ateliê Visual.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Instanciar arcos e degraus, culling de nível, sem carregar mirante; testar percurso de ida/volta e altura.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 156. Ateliê Visual

**ID:** `atelie_visual_torre_sul` · **Setor:** `academic-south-tower` · **Andar:** 7 · **Ano de referência:** 2.

**Planta bruta registrada:** 8,5 × 10,8 m, 91,8 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Ateliê Visual compacto com mesas em semicírculo, prisma de referência e quadro de composição; volumetria íntima e não cópia do Ateliê de Runas.
- **Cores, materiais e iluminação:** #755C79 #B2BCCC #D2BB91; madeira clara, pedra violeta suave e placas opacas.
- **Objetos e mobiliário:** Placas de formas, prismas didáticos, cartões, quadro e suporte de observação.
- **Animações e respostas:** Pulsos por material, cartões mudam de posição, sequência visual abre.
- **Interações e finalidade:** Ano 2: manipular padrões e comparação visual conforme currículo aprovado; sem áudio e sem nova licença.
- **Otimização iPhone/iPad e aceite específico (perfil C proposto):** Um material parametrizado, nenhuma transparência volumétrica, placas instanciadas; testar acessibilidade e acesso vedado.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.


## 157. Mirante Protegido

**ID:** `mirante_protegido_torre_sul` · **Setor:** `academic-south-tower` · **Andar:** 7 · **Ano de referência:** 2.

**Planta bruta registrada:** 24,8 × 13,0 m, 322,4 m². **Fixture M/O/S:** Não/Não/Não. **Permissão registrada:** Área de estudos avançados; exige o domínio dos fundamentos dos anos anteriores.

- **Arquitetura, composição e circulação:** Mirante Protegido com terraço largo, mureta e arco de vista, nicho de observação, patamar e retorno; proteção de borda coerente.
- **Cores, materiais e iluminação:** #596F7A #D0B68A #A7B9AD; azul cinzento, latão e pedra verde clara, luz exterior difusa.
- **Objetos e mobiliário:** Guarda-corpos, bancos, painel de orientação e marco de vista.
- **Animações e respostas:** Tecido leve por shader, personagem observa horizonte, porta retorna à condição de licença.
- **Interações e finalidade:** Ano 2, observação protegida e atividade autorizada; sem escalada ou queda por colisão.
- **Otimização iPhone/iPad e aceite específico (perfil G proposto):** Vista em LOD/impostor, mascarar interiores fora de setor, nenhuma sombra global; medir panorama e testar borda, retorno e porta.
- **Evidência obrigatória:** captura geral e de ação (ou fixture identificada se selado), mapa de collider/rota, teste de toque, permissão e save, resultado de performance do setor e comparação antes/depois no SHA exato.

# III — Complementos fora da contagem dos 52 (ambientes já previstos ou propostos)

O código greenhouse-garden.js no candidato d3f7999d5e9ada232a9ce28a0dafe3aa026b0a22 identifica greenhouse-1 = Estufa 1 · Botânica, greenhouse-2 = Estufa 2 · Ervas, greenhouse-3 = Estufa 3 · Coleções. Essa nomenclatura prevalece sobre a numeração editorial anterior. Preserve suas âncoras, vias andáveis, obstáculos, pontes e expansões reais; revisar candidato de trabalho antes de mudar coordenadas. Os três ambientes não são adicionados aos 52.

## E01 — Estufa de Botânica (greenhouse-1)
- Arquitetura: pavilhão claro de cultivo, estrutura de vidro chanfrada/gable estilizada original, pilares de metal esverdeado, entrada com placa, duas bancadas de mudas e corredor central amplo; módulos de cultivo diferentes alturas, área de estudo junto à saída. Encontros entre vidro e estrutura com perfis opacos, teto removível visualmente ao entrar sem remover parede/collider.
- Cores e luz: #6A9477, #CED8CA, #8D6445; verde sálvia, pedra clara, madeira; luz natural difusa simulada por material/bake, sem sombras reais de cada perfil.
- Objetos: bandejas, mudas canônicas, fichas, lupa didática, regador/utensílio simbólico, vasos e bancada com amostra de parte vegetal.
- Animações: folha por vértice, mudas vibram levemente ao examinar, mão aponta, ficha abre; rega visual limitada somente se aula autorizar.
- Interações: observar, identificar partes, registrar espécime, exercício de Lysandra, revisão de fundamentos. Não coletar por clicar.
- Otimização: instâncias de vasos/mudas, folhas low-poly ou recortes alpha-test, vidro de uma camada e teto culling, dois a quatro grupos ativos por setor propostos. Evitar refração/SSR, reflexo planar e sombras de folhas individualizadas.
- Aceite: entrada física, câmera interna, partes identificáveis, estado de registro salvo, medir abertura da estufa e ponte ao lado.

## E02 — Estufa de Ervas (greenhouse-2)
- Arquitetura: fileiras de mesas de ervas escalonadas e canteiros baixos, perfis de metal bronze, corredor irrigado lateral e zona de inspeção de Syl; passagem central livre e telhado recortável.
- Cores e luz: #79945A #B7A282 #4F7770, folhagem quente e marcenaria, vidro frio; destacar espécime sem luz pontual exclusiva.
- Objetos: vasos aromáticos fictícios, fichas de folhas/caules, banco de separação, bandejas e registro Syl canônico.
- Animações: folhas suaves, planta reativa somente quando examinada ou alvo autorizado, anotação, água em faixa de material UV sem fluido.
- Interações: Herbologia 02, missão C05 de observação, comparar partes, registrar Syl com Lumen sob herbDone, retorno de Coleções para verificação; não atribuir propriedade por aparência.
- Otimização: vegetação por estação, LOD das folhas, atlas único com Botânica, evitar sobreposição de vidro e água, canais opacos estilizados; um efeito local.
- Aceite: Syl legal, C05 completo e retorno pela ponte, interação legível em mobile.

## E03 — Estufa de Coleções (greenhouse-3)
- Arquitetura: pavilhão de coleções com suportes de exemplares diferenciados, bancos de conservação, nichos de habitat e janelas altas estilizadas; acesso controlado à área de espécime raro.
- Cores e luz: #335E50 #70988B #D2B36C; verdes escuros, estruturas grafite, detalhes dourados; luz suave para evidenciar silhuetas e etiquetas.
- Objetos: espécimes canônicos de diferentes habitats, fichas de procedência, vitrines abertas à observação, bancada de comparação e ferramentas de cuidado supervisionado.
- Animações: flor abre ou folha reage por evento quando previsto; etiqueta em destaque, NPC demonstra observação e retorno ao repouso.
- Interações: C05 comparar espécimes, registrar diferenças, rota das três estufas, herbário de espécies efetivamente vistas. Não recolher raridades por exploração.
- Otimização: LOD agressivo em espécime distante, malhas únicas para silhueta próxima, uma camada de vidro, instância de vasos, emissivo sem luz de planta.
- Aceite: comparar Ervas/Coleções, percorrer as três estufas e salvar entre visitas; distinguir as três em captura sem placa.

## E04 — Jardins, canais e pontes
Arquitetura de caminhos de pedra, canteiros, pequenas travessias de madeira/metal e áreas de descanso; cores #758C68 #607D83 #B89A6B, luz natural estilizada. Objetos: corrimãos, placas, bancos, marcadores botânicos, pequenas folhas e água. Animação: UV de canal, vento local leve, NPC caminha. Interações: atravessar, sentar, examinar, orientar retorno; preservar quatro travessias quando existentes e conexão ao jardim/reserva. Otimizar via lotes de pedra/vegetação, água opaca sem reflexo, culling por módulo; testar ida/volta e save no caminho.

## E05 — Reserva botânica
Planejamento a reconciliar com build: trilhas de estudo e zonas protegidas, árvores originais, placas de habitat, bancos, delimitação de pesquisa; paleta #4F7356 #A3AA80 #7C6250, luz fria sob copa com sombras pintadas. Objetos de ficha e pontos de observação, planta reage se autorizada, criatura só se canônica; expedição supervisionada e registro. Instanciar árvores e folhas, LOD por zona, sem simulação de ecossistema; não afirmar estar completa por existir jardim.

## E06 — Floresta dos Ecos (proposta, nome e regiões sujeitos a aprovação)
Primeiro ano: somente bosque próximo supervisionado, se incluído expressamente na fatia. Criar caminho sinuoso com trilha reconhecível, troncos maciços, pedras, clareira e retorno, sem copiar configuração de outra franquia. Cores #243F39 #597A54 #9DC1B2, plantas com pontuais emissivos; sombra de copa pintada. Objetos de observação, placas, ponte pequena, folhas, troncos, espécimes originais. Animações de vento por vértice, planta em proximidade, criatura observada a distância se definida. Interação: estudo, ficha, retorno; sem coleta irrestrita ou combate obrigatório. Carregar células vizinhas apenas como LOD; lógica de criaturas distante por evento. Futuro: Trilha dos Lumírios, Clareira dos Ecos, Riacho de Vidro, Vale das Raízes, Refúgio das Criaturas, Ruínas de Valdora, Bosque dos Espelhos, Santuário Esmeralda e Coração da Floresta são propostas editoriais, não 9 setores existentes. Distribuição pelos anos 2–8 precisa de canon review; nada de mapas spoilers. Teste: desempenho na vegetação, retorno, porta/trilha futura bloqueada.

## E07 — Grande Átrio dos Oito Níveis
Espinha vertical com escadas físicas, galerias, colunas, vitrais e patamares de retorno; proporções monumentais validadas contra masterplan. Cores #314D60 #D0BD96 #AC8750; cantaria, azul/dourado e luz quente/fria por bake. Objetos: corrimãos, placas de níveis, luminárias emissivas, portas, bancos e vitrais próprios. Movimento: degraus adaptados, portas e eventuais mecanismos canônicos; sem cópia de escadas de outras obras, sem teleportar o jogador. Caminhar/subir/descer, ver pisos futuros sem entrar, consultar atlas. LOD dos pavimentos distantes e oclusão vertical; só malha detalhada do nível corrente e vizinhança visível; vistas falsas não dão acesso. Testar continuidade geométrica, save em cada patamar autorizado, retorno, iPhone em rotação.

## E08 — Corujal
Três níveis físicos existentes, estrutura de cabines, patamares e saídas protegidas; paleta #566C77 #9C7954 #D1B884, madeira e pedra, luz de janela. Poleiros, quatro corujas animadas existentes, nichos de correspondência e plaquinhas, banco. Animações de pouso/voo em curva curta, piscar, dobrar asas; pooling e LOD. Interação de carta somente se sistema real aprovado, vínculo entre destinatário e estado da mensagem; três níveis e licença real. Sem simulação de bando ou penas individuais; testar subir, salvar/recarregar e descer a 6m conforme caso existente, correspondência e retorno.

## E09 — Residências e salas comunais
Três casas, paletas oficiais preservadas, mobiliário e organização originais diferenciados, camas e assentos, estantes, quadros e passagens de acesso legítimo. Animações de sentar, deitar, levantar, diálogo. Interação de repouso e convívio; nenhum acesso a dormitório alheio sem permissão e nenhuma personalização de dormitório. Instâncias, atlas de tecidos e poucos NPC ativos. Teste todas as casas, pose, retorno e migração.

## E10 — Pátio da Chegada, fachada e exterior
Preservar protagonista, Elowen, medalhão, caminho, mural, pontos de contato e rota de entrada. Fachada monumental original em quatro lados, torres e janelas com luz emissiva, jardins e perímetro, sem simular interiores pelo exterior. Paleta cinza-azulada e âmbar, frio exterior/quente interior; animações de aceno, porteira/porta, Lumen no alvo, interação e investigação. Exterior LOD por distância, culling de setor, fachada em lotes; câmera de chegada pulável. Teste Ael/Lun, ronda às 21h fictícias, acesso e retorno.

# IV — Plano de produção e gates finais

1. Congelar inventário de trabalho com 52 IDs e relatórios de acesso por fixture. A referência consultada contém 4/52 após matrícula, 22/52 após orientação e 24/52 após selo; 28 fechados no cenário final da referência (inclui ano futuro e licença específica). Não inferir acesso atual nem conceder permissões por contagem.
2. Escolher dez ambientes-modelo já definidos no Lote 8, preservando sua ordem. Usar as fichas como referência dimensional e funcional. Registrar A/B de uma sala pequena, uma prática, uma monumental, uma estufa e uma conexão vertical sem alterar ordem oficial.
3. Montar kit artístico compartilhado (cantaria, madeira, metal, tecido, vidro, pisos, decal, props) com GLB local quando aplicável, inventário/hash/licença. Criar variações de configuração, não replicar pacote 52 vezes.
4. Produzir e integrar por fatia: arquitetura e colisão → objetos e iluminação → animação e ação → diálogo/aula → save/permissão → teste/otimização → captura. Se mudança de planta alterar bounds, migrar ponto de salva e testar todas as rotas.
5. Criar planilha de evidências por recinto: ID, setor, ano, acesso, arte, objetos, animações, funções, captura geral/gameplay, ação legítima, test ID, SHA, p50/p95/p99 frame time, draw calls pico, triângulos, recursos estimados, luzes, resultado e pendência. Não confundir captura em fixture isolada com visita legal.
6. Contabilizar performance completa no mesmo cenário: input ativo, NPCs, magia, entrada, duas salas visíveis e liberação de recursos. Fazer 30/60/120 min conforme Lote 8; não usar fps absoluto do SwiftShader para inferir Safari físico. FPS desejável 60 e meta mínima estabilizada 30 em aparelhos-alvo somente se medidos. Perfis Auto/leve/equilibrado/alto existentes preservados; reduzir DPR/render scale e distância de detalhe, sombra e quantidade de NPC distante antes de reduzir textura próxima. Escala não muda layout CSS. Não degradar silenciosamente arte: capturar A/B e justificar.
7. Testar iPhone/iPad real quando disponível: retrato/paisagem, toque, rotação, retorno de app, perda de WebGL, modo de pouca energia quando apropriado, temperatura/bateria apenas em observação documentada. WebKit automatizado separado. Sem garantia de fluidez física sem evidência.
8. Preservar regressão dos 39 grupos de interações, 12 capítulos e 60 missões do Ano 1, 40 aulas inventariadas e currículo reconciliado, 10 feitiços previstos conforme catálogo, autosave e permissões. Testar três casas e nenhum novo acesso por colisão, magia, reload, debug ou câmera.
9. Entregáveis: manifesto 52/52 e complementares separados, planta antes/depois, comparação artística, catálogo de objetos e animações por recinto, grafo de acessos, relatório de migração, ficha de desempenho por rota, matrizes de aula/missão/recinto, captura de todas as áreas legalmente alcançáveis, fixture rotulada para seladas, CI exato, logs, custo R$0 e lista de falhas.
10. Não conceder aprovação condicional a P0/P1, perda de save, acesso indevido, regressão, ausência de evidência obrigatória ou gasto. P2/P3 apenas se Gabriel aprovar especificamente conforme as regras consolidadas anteriores. Deploy/merge/produção separados, nunca autorização por este documento. Se sessão acabar, checkpoint com SHA e próximo passo real.

# Fontes e limites
- Inventario-52-recintos.csv, Library, libfile_4cf745c585d481918356f6007739b93a. Base para nomes, IDs, setores, dimensões e flags de acesso; não implica implementação visual ou status atual.
- Gabriels2000/aurora-rpg, pilot/src/greenhouse-garden.js, SHA d3f7999d5e9ada232a9ce28a0dafe3aa026b0a22, para nomenclatura e IDs das três estufas. Consultado como referência histórica; conferir SHA selecionado antes de aplicar.
- Roteiro executivo Ano 1 e comandos 1–105 da conversa, consolidados editorialmente, sem substituir requisitos detalhados já aprovados.
- Paletas, forma das bancadas, iluminação, budgets locais, atividades complementares e Floresta dos Ecos são propostas de produção. Não são arte entregue, benchmarks ou decisão de liberar novos anos. A referência do inventário tem paredes base de cutaway de 1,5m; não é pé-direito real.

**Ordem final:** executar por recintos e fatias jogáveis, documentar, testar, corrigir e apresentar evidências. Não entregar mais um documento no lugar do jogo.
