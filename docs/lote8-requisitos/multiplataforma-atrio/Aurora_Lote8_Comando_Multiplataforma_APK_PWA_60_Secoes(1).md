# ACADEMIA AURORA RPG — COMANDO EXECUTIVO MULTIPLATAFORMA
## Lote 8 · APK Android + PWA iPhone/iPad + Web · 60 seções · qualidade artística premium · R$ 0,00
**Destinatário: Dot | 29/12/2026 | complemento às especificações já aprovadas**

Dot, implemente a evolução multiplataforma da Academia Aurora RPG, preservando seu código, cânone, identidade artística, progresso e desempenho. Entregue uma PWA instalável a partir do Safari e de navegadores Android compatíveis, uma variante APK Android para uso pessoal em tablets e celulares, e a versão Web atual. Todas devem compartilhar o mesmo jogo e os mesmos sistemas, sem bifurcar a produção de salas, missões ou personagens.

A imagem autoral do Grande Átrio anexada por Gabriel é o alvo de qualidade artística, não um screenshot real nem uma garantia de reprodução exata. Busque alcançar seu acabamento dentro dos limites de cada dispositivo, com técnicas modernas de renderização e otimização, sem recorrer a imagens estáticas no lugar de ambientes 3D. Não copiar jogos ou cenários de outras obras.

Este documento complementa, não substitui, as 105 diretrizes, 52 fichas de recintos, 100 seções de imersão cinematográfica, o roteiro executivo do Ano 1, o comando de produtividade e a referência visual. Fechar hotfix e Lote 7 conforme autorização vigente sem misturar novidades. Implementar este complemento exclusivamente no Lote 8. Lote 9 continua destinado aos anos 2–8 e carreiras. Nenhuma implementação ou teste é comprovado apenas pela existência deste documento.

# A — CONTRATO DE PRODUÇÃO

## 01. Custo absoluto e escopo
Orçamento adicional R$ 0,00. Usar ferramentas gratuitas, locais, assets próprios/CC0 e infraestrutura existente dentro das cotas já autorizadas. Não contratar macOS em nuvem, servidores, lojas pagas, assinaturas, APIs, serviços de compilação ou geração. Não consumir créditos pagos. Não cadastrar contas, aceitar termos comerciais, fornecer dados pessoais ou abrir cobranças sem autorização. Sem áudio, CDN ou telemetria externa. Não alterar main/produção, não publicar automaticamente, não iniciar Lote 9 por esta especificação.

## 02. Plataformas e formatos corretos
A versão Web funciona por navegador; a PWA abre como aplicativo Web após instalação na tela inicial; o APK é artefato Android em runtime híbrido; iOS não executa APK. PWA será a distribuição preferencial sem custo adicional para iPhone e iPad. Preparar arquitetura para eventual app iOS nativo apenas documentalmente, sem gerar IPA, aderir ao Apple Developer Program ou contratar Mac. Se houver futura disponibilidade de Xcode/dispositivo sem custo e autorização, avaliar em outra decisão. Não apresentar PWA como app nativo.

## 03. Código central compartilhado
Preservar Babylon.js, Blender, GLB/glTF, versão do runtime, JavaScript/TypeScript e organização real do repositório. O mesmo mundo, motor de missões, personagens, assets, aulas e permissões deve produzir Web/PWA/APK. Acrescentar adaptadores pequenos para plataforma: armazenamento, gerenciamento de ciclo de vida, arquivos, entrada, tela, feedback visual e capacidades GPU. Não copiar repositório inteiro nem criar três versões divergentes do cânone.

## 04. Baseline e SHA
Antes de mudanças, identificar branch, SHA aprovado do Lote 7, versão de dependências e estado de deploy sem presumir conclusão. O relatório histórico 65f8d555983f9a594ac18411b9fb207cc4fdec68 registra 56 gates aprovados, 1838,46 s de sessão, 546 amostras, 59 draw calls, 3 luzes e 34,64 MiB estimados, apenas navegador automatizado. Repetir percursos e capturas a partir do candidato real após hotfix. Usar esse relatório como referência documental, não como aceite do novo runtime.

## 05. Branch e segurança de release
Trabalhar em branch isolada derivada da versão autorizada. Separar commits de preparação, PWA, adaptador, APK, otimização e testes para permitir rollback. Não mudar configuração de autoDeploy, Render, DNS, domínio, main, ambiente de produção ou distribuição pública. Criar candidatos testáveis com artefatos de CI existentes quando gratuitos. Identificar cada build por SHA e versão; somente após aprovação específica o candidato publicado poderá mudar.

## 06. Ordem de execução e autonomia
A: baseline e capacidades. B: PWA com instalação, atualização, cache, saves e offline parcial explicitado. C: APK de prova local, depois assinatura de candidato e instalação pessoal conforme regras. D: controles e portabilidade. E: WebGPU e otimizações A/B. F: arte do Grande Átrio e propagação modular conforme ordem dos ambientes-modelo. G: testes completos, entrega e autorização. Paralelizar tarefas independentes apenas nas cotas gratuitas. Se bloqueio de conta ou aparelho físico surgir, prosseguir em componentes independentes e registrar o bloqueio.

