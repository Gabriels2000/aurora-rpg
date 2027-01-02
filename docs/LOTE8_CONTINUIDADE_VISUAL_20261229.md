# Lote 8 — continuidade visual, animação e desempenho (revisão isolada)

Base de revisão: `b53b553e5254ecae23ae8060d67c05011969b17a`.
A base mantém a correção da cerimônia e do diário, mas não contém
necessariamente os commits locais mais recentes do Dot. Integrar por diff
revisado no HEAD real; não substituir o trabalho em andamento.
Sem alteração de assets GLB, cânone, produção, Render, deploy ou gasto.

## 1. Renderização e HUD
- Buffer circular pré-alocado para os 600 intervalos **brutos** de frame.
  Ordem cronológica, total cumulativo e picos preservados; sem shift por
  frame, sem remoção de janelas lentas e sem alteração do RAF ou timestep.
- Telemetria também expõe p99 e pico do mesmo conjunto de amostras.
- Atualizações de texto, atributo, display e hidden na interface de
  interação só escrevem quando o valor observado muda. Não altera
  disponibilidade de ação, input, menus, seleção de alvo ou progressão.
- Microteste determinístico: 600 ciclos com quatro valores estáveis
  (2.400 tentativas) geram quatro escritas; mudanças posteriores continuam
  visíveis. Isso NÃO representa FPS, percentagem de CPU ou tempo físico.

## 2. Animação
- Ritmo do Walk ajustado suavemente à distância realmente percorrida,
  com suavização exponencial e faixa visual limitada de 0,30 a 1,15.
  Mantém Idle, CastLume, collider e velocidades do jogo; não substitui o
  rig aprovado nem promete foot locking perfeito.
- Estudo de Transfiguração da sala autorizada: substitui apenas o
  quadrado de madeira de uma bancada já existente por malha reversível
  de mesma matéria, quadrado -> círculo -> quadrado. 64 triângulos,
  topologia constante, sem troca de modelo, material ou posição.
  Anima a até 30 atualizações/s de geometria só quando o governador
  ambiental a seleciona por proximidade e frustum; mantém cap 1
  simultâneo e repouso/redução de movimento. Não concede habilidade,
  item, nota, acesso ou conclusão de aula. É uma demonstração ambiental
  ilustrativa, não uma nova missão interativa.
- Setor de magia: 11 lotes / 18.472 triângulos / 4 texturas de superfície
  / zero luzes adicionadas na construção isolada. Descarte completo.

## 3. Cinemática mágica
- Cinco feitiços já disponíveis no grimório preservados. A câmera
  existente faz pequena aproximação, arco e reenquadramento do alvo,
  com retorno ao plano amplo e à pose anterior; respeita orientação
  retrato/paisagem e redução de movimento. Sem nova câmera ou vídeo.
- Plataforma de estudo com inlay de latão original em uma malha
  agrupada, sem textura, luz nova ou transparência adicional.
- Lumen tem pequena rotação ilustrativa, revertida no encerramento.
- Teste NullEngine: efeitos até 3.476 triângulos, demonstração até
  4.522 triângulos e 12 meshes ativos, limites existentes preservados.
  Não equivale a captura de jogo ou teste físico no iPhone.

## 4. Validação e aceite
- Teste novo: janela bruta, escrita idempotente, marcha, composição
  multiformato, interpolação de geometria, material/topologia fixos,
  instalação e descarte no setor real.
- Testes acadêmicos, mobiliário, ambiente e efeitos mágicos retestados.
  Primeiras falhas eram prefixo de nome da nova malha e expectativa de
  somente um objeto ambiental registrado no nível 4; corrigidos
  preservando o cap de um ativo, 11 lotes e regras de descarte.
- Browser Chromium/WebKit indisponível neste executor (binários ausentes).
  Validação visual, interação real, RAF, PWA offline em navegador,
  comparação gráfica, iPhone/iPad físicos e sessão prolongada PENDENTES.
- Não declarar 60 FPS com base nos testes de lógica ou no NullEngine;
  preservar os gates existentes e comparar candidato exato com L7.
- O escopo completo do Lote 8 (todos recintos/exteriores, animações,
  campanha, cenas, APK e otimização física) continua incompleto. Esta
  rodada entrega uma fatia delimitada, integrada ao candidato de revisão.

## Resultado integral da segunda rodada
`npm run build`: exit 0, 78 scripts de teste/auditoria executados,
Vite 6.4.6 e manifesto offline `be597dc642f670edaadb5472`.
60 arquivos, 11.396.291 bytes (3.692 bytes a mais que o manifesto
anterior da revisão). O aviso de bundle grande do Vite permanece.
Não é teste de instalação, cache real ou desempenho físico.
