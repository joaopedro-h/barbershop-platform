# ADR 0019: Status do agendamento

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O agendamento precisa de um ciclo de vida que indique se ocupa o horário e o que aconteceu com ele.

## Decisão

| Status | Significado | Ocupa o horário? | Quem define |
|---|---|---|---|
| `scheduled` (agendado) | Marcado | Sim | Criado pelo cliente ou pela equipe |
| `completed` (concluído) | Cliente atendido | Sim | Equipe, pelo painel |
| `no_show` (não compareceu) | Cliente faltou sem avisar | Sim | Equipe, pelo painel |
| `cancelled` (cancelado) | Desmarcado | **Não** | Cliente ou equipe |

- Todo agendamento começa como `scheduled` e termina em um dos outros três status.
- **Cancelamento:** o cliente cancela pelo link até 2 horas antes ([ADR 0009](0009-calculo-de-disponibilidade.md)). A equipe cancela pelo painel a qualquer momento antes do atendimento.
- O banco registra quando o agendamento foi cancelado (`cancelled_at`) e por quem (`cancelled_by`: `customer` ou `staff`).
- O status "confirmado" não existe no MVP, porque só faz sentido com lembretes pedindo confirmação.

## Consequências

- Apenas o cancelamento libera o horário. Concluído e não compareceu são marcados quando o horário já chegou ou passou.
- Separar cancelamento de falta permite ao dono identificar clientes que faltam com frequência.
