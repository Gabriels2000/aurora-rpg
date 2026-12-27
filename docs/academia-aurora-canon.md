# Cânone oficial — Academia Aurora

**Versão:** 1.0.0  
**Status:** fonte única oficial. Este documento substitui rascunhos anteriores que propunham três ou seis matérias por ano.  
**Regra de implementação:** o cânone define o mundo completo; a implementação 3D deve avançar por vertical slices, começando pelo 1º ano.

## 1. Estrutura escolar
A Academia oferece oito anos escolares, dois semestres por ano e 32 semanas letivas: cada semestre tem 14 semanas regulares, uma semana de avaliações e uma de encerramento. Há cinco dias letivos e dois livres. O horário de funcionamento é 07h–22h. O tempo do jogo avança exclusivamente por blocos de ação; não usa relógio real e não avança enquanto pausado. Aulas importantes são experiências completas e jogáveis; atividades rotineiras podem ser resumidas.

## 2. Currículo definitivo
As cinco matérias contínuas em todos os oito anos são Magia, Poções, Transfiguração, História da Magia e Herbologia. A progressão anual oficial está em `pilot/data/curriculum.json`. Cada ano oferece quatro eletivas selecionadas da lista anual; o catálogo adicional também permanece disponível para ofertas futuras. Música Arcana e Música e Harmonia são exclusivamente visuais/rítmicas: áudio é proibido em todo o jogo.

O ciclo pedagógico é Chegada → Explicação → Exercício → Avaliação → Conclusão. As modalidades incluem desenho de símbolos/gestos com mouse e toque tolerante, minigames de execução, perguntas/interpretação e demonstrações com decisões. Uma prova nunca cobra conteúdo não ensinado. Domínio exige prática, feedback e nova aplicação.

## 3. Casas e residências
- **Casa Aurora**, Ala Leste — chefe Celestine Arvand; descoberta, conhecimento, criatividade e curiosidade.
- **Casa Brumafria**, Ala Oeste — chefe Theron Voss; disciplina, perseverança, estratégia e determinação.
- **Casa Raizalta**, Ala Sul — chefe Lysandra Florent; natureza, cooperação, equilíbrio e criatividade prática.

Cada ala residencial tem três níveis: inferior (salão comunal, lareira, jogos, copa e reuniões); intermediário (biblioteca particular, estudos e dormitórios); superior (dormitórios adicionais, banheiros, terraços e descanso). Há sala dos monitores, mural, armários individuais e decoração que evolui com a Taça. A própria comunal é livre aos moradores autorizados. Outra casa exige convite, senha válida ou acompanhamento de professor. A Cerimônia de Seleção é influenciada pela personalidade e pelas escolhas do jogador.

Pontos: excelente desempenho +10; trabalho excepcional +15; vitória em competição +30; ajudar colega +5; desafio acadêmico +10; representar a Academia +20; cooperação exemplar +10. Existem placares individual, coletivo da casa e histórico anual.

## 4. Direção e corpo docente
Diretor-geral: Aldren Valemont. Vice-diretora: Seraphina Veyr. Chefes: Celestine Arvand (Magia/Aurora), Theron Voss (Defesa Pessoal e Duelo/Brumafria), Lysandra Florent (Herbologia/Raizalta). Professores principais: Dorian Ashcombe (Poções), Eveline Thorne (Transfiguração), Magnus Everhart (História da Magia), além de Celestine e Lysandra. O catálogo completo de docentes eletivos está em `pilot/data/faculty.json`.

**Elowen** é oficialmente monitora veterana da Casa Aurora e assistente de Celestine Arvand. Sua presença e continuidade visual/narrativa no pátio atual devem ser preservadas.

População canônica: 192 estudantes (24 por ano, oito por casa em cada ano) e 37 integrantes da equipe, totalizando 229 pessoas. Aproximadamente 40 personagens recebem arcos profundos: 24 estudantes recorrentes, cinco integrantes da direção/chefias e 11 professores/funcionários-chave. Futuras multidões 3D devem reutilizar rig base com variações de cor, cabelo e acessórios.

## 5. Espaço acadêmico
O edifício tem oito andares principais: térreo administrativo e de recepção; 2º vida acadêmica e convivência; 3º combate e treinamento; 4º magia e encantamentos; 5º alquimia e ciências naturais; 6º biblioteca e pesquisa; 7º artes arcanas e runas; 8º observatório e conhecimento avançado. Os espaços especiais incluem Subsolo autorizado, Torre Norte, Torre Sul, Pátio, Jardins, Estufas e Terrenos de treinamento. O inventário canônico contém 36 áreas acadêmicas, discriminadas em `pilot/data/world.json`.

## 6. Rotina, calendário e avaliação
A rotina diária e a grade semanal estão em `pilot/data/schedule.json`. A semana escolar contém três blocos de aula por dia letivo, com eletivas, clubes, treino e estudos. A avaliação usa escala 0–100 e pesos: teóricas 20%, práticas 30%, trabalhos/projetos 25%, exercícios/participação 15%, contínua 10%. A média anual é 50% do semestre 1 + 50% do semestre 2. Faixas: 90–100 Excelente; 80–89 Muito bom; 70–79 Bom; 60–69 Aprovado; 40–59 Recuperação; 0–39 Risco de reprovação, sempre com oportunidades de recuperação.

