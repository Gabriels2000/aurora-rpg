# Protagonista — atlas original de acabamento

Protótipo pós-release baseado no GLB exato de 93cdea1. Autoria procedural original local, sem materiais de terceiros.
A malha continua idêntica; apenas uma segunda coordenada UV projetada sem costura de malha e uma substituição da imagem da paleta nos cinco materiais existentes. O mapa 368×368 contém dez células de couro, tecido, bordados/bainhas, cachecol, cabelo, rosto e cores planas. A projeção é frontal-diagonal, não um unwrap anatômico perfeito; laterais e costas podem apresentar compressão de desenho. Nenhuma alteração de uniforme/casa ou biografia.

- GLB: 421.416 → 482.728 bytes, abaixo de 1,5 MiB.
- PNG indexado original: 15.075 bytes (gate 16.384 sem alteração).
- 38 malhas, 16.940 triângulos, 5 materiais e uma imagem. Babylon cria cinco wrappers que partilham um internal texture.
- O prefixo BIN completo original é byte-idêntico: posições, normais, índices, juntas, influências, UV0 e animações. A hierarquia e três clips Idle/Walk/CastLume permanecem exatos.
- Novo atlas e UV1 somam ~0,70 MiB estimado de textura/mipmap e 40 KiB de UV quantizado; sem novo draw/material/luz/rig.
- Amostragem linear/mipmap evita o aspecto quadriculado da paleta nearest; pigmento original de cada peça continua base.
- Render Blender real 640×640, idênticas câmera/iluminação: trama, costura, mechas e cachecol visivelmente mais ricos, mas não altera anatomia nem equivale à referência de alta qualidade. Babylon NullEngine importou UV2 e clips; teste de browser e iPhone físico são independentes.

## Reprodutibilidade
A partir do GLB original quantizado, não de um GLB já alterado:
```
python pilot/scripts/paint-character-atlas.py original.glb pilot/public/assets/aurora_protagonist_rig.glb atlas.png
python pilot/scripts/test-character-atlas.py original.glb pilot/public/assets/aurora_protagonist_rig.glb
cd pilot && node test-character-atlas.mjs
```
Requer Python/Pillow/NumPy locais; o jogo não requer nenhuma dessas dependências. Se houver nova geração Blender do personagem, reaplicar o script somente depois da etapa de quantização, revisar nomes/paleta e repetir testes, sem substituir o GLB aprovado automaticamente. O pipeline CI e as fontes Blender existentes não foram alterados.

## Continuidade do Codex/Muse — 478f320
A sarja de roupas e seis motivos de bordado do pool permanecem intactos. A textura compartilhada cresce de 128×128 a 256×128: metade esquerda contém os bytes exatos da sarja original, metade direita tem grão discreto de couro e mechas opacas na base do cabelo. Nenhuma geometria, cor de vértice, normal, índice ou mecanismo de animação muda. Livros, rosto, metal e bordados continuam amostrando branco. O brasão oval existente do Gabriel recebe motivo triplo diamante do uniforme Aurora, sem alterar a malha. Mantemos paletas existentes; não afirmamos recolor completo do protagonista de acordo com seleção de casa, ainda sem hook vigente em 478f320.
