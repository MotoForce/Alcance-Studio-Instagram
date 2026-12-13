# Passe para o Concurso — 18.1.3

Plataforma independente de preparação gratuita e multiconcursos. O conteúdo educacional público é servido a partir de `public/`; o Worker Cloudflare trata as rotas `/api/*`.

## Publicação oficial

A publicação de produção é feita na **Cloudflare Workers**, por meio do GitHub Actions. O GitHub é o repositório de código e pode ser público; isso não torna públicos os segredos armazenados em GitHub Actions Secrets.

### Secrets obrigatórios

Em **Settings → Secrets and variables → Actions → New repository secret**, cadastre:

- `CLOUDFLARE_API_TOKEN`: token restrito às permissões necessárias para publicar o Worker e administrar os recursos vinculados.
- `CLOUDFLARE_ACCOUNT_ID`: identificador da conta Cloudflare.

O workflow usa apenas referências `${{ secrets.NOME }}`. Nunca coloque o valor real do token em YAML, JavaScript, HTML, JSON, commits, issues ou logs.

### Publicar

1. Configure os dois secrets acima.
2. Confira os bindings D1/KV em `wrangler.jsonc` e confirme que pertencem à conta/projeto corretos.
3. Faça push para `main` ou execute manualmente **Actions → Publicar Passe para o Concurso 18.1.3 → Run workflow**.
4. Só considere publicado depois de a execução terminar com sucesso e o endereço de produção ser testado.

## Desenvolvimento e QA

```bash
npm install
npm test
npm run verificar
npm run dev
```

`npm run verificar` confere estrutura, navegação, manifesto PWA e existência dos ícones que são pré-carregados pelo Service Worker.

## Segurança e privacidade

- Não commitar `.env`, `.dev.vars`, tokens, chaves privadas, credenciais de webhook ou dados pessoais.
- A configuração Firebase Web contém identificadores destinados ao cliente; a segurança depende também das regras Firebase e das restrições de domínio/API configuradas no console.
- D1 e KV usam identificadores de recursos, não credenciais de autenticação. Confirme os bindings antes do deploy.
- O conteúdo didático público não deve conter dados pessoais, material privado ou segredos.
- O acesso gratuito à biblioteca não significa liberar operações administrativas ou endpoints de escrita.

## Hospedagem

Não configure GitHub Pages simultaneamente como segunda publicação de produção. Para evitar versões divergentes, use a Cloudflare Workers como origem oficial e mantenha o GitHub como repositório/CI. O domínio antigo do GitHub Pages deve ser redirecionado ou desativado após validar a nova origem.


## Tutor nativo adaptativo 18.1.3
Consulte `docs_TUTOR_LOCAL_18_1_1.md`. O tutor usa recuperação local e regras transparentes; não é um LLM nem consulta serviços externos.
