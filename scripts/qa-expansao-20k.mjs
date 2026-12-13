import fs from 'node:fs';

const file = process.argv[2] || 'public/biblioteca.html';
const target = 5000;
const firstNewId = 2001;
const lastNewId = 5000;
const expectedBase = 2000;
const expectedNew = 3000;
const html = fs.readFileSync(file, 'utf8');
const marker = '<script id="data-json" type="application/json">';
const begin = html.indexOf(marker);
const end = begin < 0 ? -1 : html.indexOf('</script>', begin + marker.length);
if (begin < 0 || end < 0) throw new Error('Bloco data-json não encontrado.');
const data = JSON.parse(html.slice(begin + marker.length, end));
const questions = data.questions || [];
const topics = new Set((data.topics || []).map(x => x.id));
const errors = [];
const warnings = [];
const ids = new Set();
const numericIds = new Set();
const texts = new Map();
const byTopic = {};
const byStatus = {};
const byKind = {};
let baseCount = 0;
let newCount = 0;
let correct = 0;
let incorrect = 0;

for (const q of questions) {
  if (!q.id || ids.has(q.id)) errors.push('ID ausente ou duplicado: ' + (q.id || '(vazio)'));
  ids.add(q.id);
  const n = Number(String(q.id).replace(/^PCC-/, ''));
  if (!Number.isInteger(n) || n < 1 || n > lastNewId) errors.push('ID fora do intervalo: ' + q.id);
  else numericIds.add(n);
  if (n >= firstNewId && n <= lastNewId) newCount++;
  else if (n >= 1 && n < firstNewId) baseCount++;
  if (!topics.has(q.topic)) errors.push('Eixo inválido em ' + q.id + ': ' + q.topic);
  if (typeof q.text !== 'string' || q.text.trim().length < 20 ||
      typeof q.correct !== 'boolean' || typeof q.explanation !== 'string' ||
      !q.explanation.trim() || typeof q.kind !== 'string' ||
      !Number.isInteger(q.level) || q.level < 1 || q.level > 5) {
    errors.push('Estrutura incompleta: ' + q.id);
  }
  const normalized = String(q.text || '').normalize('NFD')
    .replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (normalized && texts.has(normalized)) errors.push('Enunciado duplicado: ' + q.id + ' e ' + texts.get(normalized));
  else if (normalized) texts.set(normalized, q.id);
  byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  const status = q.qaStatus || 'sem_status';
  byStatus[status] = (byStatus[status] || 0) + 1;
  byKind[q.kind] = (byKind[q.kind] || 0) + 1;
  if (q.correct === true) correct++;
  else if (q.correct === false) incorrect++;
  if (n >= firstNewId && n <= lastNewId && !/pendente|rascunho|revis/i.test(status)) {
    warnings.push('Novo item sem status explícito de revisão: ' + q.id);
  }
}
for (let n = 1; n <= lastNewId; n++) {
  if (!numericIds.has(n)) errors.push('ID ausente na sequência: PCC-' + String(n).padStart(4, '0'));
}
if (questions.length !== target) errors.push('Total esperado: ' + target + '; encontrado: ' + questions.length);
if (baseCount !== expectedBase) errors.push('A base original deveria manter 2.000 IDs; encontrados: ' + baseCount);
if (newCount !== expectedNew) errors.push('A expansão deveria conter 3.000 IDs; encontrados: ' + newCount);
if (Object.keys(byTopic).length !== topics.size) errors.push('Nem todos os eixos estão representados.');
if (byStatus.rascunho_pendente_revisao !== expectedNew) errors.push('Os 3.000 novos itens devem permanecer pendentes de revisão.');
if (data.qa?.expansao_5000?.total !== target) errors.push('Metadados de expansão 5.000 ausentes ou inconsistentes.');
const report = {
  target, actual: questions.length, preservedBase: baseCount, added: newCount,
  uniqueIds: ids.size, correct, incorrect, topics: byTopic, statuses: byStatus,
  kinds: byKind, warnings, errors,
  pedagogicalHomologation: 'PENDENTE — QA automatizado não substitui revisão especializada.'
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
