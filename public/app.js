/* Passe para o Concurso © 2026 Nailson Rodrigues de Lima — Cloudflare + Firebase */
const c=window.PASSE_CONFIG||{}, $=id=>document.getElementById(id);
const PIX_KEY='rodriguesnrl@gmail.com';
async function copyPixKey(event){
 if(event){event.preventDefault();event.stopPropagation();}
 const feedback=$('pix-feedback'),button=$('copy-pix'),key=$('pix-key');
 if(!feedback||!button||!key)return;
 button.disabled=true;
 const original=button.textContent;
 try{
  if(navigator.clipboard&&window.isSecureContext){
   await navigator.clipboard.writeText(PIX_KEY);
  }else{
   const field=document.createElement('textarea');
   field.value=PIX_KEY;field.readOnly=true;field.setAttribute('aria-hidden','true');
   field.style.cssText='position:fixed;left:-10000px;top:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none';
   document.body.appendChild(field);field.focus({preventScroll:true});field.select();field.setSelectionRange(0,field.value.length);
   let copied=false;try{copied=document.execCommand('copy')===true;}finally{field.remove();}
   if(!copied)throw new Error('O navegador bloqueou a operação de cópia.');
  }
  feedback.textContent='Solicitação de cópia concluída. Cole a chave no aplicativo do banco e confira o titular Nailson Rodrigues de Lima antes de confirmar.';
  feedback.classList.remove('error');button.textContent='Chave copiada';
 }catch(error){
  feedback.textContent='Não foi possível copiar automaticamente neste navegador. A chave está logo acima: pressione e segure o endereço e escolha “Copiar”.';
  feedback.classList.add('error');button.textContent='Tentar copiar novamente';
  try{const range=document.createRange();range.selectNodeContents(key);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);}catch(_){}
 }finally{button.disabled=false;if(button.textContent===original)button.textContent=original;}
}
const authConfig=c.firebase||{};
const configured=authConfig.apiKey&&!authConfig.apiKey.includes('COLE_')&&authConfig.projectId&&authConfig.projectId!=='SEU_PROJETO';
const version=c.version||'2026-10-28-v4';
let sdk=null, auth=null, currentUser=null, demo=null, license=null, chosenTopic='', qIndex=0, fIndex=0;
const msg=(t,isError=false)=>{$('system-alert').textContent=t;$('system-alert').className=isError?'msg error':'msg';};
async function initAuth(){
 if(!configured)return;
 try{
  const v=c.sdkVersion||'12.4.0';
  const {initializeApp}=await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`);
  const f=await import(`https://www.gstatic.com/firebasejs/${v}/firebase-auth.js`);
  sdk=f;auth=f.getAuth(initializeApp(authConfig));
  await new Promise(resolve=>{
   const unsubscribe=f.onAuthStateChanged(auth,async user=>{
    currentUser=user;
    await loadAccount();
    unsubscribe();
    f.onAuthStateChanged(auth,async next=>{currentUser=next; await loadAccount()});
    resolve();
   },e=>{msg('Não foi possível iniciar autenticação: '+e.message,true);resolve();});
  });
 }catch(e){msg('Falha ao carregar autenticação Firebase: '+e.message,true);}
}
async function getToken(refresh=false){if(!currentUser||!currentUser.emailVerified)throw Error('Confirme seu e-mail antes de consultar a licença.');return currentUser.getIdToken(refresh);}
async function remote(path, opts={},requiresAuth=true){
 const headers={'Content-Type':'application/json',...(opts.headers||{})};
 if(requiresAuth)headers.Authorization='Bearer '+await getToken();
 const r=await fetch('/api/'+path,{...opts,headers,cache:'no-store'});
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Falha de comunicação');return j;
}
async function startGoogle(){
 if(!auth)return msg('Google estará disponível após configurar o Firebase e publicar em HTTPS.',true);
 try{
  const provider=new sdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
  await sdk.signInWithPopup(auth,provider);msg('Login com Google concluído.');await loadAccount();
 }catch(e){
  if(e?.code==='auth/popup-blocked' || e?.code==='auth/cancelled-popup-request'){
   msg('A janela foi bloqueada; tentando redirecionamento...');await sdk.signInWithRedirect(auth,new sdk.GoogleAuthProvider()).catch(x=>msg(x.message,true));
  }else msg('Falha no acesso Google: '+e.message,true);
 }
}
async function login(ev){ev.preventDefault();if(!auth)return msg('Configure o Firebase para liberar o login.',true);
 try{await sdk.signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);msg('Login realizado.');await loadAccount();}
 catch(e){msg('Falha ao entrar: '+e.message,true);}
}
async function signup(){if(!auth)return msg('Firebase ainda não configurado.',true);
 try{const x=await sdk.createUserWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);
 await sdk.sendEmailVerification(x.user);msg('Cadastro solicitado. Confirme o e-mail recebido para liberar o acesso à sua licença.');}
 catch(e){msg('Cadastro não concluído: '+e.message,true);}
}
async function logout(){if(auth)await sdk.signOut(auth).catch(()=>{});currentUser=null;license=null;
 paintAccount();paintLicense();msg('Sessão encerrada. A biblioteca continua livre e disponível.');}
