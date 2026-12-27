# Aurora RPG — protocolo de animação 3D biomecânica

**Status:** requisito obrigatório para qualquer animação de personagem.  
**Escopo:** locomoção, idle, corrida, salto, aterrissagem, combate, gestos, interação e animações em loop.  
**Princípio:** nenhuma geração cara ou em lote antes de validar um movimento-base.

## 1. Portão de pesquisa biomecânica

Antes de criar keyframes:
- Identificar o movimento real equivalente e pesquisar referências biomecânicas confiáveis.
- Descrever fases do ciclo (contato, apoio, meio-apoio, propulsão, balanço/recuperação).
- Definir quais partes do corpo lideram e quais seguem.
- Registrar diferenças entre caminhada, corrida, corrida cansada, furtividade, mancar, carregar peso etc.
- Não tratar uma única marcha como solução universal para todos os personagens.

## 2. Folha de parâmetros por movimento

Cada animação deve ter uma ficha versionada, com valores explícitos:
- duração do ciclo e cadência;
- velocidade pretendida e comprimento da passada;
- largura da base de apoio e altura de elevação dos pés;
- inclinação/rotação do tronco;
- deslocamento vertical e lateral do centro de massa;
- amplitude de braços e pernas;
- fase de contato e duração do apoio;
- antecipação, ação principal e recuperação.

Os valores devem ser coerentes com a velocidade e o estilo do personagem. Não copiar valores arbitrários entre caminhada e corrida.

## 3. Limites anatômicos e rig

- Definir limites por articulação no espaço local do rig, respeitando a orientação dos ossos.
- Validar flexão/extensão de cotovelo e joelho, rotação de ombro/quadril, desvio e flexão do punho, tornozelo e coluna.
- Evitar hiperextensão, torções abruptas, inversões de eixo e mudanças de escala dos ossos.
- Limites devem ser específicos ao rig e à ação; não usar um único limite global para todos os esqueletos.
- Mãos: validar orientação de palma, polegar, dedos e contato com objetos; mãos não podem ser aceitas apenas porque a silhueta geral parece correta.

## 4. Solução de movimento: IK + FK

- Usar IK nos membros inferiores durante o apoio para manter os pés ancorados ao chão.
- Usar FK/curvas de recuperação guiadas pelo quadril durante a fase de balanço.
- Fazer blend contínuo entre IK e FK, sem saltos na troca de solver.
- Ajustar o contato ao terreno; em escadas e rampas, os alvos de pé devem acompanhar a superfície.
- Validar que o pé não atravessa o piso e não desliza durante o apoio.

## 5. Coordenação corporal

- Aplicar contrarotação coordenada entre pelve e caixa torácica.
- Estabilizar a cabeça em relação ao horizonte/alvo, sem congelar artificialmente o pescoço.
- Propagar o movimento em cadeia: clavícula/ombro → cotovelo → punho → mão, com atrasos temporais pequenos e intencionais.
- Evitar movimento perfeitamente sincronizado de todas as articulações.
- Preservar transferência de peso, equilíbrio e centro de massa plausível.

## 6. Validação automatizada obrigatória

Cada clip deve passar por:
1. **Foot sliding:** medir deslocamento horizontal do pé durante a janela de apoio.
2. **Foot penetration/hover:** verificar interseção com o piso e distância excessiva do chão no contato.
3. **Joint pops:** medir variações angulares entre frames e detectar saltos acima do limite definido.
4. **Anatomia:** verificar limites articulares e transformações inválidas (NaN, escala degenerada, eixos invertidos).
5. **Loop seam:** comparar posição, rotação e velocidade de raízes/articulações no último e primeiro frame.
6. **Self-intersection:** detectar interpenetração relevante entre mãos, braços, tronco, pernas e cabeça.
7. **Root motion:** conferir deslocamento do personagem contra a velocidade/cadência configuradas.
8. **Visual review:** inspecionar frente, lado e costas, em velocidade normal e câmera lenta.

Os limiares numéricos devem ser calibrados por clip, rig, FPS e escala do mundo; não declarar aprovação usando limites inventados ou genéricos.

## 7. Portões de qualidade e orçamento

- Primeiro: um único ciclo de caminhada neutra, curto e representativo.
- Segundo: corrigir o ciclo e validar automaticamente + revisão visual.
- Terceiro: testar no rig final e no motor de jogo.
- Só então: gerar variações, outros personagens e lotes de animação.
- Se falhar, corrigir rig, parâmetros ou curvas antes de pedir nova geração.
- Não consumir créditos, serviços pagos ou cota externa. O pipeline deve permanecer R$0 e usar ferramentas locais/gratuitas já disponíveis.

## 8. Entregáveis por animação

Guardar junto de cada clip:
- ficha de biomecânica e parâmetros;
- referência pesquisada e notas de adaptação;
- rig/versão do esqueleto;
- curvas/keyframes e configurações IK/FK;
- relatório automatizado com métricas e resultado PASS/FAIL;
- capturas ou vídeo de revisão em múltiplos ângulos;
- versão aprovada e histórico das correções.

## 9. Regra de aprovação

**Não aprovar por aparência de um único frame.** A animação só passa quando o ciclo inteiro é natural, sem erros anatômicos relevantes, sem deslizamento visível, sem estalos, com transição/loop contínuo e resultado reproduzível no PC de referência e no perfil mobile.

A aprovação deste protocolo não significa que as animações já foram produzidas ou testadas. É a especificação que deve ser aplicada antes de produzi-las.
