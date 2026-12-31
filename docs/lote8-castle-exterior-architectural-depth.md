# Profundidade real no modelo externo monumental

Base a6d1fff. Esta fatia melhora a própria geometria panorâmica já existente, não a imagem de conceito, nem o GLB frontal aprovado. Não é uma reconstrução integral de interiores nem um novo mapa navegável.

- As cinco alas (central, oeste, leste, dois anexos) e o Corujal mostram frisos chanfrados com faces inclinadas reais. A geometria usa a mesma estrutura de 8 níveis, largura dos pisos e posição de cada ala. Os anexos de serviço junto ao limite traseiro receberam contrafortes laterais em vez de extrusão além da antiga envolvente.
- Contrafortes triangulares apoiados nas paredes em fachadas anteriores, posteriores e laterais; anéis de cantaria nas três torres canônicas, em alturas visivelmente acima dos volumes adjacentes (o leste era escondido ao usar a mesma altura dos outros).
- Molduras lancetadas espessas, com vidro mantido no plano recuado original: relevo externo real, **não buraco atravessável no volume sólido**. Corujal conserva sua tipologia e o telhado único.
- LOD distante inclui pequenas lancetas posteriores/laterais onde o modelo anterior era predominantemente frontal; 13 autoradas, 12 partes/36 triângulos efetivamente retidos após descarte. A versão próxima tem três lancetas de torre reorientadas para a parte posterior, três partes/oito triângulos retidos.
- Paleta e materiais originais; as novas faces no LOD distante reaproveitam a célula mineral stoneClose do atlas existente, com UVs normalizados por face, não coordenadas de mundo saturadas nos cantos. A versão próxima sem raster adicional colore a cantaria por material de vértice existente. Não adicionamos samplers, imagens, draw calls, luzes, colisores, permissões ou navegação.

## Contagem real após descarte de superfícies ocultas

| Exterior | Triângulos antes → depois | Frisos | Contrafortes | Molduras | Anéis de torres | Draw batches |
|---|---:|---:|---:|---:|---:|---:|
| Pátio / panorama próximo | 2197 → 2193 | 30 | 20 | 8 | 3 | 2 |
| Jardim / panorama distante | 1561 → 1597 | 17 | 10 | 4 | 3 | 2 |

Para manter os limites anteriores, a criação do setor elimina contatos de caixas completamente cobertos (8 / 24 triângulos) e triângulos cujos três vértices estão estritamente dentro da mesma outra caixa opaca (120 / 50). Essa prova convexa não depende do ângulo da câmera, não remove triângulo parcialmente visível, não roda por frame. O exterior já era cenário sólido inacessível: não há câmera de exploração dentro das suas paredes. A vista panorâmica não libera passagem. A faixa distante fica 72,82% da geometria próxima, abaixo do gate 75%; versão próxima abaixo de 2200. Pátio Artes 8983, Fundadores 8997, Claustro 12985 triângulos; limites originais <9000, <14000 preservados. O aumento distante é 36 triângulos, não uma redução geral.

## Provas

Testes geométricos NullEngine confirmam os contrafortes inclinados reais e as três coroas de torre com normais para fora, todas as malhas com dados finitos, envolvente anterior/posterior inalterada (tolerância 1mm), geometria distante fora do footprint, nenhum novo colisor/luz, descarte correto, acessos/rotas anteriores. Testes originais castle-exterior, garden-facade-patina, outdoor-art-depth, outdoor-districts e cloister aprovados. As contagens exatas antigas de regressão foram atualizadas para os novos valores, **sem alterar os gates**.

Ainda pendente: capturas de gameplay nativas do panorama em vista anterior/traseira/lateral e verificação visual do relevo/estilo e do FPS medido. Nada foi publicado ou reconstruído indiscriminadamente no castelo. Sem Chromium/build/push/deploy nessa fatia.