# B — PROGRESSIVE WEB APP (PWA)

## 07. Manifesto instalável
Implementar manifest Web app compatível com o build e rotas reais: nome Academia Aurora RPG, nome curto Aurora, id estável, start_url, scope, display standalone, cores de tema/fundo, orientação coerente com jogo e ícones locais. Não alterar id/origem entre versões sem necessidade, pois isso pode separar dados e instalação. Gerar a partir do mesmo build ou configuração versionada. Testar rotas absolutas/relativas conforme hospedagem atual. Não inferir que o manifest sozinho torna o jogo offline.

## 08. Ícone, splash e marca
Criar ícones autorais com símbolo aprovado da Academia, legíveis em 192 e 512 px, opção maskable com margem segura e apple-touch-icon adequado. Não reutilizar brasão externo. Tela de abertura leve, identidade do jogo, estado verdadeiro de carregamento e opção de tentar novamente quando falhar. Se splash nativo variar por navegador, não prometer aparência uniforme. O primeiro frame deve corresponder ao perfil gráfico e preferência do jogador.

## 09. Instalação no iPhone e iPad
Fornecer instrução curta quando solicitada ou quando houver intenção de instalar: Safari, Compartilhar, Adicionar à Tela de Início e Abrir como App Web quando disponível. Não depender do evento beforeinstallprompt no Safari. Detectar modo standalone apenas como melhoria de interface, sem retirar funcionalidades no navegador. Testar abertura pelo ícone, recarga, deep link autorizado, saída, retorno e orientação no dispositivo. Evitar banners insistentes.

## 10. Instalação em Android e desktop
Quando o navegador oferecer prompt de instalação, usar somente após interação explícita; disponibilizar instrução alternativa do menu do navegador. O usuário consegue continuar a jogar sem instalar. Verificar ícone, título, modo standalone e abertura a partir do launcher. Em desktop, manter teclado, mouse e redimensionamento. A PWA Android é alternativa ao APK e deve funcionar mesmo quando a instalação do APK estiver bloqueada por verificação ou política do dispositivo.

## 11. Tela cheia realista e safe areas
Ajustar viewport ao tamanho visível, incluindo mudanças do Safari, barras, notch, Dynamic Island e áreas de gesto. CSS com env(safe-area-inset-*) e fallback medido. Preferir modo standalone, não declarar fullscreen obrigatório se API indisponível. Controle de orientação paisagem quando suportado, retrato funcional ou instrução de girar sem perder progresso; não forçar API de orientação incompatível. Testar iPhone, iPad, tablet Android, mudanças de resolução, teclado e retorno de modal.

## 12. Service worker e origem
Implementar service worker no contexto seguro suportado (HTTPS ou desenvolvimento local apropriado), escopo restrito ao jogo. Não registrar worker em escopo superior conflitante com aplicações existentes. Usar nome/versionamento próprios. Worker deve ter comportamento previsível se indisponível: jogo online continua funcional e explica que offline não foi preparado. Não exigir presença de APIs experimentais para iniciar. Evitar worker duplicado em APK quando os assets já estiverem embutidos.

## 13. Cache de shell e assets imutáveis
Precache apenas shell essencial, scripts/estilos necessários, ícones e assets mínimos para iniciar um ponto jogável. Gerar manifest por build com hashes, tamanhos e dependências. Para GLBs, texturas e chunks versionados, cache-first apenas quando URL/hash representar conteúdo imutável. Para manifesto de versão e rota de entrada, estratégia que permita verificar atualização sem servir mistura incompatível. Nunca cachear respostas de erro, arquivos incompletos ou dados sensíveis de forma indiscriminada. Arquivos externos não entram no runtime.

## 14. Downloads de conteúdo por setor
Permitir preparar offline o conteúdo autorizado do Ano 1 por pacotes de setor, monitorando bytes, progresso, espaço estimado e estado de verificação. Não baixar tudo da Academia nem anos futuros por padrão. Jogador poderá preparar o percurso atual ou pacote completo do conteúdo realmente jogável, quando o tamanho for conhecido. Dependências compartilhadas são contabilizadas uma vez. Se cancelar download, não marcar pacote pronto; remover temporários sem tocar em saves. Repetir somente arquivos ausentes/corrompidos.

## 15. Definição honesta de offline
Distinguir: primeira instalação requer acesso ao jogo e arquivos; após preparação, shell e setores comprovadamente cacheados podem iniciar e ser explorados sem rede. Se setor legítimo não estiver instalado, informar conteúdo ainda indisponível offline, oferecer voltar à área preparada e baixar na próxima conexão. Não atravessar portas seladas por causa do cache. Testar modo avião, recarga a frio, troca de setor e salvamento; não anunciar jogo inteiro offline até provar todos os setores autorizados.

