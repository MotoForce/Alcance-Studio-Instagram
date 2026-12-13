/* Passe para o Concurso — inicialização PWA v18.1.5.
 * Instalação é uma ação iniciada pelo usuário; não altera licenças.
 */
(() => {
  const $=id=>document.getElementById(id);
  const installButton=$('pwa-install'),updateButton=$('pwa-update');
  const state=$('pwa-state'),hint=$('pwa-hint'),dot=$('pwa-dot');
  if(!state || !hint || !dot) return;
  let deferredInstall=null,register=null,controllerChanged=false;
  let seenController=Boolean(navigator.serviceWorker?.controller);
  const standalone=() => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true;
  function connection(){
    const online=navigator.onLine;
    dot.className='pwa-dot '+(online?'is-online':'is-offline');
    if(!online) {
      state.textContent='Sem internet • modo offline';
      hint.textContent='Questões, cartões, tutor local e progresso funcionam offline depois do primeiro carregamento. Premium, Google e Kiwify exigem conexão.';
    } else if(standalone()) {
      state.textContent='Aplicativo instalado';
      hint.textContent='Acesso integral disponível offline após o primeiro carregamento. Licença e Premium requerem conexão.';
    } else {
      state.textContent='Acesso integral disponível';
      hint.textContent='Instale no celular para estudar com os recursos demonstrativos também offline.';
    }
  }
  window.addEventListener('online',connection);
  window.addEventListener('offline',connection);
  window.addEventListener('appinstalled',()=>{deferredInstall=null;installButton.hidden=true;connection();});
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();deferredInstall=e;
    installButton.hidden=standalone();
  });
  installButton?.addEventListener('click',async()=>{
    if(!deferredInstall)return;
    const event=deferredInstall;deferredInstall=null;
    installButton.hidden=true;
    try{await event.prompt();await event.userChoice;}catch(_){/* Navegador decide */}
  });
  function offerUpdate(reg){
    if(!reg.waiting || !navigator.serviceWorker.controller) return;
    updateButton.hidden=false;
    hint.textContent='Uma nova edição do aplicativo está disponível para atualização.';
    updateButton.onclick=()=>{updateButton.disabled=true;reg.waiting?.postMessage({type:'SKIP_WAITING'});};
  }
  if('serviceWorker' in navigator && window.isSecureContext){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!seenController){seenController=true;return;}
      if(controllerChanged)return;
      controllerChanged=true;
      window.location.reload();
    });
    window.addEventListener('load',async()=>{
      try {
        register=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
        if(register.waiting)offerUpdate(register);
        register.addEventListener('updatefound',()=>{
          const installing=register.installing;
          installing?.addEventListener('statechange',()=>{if(installing.state==='installed')offerUpdate(register);});
        });
        window.addEventListener('focus',()=>register.update().catch(()=>{}));
        connection();
      } catch(_) {hint.textContent='Não foi possível preparar o acesso offline. Tente atualizar a página com internet.';}
    });
  } else if(!window.isSecureContext){
    hint.textContent='A instalação exige HTTPS. Abra o endereço seguro (HTTPS) publicado no GitHub Pages.';
  }
  connection();
})();
