# Introdução às Criaturas: Ano 1, semestre 2
Base 03d1e4d. Seis lições canônicas (15–20), com Morgana Whitethorn na estação da Sala de Estudo Silencioso, após a avaliação S1 submetida e a semana 17 no calendário do jogo. Não cria pets, criaturas vivas, encontros, violência, cura real, magia nem permissão para tocar/seguir animais.

| Aula | Maquetes e ações |
|---|---|
| 15 Rotina de observação | relógio didático com dois momentos; registrar cada observação, recuar e comparar a segunda posição |
| 16 Reconhecer risco | barreira âmbar, marca fechada e rota externa alternativa; reconhecer, recuar e registrar |
| 17 Pedir ajuda responsável | sinal docente, ficha de encaminhamento, marca desconhecida; pedir orientação e aguardar permissão |
| 18 Mapa de habitat | mapa em relevo com abrigo, três marcos, trilha e região encoberta; preservar o caminho e mapear limites |
| 19 Comparar comportamentos | quadros de posturas e posições distintas; comparar sem atribuir intenções ou diagnóstico |
| 20 Ficha de criatura | modelo catalogado, etiqueta, ficha visível com campo desconhecido; síntese sem inferir poderes ou posse |

Cada fase usa percurso físico com alcance, linha livre, recinto e supervisão real de Whitethorn no horário correto. A conclusão do caderno exige todos os passos. Há quatro poses contextuais não mágicas (olhar, apontar, conferir e recuar/olhar), com restauração da pose do rig após o frame e respeito ao movimento reduzido. Não se cria uma licença por ler fichas. As maquetes são dois modelos inertes de geometria local por aula, montadas sob demanda e descartadas ao mudar de aula (uma variante ativa, dois residentes); máximo observado 1520 triângulos, zero luzes novas.

Regressão `pilot/test-creature-semester-exam.mjs`: realizará o exame S1 original de 14 lições, calendário legítimo até semana 17, 35 ações de percurso, 12 erros de interpretação, 12 maquetes e validação de save/importação. Bloqueios sem exame, presença, distância ou recinto. A recuperação local apaga somente registros S2 inválidos, preservando S1. O caderno registra 155/280 aulas autoradas no checkout isolado; não equivale a jogar todas. O harness `pilot/test-creature-15-20-browser.mjs` tem checkpoint S1 gerado pelo motor, não representa prova de gameplay S1, e testa as seis aulas via interações reais, captura, recarga e exportação. Sintaxe conferida; Chromium não iniciado neste lote. R$0, sem push/deploy.
