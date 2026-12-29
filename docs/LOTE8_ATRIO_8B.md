# Lote 8B — Grande Átrio: primeira fatia geométrica

**Status:** implementação original modular + unit/resource PASS; integração no hall e captura real pendentes de revisão do integrador. Não publicado. Arquitetura vertical de oito níveis representada; não oito níveis fisicamente navegáveis.

## Escopo e contrato preservado

O térreo e as duas escadas físicas existentes continuam nos mesmos X/Z, treze degraus de 0,22 m, altura final 2,86 m, centros X ±7,7 m, patamar Z −55,35 m. `grandStairHeight`, `grandStairLandingAvailable`, `grandStairReturn` e o gate de matrícula permanecem intactos. O jogador já sobe e desce nestes trajetos; no patamar, a interação autorizada carrega o setor acadêmico 2. A nova estrutura não concede permissão nem contém NPCs, interações, obstáculos ou saves novos.

`lote8-atrium.js`: oito cotas 0 / 2,86 / 6,12 / 9,48 / 12,84 / 16,20 / 19,56 / 22,92 m, cornija superior a 26,43 m. Segmentos de balcão na cota 2,86 m sem invadir nenhuma das escadas, guarda-corpos de ferro/madeira/latão, corbels presos à alvenaria existente, galerias superiores com lajes apoiadas e molduras, arcarias, vitrais de cor própria com emissão suave sem luz real, estandartes da Primeira Luz, pilares contínuos. Lajes e partes superiores são **cenográficas**; não simulam acesso novo. A arquitetura é uma primeira versão 3D real, não reprodução idêntica da imagem artística recebida e não deve ser apresentada como uma jornada completa por oito níveis.

A geometria está restrita ao terminus norte. Variações próximas e distantes usam cores de vértices e apenas dois materiais. Atrium oculto fora da zona, ou quando a rotação da câmera colocaria a estrutura na frente do jogador. Duas malhas agrupadas são ativadas por vez. Sem novas texturas/CDN/áudio/luzes físicas. A versão distante tem menor detalhe geométrico; ambas residentes apenas durante carga lazy já existente do hall. Sem física rígida, sem alteração do mapa ou do save. A geometria de baixo nível apoia-se na parede existente, sem adicionar sólido ao espaço navegável.

## Integração mínima sugerida ao integrador (não aplicada por este agente)

Em `pilot/src/reception.js`:
```js
import {mountLote8Atrium} from './lote8-atrium.js';
```
Após `const portraitPassage=mountPortraitPassage(…)` e antes do `let disposed=false,sealLit=false`:
```js
  const atrium=mountLote8Atrium(scene,root);
```
Retornar `atrium` junto a `root,doors,portraitPassage` para inspeção. No início de `updateView(position,camera)`, após `if(disposed)return`, chamar `atrium.updateView(position,camera)`. Em `dispose()`, antes de `root.dispose(...)`, chamar `atrium.dispose()`. Não modificar `blocked`, `plan`, atores ou `GRAND_STAIR`.

A panorâmica existente poderia mostrar altura completa sem deslocar protagonista nem liberar setores: permitir `panoramaAvailable()` em hall **somente na zona do átrio** (`hall.atrium.snapshot().state !== 'hidden'`, ou condição de previsão por posição), reutilizar pausa/restore de câmera do panorama existente, definir `ATRIUM_OVERVIEW` (target 0,12.6,-54.6; alpha π/2−.17; beta 1.23; halfH=max(16,15.3/aspect)), manter saída por Escape/botão, ajustar legenda para "Grande Átrio · visão arquitetônica" e restaurar câmera exata ao fechar. Este gancho precisa de aprovação/regressão da integração e não é apresentado como implementado. Vista em retrato ficará mais distante pela largura; paisagem é melhor para prova geral.

## Evidência local

`node pilot/test-lote8-atrium.mjs`: Babylon NullEngine, oito cotas, duas landings, trajetos de subida contínua amostrados 2,5 cm, colisões laterais, gate validado, recuperação exata de altura a partir de X/Z legado, segmentos de balcão fora dos footprints de ambas as escadas, 4 malhas totais/2 ativas, vertex colors, bounding boxes, sem picking/colisão/luzes/texturas, LOD e descarte em 2 ciclos. **PASS**. `node pilot/test-grand-staircase.mjs`: **PASS** legado. O teste verifica geometria/recursos, não FPS nem navegação em browser.

| Métrica | Próximo | Distante |
|---|---:|---:|
| Triângulos adicionais | 15.216 | 10.992 |
| Batches ativos | 2 | 2 |
| Batches residentes (ambos) | 4 | 4 |
| Luzes/texturas adicionais | 0 | 0 |
| Material compartilhado | 2 | 2 |
| Buffers de vértices/índices (ambos, estimativa conservadora) | 2,67 MiB | 2,67 MiB |
| Malhas/materiais/nós/tex/luzes após descarte 2× | baseline exato | baseline exato |

Gates globais 150 draws/3 luzes/105 MiB ainda exigem medição do hall integrado. Sem alegação de FPS em iPhone/iPad, comparação visual real pendente, sem fotos de referência convertidas em assets.

## Próxima etapa obrigatória

Capturas reais pareadas do mesmo hotfix/candidato: approach (X0,Z−45), ambas escadas (X±7,7,Z−52 e −55,35), panorama y12,6, rotação 90/180°/retorno, verificar avatar e treads visíveis. Browser gameplay sem teleporte durante percurso: subir/parar/retornar/colisão e gate, salvar/restaurar no patamar, entrada/retorno autorizado. Medir batches, frames/software e memória em cena real. Depois, decidir extensão de galeria física com schema versionado de piso/altura + testes de saves/rotas/locks; não sobrepor trajetos X/Z de pisos diferentes no atual formato de save sem migrar com cuidado. Arte adicional: conectar galerias laterais, melhorar material/pedra e ornamento, revisão de silhueta e enquadramento. Não liberar futuro Ano 2–8 por construção cenográfica.
