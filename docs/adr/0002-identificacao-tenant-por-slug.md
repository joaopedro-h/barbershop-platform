# ADR 0002: Identificação do tenant por slug no caminho da URL

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto

Em cada requisição, o servidor precisa saber de qual barbearia se trata. O sistema tem três contextos:

| Contexto | Quem acessa | Login |
|---|---|---|
| Área pública | Cliente final agendando | Não |
| Painel da barbearia | Dono, gerente, barbeiro | Sim |
| Painel da plataforma | Administrador da plataforma | Sim |

Na área pública não há login, então a barbearia precisa vir da própria URL.

## Opções consideradas (área pública)

1. **Slug na raiz do caminho** (`/barbearia-do-ze`). URL curta, mas o slug disputa a mesma posição das rotas fixas do frontend (`/login`, `/painel`). Exige manter uma lista de palavras reservadas e prever rotas futuras.
2. **Slug no caminho, com prefixo fixo** (`/b/barbearia-do-ze`). Colisão impossível por construção.
3. **Subdomínio** (`barbearia-do-ze.dominio.com.br`). Aparência mais exclusiva, mas exige DNS e certificado HTTPS curinga, complica o desenvolvimento local e trata cada subdomínio como uma origem diferente, o que afeta cookies e CORS.
4. **Cabeçalho ou parâmetro de query.** Inadequado: o cliente chega por um link, que precisa identificar a barbearia sozinho.
5. **Domínio próprio da barbearia.** Fora do MVP.

## Decisão

| Contexto | Identificação |
|---|---|
| Área pública | **Slug no caminho, com prefixo:** página `/b/{slug}`, API `/api/v1/public/{slug}/...` |
| Painel da barbearia | Barbearia ativa contida no token ([ADR 0005](0005-autenticacao-jwt.md)) |
| Painel da plataforma | Sem tenant: rotas `/api/v1/admin/...` |

**Regras do slug:**
- Apenas letras minúsculas sem acento, números e hífen.
- Entre 3 e 50 caracteres.
- Não começa nem termina com hífen e não tem hífens seguidos.
- **Único em toda a plataforma.**
- Gerado a partir do nome e editável no cadastro. Depois disso, **só o administrador da plataforma pode alterá-lo**.

**Resolução no backend:** o middleware `resolve-tenant` busca a barbearia pelo slug. Se ela não existir ou estiver suspensa, responde 404. Caso contrário, anexa os dados dela a `req.tenant` e passa adiante.

## Consequências

- Não exige configuração especial de DNS nem certificado. O desenvolvimento local é simples.
- O prefixo `/b/` elimina colisões de rota sem lista de palavras reservadas.
- Alterar um slug quebra os links já divulgados. Um histórico de slugs com redirecionamento fica como melhoria futura.
- Migrar para subdomínio ou domínio próprio afeta apenas o middleware `resolve-tenant`. Controllers, services e repositories continuam usando `req.tenant`.
