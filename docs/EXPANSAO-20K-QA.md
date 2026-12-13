# Expansão do Passe para o Concurso — meta de 20.000 questões

## Escopo aprovado
- Preservar integralmente as 2.000 questões atuais.
- Construir 18.000 novas questões, com IDs PCC-2001 a PCC-20000.
- Meta final: 20.000 questões, distribuídas pelos 26 eixos existentes.
- Manter a expansão na branch de auditoria; não publicar automaticamente.

## Distribuição
A expansão deve distribuir as 18.000 novas questões de forma equilibrada pelos 26 eixos: 692 itens em 18 eixos e 693 itens nos outros 8 eixos (a escolha dos eixos com 693 deve compensar a distribuição inicial para que a contagem final por eixo fique tão equilibrada quanto possível). A distribuição final deve ser recalculada a partir da contagem real da base preservada, e não presumida.

## Regras editoriais obrigatórias
1. Não clonar enunciados, casos, alternativas ou justificativas com simples substituição de nomes, números ou cenário.
2. Variar a operação cognitiva real: interpretação, aplicação, distinção conceitual, análise de evidências, diagnóstico, inferência, avaliação de alternativas, identificação de limites e decisão fundamentada.
3. Cada item deve ter um único gabarito defensável, justificativa explícita e explicação do erro central das alternativas/afirmações falsas quando aplicável.
4. Questões jurídicas devem indicar norma, dispositivo, redação/versão e data de referência; sem fonte verificável, manter pendente e não alegar atualização.
5. Questões técnicas devem indicar versão/escopo tecnológico quando isso alterar a resposta.
6. Não inventar referências bibliográficas, dispositivos legais, precedentes ou dados estatísticos.
7. Enunciado, resposta, explicação e referência devem ser revisados como um conjunto.
8. Conteúdo gerado automaticamente recebe `rascunho_pendente_revisao`; QA lexical/estrutural não é homologação pedagógica.
9. Itens com dúvida, ambiguidade, dependência de edital específico ou fonte desatualizada recebem sinalização e não entram como homologados.

## Estrutura mínima por questão
`id, topic, text, correct, explanation, kind, level, reference, origin, qaStatus, editorial`.
Quando realmente aplicável, acrescentar `concepts, reasoningSteps, caseId`. Não preencher esses campos com texto genérico só para satisfazer um teste.

## Lotes e portões de qualidade
- Produzir lotes de até 500 itens.
- Ao final de cada lote: validar JSON, esquema, IDs, duplicidade literal e quase duplicidade lexical, distribuição por eixo, equilíbrio de gabaritos, nível, tipo cognitivo, referências e status.
- Fazer auditoria semântica separada para detectar casos com raciocínio repetido mesmo quando o texto muda.
- Manter relatório de itens aprovados automaticamente, pendentes editoriais, pendentes de especialista e rejeitados.
- Atingir 20.000 itens no arquivo não autoriza publicar como 20.000 questões homologadas.
- Antes de liberar ao público: executar testes automatizados, fluxos completos em navegador e celular, e revisão humana especializada por disciplina.

## Limites conhecidos da base
O arquivo atual contém 2.000 questões, 26 eixos e 390 conceitos de referência. O próprio QA atual reconhece que variedade cognitiva individual, homologação pedagógica individual, mapeamento integral de edital, validação jurídica por gabarito e teste com estudantes ainda não foram demonstrados. A expansão deve resolver essas lacunas, não reproduzi-las em escala.

## Critério de conclusão
Concluir a expansão somente quando houver exatamente 20.000 IDs únicos, 2.000 itens preservados, 18.000 novos itens identificáveis, nenhuma duplicidade bloqueante, distribuição explicada, relatórios por status e testes reproduzíveis. A publicação depende de aprovação explícita posterior.
