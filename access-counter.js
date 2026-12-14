/* Contador de acessos do Passe para o Concurso.
 * Usa GoatCounter; nenhum token privado é necessário no navegador.
 * Configure PASSE_CONFIG.goatcounter.endpoint em config.js após criar o site.
 */
(function(){
  'use strict';
  var cfg=(window.PASSE_CONFIG||{}).goatcounter||{};
  var endpoint=String(cfg.endpoint||'').trim();
  var count=document.getElementById('access-count');
  var status=document.getElementById('access-count-status');
  if(!count||!status)return;
  if(!endpoint || !/^https:\/\/[^\s]+\/count\/?$/i.test(endpoint)){
    count.textContent='—';
    status.textContent='Ativação pendente';
    return;
  }
  var script=document.createElement('script');
  script.async=true;
  script.src='https://gc.zgo.at/count.js';
  script.dataset.goatcounter=endpoint.replace(/\/$/,'');
  script.onload=function(){
    var attempts=0;
    var timer=setInterval(function(){
      attempts++;
      if(window.goatcounter&&typeof window.goatcounter.visit_count==='function'){
        clearInterval(timer);
        try{
          window.goatcounter.visit_count({append:'#access-count'});
          status.textContent='Visualizações registradas';
        }catch(e){status.textContent='Contagem indisponível neste navegador';}
      }else if(attempts>=40){
        clearInterval(timer);
        status.textContent='Contador temporariamente indisponível';
      }
    },100);
  };
  script.onerror=function(){status.textContent='Contador bloqueado ou indisponível';};
  document.head.appendChild(script);
})();
