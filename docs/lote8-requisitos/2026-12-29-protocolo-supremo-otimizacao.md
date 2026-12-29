
# ACADEMIA AURORA RPG — PROTOCOLO SUPREMO DE EXCELÊNCIA VISUAL, ESCALABILIDADE E OTIMIZAÇÃO

Integrar integralmente esta especificação ao escopo existente do Lote 8, sem criar um novo lote, sem eliminar requisitos anteriores e sem interromper o fechamento do Lote 7.

Esta ordem trata especificamente da qualidade gráfica, eficiência computacional, gerenciamento de recursos, estabilidade, fluidez e capacidade de expansão da Academia Aurora.

## 1. Diretrizes inegociáveis

- Orçamento absoluto de R$ 0,00.
- Preservar Babylon.js, Blender e a arquitetura tecnológica já estabelecida, salvo necessidade técnica comprovada e autorização específica.
- Priorizar Safari no iPhone e iPad.
- Preservar funcionamento em computadores e demais dispositivos compatíveis.
- Manter arte original e recursos locais autorizados.
- Não utilizar CDN, APIs pagas, assinaturas ou infraestrutura adicional.
- Não adicionar áudio, músicas ou efeitos sonoros.
- Não sacrificar sistemas narrativos, interações, permissões ou salvamentos para melhorar artificialmente os indicadores de desempenho.
- Não reduzir indiscriminadamente a qualidade gráfica.
- Não realizar deploy automático.
- Não alterar a main ou produção sem autorização.

A otimização deverá permitir construir um mundo grande, monumental, detalhado e habitado, sem transformar o tamanho total do castelo em consumo permanente de memória e processamento.

## 2. Auditoria inicial obrigatória

Antes de modificar a arquitetura, estabelecer uma referência reproduzível baseada na versão aprovada do Lote 7.

Registrar:

- FPS médio e mediano.
- FPS mínimo e percentis relevantes.
- Tempo de cada quadro.
- Picos de processamento.
- Draw calls.
- Triângulos efetivamente renderizados.
- Materiais ativos.
- Texturas residentes em memória.
- Geometrias carregadas.
- Memória gráfica estimada.
- Memória JavaScript, quando mensurável.
- Luzes simultâneas.
- Tempo de carregamento de ambientes.
- Tempo de inicialização.
- Quantidade de NPCs ativos.
- Partículas simultâneas.
- Animações processadas.
- Recursos liberados após transições.
- Erros de navegador.
- Requisições externas.

Os resultados deverão ser utilizados para localizar gargalos reais, não para justificar reduções arbitrárias de qualidade.

## 3. Castelo expansível com carregamento inteligente

Implementar ou aperfeiçoar um sistema de carregamento por setores, recintos, andares e proximidade.

O castelo poderá conter dezenas ou centenas de ambientes, mas apenas os recursos necessários deverão permanecer ativos simultaneamente.

Separar:

- Ambientes atualmente visíveis.
- Ambientes próximos e potencialmente acessíveis.
- Ambientes distantes representados por geometria simplificada.
- Ambientes descarregados.
- Ambientes bloqueados pela progressão narrativa.

As portas, corredores, escadarias e transições físicas deverão permitir antecipar o carregamento do próximo setor.

Evitar telas pretas prolongadas, desaparecimento abrupto de cenários e interrupções perceptíveis durante a exploração.

## 4. Grande Átrio dos Oito Níveis

Desenvolver o Grande Átrio como uma estrutura monumental tridimensional, compartilhada entre os níveis autorizados da Academia.

O jogador deverá perceber a altura real do edifício, suas galerias, escadarias, arcos, colunas e conexões.

Entretanto:

- Detalhes distantes deverão utilizar representações simplificadas.
- Andares fora do campo de visão não deverão manter simulação completa.
- Recintos fechados não deverão ser renderizados desnecessariamente.
- Elementos arquitetônicos repetidos deverão compartilhar geometria e materiais.
- Os níveis deverão carregar progressivamente conforme a aproximação.
- A arquitetura distante deverá preservar suas silhuetas.

Não transformar o átrio em um cenário pequeno para facilitar a otimização.

Otimizar a estrutura monumental sem eliminar sua monumentalidade.

## 5. Sistema avançado de níveis de detalhe — LOD

