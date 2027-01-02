# Aurora — complemento canônico aprovado por Gabriel, 30/12/2026
**Estado: desenho de implementação, não conteúdo pronto. Lote 8 somente onde o Ano 1 autoriza; anos 2–8 permanecem selados.** R$0, sem assets copiados, sem CDN. Dot implementa permissões, física, missões e testes; Codex refina arte, animações, luz e materiais sem substituir a lógica.

## Planta e conexões
| ID reservado | Recinto | Localização e entrada | Função |
|---|---|---|---|
| biblioteca_proibida | Biblioteca Proibida | Subnível físico entre 5º e 6º acessível pela Biblioteca Central, escada real atrás de estante ou retrato | Missão O Índice Desaparecido, manuscritos, catálogos antigos e ecos |
| galeria_retratos_esquecidos | Galeria dos Retratos Esquecidos | Ala lateral antiga do 2º nível, entrada disfarçada em quadro | Diálogos, atalhos, pistas de retratos |
| arquivo_runas_antigas | Arquivo das Runas Antigas | Anexo interditado do 7º nível, passagem para subsolo condicionada à história | Runas e mecanismos, pistas não reveladoras |
| catacumbas_selos | Catacumbas dos Selos | Abaixo do subsolo atual, rota vertical física | Selos, ecos, criaturas e enigmas progressivos |
| sala_detencao | Sala de Detenção | Ala administrativa do 2º nível | Cinco estações manuais de disciplina |

Preservar altura, visibilidade exterior/interior, limites, rotas e todos os recintos atuais. Subníveis não são novos andares principais fictícios. O bloqueio de um setor nunca permite clipping da câmera nem atravessar paredes. Dois tipos de acesso: selado de verdade (magia/progresso), ou proibido por regras da escola (fisicamente acessível após autorização narrativa do percurso clandestino, detecção/severidade por NPCs). Atlas revela o nome/estado quando descoberto e não revela conteúdo do outro lado. Retorno e checkpoint sempre seguros.

## Arte e geometria
Pedra envelhecida com juntas, vitrines e estantes antigas, teias discretas em cantos/forros, degraus com corrimão, abóbadas, nichos, estruturas ornamentadas, artefatos e materiais reutilizados. Sombras econômicas/ambientação escura seletiva; protagonista e rotas continuam legíveis. Paredes laterais/espessura, teto e recintos realmente fechados para terceira pessoa. Isométrica oculta seletivamente. Nenhum espaço vazio para simular escala. Usar LOD, instâncias, atlas e pooling, orçamento 150 draws/105 MiB, 3 luzes ambientais, 2 mágicas somente aprovadas, sem dependências novas. Capturas reais 1920×1080, aspecto sem distorção, modos clássico e terceira pessoa, render interno registrado.

## O Índice Desaparecido
Não substituir missões aprovadas nem alterar mistério futuro sem reconciliação. Registrar como atividade narrativa candidata, manter os 60 IDs principais. Um dos fantasmas canônicos aborda Gabriel após as permissões necessárias e indica manuscrito específico perdido sob a Biblioteca. Procurar a entrada por referência original, seguir as pistas, descer fisicamente, localizar cota/inscrição com Lumen e Dissipatio nos ecos, conferir o manuscrito e voltar. Professor/zelador/bibliotecária em rotinas pertinentes; proibição escolar explícita. Evitar NPCs por linha de visão real, rota e esconderijo; detecção tem feedback, retorno seguro e consequência disciplinar persistente, não reset geral. Não forçar descoberta, sem espera real. Reler no grimório e manter respostas futuras misteriosas.

## Disciplina e cinco detenções
Detecção de infração pode registrar advertência e perda de pontos da casa (quantia proporcional, única por infração comprovada). Se houver detenção atribuída, supervisor conduz à sala, tarefas manuais sem magia: varrer área, organizar livros por código, limpar carteiras/instrumentos, separar objetos perdidos, reorganizar materiais. Cada estação deve exigir ações físicas repetidas e checagem de conclusão, parecer uma punição realmente trabalhosa; nenhum temporizador de espera real, sem mana, sem magia. Possível recuperar um progresso legítimo, não duplicar penalidade/recompensa via reload. Registrar o cumprimento. Casa, pontos, moralidade e reputação são aspectos distintos.

## Retratos, memória moral e diálogo
Preservar o painel articulado existente (abre/fecha fisicamente, bloqueio e sweep seguros, sem teleporte). Extensões com quadros que giram, levantam, deslizam, com pivô e moldura coerentes, parede real por trás, passagem física e acesso legítimo. Personagens dos retratos conversam em diálogo escrito, reagem, movem-se entre molduras da mesma rede definida, nunca duplicam a identidade; animar somente visíveis, sem áudio obrigatório. A localização lógica persiste; podem dar pistas, recusar ou autorizar atalhos conforme relação.

Diálogos importantes exigem escolhas reais (ajudar colega, guardar/devolver descoberta, confessar infração, assumir risco), não apenas Continuar. Registrar decisão ID único, ação, capítulo, pessoa, resultado e recibo; efeito coerente em confiança, relacionamentos, reputação, pontos e oportunidades. Não confundir obediência à regra com virtude. A moralidade é multidimensional e deve mostrar consequências, sem uma pontuação mecânica simplista. Preservar escolhas e lembranças por oito anos, sem revelar conteúdo futuro, sem falsos registros.

## Feitiços sustentados e gestos
Lumen: após ação autorizada nos recintos/pátios escuros, orbe circular flutuante acompanha Gabriel; continua ao alternar magia, encerra ao entrar num local claro ou comando manual. Uma luz econômica real ou reutilização de contexto sem exceder orçamento; emissivo visível, sem GlowLayer pesado, objeto temporário gerenciado e devolvido ao pool. Não iluminar automaticamente áreas secretas, nem conceder efeito de objeto a distância. Custodia: barreira temporal e delimitada (não invulnerabilidade). Motus: objeto autorizado levita/segue até soltura com colisão e limite. Clarus: destaca inscrições/objetos autorizados, estado persistente somente quando descoberta legítima. Ventus/Aqua: efeitos breves e reação contextual. Substituições devem manter cor, origem da varinha, animação e resposta específica de cada feitiço. Não transformar todos em orbes. Gestos originais guiados/independentes e desafio prático. Refino artístico dos 10 feitiços e demais técnicas por Codex, sem alterar regras do Dot.

## Gates
Aprovação exigirá travessia física, acesso negado/permitido coerente, stealth com patrulhas e consequência, cinco detenções, opções de diálogo com efeitos, save/reload/export e recuperação, camera interior e colisão, FPS/RAF em condições equivalentes, evidencia e orçamento. Até lá: especificado, não implementado. Sem deploy automático.
