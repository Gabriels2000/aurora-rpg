# Ano 2 — dois pontos de observação visuais nos Jardins

Esta fatia não altera currículo, narrativa, permissões, saves, fauna, planta canônica, recompensas ou ação física. **Não é prova de fuga, doença, ataque, sabotagem, espécie, autoria ou causa.** Apenas permite observar duas anomalias visuais, cuja interpretação pertence à investigação já controlada pelo runtime.

- Estufa 3 · Coleções (17,65; −3,64): vaso suspenso sobre a bancada preexistente, em área de observação segura. Haste arqueada, cinco folhas murchas dobradas, cinco pétalas descaídas e pontas de coloração reduzida. O vegetal não recebe nome ou habilidade. Estrutura estreita, presa à linha estrutural do telhado; não substitui nenhum modelo ou atividade do Ano 1.
- Reserva · Bosque das Copas (−23,85; −37,65): quatro pequenas marcas irregulares e descontínuas de superfície, perto do herbário. Sem pegadas, garras, setas ou padrão de marcha identificável. Não são objetos de inventário.
- Aproximações existentes e livres segundo gardenBlocked: (16,5; −3,64) e (−24; −37,4).
- Duas malhas fundidas estáticas, 540 + 72 = 612 triângulos; no máximo **uma** adicional ativa à distância de 7 m. Um material opaco comum; zero luzes, colisores, física e partículas. Pode reutilizar a textura mineral procedural existente de Jardins sem textura adicional; fallback local 128² ≈ 0,083 MiB com mipmaps. Não é necessário registrar observador/animador de frame.
- Unidade NullEngine: render em ambos os pontos, coordenadas/áreas legítimas, visibilidade falsa no início, somente ativa quando a flag booleana autorizada **e** Jardins ativo, culling por distância, desativa ao trocar setor, encerra e limpa material/textura própria. Não é ensaio SwiftShader/iPhone ou avaliação visual de gameplay.

## Mount (integração pelo proprietário do runtime, não por esse módulo)

    import { createYear2GardenInvestigationArt } from "./year2-investigation-art.js";

    // Quando cria a instância real do setor; texture é opcional, use apenas
    // a mesma pátina de jardim carregada nessa cena e ainda disponível.
    const year2ClueArt = createYear2GardenInvestigationArt(scene, garden.root, {
      texture: existingGardenPatina
    });

    // Na atualização já existente. A flag deve vir APENAS das
    // regras canônicas e registros validados da investigação Ano 2.
    year2ClueArt.update(player.position, {
      gardenActive: gardenActive === true,
      investigationActive: validatedYear2InvestigationActive === true
    });

    // No lifecycle de saída, reinício ou descarte já adotado nos Jardins:
    year2ClueArt.update(null, {});
    year2ClueArt.dispose(); // antes de descartar a textura compartilhada

O módulo nasce inativo, não modifica nenhum ator nem oferece botão. Uma interação/pista real deve continuar a exigir o mecanismo autoritativo do Ano 2. Não use a mera presença da malha para aprovar missão.

**Comprovação após integrar:** capturar a bancada real e o solo em terceira pessoa e clássica em 1920×1080 nativo, incluindo ausência no Ano 1 e a desativação após encerrar investigação, movimento real e orçamento total. Não houve Chromium nessa fatia, nem build/push/deploy. Sem custo adicional.

Integração no runtime: a instância real dos Jardins expõe a pátina existente, monta a camada somente após o compromisso e orientação de Lysandra, limita a um modelo próximo por vez e descarta antes do material compartilhado. A flag deriva do registro coerente de abertura; nenhuma alocação adicional no Ano 1. A alteração botânica e as marcas agora são referências visuais na observação, sem atribuir espécie ou causa. Testes do módulo, pátina original e integração narrativa passaram localmente. Capturas/runtime real ainda pendentes.
