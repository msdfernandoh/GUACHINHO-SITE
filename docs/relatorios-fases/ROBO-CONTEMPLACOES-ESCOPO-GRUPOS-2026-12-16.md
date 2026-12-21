# Robô de contemplações: grupos fora de venda sem resultado (16/12/2026)

## Problema

Os grupos 1233, 1243, 1403, 1001 e 1061 têm cotas de clientes e pararam nos
resultados de outubro. O robô rodou em 12/11, 23/11 e 15/12 com status de
sucesso, mas pulou esses grupos sem registrar aviso.

A coleta exigia `visivel_franquia` ligado. Esse campo é alterado no admin do
SaaS, em Grupos, pela opção Não Enviar / Deixar Ausente da Franquia, e controla
somente a venda. O 1061 também está com status Encerrado, que o filtro recusava.

## Correção

- O escopo passou a incluir todo grupo à venda, com cota em `cotas_definitivas`
  ou que já teve resultados coletados. São 37 grupos, antes eram 31.
- Grupo fora do escopo agora aparece no log da execução.
- Regra em `scripts/robo-contemplacoes-escopo.mjs`, com teste. Nenhuma mudança no
  cadastro dos grupos: eles continuam fora de venda no ERP da franquia.

## Agendamento

O cadastro do robô diz "Mensal todo dia 14 às 20:00" em texto livre. O
agendador só aceita o formato estruturado e trata esse valor como manual, por
isso todas as execuções desde outubro foram iniciadas à mão.

Com autorização do titular, em 16/12 o agendamento passou para o formato
estruturado: mensal, dias 16 e 25, às 20:00 de Cuiabá. As datas cobrem as
assembleias por volta do dia 14 e as dos dias 22 a 24.

## Coleta realizada em 16/12/2026

Execução `f6babf5b-34be-422f-9b28-d16b16067823`, dirigida aos cinco grupos, com
sucesso. Conferido no banco, sem lacunas de numeração:

| Grupo | Última assembleia | Assembleias | Cota ativa sorteada |
|---|---|---|---|
| 1233 | 14/12/2026 | 110 | 0361 |
| 1243 | 14/12/2026 | 101 | 0347 |
| 1403 | 14/12/2026 | 44 | 0747 |
| 1001 | 24/11/2026 | 52 | 0073 |
| 1061 | 24/11/2026 | 24 | 0072 |

O 1243 tinha só 55 das 99 assembleias coletadas, e as restantes foram lidas
nesta execução. A próxima assembleia de 1001 e 1061 é em 22/12/2026. O 1011, sem
cota de cliente, segue em outubro e entra na próxima execução normal.

A execução dirigida informa os grupos e não passa pelo filtro novo. O filtro foi
conferido à parte, com teste e com o catálogo real.