## 16. Atualizações versionadas sem quebrar a partida
Preparar versão nova em cache separado, verificar integridade e compatibilidade do manifesto. Não ativar imediatamente o worker novo no meio de aula, batalha, diálogo ou save crítico. Exibir atualização pronta, aplicar em ponto seguro após salvar e consentimento quando houver interrupção. Manter cliente antigo usando assets compatíveis até encerrar; impedir mistura de versões de JS/GLB/JSON. Só limpar caches antigos quando não forem necessários; não apagar save. Se falha em migração ou pacote novo, preservar último estado/jogo utilizável e registrar diagnóstico.

## 17. Armazenamento, quota e expurgo
Usar Cache Storage para recursos e IndexedDB ou armazenamento já adotado para saves; separar namespaces de save, configuração, pacotes e cache temporário. Usar estimativa de armazenamento quando disponível, tratar QuotaExceededError e expurgo do navegador. Pedir persistência local se API suportada, sem garantir que Safari concederá. Exibir tamanho estimado e controle de remover pacotes; nunca limpar save como solução de falta de espaço. Exportação de backup continua necessária.

# C — APK ANDROID

## 18. Avaliação do runtime híbrido
Usar Capacitor como primeira opção se compatível com a versão real do projeto, licenças, requisitos de Android SDK, Java, Gradle e WebView. Alternativa gratuita apenas se justificar tecnicamente. Não migrar para Unity/Godot/Unreal ou reimplementar engine. O pacote APK hospeda o jogo em contêiner híbrido utilizando tecnologia Web; não prometer ganho de FPS apenas pelo formato. Medir execução do mesmo cenário em Chrome/PWA e APK no mesmo tablet.

## 19. Ferramentas locais e compatibilidade
Verificar disponibilidade de JDK, SDK Android, Android Studio/CLI, Gradle wrapper, licenças e suporte a compilação no ambiente já existente. Selecionar versões compatíveis entre si e com o engine; registrar lockfile e versão de cada ferramenta. Não instalar pacote de origem desconhecida, nem contratar emulador/nuvem. Priorizar build reproduzível via CLI; se SDK/emulador não estiver disponível, documentar requisito e produzir o que for possível sem custo. Não declarar APK gerado sem artefato real.

## 20. Configuração do projeto Android
Adicionar plataforma Android apenas após confirmar compatibilidade. Definir applicationId estável e pertencente ao projeto, nome visível Aurora, versionCode crescente e versionName vinculada ao release. Definir minSdk/targetSdk conforme versões instaladas e requisitos atuais, sem sobredimensionar compatibilidade não testada. Configurar diretório Web compilado real e assets locais. Não apontar production server.url para carregar o jogo remoto; não incluir servidor de desenvolvimento, live reload ou debug no candidato de uso pessoal.

## 21. Empacotamento offline
Incluir no APK shell, lógica, assets necessários ao conteúdo autorizado do candidato; não incluir arquivos Blender-fonte, logs, testes, dependências de desenvolvimento, segredos ou anos futuros. Se o tamanho total do Ano 1 permitir, preferir pacote completo offline; se necessário, separar pacotes adicionais verificáveis e obter autorização para download quando houver rede. Não depender de CDN, store ou API de terceiros para iniciar. Registrar tamanho compactado, tamanho instalado estimado e espaço temporário de atualização.

## 22. Pipeline de compilação
Adaptar ao repositório, sem presumir que comandos já existem. Fluxo conceitual: instalação reprodutível de dependências pelo lockfile; build Web; sincronização dos assets locais com Capacitor; Gradle assembleDebug para prova; candidato release assinado conforme seção 23; validação do APK, manifesto e assinatura. Registrar exit code, caminhos e SHA. Separar debug/teste de release; não publicar APK em link público sem autorização. Exemplo de comandos somente se compatíveis: npm ci, npm run build, npx cap sync android, ./gradlew assembleDebug, ./gradlew assembleRelease dentro de android.

## 23. Assinatura, identidade e atualizações
Produzir APK debug para engenharia e, quando autorizado a preparar candidato pessoal, APK release assinado com chave estável de propriedade do projeto. Não gerar nova chave para cada versão. Não embutir senha, keystore ou segredo no repo, logs, arquivos de relatório ou assets. Se a chave já existir, não substituir. Se não houver custodiante/local seguro autorizado, entregar artefato debug/unsigned rotulado e solicitar decisão para assinatura final. Atualizar mesmo applicationId com mesma assinatura e versionCode, preservando saves. Não orientar a desativar proteções do sistema.

