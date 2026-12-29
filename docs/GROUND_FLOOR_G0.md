# G0 — Térreo ampliado

**Status:** G0 em andamento; não aprovado para liberação de acesso.

## Escopo isolado
- Recepção principal mais ampla e galeria longitudinal de ligação no mesmo setor.
- Escadaria atual permanece selada.
- Portais laterais e arco norte são apenas limites visuais selados; não carregam salas, NPCs ou rotas adicionais.
- Saída sul para o pátio permanece no anchor atual (0, -10.8), sem alterar o fluxo narrativo.

## Planta provisória
- Limites: X [-16, 16], Z [-57, -8].
- Circulação: salão existente conectado à galeria central; bordas e portas seladas não caminháveis.
- A galeria acrescenta cerca de 25 m de profundidade ao térreo sem carregar qualquer outro andar.
- Colunas, vigas, frisos e vitrais compartilham os materiais/batches já existentes; nenhuma luz dinâmica ou dependência nova.

## Estado real de carregamento
- O salão é criado sob demanda na primeira entrada e destruído ao sair: `TransformNode.dispose(false,false)` remove os meshes filhos; os materiais pertencentes ao setor também são descartados.
- A textura de madeira compartilhada com o pátio é destacada antes de descartar os materiais, evitando destruir um recurso compartilhado.
- O smoke test registra quantidade de filhos antes/depois do descarte e exige zero mesh remanescente.
- Ainda não existe `SectorManager` genérico para múltiplos setores. Como G0 é o único setor autorizado, o ciclo isolado de criação/descarte do térreo está implementado; a abstração multi-setor fica fora deste gate.

## Gate G0 — ainda pendente
- `anchorVerified: false`
- `assetPath: null`
- `snapTargetY: null`
- Não avançar para G1–G7, não liberar escadaria/portais e não marcar o setor como concluído.
- Smoke test agora percorre o corredor até Z < -48, retorna à saída sul, confirma descarte integral e coleta FPS/frame time/draw calls/estimativa de recursos gráficos.
- Draw calls alvo ≤150 por setor; 2 luzes ativas alvo (máximo 3); VRAM ≤105 MiB. Estimativa do browser não substitui VRAM física.

Orçamento R$0; sem áudio, serviços, APIs ou deploy.
