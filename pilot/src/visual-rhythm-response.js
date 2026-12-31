// Bellamy comments on the student's operation, never on the expected token.
const rules={
 copy:"Compare as casas uma a uma. Uma pausa também ocupa espaço.",
 sort:"Procure o número da casa na borda do cartão antes de ler a figura.",
 sync:"Siga o destaque da régua. Ele espera sua confirmação.",
 motif:"Volte ao início da semente a cada repetição.",
 variation:"Compare a posição com a regra de troca. Conserve as demais.",
 color:"Confira o contorno além da cor do esmalte.",
 direction:"Comece na cauda da seta e avance para a ponta.",
 blocks:"Separe os blocos antes de mudar a ordem. Cada um conserva sua ordem interna.",
 revise:"Revise só a posição marcada na instrução.",
 swap:"Troque as duas posições indicadas sem deslocar as vizinhas.",
 join:"Verifique a passagem entre blocos e reserve uma casa para a pausa.",
 precision:"Alinhe a marca do registro com o número da régua.",
 frame:"Conte primeiro a abertura, depois o núcleo e por último o fecho.",
 guided:"Confira se o número indica a ordem ou uma correção pontual.",
 independent:"Distinga o sentido de leitura da repetição do motivo.",
 legibility:"Uma substituição altera uma casa. Uma troca envolve duas.",
 register:"Confira as marcas de ordenação antes de registrar o bloco.",
 presentation:"Identifique o ponto de entrada e confira o fecho antes da apresentação.",
 "final-review":"Resolva uma transformação por vez antes de combinar as duas.",
 complete:"Separe as bordas da sequência dos blocos que vão no centro."
};
export function correction(v,played){
 const hint=rules[v.task.mode]??rules.copy;
 return "Casa "+(v.filled+1)+" de "+v.pattern.length+" · "+played+" não encaixou. "+hint+" Tente novamente nessa casa.";
}

// Hinge the touched tile around its rear edge. Keep the actor and collision
// coordinates fixed. One temporary observer, one existing vertex buffer.
export function tileResponse(scene,mesh,layout,base,now=()=>performance.now()){
 let observer=null;
 const rest=base.slice(),frame=base.slice();
 function stop(){
  if(!observer)return;
  scene.onBeforeRenderObservable.remove(observer);observer=null;
  mesh.updateVerticesData("position",rest);
 }
 function play(actorId,ok){
  stop();
  const index=layout.tokens.findIndex(t=>t.symbol===layout.actors.find(a=>a.id===actorId)?.key);
  if(index<0||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
  const start=now(),offset=12*(1+index);
  observer=scene.onBeforeRenderObservable.add(()=>{
   const u=Math.min(1,(now()-start)/540);
   if(u>=1){stop();return;}
   const angle=ok ? .53*Math.sin(u*Math.PI):.29*Math.abs(Math.sin(u*Math.PI*2));
   for(const vertex of [2,3]){
    const j=offset+3*vertex;
    frame[j+1]=rest[j+1]+.36*Math.sin(angle);
    frame[j+2]=rest[j+2]-.36*(1-Math.cos(angle));
   }
   mesh.updateVerticesData("position",frame);
  });
  // Clear previous tile offsets before a second press.
  for(let i=0;i<frame.length;i++)frame[i]=rest[i];
 }
 return {play,stop};
}
