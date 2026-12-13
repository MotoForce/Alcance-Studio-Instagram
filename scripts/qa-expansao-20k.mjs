import fs from 'node:fs';

const file = process.argv[2] || 'public/biblioteca.html';
const target = 20000;
const html = fs.readFileSync(file, 'utf8');
const match = html.match(/<script id="data-json" type="application\/json">([\s\S]*?)<\/script>/);
if (!match) throw new Error('Bloco data-json não encontrado.');
const data = JSON.parse(match[1]);
const questions = data.questions || [];
const topics = new Set((data.topics || []).map(x => x.id));
const errors = [];
const warnings = [];
const ids = new Set();
const texts = new Map();
const byTopic = {};
const byStatus = {};
const byKind = {};
let newCount = 0;
let oldCount = 0;

for (const q of questions) {
  if (!q.id || ids.has(q.id)) errors.push('ID ausente ou duplicado: ' + (q.id || '(vazio)'));
  ids.add(q.id);
  const n = Number(String(q.id).replace(/^PCC-/, ''));
  if (Number.isInteger(n) && n >= 2001 && n <= 20000) newCount++;
  else if (Number.isInteger(n) && n >= 1 && n <= 2000) oldCount++;
  if (!topics.has(q.topic)) errors.push('Eixo inválido em ' + q.id + ': ' + q.topic);
  if (!q.text || typeof q.correct !== 'boolean' || !q.explanation || !q.kind || !q.level) errors.push('Estrutura incompleta: ' + q.id);
  const normalized = String(q.text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (normalized && texts.has(normalized)) errors.push('Enunciado duplicado: ' + q.id + ' e ' + texts.get(normalized));
  else if (normalized) texts.set(normalized, q.id);
  byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  const status = q.qaStatus || 'sem_status';
  byStatus[status] = (byStatus[status] || 0) + 1;
  byKind[q.kind] = (byKind[q.kind] || 0) + 1;
  if (n >= 2001 && n <= 20000 && !/pendente|rascunho|revis/i.test(status)) warnings.push('Novo item sem status explícito de revisão: ' + q.id);
}
if (questions.length !== target) errors.push('Total esperado: ' + target + '; encontrado: ' + questions.length);
if (oldCount !== 2000) errors.push('A base original deveria manter 2.000 IDs PCC-0001 a PCC-2000; encontrados: ' + oldCount);
if (newCount !== 18000) errors.push('A expansão deveria conter 18.000 IDs PCC-2001 a PCC-20000; encontrados: ' + newCount);
if (Object.keys(byTopic).length !== topics.size) errors.push('Nem todos os eixos estão representados.');
const report = {target, actual: questions.length, preservedBase: oldCount, added: newCount, uniqueIds: ids.size, topics: byTopic, statuses: byStatus, kinds: byKind, warnings, errors};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
