# ADR 0004: Cliente final sem conta

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto

O cliente final precisa agendar com o mínimo de atrito. Exigir cadastro e senha aumenta a desistência e traz para o projeto login, recuperação de senha e vinculação de agendamentos antigos.

## Opções consideradas

1. **Sem conta:** o cliente informa nome e telefone e é reconhecido pelo telefone em cada barbearia.
2. **Conta com login:** permite histórico e reagendamento, mas com mais atrito e mais trabalho de implementação.

## Decisão

**Opção 1 no MVP.** A conta de cliente pode ser adicionada no futuro, como opcional.

- Dados obrigatórios: **nome e telefone**.
- O cliente é reconhecido pelo telefone **dentro de cada barbearia**: `UNIQUE (tenant_id, phone)`. A mesma pessoa em duas barbearias gera dois registros, e nenhuma barbearia sabe que ela frequenta a outra.
- O telefone é gravado em formato padrão (ex.: `+5511999998888`) para evitar duplicidade.
- **A área pública nunca exibe dados a partir de um telefone digitado**, porque digitar um telefone não prova ser o dono dele.
- **Cancelamento por link:** ao confirmar, o cliente recebe um link com um código aleatório e longo, que dá acesso apenas àquele agendamento. O banco guarda só o hash do código. No MVP, o link é exibido na tela de confirmação. Envio por WhatsApp ou e-mail é uma melhoria futura.
- Login com senha existe apenas para a equipe da barbearia e para o administrador da plataforma.

## Consequências

- Agendamento rápido e menos código.
- O telefone não é verificado, então agendamentos falsos são possíveis. Mitigações no MVP: limite de tentativas e cancelamento pela barbearia. No futuro: confirmação do número por código.
- O cliente não tem histórico nem reagendamento próprio.
