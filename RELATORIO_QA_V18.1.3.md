# Relatório QA — Passe para o Concurso 18.1.3

## Correções aplicadas
- Alinhamento da versão 18.1.3 na página inicial, rodapé, configuração, pacote e endpoint de saúde do Worker.
- Service Worker com prefixo de cache consistente (`passe-multiconcursos-`), ativação imediata da nova versão e limpeza dos caches antigos do mesmo produto.
- Estratégia network-first para HTML, CSS, JavaScript, configuração e manifesto, com fallback para cache apenas quando a rede falhar.
- Rotas `/api/` e `/premium` permanecem fora do cache.
- Botão PIX com Clipboard API, fallback `execCommand` e seleção manual da chave quando a cópia automática for bloqueada.
- Workflow renomeado para 18.1.3 e documentação de publicação corrigida.

## Limites de validação
A validação automatizada local não comprova que o GitHub Actions publicou o Worker, nem substitui teste em Chrome Android real. A produção só deve ser considerada atualizada quando `/api/health` responder `version: 18.1.3` e a interface mostrar 18.1.3. A cópia PIX precisa ser testada após esse deploy no dispositivo do usuário.