## 24. Distribuição pessoal gratuita no Brasil
Consultar regras atuais do Android Developer Verification antes de dizer que um APK pode ser instalado livremente. A documentação oficial consultada em 29/12/2026 descreve conta limitada gratuita para hobbyistas, com até 20 dispositivos explicitamente autorizados, e verificação aplicável a dispositivos certificados no Brasil desde 30/09/2026. Para Aurora de uso pessoal, avaliar esse caminho oficial de custo zero e validar elegibilidade real. Cadastro, perfil de pagamentos, 2FA, dados de identidade e inclusão de aparelhos exigem participação/autorização do titular; não aceitar termos ou fornecer informações em seu nome. Se instalação release não for permitida sem cadastro, oferecer PWA e documentar bloqueio; não contornar segurança. Verificar instalação de desenvolvimento pelo fluxo oficial USB/Android Studio em dispositivo próprio quando permitido e autorizado, sem tratar isso como distribuição final.

## 25. Permissões mínimas e isolamento
Inspecionar AndroidManifest, exportação de Activities/components e plugins. Solicitar apenas permissões necessárias às funções aprovadas; sem câmera, microfone, localização, contatos, rastreamento ou notificações sem necessidade/autorização. Entrada e saída de saves devem usar seletor de arquivo do sistema, sem acesso amplo a armazenamento. Desativar cleartext HTTP e debug remoto no release quando compatível. Bloquear navegação arbitrária e URLs remotas no WebView; limitar bridges nativas a funções validadas. Não incluir analytics, anúncios ou SDK de terceiros.

## 26. Ciclo de vida do Android
Tratar botão voltar com prioridade a diálogo/menu, depois exploração/saída segura; não sair durante ação crítica sem salvar. Tratar pausa, resume, perda de foco, mudança de orientação, janela dividida e reinício pelo sistema. Liberar controle/gamepad capturado e pausar simulação quando app estiver fora de foco; recuperar GPU e recursos pelo último checkpoint seguro. Não rodar processamento de jogo em background. Revalidar qualidade após mudança de resolução e retorno de atividade.

## 27. App instalado e atualização sem rede
Medir instalação limpa, primeira abertura em modo avião, partida continuada, atualização sobre versão anterior com assinatura compatível, reinício e desinstalação/reinstalação. Reinstalação pode remover armazenamento privado; explicar necessidade de backup. Pacote de instalação não é sinônimo de conteúdo offline completo: provar os setores localmente. Não usar APK como mecanismo de atualização silenciosa por scripts externos; disponibilizar somente artefato aprovado pelo usuário.

# D — SAVES, CONTROLES E COMPARTILHAMENTO

## 28. Adaptador de persistência
Preservar schema de save real, autosave, manual, importação/exportação e posição. Medir o que já existe antes de mudar. A lógica central publica eventos de estado e delega armazenamento a adaptador Web/PWA e APK. Usar transações e snapshot consistente, slot ativo e último backup válido. Considerar que browser, PWA instalada e WebView podem usar origens/containers diferentes: nunca assumir migração automática. Fornecer fluxo explícito de importação antes de começar nova partida quando houver save externo.

## 29. Autosave confiável
Salvar nos commits lógicos (missão, aula, escolha, item, permissão), mudança segura de setor, checkpoint de altura e intervalo limitado quando estado estiver sujo. Debounce e serialização de escrita, sem gravar a cada frame. Não depender apenas de beforeunload, pois suspensão de iOS/Android pode impedir callback. Tratar interrupção após commit e antes de animação, não marcar recompensa duas vezes. Aviso de save concluído somente após persistência confirmada; falha preserva último save válido.

## 30. Arquivo de transferência
Criar formato portátil versionado baseado no save real, contendo versão do esquema, versão do jogo, data, slot e estado serializado; checksum para detectar corrupção acidental, não como assinatura de segurança. Excluir segredos, cache e objetos GPU. Exportar pelo mecanismo disponível no Safari ou Android (download/share/seletor) sem obrigar conta externa. Importar após validar schema, tamanho e valores, com preview de ano/capítulo/tempo, backup do slot atual e confirmação de substituição. Rejeitar arquivo malformado, futuro incompatível ou progressão incoerente; informar motivo.

## 31. Transferência iPhone ↔ tablet
Testar exportar no Safari e PWA, importar no APK, avançar, exportar e importar de volta; usar compartilhamento de arquivo escolhido pelo próprio usuário (Arquivos, cabo ou serviço que já possua), sem integração obrigatória com servidor. Não adicionar sincronização em nuvem, login obrigatório ou banco pago. Se dois aparelhos avançarem independentemente, não fundir saves automaticamente: mostrar resumo para escolha e preservar ambos em backup/slots quando sistema permitir. Documentar diferença entre transferência manual e sincronização automática.

## 32. Controles touch e mouse
Unificar entrada por ações como mover, olhar, interagir, menu, câmera e cancelar, com mapeamento dos controles atuais. Preservar W/A/S/D, joystick, tap contextual e orientação. Tratar pointercancel, multi-touch, resize e safe areas. Evitar clicar objeto por arrastar câmera ou movimentação ao abrir diário. Botões com área de toque legível, contraste e posição configurável apenas se compatível com HUD aprovado. Em tablet, aproveitar espaço sem esticar elementos nem aumentar custo de GPU por resolução máxima.

