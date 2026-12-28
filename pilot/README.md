# Aurora RPG — primeira vertical slice jogável

Este diretório é um laboratório independente. Não substitui o site principal e não está conectado ao deploy de produção do Render.

## Executar localmente

Requisitos: Node.js 20+, navegador com WebGL 2.

```bash
npm install
npm run dev
```

Abra a URL local informada pelo Vite. Para validar o pacote:

```bash
npm run build
npm run preview
npm run test:browser
```

Os modelos Blender são gerados pelo workflow do GitHub Actions e copiados para `pilot/public/assets` durante o build automatizado.

## Controles

- WASD ou setas: mover.
- E: interagir com o portal, Mestra Elowen e mural.
- 1: lançar Lume perto de uma das três lanternas, depois de aprender o feitiço.
- Escape ou botão Continuar: fechar diálogo.
- Celular: controles táteis de movimento e botão contextual de interação/Lume.

## Conteúdo desta fatia

1. Explorar o pátio e examinar o portal da Academia Aurora.
2. Conversar com Mestra Elowen.
3. Consultar o mural de avisos.
4. Voltar à professora e aprender Lume.
5. Acender três lanternas com o feitiço.
6. Participar da cerimônia e escolher entre Aurora, Brumafria e Raizalta.

A posição do personagem e o progresso da missão (etapa, feitiço aprendido, lanternas acesas e casa escolhida) são salvos localmente no navegador. Esse salvamento não sincroniza entre dispositivos nem substitui um sistema de conta/nuvem.

## Estado honesto e limites

Esta é uma **vertical slice inicial**, não o RPG completo de oito anos. O pátio e o protagonista já usam assets 3D exportados do Blender, mas a direção de arte ainda não é final. O personagem alterna os ciclos Idle e Walk conforme o deslocamento; o feitiço Lumen usa o clipe CastLume. A locomoção é controlada pelo jogo (não por root motion), com orientação suavizada e colisões verificadas pelo smoke test.

Já estão implementados nesta fatia: a sequência de chegada, as interações com portal/Elowen/mural, o aprendizado de Lumen, as três lanternas, a escolha entre as três casas, o minimapa do pátio, a aba Hoje com aulas/rotina e o salvamento local da jornada. Ainda faltam aulas interativas completas, provas jogáveis, inventário, combate, amizades, vila, demais áreas, progressão integral dos oito anos, arte final, auditoria de acessibilidade, carregamento por área e otimização medida em Intel UHD 620. O smoke test automatizado percorre a missão do primeiro ano e verifica o início/fim dos ciclos Walk e Idle durante o movimento, além de engine, orientação visual, câmera, persistência e interface móvel. CI automatizado não substitui testes em dispositivos físicos.

Nenhuma alteração foi feita em `main`, nenhum merge foi realizado e nenhum deploy de produção foi disparado.
