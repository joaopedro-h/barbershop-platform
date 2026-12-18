# ADR 0010: Frontend como SPA com router próprio

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O frontend é escrito em HTML, CSS e JavaScript puros. É preciso definir se a navegação carrega uma página HTML nova a cada tela ou se uma página única troca o conteúdo.

## Opções consideradas

1. **Várias páginas (MPA):** um arquivo HTML por tela. Mais simples, mas repete estruturas comuns e recarrega tudo a cada navegação.
2. **Página única (SPA):** um único `index.html`, e o JavaScript troca o conteúdo conforme a URL. Exige um *router*.

## Decisão

**Opção 2, SPA com router próprio**, escrito em JavaScript puro, sem framework.

O motivo principal é o [ADR 0005](0005-autenticacao-jwt.md): o token de acesso fica na memória da página, que é apagada a cada carregamento. Com várias páginas, seria preciso renovar o token a cada navegação.

## Consequências

- Menu, cabeçalho e layout são escritos uma vez.
- O router, a proteção de rotas e o estado global ficam por nossa conta, e são construídos de forma incremental.
- O servidor precisa devolver o `index.html` para as rotas do frontend. A forma exata depende do tipo de navegação, definido na implementação.
