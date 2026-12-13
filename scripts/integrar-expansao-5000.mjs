import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const libraryPath = path.join(root, 'public/biblioteca.html');
const marker = '<script id="data-json" type="application/json">';
const batchPaths = [
  'public/expansao/lote-01-pcc-2001-2052.json',
  'public/expansao/lote-02-pcc-2053-3045.json',
  'public/expansao/lote-03-pcc-3046-4038.json',
  'public/expansao/lote-04-final-pcc-4039-5000.json'
];
const html = fs.readFileSync(libraryPath, 'utf8');
const start = html.indexOf(marker);
const end = start < 0 ? -1 : html.indexOf('</script>', start + marker.length);
if (start < 0 || end < 0) throw new Error('Bloco data-json não encontrado na biblioteca.');

const data = JSON.parse(html.slice(start + marker.length, end));
const original = data.questions || [];
const batches = batchPaths.map(file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')));
const additions = batches.flatMap(batch => batch.questions || []);
if (additions.length !== 3000) throw new Error('Os quatro lotes precisam somar exatamente 3.000 questões.');

const questions = original.length === 2000 ? [...original, ...additions] : original;
if (questions.length !== 5000) throw new Error('Esperadas 2.000 questões originais + 3.000 novas; encontrado: ' + questions.length);
if (JSON.stringify(questions.slice(0, 2000)) !== JSON.stringify(original.slice(0, 2000))) {
  throw new Error('A sequência original não está preservada.');
}
if (JSON.stringify(questions.slice(2000)) !== JSON.stringify(additions)) {
  throw new Error('A expansão integrada diverge dos quatro lotes versionados.');
}

const topicIds = new Set((data.topics || []).map(topic => topic.id));
const ids = new Set();
const numericIds = new Set();
const normalizedTexts = new Set();
const byTopic = {};
const byKind = {};
const byStatus = {};
let correct = 0;
let incorrect = 0;

for (const q of questions) {
  const n = Number(String(q.id || '').replace(/^PCC-/, ''));
  if (!q.id || ids.has(q.id) || !Number.isInteger(n) || n < 1 || n > 5000) {
    throw new Error('ID ausente, duplicado ou fora do intervalo: ' + q.id);
  }
  ids.add(q.id);
  numericIds.add(n);
  if (!topicIds.has(q.topic)) throw new Error('Eixo inválido em ' + q.id + ': ' + q.topic);
  if (typeof q.text !== 'string' || q.text.trim().length < 20 ||
      typeof q.correct !== 'boolean' || typeof q.explanation !== 'string' ||
      !q.explanation.trim() || typeof q.kind !== 'string' ||
      !Number.isInteger(q.level) || q.level < 1 || q.level > 5) {
    throw new Error('Schema obrigatório inválido em ' + q.id);
  }
  const normalized = q.text.normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (!normalized || normalizedTexts.has(normalized)) {
    throw new Error('Enunciado vazio ou duplicado após normalização: ' + q.id);
  }
  normalizedTexts.add(normalized);
  byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  byKind[q.kind] = (byKind[q.kind] || 0) + 1;
  const status = q.qaStatus || 'sem_status';
  byStatus[status] = (byStatus[status] || 0) + 1;
  if (q.correct) correct++; else incorrect++;
}
for (let n = 1; n <= 5000; n++) {
  if (!numericIds.has(n)) throw new Error('Lacuna na sequência: PCC-' + String(n).padStart(4, '0'));
}
if (Object.keys(byTopic).length !== 26) throw new Error('Esperados 26 eixos representados.');
if (byStatus.rascunho_pendente_revisao !== 3000) {
  throw new Error('Os 3.000 itens novos devem permanecer marcados como pendentes de revisão.');
}

data.questions = questions;
data.qa = data.qa || {};
data.qa.version = '14.0';
data.qa.date = '2026-12-13';
data.qa.counts = data.qa.counts || {};
data.qa.counts.questoes = 5000;
data.qa.types = byKind;
data.qa.gabaritos = { C: correct, E: incorrect };
data.qa.questoes_por_tema = byTopic;
data.qa.checks = data.qa.checks || {};
Object.assign(data.qa.checks, {
  '5.000 questões com IDs PCC-0001 a PCC-5000': true,
  '2.000 questões originais preservadas': true,
  '3.000 questões novas integradas': true,
  'IDs únicos e sequência sem lacunas': true,
  '26 eixos representados': true,
  'Duplicidade textual normalizada': true,
  'Novas questões pendentes de revisão especializada': true
});
data.qa.expansao_5000 = {
  date: '2026-12-13',
  baseOriginal: 2000,
  novasIntegradas: 3000,
  total: 5000,
  idsUnicos: 5000,
  sequenciaSemLacunas: true,
  eixos: byTopic,
  status: byStatus,
  tipos: byKind,
  gabaritos: { certo: correct, errado: incorrect },
  duplicidadeTextualNormalizada: 0,
  qualityGate: 'QA estrutural e lexical aprovado; homologação pedagógica e revisão especializada pendentes.',
  limitations: [
    'QA automatizado não comprova correção material de gabaritos.',
    'Não há homologação individual de cada questão nova.',
    'Conferir edital, legislação e bibliografia antes de uso avaliativo.'
  ]
};

let updated = html.slice(0, start) + marker + JSON.stringify(data) + '</script>' + html.slice(end + '</script>'.length);
updated = updated.replace(/17\.2/g, '18.0');
fs.writeFileSync(libraryPath, updated, 'utf8');
console.log(JSON.stringify({
  total: questions.length, original: 2000, added: additions.length,
  uniqueIds: ids.size, topics: Object.keys(byTopic).length,
  normalizedDuplicates: 0, correct, incorrect,
  statuses: byStatus,
  note: 'Integração local/idempotente concluída; novos itens seguem pendentes de homologação.'
}, null, 2));
