/** Assistente LOCAL. Nunca recebe/salva tokens privados. */
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
const rl=readline.createInterface({input,output});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const kvId=/^[0-9a-f]{32}$/i;
try {
  console.log('Passe para o Concurso — configure IDs públicos dos recursos D1/KV (NÃO cole tokens nem senhas).');
  const d1=(await rl.question('ID do banco D1 (UUID fornecido pelo Wrangler): ')).trim();
  const kv=(await rl.question('ID do namespace KV (32 caracteres hexadecimais): ')).trim();
  if(!uuid.test(d1) || !kvId.test(kv)) throw Error('Formato inválido: confira os IDs de D1 e KV, não o token Kiwify.');
  const file=new URL('../wrangler.jsonc',import.meta.url);
  const cfg=JSON.parse(fs.readFileSync(file,'utf8'));
  if(cfg.name!=='passe-para-o-concurso') throw Error('Nome de Worker inesperado, pare para revisão.');
  cfg.d1_databases=[{binding:'DB',database_name:'passe-concurso-d1',database_id:d1}];
  cfg.kv_namespaces=[{binding:'PREMIUM_KV',id:kv}];
  fs.writeFileSync(file,JSON.stringify(cfg,null,2)+'\n');
  console.log('Vínculos configurados. Execute npm run verificar antes de implantar.');
} catch(err){console.error('Não alterei os segredos: '+err.message);process.exitCode=1;}finally{rl.close();}
