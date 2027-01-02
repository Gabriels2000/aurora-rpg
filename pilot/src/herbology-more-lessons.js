// Year 1 species dossiers. Original classroom replicas demonstrate observable
// structure only; no unsupported effects, harvesting or new real-life remedies.
const d=(phase,text)=>({phase,type:"dialogue",text});
const o=(id,label,feedback)=>({id,label,feedback});
const c=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct});
const s=(phase,text,options,order)=>({phase,type:"sequence",text,options,order});
export const HERBOLOGY_SPECIES=Object.freeze([
 {key:"moss",name:"Musgo Prateado",description:"tapete baixo de pequenos tufos claros",shape:"tufos",contrast:"um ramo alto com folhas compridas",mark:"3 tufos sobre a base"},
 {key:"clover",name:"Trevo das Brumas",description:"grupo de três lâminas arredondadas em cada haste",shape:"três lâminas",contrast:"uma haste com uma única folha",mark:"3 folhas arredondadas"},
 {key:"amber",name:"Raiz-de-Âmbar",description:"réplica de raiz bifurcada com extremidades âmbar",shape:"duas ramificações",contrast:"um segmento único incompleto",mark:"bifurcação inferior"},
 {key:"lavender",name:"Lavanda Lunar",description:"espiga vertical de pequenas flores claras",shape:"espiga",contrast:"uma flor isolada sem espiga",mark:"flores ao longo da haste"}
]);
export const HERBOLOGY_MORE_LESSONS=HERBOLOGY_SPECIES.map((r,i)=>{
 const pad=n=>String(n).padStart(2,"0"),id="y1_herbologia_"+pad(i+5);
 return {id,subjectId:"herbologia",discipline:"Herbologia",teacher:"Lysandra Florent",title:r.name,year:1,prerequisites:["y1_herbologia_"+pad(i+4)],stages:[
 d("Preparação","Observe a réplica didática de "+r.name+" na estufa. Não retire o exemplar, não prove substâncias e não atribua efeito arcano por aparência."),
 d("Introdução","O modelo escolar exibe "+r.description+". A ficha identifica o nome. Compare a estrutura visual sem supor propriedades medicinais ou mágicas."),
 d("Demonstração","Florent confere "+r.mark+" na réplica identificada. O segundo modelo mostra "+r.contrast+"; não deve ser registrado como equivalente."),
 c("Prática acompanhada","Qual estrutura deve ser procurada no modelo de referência?",[o("structure",r.shape,"Correto: esta é a característica observável."),o("color","Somente a cor do vaso","O vaso não identifica a estrutura."),o("power","Um efeito mágico não observado","O exercício não comprova esse efeito.")],"structure"),
 s("Exercício individual","Organize a observação de um modelo e de sua etiqueta.",[o("log","Registrar descrição limitada","Depois das verificações."),o("inspect","Comparar o contorno","Comece pela estrutura."),o("label","Confirmar a etiqueta","Confira a referência antes do registro.")],["inspect","label","log"]),
 d("Correção e feedback","A estrutura observada e a etiqueta sustentam o registro escolar. Uma representação incompleta não permite preencher as lacunas."),
 d("Registro no guia","Compare presencialmente a réplica de "+r.name+" e o modelo incompleto. Registre a diferença no fichário."),
 c("Aplicação prática","Na segunda réplica, a característica "+r.shape+" está ausente. Qual registro é adequado?",[o("same","Anotar identificação confirmada pela cor","A estrutura está incompleta."),o("hold","Preservar a descrição do modelo incompleto sem concluir identidade","Correto."),o("collect","Retirar o modelo para fazer experiência","Não foi autorizado.")],"hold")
 ]};
});
