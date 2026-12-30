// Independent fictional archival dossiers. Their examples are deliberately
// non-canonical training sketches, not answers to the later story mysteries.
const datasets=[
 {n:7,title:"Civilizações antigas: comparação",principle:"Semelhanças e diferenças precisam ser comparadas no mesmo eixo. A presença de um símbolo comum não prova contato entre povos.",
 cards:[
 ["Oficina fictícia Alba",["Planta: pátio central.","Inscrição: registro de aula.","Origem indicada no catálogo A."]],
 ["Oficina fictícia Nacre",["Planta: galeria linear.","Inscrição: registro de aula.","Origem indicada no catálogo B."]],
 ["Parecer comparativo",["Mesma função de duas inscrições.","Plantas diferentes.","Nenhuma fonte comprova contato."]]],
 question:"Compare organização física e função registrada; o que as fontes sustentam?",
 choices:[["same","As oficinas são a mesma civilização."],["compare","Função de ensino semelhante; arquitetura distinta; contato desconhecido."],["contact","O símbolo prova comunicação entre elas."]],correct:"compare",
 guided:["comparison","Comparar primeiro plantas e finalidade documentada",["Concluir pela aparência do símbolo","Atribuir origem comum"]],
 individual:["limits","Registrar que o contato não foi demonstrado",["Confirmar contato pela coincidência","Apagar ambas as fontes"]],
 final:["axes","Distinguir função semelhante de arquitetura diferente",["Tratar as plantas como idênticas","Indicar a mesma origem sem fonte"]]},
 {n:8,title:"Rotas de conhecimento",principle:"Uma rota intelectual depende de registros de circulação e recepção. Um mapa de estradas mostra caminhos possíveis, não o percurso de um manuscrito.",
 cards:[
 ["Mapa esquemático",["Ponte de Alba → Porto.","Porto → Arquivo.","Sem itinerário de manuscrito."]],
 ["Guia de remessa fictícia",["Caixa R-4: saiu de Alba.","Destino: Porto.","Recebimento datado no Porto."]],
 ["Registro de cópia",["Arquivo: cópia R-4 citada.","Data posterior à remessa.","Trajeto intermediário não consta."]]],
 question:"Qual trecho foi comprovado e qual permanece indeterminado?",
 choices:[["direct","O mapa prova todo o percurso de R-4."],["missing","Nenhuma circulação está documentada."],["evidence","Alba–Porto confirmado; a cópia posterior é citada, trajeto até Arquivo não confirmado."]],correct:"evidence",
 guided:["shipping","Ler remessa e recebimento antes de inferir a rota",["Usar só o mapa","Escolher a rota mais curta"]],
 individual:["possible","Separar estrada possível de trajeto documentado",["Chamar toda estrada de rota comprovada","Descartar a remessa"]],
 final:["limit","Preservar trecho comprovado e lacuna intermediária",["Fixar o caminho não registrado","Datar a cópia no dia da remessa"]]},
 {n:9,title:"Instituições antigas",principle:"Uma instituição pode possuir funções diferentes das que o nome sugere. Compare norma, registro de execução e limites de competência.",
 cards:[
 ["Regimento fictício",["Conselho: organizar registros.","Oficina: ensinar técnicas.","Decisões limitadas ao setor."]],
 ["Ata da oficina",["Aula prática registrada.","Solicitação ao Conselho.","Não há autorização de julgamento."]],
 ["Inventário do Conselho",["Documentos receberam índice.","Sem registro de ensino.","Sem competência judicial."]]],
 question:"Que atribuições são sustentadas pelo regimento e pelos registros?",
 choices:[["roles","Conselho organiza registros; oficina ensina; função judicial não comprovada."],["judges","O Conselho tem poder judicial sobre toda a região."],["same","Conselho e oficina fazem exatamente a mesma tarefa."]],correct:"roles",
 guided:["rule","Ler o regimento antes de atribuir função",["Inferir poder pelo título","Usar apenas tamanho da sala"]],
 individual:["practice","Comparar norma com o registro de execução",["Atribuir a mesma função a ambos","Confundir solicitação com autorização"]],
 final:["limits","Registrar apenas as atribuições sustentadas pelas fontes",["Dar poder judicial ao Conselho","Transformar a oficina em tribunal"]]},
 {n:10,title:"Mitos e fatos",principle:"Um mito pode preservar significado cultural sem comprovar um evento material. Diferencie motivo narrativo, evidência observável e atribuição.",
 cards:[
 ["Narrativa simbólica fictícia",["Diz que a noite virou vidro.","Metáfora de memória.","Sem data nem lugar verificável."]],
 ["Relato de reparação",["Janela de vidro reparada.","Data do registro informada.","Não cita fenômeno celeste."]],
 ["Comentário do arquivista",["Textos com imagens similares.","Relação causal não demonstrada.","Conservar os gêneros separados."]]],
 question:"Qual registro mantém o valor narrativo sem transformar metáfora em fato?",
 choices:[["literal","A noite virou vidro conforme a narrativa."],["discard","Eliminar a narrativa por não ser documento técnico."],["separate","Preservar o mito como narrativa; reparação documentada; vínculo não confirmado."]],correct:"separate",
 guided:["genre","Identificar gênero e contexto de cada fonte",["Ler metáfora como prova","Descartar fonte por gênero"]],
 individual:["distinction","Separar valor cultural de confirmação material",["Confirmar a metáfora pelo vidro","Dizer que ambas são falsas"]],
 final:["retain","Conservar mito e registro com classificação distinta",["Inventar causa para a reparação","Excluir o mito do acervo"]]},
 {n:11,title:"Leitura crítica de documento",principle:"Identifique autor, destinatário, finalidade e marcações de revisão. Uma cópia incompleta não pode receber texto ausente por suposição.",
 cards:[
 ["Carta de treino",["Remetente: arquivista fictício.","Destinatário: oficina.","Última linha ilegível."]],["Cópia abreviada",["Cabeçalho preservado.","Revisão marcada na margem.","Final omitido."]],["Ficha de catalogação",["Código C-11 confirmado.","As duas fontes estão vinculadas.","Não transcreve a lacuna."]]],
 question:"Qual anotação respeita a carta, a lacuna e a identificação documental?",
 choices:[["infer","Completar a última linha com uma hipótese não marcada."],["critical","Registrar remetente e destinatário; marcar a lacuna como desconhecida."],["discard","Excluir a cópia por não ser integral."]],correct:"critical",
 guided:["header","Conferir o cabeçalho e os sinais de revisão",["Ler apenas a conclusão presumida","Ignorar o destinatário"]],
 individual:["gap","Marcar a parte ausente sem completá-la",["Inserir texto provável sem aviso","Declarar a carta integral"]],
 final:["verify","Distinguir o que consta na carta do que falta na cópia",["Inventar o final","Atribuir a autoria pelo estilo"]]},
 {n:12,title:"Preservação de arquivos",principle:"Preservar um arquivo significa manter o contexto, a sequência e o histórico de intervenção. Uma duplicação de leitura não substitui o registro original.",
 cards:[
 ["Caixa de referência",["Conjunto P-2: três folhas.","Ordem indicada no índice.","As folhas originais não saem."]],
 ["Cópia de consulta",["Folhas numeradas 1, 2, 3.","Página 2 tem rasura registrada.","Não substitui o original."]],
 ["Livro de movimentação",["Consulta anotada na ficha P-2.","Nenhuma folha removida.","Revisões ficam registradas."]]],
 question:"Como consultar as fontes sem perder o encadeamento original?",
 choices:[["reorder","Reordenar por aparência antes de catalogar."],["remove","Retirar a folha rasurada para facilitar leitura."],["preserve","Consultar cópias, manter ordem e registrar a rasura e movimentação."]],correct:"preserve",
 guided:["index","Conferir ordem e código de caixa",["Misturar conjuntos semelhantes","Retirar folha sem anotação"]],
 individual:["copy","Usar a cópia de consulta e manter registro de alteração",["Apagar rasura original","Substituir toda caixa por cópias"]],
 final:["chain","Preservar o encadeamento e o histórico de consulta",["Reorganizar sem registro","Destruir a correção antiga"]]},
 {n:13,title:"Linha do tempo comentada",principle:"Uma linha do tempo diferencia eventos explicitamente datados de intervalos e de informações ainda não localizadas. Comentários mostram a força das fontes.",
 cards:[
 ["Registro de inauguração",["Ciclo 3: sala aberta.","Data registrada no inventário.","Sem menção a ampliação."]],
 ["Relato de ampliação",["Ampliação entre ciclos 4 e 6.","Dia exato não indicado.","Fonte: nota de manutenção."]],
 ["Inventário posterior",["Ciclo 7: nova ala catalogada.","Não informa data de obra.","Confirma existência até ciclo 7."]]],
 question:"Qual linha do tempo comenta corretamente as lacunas?",
 choices:[["exact","Inauguração 3, ampliação 5, catálogo 7."],["range","Inauguração 3; ampliação entre 4–6; nova ala cadastrada 7."],["unknown","Não há nenhum intervalo verificável."]],correct:"range",
 guided:["date","Posicionar a inauguração no ciclo explícito",["Datar a ampliação no centro do intervalo","Começar pelo inventário mais antigo"]],
 individual:["interval","Representar a ampliação como intervalo 4–6",["Escolher data exata sem documento","Confundir obra com catálogo"]],
 final:["comment","Comentar a diferença entre intervalo e data de registro",["Ocultar a incerteza","Somar anos sem fonte"]]},
 {n:14,title:"Causas e consequências",principle:"Sequência temporal não prova causalidade. Uma causa sustentada exige mecanismo ou evidência de ligação; efeitos indiretos permanecem hipóteses.",
 cards:[
 ["Registro de reparo",["Ciclo 8: ponte interditada.","Motivo: suporte danificado.","Autor: oficina de manutenção."]],
 ["Livro de circulação",["Ciclo 9: rota alternativa aberta.","Referência à interdição.","Fluxo desviou ao pátio."]],
 ["Anotação avulsa",["Ciclo 9: menos leitores.","Sem data de contagem anterior.","Não cita a interdição."]]],
 question:"Que causa e consequência podem ser ligadas sem extrapolar?",
 choices:[["causal","A interdição motivou a rota alternativa; queda de leitores não está ligada documentalmente."],["all","A interdição causou todas as mudanças da escola."],["none","Nenhuma relação pode ser documentada."]],correct:"causal",
 guided:["link","Procurar a referência explícita à interdição",["Confundir eventos simultâneos","Atribuir causalidade por proximidade"]],
 individual:["alternative","Manter a queda de leitores como hipótese não demonstrada",["Confirmar causalidade sem comparação","Excluir a anotação de leitores"]],
 final:["cause","Separar desvio documentado de consequência não comprovada",["Atribuir tudo à ponte","Vincular todos os relatos"]]}

];
const option=(id,label)=>({id,label,feedback:"Revise a finalidade e os limites das fontes."});
export const HISTORY_MORE_DOSSIERS=datasets.map(x=>({title:x.title,cards:x.cards.map(([title,lines])=>({title,lines})),question:x.question,choices:x.choices.map(([id,label])=>option(id,label)),correct:x.correct}));
const d=(phase,text)=>({phase,type:"dialogue",text});
function q(phase,prompt,[correct,label,wrongs],i){const opts=[option(correct,label),...wrongs.map((w,k)=>option("alternative-"+k,w))];return {phase,type:"choice",text:prompt,correct,options:opts.slice(i).concat(opts.slice(0,i))};}
const id=n=>"y1_historia_"+String(n).padStart(2,"0");
export const HISTORY_MORE_LESSONS=datasets.map(x=>({id:id(x.n),subjectId:"historia",discipline:"História da Magia",teacher:"Magnus Everhart",title:x.title,year:1,prerequisites:[id(x.n-1)],stages:[
 d("Preparação","Everhart preparou três fontes didáticas independentes na Sala de Estudo Silencioso. Não são revelações históricas da Academia."),
 d("Introdução",x.principle),d("Demonstração",x.cards.map(([title,lines])=>title+": "+lines[0]).join(" ")+" Compare o que está escrito antes de chegar a uma conclusão."),
 q("Prática acompanhada","Escolha a primeira estratégia para este dossiê.",x.guided,x.n%3),q("Exercício individual","Com fontes divergentes, qual conduta é defensável?",x.individual,(x.n+1)%3),
 d("Correção e feedback","A interpretação precisa respeitar aquilo que a fonte confirma, sem preencher lacunas com suposições."),
 d("Registro no guia","Caminhe até as mesas A, B e C para consultar os três fac-símiles. Faça a comparação presencial na mesa D."),
 q("Aplicação prática","Depois da comparação física, qual registro independente é adequado?",x.final,(x.n+2)%3)
 ]}));
