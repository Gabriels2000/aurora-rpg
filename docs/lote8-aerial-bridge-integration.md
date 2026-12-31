# Circuito de seis pontes: primeira fatia e integração

## O que está executado

Galeria Aérea dos Mensageiros, ligando o patamar superior do Corujal à Base da Torre Norte. O código contém a geometria física do tabuleiro (7,9202 m entre centros dos volumes; largura 2,90 m), guarda-corpos 1,06 m e suporte em arco sob a ponte. O setor contém dois pórticos de abutment nas extremidades (jambas fora da faixa andável, lintel acima da cabeça). Um batch, 132 triângulos no setor próprio, zero luzes/novos assets.

A mesma geometria básica é transformada para a posição coerente no exterior, entre centros existentes das Torres dos Mensageiros e Norte, à cota 19,55 m: 48 triângulos visíveis nas seis peças em cada LOD. A câmara normal não dá acesso ao cenário externo. Não é uma ponte jogável no navegador até a integração a seguir.

O manifesto tem seis identidades distintas. Estado explícito:

1. Mensageiros ↔ Norte: kit físico, exterior correspondente e validação modular prontos; runtime de exploração/atlas/save ligado na segunda fatia; falta prova real de navegador.
2. Norte ↔ Relógio: duas âncoras candidatas comprovadamente livres, ponte bloqueada até layout coerente, portais e montagem.
3. Relógio ↔ Sul: idem.
4. Sul ↔ Mensageiros: idem.
5. Reserva Mágica de Criaturas: bloqueada. O reservatório tem menção narrativa, mas não encontramos setor próprio autorizado no mapa; a Reserva Botânica existente **não é substituta**.
6. Estufa Perigosa (contenção): bloqueada. As Estufas 1–3 e anexos existentes não têm recinto e gate próprio de contenção perigosa; não inventar permissão ou redirecionar à Estufa de Coleções.

Nenhum caminho adiciona autorização, selo, XP ou missão; somente interliga destinos que o jogador já pode acessar. Não libere pontes planejadas porque os recintos de origem existem.

## Contratos para integração pelo proprietário do runtime

Arquivo src/aerial-bridge.js:
- canEnterAerialBridge(id,state): exige matrícula/chegada canônica e ambos os destinos permitidos, sem restrições temporárias (incluindo da própria ponte).
- aerialBridgePlan(id,state): null se não autorizado/implementado; plan contém bounds, walkable, obstacles (duas guardas), actors/ends, entry/anchors e rooms. Use o mapa local do setor.
- makeAerialBridgeSector(scene,id,state): retorna root/plan/actors/stats/dispose. Só pode ser montado após verificação de autorização. Renderizar em streaming sob o gerenciador de setores igual aos já existentes; nenhuma transferência durante o trecho central.
- aerialBridgeBlocked(plan,x,z), aerialBridgeStep(plan,from,to) (passo máximo .36m e prova de subpassos), canRestoreAerialBridge(id,x,z,state): colisão e validação de save. A altura local é 0 para a superfície do tabuleiro. O jogador não atravessa os guarda-corpos nem cai no vazio. Use passo normal do motor; não use os helpers para escrever posição inicial a cada frame.
- aerialBridgeSourceCrossing(id,key,state,sector,from,to): entrada somente quando atravessa o limiar físico no recinto correto, na direção e altura legítimas. Retorna {sector:id,spawn:{x,z}} ou null. Não é autorização para passagem através de uma parede visual fechada.
- aerialBridgeCrossing(id,state,from,to): saída real nos extremos, depois de atravessar a ponte a pé. Retorna end com destination/targetRoom/destinationSpawn {x,z,y}, ou null; revalida ambos os destinos a cada saída. Não retorna destination no meio do tabuleiro.

### Portais e coordenação
Corujal: somente no patamar 3 com y=6, passagem no eixo X, parede oeste x=3, centro z=-7,5, limiar x=3,45, spawn retorno x=4,15,z=-7,5,y=6. A abertura real deve dividir apenas o segmento de parede oeste x=3 em torno de z=-7,5 (sem invadir o percurso de aula/corujas), mantendo guarda/portal bloqueado quando não autorizado. O player já tem piso legítimo até o limiar. Não abrir uma passagem em todos os níveis.

Base Torre Norte: parede oeste x=-12,4, centro z=-7,4, limiar x=-11,95, spawn retorno x=-11,4,z=-7,4,y=0. Dividir a parede baixa/abóbada correspondente na posição do portal e renderizar jambas/fechamento; não tocar patamar ou Observatório Superior. A autorização da Base da Torre Norte exige as regras existentes de circulação no 8º nível. Duas extremidades ficam fechadas até que ambas sejam autorizadas e os portais realmente montados.

