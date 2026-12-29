# Lote 8 — câmera híbrida, fatia piloto (implementação + contrato)
**Escopo:** mesma cena, câmera Babylon existente e personagem físico. Não há novo mapa, asset, áudio, CDN, frame extra, efeito de pós-processamento ou nova permissão.

## Entregue
- `pilot/src/lote8-camera.js`: controlador único próximo/clássico, enquadramento perspectiva elevado atrás do protagonista, FOV55°, distância desejada 2,48–4,15m, mínimo seguro 1,35m, ângulo vertical limitado, preferência de modo/sensibilidade em chave local versionada isolada da jornada, retorno clássico com pose de rotação/zoom original. Orbit por arraste e recentralização. Transição em duas fases (ortográfica ajustada à perspectiva, aproximadamente 480 ms no simulador, sem render duplo); redução de movimento instantânea. Movimento relativo à base horizontal exata da câmera em modo próximo, sem modificar velocidade, jogador ou y físico. A entrada manual limpa teclas/gestos; guarda de transição evita rotação inesperada do eixo durante marcha.
- `pilot/src/camera-controls.js`: preserva todos os caminhos antigos do zoom clássico. Zoom clássico/próximo independentes, arraste de canvas só no próximo, pinça de dois dedos não gira a câmera, cancelamento/blur limpa captura. Modo, recentralização e sensibilidade residem em **Opções**, sem ocupar a área de joystick.
- `pilot/src/ui/camera-controls.css`: botões 44px, seleção de sensibilidade, mensagem de indisponibilidade; respeita scroll e safe-area do painel atual.
- `pilot/test-lote8-camera.mjs`: NullEngine real Babylon, uma câmera, alternâncias, distância, yaw/pitch, colisão e fallback, projeção, preferência, modal e redução de movimento.
- `pilot/test-lote8-camera-input.mjs`: mocks de eventos de ponteiro, antigo zoom preservado, arraste, distância de pinça, independência dos modos, cancelamento e dispose.
- Patch de integração **não aplicado ao main compartilhado**: `/tmp/lote8-camera-main-integration.patch`. O root deve aplicar os 12 hunks mínimos de integração ou adaptá-los às mudanças dos demais módulos, sem duplicar listeners. O HTML existente já provê host.

## Contrato de integração real
Controller deve ser instanciado após spawn autorizado, com `getPlayer/getRoom/getZone/isBlocked` ligados à posição física, setor ativo, planta e teste de colisão existentes. Fallback é clássico antes de trocar setor; Panorama recebe autoridade exclusiva; modo próximo não modifica autorizações nem a direção visual do rig. `cameraFollowStatus` antigo preservado, status de desenvolvimento novo `getCameraModeStatus()` exibe owner/transition/reason/savedPose, sem introduzir API de unlock. `setOrtho` não concorre com controlador enquanto ele detém projeção.
 
Novo `nearCameraZone` declara suporte somente Pátio central (y~0, x [-10,6;10,6], z [-10,7;11,6] m). Fora desse envelope: retorno clássico, opção indisponível, jornada e preferência mantidas. **Não declarar suporte próximo universal**: Hall, Estufas, Átrio, Corujal, 52 recintos, casas e demais setores requerem contrato espacial real e testes próprios; atual arquitetura cutaway não justifica uma câmera próxima interior. Para ampliar suporte, fornecer explicitamente envelope e colisores por setor e testar teto, andares, portas e sightline antes de alterar predicate.
 
A varredura de câmera usa passos de 19cm horizontais no colisor de navegação original, com margem adicional e recuperação amortecida. Limite fixo de aproximadamente 24 amostras/frame; não faz picking por mesh, não considera partículas, não modifica geometria/colisão, e aproxima de imediato diante de obstáculo. Se faltar distância segura mínima, volta à clássica. Não se trata de collision mesh vertical universal: o piloto usa envelopes conservadores 2D somentes na área externa central. Não foi prometido suporte em escadas ou sob teto. Nenhuma parede ou teto novo é apagado pelo módulo; visual de massa distante usa o cutaway existente no jogo.

