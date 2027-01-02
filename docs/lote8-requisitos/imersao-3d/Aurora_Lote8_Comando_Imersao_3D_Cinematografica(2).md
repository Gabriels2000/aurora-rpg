# ACADEMIA AURORA RPG — COMANDO EXECUTIVO DE IMERSÃO 3D E CINEMATOGRAFIA
## Complemento vinculante ao Lote 8 · 100 especificações de arte, câmera, arquitetura, atuação, gameplay e engenharia
**Destinatário: Dot | 29/12/2026 | R$ 0,00 | Babylon.js + Blender | iPhone/iPad prioritários**

Dot, implemente uma evolução profunda da experiência tridimensional da Academia Aurora. O jogador deve poder admirar o castelo de cima, percorrer seus ambientes perto do protagonista, observar objetos em detalhe e assistir a acontecimentos encenados pelo próprio motor. O objetivo é atingir a sensação de profundidade espacial, presença de personagens e narrativa encenada que torna memoráveis os RPGs escolares clássicos em 3D, inclusive a referência visual do vídeo enviado por Gabriel, mas com direção de arte, arquitetura, elenco, roteiro, puzzles, interfaces, animações e efeitos próprios do Aurora. Não reproduza o jogo mostrado, suas cenas, assets, cores de casas, enquadramentos distintivos, mapas, modelos, símbolos ou falas. Traduza a referência em qualidades funcionais e artísticas verificáveis.

Este complemento **não substitui** o Comando Mestre de 105 diretrizes + 52 fichas individuais de recintos, o roteiro executivo do Ano 1, as decisões de cânone, as regras de entrega e os gates anteriores. Não crie um lote paralelo. Não altere o escopo do Lote 7 nem reinicie sua validação por estas novidades. Execute o novo escopo somente no Lote 8, após a conclusão autorizada do Lote 7, partindo do candidato efetivamente aprovado. O Lote 9 continua reservado aos anos 2–8 e vida profissional. As seções abaixo são especificação de produção; nenhuma delas é prova de implementação.

# A — CONTRATO DE PRODUÇÃO E DIREÇÃO ARTÍSTICA

## 001. Referência visual, não reprodução
A referência enviada por Gabriel é útil por apresentar interiores com volume, superfícies ornamentadas, atores em profundidade, grupos de estudantes e cerimônias renderizadas em tempo real. Use esses princípios gerais, não as composições ou arquitetura exatas. Crie uma linguagem própria baseada em cantaria azul-acinzentada, madeira envelhecida, metais trabalhados, tecidos de três casas e motivos autorais de luz, botânica, geometria e instrumentos celestes. A fidelidade exigida é à sensação de estar fisicamente na Academia Aurora e ao cânone aprovado.

## 002. Preservação da base existente
Inventarie branch, SHA, versões instaladas de Babylon.js e ferramentas Blender, scripts, assets e caminhos reais antes de intervir. Não troque motor, renderer ou linguagem sem autorização. Não descarte movimentação, colisão, HUD, grimório, salvamento, permissões, diálogos, magias ou mapa atualmente funcionais. Preferir extensão modular, flags de desenvolvimento e migração testada. Produzir diff de arquitetura e plano de rollback. Não usar CDN, API externa, assets pagos, serviços de geração pagos ou infraestrutura nova.

## 003. Baseline técnico documentado
O relatório Relatorio-tecnico-Lote7-65f8.json registra SHA 65f8d555983f9a594ac18411b9fb207cc4fdec68, 56 gates CI aprovados, zero falhas, sessão prolongada de 1838,46 s, 546 amostras, 14 ciclos, 59 draw calls, 3 luzes e 34,64 MiB estimados de recursos de cena. O documento registra navegador automatizado por software, não iPhone físico; deploy estava em andamento no instante da captura. Não presumir estado posterior. Revalidar o candidato aprovado e repetir o mesmo percurso antes/depois com metodologia e hardware identificados. Não usar relatório antigo para aprovar código novo.

## 004. Hierarquia da experiência
A câmera isométrica 3/4 é o modo principal preservado. Perspectiva de exploração próxima é uma opção controlada pelo jogador onde houver suporte validado. Câmera de interação é temporária. Câmera cinematográfica é usada em aulas, diálogos e eventos. Modo de visualização de objetos captura pequenos detalhes sem trocar de mapa. Todos leem o mesmo mundo, os mesmos estados, as mesmas transformações e a mesma lógica; não manter quatro mundos duplicados. Se o modo próximo estiver incompleto em um recinto, sinalize-o como indisponível, sem bloquear a jornada.

## 005. Resultado visual mensurável
A evolução deve ser evidente em capturas pareadas, sem HUD e com HUD: textura e material reconhecíveis, proporções coerentes, profundidade real, arquitetura com escala, animações naturais, iluminação com contraste legível e objetos que desempenham função. Não confundir qualidade com brilho, saturação, quantidade de polígonos ou objetos. Em uma sala de aula, uma captura sem placa deve permitir reconhecer pelo menos disciplina, atividade e instrumento principal. Comparar antes/depois na mesma câmera e cenário; adicionalmente mostrar ângulo interno novo.

## 006. Identidade gráfica do protagonista
Preservar protagonista fixo, origem familiar e silhueta já aprovada: cabelo quente, traje verde-petróleo/esmeralda e detalhe mostarda. Refinar rosto, mãos, capuz, barra, gola, calçado e proporções partindo do modelo real, sem trocar identidade. Criar materiais legíveis tanto de longe quanto em close. Evitar detalhe facetado ruidoso, roupas atravessando braços, pele plástica ou olhos desproporcionais. Não adicionar editor de personagem, loja, customização de dormitório ou outras funcionalidades anteriormente rejeitadas.

## 007. Sistema de casas
As três casas Aurora, Brumafria e Raizalta preservam seus nomes, cores, emblemas e regras canônicas. A direção cromática deve ser própria, aplicada por tecidos, brasões, ornamentação e eventos. Não substituir o sistema por quatro casas, não importar ranking de outra franquia. Pontuação, vantagens e cerimônia devem decorrer de mérito/conduta comprovados conforme regra aprovada; se a fórmula ainda não estiver fechada, entregar o sistema em fixture claramente rotulada e solicitar decisão antes da ativação canônica.

## 008. Bíblia visual por setor
Cada ficha dos 52 recintos recebe anexo de câmera com volume, pé-direito sugerido, teto, possíveis pontos de vista, paredes ocultáveis, zonas de interação e áreas vedadas. Não contar estufas, residências, Corujal, átrio e áreas externas novamente dentro dos 52. Confrontar planta e dimensões vigentes, manter conexões e portas. Nenhum teto, galeria, torre ou sala futura pode revelar spoilers ou permitir entrada antes do requisito. Construir ambientes de Ano 1 plenamente; recintos futuros podem ter representação selada e inspeção isolada documentada.

## 009. Referências e proveniência
Criar catálogo de cada modelo, textura, material, fonte visual e licença; preferir produção própria, procedural ou CC0 verificável. Registrar origem local e modificações. Não extrair assets de jogos, vídeos ou arquivos protegidos. Não usar música, voz, efeitos sonoros ou áudio ambiente; Música Arcana permanece representada por pulsos e símbolos visuais. A experiência silenciosa deve continuar inteligível por legenda contextual, animação e feedback visual.

## 010. Método por fatia vertical
Antes de ampliar os 52 recintos, provar integração completa em um ambiente piloto com três câmeras, teto, personagem, instrumento, diálogo e save. Priorizar o Pátio/Hall como entrada e a Estufa de Botânica como teste de interior, seguindo a ordem dos dez ambientes-modelo já definida no Comando Mestre. Só propagar componentes depois de medir seus custos, corrigir regressões e demonstrar que o jogador consegue usar a câmera isométrica sem alteração indesejada. Depois avançar por salas de magia, biblioteca, grande salão e estrutura vertical, sem alterar a ordem canônica dos acontecimentos.

