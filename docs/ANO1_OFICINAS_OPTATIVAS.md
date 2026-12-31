# Ano 1 — oficinas introdutórias (fora da grade oficial)

O catálogo de 20 optativas adicionais não atribui automaticamente professor nem ano. Nenhuma matrícula, nota, crédito acadêmico, feitiço, professor, cadeira ou autorização nova foi criada. A Escala Mística continua restrita ao Ano 8.

- **Navegação e Orientação (extra_12):** revisão independente, presencial e voluntária na Orientação Acadêmica já autorizada, após Astronomia 01 e orientação de circulação efetivamente registradas. Duas mesas de mapa existentes; o aluno lê a referência do corredor, desloca-se fisicamente à segunda mesa e escolhe retorno autorizado. Resposta errada oferece explicação sem progresso. A nota de campo única é derivada do registro opcional validado no salvamento Aurora.1. Não conta nas 280 aulas ou 60 missões.
- **Primeiros Socorros Mágicos (extra_19):** existe a atividade opcional de Enfermaria "O cuidado da Primeira Luz", com Ivena Salgueiral e Noemi Alvarenga, supervisão do simulacro fictício e Custodia Minor legitimamente aprendida. Não se atribui nova docência, matrícula ou curso oficial; a respectiva nota de campo já existe. Nenhum atendimento real, alteração de HP ou magia clínica.
- Escrita/Pintura Encantada: catálogo existente, sem atribuição anual/docente estabelecida; nenhuma oferta curricular adicional neste lote.

Testes: `node test-elective-navigation.mjs` valida as mesas físicas do plano real, posição, colisão, ordem, requisito, erros, idempotência, nota e importação portátil. `node test-elective-navigation-browser.mjs` é o harness de toque com pré-requisito construído pelo motor de aula real, travessia física entre mesas, persistência/recarregamento e exportação. Execução do navegador depende da fila serial de validação; não afirmar PASS antes da execução.
