# ADR 0005: Autenticação com JWT e contas criadas por convite

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto

O HTTP não guarda estado entre requisições. Depois do login, o servidor precisa reconhecer o usuário, a barbearia ativa e o papel dele em cada requisição. Também é preciso definir como as contas da equipe são criadas.

## Opções consideradas

1. **Sessão no servidor:** o navegador guarda só um identificador aleatório, e os dados ficam no banco. É mais simples e permite revogação imediata, ao custo de uma consulta por requisição.
2. **JWT:** os dados vão no próprio token, assinado pelo servidor. Dispensa consulta para validar, mas o token continua válido até expirar e, por isso, exige um mecanismo de renovação.

## Decisão

**Opção 2, JWT**, com dois tokens:

| Token | Duração | Onde fica | Função |
|---|---|---|---|
| Acesso (JWT) | 15 minutos | Memória da página | Enviado em cada requisição. Contém usuário, barbearia ativa e papel |
| Renovação (*refresh token*) | 7 dias | Cookie | Obtém um novo token de acesso sem novo login |

- O *refresh token* é registrado na tabela `refresh_tokens`, que guarda só o hash dele. Isso permite revogá-lo no logout ou no desligamento de um funcionário.
- Na renovação, o servidor confere se o vínculo do usuário com a barbearia ainda existe.
- Cada aparelho tem o próprio *refresh token*.

**Proteções:**
- Cookie com `HttpOnly` (inacessível ao JavaScript), `Secure` (só por HTTPS) e `SameSite=Lax` (não enviado em requisições de outros sites que possam alterar dados).
- Senhas guardadas com algoritmo de hash próprio para senhas. O algoritmo será definido na implementação.
- Limite de tentativas de login.
- Mensagem de erro genérica: "e-mail ou senha inválidos".
- Rotas `GET` nunca alteram dados.

**Criação de contas (sem cadastro aberto):**
1. O administrador da plataforma cria a barbearia e o convite do dono.
2. O dono convida a equipe, informando e-mail e papel.
3. O convidado abre o link e define nome e senha. Se já tiver conta, faz login e recebe apenas o novo vínculo. O convite nunca altera a senha de uma conta existente.
4. O convite vale 3 dias. No MVP, quem convida copia o link e o envia.

## Consequências

- Um funcionário desligado perde o acesso em até 15 minutos.
- O token de acesso se perde ao recarregar a página, então o frontend chama a renovação ao abrir o site.
- Cada token carrega uma barbearia ativa, então não é possível usar duas barbearias em abas diferentes ao mesmo tempo.
