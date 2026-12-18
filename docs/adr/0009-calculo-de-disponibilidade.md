# ADR 0009: Disponibilidade calculada na hora

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Ao escolher serviço, profissional e data, o cliente precisa ver os horários livres.

## Opções consideradas

1. **Calcular na hora**, a cada consulta.
2. **Gravar os horários antes**, em uma tabela de horários disponíveis. Exige regerar os horários a cada mudança de expediente e dificulta serviços com durações diferentes.

## Decisão

**Opção 1.** Para um profissional, um serviço e uma data:

1. Parte das faixas de expediente do dia (`working_hours`), convertidas para UTC pelo fuso da barbearia.
2. Retira as folgas do profissional e da barbearia inteira (`time_off`).
3. Retira os agendamentos não cancelados (`appointments`).
4. Testa inícios em intervalos fixos e mantém os que comportam a duração inteira do serviço.

**Regras do MVP**, iguais para todas as barbearias:

| Regra | Valor |
|---|---|
| Intervalo entre os inícios oferecidos | 15 minutos |
| Antecedência mínima para agendar | 1 hora |
| Horizonte máximo de agendamento | 30 dias |
| Prazo para o cliente cancelar pelo link | Até 2 horas antes |

## Consequências

- Mudanças de expediente e folgas valem imediatamente.
- Há um cálculo por consulta, leve na escala esperada.
- A lista exibida é uma foto do momento. A garantia contra conflito está no [ADR 0007](0007-conflito-de-horario.md).
- Tornar as regras configuráveis por barbearia é uma melhoria futura.
