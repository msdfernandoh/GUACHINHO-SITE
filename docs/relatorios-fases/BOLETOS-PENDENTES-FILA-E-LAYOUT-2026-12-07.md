# Boletos pendentes, fila e layout (07/12/2026)

## Busca no Controle de Boletos

O botão **Buscar boletos pendentes** encaminha as cotas sem PDF da
competência atual que correspondem aos filtros do ERP. Exige cota definitiva
numerada, autorização de retirada e um robô ativo para o login da cota.
Cotas canceladas e clientes bloqueados para a automação ficam fora do lote.

O servidor valida a empresa da carteira, a rotina e a competência. O pedido
separa as cotas por robô e a fila pode receber pedidos enquanto outro já
está em andamento. Uma execução ativa que cobre os mesmos alvos pode ser
acompanhada sem criar outra. O worker confere os PDFs gravados nas duas
tabelas de boletos, inclusive arquivos registrados somente por URL, e
interrompe a solicitação se a competência tiver mudado na fila.

Enquanto a tela estiver aberta, cada cota exibe se a busca está aguardando
o Runner, se está em execução no Newcon ou se terminou com PDF, sem novo
arquivo, com falha ou cancelada. A lista é atualizada ao fim de cada
execução, inclusive quando uma parte do lote falha.

## Exibição

O controle **Mostrar cotas canceladas** vem desmarcado. A identificação
**Contemplada** aparece junto ao grupo e à cota. A tabela mostra os oito
campos lado a lado em áreas largas e organiza a linha em faixas com
rótulos em áreas estreitas. As ações do PDF ficam junto ao grupo e à cota.

## Validação

31 testes direcionados de fila, renderização, persistência e captura na base da main
passaram e os arquivos TypeScript alterados passaram na verificação de
tipos. No Chrome, o fluxo com respostas simuladas verificou a separação
por login, as cotas elegíveis e os resultados individuais. A largura foi
conferida em 320, 390, 870, 1100 e 1420 pixels, inclusive com a linha
digitável à mostra.

Alteração sem migration. A validação autenticada no Newcon e a implantação
em produção ainda estão pendentes.
