# ACADEMIA AURORA RPG — ULTIMATO DE ENGENHARIA GRÁFICA AVANÇADA
## 50 especificações executivas · PWA + APK + Web · ferramentas gratuitas e assets autorizados · R$ 0,00
**Destinatário: Dot | 29/12/2026 | complemento do Lote 8**

Dot, implemente o maior avanço gráfico comprovável no Aurora RPG, utilizando toda técnica gratuita que apresente benefício real à qualidade artística, ao tempo de produção ou ao desempenho, sem introduzir custo adicional, serviços obrigatórios, dependências externas em execução ou regressões.

A imagem autoral Grande Átrio da Academia Aurora.png, aprovada como referência por Gabriel, define o alvo visual de profundidade arquitetônica, tratamento de materiais, iluminação, escala, personagens e composição. Não a use como cenário estático nem prometa reprodução perfeita sem teste. Preserve o estilo 3D autoral, a identidade do protagonista, o câmbio de câmeras, os recintos únicos, as interações e a progressão. A engenharia deve enriquecer a cena real; não substituir a jogabilidade por renderização artística.

Este complemento integra o Lote 8 e todos os comandos já aprovados (105 diretrizes, 52 recintos, 100 seções cinematográficas, 60 seções multiplataforma, roteiro do Ano 1 e demais requisitos). Não criar lote paralelo, não alterar Lote 7/hotfix por estética, não executar Lote 9 antecipadamente. Trabalhar em branch isolada após a conclusão autorizada do Lote 7. Não tocar main, produção, autoDeploy ou realizar publicação sem autorização explícita. R$ 0,00 de custo adicional absoluto, sem áudio e sem cópia de assets, personagens, mapas ou efeitos distintivos de franquias.

# A — RECURSOS GRATUITOS, AUTORIA E BASE TÉCNICA

## 01. Inventário e seleção de ferramentas
Antes de instalar qualquer coisa, listar versões reais de Babylon.js, Blender, Node, exportadores GLB, ferramentas gráficas, SDK Android, runner e dependências. Identificar o que já existe e reutilizar. Catálogo de ferramentas deve informar URL oficial, licença, versão fixada, finalidade, custo, condição de utilização, conteúdo gerado e dependências de runtime. Usar alternativas gratuitas somente quando um benchmark ou necessidade de produção justificar. Não instalar cinco ferramentas equivalentes para cumprir lista. Não consumir cotas pagas, créditos de geração ou infraestrutura adicional.

## 02. Blender e scripts locais
Utilizar https://www.blender.org/ e documentação https://docs.blender.org/manual/en/latest/render/cycles/baking.html para modelagem modular, UV, baking, rig, morphs e exportação. Automatizar trabalhos repetitivos por Python API da versão realmente instalada: nomes, pivôs, limpeza de malha, UVs, perfis LOD, export, metadados. Não baixar addons desconhecidos. Baking offline pode utilizar CPU/GPU já disponível, não requer render farm. Limitar custo computacional e CI, guardar fontes editáveis e cache por hash para evitar refazer assets inalterados.

## 03. Poly Haven e ambientCG
Consultar https://polyhaven.com/ e https://ambientcg.com/ para fontes CC0 de pedra, madeira, metal, cerâmica, piso e tecidos; confirmar licença na página do asset e registrar ID, URL, data e origem no manifest. Usar versões pequenas quando disponíveis, adaptar cores, escala e acabamento ao estilo estilizado autoral. Texturas fotográficas não devem tornar o castelo fotorrealista ou destoar do protagonista. Preferir pedra e madeira como matéria-prima para trim sheets, não importar um cenário completo. Não usar URLs como fonte do jogo: baixar arquivos aprovados durante produção, processar e servir localmente. Licenças: https://polyhaven.com/license e https://docs.ambientcg.com/license/.

## 04. Material Maker, Krita e produção procedural
Avaliar https://www.materialmaker.org/ (editor procedural open-source) e https://krita.org/ (pintura digital livre) para materiais, detalhes pintados, máscaras e trim sheets. Utilizar versão gratuita oficial/local, sem compra em loja. Criar gráficos próprios de pedra, junta, tecido, ferrugem suave e ornamento; exportar mapas convencionais compatíveis com o Babylon.js, sem instalar outro motor para renderizar o jogo. Verificar licença individual de materiais/brushes comunitários antes de importá-los; software livre não significa que todo conteúdo de terceiros seja CC0. Manter fontes editáveis.

