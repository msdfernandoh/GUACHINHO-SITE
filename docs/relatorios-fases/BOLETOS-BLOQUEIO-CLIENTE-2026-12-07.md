# Visibilidade do bloqueio de boletos por cliente (07/12/2026)

O diagnóstico das sete cotas do grupo 5088 da SUMPES AGRO SEARCH LTDA encontrou
o cadastro com retirada autorizada e bloqueio do robô de boletos ao mesmo tempo.
O bloqueio prevalecia no worker. Uma execução direcionada terminou com zero cotas
e as buscas anteriores consultadas haviam sido substituídas por reexecuções forçadas.

O Controle de Boletos passou a indicar o bloqueio na linha e a mostrar quantas
cotas sem PDF dos filtros atuais foram excluídas por essa configuração. A regra de
elegibilidade e o comportamento de outros clientes são preservados.

Com autorização do titular, foi retirado o bloqueio de boletos do cadastro da
SUMPES e criada uma execução para as sete cotas sem PDF da competência dezembro.
O ajuste de interface é independente da autorização operacional e não exige
migration.