# B — SISTEMA DE CÂMERA HÍBRIDO

## 011. Controlador central de câmera
Criar um controlador único integrado às estruturas reais do projeto. Estados conceituais: exploração isométrica, exploração próxima, foco contextual, diálogo, cinematográfica e pausa/menu. Apenas um estado detém a autoridade sobre input e transformação da câmera. Mudanças por evento validado; transição cancelável e fallback. Não permitir múltiplos controllers concorrentes, listeners repetidos ou câmeras renderizando simultaneamente. Expor currentMode, owner, transition, target, savedPose e reason em telemetria de desenvolvimento.

## 012. Isometria padrão
Conservar a projeção e orientação atuais como padrão. Se o motor já utiliza ortográfica, não convertê-la sem necessidade. Propor faixa de inclinação aproximadamente 40–55° e azimute consistente com a planta, calibrados com o enquadramento real. O zoom deve manter protagonista, rota, portas e NPCs úteis identificáveis. Não alterar o sentido de W/A/S/D ou joystick ao migrar saves. Uso de teto recortado ou paredes seletivas só na camada visual; não apagar colisor, autorização ou lógica de porta.

## 013. Exploração próxima em terceira pessoa
Implementar uma câmera de ombro ou terceira pessoa elevada, atrás e ligeiramente acima do protagonista, em perspectiva. Valores iniciais para teste: distância 2,5–4 m, olhar na altura do tronco/cabeça, FOV vertical 45–60°, pitch suave e limites por recinto. Não exigir ombro fixo nem copiar enquadramento de outra obra. Ajustar à escala real dos modelos. O jogador deve enxergar onde pisa, o caminho e objetos interativos; jamais perder visibilidade da direção da escada. Priorizar estabilidade em vez de balanço cinematográfico constante.

## 014. Transição entre perspectivas
Quando autorizado por setor, botão discreto de câmera no HUD existente alterna isométrica/próxima; em desktop, atalho não conflitante documentado. Interpolar posição, orientação e alvo em cerca de 350–700 ms como proposta. A troca ortográfica/perspectiva pode precisar de duas fases: alinhar enquadramento, comutar projeção e suavizar aproximação, sem render duplo. Travar somente o input necessário durante a transição, permitir cancelamento e evitar salto de exposição, FOV ou orientação. Não alterar posição física do protagonista.

## 015. Câmera e movimentação
Definir explicitamente o referencial de movimento por modo. No isométrico, preservar comportamento vigente. No próximo, movimento relativo ao plano horizontal da câmera pode ser usado se o jogador permanecer previsível; ao girar câmera parado, não mover automaticamente o personagem. Não considerar inclinação do olhar como eixo vertical de deslocamento. Testar mudança de modo em caminhada, corrida autorizada, curvas, interação, escada e proximidade de parede. Recalibrar joystick, diagonais normalizadas e rotação do personagem sem alteração da velocidade.

## 016. Controles de toque
Preservar joystick/botões atuais. Reservar região livre para arrastar a visão, sem conflito com andar, tocar objeto ou rolar diário. Pinça de zoom só se o gesto não selecionar item ou disparar ação. Interceptar pointer cancel, perda de foco e dois dedos; liberar captura de ponteiro ao abrir modal. Não bloquear gestos essenciais do dispositivo. Oferecer recentralizar câmera, opção de sensibilidade e modo isométrico com um toque. Validar paisagem, retrato quando suportado, safe areas, Dynamic Island e barras do Safari.

## 017. Colisão da câmera
Calcular linha/volume entre pivot do personagem e posição desejada, utilizando colisores simplificados apropriados. Quando obstáculo bloquear o trajeto, aproximar câmera e recuperar suavemente após o obstáculo; evitar passar por teto, parede, escadaria, terreno ou porta fechada. Não fazer raycast contra partículas, folhas, detalhes decorativos ou próprio protagonista sem necessidade. Usar margem, histerese e amortecimento para reduzir tremedeira. Se não houver enquadramento próximo seguro, migrar para pose permitida ou retornar à isometria sem perder controle.

## 018. Oclusão seletiva
Meta: personagem e alvo legíveis, sem apagar castelo inteiro. Separar paredes, telhados, arcos, pilares e volumes de recorte por grupos. Isométrica pode usar cutaway contextual; próxima mantém teto e paredes presentes, com transparência localizada ou recuo quando um elemento realmente bloquear o jogador. Evitar alternância de material global por frame; instâncias não devem ficar translúcidas todas juntas. Colisão e permissões independentes do estado visual. Não revelar aposentos reservados com transparência ou câmera atravessando portal.

## 019. Limites de inspeção
Cada recinto define envelope de câmera, zonas permitidas e pontos cegos; em corredores estreitos, permitir distância menor e inclinação maior, não atravessar parede. No exterior, impedir câmera entrando no terreno, água ou volume do castelo, nem permitindo observar área futura fora das regras. Limitar zoom mínimo/máximo e rotação vertical. Não soltar câmera livre de desenvolvimento no build normal. Separar modo fotográfico, se futuro aprovado, da exploração; não autorizar agora um modo que contorne a descoberta.

## 020. Escadas e verticalidade
Pivot acompanha altura física e estado de andar. Evitar interpolar diretamente entre andares por baixo do piso. Câmera considera curvas, patamares, corrimãos, escadas em espiral, mezaninos e entrada de torre. Ao subir, manter degraus seguintes visíveis; ao descer, prever o patamar e evitar olhar para vazio. Testar recarga em 6 m do Corujal conforme prova anterior, descida de todos os níveis por movimento real, abertura/fechamento de menus, giro e troca de modo sem salto de altura.

## 021. Câmera de interação
Ao usar livro, telescópio, caldeirão, instrumento, retrato ou mecanismo, criar foco temporário no objeto, preferindo alvo mais gesto/mãos do jogador. O ponto de entrada é explícito pelo botão contextual; não disparar aproximação por mero passeio. Confirmar alcance e permissão antes de iniciar. Manter UI de sair visível, mostrar resultado e retornar à pose anterior. Se objeto for removido, sala descarregada ou ação cancelada, restaurar controle e câmera de forma segura.

## 022. Câmera de diálogo
Com diálogo aceito, escolher enquadramento médio de dois atores ou reação do interlocutor; usar posições relativas às marcas de cena, não ângulos fixos absolutos que atravessam mobília. Evitar cortar cabeça, mãos relevantes ou esconder texto. O protagonista e NPC orientam-se suavemente entre si, sem teleporte evidente. A troca entre interlocutores não precisa acontecer a cada frase; compor falas consecutivas em plano estável. Manter opção de diálogo sem aproximação para conforto/acessibilidade.

## 023. Câmera de inspeção de objeto
Criar opção de aproximar câmera do objeto no próprio espaço. Quando necessário, usar modelo compartilhado em visualização dedicada apenas se o custo estiver medido e o objeto tiver real valor investigativo; evitar render target permanente. Zoom limitado, rotação de inspeção em eixos seguros e texto contextual legível. Não retirar item físico de outro jogador (se sistema futuro existir), não duplicar inventário ou permitir coleta por visão. Encerrar inspeção restaura pose, materiais e interação anterior.

## 024. HUD e troca de foco
O HUD continua sendo fonte de orientação: minimapa, ação contextual, objetivo atual, estado e controles. Na câmera próxima, seta/orientação do minimapa deve corresponder ao norte do mapa e à rotação exibida. Durante cutscenes esconder apenas controles sem função, manter legenda, indicador de avançar/pular e sair quando aplicável. Nenhuma ferramenta de desenvolvimento aparece no HUD final. Evitar sobrepor diálogo ao joystick ou botão de câmera, respeitar área segura e redimensionamento.

## 025. Conforto e acessibilidade da câmera
Permitir reduzir movimento, transições instantâneas controladas, câmera sem balanço e opção de permanecer isométrico. Não forçar FOV pulsante, tremor contínuo ou flashes intensos. Sensibilidade de toque ajustável, recentralização e alternativa de teclado quando disponível. Não associar câmera dinâmica à vantagem acadêmica obrigatória. O jogador que optar pela câmera clássica deve fazer as mesmas aulas, missões, escolhas e interações.

