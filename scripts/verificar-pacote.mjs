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
requireIt(fs.existsSync(path.join(root,'public','index.html')),'Página inicial ausente');
requireIt(fs.existsSync(path.join(root,'public','biblioteca.html')),'Biblioteca pública ausente');
requireIt(fs.existsSync(path.join(root,'public','demo.json')),'Base local ausente');
requireIt(fs.existsSync(path.join(root,'.github','workflows','deploy-cloudflare.yml')),'Workflow ausente');
const index=fs.readFileSync(path.join(root,'public','index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'public','app.js'),'utf8');
const lib=fs.readFileSync(path.join(root,'public','biblioteca.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'public','sw.js'),'utf8');
requireIt(index.includes('Versão 18.0'),'Versão divergente no index');
requireIt(index.includes('id="copy-pix"'),'Botão PIX ausente');
requireIt(app.includes("navigator.clipboard.writeText(PIX_KEY)"),'Clipboard API ausente');
requireIt(app.includes("document.execCommand('copy')") && app.includes("document.createElement('textarea')"),'Fallback de cópia compatível ausente');
requireIt(lib.includes('function switchTo(view)'), 'Navegação ausente');
for(const view of ['inicio','edital','aulas','questoes','simulados','flashcards','mapas','discursivas','mentor','qa','dados']){
 requireIt(lib.includes('id="view-'+view+'"'),'Seção de navegação ausente: '+view);
}
requireIt(lib.includes('v18.0'),'Versão divergente na biblioteca');
for(const lot of ['lote-01-pcc-2001-2052.json','lote-02-pcc-2053-3045.json','lote-03-pcc-3046-4038.json','lote-04-final-pcc-4039-5000.json']) requireIt(sw.includes('/expansao/'+lot),'Lote ausente do cache PWA: '+lot);
console.log('QA local 18.0: estrutura, biblioteca, PIX, navegação, assets e bindings verificados. Deploy ainda requer validação em produção.');
