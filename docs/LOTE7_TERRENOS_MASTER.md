# Lote 7 — Planta-mestre e matriz de execução dos terrenos
Referência publicada: BUILD 35af6a6ff279 (SHA 35af6a6ff279dd861f713336d7745ef4c35d3b30). O Preview permanece intocado. Trabalho posterior exclusivamente em branch isolada; nenhuma subetapa será publicada sem autorização posterior de Gabriel.

## Base canônica e distinção de nomes

Consulta local a `pilot/data/world.json`, `pilot/data/story.json`, `docs/academia-aurora-canon.md` e aos planos de colisão atuais:
- **Pátio da Academia** é o local canônico existente (apelido provisório “Pátio da Chegada”), com entrada, Elowen, mural, três lanternas, medalhão e portão dos Jardins. Nenhum elemento histórico ou spawn será removido.
- **Claustro dos Arcos** e **Ponte Coberta do Pátio** são módulos canônicos planejados no Ano 1, com autorização narrativa; “Pátio dos Claustros” é a área provisória que pode integrá-los.
- **Terrenos de treinamento / Pátio de Treinamento** já constam no cânone. “Pátio das Artes Arcanas” é uma proposta externa distinta do recinto de treino do 3º nível; ainda não concede prática, duelo ou magia.
- **Jardins, estufas e reserva botânica** integram as áreas previstas. “Pátio Botânico” é designação provisória para a conexão física, não nova disciplina nem autorização automática. Herbologia permanece acadêmica, sem cultivo/colheita livre.
- **Mirante dos Fundadores** é um módulo distinto previsto na Torre do Relógio. “Pátio dos Fundadores” é nova proposta autorizada por Gabriel, não substitui o mirante. Não inventar nomes ou biografias de fundadores nem antecipar o mistério histórico.
- Torres canônicas: **Torre Norte** (Observatório / cartografia), **Torre Sul** (artes arcanas e ritmo visual silencioso), **Torre do Relógio** (circulação e legado, Odran Bellaforte). **Torre dos Mensageiros** é nome provisório para um anexo de correspondência, não uma quarta torre canônica consolidada e não substitui qualquer torre existente. O Correio integra cartas e entregas; não cria pet adicional, poderes, calendário externo ou comércio.

A academia possui 8 níveis principais e 52 planos de recinto acadêmico, sem confundir plano modelado com área desbloqueada. A planta-mestre dinâmica usa geometria, pontos de entrada, portas, restrições e planos de cada setor real; as ligações de menu não são descritas como escadas físicas. As ampliações físicas do Lote 7 serão recontadas somente quando suas geometrias, colisões, permissões e ator de entrada/retorno estiverem integrados.

## Terrenos: rede proposta com status honesto

| Nó | Origem e destino previstos | Estado referente ao BUILD |
|---|---|---|
| Pátio da Academia (Chegada) | Entrada / térreo e portão dos Jardins | Jogável, ampliação Lote 7 pendente |
| Pátio dos Claustros / Claustro dos Arcos | Portal autorizado do Pátio da Academia; retorno à chegada; conexão acadêmica em fatia própria | Planejado |
| Pátio das Artes Arcanas | Passagem autorizada de uma ala de estudo; retorno seguro; práticas dependem das aulas | Planejado |
| Pátio Botânico | Setor dos Jardins com três estufas, duas pontes antigas e futuras passagens; retorno ao portão da chegada | Jardins/estufas jogáveis; ampliação em implementação isolada |
| Pátio dos Fundadores | Passagem histórica autorizada; retorno à alameda ou claustro; independência do mirante no relógio | Planejado |
| Jardins históricos, reserva botânica | Pátio Botânico / caminhos autorizados; distinguir observação de segredos selados | Planejado / elementos existentes do Jardim |
| Alameda principal / caminhos periféricos | Aproximação do lado sul da entrada atual; perímetro visual e portões, sem permitir saída indevida | Planejado |
| Ponte monumental e passagens cobertas | Origem/destino definidos antes de liberar travessia; Ponte Coberta já prevista | Planejado |
| Lago ornamental | Área contemplativa nas proximidades de jardins/terraços; margens sólidas e rotas de contorno; sem atividades aquáticas | Planejado |
| Torre/anexo dos Mensageiros | Entrada autorizada off-ground, recepção inferior, lance intermediário de poleiros, varanda superior protegida; retorno real | Planejado |
| Muralhas, terraços e mirantes | Perímetro; vínculos com torres e alas; LOD distante | Existência parcial / ampliação planejada |