## 026. Falhas, cancelamento e salvamento
Salvar preferência de câmera, mas não persistir pose temporária de diálogo/cutscene como spawn. Persistir localização física, setor, andar, orientação e estado seguro com migração compatível. Retomar câmera padrão segura caso o modo preferido não esteja autorizado no recinto. Testar suspensão do Safari, recarga, voltar ao app, abrir/fechar diário durante interação, perda de foco, pausa e encerramento de cena. Nunca deixar joystick bloqueado por owner obsoleto.

# C — ARQUITETURA TRIDIMENSIONAL REAL

## 027. Contrato de recinto para câmera interna
Cada sala deve conter geometria de piso, paredes e teto coerente com o volume externo. As paredes baixas atuais do cutaway não definem o pé-direito real. Antes de elevar paredes, comparar planta, volume da fachada, ligação entre andares e posições de portas. O teto deve participar da cena próxima mas ser ocultável na vista isométrica. Garantir continuidade na junção parede/piso/teto, costas de arcos visíveis, nichos sem buracos e circulação de tamanho adequado ao personagem.

## 028. Sistema modular de construção
Criar kit autoral parametrizável: parede reta, canto, coluna, arco pleno/ogival próprio, rodapé, friso, cornija, lintel, janela, porta, viga, abóbada, degrau, patamar, corrimão e painel. Pivôs encaixados à grade existente, UVs consistentes e espessura apropriada. Combinar peças com variação de proporção e ritmo, sem repetir sala retangular com tapete diferente. Consolidar meshes estáticas por material e setor somente quando não comprometer recorte, LOD, animação, instância ou colisão.

## 029. Cantaria e madeira
Criar materiais compartilhados para calcário, pedra fria, madeira clara/escura, metal fosco, cerâmica e tecido. Usar diferença de tonalidade, juntas e desgaste pintado para sugerir volume. Reservar geometria para arestas visíveis, relevos de foco e silhuetas. Não modelar cada tijolo ou tábua como mesh independente. Texturas com escala consistente em metros de jogo; evitar repetição mecânica por variação de UV, tint e decals econômicos.

## 030. Tetos, abóbadas e estruturas
No Hall e átrio, usar vigas, arcos e abóbadas que indiquem escala e estrutura. Nas bibliotecas, madeira e mezaninos; em Poções, vigas e dutos autorais; em estufas, treliças e vidro; em Astronomy, cúpula/instrumentos conforme mapa. Construir apenas o detalhe visível e manter zonas mais altas com LOD barato. Testar teto próximo, isometria com recorte e vista de escalas diferentes. Não criar colisão pesada para ornamentação fora da área transitável.

## 031. Vitrais e janelas
Desenhar padrões geométricos próprios com motivos da Academia. Vidros com cor e emissividade econômicas, molduras visíveis e iluminação sugerida na superfície ao redor. Não usar reflexão/refração dinâmica, uma luz real por janela ou transparências sobrepostas em excesso. Quando visível de dentro, mostrar fundo coerente (céu local, pátio simplificado ou silhueta arquitetônica) e evitar janela que revela mapa incompleto. Orientação, dimensões e posição correspondem à fachada exterior.

## 032. Portas e passagens
As portas ganham folha, batente, ferragem, maçaneta, espessura e reação animada. Posicionar pivot na dobradiça; arco de abertura compatível com circulação. Permissão verificada antes de iniciar; se fechada, manter collider e mostrar motivo. Collider atualiza em momento coerente da animação, não permitir passagem através da folha. Testar NPC simultâneo, cancelamento, retorno por ambos os lados, save perto da porta, câmera próxima e isométrica. Passagens secretas são autorais e vinculadas a pistas legitimamente descobertas.

## 033. Grande Átrio dos Oito Níveis
Construir identidade monumental própria com eixo vertical, galerias, patamares, conexões visíveis, motivos de luz originais e leitura de cada nível. Não construir uma réplica de escadaria famosa. A área de pé e o nível ativo têm máximo detalhe; níveis distantes usam proxies/LOD sem colisão complexa ou personagens completos. Preservar estrutura de progressão e portas seladas. Testar visão do térreo para cima, de galeria para baixo, curvas e todos os acessos autorizados. A monumentalidade vem do enquadramento e arquitetura, não de carregar os oito mapas completos.

## 034. Escadarias diferenciadas
A principal é cerimonial, as de biblioteca são estreitas e integradas às estantes, as de torre são técnicas e compactas conforme planta, as de estufa/jardim são exteriores e as de manutenção seguem sua função. Modelar degraus, espelhos, quinas, guarda-corpos, apoios e encontro com pisos. Collider simplificado de rampa ou outro método validado, aparência de subida por pose e ajuste de pés. Não teleportar, não falsificar altura. Preservar subida/descida do Corujal e portas com autorização.

## 035. Salas de aula singulares
Aplicar ficha artística do Comando Mestre a cada espaço. Diferenciar proporção, entrada, arranjo de bancadas, foco docente, equipamento, luz, parede de fundo, piso, teto e área de demonstração. A Sala de Magia Teórica não deve parecer a de Defesa, nem Poções parecer laboratório de Transfiguração. Salas avançadas permanecem seladas até as regras de ano e domínio; estações introdutórias do Ano 1 não justificam abrir suas salas futuras. Mostrar o professor e instrumento em enquadramento de interação.

## 036. Biblioteca Central e mezanino
Construir estantes com módulos de volumes, corredores de leitura, pilares, passarelas, mesas e iluminação quente desenhada. Livros de leitura real têm identificador, capa autoral, conteúdo e estado de descoberta; volumes decorativos não prometem leitura. Mesas e cadeiras com uso contextual. Acesso ao mezanino por escada legítima, visão inferior/superior coerente, sem recarga que derrube personagem. Descarregar seções ocultas e instanciar livros repetidos; não criar centenas de materiais.

## 037. Grande Salão e Refeitório
Desenvolver salão com escala reconhecível, mesas das três casas, mesa docente, espaço de cerimônia canônico, painéis e janelas originais. Dispor trajetos de chegada, assentos, transições de alunos e ponto focal definido para cada evento. Banquete usa ações de sentar, conversar e comer cercadas de objetos reutilizados. Criar palco de cerimônia no próprio salão, não duplicar o mapa inteiro. Implementar multidão econômica com personagens próximos e representação distante, sem prometer todos os alunos simultaneamente simulados.

## 038. Estufas e reserva
As três estufas reais — Botânica, Ervas e Coleções — recebem arquitetura de vidro, treliças, irrigação, bancadas e espécies visualmente distintas. Em câmera próxima, folhas, terra, vasos e etiquetas precisam ter escala; preservar transparência simples e recorte seletivo do telhado na isometria. A primeira visita mostra entrada, estrutura e espécime principal. Aulas supervisionadas usam ferramentas e efeitos próprios da planta. Reserva botânica e jardins conectados por rotas legítimas; não transformar estufa em cópia de cenário externo.

## 039. Torre do Relógio e Corujal
Relógio com pêndulo e engrenagens de movimento lento, fases legíveis e desligamento visual fora de alcance. Preservar Odran Bellaforte como personagem único, localização/contexto Q24 e comportamento aprovado. Não duplicá-lo como retrato e fantasma sem regra do cânone. Corujal conserva três níveis físicos e quatro corujas animadas; adicionar detalhes de poleiros e correspondências quando autorizadas. Câmera em espiral não deve atravessar aberturas; cartas persistem independentemente de animação de voo.

