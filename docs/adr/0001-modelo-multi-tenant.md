# ADR 0001: Modelo multi-tenant com `tenant_id` em schema compartilhado

- **Status:** Aceita
- **Data:** 2026-12-14

## Contexto

A plataforma atende várias barbearias com uma única aplicação. Cada barbearia é um *tenant* (inquilino), e os dados de uma nunca podem aparecer para outra. O público esperado é de muitas barbearias pequenas e médias.

## Opções consideradas

1. **Um banco de dados por barbearia.** Isolamento físico máximo. Em troca, cada migração roda N vezes, a aplicação precisa gerenciar conexões dinâmicas, relatórios da plataforma exigem consultar banco por banco, e cadastrar uma barbearia exige criar um banco.
2. **Um schema por barbearia.** No MySQL, `SCHEMA` e `DATABASE` são sinônimos, então na prática é igual à opção 1.
3. **Banco e schema compartilhados, com coluna `tenant_id`.** Todas as barbearias usam as mesmas tabelas, e cada linha indica a quem pertence. Uma migração, um pool de conexões, e uma barbearia nova é um `INSERT`. O isolamento passa a depender da aplicação.

## Decisão

**Opção 3.** Toda tabela com dados de uma barbearia tem a coluna `tenant_id NOT NULL`, que referencia `barbershops.id`.

O MySQL não tem *Row-Level Security*, recurso em que o próprio banco filtra as linhas por tenant. Por isso, o isolamento é garantido pela aplicação, em camadas independentes:

1. **Origem do tenant:** o `tenant_id` nunca vem do corpo da requisição. No painel, vem do token de autenticação ([ADR 0005](0005-autenticacao-jwt.md)). Na área pública, vem do slug da URL, convertido pelo servidor ([ADR 0002](0002-identificacao-tenant-por-slug.md)).
2. **Middleware:** o `resolve-tenant` define o tenant uma vez por requisição, em `req.tenant`. Daí em diante, todo o código usa esse valor.
3. **Repositories:** toda função que acessa dados de barbearia recebe `tenantId` como parâmetro obrigatório e o usa no `WHERE`, inclusive em `UPDATE` e `DELETE`. Isso evita a falha conhecida como IDOR (*Insecure Direct Object Reference*).
4. **Restrições no banco:**
   - `tenant_id NOT NULL`, com chave estrangeira para `barbershops`.
   - `UNIQUE` com escopo de barbearia, quando aplicável.
   - Chaves estrangeiras compostas `(tenant_id, x_id)`, para impedir que um registro de uma barbearia aponte para o de outra.
   - Índices compostos começando por `tenant_id`.
5. **Testes automatizados de isolamento** ([ADR 0017](0017-testes-automatizados.md)).

Acessar um recurso de outra barbearia resulta em **404**, e não em 403, para não revelar que o recurso existe.

**Exceção:** as rotas `/api/v1/admin`, exclusivas do administrador da plataforma, podem consultar dados de todas as barbearias.

## Consequências

- **Positivas:** operação simples, uma única migração, relatórios da plataforma fáceis, baixo custo de infraestrutura. Também deixa aberta a migração futura para um modelo híbrido, com barbearias grandes em banco próprio.
- **Negativas:** o isolamento é responsabilidade do código. Uma barbearia com uso muito pesado pode afetar o desempenho das outras (*noisy neighbor*). Restaurar o backup de uma barbearia só é trabalhoso.
- **Regra permanente:** fora do módulo admin, consulta a dados de barbearia sem filtro por `tenant_id` é bug.
