# Aurora RPG — piloto Babylon.js

Este diretório é um laboratório independente. Ele não substitui o site principal e não está conectado ao deploy do Render.

## Requisitos

- Node.js 20 ou superior recomendado.
- Navegador com WebGL 2.
- Para o PC de referência (i5 8ª geração / 8 GB RAM), fechar ferramentas pesadas durante o teste.

## Executar localmente

A partir desta pasta:

```bash
npm install
npm run dev
```

Abra a URL local informada pelo Vite. Para validar o pacote de produção:

```bash
npm run build
npm run preview
```

## Controles

- WASD ou setas: mover.
- No celular: setas táteis na tela.
- O progresso de posição é salvo no armazenamento local do navegador.

## Estado honesto

Esta primeira cena é um **blockout técnico**, não arte final. Ela verifica a inicialização do Babylon.js, projeção ortográfica, câmera seguindo o jogador, entrada por teclado/toque, renderização, indicador de FPS e persistência local simples.

Ainda faltam: validar as colisões em execução real, interação com NPCs, rig/GLB do Blender, animações finais, materiais/texturas de produção, otimização medida no PC Intel UHD 620 e Safari iOS, acessibilidade, carregamento por área e testes automatizados. Não declarar compatibilidade nem qualidade final antes desses testes.