## 040. Exterior do castelo e Floresta dos Ecos
Refinar silhueta externa com telhados, torres, contrafortes, janelas, volumes e conexão coerente com interiores. Não usar fachada completa de outro jogo como planta. Vegetação e caminhos autorais, gradação de detalhe próximo/distante. A Floresta dos Ecos continua proposta sujeita ao cânone, com bosque supervisionado no Ano 1 e expansão futura por permissões. Não introduzir clima/estações visuais rejeitados. Não liberar conteúdo futuro por aproximação de câmera; demonstrar setores construídos versus selados.

# D — ARTE DE PERSONAGENS, ATUAÇÃO E NPCS

## 041. Rig e esqueleto
Manter skeleton de referência e esqueleto compartilhado entre personagens compatíveis. Projetar articulações de cabeça, tronco, quadril, braços, mãos e pernas com pesos limpos e posição de repouso. Preservar exportação GLB e regras Blender aprovadas; nenhuma mudança de pipeline que viole gate anterior. Testar pele/roupa em torsão, sentar, subir escada e conjurar. Evitar um rig exclusivo completo para cada figurante; propor níveis de detalhe de personagem com redução de ossos influentes apenas se compatíveis.

## 042. Rosto expressivo econômico
Criar um conjunto pequeno de expressões: neutra, alegria discreta, surpresa, preocupação, concentração, desaprovação, cansaço e resolução. Usar poucos morph targets, poses de sobrancelha/pálpebra ou solução estilizada compatível com modelo. Piscar em intervalos variados, olhar orientado ao interlocutor e boca com gestos simples durante fala escrita, sem áudio ou sincronização labial externa. Testar expressões combinadas e retorno neutro. Não perseguir fotorrealismo nem inflar malha apenas para close.

## 043. Roupas e silhueta
Preservar trajes, cores de casa e distinção de professor/aluno. Aplicar variações originais por acessórios, corte, cabelo e postura, não apenas recolorir rostos. Barra de capa e cachecol podem usar ossos leves ou deformação procedural limitada; sem simulação de tecido pesada. Texturas/atlas compartilhados, evitar troca constante de materiais. Em câmera próxima, impedir clipping significativo de mãos, pernas e roupa ao interagir, e esconder pequenos erros fora de vista quando solução simples for melhor.

## 044. Catálogo de movimento
Definir animações reutilizáveis: idle, caminhar, girar, parar, corrida apenas se autorizada, subir/descer, sentar/levantar, abrir porta, apontar, examinar, ler, escrever, pegar/largar, regar, misturar, observar telescópio, gesticular, conjurar, reagir, celebrar, conversar e repousar. Cada clip especifica duração, loop, marcadores de ação, entrada/saída, alvo e fallback. Separar animação decorativa de ação que altera estado; não completar missão por um clip executado.

## 045. Locomoção e transições
Usar blend controlado de idle, deslocamento, giro e escada conforme velocidade física. Não misturar deslocamento de animação root motion com movimento do controlador se resultar em deslizamento ou duplicação. Caminhar deve ter passada proporcional à velocidade. Corrigir rotação brusca, pés atravessando chão, deslizamento em parada e poses de escada incompatíveis. Para subida, adaptar passo/IK simples quando orçamento permitir, fallback em pose específica. Testar joystick, diagonal, mudança de direção e câmera em tempo real.

## 046. Interação com assentos
Bancos, cadeiras, poltronas e camas apropriadas têm ponto de aproximação, pose, orientação, superfície e liberação. Jogador aproxima fisicamente, alinha ao móvel, senta/repousa e levanta sob comando. Evitar atravessamento, assentos ocupados e teleporte através de parede. NPC usa mesmo contrato de ocupação. Liberação em cancelamento, fechamento de cena, save/reload e troca de setor. Revisar os bancos já auditados no Lote 7 sem invalidar aprovações por mudanças não relacionadas.

## 047. Mãos, instrumentos e objetos
Usar sockets/marcas de encaixe para livros, ferramentas, frascos e materiais fictícios. Marcador no clip determina quando objeto sai da bancada ou retorna. A lógica valida item, alcance e permissão antes de animação; resultado ocorre em evento idempotente. Não criar cópia persistente ao cancelar. Mãos e objeto devem parecer conectados na câmera próxima; soluções simples como duas poses de mão, alinhamento calculado e alvo fixo são aceitas. Testar direita/esquerda conforme rig existente.

## 048. Atuação em diálogos
NPCs olham para o jogador, alternam mãos, postura e expressão conforme texto e consequência. Protagonista também reage: assentir, recuar levemente, olhar para objeto, demonstrar surpresa ou concentrar-se. Usar catálogo pequeno de gestos parametrizados em vez de animações exclusivas para toda frase. Não exagerar movimentação de boca ou braços, não prender NPC em loop de falar após conversa. Guardar estado de missão e afinidade apenas por escolha confirmada.

## 049. Vida escolar e agenda
Representar rotinas por agenda lógica do horário fictício: aula, corredor, biblioteca, refeição, atendimento e repouso. Agentes distantes têm só estado lógico e destino, sem animação, pathfinding contínuo ou física. Instanciar atores próximos com posição segura e rotina correspondente. Não aparecer/desaparecer diante do jogador em campo de visão salvo causa explicada. Caminhos evitam portas seladas e congestionamento; NPC necessário à missão deve estar alcançável ou indicar próximo horário interno, sem espera real obrigatória.

## 050. Navegação econômica
Usar grafo de pontos/rotas compatível com mapa existente e obstáculos estáveis; não impor sistema de navmesh pesado sem prova. Calcular caminho sob demanda, reutilizar rotas e escalonar recálculo. NPC evita colisão simples com protagonista, sem empurrá-lo de escada ou bloquear passagem crítica. Se preso, recuperar em ponto seguro fora de visão e registrar diagnóstico. NPCs de cutscene usam marks controladas e não entram em rotinas concorrentes.

## 051. Multidão e cerimônias
Não renderizar esqueleto de alta complexidade para todos os alunos. Proposta inicial: 4–8 atores principais próximos, 8–16 secundários simplificados e figuras distantes em baixo LOD conforme medição; números são hipóteses, não metas obrigatórias. Compartilhar clips, atlas e variar fase de animação. Figuras de fundo não são NPCs conversáveis se não tiverem ator lógico. Usar composição, mesas e planos de reação para transmitir salão habitado sem lotação artificial. Transições de grupo sem aparecimento visível indevido.

## 052. Professores, monitores e relações
Manter nomes, disciplinas, casas, cargos e agenda conforme cânone. Professores demonstram instrumentos e orientam ações; alunos ajudam, discordam, agradecem ou reagem a escolhas persistentes. Relação não deve exigir diálogos repetidos para acumular pontos. Detenção, dever e monitoria usam causas e consequências explicáveis, sem inventar punição por controle perdido. Temporus preserva orientação contextual e não deve interromper todas as cutscenes. Dar a cada personagem principal postura e gestos reconhecíveis.

## 053. Criaturas, fantasmas e retratos
Criaturas autorais recebem silhueta, postura, repouso, curiosidade e resposta segura ao ambiente. Estudo não significa combate. Fantasmas conservam identidade e pistas específicas, com transparência econômica e saída de cena. Retratos podem olhar, mover-se discretamente, mudar expressão e conversar por texto; usar plano ou modelo simples conforme necessidade. Retratos não são automaticamente portas secretas. Preservar Guardião Aurora, Odran e regras de atlas/alcance já aprovadas, sem confundir entidades.

# E — MOTOR DE CENAS E NARRATIVA EM TEMPO REAL

## 054. Arquitetura de cinematografia
Criar uma camada de sequências orientada a dados integrada ao motor de missões. Uma cena declara id, revisão, condição, setor, atores, marks, câmera, planos, falas, gestos, animações, VFX, eventos lógicos, pontos seguros, skipPolicy e retorno. Não hardcodar lógica narrativa dentro de animações ou em setTimeout solto. Eventos são sequenciais e canceláveis, resolvem promessas/estado com timeout e fallback. Usar câmera única e cenário real do jogo.

