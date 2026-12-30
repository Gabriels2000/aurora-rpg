# Cânone oficial — Academia Aurora

**Versão:** 1.2.0  
**Status:** fonte única oficial. Este documento substitui rascunhos anteriores. Atualização explícita de Gabriel em 29/12/2026: Defesa Contra as Artes Místicas torna-se a sexta disciplina obrigatória dos oito anos.
**Regra de implementação:** o cânone define o mundo completo; a implementação 3D deve avançar por vertical slices, começando pelo 1º ano.

## 1. Estrutura escolar
A Academia oferece oito anos escolares, dois semestres por ano e 32 semanas letivas: cada semestre tem 14 semanas regulares, uma semana de avaliações e uma de encerramento. Há cinco dias letivos e dois livres. O horário de funcionamento é 07h–22h. O tempo do jogo avança exclusivamente por blocos de ação; não usa relógio real e não avança enquanto pausado. Aulas importantes são experiências completas e jogáveis; atividades rotineiras podem ser resumidas.

## 2. Currículo definitivo
As seis matérias contínuas em todos os oito anos são Magia, Poções, Transfiguração, História da Magia, Herbologia e Defesa Contra as Artes Místicas, ministrada por Theron Voss. A Sala de Defesa existente no terceiro nível é dedicada à sexta disciplina, sem alterar o ID, a autorização do setor nem a Arena de Duelos. Defesa Pessoal e Duelo permanecem eletivas distintas. A progressão anual oficial está em `pilot/data/curriculum.json`. Cada ano oferece quatro eletivas selecionadas da lista anual; o catálogo adicional também permanece disponível para ofertas futuras. Música Arcana e Música e Harmonia são exclusivamente visuais/rítmicas, sem reprodução sonora. A autorização excepcional do Lote 7 permite apenas ambiência contextual opcional, independente das aulas.

A partir do quinto ano, as seis matérias obrigatórias progridem para módulos avançados preservando seus IDs, com Feitiços Avançados, Transfiguração Avançada, Poções Avançadas e Defesa Mística Avançada. Conjuração não verbal é progressiva, baseada em gestos e prática dominados. No oitavo ano, a eletiva Escala Mística é uma opção de culminância no limite de quatro escolhas, com 28 aulas previstas e uma única avaliação final, coordenada pela arquimaga convidada Aurelia Veymont, com os arquimagos convidados Cassiel Ardenthal, Ilyra Caelborne e Darian Noctevor (sete aulas por docente). São especialistas externos de grande renome do mundo mágico, presentes no oitavo ano sem alterar a equipe regular de 37 integrantes. A disciplina combina competências já conquistadas, com desafios práticos de exploração e uso de magia ao longo do ensino. Sua única prova é um duelo final supervisionado pelos quatro arquimagos, em fases próprias de integração, precisão, intenção não verbal e defesa/contrafeitiço. O resultado avalia técnica, controle e uso do cenário, sem depender de dano bruto nem liberar magias restritas automaticamente. A Sala do Conclave dos Arquimagos é uma ala circular futura e maior sala de aula da Academia, no oitavo nível: 96 lugares em quatro setores, estações de estudo, biblioteca de consulta, galerias, alvos mágicos e arena central transformável. Recebe concluintes e estudantes universitários visitantes autorizados, com população ativa limitada e virtualizada. Seu acesso exige matrícula e competências do último ano; não é um recinto jogável atual. Os anos futuros permanecem planejados, não implementados no Lote 8.

O ciclo pedagógico é Chegada → Explicação → Exercício → Avaliação → Conclusão. Defesa Contra as Artes Místicas usa demonstração física, reconhecimento de manifestação, gesto e proteção guiada, contra-medida individual segura, reação do alvo, feedback, registro e aplicação real; nenhuma abertura de magias restritas de anos posteriores. As modalidades incluem desenho de símbolos/gestos com mouse e toque tolerante, minigames de execução, perguntas/interpretação e demonstrações com decisões. Uma prova nunca cobra conteúdo não ensinado. Domínio exige prática, feedback e nova aplicação.

## 3. Casas e residências
- **Casa Aurora**, Ala Leste — chefe Celestine Arvand; descoberta, conhecimento, criatividade e curiosidade.
- **Casa Brumafria**, Ala Oeste — chefe Theron Voss; disciplina, perseverança, estratégia e determinação.
- **Casa Raizalta**, Ala Sul — chefe Lysandra Florent; natureza, cooperação, equilíbrio e criatividade prática.

