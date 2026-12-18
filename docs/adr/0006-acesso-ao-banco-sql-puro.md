# ADR 0006: Acesso ao banco com SQL puro e migrações em arquivos `.sql`

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

É preciso definir como o código Node.js se comunica com o MySQL e como a estrutura do banco evolui de forma versionada.

## Opções consideradas

1. **SQL puro com `mysql2`:** controle total sobre o SQL, mas filtros dinâmicos e conversão de nomes ficam por nossa conta, e não há ferramenta de migrações.
2. **Query builder (Knex):** monta o SQL com funções JavaScript e inclui migrações.
3. **ORM (Prisma, Sequelize):** trabalha com objetos, esconde boa parte do SQL e inclui migrações.

## Decisão

**Opção 1, SQL puro com `mysql2`.**

- Conexões gerenciadas por um pool, com uma única instância na aplicação.
- **Valores sempre passados por placeholders `?`, nunca concatenados no texto do SQL.** Isso evita SQL injection.
- Todo SQL fica nos repositories ([ADR 0001](0001-modelo-multi-tenant.md)).

**Migrações:**
- Arquivos `.sql` numerados, executados em ordem (ex.: `001_create_barbershops.sql`).
- Um script próprio, em Node.js, executa os arquivos pendentes e registra no banco quais já rodaram.
- Uma migração que já rodou em outro banco não é editada. Correções viram uma nova migração.

## Consequências

- Controle total e aprendizado direto de SQL.
- Mais código manual: consultas com filtros opcionais e conversão entre `snake_case`, no banco, e `camelCase`, no JSON.
- O script de migrações é mantido por nós.
- No MySQL, comandos de estrutura como `CREATE TABLE` e `ALTER TABLE` confirmam a transação automaticamente. Por isso, uma migração que falha no meio não é desfeita sozinha. Cada migração deve ser pequena e ter uma única responsabilidade.