## 055. Entrada de cena
Validar missão, ano, permissão, localização, atores, recursos e disponibilidade da câmera. Pré-carregar apenas microconjunto necessário ao próximo plano; nunca abrir ala selada. Capturar pose/controle/HUD/owner anteriores. Posicionar NPCs por rota ou preparação discreta, não transportar protagonista através de obstáculo. Usar ponto de início explícito por interação ou evento narrativo aprovado. Não iniciar repetidamente por mero atravessamento de gatilho.

## 056. Gramática de planos
Usar plano geral de localização, plano médio do protagonista/interlocutor, detalhe do gesto/instrumento, reação e plano de resultado. Cena de aula mostra professor, ferramenta e execução; cena de mistério mostra evidência, interpretação e reação; cerimônia mostra escala, participantes e resultado. Evitar corte a cada segundo, travellings longos, câmera tremida ou clonagem de enquadramentos da referência. Respeitar eixo entre atores e continuidade espacial.

## 057. Duração, leitura e ritmo
Propostas: introdução de recinto 4–8 s; demonstração simples 6–12 s; diálogo encenado guiado pelo texto; magia/transfiguração complexa 8–18 s; cerimônia com segmentos navegáveis, não longa espera obrigatória. Duração ajusta à ação e legibilidade, não é quota. Texto em português, avançar por toque, sem depender de áudio. Ações relevantes podem interromper a espera; cenas já vistas puláveis e revisitáveis no contexto apropriado.

## 058. Marcas de personagem
Cada mark tem posição válida, orientação, ocupação, pose, caminho e tolerância. Durante cena, impedir que rotina normal reposicione ator. Validar altura e piso. Usar aproximação curta visível quando necessário. Se um ator não chegar, usar diálogo seguro ou reenquadrar sem duplicar NPC, registrar falha e não conceder objetivo ausente. Não transportar personagem para recinto fechado através de mark de cena.

## 059. Eventos idempotentes
O evento de conclusão de missão, recompensa, afinidade, pontuação, habilidade, carta ou concessão de item possui chave estável por acontecimento. Estado registra execução confirmada; repetir, pular ou recarregar cena nunca materializa prêmio duas vezes. Separar flags de cena exibida, ação executada e resultado validado. Uma cutscene ilustrativa não comprova que o aluno fez aula. Se skipPolicy exigir prática, pular apresentação retorna à prática, sem marcá-la concluída.

## 060. Cancelamento, pausa e recuperação
Cena deve oferecer pular quando narrativamente permitido, saída de inspeção, pausa por menu e recuperação após interrupção do sistema. Definir checkpoints: antes do compromisso lógico, após ação validada e após conclusão. Se fechar navegador antes da confirmação, voltar ao último ponto seguro sem duplicar efeitos. Se evento confirmado, reabrir de modo consistente. Liberar input, câmera, animações, ocupação, VFX e luzes no encerramento normal, cancelado ou exceção.

## 061. Primeira visita a um recinto
Primeira entrada válida pode acionar apresentação breve: plano da entrada, arquitetura característica, instrumento em ação ou professor trabalhando e retorno ao jogador. Disparar uma vez por save/recinto, com replay opcional se aprovado. Não usar cutscene para revelar informação que deveria ser descoberta. Em câmera isométrica automática para jogador sensível, fornecer alternativa estática ou sequência reduzida. Registrar apenas visita real, não carregamento de asset.

## 062. Grimório e replay
Demonstrações dos feitiços aprendidos podem ser revistas no grimório sem adquirir magia, repetir recompensa ou abrir recinto. Reusar sequência em contexto seguro, pose e alvo válidos, ou visualização isolada leve se necessária. Não carregar segundo mundo completo ao abrir menu. Mostrar nome, finalidade, gesto, alvo permitido e efeito. Replay não deve ser obrigatório para prosseguir. Cancelar fecha a sequência e restaura menu/câmera, não deixa luz ligada.

## 063. Jornada inicial e cerimônia
Preservar roteiro executivo de Ano 1 e Bacia da Primeira Luz, perguntas, escolha e regras das três casas. Melhorar o evento por aproximação, reação visual autoral, gestos de docentes e alunos, planos do salão e transição para convívio. Sem copiar cerimônia da franquia de referência. Não alterar a atribuição de casa com fins cinematográficos. Controlar skip para perguntas obrigatórias continuarem necessárias, salvar escolha única e provar recarga e retorno.

## 064. Aulas encenadas
Fluxo comum: entrada autorizada, motivo da aula, professor apresenta conteúdo, demonstração em tempo real, estudante pratica, feedback por consequência, avaliação/registro conforme etapas aprovadas e retorno à exploração. Preservar as 40 aulas catalogadas, nove disciplinas e oito etapas existentes a reconciliar, não inflar contagem. Variar execução por disciplina, nunca transformar toda aula em tocar cinco vezes no HUD. Demonstrar uma aula de cada disciplina na matriz de testes.

## 065. Diálogos ramificados e consequências
A escolha é evento de jogador com identificador, condição, alternativa e resultado explícitos. Rotas devem convergir quando apropriado sem tornar escolhas ilusórias; diferença pode residir em relação, informação, reação e acesso legítimo, não necessariamente novo mapa. NPC reconhece ação anterior. Não reescrever passado canônico nem criar conflito com roteiro de 60 missões. Cenas alternativas são vistas conforme decisão real, não selecionadas aleatoriamente apenas para variedade.

## 066. Cerimônias anuais e competição
Criar cena própria de balanço das três casas com resultado produzido pelo estado canônico, reação do grupo vencedor e reação dos demais, seguida de retorno navegável. Todos os resultados aprovados devem funcionar em fixtures, inclusive empate se regra definida. Não escolher vencedor na animação ou manipular placar para protagonista. A temporada escolar é narrativa, não exigência de estações climáticas. Encerramento do Ano 1 não abre anos futuros automaticamente sem requisitos.

## 067. Acontecimentos cotidianos e disciplina
Microeventos: grupo chega ao corredor, aluno consulta livro, professor demonstra mecanismo, mensagem chega ao Corujal, NPC convida para estudar, retrato reage a descoberta. Cada evento tem condição, cooldown e encerramento, sem bloquear percurso. Detenção usa atividade educativa real, supervisor e recuperação de confiança quando canônica. Erro de toque, câmera ou tentativa inválida não gera sanção. Deveres têm origem em aula, ação física, prazo fictício flexível, entrega e feedback.

## 068. Caminho narrativo e continuidade
Ano 1 continua com 12 capítulos e 60 missões efetivamente jogáveis conforme roteiro aprovado. Não adicionar centenas de cutscenes como sinônimo de missões, nem exigir completar toda expansão antes do primeiro piloto. Mapear cada cena a missão/aula/atividade, distinguir apresentação, diálogo e ação real. Anos 2–8 e carreiras ficam no Lote 9; arquitetura pode estar prenunciada, mas sem acesso, spoilers ou promessa de conteúdo entregue. Registrar dependências e conflitos de cânone antes de execução.

# F — MAGIA, INSTRUMENTOS E INTERAÇÕES COM PROFUNDIDADE

## 069. Conjuração completa e leitura visual
Cada feitiço tem preparação corporal, gesto específico, origem visual na mão ou instrumento canônico, trajetória/efeito, reação do alvo e encerramento. Definir antecipação, emissão, contato, consequência e recuperação em timeline. A câmera evidencia o gesto sem bloquear o jogador em conjuração cotidiana. VFX respeita direção, distância, colisores e validade do alvo. Falha oferece indicação legível e não produz efeito válido por engano. Não acrescentar feitiços de outro jogo nem confundir demonstração com domínio.

## 070. Cinco magias existentes como regressão
Lumen, Clarus, Ventus, Motus e Aqua Minor são os cinco comportamentos já relatados; inspecionar código/fixtures para confirmar semântica exata antes de alterar. Gerar tabela com alcance, alvos, efeito, duração, cancelamento, persistência, luz, animação e testes atuais. Em seguida melhorar gesto e apresentação sem mudar a função aprovada. Exigir demonstrações de alvo válido, inválido, fora de alcance, permissão negada, cancelamento e recarga. Dez magias planejadas para Ano 1 e oitenta no currículo completo não equivalem a dez/oitenta implementadas.

