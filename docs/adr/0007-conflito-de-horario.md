# ADR 0007: Prevenção de conflito de horário com transação e trava

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Dois clientes podem tentar agendar o mesmo profissional, em horários sobrepostos, quase ao mesmo tempo. Se as duas requisições verificarem a agenda antes de qualquer uma gravar, ambas veem o horário livre e gravam. Isso é uma **condição de corrida**.

## Opções consideradas

1. **Verificar e depois gravar, sem proteção.** Sujeito à condição de corrida.
2. **`UNIQUE` no horário de início.** Só impede inícios idênticos. Não impede sobreposição entre serviços de durações diferentes (ex.: 14:00 às 14:30 e 14:15 às 14:45).
3. **Transação com trava no registro do profissional.**

## Decisão

**Opção 3.** O agendamento, seja pela área pública ou pelo painel, segue estes passos:

1. Abre uma transação.
2. **Primeiro comando:** trava o registro do profissional com `SELECT ... FROM professionals WHERE ... FOR UPDATE`.
3. Verifica se existe agendamento não cancelado que se sobrepõe ao novo:
   `start_at < novo_fim AND end_at > novo_inicio AND status <> 'cancelled'`
4. Se estiver livre, grava o agendamento e confirma a transação (`COMMIT`).
5. Se não estiver, desfaz a transação e responde **409** com o código `SLOT_UNAVAILABLE`.

**Por que a trava precisa ser o primeiro comando:** no nível de isolamento padrão do InnoDB (`REPEATABLE READ`), a primeira leitura comum da transação fixa uma "foto" dos dados. Se uma leitura comum vier antes da trava, a verificação seguinte pode não enxergar um agendamento que acabou de ser gravado.

## Consequências

- Requisições para o **mesmo profissional** esperam a vez por milissegundos. Agendamentos com outros profissionais não são afetados.
- Um horário que termina às 14:30 não conflita com outro que começa às 14:30.
- A lista de horários livres exibida ao cliente é uma foto do momento, e a verificação definitiva acontece aqui.
