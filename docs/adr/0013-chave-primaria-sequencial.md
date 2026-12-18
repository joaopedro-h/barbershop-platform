# ADR 0013: Chave primária numérica sequencial

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Toda tabela precisa de uma chave primária (`id`), que também aparece nas rotas da API (ex.: `/api/v1/services/10`).

## Opções consideradas

1. **Número sequencial** (`INT AUTO_INCREMENT`): simples de ler, testar e indexar, mas fácil de adivinhar.
2. **UUID:** praticamente impossível de adivinhar, mas difícil de ler, ocupa mais espaço e é menos eficiente em índices no MySQL.

## Decisão

**Opção 1, `INT AUTO_INCREMENT`**, em todas as tabelas.

Adivinhar um `id` não dá acesso a nada, porque toda consulta a dados de barbearia é filtrada por `tenant_id` ([ADR 0001](0001-modelo-multi-tenant.md)). Os acessos públicos sensíveis, como cancelamento e convite, usam códigos aleatórios próprios, e não o `id`.

## Consequências

- IDs legíveis, que facilitam testes e depuração.
- Os IDs revelam aproximadamente o volume de registros. Por isso, a área pública não expõe IDs de agendamentos.
