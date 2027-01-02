# Aurora RPG — Plano de reconstrução técnica

**Branch:** `rebuild/blender-babylon-pilot`  
**Escopo:** laboratório isolado; não publicar em produção até aprovação explícita.  
**Restrição:** custo absoluto R$0; não usar serviços pagos, APIs pagas, cotas pagas ou computação alugada.

## Decisão de arquitetura para o piloto

### Runtime principal: Babylon.js (WebGL 2)

Babylon.js será a primeira engine candidata para o piloto multiplataforma. A escolha é motivada por:
- execução no navegador em PC e Safari/iOS, sem exigir instalação;
- renderização 3D real com câmera ortográfica/isométrica;
- suporte a glTF/GLB, animação esquelética, materiais PBR, sombras e partículas;
- integração com a hospedagem estática atual, evitando criar um backend ou serviço pago.

A decisão só será considerada aprovada depois de uma fatia vertical testada em navegador real. Godot permanece como alternativa caso Babylon.js não cumpra os requisitos de gameplay, ferramentas ou desempenho. Não manter dois runtimes no produto final.

### Ferramentas de produção

- Blender: modelagem, montagem de cenários, UVs, materiais, rigging, animação, LODs e exportação GLB.
- Blender MCP: automação opcional do Blender; não é dependência do jogo publicado.
- TRELLIS / Hunyuan3D-2: experimentos locais e opcionais para gerar objetos. Não são necessários para executar o jogo e não podem exigir GPU ou serviço alugado.
- Infinigen: pesquisa para gerar elementos naturais, apenas se a máquina local suportar o processo.
- MaterialX: considerar apenas se simplificar a autoria de materiais; não impor dependência ao runtime.
- ComfyUI, Aseprite MCP e áudio generativo: opcionais, sujeitos a hardware e licença; não bloqueiam o piloto.

## Plataformas

### PC
- Navegador moderno em Windows/Linux/macOS; teclado e mouse.
- Resolução adaptável, tela cheia opcional e qualidade gráfica configurável.
- Alvos iniciais: 1280×720 em qualidade baixa/média e 1920×1080 em qualidade média, sujeitos a medição.
- Não exigir GPU dedicada. Detectar WebGL 2 e oferecer fallback informativo se indisponível.

### Celular
- Safari no iPhone e navegadores Android.
- Controles táteis, alvos de toque grandes, HUD responsivo e orientação paisagem preferencial sem bloquear a experiência.
- Escala de renderização dinâmica e perfil gráfico econômico.
- Evitar depender de WebGPU, extensões específicas ou recursos exclusivos de desktop.

## Orçamento de desempenho para o computador informado

Máquina de referência: Intel Core i5 de 8ª geração, 8 GB RAM, SSD 256 GB (GPU ainda não informada).

- Tratar 8 GB como limite de memória do sistema, não como memória livre para o jogo.
- Não executar modelos de geração 3D junto do jogo durante o desenvolvimento normal.
- Não usar path tracing em tempo real, Gaussian Splatting como cenário principal ou texturas gigantes.
- Preferir malhas low/mid-poly bem trabalhadas, atlas de textura, compressão, instancing, LOD e carregamento por área.
- Sombras e partículas ajustáveis; limitar luzes dinâmicas e draw calls.
- Medir FPS, memória, tempo de carregamento e estabilidade em hardware real antes de declarar compatibilidade.

## Direção visual

RPG de fantasia 2.5D com projeção ortográfica/isométrica, câmera suave, mundo contínuo por áreas conectadas, arquitetura com silhuetas legíveis, telhados e fachadas detalhados, vegetação, neve, iluminação atmosférica, personagens proporcionais e animações visíveis. Não aceitar cenas formadas apenas por primitivas sem acabamento como resultado final.

## Fatia vertical do piloto

Área: Pátio da Academia Aurora.

Critérios verificáveis:
1. Cenário 3D real exportado em GLB a partir do Blender.
2. Protagonista com rig e ciclo de caminhada; animação idle.
3. NPC com animação idle e ponto de interação.
4. Câmera isométrica com follow amortecido e limites.
5. Movimento com delta time, colisão e interação.
6. Neve/partículas e iluminação com qualidade ajustável.
7. Controles de teclado/mouse e toque.
8. Salvamento local versionado e restauração após recarregar.
9. Testes em PC e Safari iOS; registrar aparelho, navegador, FPS e falhas.
10. Teste de carregamento sem dependências pagas ou credenciais.

## Critérios de aceite

- Não substituir `main` nem alterar o deploy de produção nesta etapa.
- Não declarar a engine aprovada sem teste comparável no PC e celular.
- Não declarar o jogo completo: o piloto valida apenas a base técnica e a área construída.
- Toda dependência e asset deve ter licença verificada e ser compatível com uso e distribuição pretendidos.
- Preferir assets próprios e bibliotecas gratuitas; registrar origem, versão e licença.
- Nenhuma geração que exija GPU indisponível, cota paga ou serviço alugado.
- Progresso e dados do jogador continuam locais por padrão; sincronização entre dispositivos não será prometida sem backend.

## Fora do piloto

Campanha de oito anos, 60 áreas, academia completa, economia, relacionamentos, rotinas complexas de NPCs, multiplayer, backend e sincronização entre dispositivos. Esses recursos serão retomados depois que o núcleo técnico estiver estável.
