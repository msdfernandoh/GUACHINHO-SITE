# Seleção de múltiplas pendências no robô de boletos (07/12/2026)

## Fluxo de cobrança

A tela de Boleto Avulso do grupo 5588, cota 2528, apresenta parcelas e seguros
de vários meses. O robô procurava somente a parcela da competência, o que
deixava outras pendências fora da cobrança.

O robô aciona **Localizar pendências** quando a grade ainda está vazia e a
ação está disponível. Com duas ou mais linhas selecionáveis, marca
**Selecionar Todas** e só então segue para **Emitir Cobrança**. Se a seleção
geral falhar, o robô registra erro para a cota. Com uma única linha
selecionável, aplica a regra existente da parcela da competência.

## Validação

Cinco cenários passaram no Chrome com Playwright e HTML local. Foram
verificadas a seleção geral e a liberação da emissão na simulação da cota
5588/2528, a seleção de uma parcela, o botão de imagem legado, a grade vazia
e a ausência do controle de seleção geral.

Na suíte direcionada do ERP, 21 testes passaram. Três testes de captura do PDF
falharam porque o mock não implementa as operações de roteamento do navegador
usadas por uma alteração local preexistente no módulo de captura.

A validação no portal autenticado está pendente. Esta alteração de código
foi verificada localmente, sem emissão real, migration ou escrita operacional.
