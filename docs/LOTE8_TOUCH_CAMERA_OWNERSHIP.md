# Toque e terceira pessoa — correção 478f320

## Causa verificada em código
O listener de arrasto em canvas em main.js também tomava o dedo usado pelo listener de câmera em terceira pessoa. O mesmo gesto girava a câmera e mandava movimento ao personagem. Após segundo dedo, o estado da caminhada era apagado sem reconhecer os dedos ainda ativos, podendo recomeçar durante pinça. O botão visual do analógico usava um centro diferente da origem flutuante do vetor.

## Correção
- Em clássica, o arrasto de um dedo no cenário continua movendo; dois ou mais dedos pertencem à pinça e não voltam a mover até todos serem soltos.
- Em terceira pessoa, arrasto no cenário apenas olha; o analógico move e outro dedo pode olhar simultaneamente. Pinça não inicia movimento, nem o dedo remanescente inicia giro.
- O analógico explícito tem prioridade sobre um arrasto clássico, preserva origem flutuante, normaliza diagonais, reduz zona morta de 18% a 10% e usa resposta proporcional; o botão mostra o vetor real.
- Up/cancel/lost capture, blur, mudança de orientação, menu, modais e transições liberam controle. A ação de zoom no botão de Opções continua habilitada sem permitir gesto no cenário atrás do menu.
- Terceira pessoa: raio nominal 3,55→4,10 (+15,5%); distância máxima segura 4,15→4,80. Meta vertical a zoom 100% 2,42→2,72 (+12,4% antes do ajuste aspect). A perspectiva nominal não fica mais grande-angular. Zoom perto permanece com limite 2,48, câmera clássica inalterada; detecção de obstáculos, atrium profile, minimum fallback e preferência de modo conservados. Não há câmera adicional, luz, textura ou geometria.

## Validação
Testes legados test-lote8-camera.mjs, test-lote8-camera-input.mjs, test-lote8-atrium-look-up.mjs e novo test-touch-drag-ownership.mjs (arbiter, diagonais, proporção, dois dedos, menus e captura) passam. test-touch-camera-ownership-browser.mjs usa CDP touch real no Chromium para iPhone retrato/paisagem e tablet, verifica rota, câmera sem deslocamento ao olhar e recursos. Aguardar execução serial e iPhone físico; emulação não garante experiência de hardware.

### Prova real local
Chromium/CDP attempt3 passou 10 cenários: clássica por arrasto; olhar, analógico+olhar e pinça em 390×844, 844×390 e 1280×800. Olhar/pinça tiveram deslocamento 0.000 m nos três formatos; analógico a 65% de deflexão produziu 0,611 de magnitude e deslocamento físico ≥0,114 m. Botão zoom de Opções funcionou por toque; reset R e retorno à clássica também. Aspect error máximo 0,3841%, pico 52 draws, 35,88 MiB estimados, 2 luzes, zero erros/externos. Raio solicitado 4,10; raio real 2,05 junto a obstáculo, 3,79/4,01 após deslocamento. Emulação SwiftShader DPR 0,15 não é prova de FPS ou qualidade em iPhone físico. Duas tentativas preservadas: harness não abria/reativava corretamente Opções; não eram falhas do vetor ou da câmera.