Cada ala residencial tem três níveis: inferior (salão comunal, lareira, jogos, copa e reuniões); intermediário (biblioteca particular, estudos e dormitórios); superior (dormitórios adicionais, banheiros, terraços e descanso). Há sala dos monitores, mural e armários individuais; a Taça evolui por pontos, placares e histórico, sem personalização de ambientes. A própria comunal é livre aos moradores autorizados. Outra casa exige convite, senha válida ou acompanhamento de professor. A Cerimônia de Seleção é influenciada pela personalidade e pelas escolhas do jogador.

Pontos: excelente desempenho +10; trabalho excepcional +15; vitória em competição +30; ajudar colega +5; desafio acadêmico +10; representar a Academia +20; cooperação exemplar +10. Existem placares individual, coletivo da casa e histórico anual.

## 4. Direção e corpo docente
Diretor-geral: Aldren Valemont. Vice-diretora: Seraphina Veyr. Chefes: Celestine Arvand (Magia/Aurora), Theron Voss (Defesa Pessoal e Duelo/Brumafria), Lysandra Florent (Herbologia/Raizalta). Professores principais: Dorian Ashcombe (Poções), Eveline Thorne (Transfiguração), Magnus Everhart (História da Magia), além de Celestine e Lysandra. O catálogo completo de docentes eletivos está em `pilot/data/faculty.json`.

**Elowen** é oficialmente monitora veterana da Casa Aurora e assistente de Celestine Arvand. Sua presença e continuidade visual/narrativa no pátio atual devem ser preservadas.

População de referência histórica: 192 estudantes (24 por ano, oito por casa em cada ano) e 37 vagas de equipe (36 nomeados e uma vaga sem nome), totalizando 229. Atualização vigente: preservados os 36 integrantes nomeados do elenco docente/direção/monitoria; acrescidos quatro profissionais de serviço — Breno Fendral (zelador), Maíra Cedraluz (guarda-caças e guardiã dos jardins), Ivena Salgueiral e Noemi Alvarenga (enfermeiras). Equipe atual: 40 pessoas nomeadas, população agregada 232; os campos históricos permanecem para compatibilidade e auditoria. Aproximadamente 40 personagens recebem arcos profundos: 24 estudantes recorrentes, cinco integrantes da direção/chefias e 11 professores/funcionários-chave. Futuras multidões 3D devem reutilizar rig base com variações de cor, cabelo e acessórios.

## 5. Espaço acadêmico
O edifício tem oito andares principais: térreo administrativo e de recepção; 2º vida acadêmica e convivência; 3º combate e treinamento; 4º magia e encantamentos; 5º alquimia e ciências naturais; 6º biblioteca e pesquisa; 7º artes arcanas e runas; 8º observatório e conhecimento avançado. Os espaços especiais incluem Subsolo autorizado, Torre Norte, Torre Sul, Pátio, Jardins, Estufas e Terrenos de treinamento. O inventário canônico contém **41 áreas acadêmicas**, discriminadas em `pilot/data/world.json`.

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

## 10. Sistemas de vida escolar — escopo revisado
O 1º ano terá eventos jogáveis, conquistas que concedem títulos, Taça das Casas com pontos/placares/histórico, moral e disciplina em quatro níveis, e relações separadas de amizade, rivalidade e confiança com consequências reais. O uniforme é único e padrão; somente a cor de identificação muda conforme a casa escolhida.

O Correio integra cartas e entregas. O único pet é o **Coelho Temporus**, coelho branco que salta em pequenas fendas temporais/espaciais e executa funções concretas: entregar/buscar cartas, farejar personagens próximos, farejar passagens secretas, avisar sobre ronda noturna, buscar item perdido e marcar o caminho de retorno à Câmara. Um único modelo leve está implementado: encontro voluntário nos Jardins após a matrícula, companhia e faro de personagens próximos por pista visual. As demais cinco funções permanecem **NÃO IMPLEMENTADAS**. Sem áudio; não concede viagem temporal ao jogador.

O caderno de experimentos registra exclusivamente receitas de Poções após estudo ou experimentação. Bestiário e herbário são recursos acadêmicos estritamente de consulta, estudo e catalogação de criaturas e espécimes efetivamente estudados; nunca oferecem atividades práticas de plantio, cultivo ou colheita. O quadro de avisos reúne eventos, prazos e resultados; o diário registra descobertas confirmadas. New Game+ preserva o grimório cumulativo e a maestria, mas não concede desbloqueios narrativos automaticamente.