## 05. glTF Transform e meshoptimizer
Usar https://gltf-transform.dev/ para inspeção, deduplicação e transformações seletivas do GLB. Avaliar https://github.com/zeux/meshoptimizer para compressão, reorganização e simplificação de geometria. Fixar versões locais, manter licenças e decoders necessários localmente. Não aplicar optimize global indiscriminadamente em personagens, morphs, colisores ou pontos de interação. Comparar cada transformação contra o GLB original. Preservar names/IDs estáveis, animações, joints, pesos, UVs, extras e assets canônicos.

## 06. Khronos KTX2, Basis Universal e glTF Validator
Avaliar https://github.com/KhronosGroup/KTX-Software e https://github.com/BinomialLLC/basis_universal para compressão de texturas compatível e escolhida por qualidade. Usar https://github.com/KhronosGroup/glTF-Validator para validar GLB/glTF em pipeline local com relatório JSON. Confirmar suporte da versão Babylon.js e de WebGL/WebGPU nos aparelhos reais. Registrar licenças/NOTICE de todos os componentes redistribuídos. Decoders WASM, workers e fallbacks devem estar empacotados no APK e disponíveis nos pacotes locais da PWA. Não carregar transcoder de CDN.

## 07. Ferramentas de diagnóstico gratuitas
Usar ferramentas de debug já acessíveis: Babylon.js Inspector e documentação https://doc.babylonjs.com/; Spector.js https://github.com/BabylonJS/Spector.js para captura de frames WebGL em ambiente de desenvolvimento; Chrome DevTools https://developer.chrome.com/docs/devtools/; WebKit Web Inspector https://webkit.org/web-inspector/timelines-tab/; Playwright https://playwright.dev/ para auditorias automatizadas. Não incluir Inspector, Spector, logs detalhados ou UI de debug no produto final. Medir impacto do profiler e repetir benchmark sem instrumentação invasiva. Mac ou aparelho físico ausente é limitação, não autorização para alugar serviço.

## 08. Regras de proveniência
Fontes externas servem à autoria e documentação, não à execução obrigatória. Para cada asset externo, registrar licença verificável, autor/origem, hash, alterações, resolução original/final, localização e aprovação. Não trazer assets protegidos de jogos, modelos de personagens reconhecíveis, fontes sem licença ou materiais com uso não comercial restrito; manter padrão de assets próprios/procedurais/CC0. Para código open-source, respeitar obrigações específicas de licenças, attribution/NOTICE e distribuição. Não usar música nem áudio. Se fonte ou licença incerta, substituir por criação própria.

## 09. Baseline e protocolo
Congelar candidato aprovado depois do hotfix. Baseline documental do Lote 7 SHA 65f8d555983f9a594ac18411b9fb207cc4fdec68: 56 gates, 30min38s aproximadamente, 546 amostras, picos de 59 draw calls, 3 luzes e 34,64 MiB estimados; navegador software, não iPhone real. Reconciliar com SHA vigente. Capturar cenas e telemetria antes/depois no mesmo aparelho, backend, resolução, câmera, conteúdo e percurso. Candidato de arte não pode substituir baseline funcional. Cada técnica ganha rótulo APROVADA, EXPERIMENTAL, REJEITADA ou NÃO TESTADA com justificativa.

# B — PIPELINE DE ILUMINAÇÃO E MATERIAIS

## 10. Baking de iluminação
Construir piloto de iluminação estática no Grande Átrio e um recinto compacto. Gerar UV secundário sem sobreposição para lightmap quando necessário, margens e resolução calibrada pela área visual. Blender Cycles offline pode calcular luz indireta, penumbra e sombreamento estático. Exportar mapa e associação do material de acordo com suporte real do Babylon.js, sem presumir lightmap padronizado pelo GLB. Evitar dupla iluminação: separar albedo, AO e informação luminosa. Materiais móveis e portas usam tratamento coerente sem sombras estáticas falsas no chão após abrir.

## 11. Lightmaps econômicos
Propor atlas lightmap de 512–1024 por grupo de ambiente e 2048 somente se imagem comparativa comprovar necessidade, medir memória total. Usar densidade variável: detalhes perto e superfícies amplas distantes. Não gerar lightmap separada por cadeira, livro ou pedra. Controlar bleeding com gutters e dilatação; validar mipmaps, gamma, bordas, recorte isométrico e close. Se lightmap elevar memória significativamente, usar AO/vertex colors ou iluminação pintada onde suficiente. Preservar o orçamento global de recursos.

