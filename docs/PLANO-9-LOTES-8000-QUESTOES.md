# Plano de fechamento — banco com 5.000 questões

## Escopo atualizado
Preservar integralmente as 2.000 questões originais e acrescentar exatamente 3.000 questões, de PCC-2001 a PCC-5000. A meta final do banco é **5.000 questões**. A expansão permanece na branch de auditoria; a biblioteca de produção não será substituída nem publicada automaticamente.

## Distribuição final
| Lote | IDs | Quantidade |
|---|---|---:|
| 01 | PCC-2001 a PCC-2052 | 52 |
| 02 | PCC-2053 a PCC-3045 | 993 |
| 03 | PCC-3046 a PCC-4038 | 993 |
| 04 — final | PCC-4039 a PCC-5000 | 962 |
| **Novas questões** | **PCC-2001 a PCC-5000** | **3.000** |
| **Banco total** | **PCC-0001 a PCC-5000** | **5.000** |

## Regras para cada lote
- Preservar as 2.000 questões originais.
- Identificadores únicos e contínuos, sem lacunas nem sobreposição.
- Distribuir os itens pelos 26 eixos e monitorar o equilíbrio acumulado.
- Variar formatos e operações cognitivas: interpretação, aplicação, estudo de caso, análise de evidências, resolução de problemas, leitura de dados, distinções conceituais e avaliação de decisões.
- Evitar repetição de moldes textuais e justificativas genéricas.
- Referências jurídicas e técnicas devem ser verificáveis; sem fonte conferida, manter pendente.
- Status de todo conteúdo novo: `rascunho_pendente_revisao`, até revisão humana competente.

## Portões de QA
1. Validação de JSON e esquema.
2. IDs, sequência, unicidade e preservação da base.
3. Distribuição por eixo, formato, dificuldade e gabarito.
4. Duplicidade literal e proximidade lexical.
5. Auditoria semântica de cenários, raciocínios e explicações.
6. Verificação de referências e atualização.
7. Relatório separado de aprovação automática, pendências editoriais, revisão especializada e rejeições.

A aprovação estrutural não equivale à homologação pedagógica. Os lotes devem ser verificados individualmente e em conjunto. O encerramento quantitativo exige 5.000 questões integradas e 3.000 novos IDs válidos; a publicação depende de aprovação explícita posterior.

## Histórico de escopo
O planejamento anterior de 8.000 novas questões foi substituído pela meta de 3.000 novas questões, totalizando 5.000 no banco. Não produzir IDs acima de PCC-5000 nesta etapa.