Implementar níveis de detalhe conforme a distância da câmera e o tamanho aparente do objeto na tela.

Prever, quando apropriado:

- LOD 0: modelo completo para visualização próxima.
- LOD 1: modelo intermediário.
- LOD 2: geometria simplificada.
- LOD 3: representação distante.
- Desativação quando o objeto estiver completamente invisível.

Aplicar especialmente em:

- Fachadas.
- Torres.
- Telhados.
- Colunas.
- Estátuas.
- Escadas.
- Armaduras.
- Estantes.
- Mesas.
- Cadeiras.
- Árvores.
- Plantas.
- Vitrais.
- Lustres.
- NPCs.
- Criaturas.
- Objetos decorativos.

As transições deverão ser discretas, evitando mudanças perceptíveis de geometria e silhueta.

## 6. Escadarias detalhadas e eficientes

Todas as escadarias deverão receber tratamento arquitetônico individualizado.

Incluir, conforme o recinto:

- Degraus tridimensionais.
- Patamares.
- Corrimãos.
- Balaústres.
- Pilares.
- Arcos de sustentação.
- Entalhes.
- Acabamentos metálicos.
- Tapetes.
- Desgaste natural.
- Iluminação contextual.
- Diferentes materiais e padrões de construção.

Utilizar geometria compartilhada, instanciamento e detalhes incorporados aos materiais quando tecnicamente vantajoso.

Preservar movimentação física real, subida, descida, colisões, salvamento e restauração em todos os níveis autorizados.

## 7. Instanciamento inteligente de objetos

Eliminar duplicações desnecessárias de geometria e materiais.

Utilizar instâncias ou Thin Instances do Babylon.js quando compatíveis com as necessidades de interação.

Priorizar:

- Livros.
- Velas.
- Janelas.
- Pedras.
- Degraus.
- Balaústres.
- Bancos.
- Mesas.
- Cadeiras.
- Frascos.
- Instrumentos.
- Vasos.
- Plantas.
- Molduras.
- Elementos ornamentais.

Objetos interativos deverão continuar possuindo identificação, estado e comportamento individual, mesmo quando compartilhem recursos gráficos.

Não transformar objetos interativos em ornamentação estática apenas para reduzir draw calls.

## 8. Biblioteca Central monumental

A Biblioteca Central deverá possuir riqueza arquitetônica, profundidade visual e identidade própria.

Utilizar:

- Estantes altas.
- Mezaninos.
- Escadas.
- Galerias.
- Mesas de estudo.
- Livros encantados.
- Púlpitos.
- Arquivos históricos.
- Vitrais.
- Ornamentos.
- Áreas reservadas.
- Instrumentos de pesquisa.

Os milhares de livros visualmente representados não deverão corresponder necessariamente a milhares de materiais, geometrias e processos independentes.

Carregar individualmente apenas os livros e mecanismos que necessitem de interação específica.

## 9. Otimização de texturas

Criar uma estratégia centralizada de texturas compartilhadas e atlas.

Avaliar:

- Atlas de arquitetura.
- Atlas de mobiliário.
- Atlas de livros.
- Atlas de vegetação.
- Atlas de ornamentos.
- Atlas de personagens.
- Atlas de efeitos mágicos.
- Atlas de elementos narrativos.

Reutilizar texturas com variações de região, cor e parâmetros de material.

Utilizar resoluções adequadas à importância visual de cada superfície.

Não impor texturas pequenas a objetos importantes vistos de perto.

Avaliar compressão KTX2/Basis Universal e outras soluções locais compatíveis com os dispositivos-alvo.

Medir separadamente tamanho de download, tempo de decodificação e consumo real ou estimado de memória gráfica.

## 10. Materiais visualmente ricos

A riqueza gráfica deverá resultar da combinação de:

- Cores trabalhadas artisticamente.
- Texturas pintadas.
- Variação de rugosidade.
- Relevos incorporados.
- Iluminação pré-calculada.
- Oclusão ambiental.
- Desgaste.
- Detalhes ornamentais.
- Reflexos simulados de baixo custo.
- Materiais emissivos.

Evitar multiplicar materiais exclusivos quando variações podem ser realizadas por parâmetros compartilhados.

Preservar a identidade visual 3D estilizada da Academia Aurora.

