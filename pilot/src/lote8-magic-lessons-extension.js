// Flamma Minor is the next canonical Year 1 module. Theory/gesture mastery
// only permits the distinct supervised physical challenge; no free cast.
const line=(phase,text)=>({phase,type:"dialogue",text});
const seq=(phase,kind,caption,text,actions,states,guided=false)=>{
 const options=actions.map(([id,label,feedback])=>({id,label,feedback}));
 const order=options.slice(0,-1).map(o=>o.id);
 // Display shuffled order; never encode the answer in button position.
 return {phase,type:"sequence",text,options:[options.at(-1),options[2],options[0],...options.slice(3,-1),options[1]],
  order,guided,simulation:{kind,caption,states}};
};
const lesson=(n,title,kind,prep,intro,demo,guided,solo,feedback,guide,final)=>({
 id:"y1_magia_"+n,subjectId:"magia",discipline:"Magia",teacher:"Celestine Arvand",title,year:1,
 prerequisites:["y1_magia_"+(n-1)],stages:[line("Preparação",prep),line("Introdução",intro),line("Demonstração",demo),
 seq("Prática acompanhada",kind,...guided,true),seq("Exercício individual",kind,...solo),line("Correção e feedback",feedback),line("Registro no guia",guide),seq("Aplicação prática",kind,...final)]
});
export const LOTE8_MAGIC_EXTENSION_LESSONS=[
 lesson(11,"Flamma Minor: calor controlado","flamma_minor",
 "Após Clarus, Celestine apresenta a placa e o indicador fictício de calor. A prática ocorre somente no tabuleiro supervisionado, sem fogo real.",
 "Flamma Minor trata de calor limitado. Confirme a placa autorizada, o limite do indicador e encerre antes de qualquer excesso. A escala do painel é imaginária; não ensina processos físicos reais.",
 "Seleciono a placa de treino no banco, confirmo o limite baixo, aplico Flamma Minor brevemente e observo o indicador atingir a marca prevista. Encerro imediatamente.",
 ["Placa autorizada","Conduza o indicador ao limite marcado, sem ultrapassá-lo.",[
 ["target","Confirmar a placa didática","Confirme somente a placa permitida."],
 ["limit","Selecionar a marca baixa","Defina o limite antes da aplicação."],
 ["apply","Aplicar Flamma Minor à placa confirmada","Não aplique sem alvo e limite definidos."],
 ["stop","Encerrar e conferir o indicador","Confirme a marca depois da aplicação."],
 ["excess","Forçar o indicador além da marca","A prática exige limite, não intensidade máxima."]
 ],["Placa repousada","Placa autorizada","Limite baixo escolhido","Indicador na marca","Efeito encerrado; marca conferida"]],
 ["Nova placa, mesmo limite","Um novo modelo de placa foi colocado pelo professor. Repita a prática após confirmar a troca.",[
 ["inspect","Identificar a nova placa","A autorização acompanha o alvo indicado neste exercício."],
 ["choose","Conferir o limite assinalado na ficha","Verifique o limite da nova placa."],
 ["apply","Aplicar calor didático à nova placa","Aplique só após verificar alvo e limite."],
 ["record","Encerrar e registrar a marca","Registre somente o resultado observado."],
 ["old","Aplicar à placa anterior","A placa anterior não faz parte da nova tentativa."]
 ],["Modelo trocado","Nova placa identificada","Limite confirmado","Marca prevista atingida","Prática encerrada e registrada"]],
 "A primeira tentativa teve orientação. Na segunda você confirmou a troca do alvo e respeitou a marca sem ampliar o efeito.",
 "Registro acadêmico: placa autorizada, limite observado, efeito breve, encerramento e conferência. O passo seguinte é a placa física supervisionada na sala de prática; nenhum outro alvo do castelo está autorizado.",
 ["Indicador fora do limite","O tabuleiro apresenta uma leitura irregular antes do exercício. Demonstre a resposta adequada e a repetição autorizada.",[
 ["cancel","Interromper a preparação","Não continue diante de leitura irregular."],
 ["report","Sinalizar à professora e aguardar a reposição","A professora deve confirmar o novo estado."],
 ["apply","Repetir apenas na placa regularizada autorizada","Somente após reposição e nova autorização."],
 ["verify","Encerrar e verificar a marca prevista","Confirme depois da repetição controlada."],
 ["force","Forçar mais intensidade para corrigir","Não corrija um indicador irregular aumentando o efeito."]
 ],["Indicador irregular","Preparação suspensa","Nova placa e limite autorizados","Marca prevista sem excesso","Resultado conferido"]])]