## 12. Iluminação indireta e sombras de contato
Aplicar AO estática em junções de paredes, colunas, degraus e mobiliário, evitar material permanentemente preto. Usar sombra de contato simples sob personagens e objetos móveis, com escala e orientação coerentes com o chão. Não introduzir SSAO pesado global nem sombras para toda lanterna. Em corredores sem bake, preferir gradiente por vértices e paleta. Testar personagem claro/escuro na câmera próxima, pés sobre degraus e mudança de sala. O efeito deve realçar profundidade sem esconder pistas.

## 13. Vitrais, luminárias e emissivos
Usar padrões autorais e luz colorida pintada em superfície apropriada; lanternas com vidro/material emissivo e chama visual econômica. Sincronizar emissivo e gradação ao redor quando luminária for interativa, sem prometer iluminação indireta dinâmica. Fontes ambientais/contextuais existentes até 3, duas adicionais somente mágicas temporárias se aprovadas. Nenhuma luz individual por vela, reflexo dinâmico, GlowLayer ou bloom pesado. Não apresentar emissividade como luz que afeta automaticamente outros objetos.

## 14. Reflexos simplificados
Para bronze, dourado, ferro e vidro, combinar roughness, metalness, gradientes pintados e mapa de ambiente estático compartilhado apenas se compatível com regras e medição real. Uma pequena textura ambiente local poderá representar cores gerais, sem reproduzir o recinto em tempo real. Não usar MirrorTexture, render target por objeto, SSR ou geração dinâmica de cubemap. Em perfil leve, retornar a material estilizado sem mapa adicional, mantendo contraste e identidade visual.

## 15. Biblioteca de materiais authoring
Definir materiais-base de pedra fria, calcário, madeira encerada/envelhecida, ferro, bronze, dourado, vidro, cerâmica, papel, tecido e vegetação. Cada material possui albedo, parâmetros de superfície, escala UV, perfil de compressão e variantes aprovadas. Não criar material exclusivo apenas por alteração de tint. Paletas do Comando Mestre identificam recintos; manter a assinatura fria exterior/quente interior. Regular intensidade especular para impedir aparência plástica. Preservar cores canônicas de casas e trajes.

## 16. Trim sheets autorais
Construir atlas de acabamentos arquitetônicos para molduras, rodapés, frisos, ferragens, corrimãos e ornamentos. Propor 1024 ou 2048 dependendo do tamanho projetado, com gutters, UVs e escala por metro de jogo coerentes. Reutilizar linhas de textura em módulos variados; nunca repetir a mesma composição de sala. Separar detalhes visíveis em silhueta (geometria) de baixo relevo (textura/normal). Demonstrar três ambientes visualmente distintos utilizando o mesmo trim.

## 17. Normal maps e gabinetes de detalhe
Criar normal maps por baking de versão detalhada para malha econômica ou desenho procedural próprio. Verificar convenção de tangentes/canal verde do exportador e engine, normalização, costuras, compressão e orientação em cantos. Reservar para pedra, madeira, metal e objetos focais, não aplicar a todo detalhe minúsculo distante. Texturas e mapa de normal não substituem volume onde câmera vê silhueta. Comparar versão pintada versus normal map; manter só se ganho justificar memória e shader.

## 18. Empacotamento de canais e espaço de cor
Avaliar canal R de oclusão, G roughness, B metalness conforme contrato material glTF/Babylon e suporte real. Não aplicar correção sRGB indevida a mapas de dados. Verificar albedo sRGB, máscaras lineares, alpha, emissivo e conversão de cor pelo pipeline. Eliminar duplicação de canais constantes quando parâmetros escalares suficientes. Validar capturas antes/depois de exportar, compressão e troca de backend. Não sacrificar gradação ou normal por economia mínima.

## 19. Color grading e contraste
Preservar paleta e contraste com correção diretamente nos materiais e iluminação; se houver necessidade de grading leve, preferir transformação barata no pipeline existente, sem render pass extra não justificado. Não usar LUT/postprocess se já vedado pela arquitetura ou consumir recursos sem benefício. Ajustar exposição para evitar janelas estouradas e interiores escuros. Testar protagonista, cabelo e símbolos em fundos diversos. Manter legibilidade do minimapa e HUD independente da aparência da cena.