## 11. Iluminação cinematográfica otimizada

Manter a autorização de até cinco fontes calculadas simultaneamente, condicionada à validação técnica:

- Até três destinadas à ambientação.
- Até duas adicionais destinadas exclusivamente à magia.

As luzes mágicas deverão utilizar um conjunto reutilizável de fontes, evitando criação e destruição repetitiva durante cada conjuração.

Combinar a iluminação em tempo real com:

- Iluminação incorporada às texturas.
- Materiais emissivos.
- Sombras pré-calculadas.
- Gradientes.
- Decals.
- Oclusão ambiental incorporada.
- Brilhos localizados por geometria ou texturas.

O castelo poderá possuir centenas de velas, lanternas e lustres visualmente iluminados sem exigir centenas de luzes dinâmicas.

Não aumentar permanentemente a quantidade de luzes ativas.

## 12. Sombras eficientes

Garantir profundidade visual e sensação de contato entre personagens, objetos e superfícies.

Avaliar:

- Sombras incorporadas.
- Sombras de contato simplificadas.
- Sombras suaves localizadas.
- Sombras dinâmicas seletivas, quando o orçamento permitir.
- Redução de atualizações em objetos imóveis.

Evitar mapas de sombras múltiplos e grandes executados desnecessariamente a cada quadro.

## 13. Vitrais, reflexos e superfícies transparentes

Melhorar a representação de:

- Vitrais.
- Espelhos encantados.
- Vidros.
- Estufas.
- Superfícies metálicas.
- Água.
- Cristais.
- Frascos.

Priorizar soluções estilizadas eficientes.

Evitar reflexos completos em tempo real, múltiplas câmeras adicionais e transparências excessivamente sobrepostas.

Os espelhos encantados deverão utilizar respostas visuais e narrativas próprias, sem recorrer a mecanismos gráficos pesados quando alternativas equivalentes forem possíveis.

## 14. Estufas e vegetação

Aumentar a variedade visual das plantas e ambientes botânicos.

Utilizar:

- Geometrias compartilhadas.
- Instanciamento.
- Atlas de folhagens.
- Variações controladas.
- Animações leves.
- Modelos detalhados em proximidade.
- Representações simplificadas à distância.

Não processar individualmente centenas de plantas invisíveis.

Concentrar o processamento nas plantas examináveis, manipuláveis ou vinculadas a aulas de Herbologia.

## 15. NPCs e personagens inteligentes

A academia deverá parecer habitada sem exigir a simulação integral de todos os personagens simultaneamente.

Separar NPCs em categorias de processamento:

- Próximo e interativo.
- Visível em distância intermediária.
- Distante.
- Fora do setor.
- Representado exclusivamente por estado narrativo.

A movimentação, os compromissos escolares e a progressão narrativa deverão permanecer coerentes mesmo quando um NPC estiver descarregado.

Não manter esqueletos, animações, colisões e buscas de caminho executando continuamente em personagens invisíveis.

## 16. Animações otimizadas

Melhorar a qualidade de:

- Caminhada.
- Corrida.
- Subida e descida.
- Conversação.
- Utilização de objetos.
- Conjuração.
- Transfiguração.
- Reações.
- Interações com criaturas.

Compartilhar animações quando apropriado.

Reduzir a frequência de atualização apenas em personagens distantes, sem prejudicar as animações do protagonista ou de personagens próximos.

Preservar transições suaves.

## 17. Magias e efeitos visuais

Preparar a arquitetura para os 80 feitiços planejados, respeitando os dez por ano e a progressão legítima.

Cada magia implementada deverá possuir identidade visual própria.

Utilizar:

- Sistemas de partículas reutilizáveis.
- Atlas de efeitos.
- Geometrias compartilhadas.
- Materiais emissivos.
- Interpolação.
- Anéis mágicos.
- Rastros.
- Pulsos.
- Respostas físicas simplificadas.
- Luzes contextuais temporárias.

Estabelecer limites de partículas, duração e simultaneidade com base em testes.

Nenhum feitiço deverá deixar recursos órfãos após terminar.

## 18. Transfigurações fluidas

As transformações deverão ser visualmente convincentes.

Utilizar conforme o caso:

