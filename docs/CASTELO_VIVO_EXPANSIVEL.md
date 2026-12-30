# Castelo Vivo e Expansível — Plano oficial de produção

**Versão:** 1.2.0  
**Status:** regra canônica aprovada; planejamento completo; implementação 3D por vertical slices.  
**Branch de produção de código:** `rebuild/blender-babylon-pilot`.  
**Escopo atual:** 1º ano, uma área jogável por vez. Nenhuma das áreas listadas abaixo, exceto o Pátio da Academia já existente, deve ser tratada como implementada.

## 1. Regra de cânone: o castelo vivo

A Academia Aurora é um espaço persistente, progressivamente descoberto e funcional. A existência canônica de uma ala não significa que ela já esteja modelada ou acessível no build.

1. O castelo possui oito andares principais, subsolo, torres, jardins, estufas, comunais, áreas de serviço, Câmara da Primeira Luz, Cozinha Central, Galeria da Taça e áreas secretas.
2. A abertura depende de evidência no jogo: domínio demonstrado em aula, selo conquistado, arco narrativo, descoberta, permissão institucional ou escolha com consequência. Calendário isolado nunca abre uma ala.
3. Toda área fechada aparece como porta/portão selado visível, com cadeado rúnico e pista legível do pré-requisito. Não usar parede invisível como bloqueio diegético.
4. Cada área aberta tem ao menos uma função jogável: aula, treino, segredo, serviço, clube, evento, missão, criatura, planta, relíquia ou descanso. Não construir alas puramente decorativas.
5. O mapa/minimapa só revela a área após descoberta. A entrada no mapa inclui andar, nome, objetivo e pontos de interesse descobertos. Segredos não aparecem antecipadamente.
6. A primeira abertura de cada ala é uma cerimônia visual sem áudio. Revisitas usam entrada curta, sem repetir a cerimônia completa.
7. A progressão não apaga domínio, feitiços, notas, itens ou descobertas anteriores. Avaliações cobram somente conteúdo ensinado.

## 2. Cutscene padrão de abertura de ala

Duração-alvo: 4–7 segundos; pulável a qualquer momento. Não há música, fala, SFX, Web Audio, elemento `audio` ou controle de som.

1. Câmera faz um tremor visual muito leve (sem alterar o alvo persistente da câmera).
2. Poeira/partículas discretas caem do arco/porta; limite local e curto, sem sistema global novo.
3. Runas acendem em sequência, usando emissive/material animation e sem luz dinâmica extra por runa.
4. Cadeado ou selo gira e se recolhe; a porta não deve atravessar o jogador nem mudar colisões até concluir a abertura.
5. Uma fresta de luz revela a nova área; portas pesadas abrem lentamente.
6. Névoa/iluminação interna revela a silhueta e a função principal da ala.
7. Nome da ala, andar e objetivo aparecem; diário e aba Hoje recebem um evento de descoberta.
8. O mapa registra apenas a entrada e POIs já vistos. A cutscene termina, devolve foco e input, reativa colisões e grava save.

**Acessibilidade e robustez:** respeitar `prefers-reduced-motion` (substituir tremor/partículas/abertura animada por fade curto); botão “Pular”; Escape; touch target >=44 px; travar input durante a sequência e liberá-lo em `finally`; não alterar posição do jogador; guardar `cutsceneSeen:<areaId>` para primeira abertura; revisita sem cerimônia. Save antes e depois do unlock; se a página fechar no meio, a ala desbloqueada continua desbloqueada e a cutscene pode ser pulada na próxima carga.

**NÃO IMPLEMENTADO:** sistema genérico de cutscenes de abertura de ala, portas seladas, runas, diário de descoberta e atualização de mapa por área. O módulo de cutscene pós-pátio é específico e não substitui esse sistema.

## 3. Orçamento técnico e riscos

Os valores abaixo são envelopes de planejamento, não medições de assets já produzidos. Cada área deve ser carregada sob demanda e descarregada ao sair, exceto dados pequenos de mapa/estado.

| Classe de área | GLB alvo | Triângulos alvo | Draw calls alvo | Texturas | Risco |
|---|---:|---:|---:|---|---|
| Sala pequena / serviço | 0,3–0,8 MB | 5k–12k | 15–25 | 512px WebP, atlas | baixo/médio |
| Ala média / aula | 0,7–1,4 MB | 10k–22k | 20–35 | 512px; 1K só hero prop | médio |
| Área social / salão | 1,0–1,8 MB | 15k–30k | 25–40 | atlas 512px | médio/alto |
| Área externa / jardim | 0,8–1,6 MB | 12k–25k | 20–35 | baked AO, instancing | alto |
| Área especial / câmara | 0,6–1,3 MB | 8k–18k | 18–30 | emissive baked | médio |