## 33. Controles Bluetooth/Gamepad
Usar Gamepad API ou adapter compatível após detectar suporte e conexão. Mapear sticks, ação, cancelar, abrir diário e troca de câmera, documentando mapeamento real. Deadzone configurável ou valor inicial testado, normalizar diagonais, impedir drift e ações repetidas sem intenção. Tratar desconexão, foco, modais e troca touch/gamepad; não exigir controle para nenhuma missão. Testar no dispositivo com controle físico compatível quando disponível; emulação não prova Bluetooth real. Sem integração proprietária ou acessórios pagos obrigatórios.

# E — GRÁFICOS: WEBGL, WEBGPU E CAPACIDADES

## 34. Renderização compartilhada
Manter Babylon.js e WebGL/WebGL2 atualmente validados como fallback obrigatório. Introduzir adaptador de inicialização de renderização que priorize estabilidade. Avaliar WebGPU por detecção de capacidade real, inicialização bem-sucedida e perfil aprovado, não por nome do aparelho ou versão presumida. O backend não muda missão, mapa, câmera, material lógico ou save. APK híbrido pode continuar limitado ao WebView; não afirmar que tem acesso a Metal/Vulkan nativos por simples empacotamento.

## 35. Piloto WebGPU controlado
Em branch/flag isolada, verificar suporte a navigator.gpu, adapter/device, features, limits e shaders compatíveis com a versão Babylon real. Validar materiais, instancing, skeletons, partículas, luzes, texturas comprimidas, recortes, transparências e screenshots. Se inicialização falhar, destruir contexto parcial e construir WebGL seguro. Se houver perda de dispositivo, pausar e reconstruir cena a partir do estado lógico/checkpoint, sem duplicar recompensa. Não introduzir dependência remota de compilação, nem habilitar backend por padrão antes de prova A/B física.

## 36. Comparação real por backend
Testar mesma versão, setor, resolução interna, câmera, quantidade de NPCs, materiais, percurso e efeitos em WebGL e WebGPU. Registrar tempo de inicialização, memória estimada, frame time median/p95/p99, fps médio, travadas, picos, contexto perdido, tempo de streaming e qualidade visual. Repetir em Safari/PWA e Android somente se backend disponível. WebGPU não deve ser escolhido se houver regressão visual, instabilidade, aquecimento ou ganho não demonstrado. Poderá ficar experimental sem impedir release WebGL.

## 37. Perfis independentes de dispositivo
Conservador, equilibrado e aprimorado, calibrados por capacidade observada. Não fixar automaticamente alto apenas porque é iPhone ou tablet; diferentes GPUs, resolução e memória mudam custo. Preferência manual com opção automática e retorno seguro. Para perfil alto, começar por LOD/materiais próximos e preservar controles. Nenhuma aula, missão, professor, pista ou resultado mágico desaparece por qualidade baixa. Registrar backend, perfil, resolução e motivo de ajuste em diagnóstico local.

## 38. Resolução adaptativa e pixels
Separar resolução de UI e render 3D. O HUD permanece nítido e a cena ajusta escala interna por frame time sustentado. Proposta inicial 0,75–1,0 do alvo calibrado; avaliar limites por aparelho, histerese, janela de medição, cooldown e recuperação lenta. Não usar devicePixelRatio integral indiscriminadamente em tablet de alta densidade; contar pixels efetivamente renderizados. Evitar pixelização evidente, cintilação e mudanças repetidas. AA econômico conforme backend; não ativar MSAA/pós-processamento pesado sem evidência.

## 39. Orçamento global e margem
Manter limites anteriormente acordados: até 150 draw calls, até 105 MiB estimados de recursos gráficos e 3 luzes ambient/contextuais, mais duas temporárias exclusivas de magia se aprovadas. Proposta de alerta interno 120 draws/85 MiB para reservar margem. Medir cena completa inclusive recintos vizinhos, NPCs, VFX e transições, sem vídeo pesado embarcado. Não confundir estimativa GPU com RAM total, tamanho APK/cache ou memória medida. Qualquer alteração de teto depende de autorização e testes físicos, não do tipo de pacote.

## 40. Triângulos e projeção
Respeitar perfis locais do Comando Mestre como pontos de partida: compacto 12–25 mil triângulos estáticos visíveis, médio 20–45 mil, grande 40–85 mil, monumental 55–110 mil. Contar total visível incluindo instâncias, personagens e efeitos, não somar limites por setor. Maximizar detalhe onde tamanho projetado é grande, sobretudo close de mão, rosto, objeto e escada. Simplificar níveis altos/distantes e ocultos antes de reduzir silhueta próxima. Geometria real para contorno e interação; normal map e textura pintada para relevos pequenos.

## 41. LOD por tamanho em tela
Configurar distância/tamanho projetado e histerese para grupos arquitetônicos, NPCs, vegetação, instrumentos e objetos repetidos. Não reduzir colisor com LOD visual quando afetar navegação. Criar representação distante para galerias do átrio, torres e exterior sem carregar todos os andares. Testar popping, sombras, recortes e leitura em isometria e terceira pessoa. Desativar atualização de animação/partículas fora de vista quando lógico. Não ignorar NPC necessário à missão.

