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

const manifest=JSON.parse(fs.readFileSync(path.join(root,'public','manifest.webmanifest'),'utf8'));
requireIt(manifest.name==='Passe para o Concurso — Multiconcursos','Nome do PWA incorreto');
requireIt(!/CGU/i.test(manifest.name+' '+manifest.description),'Identidade antiga CGU ainda presente no manifesto');
for (const icon of manifest.icons||[]) {
  const iconPath=path.join(root,'public',icon.src.replace(/^\//,''));
  requireIt(fs.existsSync(iconPath),'Ícone PWA ausente: '+icon.src);
}
for (const icon of ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']) {
  requireIt(fs.existsSync(path.join(root,'public','icons',icon)),'Ícone de instalação ausente: '+icon);
}
const sw=fs.readFileSync(path.join(root,'public','sw.js'),'utf8');
for (const asset of ['/icons/icon-192.png','/icons/icon-512.png','/icons/icon-maskable-512.png','/icons/apple-touch-icon.png']) requireIt(sw.includes(asset),'Ícone não incluído no precache: '+asset);

const index=fs.readFileSync(path.join(root,'public','index.html'),'utf8');
const app=fs.readFileSync(path.join(root,'public','app.js'),'utf8');
const lib=fs.readFileSync(path.join(root,'public','biblioteca.html'),'utf8');
for (const match of lib.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
  if (/application\/json/i.test(match[1]) || !match[2].trim()) continue;
  new vm.Script(match[2], {filename:'biblioteca.html:inline-script'});
}

requireIt(index.includes('Edição 18.1.3'),'Versão divergente no index');
requireIt(index.includes('id="copy-pix"'),'Botão PIX ausente');
requireIt(app.includes("navigator.clipboard.writeText(PIX_KEY)"),'Clipboard API ausente');
requireIt(sw.includes("const PREFIX = 'passe-multiconcursos-'"),'Prefixo de limpeza de cache inconsistente');
requireIt(sw.includes('await self.skipWaiting()'),'Ativação automática do novo Service Worker ausente');
requireIt(sw.includes("'/app.js'") && sw.includes('NETWORK_FIRST'),'Atualização de scripts pela rede ausente');
requireIt(index.includes('Versão 18.1.3'),'Rodapé não alinhado');
requireIt(app.includes("navigator.clipboard.writeText(PIX_KEY)"),'Clipboard API ausente');
requireIt(sw.includes("const PREFIX = 'passe-multiconcursos-'"),'Prefixo de limpeza de cache inconsistente');
requireIt(sw.includes('await self.skipWaiting()'),'Ativação automática do novo Service Worker ausente');
requireIt(sw.includes("'/app.js'") && sw.includes('NETWORK_FIRST'),'Atualização de scripts pela rede ausente');
requireIt(index.includes('Versão 18.1.3'),'Rodapé não alinhado');
requireIt(app.includes("document.execCommand('copy')"),'Fallback de cópia para navegadores móveis ausente');
requireIt(app.includes('field.setSelectionRange(0,PIX_KEY.length)'),'Seleção manual de chave PIX ausente');
requireIt(app.includes("field.remove()"),'Limpeza do campo temporário de cópia ausente');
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

const dataBlock=lib.match(/<script id="data-json" type="application\/json">([\s\S]*?)<\/script>/);
requireIt(!!dataBlock,'Bloco de dados ausente');
const content=JSON.parse(dataBlock[1]);
requireIt(content.questions.length===3170,'Quantidade de questões diferente de 3.170');
requireIt(content.topics.length===26,'Quantidade de eixos diferente de 26');
requireIt(content.cards.length===2080,'Quantidade de flashcards diferente de 2.080');
requireIt(content.expanded.length===52,'Quantidade de aprofundamentos diferente de 52');
requireIt(!/cebraspe|\bcgu\b/i.test(JSON.stringify(content.course.refs)),'Referência antiga de banca/concurso na biblioteca');
requireIt(lib.includes('function mentorNextStep(topic)'),'Recomendação adaptativa do tutor ausente');
requireIt(lib.includes('function mentorQueryHints(query)'),'Expansão de intenção do tutor ausente');
requireIt(lib.includes('Tutor nativo adaptativo'),'Identificação do tutor nativo ausente');
console.log('QA local 18.1.3: sintaxe, estrutura, PIX, navegação, manifesto, ícones PWA, precache e bindings verificados. Testes visuais e deploy ainda requerem validação em produção.');
