# ADR 0003: Usuário global com vínculos por barbearia

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto

Uma mesma pessoa pode trabalhar em mais de uma barbearia, com papéis diferentes em cada uma. Além disso, nem todo profissional usa o sistema, e nem todo usuário do sistema atende clientes.

## Opções consideradas

1. **Usuário preso a uma barbearia** (`users.tenant_id`). Mais simples, mas quem trabalha em duas barbearias precisaria de duas contas, e um mesmo e-mail tornaria o login ambíguo.
2. **Usuário global, com tabela de vínculos.** A pessoa existe uma vez, e uma tabela intermediária registra em quais barbearias trabalha e com qual papel.

## Decisão

**Opção 2.**

- `users` guarda a pessoa que faz login, com e-mail único em toda a plataforma.
- `memberships` é a tabela intermediária do relacionamento N:N entre `users` e `barbershops`. O papel fica nela, porque pertence ao vínculo, e não à pessoa. O par `(user_id, tenant_id)` é único.
- **Usuário e profissional são entidades separadas.** O usuário é quem faz login. O profissional é quem atende e aparece na agenda. A ligação entre eles é opcional (`professionals.user_id`).
- O administrador da plataforma é identificado por `users.is_platform_admin` e não tem vínculo com barbearias.

**Papéis no MVP:**

| Papel | Permissões |
|---|---|
| `owner` (dono) | Tudo na barbearia, inclusive gerenciar a equipe |
| `manager` (gerente) | Agenda, serviços, profissionais e clientes |
| `barber` (barbeiro) | Ver e gerenciar a própria agenda |

## Consequências

- Uma conta por pessoa, com um papel em cada barbearia.
- Quem tem mais de um vínculo escolhe a barbearia ativa após o login.
- Um dono que não atende não aparece para agendamento, e um barbeiro sem login pode receber agendamentos.
- Novos papéis, como recepcionista, podem ser adicionados depois, ao custo de novas regras de permissão.
