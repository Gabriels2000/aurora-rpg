// Year 1: a real reversible mesh and two independent traces. No automatic
// transfiguration of unapproved objects or new spell catalogue entry.
const line=(phase,text)=>({phase,type:"dialogue",text});
const option=(id,label,feedback)=>({id,label,feedback});
const guided=(phase,text,order)=>({phase,type:"sequence",text,options:[option("inspect","Examinar a ficha de madeira","Confira o alvo antes de agir."),option("apply","Executar o gesto de estabilidade","Preserve o contorno e o sentido."),option("settle","Verificar a estabilidade","Aguarde a conclusão da transformação.")],order});
export const TRANSFIG_CONTINUATION_LESSONS=[{
 id:"y1_transfiguracao_05",subjectId:"transfiguracao",discipline:"Transfiguração",teacher:"Eveline Thorne",title:"Estabilidade da intenção",year:1,prerequisites:["y1_transfiguracao_04"],stages:[
 line("Preparação","Prepare a ficha A de madeira na bancada de demonstração. A transformação é limitada ao apoio e não altera nenhuma pessoa ou objeto não autorizado."),
 line("Introdução","A estabilidade exige intenção constante e contorno completo. Interromper o gesto ou trocar o modelo durante a alteração compromete a verificação."),
 line("Demonstração","Thorne começa pelo modelo quadrado A, traça o gesto, transforma o contorno em círculo e espera que a forma estabilize. Em seguida restaura o quadrado sem alterar a madeira."),
 guided("Prática acompanhada","Identifique o alvo, execute o gesto guiado e confira a estabilidade.",["inspect","apply","settle"]),
 guided("Exercício individual","Repita o gesto sem guia contínua. Não avance diretamente para a verificação.",["inspect","apply","settle"]),
 line("Correção e feedback","A forma precisa permanecer estável antes de restaurar. Um resultado intermediário não equivale à alteração concluída."),
 line("Registro no guia","Na Sala de Demonstrações, execute a transformação física de A e faça a conferência no marcador de retorno antes da restauração."),
 guided("Aplicação prática","Após completar a bancada, reproduza o gesto independente e confirme que o procedimento permanece controlado.",["inspect","apply","settle"])
 ]}];
