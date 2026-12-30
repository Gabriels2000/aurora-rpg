// Original first-year Defense lesson. Completion is gated by a verified
// room-space practicum, not the caderno's text or answer buttons alone.
export const DEFENSE_LESSON_ID="y1_defesa_mistica_01";
const line=(phase,text)=>({phase,type:"dialogue",text});
const opt=(id,label,feedback)=>({id,label,feedback});
const choice=(phase,text,options,correct)=>({phase,type:"choice",text,options,correct});
export const DEFENSE_LESSONS_Y1=[{
 id:DEFENSE_LESSON_ID,subjectId:"defesa_mistica",discipline:"Defesa Contra as Artes Místicas",
 teacher:"Theron Voss",title:"Fundamentos de proteção e leitura de manifestações",year:1,prerequisites:[],
 stages:[
  line("Preparação","Theron Voss recebe os estudantes na Sala de Defesa do terceiro nível. Antes de praticar, confirme a autorização de circulação obtida na Sala de Magia I. Ainda não usaremos duelos, magia ofensiva nem feitiços permanentes."),
  line("Introdução","Em Defesa, observamos primeiro: uma manifestação instável se anuncia com um pulso âmbar; uma emissão neutra possui uma luz estável e não deve ser alterada. O escudo didático demonstra contenção; dissipar só é autorizado no objeto indicado e quando a manifestação está isolada."),
  line("Demonstração","Voss: observe a demonstração física do aparelho na Sala de Defesa, identifique os marcadores e reproduza os gestos originais na bancada; a guarda de treino e a dissipação de treino não são feitiços desbloqueados. Você precisará concluir a prática no recinto para avançar."),
  choice("Prática acompanhada","Na bancada, após executar a guarda de treino com o marcador autorizado, o que confirma o controle?",[
   opt("press","A intensidade da projeção aumenta sem limite.","Controle não exige maior intensidade."),
   opt("safe","O pulso fica visualmente contido e o alvo neutro permanece intacto.","Correto: a contenção foi local e controlada."),
   opt("replace","O marcador neutro recebe a mesma intervenção.","Um alvo neutro deve permanecer intacto.")
  ],"safe"),
  choice("Exercício individual","Ao examinar a segunda placa autorizada, qual evidência indica que a dissipação de treino foi suficiente?",[
   opt("stabilize","A manifestação no alvo diminui e o sinal de repouso volta a ficar estável.","Correto: não é necessário reiterar o gesto."),
   opt("amplify","O pulso aumenta e se espalha pelo suporte.","Uma ampliação não demonstra dissipação."),
   opt("move","A fonte neutra passa a emitir a mesma pulsação.","O segundo alvo deve permanecer inalterado.")
  ],"stabilize"),
  line("Correção e feedback","Voss: observar o alvo, executar apenas o gesto autorizado e interromper ao atingir a estabilidade é mais importante que força. A defesa acadêmica protege a autonomia do estudante e a segurança do ambiente."),
  line("Registro no guia","Anote os resultados: sinais estáveis e instáveis, guarda didática, dissipação didática, distância do alvo e conferência. A aplicação final exige retornar ao aparelho físico e conferir o resultado; nenhum feitiço ofensivo será concedido."),
  choice("Aplicação prática","Uma manifestação não identificada aparece perto de um objeto neutro. Qual decisão cabe a um aluno do primeiro ano?",[
   opt("match","Repetir a guarda didática sem examinar o alvo.","Falta identificar a situação e confirmar a autorização."),
   opt("counter","Aplicar dissipação antes de verificar o isolamento.","Não use um contra-gesto em um alvo desconhecido."),
   opt("observe","Interromper, observar de uma posição autorizada e solicitar orientação do professor.","Correto: os contragestos ficam limitados aos exercícios autorizados.")
  ],"observe")
 ]
}];
