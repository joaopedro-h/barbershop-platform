# ADR 0015: Cabeçalhos de segurança com Helmet

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Os navegadores têm proteções que só são ativadas quando o servidor envia determinados cabeçalhos HTTP. O Express não envia esses cabeçalhos por padrão.

## Decisão

Usar o middleware **Helmet** em todas as respostas do Express. Entre outros, ele envia:

| Cabeçalho | Protege contra |
|---|---|
| `X-Frame-Options` | Exibição da página dentro de outro site (*clickjacking*) |
| `Content-Security-Policy` | Parte dos ataques de script malicioso (XSS) |
| `Strict-Transport-Security` | Acesso sem HTTPS |
| `X-Content-Type-Options` | Interpretação de arquivos com tipo errado |

Ele também remove o cabeçalho `X-Powered-By`, que revela a tecnologia usada.

**Conjunto de proteções do projeto:** Helmet, hash de senha, limite de tentativas, SQL com placeholders, validação de entrada e cookies protegidos ([ADR 0005](0005-autenticacao-jwt.md), [ADR 0006](0006-acesso-ao-banco-sql-puro.md), [ADR 0012](0012-validacao-com-yup.md)).

## Consequências

- Proteção adicional com configuração mínima.
- O `Content-Security-Policy` pode precisar de ajuste se bloquear recursos legítimos, como fontes externas.
- Se, em produção, outro servidor entregar o frontend, os mesmos cabeçalhos devem ser configurados nele.