Orçamento por dispositivo ainda é **NÃO MEDIDO** em hardware real. Intel UHD 620 e Safari iPhone exigem perfil baixo: DPR dinâmico limitado, luzes dinâmicas mínimas, AO baked, instancing, atlas de textura, sem DoF/SSAO/bloom pesado. Não carregar duas alas 3D completas ao mesmo tempo. O GLB do pátio continua <3 MB e o protagonista <1,5 MB; os envelopes das alas não autorizam aumentar esses limites.

## 4. Catálogo de 41 áreas acadêmicas — plano por ano

Os 41 nomes abaixo vêm de `pilot/data/world.json`. Os anos indicam a janela de descoberta planejada, não a data automática de abertura. Em cada caso, o unlock depende do evento/pré-requisito descrito. NPCs são papéis canônicos quando a escalação individual não está definida; nomes não confirmados ficam A DEFINIR.

| # | Área / setor | Ano | Arco / pré-requisito de abertura | Função jogável e interação principal | NPCs | Cutscene e orçamento |
|---:|---|---:|---|---|---|---|
| 1 | Recepção principal | 1 | Chegada; concluir chegada ao pátio e receber orientação | Serviço, orientação, quadro de avisos e saída para rotas conhecidas | recepcionista A DEFINIR; Elowen | Cerimônia de boas-vindas; sala pequena 0,3–0,8 MB |
| 2 | Secretaria acadêmica | 1 | Matrícula/seleção de casa confirmada e permissão de Elowen | Consultar horário, registro escolar e documentos | secretário A DEFINIR | Registro de matrícula; 0,3–0,8 MB |
| 3 | Diretoria | 1 (porta externa); interior posterior | Convocação formal do Diretor | Entrega de missão, permissões e consequências narrativas | Aldren Valemont | Selo de autoridade; 0,3–0,8 MB |
| 4 | Salão de cerimônias | 1 | Concluir seleção da casa | Cerimônias, eventos e apresentação das casas | Diretor, vice-diretora A DEFINIR, chefes de casa | Brasões acendem; salão 1,0–1,8 MB |
| 5 | Sala de Magia I | 1 | Primeira aula e demonstração de concentração | Aulas jogáveis de fundamentos, prática Lumen | professor de Magia conforme faculty.json; turma | Runas didáticas; 0,7–1,4 MB |
| 6 | Sala de Magia II | 2 | Domínio demonstrado dos fundamentos do 1º ano | Exercícios de precisão e combinações | professor de Magia | Segunda sequência rúnica; 0,7–1,4 MB |
| 7 | Sala de Encantamentos | 2 | Concluir fundamentos e receber autorização docente | Encantamentos aplicados e alvos interativos | docente de Encantamentos | Selo de encantamento; 0,7–1,4 MB |
| 8 | Sala de Transfiguração | 2 | Primeira progressão curricular de Transfiguração | Objetos transformáveis e prática supervisionada | docente de Transfiguração | Objetos revelam formas; 0,7–1,4 MB |
| 9 | Sala de demonstrações | 1 | Convite para demonstração de segurança | Demonstrações e observação guiada | professor responsável | Runas de segurança; 0,7–1,4 MB |
| 10 | Sala de prática supervisionada | 1 | Concluir instrução de segurança básica | Exercícios repetíveis com feedback | professor responsável | Alvo de prática ativa; 0,7–1,4 MB |
| 11 | Sala de defesa teórica | 1 | Aula de regras e segurança de treino | Estratégia, leitura de situações e avaliação ensinada | docente de Defesa | Brasão de proteção; 0,7–1,4 MB |
| 12 | Laboratório de Poções | 1 | Primeira aula de segurança de laboratório | Medir, misturar, registrar receita e guardar materiais | docente de Poções | Caldeirão e bancada acendem; 0,7–1,4 MB |
| 13 | Laboratório de Alquimia | 3 | Domínio de medidas, misturas e segurança | Experimentos de alquimia, receitas e falhas controladas | docente de Alquimia | Símbolos alquímicos; 0,7–1,4 MB |
| 14 | Estufa de Botânica | 1 | Primeira aula de Herbologia e permissão de acesso | Cultivo, rega, coleta responsável e recuperação de planta | docente de Herbologia | Vidros clareiam e canteiros surgem; externa 0,8–1,6 MB |
| 15 | Sala de Minerais e Cristais | 3 | Identificação segura de materiais e pesquisa orientada | Catalogar minerais e cristais, resolver padrões | docente de Ciências; nome A DEFINIR | Cristais iluminam por sequência; 0,7–1,4 MB |
| 16 | Observatório de Criaturas | 2 | Demonstrar respeito ao habitat e protocolo de observação | Observar criaturas, alimentar/cuidados quando autorizados | docente de Criaturas | Criaturas aparecem em silhueta; 0,7–1,4 MB |
| 17 | Biblioteca Central | 1 | Orientação inicial de pesquisa | Ler, consultar glossário, buscar livros e tarefas | bibliotecário A DEFINIR; Guardião do Arquivo como pista | Livros revelam prateleiras; social 1,0–1,8 MB |
| 18 | Arquivo Histórico | 2 | Permissão de pesquisa e primeira tarefa de História | Investigar documentos e montar linha histórica | docente de História; Guardião do Arquivo | Lacre documental; 0,7–1,4 MB |
| 19 | Sala de Estudo Silencioso | 1 | Descobrir a Biblioteca e respeitar regras | Descanso, leitura, revisão e preparação de avaliações | monitor/bibliotecário A DEFINIR | Luz de leitura; 0,3–0,8 MB |
| 20 | Laboratório de Pesquisa em Grupo | 3 | Trabalho em grupo atribuído por docente | Pesquisa colaborativa, organizar evidências e apresentar | docente orientador; estudantes A DEFINIR | Mesa e runas de pesquisa; 0,7–1,4 MB |
| 21 | Arena de Duelos | 2 | Aprovação nas regras de segurança e postura | Duelos supervisionados e treino com avaliação | docente de Defesa e Duelos | Barreiras de proteção; social 1,0–1,8 MB |
| 22 | Sala de Defesa | 1 | Aula inicial de proteção pessoal | Prática defensiva ensinada, sem feitiço não aprendido | docente de Defesa | Escudo rúnico; 0,7–1,4 MB |
| 23 | Pátio de Treinamento | 1 | Completar tutorial de movimentação e segurança | Treino físico, alvos e deslocamento | docente de Defesa; Elowen como monitora | Marcas de treino acendem; externa 0,8–1,6 MB |
| 24 | Circuito de Obstáculos | 2 | Domínio de equilíbrio, postura e deslocamento | Percurso cronometrado opcional e treino | docente de Defesa | Portões de percurso abrem; externa 0,8–1,6 MB |
| 25 | Ateliê de Runas e Artes | 1 | Aprender traços básicos de runas | Desenhar, combinar e registrar runas | docente de Runologia | Traços acendem; 0,7–1,4 MB |
| 26 | Sala de Música Arcana Visual | 2 | Eletiva Música Arcana e autorização de docente | Composição visual, padrões e ritmo por interface silenciosa | docente da eletiva | Símbolos visuais; 0,7–1,4 MB; SEM ÁUDIO |
| 27 | Observatório da Torre Norte | 1 (acesso guiado); uso avançado depois | Eletiva Astronomia e condições seguras de visita | Observar céu, mapear constelações e registrar dados | docente de Astronomia | Cúpula abre para o céu; 0,8–1,6 MB |
| 28 | Grande Salão e Refeitório | 1 | Primeira rotina escolar após chegada | Refeições como interação, encontros e eventos | equipe de cozinha A DEFINIR; estudantes | Lustres e mesas revelados; 1,0–1,8 MB |
| 29 | Salão de Convivência | 1 | Seleção de casa e primeiro período livre | Conversa, descanso, amizade e atividades sociais | estudantes/monitores A DEFINIR | Brasão da casa acende; social 1,0–1,8 MB |
| 30 | Galeria de Clubes | 2 | Descobrir interesses e receber convite de clube | Inscrição, reuniões, projetos e missões de clube | líderes de clube A DEFINIR | Placas de clubes revelam; 0,7–1,4 MB |
| 31 | Enfermaria | 1 | Orientação de segurança e acesso autorizado | Recuperação de condição de jogo e orientação de bem-estar | Ivena Salgueiral e Noemi Alvarenga (enfermeiras) | Símbolo de cuidado; 0,3–0,8 MB |
| 32 | Orientação Acadêmica | 1 | Primeiro registro escolar | Consultar notas, recuperação, apoio e plano de estudos | orientador A DEFINIR | Livro de registros; 0,3–0,8 MB |
| 33 | Pátio da Academia | 1 | Abertura inicial do jogo | Exploração, encontro com Elowen, mural, lanternas e portal | Elowen; estudantes | Já existe; GLB atual 2,47 MB; não remodelar sem comparação |
| 34 | Jardins e Estufas Externas | 1 (jardim); estufas por aula | Primeira aula de Herbologia e descoberta do acesso | Cultivo, coleta, criaturas pequenas e descanso | docente de Herbologia; Guardião de Raizalta como pista | Folhagem abre caminho; externa 0,8–1,6 MB |
| 35 | Escadarias e Galerias | 1 | Descoberta conforme deslocamento entre aulas | Navegação vertical, retratos, atalhos e portas seladas | monitores; retratos A DEFINIR | Runas de orientação; modular 0,7–1,4 MB por trecho |
| 36 | Subsolo autorizado | 1 (acesso inicial restrito); expansões posteriores | Permissão explícita após missão e segurança | Serviço, manutenção, pistas e passagem para Câmara | Breno Fendral (zelador); Guardião do Arquivo | Tranca de autorização; 0,7–1,4 MB |
| 37 | Câmara da Primeira Luz | 1 (primeiro compartimento) | Concluir fundamentos demonstrados e conquistar primeiro selo | Hub pessoal, alvo rúnico, caldeirão, canteiros e refúgio seguro | Diretor/mentor em momentos definidos; colega convidado opcional | Cerimônia do primeiro selo; especial 0,6–1,3 MB |
| 38 | Cozinha Central do Castelo | 1 | Primeira tarefa de serviço/convite da equipe de cozinha | Preparar/entregar itens, serviço, ingredientes e encontros | equipe de cozinha A DEFINIR | Panelas/fornos revelados; 0,7–1,4 MB |
| 39 | Galeria da Taça das Casas | 1 (visita guiada); taça anual após evento | Cerimônia de casa e primeira pontuação legítima | Consultar pontuação, troféus e histórico da Taça | chefes de casa e monitores | Taça recebe luz; 0,7–1,4 MB |
| 40 | Altar dos Oito Selos | 1 (primeiro selo); demais selos anuais | Primeiro selo conquistado; cada novo selo exige domínio anual | Registrar selos e abrir compartimentos da Câmara | mentor/docente conforme arco | Selo gira e ilumina; especial 0,6–1,3 MB |
| 41 | Galerias de Retratos e Estátuas Interativas | 2 | Descobrir corredor e demonstrar respeito às regras | Pistas, diálogos, histórias e atalhos desbloqueados | retratos/estátuas; quatro Guardiões fantasma em locais próprios | Retratos acordam visualmente; 0,7–1,4 MB |