## 7. Arcos anuais e eventos
1º Descobrir — Cerimônia de ingresso e Mistério da Primeira Luz. 2º Pertencer — Festival das Casas e Campeonato de Voo. 3º Competir — Grande Torneio de Duelos. 4º Explorar — expedição acadêmica e região esquecida. 5º Criar — Festival das Artes Arcanas e competição de Poções. 6º Representar — Desafio Interescolar. 7º Investigar — Grande Confronto Acadêmico e investigação histórica. 8º Conquistar — Desafio de Maestria e formatura.

Eventos especiais devem ser jogáveis: Cerimônia de abertura, Festival das Casas, Feira de Alquimia, Campeonato de Duelos, Festival de Música Arcana visual/rítmico, Semana de Exploração, Baile acadêmico, Feira de Ciências Arcanas, Cerimônia de premiação e Encerramento do ano letivo.

## 8. Esportes, combate e disciplina
Esportes: Corrida de vassouras (modalidade aérea original principal), duelos esportivos, arquearia, esgrima, patinação no gelo e corrida de obstáculos. Competições: Copa das Casas, Copa de Poções, Torneio de Duelos e Campeonato de Voo. Há três formatos de combate: duelos acadêmicos supervisionados; batalhas em competições; batalhas narrativas. Voo começa no 2º ano. Aparatação começa no 6º, condicionada a idade e domínio, com destinos seguros e bloqueio em locais protegidos. Magia não verbal progride do movimento completo no 1º ano à maestria individual no 8º.

Disciplina tem quatro níveis: leve (advertência), moderada (pontos e tarefa), grave (audiência) e muito grave (processo formal). Toda decisão considera intenção, conhecimento da regra, dano, ajuda a colega e reincidência.

## 9. República Mágica
A República tem presidente eleito (mandato de cinco anos, uma reeleição), Parlamento bicameral (Câmara dos Representantes e Senado Arcano), Suprema Corte Arcana e oito ministérios: Educação e Conhecimento; Segurança e Proteção; Saúde e Bem-estar; Relações Exteriores; Justiça; Ciência e Desenvolvimento; Meio Ambiente e Criaturas; Economia e Comércio. A Academia é vinculada ao Ministério da Educação e Conhecimento, preservando autonomia acadêmica. Correntes: Aliança da Tradição, Movimento da Renovação, Liga do Equilíbrio e Frente da Justiça. Instituições: Banco Central Arcano, Banco Mágico, Polícia Arcana, Guarda de Fronteiras, Hospital Central, Arquivo Nacional, Conselho de Academias, Agência de Criaturas, Serviço Diplomático e Comissão Eleitoral. O Conselho Estudantil inclui presidente, vice, representantes das três casas, monitores, clubes e comissões supervisionadas.

Os seguintes dados permanecem **a definir no próximo documento de lore**: nome/história do Presidente atual, fundador da República, capital política, cidades, regiões e fronteiras. Não inventar esses elementos.

## 10. Sistemas de vida escolar
Clubes são separados das eletivas: xadrez mágico, jardinagem, astronomia, música visual, exploração e duelos. Serviços: biblioteca, enfermaria, refeitório, dormitórios, mural, deveres com prazo e grupos de estudo. Vida pessoal: uniformes diário/esportivo/cerimonial, mochila/inventário, correspondências, aniversários, mesada e pequenas compras, excursões, intercâmbio e férias opcionais com ganchos narrativos. Monitores e Conselho Estudantil têm eleições anuais entre os mais velhos, debates e rivalidades.

## 11. Primeiro ano — glossário e aulas
O glossário imutável está em `pilot/data/year1/glossary.json`. O nome exibido é **Lumen**, mapeado internamente ao clip GLB `CastLume`. A Música Arcana é silenciosa inclusive na aula 5. As 252 aulas do primeiro ano (28 por cada uma das cinco matérias principais e quatro eletivas) estão em `pilot/data/year1/lessons.json`; provas são registros separados e nunca substituem o ensino.

Materiais de estudo: Livro didático, Caderno do aluno, Manual prático, Biblioteca, Glossário, Índice de feitiços/técnicas, Fichário de criaturas/plantas, Caderno de experimentos, Histórico de notas, Guias de revisão e Materiais de recuperação.

## 12. Vertical slice e direção visual
Não modelar 36 salas, 229 NPCs e oito anos de uma vez. Primeiro validar o 1º ano completo: cinco matérias, quatro eletivas, turma de 24, uma comunal, aulas interativas, notas, um campeonato, um evento narrativo e Taça das Casas.

O pátio adota **Crepúsculo de Outono/Musgo**: grama musgo escura e terra batida suave; caminho orgânico sinuoso de ardósia; pinheiros verde-escuros e árvores âmbar/douradas; luz azul-crepúsculo com poças âmbar das três lanternas e janelas góticas; medalhão turquesa/dourado; folhas douradas e poucos vaga-lumes quentes. Não deixar resíduos visuais de neve. A neve pode voltar futuramente como paleta de segundo semestre, reutilizando a geometria. Protagonista: casaco teal, cabelo quente e cachecol dourado. Elowen: robe em camadas, gola dourada e livro iluminado.

## 13. Restrições técnicas inegociáveis
Orçamento R$ 0; zero áudio (sem Web Audio API, música, SFX ou controles); sem CDN externa; alvo Intel UHD 620/WebGL 2 e Safari iPhone com `env(safe-area-inset-*)`; sem EXT_meshopt_compression. Pátio GLB otimizado abaixo de 3 MB e protagonista abaixo de 1,5 MB. Auto-Deploy permanece desligado. Trabalhar apenas na branch `rebuild/blender-babylon-pilot`; nunca tocar em `main`, produção, secrets ou Deploy Hook.