## 20. Transparências e materiais especializados
Estufas: vidro simples, estrutura sólida, poucas camadas, sem refração real. Folhagem: alpha test/cutout ou geometria econômica conforme resultado, evitar serrilhado e halos. Fantasmas: transparência localizada e efeito curto, sem render targets. Caldeirões: nível e cor por material animado, não simulação de fluidos. Tecido/plantas: deformação econômica autorizada. Medir overdraw em close e isometria; ordenar transparentes corretamente e evitar que uma estufa inteira se torne invisível por recorte.

# C — TEXTURAS, GEOMETRIA E TAMANHO DOS ASSETS

## 21. Texel density e resolução
Definir densidade de texels relativa à escala e ao maior tamanho projetado nas duas câmeras, com textura 512/1024 para módulos comuns e 2048 para grupos de foco quando comprovado. Textura pequena não deve borrão quando examinada legitimamente, textura 4K não deve ser padrão. Medir consumo antes/depois: 2048² RGBA8 sem compressão ~16 MiB antes de mipmaps. Contar textura por formato em GPU, não tamanho de download. UI e textos locais permanecem nítidos e separados das superfícies 3D.

## 22. KTX2 e codecs de textura
Avaliar KTX2/Basis com ETC1S para cores/atlas onde artefatos aceitáveis e UASTC para normal maps/detalhes sensíveis; comparar com formato convencional. Detectar formatos suportados pela GPU/backend e transcodificação real (ASTC, ETC ou outro conforme aparelho), sem supor suporte universal. Validar cor, alpha, mipmaps, textura de dados, memória residente, tempo de decode, pico transitório e fallback RGBA8. Se fallback exceder teto, carregar versão menor apropriada. Não comprimir tudo com perda sem revisão visual.

## 23. Mipmaps, filter e estabilidade temporal
Gerar mipmaps apropriados, dilatar regiões do atlas e prevenir bleeding em bordas. Configurar filtro trilinear/anisotrópico com nível modesto conforme suporte e medição, priorizando piso, tapetes e corredores vistos em ângulo rasante. Comparar cintilação, legibilidade de símbolos e textura em movimento. Evitar anisotropia máxima para todos os materiais. Não usar sharpen excessivo para esconder baixa resolução; não tornar detalhe do piso mais ruidoso que o protagonista.

## 24. Compressão geométrica Meshopt
Testar Meshopt com glTF Transform/meshoptimizer em lote piloto, respeitar preservação de morph targets, animações e attributes. Comparar GLB em bytes, tempo de decode, pico de memória, tempo para primeiro frame e qualidade. Draco somente se demonstrar benefício no fluxo real e decoders locais; não combinar codecs desnecessariamente. Compressão de arquivo não reduz automaticamente triângulos renderizados. Fallback e validação local obrigatórios. Não alterar IDs que conectam código a meshes.

## 25. Quantização e limpeza de geometria
Quantizar posição, normal, UV e pesos apenas dentro de tolerâncias visuais e espaciais. Preservar pivôs, escala de escadas, pontos de mão, encaixes e áreas de colisão. Deduplicar vértices quando não destruir costura de UV, hard edge ou normal. Remover faces internas invisíveis de ornamentação quando não prejudicar recorte/câmera próxima. Comparar posição de portas e degraus após transformação. Manter sources editáveis, calcular hash do perfil e saída por asset.

## 26. Orçamento de geometria local
Respeitar perfis estáticos visíveis já propostos: C 12–25 mil, M 20–45 mil, G 40–85 mil e X monumental 55–110 mil triângulos. São hipóteses locais, não limites cumulativos ou autorizações por setor. Personagens próximos e objetos-chave têm maior detalhe; fundos e ornamentação distantes menos. Registrar total real com instâncias, skeletons, partículas e vizinhos. Não priorizar contagem de triângulos sobre silhueta. Se GPU estiver limitada por fragmentos, reduzir overdraw/resolução antes de cortar geometria focal.

## 27. LOD por projeção e impostores
Usar tamanho projetado e distância com histerese, não troca a cada frame. Criar LODs de telhados, torres, árvores, corrimãos, estantes e NPCs distantes. Impostores/representações simplificadas apenas ao longe, fora de interação; não trocar cenário próximo por imagem 2D. Manter continuidade visual em ambas as câmeras, rotação e níveis verticais. Não diminuir colisão ao trocar LOD. Inspecionar popping, diferença de cores, sombras e vistas distantes do átrio.