## 42. Materiais, texturas e compressão
Biblioteca compartilhada de pedra, madeira, bronze, ferro, tecido, vidro e vegetação autorais. Atlas 512/1024/2048 de acordo com tamanho projetado, texel density consistente, UV/edge padding e mipmaps. Testar compressão de textura compatível por backend, fallback local e custo de transcode em memória. Uma textura 2048² RGBA8 ocupa cerca de 16 MiB antes de mipmaps; não avaliar só MB do PNG. Aumentar detalhe próximo quando necessário, nunca usar 4K indiscriminadamente.

## 43. Iluminação rica a custo controlado
Preservar estilo da referência: pedra fria, madeira quente, vitrais dourado/teal, lanternas emissivas, AO pintado/pré-calculado, vertex color, sombras de contato e contraste. Não criar luz real por vela, vitral ou janela; pool máximo de duas luzes mágicas extras temporárias conforme autorização. Evitar GlowLayer, MirrorTexture, reflexo dinâmico pesado, iluminação global volumétrica e ray tracing. WebGPU não é autorização para efeitos proibidos. Mantê-los fora do shader/scene pipeline normal.

## 44. Batching, instancing, culling
Kit modular de paredes, arcos, colunas, corrimãos, degraus, livros, bancos e vasos com reuse de geometria/material. Batches por material, setor e visibilidade, sem agrupar o castelo inteiro em mesh única. Instancing/thin instances quando compatíveis; objetos interativos mantêm identidade lógica. Frustum culling, recorte de teto e parede independente de colisão, visibilidade por portal/setor; occlusion culling apenas se medir ganho. Avaliar overdraw de vitrais, estufas e fantasmas.

## 45. Streaming e preparação em segundo plano controlada
Separar carregamento de arquivo, decode, upload GPU, instanciação e habilitação de colisor. Escalonar trabalho por orçamento de frame, prefetch do setor adjacente permitido, cancelamento ao mudar direção. Evitar picos de parse/shader compilation e GC; usar cache de assets compartilhados com propriedade/descarte explícitos. Worker/decode assíncrono apenas se compatível e medido, com fallback. Não iniciar carregamento de todos os andares nem travar controle antes de porta. Se recurso faltar, manter piso seguro e indicação breve.

## 46. Animação, multidão e VFX
Skeleton compartilhado, clips/blending, LOD de rig, NPC próximo completo e distante simplificado/agenda lógica. Amortizar atualizações de comportamento e animação fora de foco. Partículas e luzes por pool, efeito encerra e libera recursos após conjuração, skip e saída. Preservar gestos, transformação visível e reação do alvo em qualquer perfil; efeitos de fundo podem ficar mais econômicos. Sem simulação de tecido/fluidos pesada. Medir cena de multidão e duas magias simultâneas onde permitidas.

## 47. Aparência oficial: Grande Átrio e os 52 recintos
Usar imagem autoral Grande Átrio da Academia Aurora.png encaminhada por Gabriel como referência estética: galerias, colunas, vitrais, escadarias com corrimão, tapete teal/dourado, volumes, personagens e iluminação. Produzir ambiente 3D físico, não plano estático; comparar capturas equivalentes. A câmera isométrica preserva recortes; terceira pessoa revela teto/altura. Após piloto validado, propagar materiais e kits aos ambientes individuais preservando diferenças de arquitetura, paleta, instrumentos e função. Não desbloquear oito andares ou salas futuras apenas por construção visual.

# F — MEDIÇÃO, COMPATIBILIDADE E ENTREGA

## 48. Plano de testes multiplataforma
Matriz mínima: Web desktop Chromium, WebKit automatizado, Safari iPhone, PWA iPhone standalone, Safari/PWA iPad, Android Chrome/PWA, APK em Android real quando disponível. Registrar versão SO, navegador/WebView, modelo de aparelho, resolução, orientação, backend e perfil; marcar NÃO TESTADO quando ausente. Emulador e navegador automatizado não são dispositivo físico. Não interromper trabalho por falta de um aparelho: concluir entregáveis verificáveis e solicitar teste pontual ao proprietário.

## 49. Benchmark comparativo justo
No mesmo aparelho, comparar Web e instalação correspondente, mesmo SHA, percurso, qualidade, backend, resolução, estado da partida e conteúdo disponível. Separar primeira abertura sem cache, abertura já preparada e após atualização. No APK, medir tempo de instalação/abertura e tamanho instalado; na PWA, medir cache e downloads. Registrar frame time p50/p95/p99, FPS média, frames longos, tempo de carregar setor, input, memória estimada, draws/luzes/triângulos. Não manipular parâmetros para atribuir ganho ao APK. Reportar se diferença é neutra ou negativa.

