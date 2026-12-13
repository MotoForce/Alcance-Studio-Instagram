# Passe para o Concurso — GitHub Pages 18.2.1

Pacote estático preparado a partir da pasta `public/` do pacote 18.1.4. Os arquivos desta pasta devem ser enviados para a **raiz** do repositório publicado pelo GitHub Pages.

## Publicação

1. Faça backup do conteúdo atual do repositório.
2. Extraia este ZIP e envie o conteúdo desta pasta para a raiz do repositório (não envie a pasta externa como subdiretório).
3. Preserve `icons/` como pasta.
4. No GitHub: Settings → Pages → Deploy from a branch → `main` → `/(root)`.
5. Aguarde a publicação e abra o endereço HTTPS.

O pacote usa caminhos relativos e manifesto/Service Worker compatíveis com site de usuário (`usuario.github.io`) e site de projeto (`usuario.github.io/repositorio`).

## O que funciona nesta hospedagem estática

- Página inicial, biblioteca incorporada, questões, flashcards, tutor local, progresso no navegador e exportação/importação local.
- Conteúdo estático, imagens, CSS, manifesto e instalação PWA.
- Chave PIX com cópia por Clipboard API e fallback.

## Limitações importantes

GitHub Pages não executa Cloudflare Worker, D1, KV nem rotas `/api/*`. Recursos que dependem do backend (consulta de licença, catálogo/checkout dinâmico, registro remoto de aceite e operações administrativas) não devem ser considerados operacionais neste pacote estático. Para esses recursos, mantenha o Worker no Cloudflare e configure uma URL de API dedicada no frontend antes de habilitá-los. Não exclua o Worker existente.

O login e os elementos comerciais permanecem opcionais/ocultos no frontend atual; a biblioteca de estudos é gratuita e local.

## Correção técnica relevante

O `app.js` original atribuía `onclick` a `#btn-demo`, elemento inexistente no `index.html`. Isso lançava uma exceção durante `init()` e impedia a instalação dos demais eventos, inclusive o clique do botão PIX e a inicialização da biblioteca demonstrativa. Nesta edição, o vínculo é condicional.

## Validação

Este pacote foi verificado localmente quanto a integridade ZIP, sintaxe JavaScript, existência de arquivos referenciados, consistência da versão e ausência de caminhos absolutos no manifesto/Service Worker. A homologação final exige publicação no repositório e teste em navegador Android.


### Acesso ao apoio voluntário (18.2.1)
A seção PIX permanece na página inicial (`#apoie`). Há atalhos “Apoiar via PIX” na área principal e no rodapé. A chave e o QR Code não foram removidos.


## Expansão pedagógica 18.2.1
Inclui 3.274 exercícios, 2.132 flashcards e 78 aprofundamentos. Os 104 exercícios e 26 aprofundamentos novos têm revisão humana especializada pendente; consulte RELATORIO_CONTEUDO_QA_18.2.1.txt.
