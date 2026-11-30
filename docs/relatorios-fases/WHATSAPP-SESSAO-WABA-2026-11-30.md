# Captura da conta WhatsApp após autorização

O SDK da Meta entrega o código OAuth e os dados da sessão em callbacks distintos. O ERP pode aguardar por até 2,5 segundos quando o código chega primeiro. A interface aceita eventos de domínios HTTPS oficiais do Facebook e valida os IDs antes do envio. A Graph API continua confirmando a correspondência exata do número antes de gravar a conexão. Se o evento não chegar, o servidor usa a busca pelas contas autorizadas no token.