## 28. Instancing, batches e kit modular
Instanciar pilares, livros decorativos, degraus, mesas, vasos e ornamentos; usar thin instances quando API e lógica compatíveis. Agrupar meshes estáticas por material e recinto/visibilidade, não pelo castelo inteiro. Atores interativos, portas e objetos com estado mantêm transformação, ID e colisor independentes. Usar variações de cor e UV sem material duplicado quando suportado. Comparar draw calls, CPU, memória e perda de culling antes/depois.

## 29. Exportação, validação e reprodutibilidade
Pipeline: Blender fonte → exportação GLB validada → inspeção/otimização seletiva → validação glTF → testes de cena real → integração. Fixar versões e parâmetros por asset; gerar logs e hashes. Preservar regras anteriores de export_skins e chamadas Blender conforme fase autorizada, incluindo --python-exit-code 1 onde exigido. Não aplicar alteração de pipeline sem gate. Falhar quando export ou captura requerida ausente; nunca tratar JSON válido como arte aprovada. Guardar source, derivado e relatório.

# D — GPU, VISIBILIDADE E FLUIDEZ

## 30. Visibilidade por portal e PVS
Pré-calcular relações de visibilidade estáticas por zonas/recintos a partir da planta real, portas e conexões. Combinar com frustum culling; excluir áreas certamente ocultas por paredes/andares e carregar proxies quando visíveis em profundidade. Não usar permissão como única medida de visibilidade nem permitir câmera ver área secreta. Porta aberta/fechada deve atualizar grupos relevantes; colisores e lógica permanecem corretos. Se PVS errar, fallback conservador renderiza mais, não faz objeto necessário desaparecer.

## 31. Streaming por prioridade
Separar leitura de arquivo, parse/decode, upload de GPU, construção de mesh e habilitação de colisor. Preparar somente setor atual e vizinho alcançável conforme direção e permissão; cancelar trabalho obsoleto. Orçar carregamento por janela de frame, não realizar dezenas de uploads no mesmo instante. Reutilizar cache de recursos com contagem de referência e descarte real. Garantir que piso próximo esteja pronto antes de movimento; se faltante, informação clara e último estado seguro.

## 32. Shader variants e warm-up
Inventariar variantes utilizadas por material, skeleton, instância, normal map, luz e transparência. Reduzir combinações redundantes mantendo aparência e funções. Usar warm-up seletivo de shaders/pipelines realmente necessários durante abertura ou preparação de recinto, se API da versão permitir. Nunca compilar todos os materiais do castelo no boot, nem bloquear entrada por pré-compilação interminável. Medir primeiro lançamento de magia, primeira conversa e primeiro close. Cache shader interno do browser não é garantido; documentar o que é reaproveitável em runtime.

## 33. WebGL e WebGPU
Preservar WebGL/WebGL2 aprovado como fallback. WebGPU somente por detecção de capability, inicialização bem-sucedida, materiais e efeitos compatíveis. A/B no mesmo aparelho e mesma qualidade: FPS, frame time, shader compilation, memória, visual e streaming. Não presumir que APK dá acesso direto a Vulkan/Metal ou que WebGPU melhora todo dispositivo. Caso device loss ou falha de inicialização, limpar recursos, voltar ao backend seguro e restaurar estado lógico sem duplicar recompensa. WebGPU experimental não bloqueia release WebGL.

## 34. Resolução e fill rate
Medir pixels renderizados e custo de fragmentos em cada câmera; tablet com alta densidade não deve automaticamente renderizar o máximo. Separar UI nítida da resolução 3D. Controlador adaptativo com janela de frame time, histerese e tempo de estabilização; proposta inicial escala 0,75–1,0 do alvo calibrado. Priorizar pequenos ajustes de resolução durante estresse, sem oscilar a cada frame. Restaurar qualidade quando houver margem comprovada e sem aquecimento excessivo. Comparar movimento e texto no HUD.

## 35. Antialiasing e nitidez
Avaliar MSAA leve, AA do pipeline existente ou alternativa compatível com backend; qualquer postprocess extra exige medição e respeito às proibições vigentes. Não prometer antialiasing perfeito em render scale baixo. Testar corrimãos, silhueta de cabelo, vitrais, runas e degraus em movimento. Preferir bordas com geometria/texel adequado e mipmaps a aumentar custo indiscriminadamente. Preservar detecção de toque e legibilidade de UI.

