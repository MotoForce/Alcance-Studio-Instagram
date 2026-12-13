import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd(),pub=path.join(root,'public');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const fail=[],warn=[];
const index=read('public/index.html'),app=read('public/app.js'),library=read('public/biblioteca.html');
const extract=(id,html)=>{const m=html.match(new RegExp('<script id="'+id+'" type="application/json">([\\s\\S]*?)<\\/script>'));if(!m)throw Error('Bloco JSON ausente: '+id);return JSON.parse(m[1]);};
let data,demo,meta;
try{data=extract('data-json',library);meta=data.qa||{};demo=JSON.parse(read('public/demo.json'));}catch(e){console.error('Falha de leitura/JSON:',e.message);process.exit(1);}
const ids=new Set([...index.matchAll(/\\bid=["']([^"']+)["']/g)].map(x=>x[1]));
const used=new Set([...app.matchAll(/\\$\\(['"]([^'"]+)['"]\\)/g)].map(x=>x[1]));
for(const id of used)if(!ids.has(id))fail.push('app.js referencia ID inexistente no index.html: '+id);
const menus=[...library.matchAll(/data-view=["']([^"']+)["']/g)].map(x=>x[1]);
const panels=[...library.matchAll(/\\bid=["']view-([^"']+)["']/g)].map(x=>x[1]);
for(const v of menus)if(!panels.includes(v))fail.push('Menu sem painel: '+v);
for(const v of panels)if(!menus.includes(v))warn.push('Painel sem item de menu: '+v);
const Q=data.questions||[],C=data.cards||[],T=data.topics||[];
const unique=(arr,key)=>new Set(arr.map(key)).size;
if(unique(Q,x=>x.id)!==Q.length)fail.push('IDs de questões duplicados.');
if(unique(C,x=>x.id)!==C.length)fail.push('IDs de flashcards duplicados.');
const normalize=s=>String(s||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const dup=(arr,key)=>{const seen=new Set(),d=[];for(const x of arr){const k=normalize(key(x));if(k&&seen.has(k))d.push(k);seen.add(k);}return d;};
if(dup(Q,x=>x.text).length)warn.push('Enunciados literalmente repetidos: '+dup(Q,x=>x.text).length);
if(dup(C,x=>x.front).length)warn.push('Frentes de flashcards repetidas: '+dup(C,x=>x.front).length);
const topicIds=new Set(T.map(t=>t.id));
for(const q of Q){if(!q.id||!q.text||typeof q.correct!=='boolean'||!q.explanation)fail.push('Questão incompleta: '+(q.id||'(sem ID)'));if(!topicIds.has(q.topic))fail.push('Questão com eixo inexistente: '+q.id);}
for(const c of C){if(!c.id||!c.front||!c.back||!topicIds.has(c.topic))fail.push('Flashcard incompleto ou sem eixo: '+(c.id||'(sem ID)'));}
if(Q.length!==meta.counts?.questoes)warn.push('Contagem de questões diverge dos metadados QA.');
if(C.length!==meta.counts?.flashcards)warn.push('Contagem de flashcards diverge dos metadados QA.');
const status=Q.reduce((o,q)=>(o[q.qaStatus||'sem_status']=(o[q.qaStatus||'sem_status']||0)+1,o),{});
const unresolved=Q.filter(q=>/pendente|nao_homologado|não_homologado/i.test(q.qaStatus||'')).length;
const report={version: '18.0.0',menus:menus.length,panels:panels.length,topics:T.length,questions:Q.length,flashcards:C.length,expanded:(data.expanded||[]).length,questionQAStatus:status,questionsPendingSpecialistReview:unresolved,metadataChecks:meta.checks||{},warnings:warn,failures:fail};
console.log(JSON.stringify(report,null,2));
if(fail.length)process.exit(1);
