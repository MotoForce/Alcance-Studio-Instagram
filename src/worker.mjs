/**
 * Passe para o Concurso — Cloudflare Worker + D1 + KV + Firebase Auth.
 * Copyright © 2026 Nailson Rodrigues de Lima.
 * O conteúdo Premium NUNCA pertence aos assets públicos.
 */
const encoder = new TextEncoder();
const TERMS_FALLBACK = '2026-10-28-v4';
// Licencas em dias corridos: promocional 15 dias e regular 60 dias, contados em periodos de 24 horas.
let cachedKeys = { keys: null, until: 0 };
const respond = (body, status=200, extras={}) => new Response(JSON.stringify(body), { status, headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extras} });
const error = (msg, status=400) => respond({error:msg},status);
const lower = v => typeof v === 'string' ? v.toLowerCase().trim() : '';
const emailOK = s => s.length<=250 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const urlSafeDecode = v => Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-v.length%4)%4)),c=>c.charCodeAt(0));
const decodedJSON = v => JSON.parse(new TextDecoder().decode(urlSafeDecode(v)));
const textHex = async v => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(v)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const iso = d => new Date(d).toISOString();

async function verifyFirebase(req,env) {
 const bearer = /^Bearer ([\w.\-]+)$/i.exec(req.headers.get('authorization')||'')?.[1];
 const project = env.FIREBASE_PROJECT_ID;
 if (!bearer || !project || project==='CONFIGURE_FIREBASE_PROJECT_ID') return null;
 const parts=bearer.split('.');
 if(parts.length!==3 || parts.some(x=>x.length>10000))return null;
 let head,claims;
 try{head=decodedJSON(parts[0]);claims=decodedJSON(parts[1]);}catch{return null;}
 const now=Math.floor(Date.now()/1000);
 if(head?.alg!=='RS256'||typeof head.kid!=='string'||head.kid.length>160||
   claims.aud!==project||claims.iss!==`https://securetoken.google.com/${project}`||
   !claims.sub||typeof claims.sub!=='string'||claims.sub.length>128||
   !Number.isFinite(claims.exp)||claims.exp<=now||
   !Number.isFinite(claims.iat)||claims.iat>now+60||
   !Number.isFinite(claims.auth_time)||claims.auth_time>now+60||
   claims.email_verified!==true||!emailOK(lower(claims.email)))return null;
 try {
   if(!cachedKeys.keys||cachedKeys.until<Date.now()||!cachedKeys.keys.some(x=>x.kid===head.kid)){
     const r=await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
     if(!r.ok) return null;
     const body=await r.json();
     if(!Array.isArray(body.keys)||body.keys.length>30)return null;
     const maxAge=/max-age=(\d+)/.exec(r.headers.get('cache-control')||'');
     cachedKeys={keys:body.keys,until:Date.now()+Math.max(60, Math.min(Number(maxAge?.[1]||600),3600))*1000};
   }
   const jwk=cachedKeys.keys.find(x=>x.kid===head.kid&&x.kty==='RSA');
   if(!jwk)return null;
   const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
   const signature=urlSafeDecode(parts[2]);
   const ok=await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,signature,encoder.encode(parts.slice(0,2).join('.')));
   if(!ok)return null;
   return {uid:claims.sub,email:lower(claims.email)};
 }catch{return null;}
}

