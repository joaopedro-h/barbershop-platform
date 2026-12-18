# ADR 0018: MySQL instalado localmente no desenvolvimento

- **Status:** Aceita
- **Data:** 2026-12-16

## Contexto

O ambiente de desenvolvimento precisa de um servidor MySQL. As opções são usar uma instalação local ou executá-lo em um contêiner Docker, o que padroniza a versão entre máquinas, mas adiciona mais uma ferramenta a aprender.

## Decisão

- **Desenvolvimento:** usar o MySQL Server **8.0.46** já instalado na máquina de desenvolvimento, acessado pelo MySQL Workbench.
- **Docker:** adiado para quando houver necessidade de padronizar ambientes.
- **Produção:** usar a versão **8.4 LTS**, já que a linha 8.0 deixou de receber atualizações em abril de 2026. O projeto deve ser testado na 8.4 antes de ir ao ar.

## Consequências

- Nenhuma ferramenta nova para começar.
- Diferenças entre as versões de desenvolvimento e produção precisam ser verificadas antes do deploy.
- Recursos usados no projeto (transações, `FOR UPDATE`, chaves estrangeiras compostas, `ENUM`) estão disponíveis nas duas versões.
