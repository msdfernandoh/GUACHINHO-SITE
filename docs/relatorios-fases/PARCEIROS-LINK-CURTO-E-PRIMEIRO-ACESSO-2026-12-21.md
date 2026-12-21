# Link curto e primeiro acesso de parceiros

## Captação

O botão **Gerar link curto** usa o código já atribuído ao indicador pela
migration 244. O endereço mantém o domínio em uso e pode ser copiado para as
redes sociais. O proxy preserva `/i/[codigo]` no domínio parceiro. O formulário
aceita **Conheço pelas redes sociais** como relação com o indicador.

O formulário resolve o código pela empresa do host. O lead é gravado pelo
fluxo de deduplicação por telefone e a atribuição fica em `programa_indicacoes`.
O painel lista as indicações vinculadas ao parceiro e o CRM usa o nome
registrado nesse mesmo vínculo. Na formalização, o fluxo de comissões continua
a usar o participante da indicação e sua regra comercial. A atualização de uma
indicação existente exige que permaneça pendente, sem venda e com o mesmo titular.

## Primeiro acesso

Ao concluir o cadastro público, o parceiro define uma senha no pop-up. Depois
da criação da conta e dos vínculos comerciais, o Supabase Auth abre a sessão no
domínio do cadastro e o navegador entra em `/app-indicador`. Se a abertura da
sessão falhar após a gravação, a conta pode entrar com CPF e a senha definida.

Parceiros e consultores com conta confirmam com a credencial atual antes de
atualizar o cadastro ou habilitar o painel. Fichas de consultor sem conta
vinculada são habilitadas pelo gestor. O acesso usa CPF e senha, preservando as
senhas existentes e dispensa coletar data de nascimento para autenticação.
O botão **Mudar senha** permite escolher outra pelo painel. **Esqueci minha
senha** usa o e-mail vinculado à conta e o retorno identifica explicitamente
a Área do Parceiro. Se o link estiver inválido, a resposta volta ao login
do parceiro para solicitar nova recuperação.

## Escopo da entrega

Validação com TypeScript, ESLint e testes focados em parceiros, CRM, sessão,
recuperação de senha e domínio. A implantação usa as tabelas existentes.
O envio real de e-mail e a entrada com uma conta nos dois domínios públicos
continuam sujeitos à homologação em produção.
