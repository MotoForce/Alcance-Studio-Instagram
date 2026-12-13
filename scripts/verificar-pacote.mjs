import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(new URL('..',import.meta.url).pathname);
const cfg=JSON.parse(fs.readFileSync(path.join(root,'wrangler.jsonc'),'utf8'));
function requireIt(cond,msg){if(!cond)throw Error(msg);}
requireIt(cfg.name==='passe-para-o-concurso','Nome de Worker inesperado');
requireIt(cfg.main==='src/worker.mjs','Arquivo Worker não reconhecido');
requireIt(cfg.assets?.directory==='./public','Diretório público incorreto');
requireIt(cfg.assets?.run_worker_first?.includes('/api/*'),'Rotas API não serão executadas primeiro');
requireIt(cfg.d1_databases?.[0]?.binding==='DB','Binding D1 incorreto');
requireIt(cfg.kv_namespaces?.[0]?.binding==='PREMIUM_KV','Binding KV incorreto');
requireIt(/^[0-9a-f-]{36}$/i.test(cfg.d1_databases?.[0]?.database_id||''),'ID D1 ausente — executar npm run configurar');
requireIt(/^[0-9a-f]{32}$/i.test(cfg.kv_namespaces?.[0]?.id||''),'ID KV ausente — executar npm run configurar');
requireIt(fs.existsSync(path.join(root,'private_upload','premium.html')),'Conteúdo privado ausente');
const files=fs.readdirSync(path.join(root,'public'));
requireIt(!files.includes('premium.html'),'ERRO: Premium exposto na pasta pública');
console.log('Estrutura verificada localmente. Ainda falta verificar Cloudflare e Kiwify em produção.');
