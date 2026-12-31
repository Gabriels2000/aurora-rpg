# Direção de arte Aurora — pacote de referências e auditoria
Candidato local, sem publicação. Data: 31/12/2026. Custo novo: R$ 0,00.

## Cartões originais em produção
A fonte única é `pilot/src/aurora-style-cards.js`: 25 cartões, 24 setores vigentes, 53 recintos acadêmicos na definição e cartão separado da Biblioteca Proibida. Cada cartão tem quatro cores principais, três princípios concretos e uma lista de exclusão. As salas de cada setor herdam a família, com material/objeto pedagógico e identidade próprios já existentes. O conjunto não é uma nova contagem de salas; os 183 espaços do inventário Codex incluem subdivisões e conexões.

As quatro cores são entradas reais dos materiais/cores de vértice do pátio, recepção, cerimônia, reserva, claustro, pátios de Artes/Fundadores, Santuário, três comunais, setores acadêmicos, Biblioteca Proibida e Corujal. Mantidos os pigmentos dos objetos, uniformes, feitiços, iluminação, UVs, silhuetas, texturas já existentes e traços biscuit/diorama. A diferenciação nova é concentrada no veludo/setores acadêmicos; não recolorir o castelo inteiro de forma cega. Sem luz, material, textura, geometria, pacote ou serviço novo pelo registro dos cartões.

