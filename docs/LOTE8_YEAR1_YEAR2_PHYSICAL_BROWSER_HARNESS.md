# Encerramento do Ano 1 e abertura de investigação Ano 2 — teste browser preparado

A execução Node do checkpoint cria as 280 aulas e as 20 avaliações pelos
motores existentes, valida o pacote Aurora.1, semana 32/dia 219 e 11 capítulos.
Esses registros **não representam** aula por aula jogada em navegador.
A partir desse único checkpoint em Coordenação, o novo harness propõe roteiro
contínuo, sem novos checkpoints, manipulação de relógio, progresso ou posição:

1. Acionar Coordenação e confirmar o boletim.
2. Andar até a saída acadêmica; descer de joystic no patamar físico (altura
   de 2,86m a 0m); ir à Diretoria e confirmar encerramento; verificar capítulo 12.
3. Subir fisicamente à ala acadêmica, retornar à Coordenação e confirmar
   compromisso de retorno para a investigação do Ano 2.
4. Descer, atravessar o térreo e entrar pelo portão real dos Jardins.
   Se necessário, aguardar próximo período por Hoje/Descanso (UI), sem
   calendário adulterado. Localizar Lysandra real em horário de Herbologia.
5. Confirmar orientação, observar Estufa de Coleções, Galeria de Coleções,
   placa da Reserva, herbário do Bosque das Copas e retornar a Lysandra.
   Rejeitar uma afirmação causal não comprovada e escolher comparar registros.
6. Verificar as sete ações, nota da investigação preliminar, nenhuma nova
   permissão/feitiço/selo/ano acadêmico concedido, preservar 20 avaliações e
   280 aulas, recarga intermediária/final e exportação portátil válida.

Roteiro de aproximação usa apenas probes de colisão de leitura para planejar
os waypoints. O jogador é movido exclusivamente por eventos touch do joystick;
asserts rejeitam salto de posição e troca de setor não prevista durante o
trajeto. Portais são acionados somente após a seleção real da interação.
Capturas de viewport 1920x1080 registram resolução interna sem forçar escala,
telemetria e resultado do gate 150 draw/105MiB/3 luzes. Toda falha permanece
no relatório. Não executar em paralelo com outro Chromium.

`AURORA_PREVIEW_URL=http://127.0.0.1:4173 AURORA_CHROMIUM_PATH=/tmp/chromium AURORA_CAPTURE_DIR=/tmp/aurora-year1-year2-physical node test-year1-year2-physical-browser.mjs`

Estado: sintaxe válida e checkpoint Node comprovado 280/20 no dia219, todos
os quatro pontos fixos de observação dos Jardins desobstruídos e localização
esperada confirmada pelo plano. A rota de hall do pé da escada oeste à
Diretoria também é conectada no probe estático. **Browser não executado**;
não afirmar que rota completa, UI, câmera, horário ou persistência no browser
passaram até o reteste real. Sem mudança runtime, push ou deploy.
