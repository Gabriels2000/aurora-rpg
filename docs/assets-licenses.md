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

ZzFX e qualquer áudio de ações, personagem, diálogo ou música permanecem proibidos. Exceção expressa do Lote 7: ambiente contextual original, opcional, exclusivamente em pilot/src/ambient-engine.js; sem faixas, mídia externa ou compras. Effekseer, Phaser, Spritefusion, 8bitcn, Colyseus e Poki não são incorporados. Partículas continuam no ParticleSystem nativo do Babylon.js.

## Revisão Lote 7 — 2026-12-29

Consulte [auditoria completa](LOTE7_ASSET_AUDIT.md) e [manifesto de origens e hashes](assets-manifest.json). A fonte individual de cada imagem foi verificada na página oficial do Poly Haven; o manifesto registra os autores (Rob Tuytel; Dario Barresi e Dimitrios Savva; Rico Cilliers), arquivo, modificações, licença CC0-1.0 e setores de uso. As datas históricas exatas de obtenção não foram registradas, portanto não foram inventadas.

A API Poly Haven tornou-se gratuita também para uso comercial em 18/07/2026, com regras de User-Agent/crédito no serviço ao vivo; o jogo continua sem requisições ao provedor. O script de obtenção existente só é usado na autoria. O manifesto não concede licença nova aos assets autorais Aurora.

Nenhum arquivo novo de Kenney, Quaternius, ambientCG, ShareTextures, OpenGameArt, Blendkit/BlenderKit ou Poly Pizza foi incorporado por esta auditoria. Atenção especial: QAL Quaternius atual e os termos "Custom CC0" de ShareTextures não devem ser tratados como CC0 irrestrita, e cada licença de Poly Pizza/Blendkit/OGA deve ser verificada individualmente. A rota R$0 continua com assets locais/procedurais.

Para a distribuição da engine, executar o gerador local de avisos em pilot/scripts/write-third-party-notices.mjs antes de Vite se integrado ao pipeline. Ele usa textos LICENSE/NOTICE da versão realmente instalada, sem rede. Não substitui a auditoria das licenças de assets.

### Ilustrações originais da interface (30/12/2026)
Dezesseis medalhões/still lifes renderizados a partir de geometria original no Blender local (script em `pilot/scripts/render-academic-ui-art.py`), compactados por Pillow. Uso autorizado no projeto Aurora RPG; nenhuma dependência externa ou arte de franquia. Os cartões do Atlas são maquetes simbólicas, não fotografias nem plantas dos recintos. Manifesto de hashes e tamanho real: `docs/ui-art-original.json`. Nenhuma miniatura de sala antiga foi inserida como se pertencesse ao candidato atual.
