# Relatório de correção PIX — Passe para o Concurso 18.1.2

## Problema identificado
A versão 18.1.1 usava exclusivamente `navigator.clipboard.writeText`. Em alguns navegadores móveis/ambientes incorporados, a Clipboard API pode não estar disponível ou ser bloqueada, fazendo a ação falhar.

## Correção
- Mantida a Clipboard API como caminho preferencial em contexto seguro (HTTPS).
- Adicionado fallback com campo temporário de texto, seleção explícita e cópia pelo mecanismo de compatibilidade do navegador.
- Campo temporário removido após a tentativa.
- Em caso de bloqueio, a chave fica selecionável para cópia manual, com mensagem objetiva.
- Nenhum botão de impressão ou janela de impressão é acionado.
- Verificador atualizado para validar o caminho principal e o fallback.

## QA local
- `node --check public/app.js`: aprovado.
- `node --check src/worker.mjs`: aprovado.
- `node --check scripts/verificar-pacote.mjs`: aprovado.
- `node scripts/verificar-pacote.mjs`: aprovado.

## Limite
O comportamento final depende do navegador e deve ser confirmado no endereço publicado em HTTPS, especialmente no Android. O pacote não foi implantado automaticamente.
