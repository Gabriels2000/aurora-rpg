# Muse — build e deploy manual do VIS-019 no Preview

Gabriel solicita que você faça o build e publique o candidato conjunto do Dot e do Codex exclusivamente no Render Preview quando os critérios de aprovação forem atendidos.

- Repositório Gabriels2000/aurora-rpg, branch work/aurora-lote8-codex-visual.
- Use o commit exato 955f44737a429be573c0277a7fd5daac9efe6549, incluindo os ancestrais 5b32343 e 856d906. O commit posterior de documentação e ZIP não substitui esse SHA.
- Consulte primeiro https://github.com/Gabriels2000/aurora-rpg/actions/runs/52778223400 e confirme o head_sha. Não duplique uma execução ativa. Reproduza o build pelo procedimento oficial em pilot, com o SHA no BUILD. O ZIP local serve para revisão.
- Exija CI completo verde e aprovação registrada do Dot e de Gabriel para este candidato. Verifique em particular os seis testes de navegador que falharam na base do Dot, os saves, a PWA offline, as duas câmeras, a progressão e os gates originais. Execute também node test-creature-art.mjs e os testes dos quatro encontros e do livro. As cinco espécies GLB adicionais são estudos animados sem lógica nova de encontro.
- Se algo faltar, mantenha o Preview anterior e informe o bloqueio e a evidência. Nenhum gate pode ser reduzido. Um SHA corrigido requer nova validação e aprovação.
- Confirme aurora-rpg-preview, auto-deploy desligado, custo adicional zero e registre o último deploy saudável. Faça um único deploy manual do SHA aprovado. Se o Render não aceitar o SHA, pare e informe. Não mexa em produção, main, branches do Dot, plano, secrets, hooks ou configuração de deploy.
- Confira https://aurora-rpg-preview.onrender.com e BUILD 955f44737a42 em sessão limpa e com cache anterior. Confira entrada, movimento, aulas, inventário e retorno de save. Em regressão, restaure o Preview saudável. Informe URL, SHA, execução de CI, ID do deploy e resultado.