Clubes, atividades e sistemas que contrariem a lista de exclusões não devem ser reintroduzidos. Dois eventos do 1º ano estão parcialmente implementados no pátio: Cerimônia de ingresso e Primeira Luz, com objetivos, títulos e persistência. O terceiro evento competitivo e os demais arcos permanecem **NÃO IMPLEMENTADOS**. O modelo do Coelho Temporus está implementado; seu sistema permanece parcial e as demais cinco funções ainda não foram liberadas. O estado de cada sistema está registrado em `pilot/data/world.json` e `pilot/data/story.json`.

## 11. Primeiro ano — glossário e aulas
O glossário imutável está em `pilot/data/year1/glossary.json`. O nome exibido é **Lumen**, mapeado internamente ao clip GLB `CastLume`. A Música Arcana é silenciosa inclusive na aula 5. As 280 aulas previstas do primeiro ano (28 para cada uma das seis matérias principais e quatro eletivas, incluindo a nova disciplina) estão em `pilot/data/year1/lessons.json`; provas são registros separados e nunca substituem o ensino.

Materiais de estudo: Livro didático, Caderno do aluno, Manual prático, Biblioteca, Glossário, Índice de feitiços/técnicas, Fichário de criaturas/plantas, Caderno de experimentos, Histórico de notas, Guias de revisão e Materiais de recuperação.

## 12. Vertical slice e direção visual
Não modelar 36 salas, 229 NPCs e oito anos de uma vez. Primeiro validar o 1º ano completo: seis matérias, quatro eletivas, turma de 24, uma comunal, aulas interativas, notas, um campeonato, um evento narrativo e Taça das Casas.

O pátio adota **Crepúsculo de Outono/Musgo**: grama musgo escura e terra batida suave; caminho orgânico sinuoso de ardósia; pinheiros verde-escuros e árvores âmbar/douradas; luz azul-crepúsculo com poças âmbar das três lanternas e janelas góticas; medalhão turquesa/dourado; folhas douradas e poucos vaga-lumes quentes. Não deixar resíduos visuais de neve. A neve pode voltar futuramente como paleta de segundo semestre, reutilizando a geometria. Protagonista: casaco teal, cabelo quente e cachecol dourado. Elowen: robe em camadas, gola dourada e livro iluminado.

## 13. Restrições técnicas inegociáveis
Orçamento R$ 0; zero música, vozes, narração, dublagem ou SFX individuais; a única exceção é a ambiência contextual opcional descrita abaixo; sem CDN externa; alvo Intel UHD 620/WebGL 2 e Safari iPhone com `env(safe-area-inset-*)`; sem EXT_meshopt_compression. Pátio GLB otimizado abaixo de 3 MB e protagonista abaixo de 1,5 MB. Auto-Deploy permanece desligado. Trabalhar apenas na branch `rebuild/blender-babylon-pilot`; nunca tocar em `main`, produção, secrets ou Deploy Hook.


## 14. Câmara da Primeira Luz — cânone evolutivo
A Câmara fica no subsolo do Pátio e permanece acessível do 1º ao 8º ano. É um hub pessoal de treino, pesquisa e descanso; cada ano letivo e o domínio demonstrado nas matérias liberam um novo selo e uma ala interna. A progressão é narrativa e pedagógica: nenhum selo é liberado apenas por calendário.

- **Magia e Duelo:** alvo rúnico para combinações, precisão e treino não verbal a partir do 6º ano.
- **Poções e Alquimia:** caldeirão pessoal para experimentar receitas fora do horário de aula, com registro de tentativas.
- **Herbologia:** bancada de consulta e catalogação acadêmica de espécimes estudados, com registros no herbário; sem atividades práticas de plantio, cultivo ou colheita.
- **Criaturas:** bancada de estudo para registros das criaturas efetivamente estudadas; o Coelho Temporus permanece o único pet.
- **Runologia e História:** altar dos oito selos, relíquias e páginas sobre a fundação.
- **Transfiguração:** demonstrações visuais de transformação em aula, sem opções de aparência ou customização do personagem.
- Convites a colegas de confiança são opcionais, com permissões de visita e treino em grupo; não transformam a Câmara em área pública.

A Câmara é planejada como um único conjunto modular leve. A existência canônica não autoriza criar vários GLBs ou aumentar o escopo do Vertical Slice do 1º Ano.

