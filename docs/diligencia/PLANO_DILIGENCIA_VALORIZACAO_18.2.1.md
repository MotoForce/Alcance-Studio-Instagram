# Plano de diligência e valorização — Passe para o Concurso

**Referência funcional:** 18.2.1  
**Status:** plano de execução e controle; não representa certificação concluída.  
**Regra:** não alterar o número público da versão durante esta frente de diligência.

## Diagnóstico inicial confirmado no repositório
- Repositório: `MotoForce/passe-para-o-concurso`, branch-base `main`.
- A árvore atual contém publicação GitHub Pages na raiz e uma cópia de distribuição em `public/`.
- `package.json` ainda declara versão `18.1.3`, enquanto `index.html`, `config.js` e a biblioteca indicam `18.2.1`. É uma divergência de metadados que deve ser saneada sem alterar a versão pública.
- O script `scripts/verificar-pacote.mjs` ainda exige contagens e textos antigos (3.170 questões, 2.080 flashcards e versão 18.1.3). Portanto, não é evidência confiável de QA da edição 18.2.1 até ser atualizado e executado contra a estrutura efetivamente publicada.
- O relatório de conteúdo 18.2.0 registra que as questões e aprofundamentos acrescentados ainda dependem de revisão humana especializada.
- O relatório do contador registra que a contagem real depende da configuração e da publicação do GoatCounter. Métricas históricas ainda precisam ser exportadas e preservadas.

## Frente 1 — Inventário técnico versionado
**Entregáveis:** inventário de arquivos; SHA-256 do pacote de release; lista de dependências e licenças; scripts de build/teste; evidências de deploy; matriz de homologação local/produção.
**Critério de aceite:** pacote reprodutível, hash SHA-256 calculado sobre o ZIP efetivamente distribuído, dependências identificadas e testes reproduzíveis. Não confundir Git blob SHA com SHA-256 do arquivo ZIP.

## Frente 2 — Revisão pedagógica independente
**Entregáveis:** plano amostral estratificado; fichas de revisão; registro de correções; relatório de concordância e pendências.
**Amostragem:** estratificar por eixo, disciplina, nível de dificuldade e tipo de item; definir tamanho por estrato antes da revisão. Incluir questões antigas e recentes.
**Critérios:** clareza do enunciado, resposta correta, justificativa, fonte, vigência normativa, ambiguidade, adequação ao nível e qualidade dos distratores.
**Limite:** revisão automatizada não substitui especialista independente. Revisores, datas e decisões devem ser preenchidos por pessoas que efetivamente executarem a revisão.

## Frente 3 — Propriedade intelectual
**Entregáveis:** matriz de titularidade, licenças e cessões; inventário de ativos de terceiros; evidências de autoria.
**Regra:** não presumir exclusividade sobre legislação, atos normativos ou fontes públicas. Diferenciar texto autoral, compilação, comentário, questão original e conteúdo de terceiros.

## Frente 4 — Métricas por 6 a 12 meses
**Entregáveis mensais:** pageviews, visitantes únicos estimados, recorrência, origem de tráfego, páginas de entrada/saída, eventos de uso e retorno.
**Qualidade dos dados:** documentar bots, tráfego interno, bloqueadores, fuso, janelas de atribuição e alterações de analytics. GoatCounter pode medir visualizações; não presumir que ele mede sozinho uso detalhado de exercícios ou resultados de aprendizagem.
**LGPD:** minimizar dados, informar finalidade, base legal aplicável, retenção e operadores; evitar coletar identificadores desnecessários.

## Frente 5 — Resultados de aprendizagem e satisfação
**Desenho:** piloto com critérios de seleção, consentimento/informação adequada, diagnóstico inicial e avaliação final comparável.
**Indicadores:** ganho de desempenho, conclusão, abandono, satisfação e limitações da amostra. Não fazer alegações de aprovação em concursos sem evidência suficiente.

## Frente 6 — Receita complementar
Testar, sem retirar o acesso gratuito central: módulos premium, trilhas especializadas, licenças institucionais e apoio recorrente.
**Registrar:** receita bruta/líquida, conversão, churn, inadimplência, reembolsos, custos de cobrança e suporte, margem de contribuição e recorrência. Doação PIX pontual não equivale a receita recorrente.

## Frente 7 — Orçamento operacional
Separar custos recorrentes (domínio, analytics, hospedagem, manutenção, atualização normativa, suporte, segurança e backup) de investimentos de expansão (novos módulos, conteúdo, UX e integrações). Registrar horas internas e custo de oportunidade.

## Portões de decisão
1. **G0 — Baseline:** inventário, metadados de versão e QA reconciliados.
2. **G1 — Direitos:** matriz de titularidade/licenças revisada.
3. **G2 — Pedagógico:** amostra independente revisada e erros críticos tratados.
4. **G3 — Audiência:** seis meses mínimos de séries mensais consistentes; ideal 12.
5. **G4 — Produto/educação:** piloto e satisfação documentados.
6. **G5 — Comercial/financeiro:** receita real e orçamento reconciliados.

A faixa futura de R$ 100.000–R$ 180.000 só deve ser reconsiderada após evidências dos portões. Não representa valor atual comprovado.
