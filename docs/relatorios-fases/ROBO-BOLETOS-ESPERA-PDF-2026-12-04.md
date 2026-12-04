# Robô de boletos — espera pelo PDF do Newcon

Na execução de 04/12/2026, cinco cobranças chegaram à tela de emissão, mas o PDF não foi capturado dentro da janela anterior de 30 segundos. A recuperação de 5388/1728 com a espera ampliada capturou a resposta PDF e confirmou o vínculo em Vendas e Cotas.

A janela de captura passa a 75 segundos após o clique em Emitir Cobrança e termina assim que chega o primeiro PDF válido. O robô continua exigindo os dados do boleto antes de armazená-lo. O teto de espera é informado no erro e os ouvintes de cada emissão são removidos antes de avançar à próxima cota.

A investigação confirmou que a espera isolada não resolvia as cotas restantes. O Newcon devolvia o PDF na rota de impressão, mas a resposta podia ficar indisponível através do visualizador. O robô agora espera o processamento da seleção e lê a resposta de impressão antes de repassá-la ao visualizador. A alternativa de leitura usa a impressão já criada pela sessão autenticada, sem repetir o clique de emissão.
