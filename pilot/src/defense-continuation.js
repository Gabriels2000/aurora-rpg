import {verifiedDissipatioSelection,DEFENSE_DISSIPATIO_GESTURE} from "./defense-dissipatio-foundation.js";
import {verifiedPracticeChallenge} from "./practice-challenge.js";
// Defense 02/03 build on the same three physical devices. No combat,
// HP penalty, spell unlock, new room or authority is created here.
import {evaluateLessonGesture,gesturePatternForStage} from "./lesson-gesture.js";
export const DEFENSE_LUMEN="y1_defesa_mistica_05",DEFENSE_CLARUS="y1_defesa_mistica_06";
export const DEFENSE_REVIEW="year1-light-control-review";
export const DEFENSE_AIM="y1_defesa_mistica_07",DEFENSE_BARRIER="y1_defesa_mistica_08";
export const DEFENSE_DISSIPATIO="y1_defesa_mistica_10";
export const DEFENSE_INTENSITY="y1_defesa_mistica_09";
export const DEFENSE_PROTECTION="y1_defesa_mistica_04";
export const DEFENSE_IDENTIFY="y1_defesa_mistica_02",DEFENSE_STANCE="y1_defesa_mistica_03";
export const DEFENSE_DEFLECT="y1_defesa_mistica_11",DEFENSE_OBJECT="y1_defesa_mistica_12",DEFENSE_RECOVER="y1_defesa_mistica_13",DEFENSE_CIRCUIT="y1_defesa_mistica_14";
export const DEFENSE_S2_IDS=Object.freeze(Array.from({length:14},(_,i)=>"y1_defesa_mistica_"+(15+i)));
export const DEFENSE_CONTINUATION_IDS=Object.freeze([DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT,...DEFENSE_S2_IDS]);
const TOTAL=3,stage=(records,id)=>records?.[id]?.stage??0,need=s=>s>=8?3:s>=5?2:s>=4?1:0;
const F=Object.freeze;
const classes=F([{id:"source",label:"Fonte"},{id:"manifestation",label:"Manifestação"},{id:"effect",label:"Efeito"}].map(F));
const identification=F([
 F({id:"defense-identify-a",fixture:"demo",label:"Objeto A · observar",answer:"source",prompt:"Examine a peça cristalina que alimenta o fenômeno neste aparelho. Como classificá-la?",correct:"A peça é a fonte: de onde parte o fenômeno."}),
 F({id:"defense-identify-b",fixture:"cue",label:"Objeto B · observar",answer:"manifestation",prompt:"Observe o brilho oscilante do alvo. A peça está no suporte, mas o sinal muda. Como classificar essa oscilação?",correct:"A oscilação é a manifestação: o sinal perceptível, não a fonte."}),
 F({id:"defense-identify-c",fixture:"ward",label:"Objeto C · observar",answer:"effect",prompt:"Observe o aro estável em torno da projeção após a guarda didática. Como classificar a alteração observada?",correct:"A contenção observada é o efeito: a alteração produzida no alvo."})
]);
const stances=F([
 F({id:"defense-stance-a",fixture:"demo",label:"Marca A · distância",offset:3.05}),
 F({id:"defense-stance-b",fixture:"cue",label:"Marca B · distância",offset:3.28}),
 F({id:"defense-stance-c",fixture:"ward",label:"Marca C · distância",offset:3.28})
]);
const protectionShape=F([[.17,.72],[.34,.30],[.50,.46],[.66,.30],[.83,.72]].map(F));
const protectionPattern=guide=>F({id:guide?"defense-protection-guide":"defense-protection-solo",action:"ward",labels:F(["A","B","C","D","E"]),points:protectionShape,waypoints:protectionShape,guide,heading:"Voss · gesto de proteção inicial"});
const protection=F([
 F({id:"defense-protection-a",fixture:"demo",label:"Placa A · gesto guiado",pattern:protectionPattern(true)}),
 F({id:"defense-protection-b",fixture:"ward",label:"Placa C · gesto individual",pattern:protectionPattern(false)}),
 F({id:"defense-protection-return",fixture:"ward",label:"Marca C · retorno seguro"})
]);
const lightPractice=F([
 F({id:"defense-lumen-a",fixture:"demo",label:"Inscrição A · Lumen",spell:"lumen"}),
 F({id:"defense-lumen-c",fixture:"ward",label:"Inscrição C · Lumen",spell:"lumen"}),
 F({id:"defense-lumen-check",fixture:"cue",label:"Inscrição B · comparar sem conjurar"})
]);
const clarityPractice=F([
 F({id:"defense-clarus-b",fixture:"cue",label:"Inscrição B · Clarus",spell:"clarus"}),
 F({id:"defense-clarus-a",fixture:"demo",label:"Inscrição A · Clarus",spell:"clarus"}),
 F({id:"defense-clarus-check",fixture:"ward",label:"Inscrição C · comparar sem conjurar"})
]);
const aimPractice=F([
 F({id:"defense-aim-a",fixture:"demo",label:"Marca A · alinhar Lumen",spell:"lumen"}),
 F({id:"defense-aim-b",fixture:"cue",label:"Marca B · alinhar Clarus",spell:"clarus"}),
 F({id:"defense-aim-check",fixture:"ward",label:"Marca C · referência sem conjuração"})
]);
// A closed rectangular enclosure with an offset crown: a distinct
// pedagogical trace, not the Custodia spell or the earlier protection gesture.
const barrierShape=F([[.20,.77],[.20,.35],[.34,.22],[.62,.22],[.80,.36],[.80,.77],[.20,.77]].map(F));
const barrierPattern=guide=>F({id:guide?"defense-barrier-guide":"defense-barrier-solo",action:"ward",labels:F(["A","B","C","D","E","F","A"]),points:barrierShape,waypoints:barrierShape,guide,heading:"Voss · modelo de barreira didática"});
const barrierPractice=F([
 F({id:"defense-barrier-a",fixture:"demo",label:"Painel A · fechar contorno guiado",pattern:barrierPattern(true)}),
 F({id:"defense-barrier-c",fixture:"ward",label:"Painel C · fechar contorno individual",pattern:barrierPattern(false)}),
 F({id:"defense-barrier-check",fixture:"ward",label:"Marca C · conferir estabilidade"})
]);
// Existing lesson 04 protection and 08 closed-outline traces remain the
// only techniques in these didactic object exercises. No new magic is granted.
const objectChoices=F([{id:"guard",label:"Ficha C · contorno fechado"},{id:"dissipate",label:"Ficha A · eliminar a emissão"},{id:"amplify",label:"Aumentar a emissão"}].map(F));
const tasks=(key,items)=>F(items.map(([kind,fixture,objective,pattern,answer],i)=>F({id:"defense-"+key+"-"+(i+1),kind,fixture,objective,pattern,answer})));
const extraChoices=F([
 ...classes,
 {id:"guard",label:"Conservar com proteção local"},{id:"dissipate",label:"Encerrar a emissão isolada"},{id:"amplify",label:"Amplificar a emissão"},
 {id:"restore",label:"Restaurar a referência inicial"},{id:"stabilize",label:"Ajustar a peça até o repouso"},
 {id:"deflect",label:"Desviar o pulso sem contra-ataque"},{id:"move",label:"Mover somente a ficha autorizada"},{id:"observe",label:"Observar e avisar; o aluno executa a guarda"},{id:"clarus",label:"Comparar sinais com Clarus já conhecido"},{id:"combine",label:"Combinar proteção local e ajuste do suporte"},{id:"interrupt",label:"Interromper a manifestação instável"}
].map(F));
const custodiaPattern=F({...gesturePatternForStage("y1_magia_14",4),heading:"Voss · Custodia Minor já aprendida"});
const s2Entries=[
 ["origin","circuit",[["select","demo","Classifique a peça que alimenta o pulso A.",null,"source"],["select","cue","Classifique o brilho produzido no painel B.",null,"manifestation"],["check","ward","Da marca C, compare a origem com o resultado sem conjurar."]]],
 ["neutralize","origin",[["deflect","demo","Desvie o primeiro pulso mantendo a emissão visível.",protectionPattern(false)],["interrupt","ward","Interrompa apenas o pulso isolado C."],["check","ward","Verifique que a referência B foi preservada."]]],
 ["residual","neutralize",[["select","demo","O eco residual isolado já não exige guarda. Escolha a ação proporcional.",null,"dissipate"],["dissipate","demo","Trace o Dissipatio Minor aprendido sobre o eco isolado.",F({points:DEFENSE_DISSIPATIO_GESTURE,waypoints:DEFENSE_DISSIPATIO_GESTURE,labels:F(["A","B","C","D","E","F"]),guide:false,heading:"Voss · Dissipatio Minor"})],["check","demo","Confira o suporte preservado e o eco encerrado."]]],
 ["reverse","residual",[["select","demo","Identifique a ação que devolve o modelo à forma de referência.",null,"restore"],["restore","ward","Acione a placa de reversão C para restaurar a posição original; não é um novo feitiço."],["check","ward","Compare o objeto restaurado desde a marca C."]]],
 ["stabilize","reverse",[["select","demo","Observe a peça fora de alinhamento e escolha correção proporcional.",null,"stabilize"],["stabilize","demo","Acione o ajuste do suporte A e aguarde a peça estabilizar."],["check","demo","Confira a posição e o repouso do mecanismo."]]],
 ["custodia","stabilize",[["select","demo","Escolha a proteção que preserva a placa sem ampliar o efeito.",null,"guard"],["protect","ward","Reproduza Custodia Minor sobre a placa C, somente após domínio em Magia.",custodiaPattern],["check","ward","Confira a película limitada à placa, sem proteção pessoal."]]],
 ["wind","custodia",[["select","demo","Reconheça o pulso de Ventus demonstrado por Voss e escolha uma resposta não ofensiva.",null,"deflect"],["deflect","ward","Trace a guarda local contra o pulso de ar simulado C; não conjure contra quem observa.",protectionPattern(false)],["check","ward","Confira a trajetória lateral do pulso, sem espalhar o efeito."]]],
 ["motus","wind",[["protect","ward","Proteja a placa C com a película de Custodia Minor já conhecida.",custodiaPattern],["move","demo","Selecione Motus na placa A: a ficha inerte e uma rota curta estão autorizadas.",null,"move"],["check","demo","Confira a ficha na marca de destino e a referência preservada."]]],
 ["illusion","motus",[["select","cue","Compare os sinais B e A; escolha a leitura de Clarus como contramedida de observação.",null,"clarus"],["dispel","demo","Acione a placa de contramedida: desfaz somente a projeção fictícia autorizada, não o objeto.",null,"dissipate"],["check","demo","Confira que a referência real continua no suporte."]]],
 ["team","illusion",[["select","cue","Com o colega presente, distribua as funções: observação e guarda supervisionada.",null,"observe"],["protect","ward","Execute a guarda local na estação C enquanto o colega observa de fora.",barrierPattern(false)],["check","ward","Confirme com o colega presente o resultado; nenhum efeito se dirige a pessoas."]]],
 ["puzzle","team",[["select","demo","O sinal do trilho A pede proteção, não amplificação. Identifique a ficha correta.",null,"guard"],["protect","ward","Feche o contorno do mecanismo C; o circuito reage apenas nas placas autorizadas.",barrierPattern(false)],["check","cue","Percorra a marca B e confira o sinal de conclusão sem abrir nenhuma porta."]]],
 ["combine","puzzle",[["select","demo","Selecione duas competências compatíveis para o modelo indicado.",null,"combine"],["stabilize","demo","Acione o ajuste do suporte protegido após conferir o contorno da placa.",barrierPattern(false)],["check","ward","Confirme a posição estabilizada a partir da marca C."]]],
 ["simulate","combine",[["interrupt","demo","A simulação de Voss começa com uma emissão instável; interrompa o modelo A."],["restore","ward","Acione a reversão da placa C para recuperar a referência."],["check","demo","Confirme o resultado da simulação reversível, sem combate."]]],
 ["closing","simulate",[["select","cue","Leia o sinal do aparelho B e decida como tratar a emissão instável.",null,"interrupt"],["deflect","demo","Reproduza a guarda de desvio sem guia; se errar, corrija e repita sem perder vida.",protectionPattern(false)],["check","ward","Recue à marca C e confira toda a prática de encerramento."]]]
];
const later=F({
 [DEFENSE_DEFLECT]:F({key:"deflect",prev:DEFENSE_DISSIPATIO,prior:"dissipatio",items:tasks("deflect",[
 ["deflect","demo","Reproduza a guarda inicial no painel A para desviar o pulso âmbar para a lateral.",protectionPattern(true)],
 ["deflect","ward","Repita sem guia no painel C; observe o pulso desviar em vez de desaparecer.",protectionPattern(false)],
 ["check","ward","Retorne à marca C e confira ambos os pulsos desviados."]])}),
 [DEFENSE_OBJECT]:F({key:"object",prev:DEFENSE_DEFLECT,prior:"deflect",items:tasks("object",[
 ["select","demo","Examine a emissão intacta: selecione uma proteção que não elimine nem amplifique o alvo.",null,"guard"],
 ["protect","ward","Aplique somente ao objeto C o contorno fechado já estudado.",barrierPattern(false)],
 ["check","ward","Confira o objeto intacto de dentro da marca segura."]])}),
 [DEFENSE_RECOVER]:F({key:"recover",prev:DEFENSE_OBJECT,prior:"object",items:tasks("recover",[
 ["interrupt","demo","Voss preparou um pulso propositalmente instável. Interrompa a tentativa na placa A."],
 ["protect","demo","Examine a indicação de contorno fechado e refaça o gesto correto após interrupção.",barrierPattern(true)],
 ["check","demo","Confirme o modelo restabelecido a partir da marca segura, sem perda de vida."]])}),
 [DEFENSE_CIRCUIT]:F({key:"circuit",prev:DEFENSE_RECOVER,prior:"recover",items:tasks("circuit",[
 ["protect","demo","Primeira estação: forme o contorno de proteção no aparelho A sem guia.",barrierPattern(false)],
 ["deflect","ward","Segunda estação: reproduza a guarda de desvio na placa C sem guia.",protectionPattern(false)],
 ["check","ward","Terceira estação: recue até a marca C e confira os dois resultados."]])}),
 ...Object.fromEntries(s2Entries.map(([key,prior,items],i)=>[DEFENSE_S2_IDS[i],F({key,prior,prev:i?DEFENSE_S2_IDS[i-1]:DEFENSE_CIRCUIT,items:tasks(key,items),s2:true})]))
});
export const defenseLaterSpec=id=>later[id]??null;
const intensityPractice=F([
 F({id:"defense-intensity-low",fixture:"demo",label:"Painel A · pulso baixo",profile:"defense_intensity_low"}),
 F({id:"defense-intensity-mid",fixture:"ward",label:"Painel C · pulso médio",profile:"defense_intensity_mid"}),
 F({id:"defense-intensity-check",fixture:"ward",label:"Marca C · conferir intensidades"})
]);
const dissipatioPattern=F({id:"defense-dissipatio-solo",action:"apply",labels:F(["A","B","C","D","E","F"]),points:DEFENSE_DISSIPATIO_GESTURE,waypoints:DEFENSE_DISSIPATIO_GESTURE,guide:false,heading:"Voss · Dissipatio Minor"});
const dissipatioPractice=F([
 F({id:"defense-dissipatio-identify",label:"Bandeja · selecionar ecos autorizados",fixture:"demo"}),
 F({id:"defense-dissipatio-apply",label:"Bandeja · Dissipatio Minor",fixture:"demo",pattern:dissipatioPattern}),
 F({id:"defense-dissipatio-check",label:"Marca A · conferir ecos dissipados",fixture:"demo"})
]);
const reviewPractice=F([
 F({id:"defense-review-c",fixture:"ward",label:"Revisão · marca C · Lumen",spell:"lumen"}),
 F({id:"defense-review-a",fixture:"demo",label:"Revisão · marca A · Clarus",spell:"clarus"}),
 F({id:"defense-review-check",fixture:"cue",label:"Revisão · marca B · referência neutra"})
]);
export const defenseInscriptionSpec=id=>[...lightPractice,...clarityPractice,...aimPractice,...reviewPractice].find(item=>item.id===id)??null;
const matchesFacing=(position,target,yaw)=>{const x=target.x-position.x,z=target.z-position.z,d=Math.hypot(x,z);return Number.isFinite(yaw)&&d>.01&&(Math.sin(yaw)*x+Math.cos(yaw)*z)/d>=Math.cos(Math.PI/6);};
export const defenseContinuationRequiredStep=s=>s===3?1:s===4?2:s===7?3:0;
const empty=()=>({version:1,identify:0,stance:0,mistakes:0});
export function validDefenseContinuation(record,records={}){
 const a=stage(records,DEFENSE_IDENTIFY),b=stage(records,DEFENSE_STANCE),c=stage(records,DEFENSE_PROTECTION),d=stage(records,DEFENSE_LUMEN),e=stage(records,DEFENSE_CLARUS),f=stage(records,DEFENSE_AIM),g=stage(records,DEFENSE_BARRIER),h=stage(records,DEFENSE_INTENSITY),j=stage(records,DEFENSE_DISSIPATIO);
 if(record===undefined)return need(a)===0&&need(b)===0&&need(c)===0&&need(d)===0&&need(e)===0&&need(f)===0&&need(g)===0&&need(h)===0&&need(j)===0&&Object.keys(later).every(id=>need(stage(records,id))===0);
 if(!record||typeof record!=="object"||Array.isArray(record)||(Object.keys(record).length<4||Object.keys(record).length>30)||Object.keys(record).some(k=>!["version","identify","stance","mistakes","protection","lumen","clarus","aim","barrier","review","intensity","dissipatio","deflect","object","recover","circuit",...s2Entries.map(e=>e[0])].includes(k))||record.version!==1||!Number.isInteger(record.identify)||!Number.isInteger(record.stance)||!Number.isInteger(record.mistakes)||record.identify<0||record.identify>3||record.stance<0||record.stance>3||record.mistakes<0||record.mistakes>9999)return false;
 const p=Object.hasOwn(record,"protection")?record.protection:0;
 if(!Number.isInteger(p)||p<0||p>3||p<need(c)||p>0&&(c<3||b!==8||record.stance!==3))return false;
 const l=Object.hasOwn(record,"lumen")?record.lumen:0,k=Object.hasOwn(record,"clarus")?record.clarus:0;
 if(!Number.isInteger(l)||l<0||l>3||l<need(d)||l>0&&(d<3||c!==8||p!==3||stage(records,"y1_magia_04")!==8))return false;
 if(!Number.isInteger(k)||k<0||k>3||k<need(e)||k>0&&(e<3||d!==8||l!==3||stage(records,"y1_magia_10")!==8))return false;
 const m=Object.hasOwn(record,"aim")?record.aim:0,n=Object.hasOwn(record,"barrier")?record.barrier:0;
 if(!Number.isInteger(m)||m<0||m>3||m<need(f)||m>0&&(f<3||e!==8||k!==3||stage(records,"y1_magia_04")!==8||stage(records,"y1_magia_10")!==8))return false;
 if(!Number.isInteger(n)||n<0||n>3||n<need(g)||n>0&&(g<3||f!==8||m!==3))return false;
 const intensity=record.intensity??0;if(!Number.isInteger(intensity)||intensity<0||intensity>3||intensity<need(h)||intensity>0&&(h<3||g!==8||n!==3))return false;
 const dissipatio=record.dissipatio??0;if(!Number.isInteger(dissipatio)||dissipatio<0||dissipatio>3||dissipatio<need(j)||dissipatio>0&&(j<3||h!==8||intensity!==3))return false;
 for(const [id,{key,prev,prior}] of Object.entries(later)){const n=record[key]??0,k=stage(records,id);if(!Number.isInteger(n)||n<0||n>3||n<need(k)||n>0&&(k<3||stage(records,prev)!==8||record[prior]!==3||(id===DEFENSE_S2_IDS[5]&&stage(records,"y1_magia_14")!==8||id===DEFENSE_S2_IDS[6]&&stage(records,"y1_magia_07")!==8||id===DEFENSE_S2_IDS[7]&&stage(records,"y1_magia_08")!==8)))return false;}
 const review=Object.hasOwn(record,"review")?record.review:0;if(!Number.isInteger(review)||review<0||review>3||review>0&&(g!==8||n!==3||f!==8||m!==3))return false;
 return a>=3&&record.identify>=need(a)&&record.stance>=need(b)&&(record.stance===0||b>=3&&a===8&&record.identify===3)&&(record.identify>0||record.stance>0||record.mistakes>0);
}
export function recoverDefenseContinuationTheory(progress){
 const {defenseContinuation:old,...rest}=progress,records={...rest.records},r=empty();
 const count=n=>Number.isInteger(n)&&n>=0&&n<=3?n:0;
 r.identify=count(old?.identify);r.stance=count(old?.stance);r.mistakes=Number.isInteger(old?.mistakes)&&old.mistakes>=0&&old.mistakes<=9999?old.mistakes:0;
 const a=stage(records,DEFENSE_IDENTIFY);
 if(a<3)r.identify=0;
 else if(r.identify<need(a)){records[DEFENSE_IDENTIFY]={stage:3,step:0,mistakes:records[DEFENSE_IDENTIFY].mistakes};r.identify=0;}
 if(records[DEFENSE_IDENTIFY]?.stage!==8||r.identify!==3){delete records[DEFENSE_STANCE];r.stance=0;}
 else{const b=stage(records,DEFENSE_STANCE);if(b<3)r.stance=0;else if(r.stance<need(b)){records[DEFENSE_STANCE]={stage:3,step:0,mistakes:records[DEFENSE_STANCE].mistakes};r.stance=0;}}
 if(records[DEFENSE_STANCE]?.stage!==8||r.stance!==3)delete records[DEFENSE_PROTECTION];
 else{const c=stage(records,DEFENSE_PROTECTION);if(c>=3){r.protection=count(old?.protection);if(r.protection<need(c)){records[DEFENSE_PROTECTION]={stage:3,step:0,mistakes:records[DEFENSE_PROTECTION].mistakes};r.protection=0;}}}
 for(const [id,prev,key] of [[DEFENSE_LUMEN,DEFENSE_PROTECTION,"lumen"],[DEFENSE_CLARUS,DEFENSE_LUMEN,"clarus"]]){
  const previousKey=key==="lumen"?"protection":"lumen";if(records[prev]?.stage!==8||r[previousKey]!==3){delete records[id];continue;}
  const a=stage(records,id);if(a>=3){r[key]=count(old?.[key]);if(r[key]<need(a)||key==="clarus"&&stage(records,"y1_magia_10")!==8||key==="lumen"&&stage(records,"y1_magia_04")!==8){records[id]={stage:3,step:0,mistakes:records[id].mistakes};r[key]=0;}}
 }
 for(const [id,prev,key,prior] of [[DEFENSE_AIM,DEFENSE_CLARUS,"aim","clarus"],[DEFENSE_BARRIER,DEFENSE_AIM,"barrier","aim"],[DEFENSE_INTENSITY,DEFENSE_BARRIER,"intensity","barrier"],[DEFENSE_DISSIPATIO,DEFENSE_INTENSITY,"dissipatio","intensity"]]){
  if(records[prev]?.stage!==8||r[prior]!==3){delete records[id];continue;}
  const a=stage(records,id);if(a>=3){r[key]=count(old?.[key]);if(r[key]<need(a)){records[id]={stage:3,step:0,mistakes:records[id].mistakes};r[key]=0;}}
 }
 for(const [id,{key,prev,prior}] of Object.entries(later)){
  if(records[prev]?.stage!==8||r[prior]!==3){delete records[id];continue;}
  if(stage(records,id)>=3){r[key]=count(old?.[key]);if(r[key]<need(stage(records,id))){records[id]={stage:3,step:0,mistakes:records[id].mistakes};r[key]=0;}}
 }
 if(records[DEFENSE_BARRIER]?.stage===8&&r.barrier===3&&Number.isInteger(old?.review)&&old.review>0&&old.review<=3)r.review=old.review;
 return {...rest,records,...(validDefenseContinuation(r,records)?{defenseContinuation:r}:{})};
}
export function defenseReviewView(progress){
 const r=progress?.defenseContinuation,step=r?.review??0,ready=validDefenseContinuation(r,progress?.records)&&stage(progress?.records,DEFENSE_BARRIER)===8&&r?.barrier===3;
 return {id:DEFENSE_REVIEW,ready,step,total:3,done:step===3,next:step<3?reviewPractice[step].id:null,objective:!ready?"Conclua a prática de barreiras até o domínio da aula 08.":step===3?"Luz sob controle: revisão registrada.":["Alinhe-se à marca C e use Lumen.","Alinhe-se à marca A e use Clarus.","Examine a inscrição neutra B sem conjurar."][step]};
}
export function defenseContinuationView(progress,id){
 if(id===DEFENSE_REVIEW)return defenseReviewView(progress);
 const valid=validDefenseContinuation(progress?.defenseContinuation,progress?.records),r=valid?(progress?.defenseContinuation??empty()):empty();
 const extra=later[id];if(extra){const step=r[extra.key]??0,s=stage(progress?.records,id),ready=s>=3&&s<8;
  return {id,ready,step,total:3,done:step===3,mistakes:r.mistakes,next:extra.items[step]?.id??null,objective:!ready?"Conclua a introdução presencial da aula no caderno.":step===3?"Prática física confirmada; conclua o caderno.":extra.items[step].objective};}
 const identify=id===DEFENSE_IDENTIFY,known=DEFENSE_CONTINUATION_IDS.includes(id),protect=id===DEFENSE_PROTECTION,light=id===DEFENSE_LUMEN,clarity=id===DEFENSE_CLARUS,aim=id===DEFENSE_AIM,barrier=id===DEFENSE_BARRIER,intensity=id===DEFENSE_INTENSITY,dissipatio=id===DEFENSE_DISSIPATIO,step=identify?r.identify:protect?(r.protection??0):light?(r.lumen??0):clarity?(r.clarus??0):aim?(r.aim??0):barrier?(r.barrier??0):intensity?(r.intensity??0):dissipatio?(r.dissipatio??0):r.stance,s=stage(progress?.records,id),items=identify?identification:protect?protection:light?lightPractice:clarity?clarityPractice:aim?aimPractice:barrier?barrierPractice:intensity?intensityPractice:dissipatio?dissipatioPractice:stances;
 const ready=known&&s>=3&&s<8;
 return {id,ready,step,total:TOTAL,done:step===TOTAL,mistakes:r.mistakes,next:step<TOTAL?items[step].id:null,
 objective:!ready?"Conclua a introdução da aula no caderno.":step===TOTAL?"Prática física confirmada; conclua o caderno.":aim?["Entre na marca A, volte-se para a placa e use Lumen.","Entre na marca B, alinhe a direção do personagem e use Clarus.","Observe a referência C sem conjurar."][step]:dissipatio?["Selecione somente os ecos que correspondem ao símbolo da bandeja.","Repita a seleção e trace Dissipatio Minor no alvo seguro.","Retorne à marca A e observe a dissipação e os dois marcadores preservados."][step]:intensity?["Alinhe e controle a intensidade baixa no painel A.","Alinhe e controle a intensidade média no painel C.","Retorne à marca C e compare os dois aros estabilizados."][step]:barrier?["Trace o contorno fechado guiado no painel A.","Reproduza o contorno sem guia no painel C.","Retorne à marca C e confira a estabilidade dos dois modelos."][step]:light?["Use Lumen na inscrição A.","Use Lumen na inscrição C.","Examine a inscrição B que ficou intacta."][step]:clarity?["Use Clarus na inscrição B após o domínio canônico.","Use Clarus na inscrição A.","Compare a inscrição C sem conjurar."][step]:protect?["Trace o gesto guiado na placa A.","Reproduza o gesto sem guia na placa C.","Retorne à marca C e confirme a postura de repouso."][step]:identify?"Observe o objeto "+String.fromCharCode(65+step)+" e classifique o que realmente foi indicado.":"Posicione-se na marca "+String.fromCharCode(65+step)+" e observe o alvo mantendo a distância."};
}
export function activeDefenseContinuation(progress){
 return DEFENSE_CONTINUATION_IDS.find(id=>defenseContinuationView(progress,id).ready)??null;
}
const inside=(room,p,margin=.14)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=room.minX+margin&&p.x<=room.maxX-margin&&p.z>=room.minZ+margin&&p.z<=room.maxZ-margin;
const lineClear=(a,b,blocked)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.14));for(let i=0;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;};
export function defenseContinuationLayout(defenseLayout,isBlocked){
 if(!defenseLayout||typeof isBlocked!=="function")return null;
 const {room}=defenseLayout,identify=[],marks=[];
 for(const d of identification){const f=defenseLayout[d.fixture];if(!f)return null;const p={x:f.x,z:f.z+f.d*.5+.66};if(!inside(room,p)||isBlocked(p.x,p.z))return null;
  identify.push(F({...p,id:d.id,kind:"defense-continuation",label:d.label,roomId:room.id,radius:1.0,lesson:DEFENSE_IDENTIFY,fixture:d.fixture}));}
 for(const d of stances){const f=defenseLayout[d.fixture],p={x:f.x,z:f.z+d.offset},target={x:f.x,z:f.z},approach={x:f.x,z:f.z+f.d*.5+.66};
  if(!inside(room,p,.5)||isBlocked(p.x,p.z)||!lineClear(p,approach,isBlocked))return null;
  marks.push(F({...p,id:d.id,kind:"defense-continuation",label:d.label,roomId:room.id,radius:.58,lesson:DEFENSE_STANCE,fixture:d.fixture,target:F(target),approach:F(approach),minDistance:d.offset-.52,maxDistance:d.offset+.52}));}
 const guards=protection.map((d,i)=>F({...((i===2?marks:identify)[i===0?0:2]),id:d.id,lesson:DEFENSE_PROTECTION,label:d.label,pattern:d.pattern}));
 const inscriptions=(items,lesson)=>items.map(d=>{
  const f=defenseLayout[d.fixture],i=identification.findIndex(a=>a.fixture===d.fixture),a=identify[i],zSign=f.z+f.d*.5-.08;
  return F({...a,id:d.id,lesson,label:d.label,spell:d.spell??null,target:F({x:f.x,y:f.h+.215,z:zSign+.043})});
 });
 const light=inscriptions(lightPractice,DEFENSE_LUMEN),clarity=inscriptions(clarityPractice,DEFENSE_CLARUS);
 const aim=inscriptions(aimPractice,DEFENSE_AIM).map((a,i)=>F({...a,x:marks[i].x,z:marks[i].z,radius:marks[i].radius,approach:marks[i].approach}));
 const review=inscriptions(reviewPractice,DEFENSE_REVIEW).map(a=>{const m=marks.find(m=>m.fixture===a.fixture);return F({...a,x:m.x,z:m.z,radius:m.radius,approach:m.approach});});
 const barriers=barrierPractice.map((a,i)=>F({...guards[i],id:a.id,lesson:DEFENSE_BARRIER,label:a.label,pattern:a.pattern}));
 const intensity=intensityPractice.map((a,i)=>F({...guards[i],id:a.id,lesson:DEFENSE_INTENSITY,label:a.label,pattern:null,profile:a.profile}));
 const dissipatio=dissipatioPractice.map((a,i)=>F({...i===2?marks[0]:identify[0],id:a.id,lesson:DEFENSE_DISSIPATIO,label:a.label,pattern:a.pattern}));
 const laterActors=Object.entries(later).flatMap(([lesson,spec])=>spec.items.map(d=>{
  const a=(d.kind==="check"?marks:identify).find(m=>m.fixture===d.fixture);
  return F({...a,id:d.id,lesson,label:d.objective,pattern:d.pattern,kind:"defense-continuation"});
 }));
 return F({room,identify:F(identify),marks:F(marks),guards:F(guards),light:F(light),clarity:F(clarity),aim:F(aim),barriers:F(barriers),review:F(review),intensity:F(intensity),dissipatio:F(dissipatio),laterActors:F(laterActors),actors:F([...laterActors,...identify,...marks,...guards,...light,...clarity,...aim,...barriers,...review,...intensity,...dissipatio])});
}
export function defenseContinuationActors(progress,layout){
 const id=activeDefenseContinuation(progress)??(defenseReviewView(progress).ready&&!defenseReviewView(progress).done?DEFENSE_REVIEW:null);if(!id)return null;
 const view=defenseContinuationView(progress,id),actor=layout?.actors.find(a=>a.id===view.next);
 return actor?[actor]:[];
}
export function applyDefenseContinuationAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,type="interact",answer,points,spell,spellUnlocked=false,yaw,settled=false,challengeReceipt,selectionReceipt,dissipatioSettled=false,s2Authorized=false,supervised=false,peer=null}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const fail=(message,extra={})=>({handled:true,ok:false,changed:false,progress,message,...extra});
 if(actor.lesson===DEFENSE_REVIEW){
  const view=defenseReviewView(progress),task=reviewPractice[view.step];
  if(!registered||!events.includes("defense-orientation")||room!=="academic-floor-3"||!view.ready||view.done||activeDefenseContinuation(progress)||actor.id!==view.next)return fail(view.objective);
  if(!inside(layout.room,position)||typeof isBlocked!=="function"||isBlocked(position.x,position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius||!lineClear(position,actor,isBlocked)||!lineClear(position,actor.approach,isBlocked))return fail("Alcance fisicamente a marca autorizada.");
  if(task.spell){if(!spellUnlocked||type!=="cast"||spell!==task.spell)return fail("Use somente "+(task.spell==="lumen"?"Lumen":"Clarus")+" na inscrição indicada.");
   if(!matchesFacing(position,actor.target,yaw))return fail("Volte o corpo do protagonista para a inscrição antes de conjurar.");}
  else if(type!=="interact")return fail("A inscrição B é neutra. Confira sem magia.");
  const record={...progress.defenseContinuation,review:view.step+1};
  return {handled:true,ok:true,changed:true,completed:record.review===3,progress:{...progress,defenseContinuation:record},record,cast:task.spell??null,target:actor,message:record.review===3?"Luz sob controle: duas aplicações corretas e referência neutra confirmadas, sem novo domínio.":(task.spell==="lumen"?"A inscrição C responde à luz.":"A inscrição A fica nítida.")+" Siga à próxima marca."};
 }
 const id=actor.lesson,view=defenseContinuationView(progress,id);
 if(!registered||stage(progress?.records,"y1_defesa_mistica_01")!==8||progress?.defensePractice?.step!==6||id===DEFENSE_STANCE&&(stage(progress?.records,DEFENSE_IDENTIFY)!==8||progress.defenseContinuation?.identify!==3)||id===DEFENSE_PROTECTION&&(stage(progress?.records,DEFENSE_STANCE)!==8||progress.defenseContinuation?.stance!==3)||id===DEFENSE_LUMEN&&(stage(progress?.records,DEFENSE_PROTECTION)!==8||progress.defenseContinuation?.protection!==3)||id===DEFENSE_CLARUS&&(stage(progress?.records,DEFENSE_LUMEN)!==8||progress.defenseContinuation?.lumen!==3)||id===DEFENSE_AIM&&(stage(progress?.records,DEFENSE_CLARUS)!==8||progress.defenseContinuation?.clarus!==3)||id===DEFENSE_BARRIER&&(stage(progress?.records,DEFENSE_AIM)!==8||progress.defenseContinuation?.aim!==3)||id===DEFENSE_INTENSITY&&(stage(progress?.records,DEFENSE_BARRIER)!==8||progress.defenseContinuation?.barrier!==3)||id===DEFENSE_DISSIPATIO&&(stage(progress?.records,DEFENSE_INTENSITY)!==8||progress.defenseContinuation?.intensity!==3)||!events.includes("defense-orientation")||room!=="academic-floor-3"||!view.ready||activeDefenseContinuation(progress)!==id||!validDefenseContinuation(progress?.defenseContinuation,progress?.records))return fail("Conclua as aulas anteriores e obtenha a orientação de Defesa.");
 if(!inside(layout.room,position)||typeof isBlocked!=="function"||isBlocked(position.x,position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius||!lineClear(position,actor,isBlocked))return fail("Aproxime-se fisicamente do ponto autorizado.");
 if(view.done)return fail("Prática já verificada. Retorne ao caderno.");
 if(actorId!==view.next)return fail("Siga a ordem da prática: "+view.objective);
 const record={...(progress.defenseContinuation??empty())};
 const extra=later[id];if(extra){
  if(extra.s2&&(!s2Authorized||!supervised))return fail("Apresente a avaliação do primeiro semestre e pratique com Theron Voss no horário de Defesa.");
  if(stage(progress.records,extra.prev)!==8||record[extra.prior]!==3)return fail("Conclua a prática anterior com Voss.");
  const task=extra.items[view.step];if(extra.key==="team"&&!(peer?.kind==="student"&&peer.roomId==="sala_de_defesa"&&typeof peer.personId==="string"&&peer.personId.startsWith("student-")&&typeof peer.label==="string"))return fail("A prática em dupla exige um colega presente na Sala de Defesa.");
  if(!settled)return fail("Aguarde o efeito didático se estabilizar.");
  if(task.kind==="select"||task.answer){
   const choices=extra.s2?(task.answer==="source"||task.answer==="manifestation"?classes:extraChoices.filter(c=>["guard","dissipate","amplify","restore","stabilize"].includes(c.id)||c.id===task.answer)):objectChoices;
   if(type==="interact")return fail(task.objective+(extra.key==="team"?" Colega presente: "+peer.label+".":""),{choices});
   if(type!=="classify"||!choices.some(c=>c.id===answer))return fail("Escolha uma ficha compatível no aparelho.");
   if(answer!==task.answer){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:"Compare a função e o estado do objeto. Reveja a instrução; nenhuma penalidade de HP."};}
  }else if(task.pattern){
   if(type==="interact")return fail(task.objective,{gestureRequired:true,pattern:task.pattern});
   if(type!=="gesture")return fail("Use a placa didática.");
   const judged=evaluateLessonGesture(task.pattern,points);
   if(!judged.ok){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:judged.reason+" Precisão: "+judged.score+"%. O modelo não foi alterado; tente novamente sem dano."};}
  }else if(type!=="interact"||task.kind==="check"&&!lineClear(position,actor.approach,isBlocked))return fail("Confirme da posição autorizada, sem conjurar.");
  record[extra.key]=view.step+1;
  return {handled:true,ok:true,changed:true,completed:record[extra.key]===3,progress:{...progress,defenseContinuation:record},record,lesson:id,laterEffect:task.kind,fixture:task.fixture,message:task.kind==="deflect"?"Desvio verificado: o pulso muda de trajetória, sem desaparecer.":task.kind==="protect"?"Contorno verificado no objeto autorizado; observe a estabilidade.":task.kind==="interrupt"?"Emissão interrompida. Reveja a instrução da placa antes de repetir.":task.kind==="dissipate"?"Eco residual encerrado; suporte preservado.":task.kind==="restore"?"Modelo restaurado à referência.":task.kind==="stabilize"?"Ajuste concluído; observe o repouso.":task.kind==="move"?"Ficha deslocada à marca autorizada; Motus representado no modelo.":task.kind==="dispel"?"A projeção fictícia desaparece, referência real preservada.":extra.key==="team"&&task.kind==="select"?"Funções distribuídas com "+peer.label+".":task.kind==="select"?"Ficha compatível registrada. Siga ao objeto autorizado.":"Modelos conferidos da marca segura. Nenhum novo feitiço ou dano."};
 }
 if(id===DEFENSE_IDENTIFY){
  const task=identification[view.step];
  if(type==="interact")return fail(task.prompt,{choices:classes});
  if(type!=="classify"||!classes.some(c=>c.id===answer))return fail("Escolha uma classificação da prática.");
  if(answer!==task.answer){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:"Observe novamente o objeto: fonte, manifestação e efeito não são equivalentes. Não há penalidade de HP."};}
  record.identify++;return {handled:true,ok:true,changed:true,completed:record.identify===TOTAL,progress:{...progress,defenseContinuation:record},record,message:task.correct+" Registro "+record.identify+"/3."};
 }
 if(id===DEFENSE_LUMEN||id===DEFENSE_CLARUS){
  const task=defenseInscriptionSpec(actor.id),key=id===DEFENSE_LUMEN?"lumen":"clarus";
  if(!spellUnlocked||key==="lumen"&&stage(progress?.records,"y1_magia_04")!==8||key==="clarus"&&stage(progress?.records,"y1_magia_10")!==8)return fail("Domine "+(key==="clarus"?"Clarus na décima aula de Magia":"Lumen na chegada")+" antes de usar a inscrição.");
  if(task.spell){
   if(type!=="cast"||spell!==task.spell)return fail("Use "+(key==="lumen"?"Lumen":"Clarus")+" com a varinha nesta inscrição autorizada. Nenhum outro efeito foi aplicado.");
  }else if(type!=="interact")return fail("Esta inscrição é a referência de comparação; observe sem conjurar.");
  record[key]=view.step+1;return {handled:true,ok:true,changed:true,completed:record[key]===TOTAL,progress:{...progress,defenseContinuation:record},record,cast:task.spell??null,target:actor,message:task.spell?(key==="lumen"?"A inscrição tornou-se visível sob a luz.":"O contorno da inscrição tornou-se nítido.")+" Registro "+record[key]+"/3.":"Comparação confirmada sem alterar a terceira inscrição. Nenhum novo efeito foi desbloqueado."};
 }
 if(id===DEFENSE_AIM){
  const task=aimPractice[view.step];
  if(!spellUnlocked||stage(progress?.records,"y1_magia_04")!==8||stage(progress?.records,"y1_magia_10")!==8)return fail("Use apenas Lumen e Clarus já dominados nas aulas canônicas.");
  if(!lineClear(position,actor.approach,isBlocked))return fail("A linha até a placa está obstruída. Mantenha a marca autorizada.");
  if(task.spell){
   if(type!=="cast"||spell!==task.spell)return fail("Alinhe-se e use "+(task.spell==="lumen"?"Lumen":"Clarus")+" somente na placa indicada.");
   if(!matchesFacing(position,actor.target,yaw))return fail("Volte o corpo do protagonista para a placa indicada, sem sair da marca. Nenhum efeito foi lançado.");
  }else if(type!=="interact")return fail("Esta placa é referência neutra. Apenas examine, sem conjurar.");
  record.aim=view.step+1;return {handled:true,ok:true,changed:true,completed:record.aim===TOTAL,progress:{...progress,defenseContinuation:record},record,cast:task.spell??null,target:actor,message:task.spell?"Alvo autorizado, distância e direção conferidos. Registro "+record.aim+"/3.":"A referência permaneceu intacta; prática registrada sem dano nem novos feitiços."};
 }
 if(id===DEFENSE_DISSIPATIO){
  const task=dissipatioPractice[view.step];
  if(view.step<2){
   if(type==="interact")return fail("Compare as marcas da bandeja; preserve as que não correspondem à referência.",{dissipatioRequired:true,pattern:task.pattern});
   if(!verifiedDissipatioSelection(selectionReceipt))return fail("Seleção de ecos não comprovada.");
   if(task.pattern){if(type!=="dissipatio-gesture")return fail("Execute o traçado de Dissipatio Minor após selecionar.");const result=evaluateLessonGesture(task.pattern,points);if(!result.ok)return fail(result.reason);}
   else if(type!=="dissipatio-select")return fail("Confirme a seleção autorizada.");
  }else if(type!=="interact"||!dissipatioSettled||!lineClear(position,actor.approach,isBlocked))return fail("Aguarde a dissipação terminar e confira o aparelho a partir da marca A.");
  record.dissipatio=view.step+1;
  return {handled:true,ok:true,changed:true,completed:record.dissipatio===TOTAL,progress:{...progress,defenseContinuation:record},record,...(task.pattern?{dissipatioEffect:selectionReceipt}:{}),message:view.step===0?"Seleção verificada. A segunda demonstração exige seleção e gesto.":view.step===1?"Dissipatio Minor aplicado aos ecos autorizados. Observe a transformação.":"Ecos dissipados e as marcas protegidas intactas. Conclua a aula para registrar a técnica."};
 }
 if(id===DEFENSE_INTENSITY){
  const task=intensityPractice[view.step];
  if(task.profile){
   if(type==="interact")return fail("Alinhe o pulso e controle a soltura nesta placa autorizada.",{intensityRequired:true,station:{id:actor.id,spell:task.profile,defenseIntensity:true}});
   if(type!=="intensity"||!verifiedPracticeChallenge(challengeReceipt,task.profile))return fail("Comprove a mira e a intensidade da placa; não há aprovação por escolha de menu.");
  }else if(type!=="interact"||!settled||!lineClear(position,actor.approach,isBlocked))return fail("Confira os aros somente após a estabilização e da marca segura.");
  record.intensity=view.step+1;
  return {handled:true,ok:true,changed:true,completed:record.intensity===TOTAL,progress:{...progress,defenseContinuation:record},record,...(task.profile?{barrierFormation:task.fixture,intensityScale:view.step===0?.58:.86}:{}),message:task.profile?"Pulso proporcional verificado no painel. Registro "+record.intensity+"/3.":"Dois modelos conferidos; intensidade defensiva registrada sem novo feitiço."};
 }
 if(id===DEFENSE_PROTECTION||id===DEFENSE_BARRIER){
  const isBarrier=id===DEFENSE_BARRIER,task=(isBarrier?barrierPractice:protection)[view.step];
  if(task.pattern){
   if(type==="interact")return fail("Trace o gesto de proteção nesta placa autorizada.",{gestureRequired:true,pattern:task.pattern});
   if(type!=="gesture")return fail("Use a placa didática.");
   const judged=evaluateLessonGesture(task.pattern,points);
   if(!judged.ok){record.mistakes=Math.min(9999,record.mistakes+1);return {handled:true,ok:false,changed:true,progress:{...progress,defenseContinuation:record},record,message:judged.reason+" Precisão: "+judged.score+"%. Sem dano."};}
  }else if(isBarrier&&!settled)return fail("Aguarde a formação visual encerrar e confira os modelos estáveis.");
  else if(type!=="interact"||Math.hypot(position.x-actor.target.x,position.z-actor.target.z)<actor.minDistance||Math.hypot(position.x-actor.target.x,position.z-actor.target.z)>actor.maxDistance||!lineClear(position,actor.approach,isBlocked))return fail("Retorne à marca de recuperação com a passagem livre.");
  const key=isBarrier?"barrier":"protection";record[key]=view.step+1;return {handled:true,ok:true,changed:true,completed:record[key]===TOTAL,progress:{...progress,defenseContinuation:record},record,...(isBarrier&&task.pattern?{barrierFormation:task.fixture}:{}),message:isBarrier?(task.pattern?"Contorno fechado verificado. A barreira didática estabiliza somente este modelo. Registro "+record[key]+"/3.":"Os dois modelos foram conferidos da marca. Nenhum escudo pessoal ou feitiço novo foi concedido."):task.pattern?"Gesto de proteção verificado na placa. Registro "+record[key]+"/3.":"Postura de repouso verificada. Nenhum feitiço desbloqueado."};
 }
 if(type!=="interact")return fail("Observe a manifestação a partir da marca; não conjure.");
 const distance=Math.hypot(position.x-actor.target.x,position.z-actor.target.z);
 if(distance<actor.minDistance||distance>actor.maxDistance||!lineClear(position,actor.approach,isBlocked))return fail("Mantenha-se inteiramente na marca e observe o aparelho pela linha livre. Não avance até o alvo.");
 record.stance++;return {handled:true,ok:true,changed:true,completed:record.stance===TOTAL,progress:{...progress,defenseContinuation:record},record,message:"Postura e distância verificadas a partir da marca "+String.fromCharCode(64+record.stance)+". Registro "+record.stance+"/3. Nenhuma conjuração ou dano."};
}