- Morph targets.
- Interpolação de escala e forma.
- Transições de materiais.
- Animação procedural.
- Dissolução controlada.
- Substituição gradual de componentes.
- Partículas que reforcem o processo de transformação.

Evitar a simples troca instantânea de modelos como padrão visual.

Carregar apenas os modelos necessários à transformação em execução.

Liberar os recursos temporários quando não forem mais necessários.

## 19. Demonstrações cinematográficas leves

As demonstrações dos feitiços aprendidos deverão ocorrer dentro do próprio motor.

Incluir:

- Aproximação de câmera.
- Preparação corporal.
- Gesto de conjuração.
- Efeito mágico.
- Reação do alvo.
- Resultado final.
- Retorno suave ao gameplay.

Permitir revisão pelo grimório.

Reutilizar personagens, cenários e materiais existentes, sem armazenar centenas de vídeos pré-renderizados.

Carregar exclusivamente os recursos específicos de cada demonstração.

## 20. Gerenciamento centralizado de recursos

Implementar ou consolidar um gerenciador que controle:

- Carregamento.
- Reutilização.
- Referências compartilhadas.
- Recursos ativos.
- Recursos temporários.
- Descarregamento.
- Destruição segura.
- Recuperação após falhas.

Nenhum setor deverá acumular indefinidamente texturas, geometrias, partículas, observadores, eventos, timers ou animações após ser abandonado.

Aplicar descarte de recursos somente quando não existirem outras referências legítimas.

## 21. Visibilidade e renderização seletiva

Avaliar e aplicar conforme benefício comprovado:

- Frustum culling.
- Distance culling.
- Occlusion culling.
- Visibilidade por recinto.
- Visibilidade por portal.
- Agrupamento espacial.
- Congelamento seletivo de matrizes estáticas.
- Congelamento seletivo de materiais estáticos.
- Desativação de atualizações desnecessárias.

Não aplicar indiscriminadamente técnicas que prejudiquem interações e objetos dinâmicos.

## 22. Colisões e movimentação

Separar geometria visual de geometria de colisão.

A arquitetura poderá possuir milhares de detalhes decorativos, mas deverá utilizar colisores simplificados e adequados à movimentação.

Garantir:

- Portas funcionais.
- Escadas transitáveis.
- Passagens secretas.
- Limites físicos.
- Mudanças de altura.
- Navegação de NPCs.
- Recuperação após salvamento.
- Ausência de atravessamento indevido de obstáculos.

Preservar integralmente as permissões narrativas.

## 23. Física seletiva

Não utilizar simulação física completa quando movimentos previsíveis puderem ser representados por animações ou cálculos simples.

Aplicar a física necessária apenas a objetos e interações que realmente dependam dela.

Equipamentos, livros encantados, armaduras, mecanismos e instrumentos poderão parecer dinâmicos sem exigir um sistema físico pesado permanente.

## 24. Processamento distribuído

Evitar executar todas as atividades no mesmo quadro.

Distribuir operações não urgentes ao longo de vários quadros, incluindo:

- Atualização de NPCs distantes.
- Verificações narrativas.
- Preparação de setores.
- Carregamento de texturas.
- Atualização de minimapa.
- Verificações de proximidade.
- Limpeza de recursos.

Avaliar processamento em Web Workers para tarefas compatíveis, sem presumir que todas possam ser transferidas para fora da thread principal.

Preservar resposta imediata aos controles.

## 25. Pré-carregamento inteligente

Antecipar setores prováveis conforme:

- Direção de caminhada.
- Proximidade de portas.
- Missão ativa.
- Aula programada.
- Escadaria utilizada.
- Recinto de destino.

O pré-carregamento deverá operar dentro de orçamento próprio e não comprometer o ambiente atual.

Evitar carregar áreas distantes apenas porque existem no mapa.

## 26. Cache local e funcionamento offline

Aproveitar armazenamento local compatível com o navegador para recursos já utilizados.

Implementar política de versionamento e invalidação de cache.

Evitar:

- Downloads repetitivos.
- Cache de arquivos obsoletos.
- Duplicação excessiva.
- Acúmulo ilimitado de recursos.
- Incompatibilidade entre versões do jogo.

Preservar os salvamentos.

Testar comportamento quando o navegador restringir ou limpar armazenamento local.

