# Modelagem do banco de dados

Modelagem aprovada em 2026-12-17. As decisões que a fundamentam estão em [`adr/`](adr/).

## Convenções gerais

- Nomes de tabelas e colunas em inglês, no formato `snake_case`.
- Toda tabela tem:
  - `id`: `INT AUTO_INCREMENT`, chave primária ([ADR 0013](adr/0013-chave-primaria-sequencial.md)).
  - `created_at` e `updated_at`: data de criação e da última alteração.
- Toda tabela com dados de uma barbearia tem `tenant_id NOT NULL`, com chave estrangeira para `barbershops.id` ([ADR 0001](adr/0001-modelo-multi-tenant.md)).
- Referências entre tabelas de uma mesma barbearia usam **chaves estrangeiras compostas** `(tenant_id, x_id)`. Para isso, as tabelas referenciadas têm `UNIQUE (tenant_id, id)`.
- Momentos exatos (`DATETIME`) são gravados em UTC. O expediente (`TIME`) é gravado em hora local ([ADR 0008](adr/0008-datas-e-fuso-horario.md)).
- Soft delete com `deleted_at` em `services`, `professionals` e `customers` ([ADR 0014](adr/0014-soft-delete.md)).
- Valores em dinheiro usam `DECIMAL(10,2)`, nunca `FLOAT`.

## Visão geral

| Bloco | Tabelas |
|---|---|
| Acesso | `barbershops`, `users`, `memberships`, `invitations`, `refresh_tokens` |
| Equipe e serviços | `professionals`, `services`, `professional_services` |
| Agenda | `working_hours`, `time_off`, `customers`, `appointments` |

```
barbershops ──< memberships >── users
     │
     ├──< professionals ──< professional_services >── services
     │         │
     │         ├──< working_hours
     │         └──< time_off
     │
     ├──< customers
     │
     └──< appointments  (liga professional, service e customer)
```

`──<` indica "um para muitos". As tabelas entre `>──<` são intermediárias de relacionamentos N:N.

As colunas `id`, `created_at` e `updated_at`, comuns a todas as tabelas, não são repetidas abaixo.

## Bloco 1: acesso

### `barbershops`

As barbearias (tenants). Não tem `tenant_id`: o próprio `id` é o `tenant_id` das outras tabelas.

| Coluna | Tipo | Regras |
|---|---|---|
| `id` | INT AUTO_INCREMENT | Chave primária. É o valor referenciado pela coluna `tenant_id` de todas as outras tabelas |
| `name` | VARCHAR(100) | Obrigatório |
| `slug` | VARCHAR(50) | Obrigatório, `UNIQUE` ([ADR 0002](adr/0002-identificacao-tenant-por-slug.md)) |
| `timezone` | VARCHAR(64) | Obrigatório, nome IANA (ex.: `America/Sao_Paulo`) |
| `phone` | VARCHAR(20) | Opcional |
| `address` | VARCHAR(255) | Opcional |
| `status` | ENUM(`active`, `suspended`) | Obrigatório |

Logo e cores da barbearia ficam para uma migração futura.

### `users`

Quem faz login. Global, sem `tenant_id` ([ADR 0003](adr/0003-usuarios-e-vinculos.md)).

| Coluna | Tipo | Regras |
|---|---|---|
| `name` | VARCHAR(100) | Obrigatório |
| `email` | VARCHAR(255) | Obrigatório, `UNIQUE` |
| `password_hash` | VARCHAR(255) | Obrigatório. O usuário só é criado ao aceitar o convite |
| `is_platform_admin` | BOOLEAN | Padrão `false` |

### `memberships`

Vínculo N:N entre usuários e barbearias, com o papel.

| Coluna | Tipo | Regras |
|---|---|---|
| `user_id` | INT | FK para `users` |
| `tenant_id` | INT | FK para `barbershops` |
| `role` | ENUM(`owner`, `manager`, `barber`) | Obrigatório |

Restrição: `UNIQUE (user_id, tenant_id)`.

### `invitations`

Convites para a equipe ([ADR 0005](adr/0005-autenticacao-jwt.md)).

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `email` | VARCHAR(255) | Obrigatório |
| `role` | ENUM(`owner`, `manager`, `barber`) | Obrigatório |
| `token_hash` | CHAR(64) | Obrigatório, `UNIQUE`. Hash do código enviado no link |
| `expires_at` | DATETIME | Obrigatório. Validade de 3 dias |
| `accepted_at` | DATETIME | Opcional. Vazio = convite pendente |

### `refresh_tokens`