Dimensões indicativas de Gabriel serão calibradas pela escala existente (~1,4–1,7 unidades de personagem). O pátio atual tem uma área de circulação definida por largura × profundidade real no `courtyard_meta`; as ampliações não esticam o GLB aprovado ou movem atores. Extensões serão desenhadas como plantas aditivas com passagens de largura segura, mobiliário e limites claros. O castelo exterior é uma representação independente leve: não carrega os interiores e não conta como área jogável.

## Ordem de execução e critérios de término

A. Planta-mestre real e volumetria 3D: derivar dos planos atuais, mapear conexões reais; simular exterior com níveis e volumes, planta aprovada, validar visão geral e câmera normal.
B. Pátio da Chegada: preservar GLB, coordenadas/âncoras; extensões físicas compatíveis com save, camada de colisão e atlas.
C. Quatro novos pátios: construir individualmente e conectar por portas/rotas com permissões verificadas; cada um com identidade funcional e teste de ida/volta.
D. Jardins e reserva; E. pontes e caminhos; F. anexo dos Mensageiros (modelo, 3 níveis, aves próximas limitadas, correspondência apenas conforme cânone); G. lago/muralhas/terraços; H. mobiliário/vegetação; I. rotinas/animações silenciosas; J. atlas/migração; K. otimização; L. auditoria integrada.
 
A cada etapa: persistência, acessibilidade, geometria correspondente, referências antes/depois em câmera geral e gameplay, gates vigentes 150 draw calls/3 luzes/105 MiB, testes Chromium/WebKit/Android touch e sessões prolongadas. Física em iPhone será validada separadamente por Gabriel. R$0/zero áudio/zero CDN, sem infraestrutura nova. Nenhuma etapa planejada conta como pronta. Desenvolvimento acadêmico/narrativo prossegue em paralelo.

## Checkpoint de integração 29/12 04:58 (BRT)

- Grande Escadaria: dois lances físicos de 13 degraus, patamar 2,86 m. Percurso real de toque, reload no degrau, subida para o 2º nível e retorno + descida aprovados isoladamente; 59 draw calls médios, três luzes, 32,59 MiB. Escadaria central mantém menu acessível e restrições. Master atlas inclui as duas ligações físicas e o retorno do patamar.
- Galerias do térreo: quatro plantas aditivas com largura 27,05 m vs 12,75 m, área bruta 2,122×; 33.567 pontos antigos válidos preservados; 43.920 pontos novos válidos totais (grid .25), 16 novos móveis com colisões e quatro rotas de alunos. Teste real percorreu e recarregou Taça/Retratos; Galeria de Clubes/Convivência ainda precisam de nova execução. Auditoria de 20 capturas reais verificou volume adicional e identificou vigas atravessando o enquadramento. Corrigidas para cornijas apoiadas no perímetro; capturas finais dessa correção pendentes.
- Jardins: 771,33 m² efetivamente caminháveis vs 286,86 m² (2,689×), três novas galerias botânicas, Pátio Botânico de observação (nome provisório), fonte/terraços, duas novas pontes, antigas intactas. Unitários e comparação visual nativa validados isoladamente; quatro pontes atravessadas no toque, importação distante em andamento.
- Residências: anexos aditivos ao comunal, dormitório e ala privada, aproximadamente 1,94×/1,94×/1,98× dessas áreas, mantendo permissões e 105.381 pontos antigos. Todas as três rotas novas reais de toque, reload e save portátil validados isoladamente. Dosséis e armários, 12 lotes/4 texturas, menor que 12 mil triângulos arquitetônicos da ala privada. Correção comprovada de z-fighting em faces de armários aplicada; nova captura após correção pendente. Regressão de importação legada precisa ser repetida em situação de menor carga.
- Biblioteca/Salão/mezanino: plantas com área bruta 3×, áreas úteis livres verificadas em grid, 16.444 pontos antigos preservados, novas mesas/estantes/rotas e build aprovados; Salão real atravessado, atlas e reload. Browser/arte restantes em validação.
- Atlas mestre: 8 níveis/52 recintos acadêmicos modelados em planos, 18 setores reais; antes admissão 0 recintos acadêmicos abertos, matrícula 4, cadeia de orientação Ano 1 22 abertos/30 fechados. Teste real do atlas no toque e ausência de teletransporte aprovados isoladamente; integração com planos ampliados e escadaria validada em unitário, navegador combinado pendente.
- Volumetria exterior longe: em desenvolvimento e comparação visual; ajustes de profundidade e culling ainda pendentes. Não liberar acesso dos 4 pátios ainda não construídos. Pátio da chegada aditivo ao sul e vista do castelo opcionais em implementação isolada.
- Etapas acadêmicas/narrativas posteriores mantidas: 40 aulas e 39 missões por ações/estados reais. CI #983 verde (32 aulas + magia ambiental e vida escolar); CI #984 iniciado com 40 aulas, ainda sem deploy.
- Capturas e testes simultâneos em SwiftShader causaram timeouts de navegação e alguns crashes de páginas no executor local (inclusive após trechos funcionais já testados). Não são resultados aprovados e não comprovam causa no jogo ou FPS físico; repetir em navegador isolado, sem aba pesada concorrente, antes de aceitar integração. Gates inalterados.