## 5. Áreas especiais, alas residenciais e áreas secretas

Os 15 espaços especiais em `world.json` são sobreposições/zonas de exploração, não 14 novos GLBs obrigatórios. Compartilhar módulos e corredores quando fizer sentido.

| Espaço | Ano / condição | Função e NPCs | Objetos / cutscene | Orçamento |
|---|---|---|---|---|
| Subsolo: depósitos, arquivos restritos e manutenção | 1–8; permissões específicas | serviço e pistas; Breno Fendral (zelador), Guardião do Arquivo | portas com runa de permissão, prateleiras; cutscene por seção | 0,7–1,4 MB por módulo |
| Torre Norte / observatório | 1 guiado; acesso livre conforme Astronomia | aula, céu, mapa; docente de Astronomia | telescópio, mapas; cúpula abre | 0,8–1,6 MB |
| Torre Sul / artes e estudos rítmicos | 2; eletiva visual | Música Arcana silenciosa, arte; docente da eletiva | padrões visuais, instrumentos como objetos visuais sem som | 0,7–1,4 MB |
| Pátio | 1 | tutorial e encontro; Elowen | mural, três lanternas, portal, medallhão | já implementado; manter <3 MB |
| Jardins | 1 | Herbologia, descanso, plantas | canteiros, ferramentas, sementes | 0,8–1,6 MB |
| Estufas | 1–3 por progressão de espécies | cultivo e pesquisa; docente de Herbologia | irrigação, substrato, plantas | 0,8–1,6 MB |
| Terrenos de treinamento | 1–2 | treino e duelos; docente de Defesa | alvos, barreiras, obstáculos | 0,8–1,6 MB |
| Subsolo do Pátio / Câmara / Cozinha / arquivos | 1 inicial; expansões por selos | hub, serviço e mistério | altar, caldeirão, canteiros, portas seladas | 0,6–1,4 MB por módulo |
| Galeria da Taça | 1 | pontuação, troféus e cerimônia | taça, placas e registros | 0,7–1,4 MB |
| Câmara da Primeira Luz | 1–8 | hub pessoal evolutivo | seis áreas funcionais já listadas em world/story data; oito selos | 0,6–1,3 MB |
| Ala Leste / Casa Aurora | 1 após seleção da casa | comunal, descanso, estudo e missões | camas, mural, baús, brasão; Guardião da Casa Aurora | 0,7–1,4 MB |
| Ala Oeste / Casa Brumafria | 1 após seleção | comunal, estratégia e descanso | camas, mural, baús, brasão; Guardião da Casa Brumafria | 0,7–1,4 MB |
| Ala Sul / Casa Raizalta | 1 após seleção | comunal, botânica, descanso | camas, mural, baús, brasão; Guardião da Casa Raizalta | 0,7–1,4 MB |
| Acervo dos Selos Partidos | 3+; permissão protegida e pistas progressivas | investigação de magia restrita; Guardião do Arquivo, Severin apenas conforme arco | cinco tomos, barreira, lacres; sem revelar segredo antes do ano previsto | 0,7–1,4 MB |

