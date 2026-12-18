# API: convenções e mapa de endpoints

Convenções e mapa aprovados em 2026-12-17. Os detalhes de cada módulo (corpo da requisição, resposta e erros) serão documentados nesta pasta quando o módulo for implementado.

## Endereço base

Todos os endpoints começam com `/api/v1`, omitido nas tabelas abaixo.

- `/api` separa a API das páginas do frontend.
- `/v1` é a versão. Mudanças incompatíveis geram uma nova versão, e a anterior continua funcionando durante a migração.

## Convenções

### 1. Formato das respostas

Sucesso:

```json
{ "data": { "id": 10, "name": "Corte" } }
```

Listas paginadas podem incluir `meta` ao lado de `data`.

Erro:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos.",
    "details": [{ "field": "durationMinutes", "message": "Deve ser um número positivo." }]
  }
}
```

- `code`: identificador estável, usado pelo código do frontend.
- `message`: texto para exibir ao usuário.
- `details`: opcional, usado em erros de validação.

### 2. Códigos HTTP

| Código | Uso |
|---|---|
| 200 | Sucesso |
| 201 | Recurso criado |
| 400 | Dados inválidos |
| 401 | Não autenticado |
| 403 | Autenticado, mas sem permissão para a ação |
| 404 | Não existe ou pertence a outra barbearia ([ADR 0001](../adr/0001-modelo-multi-tenant.md)) |
| 409 | Conflito, como um horário já ocupado (`SLOT_UNAVAILABLE`) |
| 500 | Erro inesperado no servidor |

### 3. Nomes de campos

`camelCase` no JSON (`durationMinutes`) e `snake_case` no banco (`duration_minutes`). A conversão é feita nos repositories.

### 4. Datas

ISO 8601, em UTC, com o sufixo `Z`: `"2026-12-20T17:00:00Z"`. A exibição no fuso da barbearia é responsabilidade do frontend ([ADR 0008](../adr/0008-datas-e-fuso-horario.md)).

### 5. Dinheiro

Enviado como texto, com duas casas decimais: `"40.00"`. Isso evita a imprecisão dos números decimais do JavaScript.

## Autenticação

- O token de acesso é enviado no cabeçalho `Authorization: Bearer <token>`.
- O *refresh token* trafega apenas no cookie protegido ([ADR 0005](../adr/0005-autenticacao-jwt.md)).
- No painel da barbearia, a barbearia vem do token, e as rotas não têm slug.

## Mapa de endpoints

### Área pública (sem login)

A barbearia é identificada pelo slug ([ADR 0002](../adr/0002-identificacao-tenant-por-slug.md)).

| Endpoint | Finalidade |
|---|---|
| `GET /public/:slug` | Dados da barbearia |
| `GET /public/:slug/services` | Serviços oferecidos |
| `GET /public/:slug/professionals?serviceId=` | Profissionais que realizam o serviço |
| `GET /public/:slug/availability?serviceId=&professionalId=&date=` | Horários livres no dia |
| `POST /public/:slug/appointments` | Cria o agendamento |
| `GET` e `POST` do link de cancelamento | Ver e cancelar o agendamento pelo código. Caminho definido na implementação |

### Autenticação e convites

| Endpoint | Finalidade |
|---|---|
| `POST /auth/login` | Entra no sistema |
| `POST /auth/refresh` | Renova o token de acesso |
| `POST /auth/logout` | Sai e revoga o *refresh token* |
| `GET /auth/me` | Usuário logado e suas barbearias |
| `POST /auth/switch-barbershop` | Troca a barbearia ativa |
| `GET /invitations/:token` | Dados do convite |
| `POST /invitations/:token` | Aceita o convite |

### Painel da barbearia (login obrigatório)

| Recurso | Operações |
|---|---|
| Barbearia | `GET` e `PATCH /barbershop` |
| Equipe | Listar, convidar e remover membros |
| Serviços | `GET /services`, `POST /services`, `PATCH /services/:id`, `DELETE /services/:id` |
| Profissionais | Mesmas operações, mais os serviços e o expediente de cada profissional |
| Folgas | Listar, criar e remover |
| Clientes | Buscar, ver e editar |
| Agendamentos | Listar por dia e profissional, **criar** (atendimento por telefone ou balcão), cancelar, marcar como concluído ou falta |

A criação de agendamento pelo painel usa a mesma transação com trava da área pública ([ADR 0007](../adr/0007-conflito-de-horario.md)).

### Painel da plataforma (somente administrador)

| Endpoint | Finalidade |
|---|---|
| `GET /admin/barbershops` | Lista todas as barbearias |
| `POST /admin/barbershops` | Cria a barbearia e o convite do dono |
| `PATCH /admin/barbershops/:id` | Suspende, reativa ou altera o slug |