## 071. Transfiguração em 3D
Quando habilidade e alvo forem autorizados, mostrar continuidade de forma e material. Preferir morph entre topologias compatíveis, deformação parametrizada ou transição em fases com partes que se reorganizam. Não prometer morph arbitrário entre quaisquer meshes. Preparar malha de partida, intermediárias se necessárias, destino, materiais e limites de colisão. Durante mudança, controlar interação e evitar penetrar o chão/personagem. Trocar estado lógico e colisor no momento validado; reversão retorna à forma correta. Usar efeito emissivo breve sem esconder toda transformação atrás de fumaça.

## 072. Magia com até cinco luzes
Manter três fontes ambientais/contextuais conforme orçamento aprovado e reservar a quarta e quinta exclusivamente a magia, temporárias, se passarem testes. Um pool global controla prioridade, duração, reset e liberação inclusive em skip e mudança de setor. Não criar uma luz por partícula, projétil ou vela. Emulsão visual alternativa com material emissivo, textura animada e iluminação pintada sobre alvo. Se perfil leve reduzir luzes mágicas, preservar cor, trajetória, resultado e legibilidade. Medir picos durante dois efeitos simultâneos, não só repouso.

## 073. Poções e Alquimia contextualizada
Bancada com recipiente, ferramentas, ingredientes fictícios e suporte de registro. Câmera de foco mostra mãos e caldeirão; selecionar ingrediente por interação física, inserir conforme exercício, observar cor/bolhas e registrar resultado. Simular estado visual por material e poucos elementos, sem fluidos volumétricos. Cada exercício tem receita fictícia canônica, sequência, critérios, correção e segurança narrativa. Alquimia avançada não libera recintos futuros; usar apenas componentes autorizados. Não inserir receitas químicas reais.

## 074. Herbologia com resposta física
Plantas fictícias com folha, caule, flor e vaso distintos, espécies identificáveis pela forma. Aula envolve observar, comparar, regar, repor substrato fictício ou transplantar somente quando permitido, e preencher herbário. Ferramenta encaixa na mão, planta reage por pequena deformação e material, etiqueta/registro confirma espécie. Não animar cada folha com skeleton; compartilhar deformações por shader simples ou poucos ossos. Renderizar vegetação detalhada próxima e LOD distante. Erro de avaliação permite repetir sem perder progresso legítimo.

## 075. Astronomia e instrumentos
Telescópio articulado em eixos limitados, lente/material simples, ponto de observação estável, carta celeste original. Jogador orienta instrumento, observa padrão e registra conforme aula. Não criar render target em alta resolução permanente: céu e campo de visão podem usar composição econômica ou câmera contextual sem render simultâneo. Distinguir observação real, leitura de carta e prova. Respeitar observação supervisionada às 21h internas quando prevista; sem espera de relógio real. Não abrir observatórios avançados antes de permissão.

## 076. Magia, Defesa e Caligrafia Rúnica
Magia prática usa alvos com resposta e distâncias reais. Defesa usa objetos de treino, proteção e reação supervisonada conforme competências; arena de duelos futura segue ano autorizado. Caligrafia Rúnica usa placas, ferramentas, traço visual e leitura por contexto, com alternativa de selecionar nós para acessibilidade. Runas próprias e sem desbloqueio universal de portas. Professor demonstra e aluno executa. Não usar a mesma sequência de botões como mecânica de todas as três disciplinas.

## 077. História, Criaturas e Música Arcana
História envolve fontes, documentos, cronologia e interpretação, nas áreas de estudo legitimamente mapeadas. Introdução às Criaturas envolve comportamento, distância e observação; recintos avançados permanecem selados. Música Arcana usa correspondência de glifos, pulsos e ressonância visual sem som, com alternativa sem tempo preciso. Manter nomes das nove disciplinas reconciliados com currículo real, não substituir pelo rótulo genérico da proposta. Exercícios registrados apenas após ação validada.

## 078. Livros, retratos e mecanismos
Livros reais: abrir, exibir texto autoral, folhear, fechar e registrar descoberta. Estantes: catálogo temântico e ponto de retirada autorizado. Retratos: animação e conversas contextualizadas, pistas só quando reveladas; sem personagens externos. Armaduras: reação leve por proximidade, gesto/retorno; não declarar conversa se decorativa. Mecanismos: engrenagens e ponteiros com estados observáveis, pistas e consequência persistente. Espelhos originais podem usar superfícies estilizadas e imagens autorais sem MirrorTexture/reflexos pesados.

# G — OTIMIZAÇÃO GRÁFICA E COMPATIBILIDADE

## 079. Limites de renderização e margem
Preservar limites globais de 150 draw calls, 105 MiB estimados de recursos gráficos e 3 luzes ambientais; até 5 luzes somente habilitadas nas condições autorizadas da seção 072. Não utilizar a diferença entre o pico anterior de 59 e o teto 150 como licença para preenchê-lo. Proposta de alerta interno: 120 draw calls e 85 MiB, reservando margem para transição, atores e magia. Teto conta cena inteira, não valor por recinto somado. Monitorar shaders, geometria, overdraw e frame time além dos três números.

## 080. Orçamento de triângulos por perfil
Usar perfis já propostos no Comando Mestre: compacto 12–25 mil triângulos estáticos visíveis, médio 20–45 mil, grande 40–85 mil, monumental 55–110 mil. São pontos de partida locais para geometria, não medições, teto global ou reserva independente. Propostas para personagem principal próximo: 3–8 mil triângulos, NPC principal 2–5 mil, secundário 1–3 mil, distante abaixo de 1 mil quando visualmente aceitável. Contar estáticos, instâncias visíveis, skinning, acessórios, VFX e vizinhos. Calibrar pelo iPhone real; nunca degradar silhueta próxima para bater número arbitrário.

## 081. Níveis de detalhe e culling
Cada asset significativo define LOD0 próximo, LOD1 intermediário, LOD2 distante e representação mínima quando apropriada. Propor reduções aproximadas de 30–50% e 60–80% de triângulos nos LODs, com transições por tamanho projetado e histerese. Não exigir esses percentuais onde geometria simples já é eficiente. Frustum culling por grupos, recorte de teto/parede e visibilidade por setor/portal CPU-side; occlusion queries GPU só se demonstrar ganho. Não introduzir passagens extras de renderização para esconder geometria barata. Comparar popping e cobertura na câmera próxima e isométrica.

## 082. Streaming setorial
Mundo lógico separado dos recursos visuais. Setor atual completo, vizinho alcançável pré-carregado de forma limitada, demais representações distantes leves ou descarregadas. Portas/escadas definem fronteiras sem alterar permissão. Ativos compartilhados têm contagem de referência ou contrato de propriedade e descarte. Pré-carregar previsão por direção/portal, cancelar pedidos obsoletos, limitar concorrência e pico de memória. Não descarregar piso/collider enquanto personagem ainda estiver nele. Quando recurso não estiver pronto, manter último estado seguro e feedback breve, não tela preta ou queda no vazio.

## 083. Atlas, texturas e pixel density
Usar atlas compartilhados de 512, 1024 ou 2048 conforme tamanho projetado e análise A/B. Detalhes vistos em foco podem justificar tile pequeno ou página dedicada, não textura 4K por móvel. Textura de 2048 RGBA8 sem compressão ocupa cerca de 16 MiB antes de mipmaps; não confundir peso PNG/GLB com custo GPU. Mipmaps, gutters e padding evitam sangramento. Compressão GPU compatível com WebKit e fallback local testados; incluir custo de transcode/pico de memória. UI e texto nítidos fora de atlas de cenário quando apropriado. Preservar consistência de cor/espaço de cor e UVs.

