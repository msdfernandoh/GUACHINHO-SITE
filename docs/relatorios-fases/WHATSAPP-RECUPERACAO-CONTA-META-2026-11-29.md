# WhatsApp — recuperação da conta após autorização da Meta

Em 29/11/2026, a instância Fernando recebeu o código do Embedded Signup,
mas o navegador não entregou o evento com o ID da conta. O código anterior
encerrava a tentativa no navegador antes de chamar o servidor.

O servidor do domínio central usa o link assinado e o código recebido
para recuperar a conta pelo endpoint oficial debug_token. Ele confere
o app emissor, consulta apenas as contas autorizadas para o gerenciamento
de WhatsApp e exige uma única correspondência com o número da instância.
A assinatura do webhook e a gravação do vínculo vêm depois dessa validação.

Passaram 28 testes de cliente, rota e segurança, incluindo a recuperação
sem evento de conta e a recusa de um token emitido para outro app.
A validação da autorização real depende de uma nova tentativa interativa.
A correção não exige migração de banco.