async function loadAccount(){
 paintAccount();license=null;
 if(!currentUser){paintLicense();return;}
 if(!currentUser.emailVerified){msg('Confirme seu e-mail cadastrado. Depois, entre novamente ou atualize o acesso.');paintLicense();return;}
 try{license=await remote('status');paintLicense();paintAccount();}
 catch(e){paintLicense();msg('A licença não pôde ser confirmada: '+e.message,true);}
}
function paintAccount(){
 const signed=!!currentUser;
 $('auth-badge').textContent=signed?'Conta conectada':'Não conectado';
 $('email-form').hidden=signed;$('google').hidden=signed;$('logout').hidden=!signed;
 $('global-status').textContent='Acesso integral liberado';
}
function paintLicense(){
 const box=$('license-view'),open=$('open-premium');
 if(open)open.disabled=false;
 if(box)box.textContent='Acesso integral e gratuito. Não é necessária licença, assinatura, compra ou aceite comercial para estudar.';
 const stateBox=$('consent-state');
 if(stateBox)stateBox.textContent='O conteúdo de estudos é livre e não depende de aceite de licença.';
}
async function acceptTerms(){if(!currentUser)return msg('Faça login para registrar o aceite.',true);
 if(!$('accept-box').checked)return msg('Leia os documentos e marque o aceite antes de prosseguir.',true);
 try{await remote('consent',{method:'POST',body:JSON.stringify({accept:true,version})});msg('Aceite registrado.');await loadAccount();}
 catch(e){msg('Não foi possível registrar o aceite: '+e.message,true);}
}
async function showPremium(){
  const frame=$('premium-frame'), app=$('premium-app');
  app.removeAttribute('srcdoc');
  app.src='./biblioteca.html';
  frame.hidden=false;
  frame.scrollIntoView({behavior:'smooth'});
  msg('Biblioteca completa aberta. Todo o conteúdo está disponível gratuitamente, sem licença ou pagamento.');
}
// Catalogo oficial do servidor: sem backend operacional, a compra permanece desabilitada.
const OFFER_DEFS = [
 {type:'promo',title:'Experimente o Premium',eyebrow:'Primeiro acesso • promoção',price:990,period:'15 dias de acesso',desc:'Permitida uma única vez por e-mail verificado. Pagamento único, sem renovação automática.'},
 {type:'bimestral',title:'Estudo por 60 dias',eyebrow:'Licença completa',price:9900,period:'60 dias de acesso',desc:'Pagamento único. Ao final do período, o acesso retorna à demonstração.'}
];
let publishedPlans=[];
const currencyBRL=cents=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100);
function validCheckout(link){try{const u=new URL(link);return u.protocol==='https:'&&u.hostname==='pay.kiwify.com.br'&&/^\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname);}catch{return false;}}
function renderPlans(){const container=$('product-list');if(!container)return;container.replaceChildren();
 for(const item of OFFER_DEFS){
  const p=publishedPlans.find(x=>x.offer_type===item.type && x.price_cents===item.price &&
   (item.type==='promo'?x.duration_days===15:x.duration_days===60) && validCheckout(x.checkout_url));
  const card=document.createElement('article');card.className='offer-card offer-'+(item.type==='promo'?'promo':'standard');
  const eyebrow=document.createElement('span');eyebrow.className='offer-type';eyebrow.textContent=item.eyebrow;
  const h=document.createElement('h3');h.textContent=item.title;
  const price=document.createElement('div');price.className='offer-price';price.textContent=currencyBRL(item.price);
  const duration=document.createElement('strong');duration.className='offer-time';duration.textContent=item.period;
  const desc=document.createElement('p');desc.textContent=item.desc;
  const button=document.createElement('button');button.type='button';button.className='btn '+(p?'primary':'secondary');
  button.textContent=p?'Comprar na Kiwify':'Compra ainda não habilitada';button.disabled=!p;
  if(p)button.onclick=()=>beginPurchase(item,p);
  const state=document.createElement('small');state.className='offer-state';state.textContent=p?'É necessário entrar na sua conta antes de comprar.':'Aguardando cadastro do checkout e liberação segura das licenças.';
  card.append(eyebrow,h,price,duration,desc,button,state);container.append(card);
 }
}
async function beginPurchase(offer,plan){
 if(!currentUser||!currentUser.emailVerified){msg('Entre com Google ou e-mail verificado antes de comprar. Use esse mesmo e-mail no checkout da Kiwify.',true);$('auth-panel').scrollIntoView({behavior:'smooth'});return;}
 try{
  const info=await remote('eligibility');
  if(offer.type==='promo'&&info.promo_used){msg('A promoção de R$ 9,90 já foi utilizada por este e-mail. Escolha a licença de 60 dias.',true);return;}
  if(!info.can_purchase){msg('Não foi possível validar a elegibilidade neste momento. A compra está temporariamente indisponível.',true);return;}
  msg('Redirecionando para o checkout oficial. Use '+currentUser.email+' na compra.');
  window.location.assign(plan.checkout_url);
 }catch(e){msg('Não foi possível validar a compra: '+e.message,true);}
}
async function loadPlans(){renderPlans();
 try{
  const data=await remote('catalog',{},false);
  publishedPlans=Array.isArray(data.plans)?data.plans:[];
 }catch(e){publishedPlans=[];console.warn('Catálogo de licenças indisponível; checkout desativado.');}
 renderPlans();
}
// Falha fechada: Premium nunca permanece aberto apos expiracao local ou revogacao observada.
setInterval(()=>{
 if(license?.access==='premium' && license.expires_at && Date.parse(license.expires_at)<=Date.now()){
  license=null;$('premium-frame').hidden=true;$('premium-app').srcdoc='';paintLicense();paintAccount();
  msg('O acesso integral ao conteúdo permanece gratuito.');
 }
},30000);
/* Passe para o Concurso 16 — pedagogia de recuperação ativa, sem APIs de IA pagas. */
const elem=(tag,t,cls)=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e;};
const STORE='passe_concurso_demo_v17_1';
const MS_DAY=86400000;
const stopWords=new Set('a as o os de da do das dos e é em na no nas nos para por com como qual quais que um uma ou ao aos às sobre entre isso isto ele ela seu sua neste nesta nesta seria poder posso eu me vc você voces vocês'.split(' '));
const norm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const tokens=t=>norm(t).replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(x=>x.length>1&&!stopWords.has(x));
const alias={governo:['poder executivo','gestao politica'],estado:['povo','territorio','soberania'],legitimidade:['autoridade','reconhecimento'],pluralismo:['diversidade','participacao'],captura:['influencia indevida','interesses privados'],transparencia:['publicidade','acesso'],ativa:['publicacao proativa','divulgacao'],passiva:['pedido','solicitacao'],lgpd:['dados pessoais','privacidade'],monolito:['aplicacao unica'],microsservicos:['servicos independentes','distribuido'],eventos:['mensageria','ocorrencias'],spring:['spring boot'],injecao:['dependencia','colaboradores']};
const illustr={
 B1:{name:'Estado e democracia',tone:'navy',summary:'Instituições • participação • legitimidade',svg:`<svg viewBox="0 0 360 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Esquema: Estado com instituições e cidadãos"><rect x="16" y="25" width="328" height="166" rx="20" fill="#eaf1fa"/><path d="M85 91l95-54 95 54z" fill="#2f598e"/><path d="M100 103h160M90 163h180" stroke="#2f598e" stroke-width="9" stroke-linecap="round"/><path d="M117 110v48M148 110v48M211 110v48M242 110v48" stroke="#527aac" stroke-width="12"/><circle cx="180" cy="100" r="14" fill="#e4b85e"/><g fill="#0f7163"><circle cx="68" cy="172" r="11"/><circle cx="292" cy="172" r="11"/></g><path d="M68 157l21-21M292 157l-21-21" stroke="#0f7163" stroke-width="4" stroke-linecap="round"/></svg>`},
 C2:{name:'Transparência e controle',tone:'mint',summary:'LAI • informações • privacidade',svg:`<svg viewBox="0 0 360 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama: documento público e análise de informações"><rect x="20" y="19" width="320" height="174" rx="21" fill="#e6f5f0"/><rect x="91" y="29" width="147" height="154" rx="15" fill="#fff" stroke="#73ae9e" stroke-width="5"/><path d="M114 70h103M114 91h103M114 112h74" stroke="#72ab9c" stroke-width="8" stroke-linecap="round"/><circle cx="241" cy="119" r="41" fill="#d1eee5" stroke="#15755c" stroke-width="8"/><path d="M270 149l28 28" stroke="#15755c" stroke-width="12" stroke-linecap="round"/><path d="M227 121l12 12 24-29" fill="none" stroke="#15755c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`},
 S2:{name:'Arquitetura de sistemas',tone:'gold',summary:'APIs • sistemas • integração',svg:`<svg viewBox="0 0 360 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama: três serviços conectados a um núcleo de integração"><rect x="16" y="20" width="328" height="175" rx="20" fill="#fff3df"/><path d="M180 91V63H96M180 91V63h84M180 125v32" stroke="#bd8a3f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="55" y="32" width="84" height="58" rx="12" fill="#f7e0b6" stroke="#b98b46" stroke-width="5"/><rect x="220" y="32" width="84" height="58" rx="12" fill="#f7e0b6" stroke="#b98b46" stroke-width="5"/><rect x="139" y="142" width="82" height="50" rx="12" fill="#f7e0b6" stroke="#b98b46" stroke-width="5"/><circle cx="180" cy="111" r="29" fill="#0b5f59"/><path d="M166 111h28m-14-14v28" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`}
};
let state={version:16,reviews:{},questions:{},dailyMinutes:5,dayPlan:{},updatedAt:null};
let currentCard=null,showAnswer=false,deckSeen=new Set(),flashHistory=[];
function safeDate(ts){return typeof ts==='number'&&Number.isFinite(ts)&&ts>0&&ts<4102444800000;}
function validateState(raw){if(!raw||typeof raw!=='object')return {version:16,reviews:{},questions:{},dailyMinutes:5,dayPlan:{},updatedAt:null};const out={version:16,reviews:{},questions:{},dailyMinutes:[5,10,15,30].includes(raw.dailyMinutes)?raw.dailyMinutes:5,dayPlan:{},updatedAt:null};
 if(raw.reviews&&typeof raw.reviews==='object')for(const [id,v] of Object.entries(raw.reviews)){if(!/^F\d{4}$/.test(id)||!v||typeof v!=='object')continue;const count=Math.min(100000,Math.max(0,Number(v.count)||0));if(!Number.isFinite(count))continue;out.reviews[id]={count,seen:safeDate(v.seen)?v.seen:0,due:safeDate(v.due)?v.due:0,ease:Math.max(1.3,Math.min(3,Number(v.ease)||2.5)),interval:Math.max(0,Math.min(365,Number(v.interval)||0)),missed:Math.min(100000,Math.max(0,Number(v.missed)||0)),rating:['again','good','easy'].includes(v.rating)?v.rating:'good'};}
 if(raw.questions&&typeof raw.questions==='object')for(const [id,v] of Object.entries(raw.questions)){if(!/^PCC-\d{4}$/.test(id)||!v||typeof v!=='object')continue;out.questions[id]={total:Math.max(0,Math.min(100000,Number(v.total)||0)),correct:Math.max(0,Math.min(100000,Number(v.correct)||0))};out.questions[id].correct=Math.min(out.questions[id].correct,out.questions[id].total);}
 if(raw.dayPlan&&typeof raw.dayPlan==='object')for(const [day,v] of Object.entries(raw.dayPlan)){if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&['done','pending'].includes(v))out.dayPlan[day]=v;}
 return out;}