## 6. Oito anos — progressão de alas

- **Ano 1 — chegada e fundamentos:** pátio, recepção, comunal da casa escolhida, biblioteca inicial, salas básicas, refeitório, jardins/estufa inicial, enfermaria, orientação, primeira Câmara/primeiro selo. Não revelar Severin nem abrir o Acervo restrito.
- **Ano 2 — prática e vida escolar:** Sala de Magia II, Encantamentos, Criaturas, Arena, Circuito, Galeria de Clubes, retratos/estátuas, Torre Sul e segunda camada das estufas. Abrir por domínio e convites, não por virar o calendário.
- **Ano 3 — pesquisa e arquivos:** Laboratório de Alquimia, Minerais e Cristais, Pesquisa em Grupo, Arquivo Histórico, primeiros vestígios do Acervo dos Selos Partidos, novas áreas da Câmara mediante selo.
- **Ano 4 — artefatos e história:** áreas de relíquias, pesquisa histórica e setores avançados liberados por trabalho e autorização; salas avançadas não listadas em 41 ficam como módulos futuros A DEFINIR.
- **Ano 5 — política e relações:** Diretoria por convocação, espaços institucionais e eventos da República; áreas de acesso político dependem de escolhas e provas narrativas.
- **Ano 6 — transporte e selos avançados:** passagens/áreas de transporte e runologia avançada; Câmara amplia com selo anual e domínio.
- **Ano 7 — liderança e magia avançada:** áreas de liderança, mediação e treino avançado; salas avançadas abertas por demonstração e consequências.
- **Ano 8 — especialização e resolução:** alas de projeto profissional, arquivo final e espaços de encerramento; acesso condicionado a projeto, especialização e arco final.

