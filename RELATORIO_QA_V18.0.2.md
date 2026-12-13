# Relatório de auditoria e correção — Passe para o Concurso 18.0.2

## Diagnóstico e intervenção

A biblioteca utiliza navegação por delegação de eventos no documento. Na versão recebida, o registro desse listener estava dentro da função `init()`, depois de operações de carregamento de estado, validação de dados e preparação dos seletores. Se qualquer uma dessas operações falhasse, o listener de navegação não seria instalado. Isso deixava os botões visíveis, mas sem resposta.

A correção foi estrutural:
- O listener delegado de navegação foi movido para antes da chamada de `init()`, para ser registrado independentemente da inicialização dos renderizadores.
- Foi adicionado um listener direto em cada botão `.navbtn[data-view]` como fallback.
- `switchTo(view)` agora revela a seção correspondente antes de renderizar seu conteúdo.
- Falhas de renderização passam a produzir um aviso visível na seção selecionada, em vez de interromper silenciosamente a navegação.
- A rolagem até a seção é protegida para não impedir a troca de conteúdo em navegadores que não executem a opção de rolagem suave.
- A abertura da biblioteca no iframe recebe um identificador de versão novo.
- O cache do Service Worker foi renovado para forçar a instalação dos ativos desta correção.

## Workflow e publicação

- Removidos os arquivos de workflow vazios/duplicados (`main.yml` e cópias na raiz).
- Mantido um único workflow canônico em `.github/workflows/deploy-cloudflare.yml`.
- O workflow valida o projeto antes de publicar na Cloudflare.
- Nenhum segredo foi inserido no repositório.

## Testes locais executados

| Verificação | Resultado |
|---|---|
| `npm test` — sintaxe do Worker e `app.js` | Aprovado |
| `npm run verificar` | Aprovado |
| Compilação do script executável embutido na biblioteca | Aprovado |
| 11 botões de navegação e suas 11 seções correspondentes | Aprovado |
| Presença do listener delegado e fallback direto | Aprovado |
| Tratamento visível de falhas de renderização | Aprovado |
| Chave PIX / Clipboard API preservadas | Aprovado |
| Estrutura Cloudflare D1/KV e arquivos essenciais | Aprovado |

## Limite de homologação

O ambiente desta execução bloqueou a inicialização do navegador Chromium por política administrativa. Assim, não foi possível concluir um teste gráfico real de ponta a ponta nem confirmar o comportamento no domínio publicado. Os testes aprovados são sintáticos e estruturais, não substituem a homologação interativa no navegador.

**Status:** correção de navegação aplicada e aprovada nos testes automatizados locais. Publicação e teste real no domínio ainda pendentes. Não declarar o sistema integralmente homologado antes dessa etapa.
