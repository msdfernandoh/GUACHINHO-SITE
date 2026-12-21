# Leitura de imagem de cotas contempladas

Os logs de produção registraram respostas HTTP 503 por sobrecarga do
Gemini ao processar o envio. Uma falha ao preparar a imagem ou chamar a ação podia manter a tela em
“Lendo a imagem…”. As chamadas também não tinham tempo limite. O portal
agora encerra o indicador em caso de erro, permite reenviar o arquivo e
limita a espera pela extração a 48 segundos no navegador. Cada chamada
ao provedor tem limite de 14 segundos. Se um provedor falhar ou retornar
texto sem cotas legíveis, o servidor tenta a alternativa configurada.

Após a extração, o texto editável alimenta a prévia de cotas. A imagem
de referência tem 15 linhas, 13 da Randon e 2 da Racon. O leitor entende
`PCL`, `VALOR PARCE`, `VENC` e as administradoras em `OBS`. O teste
confere os meses com sufixos, centavos e as três cotas numeradas de mesmo
valor. Os alertas de duplicidade e a confirmação antes da inclusão
continuam disponíveis.
