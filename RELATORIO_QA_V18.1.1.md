# Relatório de auditoria e QA — Passe para o Concurso 18.1.1

## Escopo
Auditoria da versão 18.1.0 recebida, generalização editorial multiconcursos, reforço do tutor nativo, revisão de acessibilidade e testes automatizados locais.

## Conteúdo verificado
- 26 eixos temáticos.
- 3.170 questões.
- 2.080 flashcards.
- 52 unidades de aprofundamento.
- IDs das questões: 3.170 únicos.
- Enunciados normalizados: 3.170 únicos.
- Campos obrigatórios (ID, eixo, enunciado, gabarito e explicação): presentes em todos os itens.
- Referência de banca fixa removida dos metadados do edital incorporado.
- Referências de fonte atualizadas para o edital e documentos oficiais do concurso escolhido pelo candidato.
- Data fixa de prova não encontrada no catálogo de dados.

## Tutor nativo adaptativo
- Recuperação local por relevância textual.
- Expansão controlada de vocabulário e aliases conceituais.
- Classificação de intenção para explicar, comparar, aplicar e avaliar.
- Orientações contextuais para perguntas sobre edital, resumo, prática e reexplicação.
- Próxima ação de estudo baseada em erros, cartões vencidos e eixos ainda não estudados.
- Resposta recusada quando não há evidência suficiente.
- Funciona no navegador e não requer chave de API.

### Limites do tutor
O tutor não é um LLM, não consulta a internet e não verifica automaticamente a legislação ou os editais vigentes. O percentual exibido representa cobertura textual da consulta, não probabilidade de correção. O histórico de aprendizagem permanece local no navegador. Não há avaliação psicométrica nem previsão de aprovação.

## QA automatizado executado
- `node --check src/worker.mjs`: aprovado.
- `node --check public/app.js`: aprovado.
- `node --check scripts/verificar-pacote.mjs`: aprovado.
- Sintaxe do JavaScript embutido em `public/biblioteca.html`: aprovado.
- `node scripts/verificar-pacote.mjs`: aprovado.
- Integridade JSON dos dados: aprovada.
- IDs e enunciados únicos: aprovados.
- Quantidades de conteúdos: aprovadas.
- Estrutura de menus e seções: verificada pelo script.
- Manifesto e arquivos de ícones: verificados pelo script.

## Revisão editorial e técnica pendente
Os testes automatizados não comprovam, por si só, a correção jurídica, normativa ou técnica de cada questão. A revisão humana independente das 3.170 questões, a atualização das referências legais, a aderência a editais específicos e a homologação pedagógica permanecem pendentes.

## Implantação
Esta entrega é um pacote-fonte preparado. Não houve publicação automática nem homologação visual em produção. Após o deploy, validar no navegador real:
1. carregamento do CSS e imagens;
2. contraste das disciplinas;
3. abertura dos menus e seções;
4. consulta do tutor;
5. funcionamento do tutor offline após primeiro carregamento;
6. seleção de trilhas e preservação do progresso.
