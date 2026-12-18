# ADR 0008: Datas em UTC e fuso horário por barbearia

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

Um horário como "14:00", sozinho, não representa um momento exato: depende do fuso. As barbearias podem estar em fusos diferentes, e o servidor pode estar configurado em outro.

## Decisão

- **Momentos exatos** (agendamentos, folgas, validade de tokens) são gravados em **UTC**.
- Cada barbearia guarda seu fuso com o nome padrão IANA, como `America/Sao_Paulo`, em `barbershops.timezone`. O nome acompanha mudanças de regra, como o horário de verão, ao contrário de um valor fixo como "-3".
- **O expediente é guardado em hora local** (`TIME`), porque "abre às 09:00" é uma regra do relógio, e não um momento exato. Ele é convertido para UTC ao ser aplicado a uma data específica.
- **A exibição usa sempre o fuso da barbearia**, e não o do dispositivo do cliente.
- A API troca datas em ISO 8601, em UTC, com o sufixo `Z` (ex.: `2026-12-20T17:00:00Z`).
- A conexão com o banco é configurada em UTC, para que o driver não converta datas pelo fuso do servidor.
- **Backend:** biblioteca Luxon para as conversões, já que o `Date` nativo do JavaScript é limitado para lidar com fusos.
- **Frontend:** recurso nativo do navegador (`Intl`) para exibir datas em um fuso específico.

## Consequências

- Comparações e cálculos ficam consistentes, independentemente do fuso do servidor.
- Se as regras de horário de verão mudarem, agendamentos futuros já gravados podem precisar de correção. O impacto é baixo, porque a agenda abre com no máximo 30 dias de antecedência.
