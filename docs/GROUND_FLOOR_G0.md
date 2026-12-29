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
- O salão é criado sob demanda na primeira entrada e permanece retido/desabilitado ao sair.
- Descarte real via `SectorManager` ainda NÃO implementado; nenhum outro setor deve ser carregado até existir unload/dispose verificável.
- Portanto, o requisito de descarregar antes de carregar outro setor continua PENDENTE.

## Gate G0 — ainda pendente
- `anchorVerified: false`
- `assetPath: null`
- `snapTargetY: null`
- Não avançar para G1–G7, não liberar escadaria/portais e não marcar o setor como concluído.
- Validar saída ao pátio, caminho contínuo, colisões, minimapa, reload e CI no SHA exato.
- Draw calls alvo ≤150 por setor; 2 luzes ativas alvo (máximo 3); VRAM ≤105 MiB. Medição física permanece pendente.

Orçamento R$0; sem áudio, serviços, APIs ou deploy.