## 50. Metas de performance
Meta proposta: 30 FPS sustentados como piso de design nos aparelhos homologados, 60 FPS quando estável sem prejudicar bateria/temperatura. Investigar p95 acima de 50 ms e frames acima de 100 ms fora de carregamento, medir resposta de toque e percepção de aquecimento em sessão real. São objetivos sujeitos à comprovação, não garantias em todos os aparelhos. Preservar gates de CI software/SwiftShader anteriormente aprovados, inclusive mínimo próprio quando aplicável; jamais usar esse FPS de software como validação física.

## 51. Sessão prolongada e estresse
No candidato exato, executar 30 minutos mínimos de sessão de estabilidade conforme gates, contemplando setores autorizados, troca de câmera, átrio, escadas, Corujal, estufas, multidão, feitiços, save e reentrada. Medir estabilidade de meshes, materiais, texturas e geometria, erros de browser, perda de contexto, picos de recursos e requisições externas. Repetir sessões específicas APK/PWA conforme disponibilidade real, não reaproveitar resultado incompatível. Testar abrir/fechar app, alternar foco, orientação e retomar.

## 52. Testes offline e falhas de cache
Casos: instalação online, primeiro download, queda de rede durante download, cancelar, retomar, arquivo inválido, storage cheio, reinício offline, atualização sem espaço, app antigo e novo simultâneos, expurgo do cache, setor ainda não preparado, retorno online. Exigir UI de progresso verdadeira, recuperação e nenhuma perda de save. Verificar que jogo offline não consulta domínio externo, assets ausentes não derrubam personagem em vazio e permissões continuam valendo.

## 53. Testes de atualização e saves
Casos: save anterior ao Lote 8, migração para versão nova, exportação PWA → APK e volta, save truncado, versão futura, slot ocupado, app suspenso durante save, atualização enquanto em aula/escada, retomada no Corujal ao nível superior, autosave e retorno, conflitos de dois dispositivos. Verificar que o APK atualizado mantém identidade e assinatura, que versão anterior não interpreta estado incompatível sem proteção e que rollback não corrói saves. Preservar backups e dar feedback de erro.

## 54. Regressão integral
Preservar os 39 grupos de ações existentes, 12 capítulos/60 missões do Ano 1 e 40 aulas catalogadas em nove disciplinas a reconciliar com currículo. Testar cinco feitiços existentes e demais implementados legitimamente, permissões, portas, contatos, retratos, Corujal, escadas, diário, HUD, grimório, NPCs, camas/bancos, cutscenes e todas as novas interações. Não remover requisito para conseguir CI verde. Comparar resultados por plataforma e identificar divergências.

## 55. Segurança e privacidade
Verificar dependências e licenças locais, assinatura/hash do APK, build sem tokens, sem chaves privadas, sem certificados de teste no release, sem permissões indevidas, sem CDN, anúncios ou telemetria externa. Validar importação de arquivo como dados, jamais executar scripts do save. Restringir WebView e bridges. Documentar storage isolado, risco de expurgo e necessidade de backup. Não pedir credenciais em chat/log, não desativar segurança do aparelho, não contornar verificação de instalação.

## 56. Entregáveis de produção
Entregar: fonte versionada do PWA, manifest/ícones, service worker, manifest de conteúdo offline, adapter de saves/entrada/plataforma, configuração Android, APK de desenvolvimento e candidato release assinado quando chave/instalação forem autorizadas, hashes SHA-256, versão/assinatura pública, instruções de instalação, requisitos, relatório de tamanho, logs CI, testes específicos de APK/PWA e guia de exportação/importação. Indicar APK que foi apenas compilado versus instalado/testado. Não disponibilizar APK em produção nem publicar PWA nova sem autorização.

## 57. Entregáveis gráficos e relatório
Capturas pareadas com SHA, aparelho, câmera, resolução, perfil, backend e recinto; referência artística separada de gameplay. Vídeos curtos de prova sem áudio, nunca embarcados no jogo. Tabela comparativa Web/PWA/APK: FPS, p50/p95/p99, picos de draw calls, triângulos, luzes, recursos estimados, memória medida se possível, tamanho download/cache/APK, tempo de abertura, queda de frames, erros e pedido externo. Anotar iluminação, materiais, NPCs e diferença visual. Relatar custo adicional efetivo R$0, ferramentas e limites.

## 58. Status e aprovação condicional
PASS = critério comprovado no candidato exato; FAIL = falha; PARTIAL = incompleto; NOT TESTED = sem prova; BLOCKED = dependência externa/decisão; SPECIFIED = apenas especificação. Bloqueios: perda de save, crash, permissão indevida, controle preso, mistura de versões, corrupção, recurso/limite violado, chave exposta, cobrança, dependência proibida. APK criado mas não instalado é PARTIAL/NOT TESTED na instalação; WebGPU experimental sem teste físico não é aprovado; PWA com shell cacheado não equivale a jogo inteiro offline. Aprovação condicional só explicita alcance e caminho restante, nunca autoriza publicação.

