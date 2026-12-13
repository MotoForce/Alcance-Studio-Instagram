# Plano de produção — primeira expansão de 8.000 questões em 9 lotes

## Escopo
Preservar as 2.000 questões existentes e criar 8.000 novas questões, de PCC-2001 a PCC-10000, em exatamente nove lotes. A biblioteca de produção não será substituída nem publicada automaticamente.

## Distribuição dos lotes
| Lote | IDs | Quantidade |
|---|---|---:|
| 01 | PCC-2001 a PCC-2052 | 52 |
| 02 | PCC-2053 a PCC-3045 | 993 |
| 03 | PCC-3046 a PCC-4038 | 993 |
| 04 | PCC-4039 a PCC-5031 | 993 |
| 05 | PCC-5032 a PCC-6024 | 993 |
| 06 | PCC-6025 a PCC-7018 | 994 |
| 07 | PCC-7019 a PCC-8012 | 994 |
| 08 | PCC-8013 a PCC-9006 | 994 |
| 09 | PCC-9007 a PCC-10000 | 994 |
| **Total** | **PCC-2001 a PCC-10000** | **8.000** |

## Regras para cada lote
- Preservar as 2.000 questões originais.
- Identificadores únicos e contínuos.
- Distribuir os itens pelos 26 eixos, corrigindo desequilíbrios acumulados em cada lote.
- Variar formatos e operações cognitivas: interpretação, aplicação, estudo de caso, análise de evidências, resolução de problemas, leitura de tabelas/dados, distinções conceituais e avaliação de decisões.
- Evitar lotes compostos predominantemente por itens binários de certo/errado.
- Não replicar um mesmo molde textual com substituição superficial de nomes, números ou cenários.
- Explicações devem justificar o gabarito e explicitar o erro de raciocínio relevante.
- Referências jurídicas e técnicas devem ser verificáveis, contextualizadas e datadas quando a atualização alterar a resposta.
- Status de conteúdo novo: `rascunho_pendente_revisao`, até revisão humana competente.

## Portões de QA
1. Validação de esquema e JSON.
2. IDs, numeração e preservação da base.
3. Distribuição por eixo, formato, dificuldade e gabarito.
4. Duplicidade literal e proximidade lexical.
5. Auditoria semântica de cenários, raciocínios e explicações.
6. Verificação de referências e atualização.
7. Relatório separado de aprovação automática, pendências editoriais, revisão especializada e rejeições.

A aprovação estrutural não equivale à homologação pedagógica. Os lotes devem ser verificados individualmente e depois em conjunto. O conjunto de 8.000 só será considerado concluído quando houver exatamente 8.000 novos IDs válidos e todos os relatórios correspondentes.
