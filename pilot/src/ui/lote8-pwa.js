/** Optional install/offline tools; game remains playable without ServiceWorker. */
export async function mountPwaTools(){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator)||!window.isSecureContext||window.Capacitor?.isNativePlatform?.())return;
 const details=document.getElementById('technicalSetupBody')??document.getElementById('technicalHudControls');if(!details)return;
 const row=document.createElement('div');row.className='aurora-pwa-tools';row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;grid-column:1/-1;max-width:100%';
 const button=(name)=>{const el=document.createElement('button');el.type='button';el.className='chip';el.textContent=name;row.append(el);return el;};
 const prepare=button('Preparar offline'),install=button('Instalar Aurora'),remove=button('Liberar cache offline');remove.hidden=true;
 const status=document.createElement('small');status.setAttribute('role','status');status.style.cssText='flex-basis:100%;color:#ebddb7';row.append(status);details.append(row);prepare.disabled=true;
 let prompt=null,working=false,registration;
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;});
 install.addEventListener('click',async()=>{if(prompt){await prompt.prompt();prompt=null;}else status.textContent='No Safari, use Compartilhar → Adicionar à Tela de Início; em outros navegadores, procure Instalar no menu.';});
 const message=(type,onMessage)=>{const worker=navigator.serviceWorker.controller||registration?.active;if(!worker)return;const channel=new MessageChannel();channel.port1.onmessage=e=>{onMessage(e.data);if(e.data.type!=='PROGRESS')channel.port1.close();};worker.postMessage({type},[channel.port2]);};
 const check=()=>message('STATUS',m=>{prepare.disabled=false;remove.hidden=!m.ready;prepare.textContent=m.ready?'Offline preparado':'Preparar offline';status.textContent=m.ready?'Conteúdo compartilhado disponível offline. Mantenha um backup do save.':`Pacote desta versão: ${(m.bytes/1048576).toFixed(1)} MiB. Prepare com conexão.`;});
 try{registration=await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});navigator.serviceWorker.addEventListener('controllerchange',check);const installed=await Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),25000))]);if(installed)check();else status.textContent='Preparação do aplicativo ainda indisponível. O jogo online continua funcionando.';
  if(registration.waiting)status.textContent='Atualização pronta: salve e feche o jogo antes de reabrir.';
  registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)status.textContent='Atualização pronta: salve e feche o jogo antes de reabrir.';});});
 }catch{status.textContent='Modo offline indisponível; continue jogando online.';return;}
 prepare.addEventListener('click',()=>{if(working){message('CANCEL',()=>{});return;}working=true;remove.hidden=true;prepare.textContent='Cancelar';navigator.storage?.persist?.().catch(()=>{});message('PREPARE',m=>{if(m.type==='PROGRESS'){status.textContent=`Preparando offline: ${Math.floor(m.bytes/m.total*100)}%`;}else{working=false;remove.hidden=!m.ready;prepare.textContent=m.ready?'Offline preparado':'Preparar offline';status.textContent=m.ready?'Conteúdo compartilhado preparado.':m.message;}});});
 remove.addEventListener('click',()=>{message('CLEAR_PACK',m=>{if(m.type==='CLEARED'){remove.hidden=true;prepare.textContent='Preparar offline';status.textContent='Cache offline liberado. Seu salvamento foi preservado.';}else status.textContent=m.message;});});
}
mountPwaTools();