## 15. Espaços, retratos e vida noturna
A Cozinha Central permanece apenas como espaço de serviço, circulação e narrativa; não há mecânicas de preparo de alimentos. Retratos podem conversar por texto, exigir senha e abrir passagens secretas físicas após a solução correta. Nenhuma passagem secreta é revelada automaticamente no mapa.

Quatro fantasmas residentes compartilham um rig translúcido azul/prata e comunicam-se exclusivamente por texto, sem voz ou áudio. Entre 21h e 22h ocorre a ronda noturna; o Coelho Temporus pode alertar o jogador. Consequências disciplinares devem ser proporcionais e considerar contexto, intenção, dano, reincidência e reparação. Descobertas e pistas só entram no diário/minimapa após confirmação pelo jogador.

## 16. Arcos narrativos oficiais — oito anos
1. **1º — O Mistério da Primeira Luz:** lanternas e medalhão revelam runas à noite. Lumen, Clarus, dez runas, Elowen e os fantasmas conduzem à entrada da Câmara e ao primeiro selo.
2. **2º — O Sinal das Estufas:** plantas raras murcham e criaturas escapam do reservatório durante o Festival das Casas e o Campeonato de Voo. A investigação combina Herbologia, Poções e Criaturas e libera o segundo selo.
3. **3º — O Duelo Sabotado:** a sabotagem no Grande Torneio de Duelos revela pacto antigo entre ex-alunos ligados a famílias da República Mágica. Magia, Runologia I e História sustentam a investigação e o terceiro selo.
4. **4º — A Cidade Submersa da Expedição:** ruínas de uma academia anterior à Aurora, criaturas desconhecidas, mapas apagados e relógio rúnico expõem um desastre omitido pela fundação oficial; quarto selo.
5. **5º — A Fórmula do Eclipse:** durante a Copa de Poções, um composto proibido desaparece e altera o clima do vale. Alianças e rivalidades entre as três casas ajudam a rastrear o financiamento externo; quinto selo.
6. **6º — O Tratado Quebrado:** no Desafio Interescolar, delegação estrangeira acusa o governo de ocultar relíquias na Câmara. Aparatação restrita e Magia Não Verbal introduzem diplomacia, espionagem e confiança internacional; sexto selo.
7. **7º — O Julgamento da Memória:** documentos do Subsolo e os quatro fantasmas contradizem a versão oficial do fundador. Eleição estudantil e audiência no Parlamento/Suprema Corte ameaçam a autonomia da Academia; provas coletadas alteram o testemunho final; sétimo selo.
8. **8º — O Último Selo e o Legado de Aurora:** o Desafio de Maestria abre o oitavo selo e revela o propósito da Primeira Luz. Casa, amizades, notas, ética mágica, especialização e postura política definem o destino da Academia, do mundo mágico e da formatura.

Cada arco anual deve conter investigação, aulas que ensinam as ferramentas necessárias, escolhas com consequências e resolução própria, mantendo mistérios maiores interligados. Os anos 4–8 aprofundam as consequências dos anteriores; não substituem a experiência completa do 1º Ano no primeiro lançamento.

## 17. Trilhas de especialização — 4º ao 8º ano
A partir do 4º ano, o estudante pode aprofundar uma trilha principal ou combinar duas em ritmo mais exigente. Trilhas são percursos de aprofundamento das matérias e eletivas existentes, não novas matérias obrigatórias nem aumento artificial de carga horária:
- **Guardião de Duelo & Estratégia:** Combate, Defesa, Duelo e Estratégia.
- **Alquimista & Botânico:** Poções, Alquimia, Herbologia e Cura.
- **Arquivista & Runólogo:** História, Runologia, Línguas Antigas e Pesquisa.
- **Naturalista & Explorador:** Criaturas, Voo, Cartografia e Sobrevivência.
- **Diplomata & Legislador Arcano:** Ética, Política, Direito e Etiqueta.

A trilha escolhida influencia projetos, mentores, desafios, oportunidades e finais, mas não bloqueia a conclusão das matérias centrais. A combinação de duas trilhas deve exigir planejamento e pode reduzir tempo disponível para atividades opcionais, sem punir escolhas narrativas.

## 18. Regras de produção e implementação
Este cânone pode ser representado em Markdown e JSON leve neste lote. Não criar modelos 3D no lote documental, áudio de ação, música, vozes, CDN, dependências pagas ou novos serviços. A Câmara, fantasmas, cozinha, galeria e demais espaços entram no planejamento e no inventário de mundo, mas a implementação 3D continua limitada ao Vertical Slice do 1º Ano até aprovação explícita de expansão. Música, fantasmas, efeitos individuais e interfaces permanecem silenciosos. A exceção global de ambiente contextual não modifica o conteúdo narrativo.