## 084. Materiais, batches e instâncias
Limitar variantes; agrupar meshes estáticas por material, recinto e necessidade de culling. Repetições de colunas, livros, degraus, cadeiras, vasos e árvores podem usar instancing/thin instances conforme compatibilidade de versão. Objetos que exigem estado individual mantêm identidade lógica e representação apropriada, sem instanciar de forma que impeça abrir ou mover. Evitar duplicar material apenas para tint que pode ser parametrizado. Não juntar todo castelo em mesh único: culling, streaming e recorte perderiam granularidade.

## 085. Iluminação rica sem custo excessivo
Combinar luz ambiental e direcional conforme sistema vigente, AO pintado/vertex colors, emissivos, detalhes de luz em atlas e luz pré-calculada onde couber. Não depender de iluminação global dinâmica, bloom pesado, sombras de todas as velas ou render targets de reflexo. Preservar exteriores frios/interiores quentes e paletas de cada ficha; contraste entre objeto interativo e fundo. Sombras de contato econômicas sob personagens/objetos, testar em escadas e close. Se sombras dinâmicas forem usadas, orçamento e alcance explícitos e medidos, sem alterar proibições vigentes.

## 086. Animações, coleções e trabalho por frame
Atualizar animações dos atores próximos completos, secundários em frequência menor quando não em foco, distantes por representação lógica. Limitar atualização de mecanismos e vegetação fora de visão. Pool de partículas, luzes e pequenos props temporários, sem crescimento indefinido. Índice espacial para interação por proximidade; eventos em vez de varrer todos os objetos a cada frame. Evitar new arrays/vectors/materiais no hot path sempre que medição indicar pressão de GC. Registrar CPU de animação, lógica e render.

## 087. Transparência e efeitos
Reduzir camadas transparentes em estufas, fantasmas, vidros, fumaça, magia e folhagem. Usar alpha test em folhagem quando adequado e blend simples nos casos necessários; observar halos e ordenação. Não adicionar refração, fluidos, partículas volumétricas, GlowLayer, MirrorTexture ou outros recursos proibidos pelo projeto. Proposta inicial de pool de 64–128 partículas visíveis para magia, ajustada por perfil; preferir poucos efeitos desenhados fortes a milhares de partículas. Efeitos acabam e liberam recursos em saída ou skip.

## 088. Perfis adaptativos e resolução
Criar perfis conservador, equilibrado e aprimorado se compatível com o engine e controles atuais, sem forçar troca por modelo de iPhone presumido. Priorizar reduzir detalhes distantes, partículas, lógica de NPC invisível e resolução interna antes de reduzir geometria/material próximo. Resolução interna proposta 0,75–1,0 do alvo calibrado; UI mantém resolução legível. Usar janela de telemetria, histerese e mudança gradual, nunca oscilar por frame. Oferecer ajuste manual e respeitar preferência. Manter experiência funcional mesmo com perfil conservador, sem suprimir interação/cena narrativa.

## 089. Performance real, não somente contadores
Meta proposta para dispositivo físico: 30 fps sustentados como piso de design, 60 quando estável, medir median/p95/p99 de frame time, travadas, primeiros frames após streaming, tempo de carregamento, resposta a toque, aquecimento perceptível e recuperação. Propor p95 de frame time até 50 ms e investigar frames acima de 100 ms fora de carregamento; formalizar metas com resultado real, não prometer. CI software/SwiftShader tem gates próprios já aprovados (inclusive fpsAverage >= 3.5 e evidência de mediana quando aplicável); não interpretar esse mínimo como fluidez no iPhone. Comparar mesma resolução e percurso.

## 090. Pipeline GLB e ativos locais
Modelar no Blender, exportar GLB/glTF com transforms/pivôs/UVs e materiais compatíveis, validar modelos e otimizar com ferramenta já autorizada localmente. Verificar escala, eixos, animações, skeleton, pesos, bounding volumes, nomes estáveis e tamanho comprimido/descomprimido. Respeitar gates históricos do projeto, incluindo regras de export_skins somente na fase autorizada, chamadas Blender com código de saída e evidências obrigatórias conforme branch/etapa. Não introduzir dependência remota ou converter pipeline por conveniência. Manter fontes editáveis e manifest de assets.

## 091. Browser, Safari e ciclo de vida
Testar WebKit automatizado e Chromium separadamente, não confundir os dois com iOS físico. No Safari, validar perda/restauração de contexto WebGL, suspensão do app, retorno, ligação entre setor e recursos, orientação, resize, pointer cancel e situação offline conforme capacidades atuais. Se contexto não recuperar, oferecer retorno ao último save válido sem perda de progresso. Não pedir instalação de software pago. Não capturar dados pessoais ou usar telemetria externa; logs locais/exportáveis, sem enviar segredos.

# H — IMPLEMENTAÇÃO, EVIDÊNCIAS E APROVAÇÃO

## 092. Contratos de dados e telemetria
Criar contratos seguindo convenções reais do repositório, sem inventar caminho obrigatório. Conceitualmente, CameraZone contém recinto, envelope, modos permitidos, occluders, marks e fallback; SceneSequence contém gatilho, duração/planos, atores, eventos e pontos seguros; ActorProfile contém rig, materiais, LOD, clips e agenda; InteractionProfile contém objeto, ação, requisitos, pose e efeito. IDs estáveis e schema versionado. Telemetria de desenvolvimento registra modo, setor, andar, triângulos, draws, luzes, recursos estimados, atores, partículas, frame time, carregamento, erros e owner de input; sem expor dados sensíveis.

## 093. Ordem operacional e fatiamento
Etapa A: congelar baseline, inventário e contratos. B: piloto de câmera híbrida + controles + colisão + save no Pátio/Hall. C: piloto de interior completo na estufa, teto e instrumentos; D: personagem, rig e atuação em sala/diálogo. E: magia e sequência de aula reutilizável. F: biblioteca, salão e multidão/cerimônia. G: átrio, escadas, Corujal, torres e setores restantes autorizados segundo ordem do Comando Mestre. H: reconciliação das 52 fichas, Ano 1 e regressão integral. Cada etapa tem build testável e evidência; se houver interrupção, registrar checkpoint real, falhas e próximo passo. Não abrir lote paralelo.

## 094. Matriz de testes obrigatória
Para cada modo de câmera: iniciar, trocar, girar, aproximar, caminhar, interagir, entrar/sair, escada, porta, menu, pausa, recarregar, suspensão, cancelamento e fallback. Para cada cena: primeira execução, replay, skip, interrupção pré/pós-evento, ator ausente, recurso indisponível, permissão negada, transição e save. Para cada família de objeto: uso válido/inválido, alvo ocupado, retorno e persistência. Executar regressão dos 39 grupos de ações existentes, sem tratar grupos como 39 objetos. Reconciliar evidência de bancos, Corujal e demais divergências com último SHA. Nenhum teste pode ser removido para conseguir verde.

## 095. Sessão prolongada e cenários de estresse
Executar no candidato exato sessão mínima de 30 minutos com setores autorizados, rotas, idas/voltas, troca de câmera, aula, inspeção, cutscene com skip, NPCs, duas magias simultâneas autorizadas, corredor, escada, save/reload, leituras por setor e estabilização. Registrar duração efetiva, amostras, estabilidade de mesh/material/texture/geometry, picos e percentis, log de errors e requisições externas. Incluir Hall cheio representativo, estufa transparente, átrio vertical e corredor estreito. Comparar picos durante streaming, não apenas repouso. Não fingir iPhone físico com emulação.

## 096. Entregáveis visuais
Para cada ambiente autorizado e piloto: captura antes/depois com mesma câmera, captura 3/4 com HUD, captura próxima, close do objeto-chave, vista de teto/parede, momento de interação e prova de retorno. Para ambiente selado: imagem externa legítima e inspeção isolada rotulada quando construída. Gravar cenas curtas de prova da câmera, escada, animação, magia, diálogo e cerimônia se possível a custo zero e sem áudio; vídeos são artefatos de validação, não assets embarcados. Identificar SHA, recinto, fixture, câmera, resolução, perfil e estado. Não usar render Blender isolado como prova de gameplay.