## 27. Perfis gráficos adaptativos

Criar perfis gráficos tecnicamente diferenciados, preservando a direção artística.

Os perfis deverão ajustar prioritariamente:

- Resolução interna.
- Distância de detalhamento.
- Frequência de animações distantes.
- Quantidade de partículas secundárias.
- Sombras dinâmicas.
- Frequência de atualizações periféricas.
- Recursos simultaneamente residentes.

Não remover elementos importantes da arquitetura, história ou gameplay.

Utilizar mudanças graduais com histerese, evitando alternâncias constantes de resolução ou qualidade.

O perfil automático deverá buscar estabilidade antes de realizar reduções perceptíveis.

## 28. Proteção contra superaquecimento e consumo excessivo

Considerar que o jogo será utilizado durante sessões prolongadas no iPhone.

Evitar:

- FPS ilimitado sem benefício perceptível.
- Processamento contínuo de ambientes invisíveis.
- Renderização quando a aplicação estiver suspensa.
- Animações completas em menus que não exibem o mundo.
- Pré-carregamentos agressivos.
- Picos desnecessários de memória.

Ao retornar de uma suspensão do navegador, restaurar o estado corretamente.

Não presumir acesso à temperatura interna do aparelho por JavaScript; realizar verificações físicas quando disponíveis.

## 29. Interface mobile eficiente

Preservar:

- Minimapa.
- Diário.
- Grimório.
- Inventário.
- Aulas.
- Missões.
- Diálogos.
- Indicadores de interação.
- Salvamentos.

Evitar reconstrução completa da interface a cada quadro.

Atualizar informações somente quando necessário.

Não permitir que menus, sobreposições ou painéis bloqueiem movimentação indevidamente após serem fechados.

## 30. Orçamentos técnicos

Utilizar os limites existentes como referência inicial.

| Indicador | Máximo observado anteriormente | Referência de limite |
|---|---:|---:|
| Draw calls | 59 | 150 |
| Recursos gráficos estimados | 34,64 MiB | 105 MiB |
| Luzes simultâneas | 3 | 3 no Lote 7 |
| Luzes simultâneas no Lote 8 | A validar | Até 5 |

Não tratar toda a margem disponível como autorização para consumo imediato.

Estabelecer orçamentos individuais por recinto, sistema e efeito.

Manter reserva para transições, personagens, feitiços e eventos simultâneos.

A memória gráfica estimada não deverá ser apresentada como memória total do navegador ou do dispositivo.

## 31. Metas de fluidez

Estabelecer como objetivos de engenharia:

- 60 FPS quando o aparelho e a cena permitirem.
- 30 FPS estáveis como meta mínima nos dispositivos-alvo selecionados.
- Baixa variação de tempo entre quadros.
- Resposta imediata aos comandos.
- Ausência de congelamentos durante exploração.
- Transições suaves.
- Ausência de crescimento contínuo de memória.
- Ausência de travamentos durante conjurações.

Não considerar esses objetivos comprovados antes da realização dos testes correspondentes.

## 32. Teste obrigatório de situações extremas

Validar cenários que representem uso exigente:

- Grande Átrio com múltiplos níveis visíveis.
- Biblioteca com numerosos ornamentos.
- Estufas com vegetação abundante.
- Salão com NPCs.
- Aulas com objetos interativos.
- Feitiços simultâneos.
- Transfigurações.
- Subida e descida de escadarias.
- Deslocamento consecutivo entre setores.
- Abertura e fechamento repetido de menus.
- Salvamento durante exploração.
- Restauração em andares elevados.
- Suspensão e retorno do navegador.

Testar combinações de sistemas e não apenas demonstrações isoladas.

## 33. Testes prolongados

Executar sessões progressivas de estabilidade:

- 30 minutos.
- 60 minutos.
- 120 minutos.

Conforme disponibilidade, testar também sessões prolongadas no iPhone físico.

Registrar:

- Estabilidade dos tempos de quadro.
- Crescimento de memória.
- Recursos ativos.
- Descarregamentos.
- Erros.
- Quedas de desempenho.
- Recuperação após transições.

Distinguir claramente Chromium automatizado, WebKit automatizado, emulação mobile e Safari executado em aparelho físico.

## 34. Controle de regressões

