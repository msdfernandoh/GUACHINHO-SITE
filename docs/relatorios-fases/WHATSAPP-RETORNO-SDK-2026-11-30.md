# Meta Embedded Signup — retorno do SDK

O diálogo de login gera um endereço de retorno do SDK por tentativa. Quando o endereço está disponível, o ERP reutiliza o valor exato na troca OAuth, com origem SaaS e caminho da Meta validados pelo servidor. O código e o segredo são enviados no corpo da chamada à Graph API. O fluxo de autorização e o vínculo entre tentativa e instância continuam sob controle do ERP. Falha observada em produção: 100/36008, referência AZKrcDjEcCfCAZAhRWDI2cM. A aceitação pela Meta depende de uma nova autorização real.