Os anos 4–8 possuem módulos narrativos e áreas ainda não nomeadas no catálogo de 41: **A DEFINIR** antes de modelagem. Não criar novas salas arbitrariamente nem afirmar que os 41 nomes esgotam todos os corredores.

## 7. Vertical slices e ordem de implementação

### Slice 0 — estabilização (antes de novas alas)
- Corrigir CI/smoke tests; uma única execução por commit; sem atualizar Preview.
- Testar pátio atual, D-pad/touch, WASD/setas, câmera, colisões, autosave, safe-area, minimapa, Hoje, cutscene pós-pátio, HUD.
- Capturas baseline fixas 1920×1080, 1024×768 tablet landscape, 768×1024 tablet portrait, 390×844 iPhone.
- Medir em hardware físico. SwiftShader/headless não é benchmark real.

### Slice 1 — Recepção principal + corredor de ligação
- Uma sala pequena, 0,3–0,8 MB, 5k–12k tri, 15–25 draw calls.
- Função: orientação e transição para secretaria/salão.
- Interação: quadro de orientação e porta selada para áreas não descobertas.
- Critérios: cutscene de primeira abertura, minimapa descobre andar/POI, save de unlock, revisita normal.

### Slice 2 — Sala de Magia I
- Sala jogável e aula completa de Lumen, apenas conteúdo ensinado.
- NPC: docente de Magia do faculty data; estudantes só quando roster definido.
- Interações: quadro, alvo, runas didáticas e exercícios graduais.
- Não criar spellbook completo nem outras magias nesta fatia.

### Slice 3 — Laboratório de Poções
- Uma receita básica, materiais, medidas, temperatura e segurança; falhas reversíveis.
- Inventário ligado aos itens da cutscene; sem crafting arbitrário.
- Avaliação somente sobre conteúdo apresentado.

### Slice 4 — Sala de Estudo + Biblioteca Central
- Consultar glossário, livro de aula, diário, missão e conteúdo já descoberto.
- Mapa não revela salas secretas.

### Slice 5 — Estufa inicial e jardim
- Uma espécie ensinada, cultivo simples, rega e coleta responsável.
- Vegetação instanciada; sem partículas adicionais até benchmark.

### Slice 6 — Ala comunal da casa escolhida
- Implementar somente a comunal correspondente ao jogador, não as três simultaneamente.
- Descanso, mural, baú e ponto de encontro funcional.

### Slice 7 — Refeitório e Cozinha Central
- Uma rotina funcional e missão de serviço curta; cozinha e salão podem compartilhar assets modulares.

### Slice 8 — Galeria da Taça + Altar do primeiro selo
- Pontuação demonstrável e registro do primeiro selo; sem abrir oito selos de uma vez.