Manter os 39 grupos de ações existentes como referência obrigatória de regressão.

Preservar especialmente:

- Portas e permissões.
- Magias existentes.
- Aulas.
- NPCs.
- Contatos.
- Temporus.
- Fantasmas.
- Retratos.
- Dormitórios.
- Estufas.
- Corujal.
- Salvamentos.
- Passagens secretas.

Nenhuma otimização poderá eliminar comportamentos legítimos já implementados.

## 35. Auditoria visual comparativa

Para cada ambiente-modelo, gerar capturas comparáveis antes e depois, utilizando:

- Mesma posição de câmera.
- Mesmo enquadramento.
- Mesma resolução.
- Mesma condição narrativa.
- Mesmo perfil gráfico, quando aplicável.

Comparar:

- Detalhamento.
- Profundidade.
- Iluminação.
- Materiais.
- Qualidade das sombras.
- Identidade arquitetônica.
- Nitidez.
- Legibilidade.
- Desempenho.

Não aceitar uma melhoria de FPS obtida por degradação visual injustificada.

## 36. Prevenção de perda de contexto gráfico

Preparar recuperação segura para situações de perda de contexto WebGL.

Preservar o progresso narrativo e o estado necessário do jogador.

Evitar telas permanentemente congeladas.

Quando necessário, restaurar os recursos gráficos sem corromper o salvamento.

Testar suspensão, retomada e condições de recuperação compatíveis com o navegador.

## 37. pipeline gratuito de otimização

Aproveitar ferramentas locais e gratuitas já compatíveis com o projeto:

- Blender.
- Babylon.js.
- glTF Transform.
- Playwright.
- Compressores de texturas gratuitos.
- Ferramentas locais de inspeção.
- Scripts próprios de auditoria.

Não introduzir dependências apenas porque prometem otimização.

Toda ferramenta nova deverá demonstrar compatibilidade, licença adequada, custo zero e benefício mensurável.

## 38. Arquitetura preparada para os oito anos

A infraestrutura deverá suportar progressivamente as metas do jogo completo:

- Oito anos escolares.
- 180 capítulos planejados.
- 900 missões planejadas.
- 80 feitiços planejados.
- Novas alas.
- Torres.
- Subsolos.
- Recintos secretos.
- Personagens.
- Relacionamentos.
- Investigações.

Não carregar antecipadamente conteúdo de anos futuros.

Preparar a escalabilidade sem apresentar metas futuras como conteúdo implementado.

## 39. Relatório obrigatório de entrega

Apresentar ao final:

- SHA exato validado.
- Comparações gráficas antes e depois.
- Métricas por setor.
- Recursos otimizados.
- Recursos efetivamente reutilizados.
- Testes aprovados.
- Testes pendentes.
- Limitações.
- Regressões encontradas e corrigidas.
- Resultado do Safari automatizado.
- Resultado do iPhone físico, quando disponível.
- Confirmação de custo R$ 0,00.
- Confirmação de ausência de deploy não autorizado.

Não utilizar porcentagens genéricas de conclusão como substituição de evidências.

## 40. Ordem definitiva

Concluir primeiro o Lote 7.

Executar esta especificação exclusivamente dentro do Lote 8, integrada aos requisitos arquitetônicos, artísticos e narrativos anteriormente aprovados.

Priorizar otimização estrutural antes de expansão indiscriminada de recursos.

A Academia Aurora deverá ser maior, mais detalhada, mais bonita, mais habitada, mais misteriosa e mais interativa.

O tamanho total do mundo não deverá determinar diretamente a quantidade de recursos consumidos simultaneamente.

Não quero um castelo pequeno para que o jogo rode bem.

Quero um castelo gigantesco cuja engenharia seja suficientemente inteligente para rodar bem.

Não quero gráficos empobrecidos para melhorar indicadores.

Quero gráficos artisticamente superiores, sustentados por uma arquitetura computacional eficiente.

A meta é maximizar a qualidade percebida por unidade de processamento, memória e energia consumida.

Transformar a Academia Aurora em um RPG escolar 3D original, monumental e visualmente refinado, com qualidade de produção indie premium e prioridade absoluta para a experiência no iPhone.

Sem custos adicionais, sem regressões ocultas, sem redução injustificada de qualidade e sem publicação automática.
