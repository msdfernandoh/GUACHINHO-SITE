# Régua de WhatsApp ativada no banco e extrato por consultor

**22/12/2026**

## Régua de disparo

A tela `/erp/whatsapp/atendimento/reguas` e o cron `/api/cron/whatsapp-reguas`
respondiam 500 porque as migrations `20261127050308` e `20261129202338`
nunca tinham sido aplicadas em produção. As duas foram ensaiadas em transação
desfeita e aplicadas juntas em 22/12/2026. O cron passou de 500 para 200.

## Nono dígito

A Meta identifica parte dos celulares brasileiros com 12 dígitos. No teste de
03/11/2026 o envio saiu para 13 dígitos e a resposta do mesmo aparelho voltou
com 12. Com isso a régua não reconhecia a resposta nem o pedido SAIR, e a
conexão podia recusar o próprio número cadastrado como "diferente".

A migration 367 guarda o celular brasileiro sempre com o nono dígito em
mensagens, conversas, descadastros e autorizações. Fixos e números de outros
países não mudam. As mensagens foram preservadas; as duas conversas do mesmo
celular foram reunidas. O código usa a mesma regra em `numeroCanonico`.

## Conexão com a Meta

- A instância passa a guardar o motivo da falha de conexão (código da Meta ou
  orientação). Antes gravava sempre o mesmo texto genérico.
- A falha de envio mostra código e subcódigo da Meta.
- A tela avisa quando a autorização do número venceu e bloqueia o envio.
- A régua sem número conectado leva à tela de conexão.

Situação em 22/12/2026: os três números da empresa estão com a conexão não
concluída e o token do número de teste venceu em 04/11/2026. Não há template
sincronizado nem autorização de contato registrada. A conexão exige o login do
titular na Meta e a leitura do QR no celular. O envio real está pendente.

## Extrato por consultor

- Gestão (`super_admin`, `admin_empresa`, `gestor`) vê todos e filtra por consultor.
- Os demais papéis veem somente as cotas em que são o consultor efetivo: o da
  cota, depois o da venda, depois o do cadastro do cliente.
- A regra é aplicada no servidor na lista, no detalhe, no PDF, na mensagem, no
  registro de envio e no Baixar todos. Cliente de outro consultor responde 404.
- O campo `escopo_visualizacao` (TODOS) não amplia o acesso nesta tela.
- O consultor precisa ter o menu Extrato de Clientes liberado em Usuários.
- As funções novas estão na migration 368. `rpc_listar_extratos_clientes`
  permanece para a versão anterior da aplicação.

## Verificação

99 testes de WhatsApp e extrato aprovados, com PostgreSQL em memória para SAIR
sem nono dígito e carteira por consultor. TypeScript e ESLint sem erros.