async function getLicense(db,email){
 const now=new Date().toISOString();
 return await db.prepare(`SELECT l.product_id,l.valid_until,l.status FROM licenses l JOIN products p ON p.product_id=l.product_id
    WHERE l.customer_email=? AND l.status IN ('active','canceled','late') AND l.valid_until>? AND p.active=1
    ORDER BY l.valid_until DESC LIMIT 1`).bind(email,now).first();
}
async function getTerms(db,uid,termsVersion){
 return !!(await db.prepare('SELECT 1 AS ok FROM terms_acceptance WHERE uid=? AND terms_version=? LIMIT 1')
 .bind(uid,termsVersion).first());
}
function paymentKind(body) {
 const evt=String(body.webhook_event_type||'').toLowerCase();
 const status=String(body.order_status||'').toLowerCase();
 if(['order_refunded','purchase_refunded'].includes(evt)||status==='refunded')return 'refunded';
 if(['chargeback','order_chargeback','purchase_chargeback'].includes(evt)||['chargeback','chargedback'].includes(status))return 'chargeback';
 if(['subscription_renewed','subscription_paid'].includes(evt))return 'renewed';
 if(['subscription_canceled','subscription_cancelled'].includes(evt))return 'canceled';
 if(['subscription_late','subscription_expired'].includes(evt))return 'late';
 if(['order_approved','purchase_approved'].includes(evt)||['paid','approved'].includes(status))return 'paid';
 return null;
}
async function verifyKiwifySignature(raw, supplied, secret){
 if(!secret||!(/^[a-f0-9]{40}$/i.test(supplied)))return false;
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-1'},false,['sign']);
 const sig=await crypto.subtle.sign('HMAC',key,encoder.encode(raw));
 const hex=Array.from(new Uint8Array(sig)).map(x=>x.toString(16).padStart(2,'0')).join('');
 let diff=0;for(let i=0;i<40;i++)diff |= hex.charCodeAt(i)^supplied.toLowerCase().charCodeAt(i);
 return diff===0;
}
async function kiwify(req,env,url){
 if(!env.KIWIFY_WEBHOOK_TOKEN||!env.KIWIFY_STORE_ID)return error('Webhook não configurado',503);
 if(Number(req.headers.get('content-length')||0)>200000)return error('Payload grande',413);
 const raw=await req.text();if(raw.length>200000)return error('Payload grande',413);
 const signature=url.searchParams.get('signature')||'';
 if(!await verifyKiwifySignature(raw,signature,env.KIWIFY_WEBHOOK_TOKEN))return error('Assinatura inválida',401);
 let body;try{body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))throw Error();}
 catch{return error('JSON inválido',400);}
 if(String(body.store_id||'')!==env.KIWIFY_STORE_ID)return error('Loja não autorizada',403);
 const kind=paymentKind(body);if(!kind)return respond({ok:true,action:'ignored'});
 const productId=String(body.Product?.product_id||'');
 const orderId=String(body.order_id||'');
 const email=lower(body.Customer?.email);
 if(!emailOK(email)||!productId||productId.length>140||!orderId||orderId.length>160)return error('Campos da transação inválidos',422);
 const product=await env.DB.prepare('SELECT duration_days,duration_months,offer_type,price_cents FROM products WHERE product_id=? AND active=1').bind(productId).first();
 if(!product)return error('Produto não autorizado',403);
 if(!(['promo','bimestral'].includes(product.offer_type)))return error('Oferta não cadastrada',403);
 if(product.offer_type==='promo'&&(Number(product.duration_days)!==15||Number(product.price_cents)!==990))return error('Configuração da oferta promocional inválida',503);
 if(product.offer_type==='bimestral'&&(Number(product.duration_days)!==60||Number(product.price_cents)!==9900))return error('Configuração da oferta bimestral inválida',503);
 if(product.offer_type==='promo'&&kind==='renewed')return respond({ok:true,action:'ignored_promo_renewal'});
 const rawStamp=String(body.updated_at||body.approved_date||body.created_at||'');
 let eventAt=new Date().toISOString();
 // Timestamp sem offset não tem interpretação inequívoca. Usa data de recebimento.
 if(/^\d{4}-\d\d-\d\dT.+(Z|[+-]\d\d:\d\d)$/.test(rawStamp)){
    const t=new Date(rawStamp); if(!Number.isFinite(t.getTime())||t.getTime()>Date.now()+300000)return error('Data inválida',422);
    eventAt=t.toISOString();
 }
 const eid=(await textHex(`${orderId}:${kind}:${raw}`)).slice(0,64);
 const already=await env.DB.prepare('SELECT event_id FROM payment_events WHERE event_id=?').bind(eid).first();
 if(already)return respond({ok:true,action:'duplicate'});
 const previous=await env.DB.prepare('SELECT valid_until,status,last_event_at,last_event_id FROM licenses WHERE order_id=?').bind(orderId).first();
 const now=new Date();
 const base=kind==='renewed'&&previous&&new Date(previous.valid_until)>now?new Date(previous.valid_until):now;
 const nextUntil = ['paid','renewed'].includes(kind) ? new Date(base.getTime()+Number(product.duration_days)*86400000).toISOString()
  : previous?.valid_until || now.toISOString();
 const newStatus=({paid:'active',renewed:'active',canceled:'canceled',late:'late',refunded:'refunded',chargeback:'chargeback'})[kind];
 const eventIns=env.DB.prepare(`INSERT OR IGNORE INTO payment_events(event_id,order_id,product_id,event_type,event_at) VALUES (?,?,?,?,?)`).bind(eid,orderId,productId,kind,eventAt);
 // Eventos em atraso não revogam transações mais recentes; repetição de pagamento inicial não acrescenta dias.
 const licIns=env.DB.prepare(`INSERT INTO licenses(order_id,customer_email,product_id,status,valid_until,last_event_at,last_event_id,updated_at)
 SELECT ?,?,?,?,?,?,?,CURRENT_TIMESTAMP WHERE ? <> 'promo' OR EXISTS (SELECT 1 FROM promo_redemptions WHERE customer_email=? AND order_id=?)

 ON CONFLICT(order_id) DO UPDATE SET
 customer_email=excluded.customer_email,product_id=excluded.product_id,
 status=excluded.status,
 valid_until=CASE WHEN excluded.status='active' AND licenses.status='active' AND ?='paid' THEN licenses.valid_until ELSE excluded.valid_until END,
 last_event_at=excluded.last_event_at,last_event_id=excluded.last_event_id,updated_at=CURRENT_TIMESTAMP
 WHERE excluded.last_event_at>licenses.last_event_at AND excluded.last_event_id<>licenses.last_event_id`)
 .bind(orderId,email,productId,newStatus,nextUntil,eventAt,eid,product.offer_type,email,orderId,kind);
 // D1: batch atomico impede que um segundo pedido promocional receba licenca.
 // Reembolso nao elimina o historico de utilizacao da promocao (1 vez por email).
 const redeem=env.DB.prepare(`INSERT OR IGNORE INTO promo_redemptions(customer_email,order_id)
  SELECT ?,? WHERE ?='promo' AND ?='paid'`).bind(email,orderId,product.offer_type,kind);
 await env.DB.batch([redeem,eventIns,licIns]);
 if(product.offer_type==='promo'){
   const owner=await env.DB.prepare('SELECT order_id FROM promo_redemptions WHERE customer_email=?').bind(email).first();
   if(owner && owner.order_id!==orderId){
     console.warn('Segundo pedido promocional bloqueado: requer conciliacao/possivel reembolso');
     return respond({ok:true,action:'duplicate_promo_blocked',requires_reconciliation:true});
   }
 }
 return respond({ok:true,action:kind});
}

