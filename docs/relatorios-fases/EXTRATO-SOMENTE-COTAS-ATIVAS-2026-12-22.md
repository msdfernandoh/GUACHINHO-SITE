# Extrato de Clientes: somente cotas ativas (22/12/2026)

## Regra

- Entram no extrato somente cotas com status `ativa` e não contempladas. Vale para
  a lista, a busca, Baixar todos, o PDF, a mensagem e o anexo da régua.
- Cliente que tem cotas ativas e contempladas continua na lista, só com as ativas.
- Lance não pago: a recusa registrada em `cota_contemplacao_recusas` devolve a cota
  ao status `ativa`. O extrato mostra na assembleia "Contemplada por lance livre ·
  lance não pago". Foi usado o mecanismo da migration 363, sem campo novo.
- Cadastro duplicado: se a mesma cota do cliente tem um registro contemplado, a cópia
  ativa também sai. Caso real: Juca Rafael Guerra, grupo 5288, cotas 1960 e 1997.
- O contador de enviados considera só os clientes do filtro.

## Joabis e Pedro

Joabis Fioroti dos Santos (1253/0652) e Pedro Henrique Angeli de Campos (1253/0654)
foram contemplados na assembleia 95, em 12/11/2026, por lance livre de 47,226%.
Não há evento de comissão. O script `supabase/maintenance/366_recusa_lance_joabis_pedro.sql`
registra a recusa e devolve as cotas a `ativa`. Pode ser desfeito em Assembleias.

## Nome do arquivo

PDF `nome-mes-ano.pdf`, por exemplo `joabis-fioroti-dos-santos-12-2026.pdf`. ZIP `clientes-12-2026.zip`.

## Correção adicional

Cota ainda sem número interrompia a geração do extrato do cliente. Agora ela aparece
sem o cálculo de distância.

## Banco

- `366_extrato_somente_cotas_ativas.sql`: recria `rpc_listar_extratos_clientes`.
- `20261129202338_whatsapp_regua_inteligente.sql`: filtro do público de extratos
  ajustado no próprio arquivo, pois as funções da régua não existiam em produção em 22/12/2026.
- Ordem: migration 366, script de manutenção e depois o deploy.

## Verificação

Leitura dos dados reais, com o retorno de Joabis e Pedro simulado em memória: de 99
clientes, 81 ficam no extrato, com 171 cotas. SQL testado em banco em memória.

## Correções de cadastro aplicadas em 22/12/2026

Script `supabase/maintenance/367_cancelar_vinicius_unificar_juca.sql`, executado em produção:

- Vinicius Politta (grupo 1563, sem número de cota): cancelado pela rotina
  `rpc_cancelar_cota_com_estorno`. As 10 previsões de comissão foram canceladas. Nada havia sido pago.
- Juca Rafael Guerra (5288, cotas 1960 e 1997): a 3ª e a 4ª comissão da cópia passaram para
  o cadastro contemplado, sem mudança de valor ou status. As cópias foram canceladas, não apagadas.

- Seis cotas cadastradas em dobro (`368_unificar_cotas_duplicadas.sql`): 5588/0742, 5588/2243,
  5588/2260, 1453/1780, 1463/1162 e 1463/1785. Ficou o cadastro com contrato Newcon. Comissões, origem do
  repasse e dois boletos de dezembro passaram para ele, sem mudança de valor. A cópia foi cancelada
  e mantém seus protocolos de lance. Em 1785 e 2243, o protocolo mais recente está na cópia.
- Joabis e Pedro Angeli: recusa registrada pelo script `366_recusa_lance_joabis_pedro.sql`.
- Migration 366 aplicada antes do deploy.

Com isso, o extrato fica com 80 clientes e 164 cotas, sem duplicidade por cliente, grupo e cota.
