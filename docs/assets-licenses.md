# Aurora RPG — assets e licenças

## Texturas locais (Poly Haven, CC0)

As texturas CC0 são mantidas no repositório em WebP 1K e servidas localmente em `/assets/materials/`. O jogo não requisita Poly Haven/CDN em runtime. O AO baked dos GLBs do Blender não é substituído: estes albedos são ligados apenas aos materiais do kit modular procedural reutilizável.

| Arquivo | Origem | Uso |
|---|---|---|
| `slate-stone.webp` | [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) | ardósia/pedra escura |
| `moss-ground.webp` | [Forest Ground 01](https://polyhaven.com/a/forrest_ground_01) | solo orgânico, musgo e grama escura |
| `weathered-wood.webp` | [Weathered Planks](https://polyhaven.com/a/weathered_planks) | madeira envelhecida |
| `aged-brass.webp` | [Brass Pan 01](https://polyhaven.com/a/brass_pan_01) | mapa difuso de latão envelhecido reutilizado como albedo |

Poly Haven declara seus assets como CC0. A API pública é gratuita; o script de atualização usa User-Agent próprio. Créditos recomendados: “Texturas: Poly Haven (CC0)”. Consulte [licença](https://polyhaven.com/license) e [API/termos](https://polyhaven.com/our-api).

## Código de transição

`pilot/index.html` contém um fade CSS original, sem copiar shaders ou código de terceiros. Nenhum pacote ou shader externo é incorporado. A inspiração de referência é [gl-transitions](https://github.com/gl-transitions/gl-transitions), cujo repositório declara MIT; não há código dele copiado.

## Referências de design (não incorporadas)

- [Game UI Database](https://gameuidatabase.com/): referência visual para HUD e menus; nenhuma imagem/código copiado.
- [Watabou](https://watabou.github.io/): referência de composição para plantas 2D; nenhum gerador/código embutido.
- [Game Mechanic Explorer](https://gamemechanicexplorer.com/): referência conceitual para game feel; nenhuma implementação copiada.
- [Machinations](https://machinations.io/): referência conceitual para modelagem; nenhum código ou serviço usado.

## Exclusões

ZzFX e Web Audio API são proibidos pelo requisito de zero áudio. Effekseer, Phaser, Spritefusion, 8bitcn, Colyseus e Poki não são incorporados. Partículas continuam no ParticleSystem nativo do Babylon.js.