function loadState(){try{state=validateState(JSON.parse(localStorage.getItem(STORE)||'null'));}catch{state=validateState(null);}}
function saveState(){try{state.updatedAt=Date.now();localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{notice('Armazenamento indisponível: exporte um backup.');return false;}}
function notice(t){const x=$('progress-notice');if(x)x.textContent=t;}
function currentTopic(){return (demo?.topics||[]).find(t=>t.id===chosenTopic);}
function topicCards(){return (demo?.cards||[]).filter(x=>x.topic===chosenTopic);}
function topicQuestions(){return (demo?.questions||[]).filter(x=>x.topic===chosenTopic);}
function isDue(card){const r=state.reviews[card.id];return !!r&&r.due<=Date.now();}
function cardsByFilter(){const all=topicCards(),f=$('card-filter')?.value||'priority';if(f==='new')return all.filter(c=>!state.reviews[c.id]);if(f==='due')return all.filter(isDue);if(f==='missed')return all.filter(c=>state.reviews[c.id]?.rating==='again'||state.reviews[c.id]?.missed>0);return all;}
function cardWeight(card){const r=state.reviews[card.id];return !r?140:r.due<=Date.now()?200+(r.missed||0)*12:r.missed?70+(r.missed||0)*12:Math.max(5,40-r.count);}
function selectCard(forceNext=true){const cards=cardsByFilter();if(!cards.length)return null;const mode=$('card-filter')?.value||'priority';const ranked=cards.slice().sort((a,b)=>mode==='priority'?cardWeight(b)-cardWeight(a)||a.id.localeCompare(b.id):a.id.localeCompare(b.id));return ranked.find(x=>forceNext&&x.id!==currentCard?.id&&!deckSeen.has(x.id))||ranked.find(x=>x.id!==currentCard?.id)||ranked[0];}
function createVisualCard(card){const visual=illustr[chosenTopic]||illustr.B1;const wrap=elem('article','','v16-flash');const bar=elem('div','','flash-overline');bar.append(elem('span',visual.name),elem('span',`${topicCards().indexOf(card)+1} de ${topicCards().length}`));
 const flip=elem('button','','flash-flip');flip.type='button';flip.setAttribute('aria-label','Virar flashcard para mostrar resposta');flip.setAttribute('aria-pressed',String(showAnswer));
 const inner=elem('div','','flash-flip-inner');const front=elem('div','','flash-face flash-front');const back=elem('div','','flash-face flash-back');
 const art=elem('div','','flash-art');art.innerHTML=visual.svg;front.append(art,elem('span','PERGUNTA · RECUPERAÇÃO ATIVA','face-label'),elem('h3',card.front));
 back.append(elem('span','RESPOSTA COMENTADA','face-label'),elem('h3',card.back),elem('p','Explique com suas palavras antes de avançar. A imagem representa o assunto, não substitui a explicação.','mini-note'));
 front.setAttribute('aria-hidden',String(showAnswer));back.setAttribute('aria-hidden',String(!showAnswer));inner.append(front,back);flip.append(inner);
 if(showAnswer)flip.classList.add('turned');flip.onclick=()=>{showAnswer=!showAnswer;flip.classList.toggle('turned',showAnswer);flip.setAttribute('aria-pressed',String(showAnswer));flip.setAttribute('aria-label',showAnswer?'Voltar à pergunta':'Virar flashcard para mostrar resposta');front.setAttribute('aria-hidden',String(showAnswer));back.setAttribute('aria-hidden',String(!showAnswer));ratings.hidden=!showAnswer;reveal.textContent=showAnswer?'Ocultar resposta':'Virar e revelar';};
 const actions=elem('div','','flash-actions');const reveal=elem('button','Virar e revelar','btn primary');reveal.type='button';reveal.onclick=()=>flip.click();const ratings=elem('div','','rating-buttons');ratings.hidden=!showAnswer;
 for(const [value,label] of [['again','↻ Rever'],['good','✓ Lembrei'],['easy','★ Dominei']]){const b=elem('button',label,'btn secondary');b.type='button';b.dataset.rate=value;b.onclick=()=>rateCard(value);ratings.append(b);}
 const next=elem('button','Próximo cartão →','btn subtle');next.onclick=()=>newCard(true);actions.append(reveal,ratings,next);
 const helper=elem('p','Toque no cartão para virá-lo. Marque o quanto lembrou: a revisão será planejada no próprio navegador.','flash-hint');wrap.append(bar,flip,actions,helper);return wrap;}
function newCard(forceNext=true){const out=$('study-output');out.replaceChildren();const cards=cardsByFilter();if(!cards.length){const isDueOnly=$('card-filter')?.value==='due';out.append(elem('div',isDueOnly?'Nenhum flashcard vencido neste momento. Selecione “Todos os cartões” para continuar.':'Nenhum cartão corresponde ao filtro. Tente “Todos os cartões”.','empty-study'));currentCard=null;return;}
 currentCard=selectCard(forceNext);deckSeen.add(currentCard.id);showAnswer=false;out.append(createVisualCard(currentCard));renderMetrics();}
function rateCard(rating){if(!currentCard||!showAnswer)return;const last=state.reviews[currentCard.id]||{count:0,ease:2.5,interval:0,missed:0};let interval=last.interval||0,ease=last.ease||2.5;
 if(rating==='again'){interval=0;ease=Math.max(1.3,ease-.18);}else if(rating==='good'){interval=last.count===0?1:Math.min(90,Math.max(1,Math.round((interval||1)*ease)));}else{ease=Math.min(3,ease+.12);interval=last.count===0?3:Math.min(120,Math.max(3,Math.round((interval||1)*ease*1.2)));}
 state.reviews[currentCard.id]={count:last.count+1,seen:Date.now(),due:Date.now()+(rating==='again'?10*60000:interval*MS_DAY),ease,interval,missed:last.missed+(rating==='again'?1:0),rating};saveState();renderMetrics();newCard(true);}
function demoQuestion(){const qs=topicQuestions();const out=$('study-output');out.replaceChildren();if(!qs.length)return out.append(elem('p','Não há questões disponíveis nesta disciplina.'));const q=qs[qIndex++%qs.length];const box=elem('div','','quiz-box');box.append(elem('div',`Questão ${qs.indexOf(q)+1} de ${qs.length} · Julgue o item`,'quiz-overline'),elem('h3',q.text));const actions=elem('div','','actions');for(const [lab,val] of [['Certo',true],['Errado',false]]){const b=elem('button',lab,'btn secondary');b.onclick=()=>{const correct=val===q.correct,record=state.questions[q.id]||{total:0,correct:0};record.total++;if(correct)record.correct++;state.questions[q.id]=record;saveState();actions.replaceChildren();const feed=elem('div','','quiz-feedback');feed.append(elem('strong',correct?'✓ Resposta correta':'Resposta diferente do gabarito'),elem('p',q.explanation));actions.append(feed,elem('button','Próxima questão →','btn primary'));actions.lastChild.onclick=demoQuestion;renderMetrics();};actions.append(b);}box.append(actions);out.append(box);}
function renderMetrics(){if(!demo)return;const cards=demo.cards||[];const reviewed=cards.filter(c=>state.reviews[c.id]),due=cards.filter(isDue);const answers=Object.values(state.questions);const total=answers.reduce((s,x)=>s+x.total,0),correct=answers.reduce((s,x)=>s+x.correct,0);$('kpi-reviews').textContent=String(reviewed.length);$('kpi-due').textContent=String(due.length);$('kpi-questions').textContent=String(total);$('kpi-accuracy').textContent=total?Math.round(correct/total*100)+'%':'—';const pct=Math.round(reviewed.length/cards.length*100)||0;$('demo-progress').setAttribute('aria-valuenow',String(pct));$('demo-progress-bar').style.width=pct+'%';$('progress-caption').textContent=`${reviewed.length} de ${cards.length} cartões estudados`;}
function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function renderPlan(){const root=$('starter-plan');if(!root)return;root.replaceChildren();const mins=state.dailyMinutes;const now=new Date();const intro=elem('p',`Sua missão: ${mins} minutos por dia, combinando leitura, uma questão e flashcards. Você pode começar sem licença. A trilha é orientativa.`, 'muted');root.append(intro);
 const list=elem('div','','plan-days');for(let i=0;i<7;i++){const day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),key=dateKey(day),done=state.dayPlan[key]==='done';const row=elem('label','','plan-day');const cb=document.createElement('input');cb.type='checkbox';cb.checked=done;cb.onchange=()=>{state.dayPlan[key]=cb.checked?'done':'pending';saveState();renderPlan();};const text=elem('div','', 'plan-day-content');text.append(elem('strong',i===0?'Hoje · '+['Entenda o conceito','Leia um caso','Revise os erros','Explique a alguém','Aplique no cotidiano','Questões comentadas','Faça revisão livre'][i]:'Dia '+(i+1)+' · '+['Entenda o conceito','Leia um caso','Revise os erros','Explique a alguém','Aplique no cotidiano','Questões comentadas','Faça revisão livre'][i]),elem('small',`Sessão de ${mins} minutos · ${i%2===0?'Flashcards + leitura':'Questão + explicação'}`));row.append(cb,text);list.append(row);}root.append(list);}