## Correções da auditoria física relatada por Gabriel às 04:55–04:57
A matrícula 5/5 vs 6/6 foi identificada no código: a função objective após matrícula mantém título de matrícula, enquanto updateStoryUI muda total/completed de acordo com setor ou pátio. Ajuste do texto/indicador em fatia mobile; não alterar estado nem save. DPR e MSAA mobile foram auditados no código; revisão manual Alta em teste, não confundir escala da câmera com resolução. As imagens específicas do iPhone não estavam anexadas nesta atualização, portanto o relato é tratado como bug report e as capturas locais não são apresentadas como as fotos do aparelho. Novos testes devem reproduzir comparações equivalentes.

A Bacia/cerimônia precisa ser tratada separadamente do primeiro selo físico do subsolo: código atual escolhe a casa por botões após Lumen e o salão no térreo atende matrícula; não há três perguntas nem recinto dedicado para Bacia. Portanto ambos são pendências reais do Lote 7; a nova apresentação deve manter seleção legítima e partidas com casa escolhida, sem misturar progressão do selo nem antecipar história. Câmara cerimonial necessita planta própria, preservação de acesso e sequência, sem contar espaços ainda não integrados como jogáveis. Adicionar microeventos por proximidade no sistema atual, sem novas recompensas automáticas; marcar elementos decorativos/animados/interativos. Preservar 192 estudantes/36 professores, Temporus, orçamento, silêncio e Preview estável.

## Autorização condicional (Gabriel, 29/12 às 04:59:40)
Gabriel autorizou um único deploy conjunto do Lote 7 no Render Preview, **somente após o cumprimento integral das condições** do ultimato final: escopo integrado, build/cânone/exclusões/Chromium/WebKit/Android touch verde, migrações e auditoria prolongada de pelo menos 30 minutos conforme viabilidade gratuita, gates vigentes, capturas obrigatórias, regressões impeditivas corrigidas, sem erros bloqueadores, commit/branch/serviço verificados e custo zero. A branch de publicação é exclusivamente rebuild/blender-babylon-pilot, serviço aurora-rpg-preview (srv-dcojn9lckfvc738u6qi0). Preservar SHA anterior e BUILD 35af6a6ff279, verificar auto-deploy e ausência de publicação concorrente, promover somente candidato exato, um único deploy manual, confirmar Live e BUILD próprio. Não tocar main, produção, infraestrutura, secrets ou Deploy Hooks. Não publicar enquanto Câmara cerimonial, Corujal, pátios, terrenos e demais funcionalidades prometidas não estiverem efetivamente validados. Depois de Live, continuar na branch isolada de desenvolvimento, sem novo deploy automático. Validação física iPhone posterior, separada.

### Checkpoint local integrado — 05:04 BRT
O build conjunto local passou (Vite, cânone, exclusões, testes unitários de galerias, exterior, escadas, atlas, jardins, residências, aulas, narrativa, save 39 válidos/41 inválidos, magia, população e Temporus). Inclui as expansões reais isoladas já aplicadas de galerias, escadas, jardins, residências, atlas, HUD, panorama e aparência exterior. Este é **checkpoint parcial, não candidato de publicação**. As fotos e testes reais isolados são evidência de cada componente, não substituem auditoria integrada. Restam integração da expansão do Grande Salão/Biblioteca/mezanino e Pátio da Chegada, correções finais, pátios restantes, Corujal, Câmara cerimonial, lago/reserva, microeventos, assentos/repouso, auditoria de assets/licenças e auditorias prolongada, técnica e visual. Não publicar.