Logins ativos, um por aparelho ([ADR 0005](adr/0005-autenticacao-jwt.md)).

| Coluna | Tipo | Regras |
|---|---|---|
| `user_id` | INT | FK para `users` |
| `tenant_id` | INT | Opcional, FK para `barbershops`. Barbearia ativa. Vazio para o administrador da plataforma |
| `token_hash` | CHAR(64) | Obrigatório, `UNIQUE` |
| `expires_at` | DATETIME | Obrigatório. Validade de 7 dias |
| `revoked_at` | DATETIME | Opcional. Preenchido no logout ou na revogação |

## Bloco 2: equipe e serviços

### `professionals`

Quem atende e aparece na agenda.

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `user_id` | INT | Opcional, FK para `users`. Ligação com o login, se houver |
| `name` | VARCHAR(100) | Obrigatório |
| `deleted_at` | DATETIME | Opcional (soft delete) |

Restrição: `UNIQUE (tenant_id, id)`, para as chaves compostas.

### `services`

Serviços oferecidos. Um agendamento tem um único serviço, e combinações como "Corte + Barba" são cadastradas como serviços próprios. Preço e duração são iguais para todos os profissionais da barbearia.

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `name` | VARCHAR(100) | Obrigatório |
| `description` | VARCHAR(255) | Opcional |
| `duration_minutes` | SMALLINT | Obrigatório, positivo |
| `price` | DECIMAL(10,2) | Obrigatório |
| `deleted_at` | DATETIME | Opcional (soft delete) |

Restrição: `UNIQUE (tenant_id, id)`, para as chaves compostas.

### `professional_services`

Quais serviços cada profissional realiza (N:N).

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `professional_id` | INT | FK composta `(tenant_id, professional_id)` para `professionals` |
| `service_id` | INT | FK composta `(tenant_id, service_id)` para `services` |

Restrição: `UNIQUE (professional_id, service_id)`.

## Bloco 3: agenda

### `working_hours`

Expediente semanal, em hora local. Um dia pode ter várias faixas (o almoço separa duas faixas). Dia sem faixa é dia de folga.

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `professional_id` | INT | FK composta para `professionals` |
| `weekday` | TINYINT | 0 = domingo até 6 = sábado |
| `start_time` | TIME | Obrigatório |
| `end_time` | TIME | Obrigatório, maior que `start_time` |

### `time_off`

Folgas e bloqueios com data marcada.

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `professional_id` | INT | Opcional, FK composta para `professionals`. **Vazio = barbearia inteira** |
| `start_at` | DATETIME | Obrigatório, UTC |
| `end_at` | DATETIME | Obrigatório, UTC, maior que `start_at` |
| `reason` | VARCHAR(255) | Opcional, visível só para a equipe |

### `customers`

Clientes, por barbearia, sem login ([ADR 0004](adr/0004-cliente-final-sem-conta.md)).

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `name` | VARCHAR(100) | Obrigatório |
| `phone` | VARCHAR(20) | Obrigatório, formato padrão (ex.: `+5511999998888`) |
| `deleted_at` | DATETIME | Opcional (soft delete) |

Restrições: `UNIQUE (tenant_id, phone)` e `UNIQUE (tenant_id, id)`.

### `appointments`

Agendamentos. É o centro do modelo.

| Coluna | Tipo | Regras |
|---|---|---|
| `tenant_id` | INT | FK para `barbershops` |
| `professional_id` | INT | FK composta para `professionals` |
| `service_id` | INT | FK composta para `services` |
| `customer_id` | INT | FK composta para `customers` |
| `start_at` | DATETIME | Obrigatório, UTC |
| `end_at` | DATETIME | Obrigatório, UTC. Fixa a duração combinada |
| `price` | DECIMAL(10,2) | Obrigatório. Cópia do preço no momento do agendamento |
| `status` | ENUM(`scheduled`, `completed`, `no_show`, `cancelled`) | Obrigatório ([ADR 0019](adr/0019-status-do-agendamento.md)) |
| `cancel_token_hash` | CHAR(64) | Obrigatório, `UNIQUE`. Hash do código do link de cancelamento |
| `cancelled_at` | DATETIME | Opcional |
| `cancelled_by` | ENUM(`customer`, `staff`) | Opcional |

Índice: `(tenant_id, professional_id, start_at)`, usado na agenda e na verificação de conflito.

Dois agendamentos se sobrepõem quando:

```sql
start_at < :novo_fim AND end_at > :novo_inicio AND status <> 'cancelled'
```

A gravação segue a transação com trava do [ADR 0007](adr/0007-conflito-de-horario.md).
