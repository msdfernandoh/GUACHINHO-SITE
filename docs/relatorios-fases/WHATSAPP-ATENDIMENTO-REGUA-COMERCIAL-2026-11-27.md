# Atendimento WhatsApp e régua comercial · 27/11/2026

## Diagnóstico inicial

O destino já possui Cloud API oficial, instâncias por empresa, webhook
assinado, mensagens, catálogo de modelos, descadastros e campanhas. A
inspeção do projeto vinculado confirmou os objetos de produção, os campos
comerciais dos leads e o acesso interno às funções de reserva e atualização
de status. As tabelas do rascunho de atendimento ainda não estavam no banco.

Origem e destino continham alterações locais. O código do DK foi consultado
para adaptar elegibilidade comercial, horários, variáveis e transcrição
do resumo. As rotinas de cobrança e os cadastros da origem ficaram fora
da integração. A migração preliminar e os arquivos no diretório de
operação foram conferidos antes de receberem novas referências.

## Implementação local

- Consulta de conversas e histórico com autorização da empresa, instância,
  responsável, fila e escopo CRM quando há lead vinculado. A conversa pode
  ser encerrada e reaberta, com controle de concorrência.
- Nota interna separada do canal de envio. Resumo manual da última semana
  usa o provedor configurado no ERP, com redução de dados na transcrição.
- Envio manual usa a reserva canônica e revalida janela de 24 horas,
  descadastro, modelo da instância e limites. Anexos de saída de até 750 KB
  recebem vínculo de propriedade por empresa, instância, conversa e autor.
- O webhook conserva o identificador dos anexos recebidos. A consulta
  autenticada baixa o arquivo pela Meta sem devolver credenciais ao navegador.
  Mensagens antigas sem identificador registrado continuam sem anexo disponível.
- Cadastro atômico de rascunho com etapas comerciais e modelos aprovados
  da instância. A gravação usa `empresa_usuarios` e o ID de negócio.

## Validação e pendências

Passaram 35 testes direcionados de regras, segurança, rotas e cliente WhatsApp.
Em banco em memória, a migração indexou uma conversa legada, criou um
rascunho com etapa, recusou uma gravação em outra empresa e confirmou
o RLS nas quatro tabelas verificadas. A validação integral das rotas com
sessões e dados fictícios, a homologação de mídia com a Meta, a gestão operacional
de filas, a inscrição autorizada e o processamento agendado da régua
seguem pendentes. O texto recebido termina no meio da última instrução
sobre a reserva de envios. Foi solicitado o trecho restante e a regra de
entrada dos leads nos envios automáticos.

Nenhuma migração foi aplicada em produção. Nenhum envio real ou publicação
foi realizado. Esta fase local ainda está em implementação.
