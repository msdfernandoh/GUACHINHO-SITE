# Contatos dos parceiros — filtro no admin, importação no app e contatos do celular (22/12/2026)

## Objetivo

Permitir que os parceiros de negócio tragam contatos do celular de forma prática,
mantendo-os como **contatos frios** (não são leads), e dar transparência ao
parceiro quando um desses contatos entra no funil ou vira venda. O master passa
a enxergar, em **Meus contatos**, os contatos importados por cada parceiro.

## Regras de negócio

- Contato frio fica só em `contatos_usuario`. Não aparece em Leads/CRM.
- Ele só vira lead quando responde à mensagem e a equipe o direciona
  (botão **Enviar para lead** em Meus contatos).
- Se o contato direcionado foi importado por um parceiro **e o lead é novo**, o
  lead nasce com `participante_comercial_id` do parceiro e uma linha em
  `programa_indicacoes` (indicador do parceiro). Lead que já existia no CRM
  **nunca é reatribuído** (mesma regra da importação de indicações por planilha).
- O parceiro só vê, no funil, leads atribuídos à indicação dele **e** cujo
  telefone está entre os contatos que ele importou. Nada de outros leads vaza.

## Quem é "parceiro"

`participantes_comerciais` da empresa com `usuario_id`, cujo usuário tem
`usuarios.perfil = 'parceiro'` e vínculo em `empresa_usuarios` na empresa.
Equipe interna (master, SRD, consultor, visualizador) fica fora mesmo sendo
participante. Em 22/12/2026, na produção: 8 parceiros ativos com login;
nenhum contato de parceiro importado ainda; os 5.663 contatos existentes são do
master.

## Entregas

| Área | Arquivo | O que mudou |
|---|---|---|
| Lib pura | `src/lib/contatos/importacao.ts` | Parsers CSV/VCF, consolidação por telefone, conversão do Contact Picker, detecção de suporte e lotes de 500 |
| Lib servidor | `src/lib/contatos/parceiros.ts` | Lista de parceiros da empresa, indicador do participante (só leitura) e gravação compartilhada (`salvarContatosDoUsuario`, sob RLS) |
| Componente | `src/components/contatos/importar-contatos.tsx` | Botões **Trazer todos os contatos** e **Escolher contatos** (só com `navigator.contacts.select`) e **Importar CSV ou VCF**, com envio em lotes |
| Admin | `src/app/admin/contatos/{actions,page,ui}` | Filtro **Contatos de** (só master): Meus contatos · Todos os parceiros · parceiro específico; coluna **Importado por**; master pode classificar, etiquetar, descartar e direcionar contatos de parceiros; atribuição no **Enviar para lead** |
| App do parceiro | `src/app/app-indicador/contatos/*` + atalho no painel | Página **Meus contatos**: importação, seletor do celular, contadores (contatos/no funil/vendas), lista "Seus contatos no funil" e selo por contato (Contato frio · No funil · Venda) |

## Contact Picker API

Só existe no Chrome do Android (contexto seguro). Quando o navegador não
suporta (iPhone/Safari, desktop), o botão fica oculto e a tela orienta a
exportar um `.vcf` (iPhone: Contatos › Listas › Todos os Contatos › Exportar;
Android: Contatos › Gerenciar contatos › Exportar) e usar a importação por arquivo.
O próprio usuário escolhe quais contatos compartilhar.

## Multi-tenancy e segurança

- Leitura/escrita do próprio usuário continuam pelo cliente com RLS
  (`contatos_usuario_*_own`: dono = `current_usuario_id()` + vínculo ativo em
  `empresa_usuarios`). O parceiro já tem vínculo ativo, então **não houve migration**.
- Contatos de parceiros no admin usam o service role **somente** após conferir
  `ehMasterDaEmpresa` (perfil master **e** papel `admin_empresa`/`super_admin` no vínculo ativo), sempre filtrando `empresa_id` da empresa ativa e
  `usuario_id` dentro da lista de parceiros dessa empresa. `dono` inválido na
  URL volta para "Meus contatos".
- Importação enviada em lotes de 500 para respeitar o limite de 1 MB das server actions.

## Observação — régua de WhatsApp

A régua com público **Meus contatos** (`whatsapp_regua_publico`) já lê
`contatos_usuario` da empresa inteira quando não há responsável definido. Logo,
contatos frios importados por parceiros passam a entrar nesses disparos
(é o caminho para eles "responderem a mensagem"). Para restringir, defina um
responsável na régua.

