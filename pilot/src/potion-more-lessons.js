// Fictional nonconsumable training demonstrations; no real formulas,
// ingredients, concentrations, medicine, or use on characters.
export const POTION_CLEAN_ID="y1_pocoes_11",POTION_HYGIENE_ID="y1_pocoes_12";
const d=(phase,text)=>({phase,type:"dialogue",text}),o=(id,label,feedback)=>({id,label,feedback}),c=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct}),s=(phase,text,options,order)=>({phase,type:"sequence",text,options,order});
const order=(phase,text)=>s(phase,text,[o("inspect","Conferir a ficha e o recipiente","Comece pela autorização."),o("operate","Acionar o modelo pedagógico","Somente depois de identificar o suporte."),o("verify","Conferir o resultado no instrumento","Não encerre sem verificar."),o("return","Restaurar e arquivar","Registre o retorno ao estado seguro.")],["inspect","operate","verify","return"]);
export const POTION_MORE_LESSONS=[
 {id:POTION_CLEAN_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Poção de Limpeza Encantada",year:1,prerequisites:["y1_pocoes_10"],stages:[
 d("Preparação","Ashcombe apresenta a Poção de Limpeza Encantada em uma réplica fechada. O exercício é exclusivamente visual num aparelho inanimado autorizado."),
 d("Introdução","A aparência turva inicial é um marcador de treino. A alteração para uma superfície translúcida demonstra a resposta do modelo, não uma receita nem uma medida de segurança real."),
 d("Demonstração","Confiro a ficha, posiciono a réplica lacrada, observo a turbidez, aciono a demonstração e comparo o estado alterado. Desligo e devolvo o modelo."),
 c("Prática acompanhada","Onde a demonstração pode ser aplicada?",[o("fixture","Somente no suporte inanimado autorizado","Correto."),o("student","Em outro estudante para testar","Não é autorizado."),o("unknown","Num frasco não identificado","Não está na ficha.")],"fixture"),
 order("Exercício individual","Organize a demonstração visual da limpeza."),
 d("Correção e feedback","A mudança de aparência é a evidência do exercício. Ela não confirma pureza, ingestão segura ou efeito medicinal."),
 d("Registro no guia","Vá à bancada física, observe a alteração de aparência, confira o indicador e devolva a réplica."),
 c("Aplicação prática","O modelo ficou translúcido; isso comprova que uma substância real seria segura?",[o("yes","Sim, por estar clara","Cor não demonstra segurança."),o("visual","Não; é somente a confirmação visual desse simulador","Correto."),o("drink","Pode ser ingerida para verificar","Não autorizado.")],"visual")
 ]},
 {id:POTION_HYGIENE_ID,subjectId:"pocoes",discipline:"Poções",teacher:"Dorian Ashcombe",title:"Higiene de utensílios",year:1,prerequisites:[POTION_CLEAN_ID],stages:[
 d("Preparação","Prepare os dois suportes identificados da bancada. Nesta aula os indicadores de estado dos utensílios são simbólicos; nenhum reagente real é empregado."),
 d("Introdução","O instrumento demonstra estados antes e depois da operação. A higienização escolar exige conferir a ficha, separar utensílios e registrar o estado verificado."),
 d("Demonstração","Observo os dois marcadores, aciono o ciclo didático de um utensílio por vez e confiro a mudança no indicador. O segundo modelo não muda antes de sua própria verificação."),
 c("Prática acompanhada","Por que conferir os utensílios individualmente?",[o("independent","Cada suporte tem seu estado e registro próprios","Correto."),o("same","O primeiro confirma automaticamente o segundo","Não há evidência."),o("omit","A inspeção é dispensável","A etapa é obrigatória.")],"independent"),
 order("Exercício individual","Organize o procedimento de verificação de cada suporte."),
 d("Correção e feedback","Não confunda aparência alterada com esterilidade real. A aula registra somente os estados pedagógicos autorizados."),
 d("Registro no guia","Na bancada, execute dois ciclos independentes do simulador e confirme ambos no indicador."),
 c("Aplicação prática","Só um indicador mudou; o segundo continua sem confirmação. Como registrar?",[o("both","Registrar os dois como verificados","O segundo falta."),o("check","Registrar apenas o primeiro e conferir o segundo","Correto."),o("ignore","Ignorar ambos e encerrar","O segundo precisa de verificação.")],"check")
 ]}
];