## 36. Perfil por gargalo
Detectar se gargalo é CPU (lógica, draw submission, GC, skinning), GPU (triângulos, fragmentos, transparência, shader), streaming ou memória. Não reduzir textura se CPU de NPC for problema, nem baixar triângulos se resolução dominar. Usar perfil conservador, equilibrado, aprimorado já previsto e opção manual, com motivo diagnosticável. Não usar nome comercial do aparelho como única heurística. Se API de GPU timing não existir, declarar limitação e usar medições de frame e traces comparáveis sem inventar tempo de GPU.

## 37. Bateria, temperatura e sessões longas
Pausar simulação pesada em background e reduzir frequência em tela de pausa/menu, preservar save. Medir estabilidade e aquecimento perceptível em sessão real com brilho, resolução e condições relatadas; não inventar leitura térmica se browser não expuser sensor. Observar se frame time piora ao longo de 30 minutos. Reduzir efeitos distantes e render scale adaptativo se necessário. Não fixar 60 FPS à custa de aquecimento e travadas; 30 FPS estáveis são meta de design inicial, 60 quando comprovado.

## 38. Animação e atuação econômica
Skeleton compartilhado, peso limitado e clips reutilizados com gestos/expressões diferentes. Atualizar atores próximos integralmente, secundários de forma amortizada e distantes por agenda lógica; preservar estado e interação. Evitar IK full-body ou simulação de tecido pesada; poses/sockets e ajuste localizado de pés/mãos. Testar deslizamento, rig, morphs, close, cadeira, escada, magia e retorno de cutscene. NPCs que ocupam o salão não podem todos usar máximo LOD; rostos em close continuam expressivos.

## 39. Magias e partículas
Pool de partículas e duas luzes temporárias exclusivas de magia quando aprovadas. Limitar efeitos transparentes simultâneos e manter reação do alvo visível. Não usar volumetria, partículas infinitas, física pesada ou efeito que esconda transfiguração. Escolher texture atlas de VFX, trajetórias e pequenos emissivos próprios. Qualquer modo leve reduz fundo/frequência, não remove gesto, trajetória e consequência. Testar duas magias simultâneas, cancelamento, replay e mudança de setor; recursos devem retornar ao baseline.

# E — APLICAÇÃO AOS AMBIENTES E PLATAFORMAS

## 40. Grande Átrio e exterior monumental
Piloto da imagem autoral: escadarias, galerias, vitrais, abóbadas, tapete teal/dourado, vitrais luminosos, pedra azulada, madeira e personagens. Aplicar trim sheets e bake econômico, detalhe do piso em perspectiva, LOD vertical, proxies de andares distantes e visibilidade por portal. Não carregar oito níveis completos nem liberar portas futuras. Comparar referência artística com captura real em ambas câmeras e registrar diferenças. Exterior do castelo usa torre recuada/LOD e janelas emissivas, sem render de interior inteiro pela fachada.

## 41. Biblioteca, Grande Salão e salas de aula
Biblioteca: livros instanciados, estantes modulares, mezanino, leitura física e close de livro real. Salão: atlas de banquetas/mesas, materiais ricos, atores próximos e multidão distante econômica. Sala de aula: instrumento em foco, materiais/iluminação únicos por disciplina, bancada que muda estado. Poções usa cor/bolhas controladas, Astronomia instrumento articulado, Runas placas de detalhe. Compartilhar infraestrutura, não repetir sala idêntica. Respeitar fichas individuais dos 52 recintos e estágios autorizados.

## 42. Estufas, Floresta e jardins
Estufas Botânica, Ervas e Coleções: treliças instanciadas, vidro simples, plantas próximas detalhadas e folhas distantes econômicas, recorte de teto e irrigação visual. Floresta dos Ecos somente conforme cânone, árvores com LOD/impostores longe, trilhas e áreas supervisionadas autorizadas; não simular milhares de folhas ou criaturas. Jardins com atlas de pedras/folhas e variedade controlada por instância. Comparar transparência, overdraw e sombras em câmera próxima e isométrica.

## 43. Torres, corredores e residências
Corujal: 3 níveis físicos, quatro corujas existentes, atualização por visibilidade, prova de recarga e descida real. Torre do Relógio: mecanismo econômico e Odran único conforme cânone. Corredores: materiais e frisos compartilhados, culling de salas vizinhas, portas não transparentes para recinto selado. Dormitórios e comunais: iluminação estática acolhedora, objetos utilizáveis e identidade das três casas; não introduzir customização rejeitada. Escadas próximas mantêm leitura de degraus e colisão.