## Validação

- `npx tsc --noEmit`: sem erros.
- Vitest (`src/app/admin/contatos`, `src/app/app-indicador`, `src/lib/contatos`): 8 arquivos, 19 testes passando.
- Localhost (`:3010`, sessão master, leitura da produção, nenhuma gravação):
  - Filtro lista só os 8 parceiros; "Todos os parceiros" e parceiro específico
    mostram "Contatos dos parceiros", coluna "Importado por" e 0 contatos.
  - `dono` inválido volta a "Meus contatos" (5.663).
  - Importação: arquivo com telefone inválido passou pela server action e
    retornou "Nenhum telefone válido encontrado." (sem gravação).
  - `/app-indicador/contatos` em 375 px: sem suporte, botão do celular oculto e
    orientação do VCF visível; com `navigator.contacts` simulado, o botão aparece
    e chama `select(["name","tel","email"], { multiple: true })`.
- **Não validado no navegador** (evitar gravar na produção): importação com
  contatos válidos e a atribuição do **Enviar para lead** a um parceiro. Cobertos
  por tipos e testes de código; conferir no primeiro uso real.

## Pendências / próximos passos

- Leads criados por outros caminhos (formulário, CRM manual) com telefone de
  contato de parceiro **não** são atribuídos automaticamente — por decisão, só o
  direcionamento explícito atribui.

## Complemento — visão do master, "trazer todos" e testes corrigidos

### Produtividade e app como visualizador

- **Meus contatos** mostra ao master o painel **Consultores e parceiros**, com
  **Produtividade e comissões** e **Ver app** em cada pessoa.
- `/admin/contatos/consultores/[participante]`: leads, funil, conversão, vendas
  (regra oficial `carregarResumoVendasMes`) e comissões previstas, pagas e a
  receber, por mês e no total.
- `/app-indicador?visualizar=<participante>` abre painel, comissões e contatos da
  pessoa em **somente leitura**. A sessão não muda; o servidor exige
  `ehMasterDaEmpresa` e que a pessoa seja da equipe ativa da empresa. Botões que
  gravam somem, e `resolveIndicadorAppSession` não faz o reparo de cadastro.
- Pessoas inativas têm produtividade, mas não têm visualização do app.

### Trazer todos os contatos

Nenhum site consegue ler a agenda inteira sem a pessoa confirmar na tela do
navegador (Contact Picker API), e a caixa de selecionar todos depende da versão
do Chrome. **Trazer todos os contatos** orienta a exportar a agenda em um só
arquivo; **Escolher contatos** abre a agenda para seleção.

### Correções

- `updateContactAction` passou a aceitar só os campos do contato.
- Quatro testes de contrato estavam defasados (o código havia mudado em
  publicações anteriores): filtro "Todos os meses" em Vendas, parcela de nova
  cota na formalização, migration atual dos menus do ERP e menu com
  Contempladas/Eventos no site parceiro. Só os testes mudaram.

### Validação do complemento

- Páginas reais renderizadas para as 13 pessoas da equipe com dados de produção,
  em leitura, com escritas bloqueadas: nenhuma escrita tentada.
- Navegador (localhost, login do master, sem gravar): painel de consultores,
  produtividade, visualizador, contatos em 375px com o seletor simulado e a
  opção de CPF como senha.
- `raconsinop.com.br` é site parceiro da empresa Gauchinho (mesmos usuários e
  dados). As páginas foram renderizadas nesse contexto, com marca, tema e links
  corretos; botões e avisos claros demais no tema Racon foram corrigidos.
- Não testado: seletor em aparelho Android real.

### Acesso da equipe ao app com CPF

- O login do app já aceita CPF para qualquer participante ativo com usuário e
  vínculo ativos, inclusive equipe interna e master, com a senha do sistema.
- Em **Senha e acesso ao app**, o gestor pode marcar **Usar o CPF como senha do
  primeiro acesso**. A pessoa entra com CPF e CPF e é obrigada a criar a própria
  senha (`exige_troca_senha`), pois a credencial também abre o ERP.
- Contas `admin_empresa`/`super_admin` ou de outra empresa não aceitam essa
  opção, nem quando pedida pelo superadmin: usam CPF e a senha atual.
- Sem e-mail no cadastro, o login recebe a identidade técnica
  `cpf-<cpf>@parceiro.gauchinho.local`; a senha é redefinida pelo gestor.
- Nenhum acesso foi criado ou alterado em produção nesta entrega.
