# Lote 8C — Subsolo: cozinha e depósitos autorizados

Fatia artística em `academic-basement`, somente `cozinha_central_do_castelo` e `subsolo_autorizado`. O depósito é espaço de serviço canônico, não o Arquivo Histórico/Acervo dos Selos Partidos no sexto nível. Os seis recintos existentes, Passagem dos Contrafortes, Estação de Portais, Câmara da Primeira Luz e Altar dos Oito Selos permanecem com regras/plantas e arte anteriores. Não há novo acesso, sistema, item, preparar comida, coletar ingredientes, abertura de baú ou outro gameplay inventado.

## Cozinha

- Dois balcões existentes: um longo com quatro zonas de fogão, preparação, louça e segunda panela; outro menor com tábua de preparo e tigela/almofariz. Tampos escuros contrastam com piso claro, portas de armário e frisos voltados à face interior, utensílios e panelas sobre base real. Todos os objetos cabem na projeção dos balcões originais.
- Lareira reconstruída dentro do colisor anterior: duas colunas de pedra, parede posterior, nicho **fisicamente modelado**, oito aduelas pequenas do arco, laje/mantel, braseiro, toras, panela pendurada e ganchos. Brasa utiliza material emissivo original, não nova luz. Painéis/arcadas de relevo presos ao muro norte; sem teto que encubra o avatar ou objetos no corredor.

## Depósito autorizado

- Quatro estantes de serviço existentes com quatro níveis, barris arredondados/cintas, caixas rotuladas com materiais neutros e tecidos dobrados. Quatro bases de carga recebem composições distintas de caixas, barris e volumes empilhados sobre pallets completos que tornam visível o footprint sólido. Cintas/etiquetas na superfície visível. Parede traseira com arcadas de relevo; faixa de transporte livre.

## Evidência objetiva

`LOTE8_BASEMENT_REAL_MESH_FOOTPRINT_WALL_ENVELOPE_BUDGET_DISPOSAL_PASS`: 548 partes de mobiliário dentro dos 11 footprints originais (2 balcões, 1 lareira, 4 estantes, 4 caixas), 48 elementos de relevo de parede dentro do envelope preexistente. Real 19.576 triângulos no setor (antes 12.100), 9 batches, quatro texturas existentes, zero nova luz e zero vazamento após descarregamento. Nenhuma modificação em quatro recintos do subsolo restantes. A luz quente é pigmento/brasa emissiva reaproveitada; não certifica ambiente iluminado fisicamente.

Módulo `pilot/src/lote8-basement-art.js`, teste `pilot/test-lote8-basement-art.mjs`; integração separada somente em `aurora-lote8-basement-check/basement-integration.patch`. Pendente captura comparativa, aparência real no navegador e telemetrias globais 150/105/3 em validação serial. Arte original R$0, mesmas texturas, sem novas dependências ou CDN. Nenhum deploy.
