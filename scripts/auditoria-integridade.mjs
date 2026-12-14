import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const excluded = new Set(['.git', 'node_modules', '.wrangler']);
const rows = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).split(path.sep).join('/');
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile()) {
      const data = fs.readFileSync(full);
      rows.push({
        path: rel,
        bytes: data.length,
        sha256: crypto.createHash('sha256').update(data).digest('hex')
      });
    }
  }
}
walk(root);
rows.sort((a,b)=>a.path.localeCompare(b.path));
const output = {
  generatedAt: new Date().toISOString(),
  algorithm: 'SHA-256',
  note: 'Hash por arquivo no working tree. Para hash do pacote ZIP, execute sha256sum sobre o ZIP final.',
  files: rows
};
fs.writeFileSync(path.join(root, 'INVENTARIO_SHA256.json'), JSON.stringify(output, null, 2) + '\n');
console.log(`Inventário SHA-256 criado: ${rows.length} arquivos.`);