## 19. Magias restritas, defesas, antagonista e Temporus

### Acervo dos Selos Partidos
O **Acervo dos Selos Partidos** é uma seção muito antiga e proibida no **6º andar da Biblioteca**. Seu acesso é protegido por autorização, camadas de contenção e rastros de intrusão. Os vestígios e pistas do local estão ligados ao Guardião da Biblioteca/Arquivo. Os tomos das cinco Magias Restritas não podem ser acessados livremente.

### As cinco Magias Restritas e suas defesas
- **Umbra Mentis:** manipulação/invasão mental. Defesa: **Speculum Mentis**, proteção da autonomia mental, detecção de intrusão e quebra do efeito.
- **Frango Nexus:** ruptura de vínculos e selos mágicos. Defesa: **Nodus Restituo**, estabilização e recomposição de vínculos/selos.
- **Haurio Lux:** dreno de luz/energia arcana. Defesa: **Lux Refugium**, contenção, proteção da fonte e restauração gradual.
- **Vinculum Vocis:** silenciamento/subjugação da voz e vontade. Defesa: **Vox Libera**, quebra da coerção e restituição da autonomia.
- **Scindo Mora:** fratura/corrupção temporal proibida. Defesa: **Ordo Temporis**, contenção da fratura e ancoragem causal sem reescrever eventos.

Para **cada tomo**, o jogador escolhe obrigatoriamente: (a) aprender o feitiço, assumindo consequências em ética mágica, confiança dos NPCs e finais; (b) estudar apenas sua defesa/contrafeitiço; ou (c) recusar o uso e ajudar a selar o tomo. Não há aprendizagem automática. A escolha é livre e individual para cada tomo; é possível concluir o jogo sem aprender nenhuma magia restrita. As defesas priorizam proteção, quebra segura de efeitos e prevenção.

### Severin Duskhollow
**Severin Duskhollow**, ex-prodígio e arquivista ligado a correntes políticas da República Mágica, é o antagonista central conectado ao Acervo, às sabotagens e ao uso indevido das cinco Magias Restritas. Pistas progressivas surgem do 3º ao 8º ano: sabotagem, documentos e mapas adulterados, financiamento externo, evidências internacionais, confirmação pelos quatro fantasmas e confronto/julgamento. Sua identidade não é revelada no Vertical Slice do 1º Ano.

### Temporus — exceção ética absoluta
**Temporus** é uma magia temporal suprema, extremamente avançada, capaz de manipular o tempo conforme a vontade do conjurador. Regra rígida: **o diretor Aldren Valemont a ensina exclusivamente ao NPC no momento crítico exato, apenas para evitar mortes iminentes**. O jogador nunca aprende Temporus. Seu custo inclui exaustão arcana extrema e dano temporal residual, com risco de perda irreversível; é uma única intervenção estritamente necessária. Não pode ser trivializada para conveniência, repetição de eventos ou solução retroativa. É o contraponto ético direto a Scindo Mora.


## 20. Castelo vivo e expansível (ordem canônica)

O castelo é um mundo persistente que se expande do 1º ao 8º ano. Andares, alas, torres, subsolo, jardins, estufas, comunais, Câmara da Primeira Luz, Cozinha Central, Galeria da Taça e áreas secretas existem no cânone, mas entram em jogo progressivamente.

A abertura de qualquer área exige ao menos uma condição demonstrável: domínio de aula, selo conquistado, arco narrativo, descoberta, permissão institucional ou escolha com consequência. O calendário isolado nunca é condição suficiente. Uma ala fechada deve permanecer visível como porta/portão selado, com cadeado rúnico e pista do pré-requisito; bloqueios por parede invisível sem explicação são proibidos.

Toda área aberta precisa ter função jogável: aula, treino, segredo, serviço, clube, evento, missão, criatura, planta, relíquia ou descanso. O mapa/minimapa só registra a área depois de descoberta e mostra andar, objetivo e pontos de interesse já vistos. Segredos não são revelados automaticamente.

A primeira abertura de cada ala recebe uma cutscene visual curta, silenciosa e pulável: tremor leve de câmera, poeira, runas em sequência, cadeado/selo girando e abrindo, luz pela fresta, portas abrindo, névoa/luz interna, nome da ala, registro no diário e na aba Hoje. Deve respeitar redução de movimento, restaurar input/câmera/D-pad/colisão, salvar o desbloqueio e não repetir a cerimônia em revisitas.

