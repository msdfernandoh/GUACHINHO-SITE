# Primeira assembleia no histórico do Extrato de Clientes (07/12/2026)

A consulta em produção encontrou registros coletivos da Loteria Federal em
`erp_assembleias_grupo` anteriores à estreia dos grupos 1553, 1563 e 5618.
O extrato unia essas pedras aos resultados do Newcon e só levava em conta a
adesão da cota e o intervalo selecionado. Assim, pedras avulsas de antes
da primeira assembleia entravam no histórico.

A leitura passou a considerar `grupos_consorcio.data_primeira_assembleia`
como limite para resultados e pedras. Uma pedra de data anterior entra
somente se for conciliada com a data de uma assembleia dentro do intervalo.
Grupos sem data cadastrada continuam usando o intervalo anterior.

O cadastro da Gauchinho registra 10/11/2026 como primeira assembleia do
1553 e 5618 e 10/12/2026 para o 1563. O resultado da assembleia 1 do 1553
está em 12/11 no Newcon e continua sendo apresentado com a data da fonte.
O 1563 ainda não tem resultado de assembleia no período consultado.
Os dados originais foram preservados e não há migration.
