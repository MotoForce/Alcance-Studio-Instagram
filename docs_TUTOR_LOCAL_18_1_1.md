# Tutor nativo adaptativo — Passe para o Concurso 18.1.1

## O que foi implementado
- Recuperação local por relevância textual (BM25) sobre aulas, microaulas, dossiês, oficinas, mapas e itens de prática.
- Expansão controlada de vocabulário por relações conceituais e aliases normalizados.
- Classificação de intenção (explicar, comparar, aplicar e avaliar).
- Orientações de estudo específicas para perguntas sobre edital, resumo, prática e reexplicação.
- Próxima ação adaptativa com base no histórico local de erros, cartões vencidos e eixos ainda não estudados.
- Recusa explícita quando a biblioteca não apresenta evidência suficiente.
- Referências internas apresentadas junto aos resultados.

## Privacidade e limites
O tutor é nativo, determinístico e executado no navegador. Funciona sem API externa e pode funcionar offline depois do carregamento dos arquivos. Não é um LLM, não consulta a internet, não verifica automaticamente legislação vigente e não deve ser apresentado como especialista jurídico. O percentual de correspondência mede cobertura textual, não probabilidade de acerto.

## Recomendações de uso
1. Escolha uma disciplina para restringir a busca quando necessário.
2. Formule a pergunta com o conceito, problema ou situação concreta.
3. Confira as fontes internas e abra a aula relacionada.
4. Para legislação, jurisprudência, editais e normas atualizáveis, confirme a versão oficial vigente.
5. Use a próxima ação sugerida como apoio, não como avaliação definitiva de domínio.
