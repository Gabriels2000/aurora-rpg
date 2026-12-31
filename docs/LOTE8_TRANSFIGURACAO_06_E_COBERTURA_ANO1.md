# Ano 1: Transfiguração 06 — mudança de propriedade visual

Base exata: `53f1352009f8e9270a248b0a20067706d8312961`. Trabalho isolado; R$0, recursos locais, sem publicação.

## Entrega real
- Integração do ID canônico `y1_transfiguracao_06`, professora Eveline Thorne, oito etapas, pré-requisito 05. O caderno permanece somente para consulta, de acordo com o motor de presença existente.
- A aula inclui traçado original com guia e repetição sem guia; o avaliador rejeita tentativa de substituí-lo por clique e traço incorreto. A etapa física só fica disponível após ambas as práticas e o registro da instrução.
- Em Sala de Demonstrações, leitura da ficha, inspeção de A, comparação com tecido C (verde-petróleo), alteração autorizada de A, conferência de estabilidade, restauração da tonalidade natural e registro. A madeira mantém geometria, posição e matéria; B e C são preservadas. O pigmento muda gradualmente no mesmo buffer de vértices; mantém o efeito vetorial do modelo existente, sem brilho externo ou nova luz.
- Requer posição, visibilidade, setor, matrícula e orientação. O exercício não libera outros feitiços, salas, recompensas ou anos. A aula não pode terminar sem a prática e a resposta final. O save registra passos; o estado visual é derivado deles ao recarregar. Saves legítimos anteriores com quatro/cinco exercícios continuam válidos. Tentativa adulterada de completar a aula 06 sem prática é rejeitada e a recuperação local mantém as cinco práticas anteriores verificadas.

## Evidência local
Testes de unidade e NullEngine: `test-transfiguration-practice` (32 ações antigas e 7 novas; traçados reais no avaliador, erro/recuperação, pigmento intermediário/final/restaurado, invariância de forma, alvo alheio intacto, importação adulterada rejeitada); `test-lessons`, `test-year1-coverage`, `test-lesson-gesture`, `test-lesson-assessment`, `test-journey-integrity`, `test-teaching-presence`, `test-lote8-refined-vfx`. Setor de Magia: 11 lotes estáticos, 21.786 triângulos no teste, sem novas malhas/materiais/luzes/texturas por esta aula. Não é medição de FPS físico.

Harness browser atualizado para entrada na aula via docente (teste avança por ações visíveis), e opção `AURORA_TRANSFIG_SIXTH_ONLY=1` com cinco aulas anteriores geradas via motor em checkpoint estrutural declarado. Demonstrações das fases da pigmentação, abordagem docente, retorno à bancada, recarga e exportação. **Ainda não executado** neste recorte: navegador real, demonstração cinematográfica docente específica da nova aula, iPhone e Android físicos. Não contabilizar como validação física completa.

## Cobertura do Ano 1 – não confundir roteiro com gameplay verificado

| Disciplina | Roteiros runtime antes / depois | Catálogo anual |
|---|---:|---:|
| Magia | 15 / 15 | 28 |
| Poções | 14 / 14 | 28 |
| Transfiguração | 5 / 6 | 28 |
| História da Magia | 14 / 14 | 28 |
| Herbologia | 14 / 14 | 28 |
| Defesa Contra as Artes Místicas | 10 / 10 | 28 |
| Astronomia | 8 / 8 | 28 |
| Música Arcana | 5 / 5 | 28 |
| Introdução às Criaturas | 8 / 8 | 28 |
| Caligrafia Rúnica | 11 / 11 | 28 |
| Total | 104 / 105 | 280 |

Fonte de contagem: `LESSONS` e `data/year1/lessons.json` (seis obrigatórias e quatro eletivas). O catálogo posterior do projeto especifica 28 aulas por disciplina, 280 no ano; não confundir com a estimativa original de 40 aulas. Exames separados: 2/20 mecanismos de semestre implementados, não todos aprovados. Campanha de 12 capítulos, 59/60 registros estruturados (35/36 principais + 24/24 opcionais), **não prova de 59 missões completas**. A etapa principal `y1_ch12_departure` está explicitamente planejada.

## Próximos passos até o Ano 2
1. Examinar o novo exercício 06 em navegador no candidato integrado e validar presença, toque, save e capturas; não confundir checkpoint de teste com percurso completo.
2. Transfiguração 07: introduzir papel real e deformação reversível própria; 08–14: objetos específicos, proporções, retorno, falhas e gesto. Não reclassificar os moldes existentes como todos os novos conteúdos.
3. Completar primeiro semestre de cada disciplina, particularmente Transfiguração, Música, Astronomia, Criaturas, Defesa e Runas. Implementar provas físicas contextualizadas correspondentes com recuperação e nota, sem cobrar matérias ainda indisponíveis.
4. Completar os restantes 175 roteiros de aula (priorizando prática real), provas dos dois semestres, e validar permissões e salvamento de cada ação.
5. Validar todas as missões obrigatórias já estruturadas por caminho legítimo da chegada até o relatório, sem seeds de teste para conceder domínio. Só estruturar o encerramento definitivo após satisfazer todos os requisitos acadêmicos, narrativos e de exames. O exame atual de fundamentos do capítulo 12 é parcial.
6. Implementar e provar a transição do Ano 1 para o Ano 2 apenas após ato de encerramento legítimo, conservando amistades, escolhas, competências, relíquias, autorizações e save. As áreas de ano futuro permanecem fechadas pela regra existente; não inventar uma promoção automática nem reescrever IDs.
