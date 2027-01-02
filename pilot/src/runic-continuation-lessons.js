// Canonical six additional glyphs. Actual stroke geometry is shared with
// research-data, so book practice and world inscriptions cannot diverge.
import {RESEARCH_RUNES} from "./research-data.js";
const line=(phase,text)=>({type:"dialogue",phase,text});
const option=(id,label,feedback)=>({id,label,feedback});
const seq=(phase,text,options,order)=>({type:"sequence",phase,text,options,order});
const details=[
 ["aer","Aer: ar","Observe as duas linhas horizontais e o pequeno desvio final da segunda.","cartão de orientação do Observatório","O símbolo tem uma linha horizontal inteira e apenas parte da segunda.","Não há evidência suficiente para identificar Aer por completo."],
 ["ignis","Ignis: fogo","Compare o contorno em losango e o segmento vertical inferior que caracteriza o modelo.","ficha arcana da Sala de Prática Supervisionada","O contorno está legível, mas a divisão interna está ausente.","Registre o contorno sem concluir a identificação completa."],
 ["lun","Lun: lua","Confira os dois lados verticais e os segmentos oblíquos que os unem na base.","cópia do medalhão do pátio","A extremidade direita foi apagada no fac-símile.","Registre apenas os traços legíveis; a confirmação de Lun exige a forma inteira."],
 ["sol","Sol: sol","Diferencie o contorno fechado, a linha vertical e a horizontal interna.","fac-símile da Biblioteca Central","O quadrado aparece inteiro, mas não há travessas internas.","O contorno sozinho não comprova Sol."],
 ["syl","Syl: vida vegetal","Observe os dois ramos superiores e a haste central descendente.","etiqueta escolar de uma estufa","A haste está visível, mas apenas um ramo foi preservado.","Registre a hipótese, sem modificar a planta nem a inscrição."],
 ["mor","Mor: memória","Confira as duas linhas verticais externas e os dois segmentos oblíquos centrais.","ficha da Galeria de Retratos e Estátuas","Só as duas linhas externas ficaram visíveis.","As linhas externas ainda não bastam para classificar Mor."]
];
export const RUNIC_CONTINUATION_LESSONS=details.map(([key,title,description,place,incomplete,record],i)=>{
 const r=RESEARCH_RUNES.find(x=>x.id===key),n=6+i,pad=String(n).padStart(2,"0"),prior=String(n-1).padStart(2,"0");
 const traces=r.strokes.map((_,j)=>option("trace-"+j,"Traçar segmento "+(j+1),"Compare a direção e as extremidades do segmento."));
 const path=traces.map(t=>t.id),recordOption=option("record","Registrar "+r.name+": "+r.meaning,"A figura completa corresponde ao significado ensinado.");
 return {id:"y1_caligrafia_runica_"+pad,subjectId:"caligrafia_runica",discipline:"Caligrafia Rúnica",teacher:"Elias Runehart",title,year:1,prerequisites:["y1_caligrafia_runica_"+prior],stages:[
  line("Preparação","Elias Runehart preparou uma prancha didática de "+r.name+". O desenho é uma cópia de estudo, não uma intervenção na inscrição original."),
  line("Introdução",r.name+" significa "+r.meaning+". "+description+" Aprender o sinal não conjura o elemento nem revela uma pista ainda desconhecida."),
  line("Demonstração","Trace os "+r.strokes.length+" segmentos do modelo, respeitando a sequência, o ponto inicial e o sentido de cada traço. A prancha corresponde ao desenho realmente utilizado no castelo."),
  seq("Prática acompanhada","Reproduza cada segmento na placa guiada. Não basta selecionar a resposta.",traces,path),
  seq("Exercício individual","Reproduza a inscrição sem guia contínua; mantenha as extremidades e a ordem, depois registre o significado.",[recordOption,...traces], [...path,"record"]),
  line("Correção e feedback","Se um segmento divergir, repita somente aquele traço. O registro de caligrafia não altera a inscrição real, o inventário nem a investigação."),
  line("Registro no guia",r.name+" · "+r.meaning+". Referência contextual: "+place+". Compare a forma completa; marque fragmentos como hipóteses."),
  seq("Aplicação prática",incomplete+" "+record+" Antes de arquivar a hipótese, reproduza o modelo de referência completo em prancha SEPARADA, sem completar artificialmente a peça original.",
   [...traces,option("bounded","Arquivar hipótese separada da referência","Preserve a lacuna real."),option("alter","Corrigir a inscrição original","A prática é restrita à prancha.")],
   [...path,"bounded"])
 ]};
});
export const RUNIC_LESSON_IDS=Object.freeze(RUNIC_CONTINUATION_LESSONS.map(l=>l.id));
export function runicPracticeRune(lessonId){const i=RUNIC_LESSON_IDS.indexOf(lessonId);return i<0?null:RESEARCH_RUNES.find(r=>r.id===details[i][0]);}