No runtime registrar setor/activeRoom/localPlan/isMovementBlocked/actor, save/autosave/restauração com canRestoreAerialBridge, acesso por crossing real (mesmo padrão de exterior-link-routes), mapa/atlas e retorno ao ponto da extremidade; nenhuma entrada por menu isolado. Se permissão for revogada enquanto no trecho, recuperação segura ao último destino ainda autorizado (não abrir outro destino). Não publicar sem provas touch das duas direções, câmera e save/export/import.

## Orçamento exterior preservado

Culling estático adicional de superfícies completamente internas em volumes convexos (caixas rotacionadas/cilindros), validando todos os vértices originais contra planos reais. Triângulo coplanar na face exposta não é considerado oculto. Para coberturas de união, subdividem-se em quatro por até dois níveis e exige-se contenção de todos os subtriângulos. Nenhum descarte baseado em ângulo de câmera. Cálculo na construção, não no frame.

Exterior próximo 2193→2170 e distante 1597→1585 triângulos, 2 batches, proporção 73,04%, envelopamento igual. Claustro 12973/7, Artes 8971/7 e Fundadores 8985/7 mantêm gates. Original GLB frontal, texturas/atlas, permissões e rotas intocados. Alguns contrafortes antes authored ainda estão presentes como volume, mas triângulos completamente internos não permanecem na malha visível (18/9 partes retidas versus 20/10 autoradas); isso não apaga nenhum relevo externo.

## Testes e limites

NullEngine renderizou o setor próprio, verificou geometria real, manifestos, ambas as autorizações obrigatórias, negação de acesso futuro/falso, guardas, passos de 0,18 m até os dois extremos, ausência de saída no centro e recuperação válida/inválida, geometria exterior comum e descarte. Isso é prova de lógica e geometria, não interação real por toque em jogo. Gates originais de exterior, fachada/pátina, plano e distritos passaram sem flexibilizações. Sem Chromium, push ou deploy. Na segunda fatia, portas e runtime/atlas/save foram integrados e passaram o teste modular adicional; faltam captura e gates de navegador.

## Segunda fatia — integração real no código

O portal do Corujal foi transferido para a parede oeste: no HEAD novo a antiga parede leste é a chegada da escadaria curva. Ambas as aberturas físicas, inclusive a abóbada alta da Torre Norte, são produzidas somente quando os dois destinos são autorizados. Entrada e saída são detectadas no deslocamento normal, sem atalho pelo menu. O setor é descartado pelo gerenciador normal, o mapa e a orientação usam a geometria real e o save portátil revalida corredor e permissões. Caso uma autorização seja revogada no percurso, recupera somente em destino legítimo; se nenhum, retorna ao pátio seguro. O atlas registra 25 setores e preserva 54 recintos acadêmicos. A ambientação usa piso distante sem nova luz.

Teste test-aerial-bridge-runtime.mjs verifica malha real por raios nos dois portais fechados/abertos, grafo, recuperação, exportação/restauração e bloqueio de coordenada forjada; ambos testes da ponte incluídos no build obrigatório. Ainda não houve navegador real, capturas, FPS nem prova física. As demais cinco ligações não foram liberadas neste patch.

## Terceira fatia: circuito físico das quatro torres

Três setores de travessia adicionais reutilizam o mesmo kit (132 triângulos, um batch por setor, zero luzes). Autorizações e recuperação são independentes para cada ligação. Dois portais em cada torre: Norte e Sul no vestíbulo de acesso (parede oeste), Relógio na parede oeste do vestíbulo, Corujal na parede oeste/norte do patamar 3. A porta ao norte do Corujal tem eixo Z para não atravessar o poleiro ou a escada curva. Cada travessia exige deslocamento normal nos extremos, sem menu. A ligação longa ainda precisa de revisão de correspondência espacial exterior: o kit de corredor é físico, mas não se deve afirmar que o cenário externo mostra uma passarela integralmente suspensa. Os dois recintos receptores futuros continuam bloqueados.

O teste modular novo verifica quatro saves portáteis com autorizações legítimas, oito entradas/saídas, bloqueio por revogação de cada destino, portais com raios na geometria de cada malha fechada/aberta, e conectividade física local entre as duas portas das quatro torres. Atlas: 28 setores, 54 recintos acadêmicos; os quatro trechos não contam como recintos acadêmicos. O navegador e o aparelho físico ainda não foram testados.
