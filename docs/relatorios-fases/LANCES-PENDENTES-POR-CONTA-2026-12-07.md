# Execução de lances pendentes pelo ERP (07/12/2026)

A consulta confirmou robôs ativos de Fernando e Eroni na empresa
Gauchinho. O painel do ERP exibia apenas o primeiro robô retornado.
Robôs e Automações agora lista as contas e permite enfileirar os pendentes
de cada uma. Lances e Estratégias oferece três atalhos para a carteira
operacional, separados pelo login da cota. O admin usa a mesma regra
quando seleciona Executar lances pendentes.

Pendentes inclui primeiro lance, alteração efetiva de percentual,
valor, modalidade ativa ou embutido, e oferta vencida. Comentários e
alterações revertidas não geram nova oferta. Uma mesma cota alterada e
vencida entra uma vez. O worker reconfirma elegibilidade e revisão;
comprovantes existentes com os mesmos parâmetros continuam sendo
reaproveitados pelas regras de conciliação.

Salvar estratégia não cria execução imediatamente. O runner pode iniciar
rotinas nos horários configurados. Os robôs consultados usam a agenda
legada de 04h e 20h no horário de Cuiabá, sujeita às regras da fila e à
disponibilidade do runner. Os horários e o escopo das execuções já
agendadas não foram alterados.

Passaram 37 testes direcionados de escopo, retomada, fila e agendamento,
além da conferência de tipos. A regra foi aplicada ao código do runner
local para as próximas execuções. Nenhuma oferta foi enviada ao Newcon
durante a validação. Sem migration.
