# ADR 0012: Validação de entrada com Yup

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O backend não pode confiar nos dados que recebe. A validação no frontend melhora a experiência do usuário, mas pode ser contornada. É preciso validar formato e tipos de toda entrada antes de chegar às regras de negócio.

## Opções consideradas

1. **Validação manual com `if`:** repetitiva e fácil de esquecer.
2. **Zod:** rígido por padrão. Recusa campos ausentes e tipos errados e remove campos não previstos.
3. **Yup:** mesma finalidade, porém mais permissivo por padrão. Campos são opcionais sem `.required()`, converte tipos automaticamente e mantém campos não previstos.

## Decisão

**Opção 3, Yup**, aplicado por um middleware `validate` nas rotas. Cada módulo define seus esquemas em um arquivo `*.schema`.

Para compensar o comportamento permissivo, o middleware é configurado uma única vez para:
- **Remover campos não previstos** (`stripUnknown`). Isso impede, por exemplo, que um `tenantId` ou um `role` enviado no corpo chegue ao service.
- **Recusar tipos errados no corpo JSON** (modo estrito).
- Permitir conversão explícita apenas em parâmetros de URL e de query string, que sempre chegam como texto.

Todo campo obrigatório deve usar `.required()`.

## Consequências

- Esquemas declarativos e reaproveitáveis.
- É preciso atenção à configuração e ao uso de `.required()`, porque esquecê-los deixa dados passarem.
- Validações que dependem do banco, como "esse horário está livre?", ficam no service, e não no esquema.
