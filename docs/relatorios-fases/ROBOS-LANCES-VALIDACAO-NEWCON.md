# Validação de ofertas no Newcon

O Newcon emitiu comprovante de lance livre em uma etapa preparada para o
segundo fixo da cota 1533/0042. O robô agora verifica se a modalidade permaneceu
selecionada antes de confirmar. A validação posterior do comprovante continua
exigindo correspondência de cota, modalidade, percentual e protocolo.

O robô verifica o limite individual do lance livre antes da oferta e mantém
o percentual registrado na estratégia. As cotas 1193/0810 e 1203/0564
estavam acima dos limites vistos no Newcon. A cota 1193/0810 também tinha
fixo configurado sem essa modalidade disponível no portal.

Quando o lance livre coincide com um teto do Newcon inferior a 25%, o
embutido pode igualar esse percentual até a quarta casa decimal, desde
que o limite do grupo e a estratégia permitam.

O aviso exibido no Portal Consórcio é fechado por seu controle visível antes
da navegação. Se o card Newcon não aparecer, a execução informa a etapa da
falha.

A execução direcionada da cota **1193/0810** confirmou lance livre e
embutido de **22,2240%** no Newcon. O ERP gravou o protocolo **5893460** e
vinculou o comprovante. A execução terminou com sucesso e incluiu somente
essa cota. Os 23 testes direcionados passaram.