## Controles
- C (fora dos menus/formulários) ou Opções → Câmera próxima/Voltar clássica.
- Arraste em canvas com 1 dedo/mouse primário: olhar. 2 dedos pinça; roda ou +/−: zoom. Tecla 0: zoom normal. R ou Recentralizar: olhar atrás do personagem. Sensibilidade Suave/Normal/Rápida.
- Joystick e WASD/setas continuam a usar a mesma movimentação horizontal do jogo. O modo perto não altera a resolução/qualidade nem o save da posição/progressão.
- Menus e diálogo suspendem orientação; Panorama e mudança de setor devolvem clássico. Uma preferência próxima pode entrar ao retomar num local elegível após carregar, sem revelar recinto trancado.

## Evidência e status honesto
`node test-lote8-camera.mjs`: PASS. `node test-lote8-camera-input.mjs`: PASS. Node --check módulos e integração proposta: PASS. **Ainda não executado:** Vite integrado, Chromium/WebKit/touch físico, capturas comparáveis, transição real durante marcha, menu Safari, tamanho/renderização e orçamento em perspectiva, trajetória de retorno física. Não publicar nem alegar câmera pronta na experiência real antes dos testes integrados.
 
### Gate de navegador recomendado
1. Carregar base em Pátio, verificar clássica ortográfica e compara zoom, 4 direções, status de sombra/asset original.
2. Entrada via Opções em 390×844 e 844×390; botão sem sobreposição, 480ms limite/owner, transição prevenida de input preso, uma câmera; personagem visível de costas, frente de navegação legível. Captura nativa original, sem pose debug.
3. Arraste yaw/pitch + joystick real simultâneo (ponteiros separados), pinça e perda captura, recenter, teclado WASD e C/R. Verificar cada posição física legal, câmera sem atravessar fachada e colisores, operação de 44px.
4. Caminhar por borda de zona; fallback clássico não deixa personagem fora da tela. Abrir/fechar grimório/diário/Opções e panorama; retornar aos controles. Entrar e voltar Hall por rota real, sem acesso extra. Save/reload com preferência e modo seguro, verificar estado intacto. 
5. Medir orçamento ≤150 draws, ≤3 luzes, ≤105 MiB, sem erros/dependências externas, frame time p50/p95/p99 e evolução de contexto; iPhone físico continua não medido até teste real.

## Panorama adicional do Grande Átrio
`pilot/src/lote8-camera-panorama.js` + `pilot/test-lote8-camera-panorama.mjs`, patch de integração independente `/tmp/lote8-camera-atrium-panorama.patch`. Reutiliza botão Vista no atlas, atalho V e saída já existentes. Only Hall loaded, jogador no extremo central de visão (z ≤ −46 m e dentro dos limites do átrio); posição de inspeção não muda a posição física do estudante. Usa o volume real de `lote8-atrium.js`: target [0,12.6,−54.6], beta 1.23, alpha π/2−.17, enquadramento ortográfico meio-altura max(16,15.3/aspect). Legenda distingue Grande Átrio; seis galerias superiores continuam apenas cenográficas enquanto contrato de acesso vertical não estiver integrado. Sem segunda câmera, rota, teleporte, permissão ou alteração do modelo. Pausa e restaura alpha, beta, radius, target, projeção, limites e FOV; mesma configuração antiga para panorama pátio/jardim. Transição de setor cancela panorama. 
   
Teste **NullEngine PASS**: monta a geometria real, oito níveis, seis cenográficos, variante próxima de duas batches, personagem intacto, pose exata restaurada, enquadramentos retrato/paisagem e panorama antigo preservados. Browser, física, visibilidade completa e revisão artística de pixels pendentes no candidato consolidado.
