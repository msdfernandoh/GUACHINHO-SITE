# Conferência do lote e dos totais em Lances e Estratégias

Em 08/12/2026, a conferência encontrou quatro estratégias de primeiro
lance da conta de Eroni sem número de cota gravado no momento da captura.
O disparo da tela consultava a carteira inteira e enfileirou três outras
cotas. As três tentativas terminaram com erro. O painel também somava
canceladas no total sem exibir seu subtotal, além de poder contar uma
estratégia vencida no número de lances ativos.

- O ERP mostra as pendências dos filtros atuais e quantas aguardam o
  número oficial. O botão conta as cotas que podem ser selecionadas para envio.
- A confirmação lista cliente, grupo e cota. A solicitação carrega os IDs
  exibidos e suas revisões. O servidor consulta novamente a carteira da
  empresa ativa e monta os lotes pela conta operacional.
- Canceladas, contempladas, estratégias inativas e vencimentos passam a
  entrar uma única vez na soma dos cards. A validade usa o calendário de Cuiabá.
- A verificação da fila de produção foi feita em modo de leitura. A validação
  do ajuste usa testes locais de classificação, elegibilidade e contagem.
