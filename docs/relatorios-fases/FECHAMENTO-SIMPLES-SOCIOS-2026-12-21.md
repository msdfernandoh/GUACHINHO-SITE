# Fechamento mensal simples entre sócios — 21/12/2026

## Objetivo
Tornar o fechamento de `/erp/fechamento-socios` fácil de entender ("entrou, saiu, sobrou") e mostrar duas formas de divisão.

## O que mudou
- `src/lib/gestao/fechamento-simples.ts` (+ teste): cálculo puro, em centavos.
  - **Meio a meio:** o resultado de cada mês é dividido pelo percentual do quadro societário.
  - **Cada um com sua comissão:** cada sócio fica com a comissão líquida das próprias vendas; o restante (despesas, margem de consultores, outras receitas) é dividido pelo percentual.
  - Uma despesa paga do bolso de um sócio conta como saída do mês e volta para ele no acerto final.
  - Reserva de impostos e comissões de consultores ainda não pagas são descontadas antes da divisão; retiradas já feitas são descontadas de cada sócio.
  - As duas formas somam o mesmo total, igual ao dinheiro disponível.
- `actions.ts`: novo campo `simples` no painel. Entradas: `REPASSE_ADMINISTRADORA`, `RECEITA_DIVERSA` e `RECEITA_EVENTO` da conta da empresa. Saídas: `DESPESA` da conta da empresa, mais contas pagas pessoalmente.
- `fechamento-simples.tsx`: novo bloco no topo da tela, com seletor de mês, cartões Entrou/Saiu/Sobrou, chave da forma de divisão, barras por mês, quadro "quanto cada um tem para receber" e aviso de contas vencidas sem baixa.
- A tabela mensal antiga contava retiradas e estornos de sócios como entradas e saídas e ignorava despesas pagas do bolso. O bloco novo corrige isso sem alterar os blocos existentes.

- Lista "Contas lançadas no mês": ao clicar no mês aparecem as contas pagas (data, fornecedor, centro de custo, quem pagou e se é imposto), com o aviso "Pode estar faltando lançar" para contas do mês anterior que ainda não apareceram (`contasQuePodemFaltar`, que ignora eventos, viagens, investimentos e impostos).

## Dados regularizados no mesmo dia (produção)
- 7 despesas da viagem a Cuiabá (R$ 2.076,60), pagas pessoalmente por Fernando, no novo centro de custo "Viagens".
- 50 contas fixas de out–dez baixadas pela conta Gauchinho Empresa (R$ 19.853,57), no padrão `conciliacao-conta-empresa:<id>`.
- 10 contas estimadas canceladas por duplicarem as contas reais (R$ 3.800).
- Vercel de set/out/nov baixada como paga pessoalmente por Fernando.
- "Perreti" R$ 8.928,68 cancelada (era a mesma retirada do Fernando de 21/10).
- Guia de imposto de R$ 6.643,36 baixada em 20/10 pela conta da empresa, abatida da reserva de impostos.
- HeyGen R$ 396,65 lançada em 21/12 como paga pessoalmente por Fernando.
- Vercel de dezembro (R$ 139) baixada em 21/12 como paga pessoalmente pelo Fernando (cartão).

## Verificação
- `tsc --noEmit` sem erros; testes de `src/lib/gestao` passando (59).
- Cálculo conferido com os dados reais: total a receber R$ 31.667,22 nas duas formas (dinheiro na conta, menos reservas).
- Tela conferida no navegador com login real: as duas divisões, a lista de contas do mês e o aviso de contas faltantes.