export default {async fetch(req,env){
 const u=new URL(req.url);
 if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 const path=u.pathname;
 if(req.method==='OPTIONS')return new Response(null,{status:204});
 try{
   if(path==='/api/health')return respond({ok:true,service:'Passe para o Concurso',version:'18.1.1'});
   if(path==='/api/webhook/kiwify')return req.method==='POST'?await kiwify(req,env,u):error('Método não permitido',405);
   if(path==='/api/catalog'){
     const out=await env.DB.prepare('SELECT product_id,name,duration_days,duration_months,offer_type,price_cents,checkout_url FROM products WHERE active=1 AND sales_enabled=1 AND offer_type IS NOT NULL ORDER BY price_cents').all();
     return respond({plans:out.results||[]});
   }
   const me=await verifyFirebase(req,env);
   if(!me)return error('Entre com Google ou e-mail verificado',401);
   const version=env.TERMS_VERSION||TERMS_FALLBACK;
   if(path==='/api/eligibility'){
     const used=await env.DB.prepare('SELECT order_id FROM promo_redemptions WHERE customer_email=? LIMIT 1').bind(me.email).first();
     return respond({can_purchase:true,promo_used:!!used});
   }
   if(path==='/api/consent'){
     if(req.method!=='POST')return error('Método não permitido',405);
     let body;try{body=await req.json();}catch{return error('JSON inválido',400);}
     if(body?.accept!==true||body?.version!==version)return error('Contrato atual não aceito',422);
     await env.DB.prepare('INSERT OR IGNORE INTO terms_acceptance(uid,terms_version) VALUES(?,?)').bind(me.uid,version).run();
     return respond({ok:true,version});
   }
   const [license,accepted]=await Promise.all([getLicense(env.DB,me.email),getTerms(env.DB,me.uid,version)]);
   const past=license?null:await env.DB.prepare('SELECT 1 AS expired FROM licenses WHERE customer_email=? AND valid_until<=? AND status IN (\'active\',\'canceled\',\'late\') LIMIT 1').bind(me.email,new Date().toISOString()).first();
   if(path==='/api/status')return respond({expired:!!past,email:me.email,access:license&&accepted?'premium':'demo',has_license:!!license,
    terms_accepted:accepted,terms_version:version,expires_at:license?.valid_until||null});
   if(path==='/api/premium'){
     if(req.method!=='GET')return error('Método não permitido',405);
     if(!license||!accepted)return error('Licença Premium ativa e contrato aceito são obrigatórios',403);
     const html=await env.PREMIUM_KV.get('premium-html-v15','text');
     if(!html)return error('Conteúdo Premium não instalado no armazenamento privado',503);
     return new Response(html,{status:200,headers:{'content-type':'text/html; charset=utf-8','cache-control':'private,no-store,max-age=0',
      'x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; font-src 'self'"}});
   }
   return error('Recurso inexistente',404);
 }catch(e){console.error('Falha do gateway:', e instanceof Error ? e.name :'unexpected');return error('Falha temporária no serviço',500);}
}};
