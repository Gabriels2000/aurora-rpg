# Circulação exterior pareada — Jardins, Claustro e Ala Oeste

O mapa possui quatro setores de pátio térreos: Chegada (`court`), Claustro (`cloister`), Artes (`court-artes`), Fundadores (`court-fundadores`). Jardins é outro setor exterior. O quinto pátio canônico denominado Pátio de Treinamento é recinto `patio_de_treinamento` do nível 3, dentro dos 52 recintos; não o mover para o exterior térreo, nem inventar escadaria vertical. Já é acessível pelo piso 3 com gate acadêmico e rota física do Átrio quando autorizados.

Antes: Pátio Chegada → Jardins e Claustro; Claustro → Artes/Fundadores, retornos fixos. Continuavam funcionando por interação com portões físicos próximos. As cenas usam coordenadas locais, não um único mapa global contíguo.

Agora dois novos limiares pareados, sem novo setor, menu, teleporte arbitrário ou chave de save:

- Jardins oeste (x −20,3, z 4,5) ↔ Claustro leste (x 17,72, z −7,8). Normais opostas, largura de abertura 3,2 m, vestíbulo/aproximação junto ao solo existente. A ligação cria circuito Chegada–Jardins–Claustro–Chegada, sem repetir o portal inicial.
- Claustro norte (x −10,5, z −14,72) ↔ porta sul de `portraits`, Galeria de Retratos e Estátuas da Ala Oeste (x −47, z −30,10), entrada específica do térreo. Mesma abertura e retorno correspondente, não via recepção ou menu.
- Geometria e folhas fechadas respondem às permissões existentes (matrícula/Jardins e Orientação/Claustro). Andar na direção correta até o contato seguro da abertura inicia carregamento setorial com transição e spawn imediatamente do outro lado; alternativa E/toque em proximidade. Sem caminhada através de vazio ou parede, sem teleportar para área arbitrária. Colisores antigos de perímetro mantidos como limite físico até streaming; o teste usa coordenada do contato anterior ao limite, mesmo com overshoot de frame.
- Atlas usa os mesmos 4 arcos dirigidos de runtime e estado real de ambos os setores, rótulo Porta física exterior. Nenhuma área secreta criada ou desbloqueada. Sair pelo mesmo limiar após reload continua retornando ao local oposto, sem nova dependência de save.

## Prova executada

`test-exterior-circuit.mjs`: PASS, BFS em grade real 0,25m: Chegada 22.835 células, Jardins 20.352, Claustro 11.977, Ala Oeste/térreo 44.608, Artes 14.000, Fundadores 13.525, piso3 11.686; todos portões/retornos atuais, novos atores e spawns e treino atingíveis na fixture legal. Teste de contatos, autorização, direção, raio, overshoot, save portátil dos quatro destinos e masterplan 23/52/4 novas arestas. Nenhum setter debug.

`test-cloister-court.mjs`, `test-garden-expansion.mjs`, `test-ground-floor.mjs` (96.308 pontos legados), `test-castle-masterplan.mjs` PASS. NullEngine monta Jardins 36.944/36.836 tri fechado/aberto, 12 lotes, Claustro 12.949/12.733, 7 lotes. Juntas antigas de 9 mm conservadas pela exata face visível para financiar arcos; nenhum novo material ou luz. `makeHall` exige OffscreenCanvas que NullEngine não fornece nesta infraestrutura; geometria visual da nova porta do hall requer navegador. O harness touch real `test-exterior-circuit-browser.mjs` está preparado, ainda não executado. Não há afirmação de iPhone físico, prova visual final, FPS ou deploy nesta fatia.

## Navegador real — 22h58, 29/12/2026

PASS (quarta tentativa; anteriores falharam na infraestrutura, preservadas nos logs). Toque real: portão interditado bloqueado em x −19,916 (Jardins), autorizado atravessa para Claustro (16; −7,8), retorno aos Jardins (−18,75; 4,5); Claustro norte → Galeria de Retratos e Estátuas (−47; −31,9), export/reload e retorno correto (−10,5; −13,05). Sete snapshots mobile; cinco capturas adicionais 1920×1080 confirmam framebuffer nativo DPR1. Amostras máximas 56 draw calls, 3 luzes, 32,73 MiB estimados; sem erro de JS/requisição externa. Software não comprova FPS físico. O recorte da câmera clássica ainda oculta alguns arcos e a continuidade ambiental fica cenográfica incompleta; a prova funcional não é aprovação artística. Codex responsável pela apresentação arquitetônica, não alterar permissões/integridade dos limiares.
