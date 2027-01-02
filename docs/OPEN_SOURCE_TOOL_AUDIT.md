# Aurora RPG — auditoria de ferramentas open source

Data da triagem: 2026-12-27. Esta auditoria não significa que todos os projetos foram instalados, executados ou aprovados.

## Critérios
- Custo absoluto R$0: sem API paga, serviço hospedado pago, créditos, GPU alugada ou quota.
- Hardware de referência: Intel Core i5 8ª geração, 8 GB RAM, Intel UHD 620.
- Motor do piloto permanece Babylon.js; autoria 3D permanece Blender 4.2.9.
- Código aberto não garante licença comercial dos pesos, modelos ou assets.
- Não misturar plugins de motores diferentes no mesmo runtime.

## Aproveitamento imediato

| Projeto | Licença/custo observado | Decisão |
|---|---|---|
| Blender MCP (ahujasid) | MIT | Útil para automatizar Blender; candidato de autoria, com execução local controlada. |
| Blender Skills (EL4CTEO) | MIT | Workflow atual indica Blender 5.2 LTS/5.3; adaptar checklists, não instalar cegamente em Blender 4.2.9. |
| glTF Transform (donmccurdy) | MIT | Excelente candidato para inspecionar e otimizar GLB; testar em cópias e comparar rig/animação antes de adotar. |
| Rapier (dimforge) | Apache-2.0 | Física gratuita para browser; não substituir colisões atuais até provar benefício. |
| LDtk (deepnight) | MIT | Editor de níveis 2D; útil futuramente para interiores/mapas em grade, não prioridade do pátio 3D. |
| Playwright | Apache-2.0 | Já utilizado no CI para testar navegador, movimento e persistência; aproveitar sem instalar outro MCP. |
| FFmpeg | Código livre; licença depende das opções/build | Útil para vídeo/capturas locais, não necessário no runtime. |

## Gratuitos, mas inviáveis no hardware ou com ressalvas

| Projeto | Limitação | Decisão |
|---|---|---|
| Microsoft TRELLIS.2 | Código MIT, mas requisitos publicados: Linux, CUDA e GPU NVIDIA com ao menos 24 GB de memória. | Não executar no PC de referência. |
| Tencent Hunyuan3D-2 / 2.1 | Repositórios e pesos têm termos próprios; geração 3D pesada. | Não presumir uso comercial irrestrito; conferir licença da versão e dos pesos. |
| UniRig | Código MIT; inferência e pesos têm dependências/requisitos separados. | Pesquisa técnica; não rodar em lote no PC atual. |
| ComfyUI | Software aberto, mas modelos e nodes têm licenças separadas; inferência pode exigir GPU. | Só workflows locais leves e modelos autorizados. |
| AudioCraft / MusicGen | Código MIT, pesos oficiais identificados como CC-BY-NC 4.0. | Não usar esses pesos em jogo comercial. |
| ElevenLabs MCP | Depende de serviço externo, conta, limites e termos. | Excluído da rota R$0 absoluto. |
| HunyuanVideo-Foley e geração audiovisual | Modelos pesados e licenças próprias. | Não é ferramenta de runtime do RPG. |

## Outros motores e stacks: não integrar ao piloto Babylon

- Unity MCP / CoplayDev: controla Unity Editor, não Babylon.
- Unreal MCP: stack diferente e pesada para o hardware disponível.
- Godot MCP / Godot AI: úteis apenas se houver decisão formal de migrar o motor.
- Three.js, React Three Fiber, Threlte, TresJS, Theatre.js, Three GPU PathTracer, postprocessing, Custom Shader Material, Three.Quarks, three-vrm, TalkingHead e Three Avatar: ecossistema Three.js; ideias podem inspirar, mas pacotes não são plugins Babylon.
- Google Model Viewer: visualizador de modelos, não engine de jogo.
- Remotion: ferramenta de vídeo, não runtime.
- Pixelorama / Aseprite MCP: úteis para sprites, ícones e UI 2D. Verificar o repositório exato e se o editor exigido é pago; priorizar Pixelorama se compatível.

## Links truncados / identificação pendente
O texto original omitiu partes de vários endereços. Não atribuir licença nem instalar até confirmar os projetos exatos: primeiro link de direção criativa, alguns servidores MCP, my... (assets 3D), sound... (efeitos sonoros), agentforge e OpenGame/WhiteTowerAI.

## Uso já aplicado ao Aurora
1. Mantida a rota Blender 4.2.9 → GLB → Babylon.js.
2. O gerador do pátio recebeu pilastras, frisos, janelas em camadas, montantes, peitoris, vergas, brilho interno sutil e neve nas bordas dos telhados.
3. O piloto Babylon recebeu neve atmosférica leve, ajustes de iluminação e câmera.
4. Playwright continua como teste automatizado; a última execução verificada falhou no teste de movimento/autosave. A correção posterior ainda aguarda CI confirmada.
5. Nenhuma API paga, GPU alugada, migração de motor, merge ou deploy foi realizado.

## Próximas etapas
1. Rodar CI Blender 4.2.9 e revisar a captura do pátio atualizado.
2. Integrar glTF Transform em cópias dos GLBs; medir tamanho e validar visual, rig e animação.
3. Revalidar Playwright para movimento, autosave e restauração.
4. Avaliar Rapier somente se colisões/áreas exigirem física mais robusta.
5. Testar PC real e Safari iOS antes de declarar compatibilidade.

## Revisão de produção — 2026-12-29

A triagem de 27/12 acima é um registro histórico, não o estado atual do CI. Consulte [auditoria oficial Lote 7](LOTE7_ASSET_AUDIT.md) e [manifesto de assets](assets-manifest.json) para a revisão das licenças vigentes, estados de uso e URLs primárias.

- **Usados:** Blender 4.2.9 (autoria/GLB), glTF-Transform 4.5.1 (metadado dos GLBs atuais), Babylon.js core/loaders 8.56.2, Vite 6.4.6 e Playwright 1.66.1 no ambiente inspecionado, quatro texturas Poly Haven locais.
- **Declarado, não comprovado como ativo na compressão:** meshoptimizer 1.3.0; binários não contêm EXT_meshopt_compression. Preservar rig e restrições atuais; nenhum upgrade automático.
- **Somente avaliados:** ambientCG, Kenney, Quaternius (nova QAL com restrições), Poly Pizza (licença individual), ShareTextures (termos próprios), OpenGameArt (fonte oficial inacessível nesta consulta), Blendkit/BlenderKit (gratuito parcial + CC0/royalty-free), Blender Extensions, Material Maker, GIMP, Krita, Inkscape, Khronos glTF Validator e Rapier.
- Não houve nova instalação, download pago, pacote indiscriminado, áudio, CDN, alteração de engine ou arquivo GLB. A nova auditoria mantém a rota local CC0/procedural.
- O pacote real instalado deve fornecer LICENSE/NOTICE correspondente; o gerador de avisos offline opcional está em pilot/scripts/write-third-party-notices.mjs. Não presumir que a licença de autoria Blender ou de uma ferramenta se aplica automaticamente à arte produzida.