## 44. APK e PWA: mesma arte, entrega eficiente
Usar mesmo build lógico e manifest versionado de conteúdo, decoders e assets autorizados locais. PWA prepara setores com cache verificável, APK embute conteúdo aprovado ou pacotes opcionais conforme regra do documento multiplataforma. Medir diferença entre bytes do pacote, armazenamento, tempo de decode e memória gráfica: não são a mesma coisa. Não aumentar textura apenas porque APK tem espaço de armazenamento. Se perfil Android usar formato GPU diferente, preservar material e resultado visual; fallback iPhone testado. Não criar divergência no conteúdo ou saves.

# F — VALIDAÇÃO E RELATÓRIO DE ENTREGA

## 45. Orçamentos e metas
Preservar tetos de 150 draw calls, 105 MiB estimados e 3 luzes ambientes/contextuais mais 2 temporárias exclusivamente mágicas, se aprovadas. Alerta interno proposto 120 draws/85 MiB, não novo gate que contradiga contrato. Medir geometria, pixels, materiais, shaders, texturas, animações, CPU e memória. Meta proposta 30 FPS sustentados e 60 onde suportado com estabilidade. Medir p50/p95/p99 frame time, frames longos, streaming, resposta ao toque. Não confundir FPS de SwiftShader ou emulação com dispositivo real, nem recursos estimados com RAM.

## 46. Experimentos A/B isolados
Para cada técnica, estado A sem mudança, B com mudança, mesmo SHA base/configuração, aparelho, setor, câmera, resolução e percurso. Repetir após aquecimento/abertura fria onde aplicável; registrar medianas, variação, picos, screenshot e trace. Exemplos: lightmap vs AO pintado; KTX2 vs PNG; Meshopt vs GLB convencional; instancing vs meshes independentes; PVS vs frustum; WebGL vs WebGPU; PWA vs APK. Se qualidade subir com custo aceitável, aprovar; se visual cair ou custo crescer sem benefício, reverter. Não somar percentuais hipotéticos de técnicas.

## 47. Automação do pipeline e regressão
Scripts locais com entrada, versões fixadas, hashes, parâmetros e relatórios. Processar somente assets alterados durante desenvolvimento; candidatos finais passam gates integrais. Cache de autoria/rebuild não inclui save. Verificar licença, GLB, tamanho, textura, morph, rig, animation IDs, colisão, permissões, 39 grupos de ações, 12 capítulos/60 missões e 40 aulas catalogadas conforme reconciliação. Preservar escadas, bancos, Corujal, magia, câmera e salvamento. Não retirar teste para acelerar.

## 48. Auditoria física e estabilidade
Executar sessão mínima de 30 minutos no candidato exato conforme gate vigente, com setores autorizados, troca de câmera, estufa, átrio, multidão, duas magias quando permitidas, subidas/descidas, save/reload e troca de setores. Registrar duração efetiva, amostras, picos e deltas de mesh/material/texture/geometry, erros e requisições externas. Fazer comparativos Safari iPhone, PWA iPhone/iPad, Android Chrome/PWA e APK físico conforme dispositivos disponíveis. Ausência de iPhone/tablet significa NOT TESTED físico, não PASS. Não contratar aparelhos ou laboratórios.

## 49. Entregáveis e critérios de aprovação
Entregar manifest de ferramentas/licenças/assets, fontes editáveis, GLBs e texturas processados, perfis versionados, diffs e SHAs, tabela A/B, JSON de benchmarks, relatório soak, screenshots reais lado a lado, capturas de close e isometria, evidência offline e tamanho de APK/cache. Por técnica: objetivo, configuração, ganho/piora, custo de memória, qualidade, riscos, status. Por recinto: triângulos, draws, recursos, luzes, time stats, backend, NPCs, resolução, loading. PASS = prova no SHA; PARTIAL/FAIL/NOT TESTED/BLOCKED/SPECIFIED distintos. Não usar geração artística como captura. Falha funcional, custo, licença, orçamento ou estabilidade bloqueia.

