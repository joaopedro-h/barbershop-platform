# ADR 0017: Testes automatizados com Vitest e Supertest

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

As regras mais críticas do sistema (isolamento entre barbearias, conflito de horário e cálculo de disponibilidade) precisam ser verificadas automaticamente a cada mudança, sem depender de testes manuais.

## Decisão

- **Vitest** como executor de testes.
- **Supertest** para simular requisições HTTP à API.

**Tipos de teste:**
- **Unitários:** regras isoladas, sem banco. Exemplo: o cálculo de disponibilidade.
- **Integração:** requisições à API com banco real. Exemplo: acessar um recurso de outra barbearia deve resultar em 404.

Os testes de integração usam um banco de dados separado, exclusivo para testes.

**Prioridades:**
1. Isolamento entre barbearias.
2. Conflito de horário.
3. Disponibilidade.

## Consequências

- Regressões nas regras críticas são detectadas antes de chegar à produção.
- Os testes fazem parte da implementação de cada módulo e precisam ser mantidos junto com o código.
