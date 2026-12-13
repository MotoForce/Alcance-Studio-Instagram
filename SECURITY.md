# Política de segurança

## Reportar vulnerabilidades

Não publique tokens, dados pessoais ou detalhes exploráveis em issues públicas. Encaminhe um relato privado ao mantenedor do projeto.

## Regras para contribuidores

- Nunca incluir segredos em commits, arquivos de configuração públicos, exemplos ou logs.
- Usar GitHub Actions Secrets para `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
- Não ampliar permissões de tokens além do necessário.
- Não alterar regras de acesso do Firebase/D1/KV sem revisão específica.
- Não expor dados pessoais, credenciais de usuários ou conteúdo administrativo em `public/`.