## 097. Entregáveis de engenharia e relatório
Entregar diff, SHA base/candidato, manifest de assets/licenças, schemas, tabela de câmera por recinto, catálogo de animações, timeline de cenas, mapa cena–aula–missão, matriz de permissão, migração/rollback de saves, logs CI, relatório soak JSON e resumo legível. Tabela por setor: perfil, triângulos visíveis, draws média/pico, recursos estimados, luzes, NPCs, texturas, frame time median/p95/p99, carregamento, erros e comparação baseline. Relatório visual: notas 0–5 por arquitetura, identidade, câmera, atuação, interação, narrativa e performance, com evidência por nota. Relatar custo adicional efetivo, alterações de dependências e limitações.

## 098. Aprovação condicional e bloqueios
PASS exige comprovação no candidato exato; PARTIAL significa implementado parcialmente; FAIL bloqueia; NOT TESTED identifica ausência de prova; SPECIFIED é apenas projeto. Não declarar nota 5 por screenshot ou teste unitário isolado. Falha de controle, save, permissão, progressão, colisão, retorno de câmera, prêmio duplicado, crash, dependência externa proibida ou estouro de orçamento é bloqueio. Ausência de iPhone físico impede declarar desempenho físico aprovado; aprovação condicional pode ser proposta apenas para o alcance de evidência disponível, explicitando o teste faltante e sem autorizar publicação. Se perfil avançado falhar, manter isometria funcional e restringir modo próximo a setores comprovados, sem dizer que todo o modo foi concluído.

## 099. Aceite final
O jogador precisa conseguir: explorar na isometria preservada, alternar para câmera próxima onde liberada, andar e subir/descer sem colisões, entrar em sala e perceber identidade arquitetônica, conversar com atuação, usar objeto em foco, assistir a demonstração e pular quando permitido, retornar ao controle, salvar, reabrir e continuar no estado correto. Concluir jornada do roteiro autorizado e regressões. Comparar qualidade gráfica e recursos com base do Lote 7. Reportar separadamente entrega no código, build, testes automatizados, inspeção visual, iPhone físico, autorização e publicação. Nenhum relatório pode afirmar "totalmente fiel" sem especificar a quais critérios de Aurora e quais evidências se refere.

## 100. Ordem final de execução
Finalize o Lote 7 sem ampliar seu escopo. Integre este complemento exclusivamente ao Lote 8 e à especificação de 105 diretrizes + 52 recintos; preserve a progressão do Ano 1, restrições e planejamento do Lote 9. Trabalhe em branch isolada conforme regras vigentes, nunca alterar main nem produção, não acionar deploy automático ou novo gasto. Não substitua entrega por planejamento interminável: implemente fatias verticais, valide, documente, corrija e só amplie após evidências. A meta é uma Academia Aurora com profundidade tridimensional, beleza autoral, vida, interação e acontecimentos inesquecíveis, preservando a leveza e a fluidez no máximo que for comprovado no iPhone. Solicite autorização explícita para publicação depois de entregar o pacote completo de evidências.

---

# Anexo A — storyboard técnico ilustrativo (original, propostas a mapear ao cânone)

Cada exemplo abaixo é um modelo de encenação, não uma nova missão, fala canônica ou promessa de duração.

**Entrada na Estufa de Botânica:** A câmera isométrica acompanha a chegada pela porta válida. O jogador aceita a apresentação; plano geral interno revela as treliças e canteiros, plano médio mostra o docente preparando uma muda, detalhe da folha e do vaso, retorno ao protagonista. Na prática, jogador seleciona o espécime correto, observa sua reação e registra. Chave de primeira visita não marca atividade concluída. Encerramento devolve exatamente a câmera e os controles anteriores.

**Aprendizado de uma magia conhecida:** Professor se posiciona em mark validada; demonstra preparação, gesto e efeito sobre alvo autorizado de acordo com a magia real. Plano breve acompanha contato/reação. Jogador recebe controle e pratica. Grimório registra demonstração somente se aprendizagem for validada. Em replay não há progressão. Ao lançar normalmente, usar efeito no mundo sem repetir cinematografia.

**Primeira investigação autorizada de retrato:** Protagonista aproxima-se fisicamente, aceita diálogo, moldura reage com movimento e olhar, plano de dois atores ou close econômico revela detalhe relevante. Texto apresenta pista original conforme roteiro; escolha registra descoberta válida. Se não houver permissão para passagem, esta continua fechada. Encerramento restaura câmera e permite examinar outras áreas.

**Observação no telescópio:** Entrada autorizada, enquadramento professor–instrumento, jogador alinha e observa o padrão celeste original, registra leitura. Se sair antes de concluir, preservar etapas que já foram confirmadas conforme contrato da aula. Sem câmera extra renderizando permanentemente; sem descoberta de carta não observada.

**Resultado das casas:** Salão real com grupos organizados, docente apresenta classificação por texto, plano de reação do grupo correspondente, celebração e encerramento. Resultado veio do estado persistido, não da câmera. Testar cada casa e empate somente se regra aprovada. Jogador retoma controle no salão sem perder posição ou duplicar prêmio.

# Anexo B — exemplos de contratos conceituais (adaptar à arquitetura real)

- CameraZone: roomId, floorId, modesAllowed, bounds, preferredPose, occlusionGroups, cameraCollisionGroups, anchors, fallbackMode, accessibilityOverrides.
- SceneSequence: sceneId, version, requirements, actors, marks, shots, subtitles, clipEvents, commitmentKeys, skipPolicy, checkpoints, cleanup, returnMode.
- InteractionProfile: actorId/objectId, permittedActions, reach, facing, requiredCompetence, approachMark, clip, actionMarker, effect, failureFeedback, savePolicy.
- PerformanceSample: timestamp, exactSha, sector, cameraMode, floor, qualityProfile, draws, visibleTriangles, activeLights, estimatedSceneResourceMiB, visibleActors, activeSkeletons, particles, cpuFrameMs, frameTimeMs, errors.
- EvidenceRecord: criterionId, expected, actual, status, exactSha, fixtureId, device, testTool, artifactPath, limitation, nextAction.

Não substituir os contratos existentes sem migração; transformar esses campos em documentação ou estrutura compatível conforme a arquitetura encontrada.

# Anexo C — modelo de relatório de fechamento

1. Identificação: baseline/candidato, branch, CI, data, versão do navegador e dispositivo; status de instalação/deploy separado.
2. Escopo: seções executadas, recintos autorizados, recintos selados, aulas/missões, funcionalidades intocadas.
3. Resultado: PASS/PARTIAL/FAIL/NOT TESTED/SPECIFIED por requisito; prova associada.
4. Arte: antes/depois; inspeção em todas as câmeras autorizadas; notas e problemas visuais.
5. Performance: valores comparáveis, picos de transição e magia, amostra/percentis, memória estimada versus memória medida onde disponível.
6. Testes funcionais: regressão, permissão, saves, cenas, controles, escadas e acessibilidade.
7. Dispositivo: evidência automatizada versus física; modelo de iPhone/iPad, versão Safari, orientação e duração quando efetivamente testados.
8. Pendências: bloqueios, riscos, decisão necessária, fallback e rollback.
9. Custos: R$0 adicional, origem/licença de assets, dependências e tráfego externo.
10. Veredito: pronto para revisão, condicional ou bloqueado; nenhuma autorização implícita para deploy.

# Referências internas utilizadas nesta especificação
- Aurora_Lote8-9_Comando_Mestre_105_mais_52_Recintos(1).md — diretrizes e fichas de recintos; as propostas deste documento complementam, não substituem, o original.
- Relatorio-tecnico-Lote7-65f8.json — baseline documental registrado; estado físico do iPhone não aferido.
- Vídeo de referência enviado por Gabriel — observação visual de encenação e profundidade espacial, sem reutilização de assets ou reprodução de cenas.
