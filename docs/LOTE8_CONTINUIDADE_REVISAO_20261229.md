# Continuidade do Lote 8 — correções funcionais, 29/12/2026

Candidato isolado de revisão, não autorizado para publicação. Base remota exata:
`7dd2f5e2f89d047b001953f1a1ac27c6584ec76a`; árvore
`e2910647f3c71a1b332eaa144382e02b27d9c729`. Todos os 401 arquivos
do checkpoint foram recuperados com verificação de hash Git. Não se trata
do estado local mais recente do Dot; o relatório subsequente cita outro SHA.
Não substituir o trabalho artístico/campanha/otimização já em andamento.
Nenhum gasto, mudança de main, produção, Render ou deploy autorizado.

## Correções
- Conclusão da Bacia conserva a cena de anúncio e a escolha explícita.
  Após preparação inicial (incluindo compra opcional), aplica o gate
  de ingresso existente e posiciona o jogador no térreo; matrícula ainda
  é obrigatória. Não há retorno jogável obrigatório ao pátio.
- Salvamento intermediário registra posição segura de fallback e uma
  transição pendente; recarga retoma preparação ou ingresso sem repetir
  escolha nem comprar materiais duas vezes. Partidas antigas sem essa
  transição não são movidas automaticamente.
- Diário de missões torna-se consulta não modal para locomoção, inclusive
  joystick, com área própria rolável. Diálogos, configurações, outros
  modais, conjurações e interações contextuais mantêm os bloqueios.
- Testes de regressão existentes foram adaptados ao fluxo legítimo;
  nenhuma redução de limites FPS/RAF, luzes, draw calls ou memória.

## Evidência e limitações
- Teste específico de lógica: sete cenários aprovados (recuperação,
  escolha, falha de armazenamento, cancelamento e controle).
- Validador portátil: 41 estados válidos aceitos e 45 inválidos rejeitados.
- Teste de integração da campanha: 9 válidos, 13 inválidos, 4 gravações.
- Vite produziu bundle local e manifesto de integridade offline (60 arquivos).
- Primeira execução completa parou porque o fixture VM da campanha
  não conhecia a nova variável; fixture foi corrigido e retestado. Segunda execução completa: exit 0,
  77 scripts de teste/auditoria executados, Vite e manifesto offline
  `a1794dbfa63b75d481fe5346` (60 arquivos, 11.392.599 bytes).
- Dependências locais existentes: Node 24.24.0, Babylon 8.56.2, Vite 6.4.6,
  Playwright 1.66.1. A versão remota não inclui lockfile.
- Chromium e WebKit: BLOCKED_ENVIRONMENT, executáveis ausentes.
  Não há aprovação de browser, validação física, imagem nova nem promessa
  de 60 FPS. Não dispensar nenhum gate. Verificar teste em compra e em
  ausência de compra, escolha de cada casa, interrupção e recarga,
  touch/teclado em retrato e paisagem, e retorno de save modal.
- O bundle principal ainda excede o aviso padrão de 500 kB do Vite;
  analisar divisão por módulos posteriormente com medição de carga,
  não alterar a lógica artística durante este hotfix.

## Integração segura
Primeiro identificar HEAD local do Dot e reconciliar o diff deste candidato
com alterações ainda não publicadas. Aplicar apenas as correções relevantes
a partir do ancestral exato; atualizar os fixtures de acordo com o HEAD
real. Não substituir arquivos inteiros sobre a versão mais recente.
Executar build, testes browser de cerimônia, Bacia premium, agenda não modal,
smoke, save portátil, PWA e regressão integral. Verificar o RAF de verdade e
a sessão prolongada no SHA candidato. Não criar PR/deploy automaticamente.
