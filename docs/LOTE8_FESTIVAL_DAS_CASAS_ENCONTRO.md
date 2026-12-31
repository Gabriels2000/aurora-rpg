# Festival das Casas, encontro social do Ano 1
**Recorte funcional, não implementação integral da festividade.** O calendário canônico já indica Festival das Casas na semana 8. O encontro opcional acontece no Grande Salão durante almoço (bloco 5) ou jantar (bloco 10), sem tempo real. Os demais ritos, competição, premiação e eventos do calendário continuam planejados. Os dois eventos narrativos existentes de ingresso/Primeira Luz permanecem intactos. Nenhum dos 60 IDs de missões ou 280 IDs de aulas foi criado ou alterado.

## Experiência
- A agenda e o painel de eventos avisam o período interno aplicável; o objetivo principal não é sobrescrito.
- Três alunos de primeiro ano do cadastro original, Dorela Ferraluz (Aurora), Cassian Alvar (Brumafria) e Lyra Monteverde (Raizalta), passam a ocupar pontos físicos distintos e verificados no Grande Salão, somente em refeições da semana 8.
- Cada representante oferece diálogo contextual com uma decisão de cooperação ou rivalidade, ou a opção de conversar depois. Não é quiz nem aula, não há poder, XP, título, moeda, pontuação de casa ou recompensa automática por comparecer.
- A decisão única por pessoa é armazenada no registro narrativo `houseFestival`. A cooperação produz +10 no vínculo derivado; a rivalidade gera 1 tensão derivada, sem editar o balanço de relacionamento. Os colegas lembram a decisão em conversas posteriores; o grimório conserva a memória. Ausência não pune e o progresso principal não depende do encontro.
- A ação requer personagem realmente presente na rota do encontro, matrícula, contato conhecido, período próprio, alcance e linha desimpedida; cada botão revalida o personagem/posição atuais. Importação não aceita recibo anterior/posterior ao evento, pessoa duplicada, identidade desconhecida, escolha forjada ou contato inexistente.

## Técnica e prova
- Reutiliza malha, roupa de casa, movimentos corporais de conversa e orçamento da população existente (máx. 8 NPCs ativos); sem luz, áudio ou dependência nova. As rotas antigas ficam intocadas; o motor reserva os três estudantes somente no encontro e não duplica identidades.
- `src/house-festival.js`, `src/house-festival-ui.js`: motor e UI. `school-population.js`: rotas e agenda reais. `narrative-engine.js`: coerência, memória, salvamento/consulta. `main.js`: interação e avisos.
- `test-house-festival.mjs`: 672 transições válidas do calendário, três NPCs realmente instanciados no NullEngine e engajados nos seus pontos, 3 respostas reais do harness DOM, escolha repetida/rejeições, memória persistente após semana 8, importação/exportação lógica, sem lições adquiridas. Testes existentes de calendário, população, social e cânone também precisam passar no candidato integrado.
- **Não medido:** teste Chromium/WebKit de toque real, FPS físico, imagem de produção. Não apresentar essa fatia como aprovação visual, festival integral ou deploy.
