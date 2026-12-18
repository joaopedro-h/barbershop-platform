# ADR 0014: Soft delete em serviços, profissionais e clientes

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Apagar fisicamente um serviço, profissional ou cliente deixaria agendamentos antigos sem referência. Além disso, as chaves estrangeiras impediriam a exclusão.

## Decisão

As tabelas `services`, `professionals` e `customers` têm a coluna `deleted_at` (`DATETIME`, opcional):

- **Vazia:** registro ativo.
- **Preenchida:** registro desativado. Ele some das telas e não pode ser usado em novos agendamentos, mas o histórico continua intacto.

As consultas comuns filtram `deleted_at IS NULL`. As demais tabelas têm o tratamento de exclusão definido na implementação de cada módulo.

**LGPD:** se um cliente pedir a exclusão dos dados pessoais, nome e telefone são substituídos por valores anônimos, e os agendamentos permanecem para fins de histórico.

## Consequências

- O histórico é preservado.
- Toda consulta comum precisa lembrar do filtro `deleted_at IS NULL`.
- Restrições `UNIQUE` continuam valendo para registros desativados. Exemplo: um cliente desativado que volta a agendar com o mesmo telefone deve ser reativado, e não recriado.