function download(name,content){const blob=new Blob([content],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);}
function exportProgress(){download('passe_concurso_progresso_v17_1.json',JSON.stringify({app:'Passe para o Concurso',version:16,data:state},null,2));notice('Backup preparado. Guarde-o em local seguro.');}
async function importProgress(file){try{if(!file||file.size>500000)throw Error('Arquivo inválido ou maior que 500 KB.');const raw=JSON.parse(await file.text());if(raw?.app!=='Passe para o Concurso'||raw?.version!==16||!raw.data)throw Error('Formato não reconhecido.');state=validateState(raw.data);saveState();$('study-minutes').value=String(state.dailyMinutes);renderMetrics();renderPlan();notice('Dados importados e validados.');}catch(e){notice('Não foi possível importar: '+e.message);}finally{$('import-progress').value='';}}
function resetProgress(){if(!confirm('Excluir somente suas revisões e questões neste navegador?'))return;state=validateState(null);saveState();$('study-minutes').value=String(state.dailyMinutes);deckSeen.clear();renderPlan();renderMetrics();$('study-output').replaceChildren();notice('Progresso de estudos reiniciado.');}
function renderConcepts(){const t=currentTopic();if(!t)return;const target=$('concepts');target.replaceChildren();for(const node of t.concepts){const d=elem('div','','concept');d.append(elem('strong',node.title),elem('p',node.detail));target.append(d);} $('study-output').replaceChildren();currentCard=null;deckSeen.clear();renderTutorSuggestions();if($('tutor-output'))$('tutor-output').replaceChildren(elem('p','Escolha uma pergunta sugerida ou digite sua dúvida. As respostas usam apenas a biblioteca demonstrativa.','tutor-hint'));}
const conceptIndex=()=>demo.topics.flatMap(t=>t.concepts.map(c=>({id:t.id,area:t.title,title:c.title,detail:c.detail,caveat:c.caveat||'',aliases:c.aliases||[],search:norm(`${t.title} ${c.title} ${(c.aliases||[]).join(' ')} ${c.detail} ${c.caveat||''}`)})));
function retrieval(query){const normalized=norm(query),ts=[...new Set(tokens(query))];if(!ts.length)return [];const index=conceptIndex();const scored=index.map(c=>{const name=norm(c.title),area=norm(c.area),desc=norm(c.detail),aliasText=norm(c.aliases.join(' '));let value=0,matched=[];for(const t of ts){let add=0;if(name.split(/\s+/).includes(t))add=12;else if(name.includes(t))add=7;else if(aliasText.includes(t))add=6;else if(desc.includes(t))add=2.5;else if(area.includes(t))add=1;if(add){value+=add;matched.push(t);}}if(name.length>=5&&normalized.includes(name))value+=24;const coverage=matched.length/ts.length;value*=0.65+0.7*coverage;return {...c,score:value,coverage,matched};}).filter(c=>c.score>=5&&c.coverage>=0.25).sort((a,b)=>b.score-a.score||b.coverage-a.coverage);return scored.slice(0,6);}
function separateConcepts(query,items){const asked=new Set(tokens(query));const direct=items.filter(x=>tokens(x.title).filter(t=>t.length>2).some(t=>asked.has(t)));const unique=[];for(const item of direct){if(!unique.some(x=>x.title===item.title))unique.push(item);if(unique.length===2)break;}return unique;}
function askTutor(){const query=$('ask-input').value.trim(),out=$('tutor-output');out.replaceChildren();if(query.length<4){out.append(elem('p','Digite uma pergunta um pouco mais específica.','tutor-hint'));return;}const results=retrieval(query);const compare=/diferenc|compar|versus|distin|contraste/.test(norm(query));const best=results[0];if(!best||best.score<7||best.coverage<0.3){out.append(elem('div','Não encontrei evidência local suficiente para responder com segurança. Tente informar a disciplina e o conceito, ou consulte uma fonte oficial. Não vou completar lacunas com suposições.','tutor-refusal'));return;}const answer=elem('article','','tutor-response'),head=elem('div','','tutor-response-head');head.append(elem('strong','Resposta fundamentada na base local'),elem('span','Recuperação por relevância • conteúdo autoral'));answer.append(head);if(compare){const pair=separateConcepts(query,results);if(pair.length===2){answer.append(elem('h4',`${pair[0].title} × ${pair[1].title}`),elem('p',`${pair[0].title}: ${pair[0].detail}`),elem('p',`${pair[1].title}: ${pair[1].detail}`));}else{answer.append(elem('h4','Comparação não confirmada'),elem('p','A base local recuperou apenas um conceito com evidência suficiente. Informe os dois termos que deseja comparar.'));}}else{answer.append(elem('h4',best.title),elem('p',best.detail));}if(best.caveat)answer.append(elem('p',`Atenção: ${best.caveat}`,'tutor-caveat'));const ref=elem('div','','tutor-sources');ref.append(elem('strong','Conteúdos locais relacionados'));for(const item of results.slice(0,3)){ref.append(elem('p',`${item.title} · ${item.area} — ${item.detail}`));}answer.append(ref);const qs=demo.questions.filter(q=>q.topic===best.id);if(qs.length){const terms=tokens(query);const ranked=qs.map(x=>({x,s:terms.filter(t=>norm(x.text+' '+x.explanation).includes(t)).length})).sort((a,b)=>b.s-a.s);if(ranked[0]?.s>0){const q=ranked[0].x,block=elem('div','','tutor-application');block.append(elem('strong','Aplique em questão'),elem('p',q.text),elem('small',q.explanation));answer.append(block);}}answer.append(elem('p',`Prática de recuperação: explique “${best.title}” com suas palavras e dê um exemplo próprio.`,'tutor-practice'));answer.append(elem('p','Limite: o tutor é local, não consulta a internet nem um modelo generativo. A resposta depende da cobertura e da atualização desta biblioteca. Para normas vigentes, confirme sempre a fonte oficial.','tutor-limit'));out.append(answer);}
function renderTutorSuggestions(){const root=$('ask-suggestions');root.replaceChildren();const map={B1:['Qual a diferença entre Estado e governo?','O que é legitimidade?','Explique pluralismo'],C2:['Qual a diferença entre transparência ativa e passiva?','O que é acesso parcial?','O que é dado pessoal sensível?'],S2:['Qual a diferença entre monolito e microsserviços?','O que é Spring Boot?','Explique injeção de dependências']};for(const text of map[chosenTopic]||[]){const b=elem('button',text,'chip');b.type='button';b.onclick=()=>{$('ask-input').value=text;askTutor();};root.append(b);}}
function askRandom(){const chips=[...$('ask-suggestions').querySelectorAll('button')];if(!chips.length)return;chips[Math.floor(Math.random()*chips.length)].click();}
async function init(){
 const bind=(id,event,handler)=>{const el=$(id);if(el)el.addEventListener(event,handler);else console.warn('[Passe] Elemento opcional ausente:',id);};
 const on=(id,event,handler)=>{const el=$(id);if(el)el[event]=handler;else console.warn('[Passe] Elemento opcional ausente:',id);};
 bind('copy-pix','click',copyPixKey);
 const demoButton=$('btn-demo');if(demoButton)demoButton.onclick=()=>$('demo')?.scrollIntoView({behavior:'smooth'});
 on('google','onclick',startGoogle);on('email-form','onsubmit',login);on('register','onclick',signup);on('logout','onclick',logout);on('refresh-license','onclick',loadAccount);
 $('accept-btn').onclick=acceptTerms;$('open-premium').onclick=showPremium;$('close-premium').onclick=()=>{$('premium-frame').hidden=true;$('premium-app').srcdoc='';$('premium-app').src='about:blank';};$('next-question').onclick=demoQuestion;$('next-card').onclick=()=>newCard(true);
 $('card-filter').onchange=()=>{deckSeen.clear();currentCard=null;$('study-output').replaceChildren();notice('Filtro atualizado. Toque em “Treinar flashcard” para iniciar.');};$('study-minutes').onchange=()=>{state.dailyMinutes=Number($('study-minutes').value);saveState();renderPlan();};
 $('export-progress').onclick=exportProgress;$('import-progress').onchange=e=>importProgress(e.target.files[0]);$('reset-progress').onclick=resetProgress;$('ask-btn').onclick=askTutor;$('ask-random').onclick=askRandom;
 loadState();$('study-minutes').value=String(state.dailyMinutes);
 try{const response=await fetch('./demo.json',{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);demo=await response.json();if(!Array.isArray(demo.topics)||!Array.isArray(demo.cards)||!Array.isArray(demo.questions))throw Error('Biblioteca demonstrativa inválida.');
 const select=$('topic');for(const t of demo.topics)select.add(new Option(t.title,t.id));chosenTopic=demo.topics[0]?.id||'';select.onchange=()=>{chosenTopic=select.value;renderConcepts();};renderConcepts();renderMetrics();renderPlan();}
 catch(e){msg('Biblioteca demonstrativa indisponível: '+e.message,true);}
 paintAccount();paintLicense();loadPlans();if(configured)await initAuth();else msg('Conteúdo disponível gratuitamente. A autenticação é opcional.');
}
init().catch(error=>{console.error('[Passe] Falha crítica na inicialização:',error);const alert=$('system-alert');if(alert){alert.textContent='O aplicativo encontrou um erro ao iniciar. Atualize a página; se persistir, informe o suporte.';alert.className='msg error';}});
