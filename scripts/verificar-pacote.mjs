import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('..', import.meta.url).pathname);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'wrangler.jsonc'), 'utf8'));
function requireIt(cond, msg) {
  if (!cond) throw new Error(msg);
}

requireIt(cfg.name === 'passe-para-o-concurso', 'Nome de Worker inesperado');
requireIt(cfg.main === 'src/worker.mjs', 'Arquivo Worker não reconhecido');
requireIt(cfg.assets?.directory === './public', 'Diretório público incorreto');
requireIt(cfg.assets?.run_worker_first?.includes('/api/*'), 'Rotas API não serão executadas primeiro');
requireIt(cfg.d1_databases?.[0]?.binding === 'DB', 'Binding D1 incorreto');
requireIt(cfg.kv_namespaces?.[0]?.binding === 'PREMIUM_KV', 'Binding KV incorreto');
requireIt(/^[0-9a-f-]{36}$/i.test(cfg.d1_databases?.[0]?.database_id || ''), 'ID D1 ausente ou inválido');
requireIt(/^[0-9a-f]{32}$/i.test(cfg.kv_namespaces?.[0]?.id || ''), 'ID KV ausente ou inválido');

// Nesta versão, a biblioteca completa é deliberadamente pública e não existe
// diretório private_upload obrigatório. Validamos o ativo público correto.
requireIt(fs.existsSync(path.join(root, 'public', 'biblioteca.html')), 'Biblioteca pública ausente');
requireIt(!fs.existsSync(path.join(root, 'public', 'premium.html')), 'Arquivo premium legado inesperado na pasta pública');
requireIt(fs.existsSync(path.join(root, '.github', 'workflows', 'deploy-cloudflare.yml')), 'Workflow de publicação ausente');

console.log('Estrutura, biblioteca pública, workflow e bindings D1/KV verificados. Ainda falta validar a conta Cloudflare e testar a aplicação após o deploy.');