## 59. Ordem final de aprovação e rollback
Entregar por fatias validadas em branch: Web preservado, PWA, APK, transferência de save, entradas, gráficos/backend, conteúdo autorizado, regressão e auditoria final. Manter último candidato e backup compatíveis. Para PWA, rollback requer estratégia de versões de worker/cache sem apagar save; para APK, não presumir downgrade aceito nem substituir assinatura; documentar atualização corretiva compatível. Não alterar main/configuração de produção. Solicitar autorização de deploy/distribuição após relatório e prova.

## 60. Veredito exigido
O jogador deve abrir Aurora pela Web, pelo ícone PWA no iPhone/iPad e pelo APK Android quando elegível; jogar com as mesmas funcionalidades e identidade visual; preparar offline conforme conteúdo; alternar dispositivos com export/import; usar toque e controle Bluetooth compatível; observar cenário premium em câmera isométrica/próxima; ter frame time estável comprovado. Melhorar gráficos pelo uso inteligente de recursos, não por peso do pacote. Não prometer ganho inexistente. Se o APK não superar PWA em gráficos, preservá-lo pelas vantagens de instalação e armazenamento e declarar comparação real. Não ampliar Lote 7; não executar Lote 9; não gastar; não publicar automaticamente.

---

# Anexo I — Matriz mínima de comprovação

| Critério | Web | PWA iOS/iPadOS | PWA Android | APK Android |
|---|---|---|---|---|
| Abre o jogo e carrega o mesmo conteúdo | obrigatório | obrigatório | obrigatório | obrigatório |
| Ícone e modo aplicativo | não aplicável | obrigatório | obrigatório | obrigatório |
| Offline após preparação | quando worker suportado | obrigatório para pacote preparado | obrigatório para pacote preparado | conteúdo embutido obrigatório |
| Save e transferência de arquivo | obrigatório | obrigatório | obrigatório | obrigatório |
| Controle touch/gamepad | conforme suporte | obrigatório touch, gamepad se suportado | obrigatório touch, gamepad se suportado | obrigatório touch, gamepad se suportado |
| WebGL seguro | obrigatório | obrigatório | obrigatório | obrigatório |
| WebGPU | se suportado e aprovado | se suportado e aprovado | se suportado e aprovado | se suportado e aprovado |
| Recintos, câmera e regressão | obrigatório | obrigatório | obrigatório | obrigatório |
| Teste físico | não confundir navegador CI | registrar iPhone/iPad | registrar dispositivo | registrar tablet/celular |
| Distribuição | somente autorizada | somente autorizada | somente autorizada | verificação/assinatura/autorizações |

# Anexo II — Contratos conceituais
Adaptar aos nomes e arquitetura do repositório. Não criar estruturas duplicadas sem necessidade.

- PlatformCapabilities: platform, standalone, backendAvailable, gamepadAvailable, storageEstimate, filePicker, localAssetStrategy, viewport.
- SaveAdapter: read, writeAtomic, backup, exportFile, importValidated, migrate, recover; schema versionado.
- PackageManifest: version, sha, sectorIds, entries (path, hash, bytes, dependencies), contentRequired, saveSchemaVersion.
- GraphicProfile: backend, renderScale, textureTier, LODThresholds, animationBudget, particleBudget, lightBudget, cullingPolicy, adaptationReason.
- BenchmarkRecord: sha, device, os, webview/browser, platform, backend, profile, camera, scene, resolution, frameTimeStats, startTime, samples, draws, triangles, resources, lights, loadMs, errors, externalRequests, status.

# Anexo III — Referências oficiais e condições de distribuição

Consultas em 29/12/2026; verificar novamente no momento de implantação, pois regras e versões podem mudar.

- Apple — instalar um site como Web app no Safari: https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27
- Apple — distribuição alternativa por região: https://support.apple.com/pt-br/118110
- Apple Developer — inscrição e taxa convencional: https://developer.apple.com/br/help/account/membership/program-enrollment/
- Android Developers — distribuição limitada gratuita e verificação: https://developer.android.com/developer-verification/guides/limited-distribution
- Capacitor — documentação Android atual: https://capacitorjs.com/docs/android
- WebKit — exemplos de WebGPU e capacidades dependentes da plataforma: https://webkit.org/demos/webgpu/

As fontes são referências técnicas de planejamento, não comprovação de que Aurora já esteja instalado, compatível ou distribuído.

# Anexo IV — mensagem de fechamento obrigatória
Ao terminar, informar a Gabriel: SHA, escopo entregue, formato realmente gerado, versão realmente instalada, capacidade offline comprovada, portabilidade de saves, ganhos gráficos e de desempenho medidos, comparação PWA/APK, custo efetivo, pendências e decisões necessárias. Separar explicitamente o que foi desenvolvido, testado, aprovado e publicado. Se houver bloqueio gratuito para instalação APK, mostrar caminho oficial sem custo disponível e manter PWA funcional, sem esconder o bloqueio.
