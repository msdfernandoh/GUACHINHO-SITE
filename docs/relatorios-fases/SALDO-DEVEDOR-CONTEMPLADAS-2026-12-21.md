# Saldo devedor das cotas contempladas

Quando o arquivo, a imagem ou a mensagem deixa o saldo em branco ou
zerado, a prévia e a gravação do lote usam o número de parcelas vezes
o valor da parcela, arredondado a centavos. O saldo positivo informado
é usado como consta na fonte. O cálculo precisa de prazo e parcela válidos.

Na leitura do catálogo, a mesma regra corrige a apresentação das cotas
que já estavam cadastradas com zero, sem regravar o histórico. Na captura
de referência, CT-533FEC passa a exibir R$ 644.480,00 e CT-9B2D1F,
R$ 772.647,00. O saldo informado de R$ 886.000,00 da CT-070D20 é
preservado. A mudança não exige migration.
