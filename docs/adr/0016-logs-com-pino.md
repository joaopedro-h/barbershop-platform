# ADR 0016: Logs estruturados com Pino, escritos no terminal

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Para investigar problemas, é preciso registrar o que acontece no servidor com informações suficientes para filtrar: quando, com que gravidade, em qual barbearia e em qual requisição.

## Opções consideradas

1. **`console.log`:** registra apenas o texto escrito, sem data, gravidade ou contexto.
2. **Logger estruturado (Pino):** cada registro é um objeto com nível, data e campos de contexto, o que permite buscas e filtros.

## Decisão

Usar o **Pino**, escrevendo apenas na saída do terminal (*stdout*), sem arquivo de log.

- Em desenvolvimento, os logs aparecem no terminal, com formatação legível.
- Em produção, o ambiente de hospedagem captura e armazena a saída.
- Níveis: `info` (eventos normais), `warn` (situações suspeitas), `error` (falhas).
- Cada registro de requisição inclui um código da requisição e, quando houver, o `tenant_id`.
- **Nunca registrar** senhas, tokens, telefones nem códigos de convite ou de cancelamento, inclusive quando aparecem em URLs.

## Consequências

- Sem arquivos para rotacionar nem risco de encher o disco.
- O tempo de retenção dos logs em produção depende da hospedagem escolhida.
- Logs são restritos aos desenvolvedores. Usuários recebem apenas mensagens de erro genéricas.