### Slice 9 — Arena de treino + sala de defesa
- Primeiro exercício defensivo supervisionado e treino seguro. Sem sistema de combate completo.

### Slice 10 — expansão do restante do Ano 1
- Sala de demonstrações, prática supervisionada, jardins externos, escadarias, enfermaria, orientação, observatório guiado e demais áreas do Ano 1 conforme currículo.

Depois do Slice 10, auditoria de conteúdo, performance, acessibilidade e completude do primeiro ano. Somente então planejar o Ano 2.

## 8. Critério de pronto por ala (bloqueante)

A área só pode receber status **IMPLEMENTADA** se todos os itens forem comprovados:

- [ ] CI verde no commit exato e no workflow correspondente.
- [ ] WebKit: D-pad quatro direções, Pointer Events e fallback touch.
- [ ] Desktop: WASD e setas, quatro direções.
- [ ] Colisões de paredes/portas/objetos, sem prender o jogador.
- [ ] Autosave, reload e restauração de posição/progressão/unlock.
- [ ] Safe-area e touch targets em iPhone/tablet.
- [ ] Cutscene primeira abertura, pulável, reduced-motion, input restaurado.
- [ ] Revisita não repete cerimônia.
- [ ] Minimap revela somente após descoberta, com andar, objetivo e POIs.
- [ ] Diário e Hoje registram descoberta.
- [ ] Capturas antes/depois na mesma resolução/câmera/qualidade.
- [ ] GLB dentro do orçamento, sem `EXT_meshopt_compression`, sem CDN.
- [ ] FPS e memória medidos em iPhone Safari físico e Intel UHD 620 físico. Se não houver dispositivo, declarar **NÃO MEDIDO**; não substituir por SwiftShader.
- [ ] Licença/autor/arquivo/fonte de cada asset registrada.
- [ ] Nenhuma regressão visual, de fluidez, memória, acessibilidade ou controles.

Se um critério falhar, a ala não está pronta. Reverter o commit específico da ala, sem reverter o cânone nem áreas já aprovadas.

## 9. Travas globais

- Orçamento R$0 absoluto; nenhum serviço pago, API paga, crédito ou plano de assinatura.
- Zero música (inclusive Música Arcana), vozes, dublagem, narração e SFX individuais. Única exceção global autorizada por Gabriel em 29/12/2026 às 05:20: ambiente contextual original opcional; ativação explícita, volume inicial de 30%, mudo, um contexto local e até seis fontes durante transições. API sonora exclusiva do motor ambiente, sem mídia externa, sem custo e sem vínculo ao progresso; ver [LOTE7_AMBIENT.md](LOTE7_AMBIENT.md).
- Sem CDN externa em runtime.
- Sem `EXT_meshopt_compression`.
- Pátio GLB <3 MB; protagonista GLB <1,5 MB.
- Só `rebuild/blender-babylon-pilot`; nunca `main`, produção, secrets ou Deploy Hook.
- Auto-Deploy desligado; Preview só com CI verde e confirmação explícita do usuário.
- Não modelar 41 áreas, 229 NPCs ou oito anos de uma vez.
- Nunca marcar planejamento, placeholder, mock ou dado canônico como gameplay pronto.

## 10. Estado atual honesto

- Pátio 3D: IMPLEMENTADO em slice limitado; GLB atual ~2,47 MB.
- Protagonista 3D: IMPLEMENTADO em slice limitado; GLB atual ~0,425 MB.
- Câmera, controles, colisões específicas, autosave, minimapa e Hoje: existem no piloto, com validação variável por commit.
- Cutscene pós-pátio: módulo integrado, validação do último CI ainda necessária.
- HUD: módulo integrado ao piloto com HP básico de protótipo; retrato/brasões finais dependem de assets autorais.
- Recepção e demais 40 áreas: NÃO IMPLEMENTADO.
- Portas seladas e cutscene genérica de abertura: NÃO IMPLEMENTADO.
- Diário completo e descoberta de alas: NÃO IMPLEMENTADO.
- Teste físico em iPhone Safari e Intel UHD 620: NÃO MEDIDO.

## 11. Inventário canônico e limite do catálogo

O inventário canônico contém **41 áreas acadêmicas**. A expansão abaixo acrescenta **26 microáreas arquitetônicas complementares**, integradas às áreas-mãe; elas não inflacionam o contador de áreas acadêmicas nem exigem 26 novos GLBs. Cada microárea tem função própria, desbloqueio progressivo, objetos-chave e carregamento sob demanda.

## 12. Microáreas complementares — Ano 1 e Ano 2