**Regra sonora global — exceção restrita de 29/12/2026 às 05:20:** nenhuma cutscene, instrumento, Música Arcana, fantasma, personagem, interface, ação ou objeto pode produzir música, voz, dublagem, narração ou SFX individuais (inclusive passos e feitiços). Gabriel autorizou somente ambiência contextual original, opcional por área, com controle separado de ativação/mudo/volume. O padrão é silêncio até gesto explícito, 30% de volume inicial, um contexto sonoro local e até seis fontes durante transições, sem arquivos de mídia externa, CDN, custo ou efeito no salvamento. API sonora é exclusiva de `pilot/src/ambient-engine.js`; todas as demais áreas do código continuam sem APIs de áudio. Falha ou aba oculta mantém silêncio. Ver [LOTE7_AMBIENT.md](LOTE7_AMBIENT.md).

A lista das 41 áreas acadêmicas e os 14 espaços especiais é mantida em `pilot/data/world.json`. A ordem, pré-requisitos, função jogável, NPCs/objetos, cutscene, estimativa de GLB e risco de performance ficam no plano oficial `docs/CASTELO_VIVO_EXPANSIVEL.md`. Os orçamentos são estimativas de planejamento, não assets já medidos.

## 21. Produção por vertical slices

A produção começa pela estabilização do Pátio e pelo primeiro ano. Não é permitido modelar 41 áreas, 229 NPCs ou oito anos simultaneamente. Cada nova área deve ser carregada modularmente e sob demanda, com AO baked quando possível, poucas luzes dinâmicas, partículas limitadas e orçamento de geometria/draw calls/texturas.

Cada área só é considerada pronta com CI verde no commit exato, WebKit D-pad quatro direções e fallback touch, WASD/setas, colisões, autosave/restauração, safe-area, cutscene testada e pulável, minimapa atualizado, captura antes/depois e FPS/memória medidos. É obrigatório teste físico em iPhone Safari e Intel UHD 620; quando indisponível, registrar **NÃO MEDIDO**. SwiftShader/headless não substitui hardware real.

A qualidade visual não pode regredir. Se uma área reduzir qualidade, FPS, memória, acessibilidade ou estabilidade, seu commit deve ser revertido. Mantêm-se R$0, ausência de CDN em runtime, ausência de `EXT_meshopt_compression`, Pátio GLB abaixo de 3 MB e protagonista abaixo de 1,5 MB.

O branch de trabalho exclusivo continua `rebuild/blender-babylon-pilot`. Nunca alterar `main`, produção, secrets ou Deploy Hook. Auto-Deploy permanece desligado. Preview só pode ser atualizado após CI verde e confirmação explícita do usuário.


## 22. Sistemas do 1º ano e exclusões obrigatórias
O escopo autorizado inclui eventos jogáveis; conquistas com títulos; Taça das Casas com pontos, placares e histórico; moral/disciplina em quatro níveis; amizade, rivalidade e confiança com consequências; alas expansíveis com cutscene silenciosa, pulável e compatível com movimento reduzido; passagens secretas por retratos e senha textual; Coelho Temporus como único pet funcional; uniforme escolar único com cor da casa; receitas exclusivamente de Poções; bestiário/herbário como recursos acadêmicos de consulta, estudo e catalogação; sem atividades práticas de plantio, cultivo ou colheita; quadro de avisos; diário de descobertas; e New Game+ com grimório cumulativo.

São proibidos: skins, pesca, culinária, xadrez, fotografia/modo foto, jardinagem, decoração, colecionáveis pesados, uniformes extras, outros pets e pets sem função. Não reinterpretar esses itens como cosméticos, minijogos ou conteúdo opcional.

A implementação ocorre um sistema por vez, começando pelo 1º ano. Todos os recursos ainda não codificados e testados devem permanecer identificados como **NÃO IMPLEMENTADO**. Zero música, vozes, dublagem, narração e SFX individuais; apenas a ambiência contextual opcional expressamente autorizada, R$ 0, sem CDN externa, sem EXT_meshopt_compression, sem regressão gráfica e com FPS medido são requisitos permanentes. WebKit deve validar quatro direções e fallback; iPhone Safari físico e Intel UHD 620 exigem medições reais, nunca inferidas por SwiftShader. Somente a branch `rebuild/blender-babylon-pilot` pode receber commits. Preview exige CI verde no SHA exato e confirmação explícita; produção, main, secrets e Deploy Hook permanecem intocados.
