# Datas de sorteio e assembleia no Extrato de Clientes (07/12/2026)

A consulta em produção mostrou que o grupo 1453 tem resultados do Newcon
em 14/09, 15/10 e 12/11, enquanto as pedras da Loteria Federal foram
registradas em 12/09 (1028), 14/10 (637) e 11/11 (2376). O extrato juntava
essas fontes pela data exata e exibia seis linhas para as três assembleias.
A assembleia de 13/08 não tem pedra correspondente nas fontes consultadas.

O extrato agora associa os registros pelo número e, na falta dele, pela data.
Quando ambas as datas diferem e o número da pedra está ausente, a associação
exige um único par no mês e sorteio até sete dias antes da assembleia. A linha
consolidada usa a data oficial do Newcon. Em caso de ambiguidade os registros
são preservados. A alteração é de leitura e dispensa migration.