## 50. Ordem executiva e garantia de custo
Executar na sequência: baseline, catálogo e piloto de materiais; bake/trim sheets; compressão e validação; visibilidade/streaming; shader/resolução; backend; arte do Grande Átrio; propagação a recintos autorizados; testes finais comparativos. Paralelizar somente tarefas independentes dentro das cotas gratuitas. Não iniciar trabalho interminável de pesquisa: adotar ferramentas que produzem ganho real, rejeitar redundantes. Preservar Web/PWA/APK funcional, saves, offline, câmera, história e todos os requisitos anteriores. Não deploy sem autorização. Informar a Gabriel se custo permanecer R$0 e se cada ganho foi medido ou apenas projetado.

---

# Anexo A — Catálogo operacional de fontes e ferramentas

| Fonte oficial | Uso principal | Regra |
|---|---|---|
| https://www.blender.org/ | Modelagem, UV, bake, rig, export | Ferramenta local; não render farm |
| https://docs.blender.org/manual/en/latest/render/cycles/baking.html | Documentação de bake | Adaptar à versão instalada |
| https://polyhaven.com/ | Texturas/modelos/HDRI CC0 | Baixar apenas asset necessário, adaptar e registrar |
| https://polyhaven.com/license | Licença de assets | Verificar na data de aquisição |
| https://ambientcg.com/ | Materiais e texturas CC0 | Adaptar à direção artística |
| https://docs.ambientcg.com/license/ | Licença dos assets | Registrar origem |
| https://www.materialmaker.org/ | Materiais procedurais open-source | Criar mapas próprios; conferir licença comunitária |
| https://krita.org/ | Pintura de texturas, máscaras e trim sheets | Versão livre oficial |
| https://gltf-transform.dev/ | Inspeção e otimização GLB | Transformações seletivas locais |
| https://github.com/zeux/meshoptimizer | Compressão/simplificação | Respeitar licença e runtime decoder |
| https://github.com/KhronosGroup/KTX-Software | Ferramentas KTX2 | Licenças por componente |
| https://github.com/BinomialLLC/basis_universal | Encoder/transcoder | Licença/NOTICE; local |
| https://github.com/KhronosGroup/glTF-Validator | Validação GLB/glTF | CLI ou NPM local |
| https://doc.babylonjs.com/ | Engine e documentação | Versão real, sem atualização automática |
| https://github.com/BabylonJS/Spector.js | Inspeção de frame WebGL | Desenvolvimento apenas |
| https://developer.chrome.com/docs/devtools/ | Diagnóstico CPU/memória/render | Desenvolvimento apenas |
| https://webkit.org/web-inspector/timelines-tab/ | Diagnóstico Safari | Quando hardware já disponível |
| https://playwright.dev/ | Testes e screenshots | Infra existente gratuita |

As fontes principais de licença, bake, otimização e diagnóstico foram consultadas em 29/12/2026. Revalidar licenças e versões na adoção. A tabela indica candidatos de produção, não afirma que todos já foram instalados ou usados no Aurora. Acesso gratuito a um site não significa licença de redistribuição nem computação ilimitada. Não utilizar serviços de IA com franquia gratuita incerta, contas pagas ou requisitos externos para funcionamento normal.

# Anexo B — Contrato de benchmark

Campos mínimos: baselineSha, candidateSha, technique, exactVersion, device, physicalOrAutomated, browser/WebView, backend, profile, renderResolution, sector, mode, duration, sampleCount, drawsAvg/Peak, trianglesVisiblePeak, lightsPeak, textureResourceEstimate, estimatedSceneResourceMiB, assetTransferBytes, package/cacheBytes, loadTime, frameP50/P95/P99, fpsAvg, longFrames, errors, externalRequests, visualEvidence, passStatus, limitation.

Exigir linha separada por aparelho/backend. Não anunciar porcentagem de melhoria sem pares comparáveis. Recursos de GPU, heap JS, armazenamento e tamanho de download são métricas distintas. Não extrapolar resultados de desktop para iPhone.

# Anexo C — Quadro de decisão
- ADOTAR: licença válida, R$ 0, ganho demonstrado, regressão verde, runtime local.
- AJUSTAR: ganho potencial, mas artefato visual, memória ou incompatibilidade corrigível.
- REJEITAR: nenhum ganho relevante, custo, dependência proibida ou regressão.
- EXPERIMENTAL: tecnologia preparada sem prova completa no hardware; fallback aprovado preservado.

**Objetivo final:** Aurora deve ficar visualmente mais próximo da imagem oficial, usando o máximo de inteligência técnica e recursos gratuitos pertinentes, não simplesmente a maior quantidade de ferramentas.
