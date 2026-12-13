# Expansão do Passe para o Concurso — meta de 5.000 questões

## Escopo aprovado
- Preservar integralmente as 2.000 questões atuais.
- Construir exatamente 3.000 novas questões, com IDs PCC-2001 a PCC-5000.
- Meta final: 5.000 questões, distribuídas pelos 26 eixos existentes.
- Manter a expansão na branch de auditoria; não publicar automaticamente.

## Regras editoriais obrigatórias
1. Não clonar enunciados, casos ou justificativas com simples substituição de nomes, números ou cenário.
2. Variar a operação cognitiva real: interpretação, aplicação, distinção conceitual, análise de evidências, diagnóstico, inferência, avaliação de alternativas e decisão fundamentada.
3. Cada item deve ter gabarito defensável e justificativa explícita; explicações devem apontar o limite ou erro de raciocínio relevante.
4. Questões jurídicas devem indicar norma, dispositivo e data de referência quando a fonte tiver sido efetivamente conferida. Sem fonte verificável, manter pendente.
5. Questões técnicas devem indicar versão/escopo tecnológico quando isso alterar a resposta.
6. Não inventar referências bibliográficas, dispositivos legais, precedentes ou dados estatísticos.
7. Enunciado, resposta, explicação e referência devem ser revisados como conjunto.
8. Conteúdo gerado automaticamente recebe `rascunho_pendente_revisao`; QA lexical/estrutural não é homologação pedagógica.
9. Itens com dúvida, ambiguidade ou dependência de edital específico permanecem sinalizados e não entram como homologados.

## Estrutura mínima por questão
`id, topic, text, correct, explanation, kind, level, reference, origin, qaStatus, editorial`.
Quando realmente aplicável, acrescentar campos específicos de raciocínio ou caso; não preencher campos com texto genérico apenas para satisfazer teste.

## Distribuição dos lotes
- Lote 01: PCC-2001 a PCC-2052 — 52 itens.
- Lote 02: PCC-2053 a PCC-3045 — 993 itens.
- Lote 03: PCC-3046 a PCC-4038 — 993 itens.
- Lote 04 final: PCC-4039 a PCC-5000 — 962 itens.
- Total novo: 3.000; total do banco após integração: 5.000.

## Portões de qualidade
- Validar JSON, esquema, IDs, lacunas e sobreposições.
- Medir duplicidade literal e quase duplicidade lexical.
- Conferir distribuição por eixo, gabarito, nível e tipo cognitivo.
- Fazer auditoria semântica separada para identificar raciocínios repetidos apesar de redações distintas.
- Manter relatório de itens aprovados automaticamente, pendentes editoriais, pendentes de especialista e rejeitados.
- Antes de liberar ao público: executar testes automatizados, fluxos completos em navegador e celular e revisão humana especializada por disciplina.

## Limites conhecidos
A base original e os lotes novos não devem ser descritos como integralmente homologados. Correspondência temática por eixo não comprova cobertura completa do edital. A validação automatizada não substitui análise pedagógica, jurídica ou técnica independente.

## Critério de conclusão
Concluir quantitativamente somente quando houver exatamente 5.000 IDs únicos e contínuos, 2.000 itens preservados e 3.000 novos itens identificáveis, sem duplicidades bloqueantes, com distribuição e relatórios por status. A publicação depende de aprovação explícita posterior.
