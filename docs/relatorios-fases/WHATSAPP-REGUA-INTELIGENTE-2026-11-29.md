# Régua de disparo WhatsApp no ERP

**29/11/2026 · Implementação local**

## Referência e integração

O SISTEMADK foi consultado em leitura. A régua do DK separa público, instância
de envio, catálogo Meta, agenda e etapas. Também interrompe a sequência
quando o destinatário responde. O ERP Gauchinho adota esse fluxo com
as origens, cadastros, permissões, arquivos e credenciais da empresa ativa.

| Origem | Seleção | Envio |
| --- | --- | --- |
| Leads | Consultor responsável, etapa do CRM e origem | Sequência de templates e resposta opcional com imagem ou vídeo |
| Meus contatos | Consultor que mantém a carteira de contatos | Sequência de templates e resposta opcional com imagem ou vídeo |
| Vendas e Cotas | Consultor operacional da cota, venda ou cadastro do cliente | Template com o PDF do boleto baixado da competência |
| Extrato de Clientes | Consultor operacional de uma cota da carteira | Template com o PDF do ERP, consolidado por cliente |
| Contemplações | Consultor operacional da cota, venda ou cadastro do cliente | Template com imagem PNG gerada para a cota contemplada após a ativação |

Todas as origens aceitam todos os consultores elegíveis da empresa ou um
consultor selecionado. A instância é definida em cada régua. Templates são
sincronizados por conta Meta e o modelo é revalidado antes de enviar.

## Operação

- **ERP → WhatsApp → Contas e instâncias** abre a conexão e o histórico
  disponíveis no ERP. **Templates** sincroniza e exibe o catálogo da conta
  da instância. **Régua de disparo** oferece rascunho, prévia de público,
  ativação, pausa, retomada, arquivamento e consulta da fila.
- Nas réguas mensais, o dia configurado abre os envios da competência.
  Boletos precisam estar baixados, com arquivo vinculado à cota. O extrato
  usa o PDF do ERP e histórico de 12 meses. A imagem de contemplação usa
  cliente, grupo, cota e crédito registrados no ERP.
- A autorização é registrada por número e finalidade comercial ou de
  serviço. Pedidos de saída podem ser registrados pela gestão ou pela
  mensagem de texto SAIR. Resposta automática com mídia comercial usa
  uma imagem JPG/PNG ou vídeo MP4 de até 4 MB por régua. A confirmação
  de resposta e a janela de 24 horas são revalidadas antes do envio.
- O cron usa o segredo do ERP e a janela de Cuiabá. Cada reserva grava
  o histórico canônico. A fila evita duplicação por telefone nas réguas
  comerciais e por cota/cliente e competência nas réguas de serviço.
  Em resultado incerto, a operação exige conferência do histórico antes
  de nova tentativa.

## Verificação e publicação

Passaram 71 testes direcionados na base da main, incluindo geração do PNG de contemplação e PostgreSQL em memória para
isolamento por empresa, autorização, descadastro, reserva e deduplicação
entre duas réguas de boleto.

A integração com a main preserva a tela de criação de templates e a fila
de campanhas existente. A migration nova corrige a restrição do nome
do template para validar os 512 caracteres separadamente do padrão.

A aplicação das migrations e a publicação permanecem pendentes. Em
ambiente com a estrutura base instalada, aplique a migration dos extratos
se estiver pendente, a do atendimento de 27/11 e a da régua de 29/11.
A homologação requer uma conta Meta conectada e modelos aprovados, com
cabeçalho DOCUMENT para boletos e extratos e IMAGE para contemplações.