## Registro de fontes e decisão
| Fonte consultada | O que foi aproveitado | O que ficou de fora |
|---|---|---|
| [Phaser](https://github.com/phaserjs/phaser), MIT | Princípio de reduzir mudanças de estado e agrupar objetos similares; manter lotes de geometria e efeitos já existentes, auditar draw calls. | Runtime 2D, plugins, importação de arte: Aurora permanece Babylon. |
| [Awesome gamedev agent skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), Apache-2.0 | Loop de pequenas fatias, verificação real no navegador e comparação de regressão em resolução equivalente. | Não instalar skills de terceiros nem executar instruções externas; não usar outro motor. |
| [Three.js skills](https://github.com/CloudAI-X/threejs-skills), MIT | Técnica de instancing, merge por material, descarte e espaço de cor explícito, adaptada ao padrão Babylon existente. | Pacote Three.js, loaders duplicados, shaders/arte copiados. |
| [Godot MCP](https://github.com/Coding-Solo/godot-mcp), MIT | Separar criar/compilar/testar/capturar; investigar logs antes de corrigir. | Godot, MCP, editor paralelo, migração. |
| [Poly Haven](https://polyhaven.com/license), CC0 para assets | Quatro difusos locais WebP de 1K, hash e licença conferidos individualmente; materiais compartilhados, tintas provenientes dos cartões. | Novos modelos pesados, HDRI, duplicação de mapas, requisições externas e downloads sem ganho mensurado. |
| [Cartões Kian](https://x.com/aoteman1can/status/2137980720794517566/photo/1) | Método 4 cores + 3 princípios + evitar, fornecido pelo Gabriel, aplicado de forma autoral. | O X não disponibilizou as dez imagens à consulta; nenhuma alegação de comparação direta com elas, nem reprodução de imagens/estilo de franquias. |

## Arquivos CC0, locais, sem downloads novos
Verificação SHA-256 executável em `pilot/test-style-cards.mjs`, autores e alterações em `docs/assets-manifest.json`:
- [Roof Slates 03](https://polyhaven.com/a/roof_slates_03), Rob Tuytel — 58.262 bytes.
- [Forrest Ground 01](https://polyhaven.com/a/forrest_ground_01), Rob Tuytel — 180.402 bytes.
- [Weathered Planks](https://polyhaven.com/a/weathered_planks), Dario Barresi / Dimitrios Savva — 30.098 bytes.
- [Brass Pan 01](https://polyhaven.com/a/brass_pan_01), Rico Cilliers — 41.308 bytes.
Total existente: 310.070 bytes; memória incremental por este pacote: zero mapas novos. O AO dos GLBs não foi substituído.

## Gates de promoção (sem relaxamento)
1. Comparar mesmo percurso, posição/câmera/resolução, qualidade e iluminação do candidato anterior; registrar PNGs reais Classic/terceira pessoa, sem chamar conceito de captura.
2. Verificar listas de materiais, lotes, texturas, descarte e geometria conforme limite vigente, acessos, save e controles; contar métricas e falhas sem mascará-las.
3. Testar WebKit, Chromium, toque e entradas, ausência de CDN, manifesto e CI completos; não cancelar CI em execução nem fazer push concorrente.
4. Reconciliar branches autorizadas, preservar produção e main; somente depois de todos os gates e aprovação aplicável, um único deploy manual no Render Preview. Conferir BUILD e reverter se regressão confirmada.
5. Desempenho em hardware real continua separado de software/SwiftShader. Evidência visual do exato SHA deste pacote ainda pendente.

## Revisão das dez referências fornecidas depois (00:26 BRT)
O proprietário enviou as dez imagens diretamente. Inspecionadas uma a uma em ordem de numeração do arquivo de arte; não foram incorporadas como texturas, modelos, sprites, cenas ou desenhos do jogo. A tabela anterior retrata somente a tentativa original de abrir o X; esta seção substitui a falta de inspeção.

| Cartão | Oportunidade Aurora própria | Decisão |
|---|---|---|
| 01 Hades | Distinguir área segura, alvo e movimento mágico com contraste; cores já canônicas. | Referência de leitura, não importar contornos, paleta, efeitos ou personagens. |
| 02 Gris | Respiro de interface, pergaminho, anotação e transições narrativas discretas. | Manter RPG 3D; evitar aquarela global ou apagamento de ambientes. |
| 03 Octopath Traveler II | Pequenos focos quentes junto de água, profundidade de maquete e ação em primeiro plano. | Usar luz e textura existentes; sem pixel art, bloom pesado, reflexão em tempo real ou desfoque de câmera. |
| 04 Disco Elysium | Variação artesanal localizada em pedra, madeira e papel envelhecidos. | Adaptar desgaste ao biscuit, evitar pintura plana e ruído de superfície exagerado. |
| 05 Firewatch | Planos distantes com contraste reduzido, silhuetas claras, profundidade da floresta. | Implementado primeiro experimento de cor de vértice na academia distante, vista dos jardins; sem filtro de tela. |
| 06 Borderlands 3 | Silhuetas fortes e acabamento tátil legível. | Rejeitar linhas grossas de HQ, sombreado hachurado global e saturação agressiva. |
| 07 Darkest Dungeon | Avisos de perigo claros e atmosfera restrita em acervos antigos. | Manter zonas escuras navegáveis; nenhuma escurecida geral, terror ou arte reproduzida. |
| 08 Monument Valley | Eixos e escadas reconhecíveis, separação visual entre níveis. | Preservar as conexões físicas e a textura; não criar arquitetura impossível ou colorir tudo pastel. |
| 09 Little Nightmares II | Proporção monumental do castelo em relação a Gabriel e focos visuais entre objetos grandes. | Sem terror, neblina opaca, personagens ou escala que prejudique interação. |
| 10 Return of the Obra Dinn | Clareza de contorno e hierarquia em pictogramas de mapa. | Não aplicar dithering, monocromia ou conversão 1-bit; não degradar texturas. |

### Primeira mudança real depois das imagens
`pilot/src/castle-exterior.js`: a cantaria distante vista dos jardins recebe leve mistura de seus pigmentos originais com ardósia atmosférica própria do Aurora, calculada uma vez por vértice, crescente com profundidade e altura. Fachada próxima, janelas luminosas, geometria, rotas, bounds, luzes e materiais preservados. O teste compara diversidade de tons, limites da mistura e contagem exata: pátio 2.197 triângulos, jardins 1.561, dois lotes em cada. NullEngine aprovado; comparação de imagem real pendente. Não é afirmação de aprovação gráfica.

### Segunda fatia: as cinco decisões aprovadas
- Água: reflexos pintados em âmbar no lago e fonte, integrados aos mesmos tiles periódicos 128² e animação UV 10 Hz, sem espelho, pass de tela ou luz. Canais permanecem iguais. Teste mantém 39.444 triângulos/11 lotes no jardim e 10.908/3 na reserva/lago.
- Escadaria: diferença de valores por face nos degraus existentes (topo legível, espelho mais escuro e base discretamente sombreada), sem novo triângulo, material, permissão ou mudança de altura. Teste de oito níveis e limites de recursos passou.
- Alas antigas: pátina mineral com veios e umidade nas faces da cantaria original da Biblioteca Proibida, reaproveitando o buffer de cor já presente. Escada física, 90 estantes, 7 livros encantados, artefatos e colisões preservados; unidade aprovada.
- Atlas: fibras de pergaminho mais variadas no mesmo número máximo de traços, sem mudar os nomes, mapa, rotas, marcadores ou dimensões. Teste de rótulos e gestos em unidade passou. Falha anterior do navegador comparava reset de setor inteiro com captura inicial potencialmente focada; teste ajustado para partir de um reset explícito e continuar exigindo igualdade de pixels. Reteste real pendente.
- Profundidade do exterior: fatia anterior, sem trabalho novo de geometria nem luz.
Todas as cinco têm implementação pontual e testes locais. Comparação visual em navegador e conjunto integral de gates ainda pendentes. Não houve mudança no Preview.