- **Antecâmara das Chaves:** recepção; painel de permissões, fechaduras rúnicas e livro de autorizações.
- **Claustro dos Arcos:** ligação do Pátio; circulação, encontros e atalhos descobertos.
- **Ponte Coberta do Pátio:** ligação protegida entre setores; parapeitos, colunas e placas de orientação.
- **Galeria dos Brasões:** salão de cerimônias; história das três casas e consulta de feitos.
- **Sala dos Mapas de Orientação:** recepção; mapa mural e rotas já descobertas.
- **Corredor dos Retratos Iniciais:** galerias; conversas, pistas e senha individual.
- **Terraço do Relógio:** torre; observação celeste e inscrições de manutenção.
- **Sala de Cartografia Celeste:** observatório; mapas de constelações ensinadas.
- **Câmara de Instrumentos Astronômicos:** observatório; calibração e comparação de observações.

Essas áreas permanecem **PLANNED** até existir geometria, colisão, interação, save, mapa e validação no jogo. Não são declaradas jogáveis por constarem no cânone.

## 13. Microáreas complementares — Ano 3 e Ano 4

- **Galeria de Preparação de Expedições:** armários de campo, mapa de rota e conferência de autorização.
- **Depósito de Conservação:** armazenamento protegido de amostras catalogadas.
- **Sala de Catalogação de Relíquias:** procedência, estado e contexto de objetos históricos.
- **Passagem dos Contrafortes:** rota subterrânea, portas de manutenção e marcas arquitetônicas.
- **Oficina de Restauração Arcana:** bancada de precisão e reparo supervisionado de inscrições.
- **Galeria de Mapas Históricos:** plantas antigas, comparação arquitetônica e pistas de alterações.

## 14. Microáreas complementares — Ano 5 e Ano 6

- **Sala do Conselho Acadêmico:** atas, decisões e audiências autorizadas.
- **Câmara Diplomática:** delegações, credenciais e missões institucionais.
- **Arquivo de Tratados:** pesquisa de acordos e consequências políticas.
- **Estação de Portais Selados:** estudo de destinos e validação de autorização; sem teleporte livre.
- **Sala de Cartografia de Rotas:** planejamento entre regiões já descobertas.

## 15. Microáreas complementares — Ano 7 e Ano 8

- **Câmara de Mediação:** conflitos estudantis, acordos e consequências persistentes.
- **Sala de Audiências:** processos formais e decisões proporcionais.
- **Ateliê de Projeto Final:** pesquisa e apresentação de especialização.
- **Galeria do Legado:** consulta a marcos e consequências históricas conquistadas.
- **Mirante dos Fundadores:** leitura final da história institucional.
- **Cúpula Interna do Relógio:** mecanismo arquitetônico, passarelas protegidas e conclusão da rota da torre.

## 16. Expansão das três alas residenciais

Cada ala residencial ganha uma estrutura funcional equivalente, com identidade visual própria sem permitir customização de dormitórios:

- **Casa Aurora — Ala Leste:** vestíbulo do brasão, salão comunal, corredor dos dormitórios, sala de estudos, mural de avisos e terraço protegido.
- **Casa Brumafria — Ala Oeste:** vestíbulo do brasão, salão comunal, corredor dos dormitórios, sala de estratégia, arquivo de feitos e galeria de inverno interior (sem sistema de clima).
- **Casa Raizalta — Ala Sul:** vestíbulo do brasão, salão comunal, corredor dos dormitórios, sala de estudos naturais, arquivo de expedições e varanda interna.

Só a ala correspondente à casa escolhida é carregada como espaço jogável no primeiro ano. As outras duas aparecem como portas e brasões visíveis, sem instanciar seus interiores. Camas, mesas, baús funcionais, bancos e quadros são módulos compartilhados; não há ferramentas de alteração estética de interiores.

## 17. Torres, subsolo e circulação vertical

- **Torre Norte:** base de acesso, escada helicoidal modular, patamar de observação, sala de cartografia, câmara de instrumentos e observatório superior.
- **Torre Sul:** base, ateliê visual, sala de composição silenciosa, arquivo de partituras visuais e mirante protegido. Nenhum áudio ou reprodução sonora.
- **Torre do Relógio:** vestíbulo, escada de manutenção, terraço, cúpula interna e mirante dos fundadores.
- **Subsolo:** depósitos, corredores de serviço, contrafortes, estação de portais selados, arquivos protegidos e passagens autorizadas.
- **Escadarias:** patamares nomeados, corrimãos contínuos, portas de acesso e transições de andar; não usar queda invisível nem bloqueio sem sinalização.

## 18. Catálogo de 26 itens funcionais

Os itens são ferramentas, documentos e permissões usados em aulas, missões ou pesquisa. Não são recompensas aleatórias nem itens de acúmulo massivo. O inventário deve guardar apenas itens necessários a uma função ou marco.

