# Importação de cartas contempladas

Em 21/12/2026, a tela do master em `/admin/cartas-contempladas/importar`
passou a oferecer **Ajustar mensagem** para limpar a formatação e editar
o texto, e **Conferir tabela** para montar a prévia. O exemplo da Racon tem
sete ofertas, quatro de imóveis e três de veículos. A prévia apresenta
crédito, entrada original e com margem, prazo, parcela, saldo, taxa de
transferência e vencimento. Sem ano na mensagem, o vencimento usa a
próxima ocorrência do dia e mês.

Os seletores de origem aceitam valores de campos rotulados na mensagem
e de colunas copiadas de uma planilha com tabulação, ponto e vírgula
ou barra vertical. A tabela pode ser colada com ou sem cabeçalho. O
servidor usa o mesmo leitor da prévia, confere as administradoras ativas
e exige tipo, administradora, crédito e entrada para todo o lote.

O padrão de publicação é incluir novas cartas. O master pode escolher
inativar as cartas anteriores das mesmas combinações de administradora
e tipo de bem presentes no lote. A importação usa as margens SPL de imóvel
e veículo, mantém a conferência de repetidas e grava em `cartas_contempladas`.

## Portal de Contempladas

Em `/contempladas/importar`, **Ajustar mensagem** limpa a marcação do
WhatsApp antes da conferência. O leitor reconhece as sete ofertas da Racon,
incluindo prazo e parcela juntos, taxa de transferência e mês de vencimento.

Em `/contempladas/painel`, o master encontra **Remover todas as cotas**
na linha do parceiro em Usuários. A operação retira cotas disponíveis e
reservadas e cancela as reservas em aberto dessas ofertas. O botão
**Inativar** executa a mesma retirada ao desativar o acesso do parceiro.
Cotas vendidas, propostas, comprovantes e histórico de comissões são
preservados. Reativar a conta libera o acesso e mantém as cotas arquivadas.

A migration 364 limita a operação à empresa e ao proprietário das cotas.
A remoção em lote e o cancelamento das reservas são transacionais. O RPC
é restrito ao serviço do servidor, e a ação exige o papel de dono do portal.
A migration não faz carga de ofertas nem altera cadastros existentes ao
ser instalada.

A regressão confere os valores da mensagem da Racon no admin e no portal,
a leitura após o ajuste da formatação e o mapeamento manual com e sem
cabeçalho.
