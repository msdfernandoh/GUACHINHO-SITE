# Extrato de Clientes: histórico desde a adesão e download em lote (16/12/2026)

## Problema

O PDF de um cliente com adesão em 06/08/2024 (grupo 1513) trazia 12 assembleias,
e oito delas apareciam com "Pedra não registrada", sem distância nem percentual.
A conferência no banco mostrou duas causas independentes:

1. O botão da lista, a mensagem e o anexo da régua de WhatsApp pediam o histórico
   fixo de 12 meses. A aba Resultados e contemplações já tinha as assembleias
   1 a 30 do grupo em `grupo_assembleias_resultados`.
2. A distância dependia da pedra lançada em `erp_assembleias_grupo`, que só
   começou a ser preenchida em setembro de 2026 (exceto no grupo 5088).

## Correção

- O período padrão passou a ser desde a adesão no PDF, na tela do cliente, na
  mensagem e na régua. Mês atual e 12 meses continuam disponíveis na tela do cliente.
- Por decisão do responsável, o extrato usa somente os números sorteados da aba
  Resultados e contemplações. A distância e o percentual comparam a cota do
  cliente com a cota ativa sorteada. Com mais de uma, vale a mais próxima em ordem
  crescente. Sem cota ativa sorteada, vale a sorteada cancelada do mesmo sorteio.
- A pedra lançada manualmente saiu do extrato e continua em Assembleias e Pedras.

Esta regra substitui, no extrato, as descritas nos relatórios de 30/11 e 07/12
sobre a pedra do grupo.

## Baixar todos

A lista ganhou o botão Baixar todos, que respeita busca, mês e carteira e reúne
os PDFs em um ZIP. O navegador pede um PDF por cliente, três por vez, mostra o
progresso, repete uma vez em caso de erro e lista os clientes que falharem.
Baixar não marca o envio como feito.

## Limites

- Assembleias sem resultado importado na aba não aparecem no extrato.
- Os valores e as assembleias do PDF usam a data em que ele é gerado. O mês de
  referência identifica a competência e o reajuste do mês.

Sem migration e sem alteração de dados.

## Verificação

- Geração com dados reais (somente leitura): 88 clientes, nenhum erro. Duas
  assembleias do grupo 5588 (12/02 e 12/03/2026) ficaram sem distância porque
  não houve cota sorteada.
- Tipos e build sem erros. Testes: 2.288 passaram e 5 falharam. Os 5 são testes
  de contrato de outras áreas e não leem arquivos alterados nesta entrega.
- O botão foi testado em página local com lista e PDFs simulados. Falta conferir
  o download dos 88 clientes com login, depois de publicar.