1. Chave de Latão — abre fechadura comum autorizada.
2. Permissão Selada — comprova autorização de acesso.
3. Mapa Dobrável de Aurora — registra rotas descobertas.
4. Atlas de Aurora — consulta setores revelados.
5. Registro das Casas — consulta pontuação legítima.
6. Senha de Retrato — responde a um retrato específico.
7. Carta Celeste — apoia observação ensinada.
8. Caderno de Campo — registra observações autorizadas.
9. Lente de Observação — examina inscrições e espécimes.
10. Kit de Campo — confere equipamento de missão.
11. Autorização de Expedição — libera uma expedição específica.
12. Frasco de Amostra — transporta amostra identificada.
13. Etiqueta de Catalogação — liga amostra a sua origem.
14. Ficha de Relíquia — registra procedência e estado.
15. Giz Rúnico — marca exercícios supervisionados.
16. Kit de Restauração — apoia reparos autorizados.
17. Planta Histórica — compara arquitetura antiga e atual.
18. Convocação Oficial — abre encontro institucional.
19. Credencial Diplomática — identifica delegação autorizada.
20. Dossiê de Tratado — reúne fontes de missão política.
21. Passe de Rota — autoriza destino validado.
22. Atlas de Rotas — planeja trajetos descobertos.
23. Termo de Acordo — registra mediação e consequências.
24. Registro de Audiência — acompanha decisão formal.
25. Dossiê de Projeto Final — organiza especialização.
26. Registro do Legado — consolida marcos finais.

## 19. Objetos de cenário e interação

**Recepção e circulação:** balcão, livro de registro, sinos visuais sem som, placas, mapas, bancos, lanternas estáticas, fechaduras rúnicas e quadros de avisos.

**Salas de aula:** carteiras, quadro, giz, estantes baixas, alvos de treino, suportes de demonstração, armários de material e mesas de avaliação.

**Biblioteca e arquivos:** estantes modulares, escadas móveis apenas decorativas e não físicas, mesas de leitura, fichários, gavetas, púlpitos, livros identificados por assunto e balcão de empréstimo.

**Poções e ciências:** bancadas, balanças, suportes de frascos, almofarizes, pinças, etiquetas, armários de segurança e recipientes identificados. A interação é didática e limitada ao currículo.

**Estufas e observação:** vasos de espécimes estudados, placas botânicas, regadores de aula, bancadas, lentes, caixas de amostras e instrumentos de medição. Não adicionar mecânicas livres de cultivo doméstico.

**Treino e defesa:** alvos, bonecos de treino estáticos, barreiras, marcadores de percurso, armários de proteção e placas de regras. Sem combate completo nesta expansão.

## 20. Relíquias, documentos e segredos

Relíquias não são coletáveis por quantidade. Cada uma tem contexto, origem, função narrativa e condição de acesso. O jogador pode examinar inscrições, comparar documentos e devolver objetos ao local correto. As cinco Magias Restritas continuam no Acervo protegido e não são antecipadas. Segredos só aparecem no mapa depois da descoberta; pistas podem ser visíveis antes, sem revelar a solução.

## 21. Regras de implementação, carregamento e desempenho

- Cada microárea compartilha o setor-pai e seus materiais; não cria um GLB obrigatório por cômodo.
- Carregar somente o setor atual e vizinhos imediatos necessários à navegação; descarregar ao sair.
- Instanciar objetos repetidos; atlas local 512px; geometria estática congelada quando possível.
- Limites de luzes e draw calls seguem o orçamento do piloto; sem partículas globais, sombras dinâmicas amplas ou pós-processamento pesado.
- Nenhum objeto novo pode elevar o GLB do Pátio acima de 3 MB ou o protagonista acima de 1,5 MB.
- Não introduzir CDN, música, voz, SFX individuais, API externa, serviço pago ou dependência externa em runtime. Ambiência local opcional segue a exceção restrita da seção 9.
- A expansão documental não autoriza modelagem em massa: um setor jogável por vertical slice, começando pela estabilização do Pátio/G0.

## 22. Estado da expansão e critérios de honestidade

- Catálogo principal: 41 áreas acadêmicas, planejadas por progressão.
- Complementos: 26 microáreas arquitetônicas planejadas e vinculadas a áreas-mãe.
- Alas residenciais: três estruturas funcionais descritas; somente a casa escolhida deve ser instanciada no primeiro ano.
- Itens funcionais: 26 entradas canônicas planejadas; nenhum item é considerado implementado sem aquisição, uso, persistência e teste.
- Objetos de cenário: catálogo de props funcionais e estáticos; nenhum prop listado equivale a asset 3D produzido.
- Status de todas as microáreas e itens novos: **PLANNED / NÃO IMPLEMENTADO** até evidência de jogo.
- A próxima fatia continua sendo a estabilização e aprovação do G0; não expandir para novas salas antes de CI verde e validação de performance.

