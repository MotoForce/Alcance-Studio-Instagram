# Relatório de integração e QA — Passe para o Concurso

**Branch:** `audit/18.0-qa-integral`  
**Data:** 13/12/2026  
**Meta:** 5.000 questões totais.

## Resultado esperado após execução do build
- Base original: **2.000 questões**, PCC-0001 a PCC-2000.
- Expansão: **3.000 questões**, PCC-2001 a PCC-5000.
- Banco final: **5.000 questões**.
- 26 eixos representados.
- 2.080 flashcards originais, mapas, aulas, fontes e demais metadados preservados.
- IDs sequenciais e únicos; duplicidade textual normalizada bloqueia a integração.

## Lotes incluídos
- Lote 01: 52 questões.
- Lote 02: 993 questões.
- Lote 03: 993 questões.
- Lote 04: 962 questões.

## Execução técnica
O script `scripts/integrar-expansao-5000.mjs` integra os lotes durante o build/deploy, valida estrutura, IDs, eixos, duplicidade e status, e é idempotente. O QA `scripts/qa-expansao-20k.mjs` bloqueia o pacote se a base não tiver exatamente 5.000 itens.

## Limitação editorial
As 3.000 novas questões permanecem em `rascunho_pendente_revisao`. QA estrutural e lexical não prova correção pedagógica, jurídica, normativa ou técnica de cada gabarito. Revisão por especialistas, confronto com edital e homologação permanecem pendentes.

## Publicação
Nenhum merge ou deploy foi realizado nesta etapa. A integração ocorre no build controlado da branch e deve passar pela execução dos workflows antes de qualquer promoção à produção.
