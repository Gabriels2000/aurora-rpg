# G0 — Térreo ampliado

**Status:** G0 em andamento; não aprovado para liberação de acesso aos demais andares.

## Escopo isolado
- Recepção principal ampliada e galeria longitudinal no mesmo setor.
- Duas alas laterais no térreo: Oeste e Leste, aproximadamente X [-36.6, -13.6] e [13.6, 36.6], Z [-60.4, -30.4].
- Quatro passagens reais entre a galeria e as alas: duas por lado, nos eixos Z=-50.5 e Z=-39.5.
- Grande escadaria dupla no término norte; os acessos aos outros sete andares permanecem selados. Nenhum outro andar ou setor é carregado.
- Saída sul para o pátio preservada no anchor (0, -10.8).

## Planta e circulação
- Limites do setor: X [-38, 38], Z [-61.5, -8].
- Galeria central e alas laterais usam um único setor `ground-floor-main`.
- As quatro passagens têm abertura caminhável; paredes laterais, limites externos, extremidades norte/sul e mobiliário têm colisões próprias.
- Cada ala recebe piso, corredor central, molduras, pilares, frisos, bancos e marcos decorativos. Geometria estática é agrupada por material.
- A planta do minimapa usa `plan.bounds`, `plan.walkable` e `plan.obstacles` da mesma fonte da colisão.

## Estado real de carregamento
- `SectorManager` controla o setor ativo: `load()` descarrega o setor anterior antes de criar outro; `unload()` chama o `dispose()` real do setor.
- Recepção, galeria e as duas alas são construídas sob demanda como um único setor; ao sair, todos os meshes filhos e materiais próprios são descartados.
- A textura de madeira compartilhada com o pátio é destacada antes de descartar materiais, preservando recursos compartilhados.
- Smoke test percorre as quatro passagens com WASD, valida mobiliário/limites/parede divisória, salva e restaura posição dentro da ala Leste e produz capturas das alas Leste/Oeste.
- O smoke também confirma descarte integral do setor após retornar ao pátio.

## Gate G0 — ainda pendente de validação final
- `anchorVerified: true`; âncoras e piso de referência Y=0 estão definidos.
- `assetPath: procedural:pilot/src/reception.js#makeHall`
- `snapTargetY: 0`
- Draw calls alvo ≤150 por frame/setor; 2 luzes ativas alvo (máximo 3); estimativa de recursos gráficos ≤105 MiB. A estimativa do browser não substitui VRAM física.
- CI com SwiftShader é uma validação automatizada, não comprova FPS em uma GPU física Intel UHD 620 nem em iPhone Safari. A aprovação final do G0 depende dessa validação física.

Orçamento R$0; sem áudio, serviços, APIs pagas ou deploy.

## Lote de arquitetura e interação
Quatro salas laterais com paredes de cantaria, aberturas, pórticos e detecção de lugar: Galeria da Taça das Casas, Galeria de Retratos e Estátuas, Galeria de Clubes e Salão de Convivência. Paredes altas são recortadas apenas quando encobrem a linha câmera-personagem. Retratos originais, diálogos e dois NPCs que se orientam em direção ao jogador. A grande escadaria possui dois lances com pedras, corrimãos e patamares; após a matrícula permite entrar somente na residência da casa escolhida. Os demais andares acadêmicos continuam bloqueados. O setor separado dos Jardins tem três estufas com bancadas, plantas e duas pontes; acesso jogável pelo portão no pátio após concluir a matrícula. A entrada não libera aulas práticas nem segredos dos anos seguintes. O analógico usa intensidade proporcional, não apenas direção. Primeiro aprendizado de Lumen aciona a animação e um efeito visual silencioso. Validação visual em dispositivo físico ainda pendente.

O Atlas da Academia abre ao selecionar o minimapa. Usa as mesmas plantas de colisão do pátio e do térreo, permite zoom e deslocamento, mostra os andares ainda fechados e a planta dos Jardins, com acesso condicionado à matrícula. O setor salva a posição e restaura Aurora.1 sem alterar o número de registros.

## Residências, exploração e descanso
Cada casa possui sala comunal e dormitório separados, mobiliados e com circulação e colisões próprias. A entrada, retorno, restauração local e transferência portátil preservam o acesso por casa. Duas descobertas opcionais registram páginas no grimório apenas uma vez. Dois estudantes circulam pelo térreo e um guardião flutua na Ala Leste com descarte ao sair. Encerrar o dia só permite concluir a chegada e avançar à manhã do dia 2; aulas ainda não jogáveis não são puladas. Os outros andares e as permissões de visitante continuam planejados.

## Ampliação física das quatro salas laterais
As galerias da Taça e de Clubes passam a 12,75 × 13,0 m; Retratos e Convivência, 12,75 × 12,6 m. Os eixos e aberturas anteriores permanecem; novas vitrines, bancos, mesa e sofás usam colisores próprios. O atlas usa limites e centros reais, e o teste de grade preserva posições legadas. As quatro portas públicas articuladas abrem por proximidade, mantêm abertura enquanto o personagem atravessa e fecham à distância; acessos restritos permanecem protegidos.
