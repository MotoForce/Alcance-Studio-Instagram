import fs from 'node:fs';
import vm from 'node:vm';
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
for (const match of lib.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
  if (/application\/json/i.test(match[1]) || !match[2].trim()) continue;
  new vm.Script(match[2], {filename:'biblioteca.html:inline-script'});
}

requireIt(index.includes('Versão 18.0'),'Versão divergente no index');
requireIt(index.includes('id="copy-pix"'),'Botão PIX ausente');
requireIt(app.includes("navigator.clipboard.writeText(PIX_KEY)"),'Clipboard API ausente');
requireIt(!app.includes('document.execCommand(\'copy\')'),'Fallback de cópia obsoleto ainda presente');
requireIt(lib.includes('function switchTo(view)'), 'Navegação ausente');
requireIt(lib.includes('document.addEventListener(\'click\''), 'Delegação global de navegação ausente');
requireIt(lib.includes("button.addEventListener('click'"), 'Fallback direto dos menus ausente');
requireIt(lib.includes("target.prepend(notice)"), 'Tratamento de falha na renderização ausente');
requireIt(!lib.includes("órgãos públicos:1"), 'Chave com espaço sem aspas no índice do tutor');
requireIt(lib.includes("'órgãos públicos':1"), 'Índice do tutor com chave textual corrigida');
const navViews=[...lib.matchAll(/class="[^"]*\\bnavbtn\\b[^"]*"[^>]*data-view="([^"]+)"/g)].map(m=>m[1]);
for(const view of navViews) requireIt(lib.includes('id="view-'+view+'"'), 'Menu sem seção correspondente: '+view);

for(const view of ['inicio','edital','aulas','questoes','simulados','flashcards','mapas','discursivas','mentor','qa','dados']){
 requireIt(lib.includes('id="view-'+view+'"'),'Seção de navegação ausente: '+view);
}
console.log('QA local 18.0.1: sintaxe, estrutura, PIX, navegação delegada/direta, seções, assets e bindings verificados. Testes visuais e deploy ainda requerem validação em produção.');
