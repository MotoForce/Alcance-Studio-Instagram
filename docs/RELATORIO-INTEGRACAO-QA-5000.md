# Relatório de integração e QA — Passe para o Concurso

**Branch:** `audit/18.0-qa-integral`  
**Data:** 13/12/2026  
**Meta:** 5.000 questões totais.  
**Execução CI:** [QA integral — execução aprovada](https://github.com/MotoForce/passe-para-o-concurso/actions/runs/49070276929)

## Resultado
- Questões originais preservadas: **2.000** (PCC-0001 a PCC-2000).
- Questões novas integradas no build: **3.000** (PCC-2001 a PCC-5000).
- Total final: **5.000 questões**.
- IDs únicos e contínuos: **5.000**.
- Eixos temáticos: **26**, todos representados.
- Duplicidade literal após normalização Unicode: **0**.
- Flashcards originais: **2.080**, preservados.
- Mapas, aulas, conteúdo expandido, fontes e metadados existentes: preservados.

## Distribuição editorial
- Lote 01: 52 questões.
- Lote 02: 993 questões.
- Lote 03: 993 questões.
- Lote 04: 962 questões.
- Gabaritos no conjunto integrado: 2.718 itens corretos e 2.282 itens incorretos (balanceamento do atributo booleano, não avaliação de qualidade).
- Todos os 3.000 itens novos permanecem em `rascunho_pendente_revisao`.

## QA automatizado aprovado
O workflow executou com sucesso:
1. Integração dos quatro lotes.
2. Verificação de idempotência (segunda execução sem duplicar itens).
3. Verificação de sintaxe dos scripts de integração e QA, Worker e app.
4. QA da expansão: total, IDs, sequência, eixos, campos essenciais, tipos de gabarito, status e duplicidade normalizada.
5. QA inteligente da biblioteca: JSON, menus/painéis, IDs de elementos, questões, flashcards e metadados.
6. Verificação de pacote: configuração do Worker, assets, navegação, PIX, versão 18.0 e cache PWA dos quatro lotes.

## Limites e pendências editoriais
As 3.000 novas questões permanecem com status `rascunho_pendente_revisao`. QA estrutural e lexical não prova correção pedagógica, jurídica, normativa ou técnica de cada gabarito. Revisão individual por especialistas, confronto com edital e bibliografia, atualização normativa e homologação permanecem pendentes. O próprio relatório QA da biblioteca registra limitações similares para itens da base original.

## Correção adicional de CI
Foi removido `.github/workflows/main.yml`, que continha apenas uma linha em branco e provocava execuções inválidas sem etapas. O workflow dedicado `qa-expansao.yml` passa a ser a referência de validação desta expansão.

## Publicação
As correções estão na branch de auditoria. Não houve merge na branch principal nem deploy em produção. A execução CI aprovada valida o build/teste da branch, não o comportamento visual em produção.
