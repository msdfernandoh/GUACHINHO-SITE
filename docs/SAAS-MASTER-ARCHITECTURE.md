# ARQUITETURA MASTER SAAS MULTIEMPRESA — GAUCHINHO SITE

### Contatos dos parceiros e importação pelo celular (22/12/2026)

Parceiros de negócio (participante com login e `usuarios.perfil = 'parceiro'`)
importam contatos frios no app (`/app-indicador/contatos`) por CSV/VCF ou pelo
botões **Trazer todos os contatos** e **Escolher contatos** (Contact Picker API, só Chrome do
Android; nos demais, orientação para exportar `.vcf`). Os contatos ficam em
`contatos_usuario` com o `usuario_id` do parceiro e não são leads. No admin,
**Meus contatos** ganhou o filtro **Contatos de** (só master): meus, todos os
parceiros ou um parceiro. No **Enviar para lead**, se o contato é de parceiro e
o lead é novo, o lead nasce com `participante_comercial_id` e indicação do
parceiro; lead existente não é reatribuído. O parceiro acompanha etapa e venda
só desses leads. O master da empresa também abre a produtividade e as comissões
de cada consultor ou parceiro (`/admin/contatos/consultores/[id]`) e o app deles em
somente leitura (`/app-indicador?visualizar=<participante>`), sem trocar de sessão.
Sem migration. Veja o
[relatório](relatorios-fases/CONTATOS-PARCEIROS-IMPORTACAO-CELULAR-2026-12-22.md).

### Régua de WhatsApp ativada e extrato por consultor (22/12/2026)

As tabelas do atendimento e da régua estão em produção. Celulares brasileiros são
guardados sempre com o nono dígito (`whatsapp_numero_canonico`). No Extrato de
Clientes, a gestão filtra por consultor e os demais papéis veem somente a própria
carteira, com a regra aplicada no servidor. A conexão dos números na Meta e o envio
real seguem pendentes. Relatório em
[Régua ativada e extrato por consultor](relatorios-fases/WHATSAPP-REGUA-ATIVACAO-E-EXTRATO-POR-CONSULTOR-2026-12-22.md).

### Extrato de Clientes somente com cotas ativas (22/12/2026)

Contempladas e canceladas não entram no extrato. Lance não pago volta a `ativa`
pela recusa de contemplação e mantém o registro na assembleia. A migration 366
aplica a regra na lista. O PDF é salvo como `nome-mes-ano.pdf`.
Relatório em [Extrato somente com cotas ativas](relatorios-fases/EXTRATO-SOMENTE-COTAS-ATIVAS-2026-12-22.md).

### Origens de cotas contempladas por empresa (21/12/2026)

Em `/contempladas/importar`, a gerência cadastra origens por nome e sigla
e escolhe a origem do envio. A migration 365 vincula a sigla à cota e ao
lote na empresa ativa. O painel interno mostra nome e sigla e filtra
as cotas por origem. Revisões de lista respeitam a origem selecionada.
Relatório em [Origens de cotas contempladas](relatorios-fases/ORIGENS-COTAS-CONTEMPLADAS-2026-12-21.md).

### Saldo devedor ausente no Portal de Contempladas (21/12/2026)

A importação e a leitura do catálogo do portal calculam o saldo devedor
ausente ou zerado multiplicando o prazo pelo valor da parcela, com
arredondamento em centavos. O saldo positivo informado tem prioridade.
Relatório em [Saldo devedor das contempladas](relatorios-fases/SALDO-DEVEDOR-CONTEMPLADAS-2026-12-21.md).

### Leitura de fotos e prévia de cotas (21/12/2026)

Em `/contempladas/importar`, a leitura de imagens tem tempo limite no
navegador e em cada serviço de visão. Após a extração, o portal preenche
o texto editável e abre a prévia para conferência. O importador reconhece
as colunas abreviadas das tabelas de veículos da Randon e Racon.
Relatório em [Leitura de imagem de cotas](relatorios-fases/LEITURA-IMAGEM-COTAS-2026-12-21.md).

### Importação e inativação de cotas do Portal de Contempladas (21/12/2026)

O painel Master de importação permite ajustar a mensagem, conferir a prévia
e mapear campos ou colunas. O Portal de Contempladas reconhece o lote da
Racon com prazo e parcela na mesma linha. Em `/contempladas/painel`, o master
pode remover as ofertas de um parceiro pelo cadastro em Usuários. Inativar
o parceiro também retira as cotas disponíveis e reservadas e encerra suas
reservas em aberto na mesma transação. As vendas e seus vínculos continuam
no histórico. A migration 364 aplica as regras por empresa e proprietário.
Relatório em [Importação e cotas por parceiro](relatorios-fases/IMPORTACAO-CARTAS-CONTEMPLADAS-2026-12-21.md).

### Link de indicação e primeiro acesso do parceiro (21/12/2026)

A Área do Parceiro oferece **Gerar link curto** com o código permanente do
indicador e o domínio em uso. A rota `/i/[codigo]` abre o formulário público
também nos sites parceiros. O painel e o CRM leem o vínculo em
`programa_indicacoes`, usado na formalização para identificar o beneficiário da
comissão. O cadastro público permite definir senha e abre a sessão no mesmo
domínio. Contas já vinculadas confirmam com a senha atual. Relatório em
[Link de indicação e primeiro acesso](relatorios-fases/PARCEIROS-LINK-CURTO-E-PRIMEIRO-ACESSO-2026-12-21.md).

### Resultado mensal entre os sócios (21/12/2026)

A seção Olhar mês a mês do Fechamento dos Sócios ganhou a aba Fechamento da
empresa. Despesas por categoria continua como aba inicial. A tabela tem uma
linha por mês do corte aberto e uma coluna por sócio. O resultado desconta
das entradas as saídas sem impostos, com rateio pelo quadro societário.
Guias marcadas baixam da reserva fiscal. Os pagamentos identificados como
impostos aparecem na tabela para conferência. Despesas pessoais e reembolsos permanecem no acerto dos sócios. Relatório em
[Resultado mensal entre os sócios](relatorios-fases/RESULTADO-MENSAL-SOCIOS-2026-12-21.md).

### Escopo do robô de contemplações

O robô coleta resultados de todo grupo à venda, com cota de cliente ou com
histórico já coletado. `visivel_franquia` controla somente a venda no ERP e não
interrompe a coleta de assembleias.
[Relatório da correção](relatorios-fases/ROBO-CONTEMPLACOES-ESCOPO-GRUPOS-2026-12-16.md).

### Extrato de Clientes desde a adesão e download em lote

O extrato apresenta por padrão todas as assembleias desde a adesão. A
distância usa a cota sorteada de `grupo_assembleias_resultados`, a mesma fonte da
aba Resultados e contemplações. A pedra manual não entra no extrato.
**Baixar todos** reúne em ZIP os PDFs dos clientes do filtro.
[Relatório da correção](relatorios-fases/EXTRATO-HISTORICO-COMPLETO-E-ZIP-2026-12-16.md).

### Fonte dos cards de Vendas e Cotas

Os valores dos cinco cards são dimensionados pela largura de cada card.
A grade se adapta ao espaço disponível, e os valores preservam a formatação
em reais. [Relatório do ajuste](relatorios-fases/VENDAS-CARDS-RESPONSIVOS-2026-12-08.md).

### Teto de lance livre por cota

O formulário usa o teto lido no Newcon para a cota até a data da assembleia.
O percentual histórico do grupo é apresentado como referência. Veja o
[relatório do teto por cota](relatorios-fases/LANCES-TETO-NEWCON-POR-COTA.md).

### Validação de modalidade e limite no robô de lances

O robô confere a modalidade selecionada no formulário Newcon antes de confirmar
a oferta. O limite de lance livre é lido da cota e uma oferta acima dele exige
revisão da estratégia. A navegação fecha o aviso do portal pelo controle visível.
[Relatório da correção](relatorios-fases/ROBOS-LANCES-VALIDACAO-NEWCON.md).

### Filtro A Executar e total de cotas em Lances e Estratégias

**A Executar** mostra a quantidade de cotas prontas para envio nos filtros
ativos. O filtro de situação, os cards e a fila respeitam o status canônico,
inclusive quando a flag de contemplação diverge da situação da estratégia.
O card **Canceladas** integra a soma do total da carteira.
[Relatório do ajuste](relatorios-fases/LANCES-FILTRO-A-EXECUTAR-2026-12-08.md).

### Lista de lances pendentes no ERP

A lista permite conferir a carteira antes de confirmar uma oferta. O painel
indica as cotas que aguardam número oficial. O filtro **A Executar** aplica
à tabela a lista que o operador pode enviar.
[Relatório da lista](relatorios-fases/LANCES-LISTA-PENDENTES-ERP.md).

### Conferência do lote e dos totais em Lances e Estratégias (08/12/2026)

A tela conta pendências nos filtros atuais e identifica as cotas que
aguardam número oficial. Antes de enviar, o operador confere os titulares
e as cotas. O servidor revalida os IDs, as revisões e as contas operacionais
do lote antes de gravar a fila. Os cards classificam cada cota em um único
estado, incluindo canceladas e estratégias inativas. A validade é calculada
pela data de Cuiabá. Veja o [relatório de validação](relatorios-fases/LANCES-CONFERENCIA-LOTE-E-TOTAIS-2026-12-08.md).

### Disparo manual dos lances revisados no ERP (07/12/2026)

As contas operacionais de lances da Gauchinho e da Racon Sinop estão
configuradas com agenda manual. O lote do ERP reúne primeiros lances e
alterações reais de oferta. O vencimento isolado continua visível como
informação para revisão e não dispara oferta. Relatório em
`docs/relatorios-fases/LANCES-DISPARO-MANUAL-2026-12-07.md`.

### Execução de lances pendentes pelo ERP (07/12/2026)

Robôs e Automações lista todas as configurações de lances da empresa,
incluindo Fernando e Eroni. Lances e Estratégias oferece lotes de primeiros
lances, alterações de oferta e pendências (primeiros, alterados e vencidos).
O worker revalida a conta, a situação da cota e a revisão antes da oferta.
Salvar a estratégia continua separado do disparo e do agendamento. Relatório
em `docs/relatorios-fases/LANCES-PENDENTES-POR-CONTA-2026-12-07.md`.

### Fichas arquivadas do repasse em Lances e Estratégias (07/12/2026)

Lances omite o cadastro mínimo de repasse arquivado quando há uma única ficha
ativa confirmada pelo Newcon para a mesma empresa, administradora, cliente,
código de grupo e número de cota. O filtro também cobre vínculo legado
inconsistente com o catálogo. Relatório em
`docs/relatorios-fases/LANCES-COTA-1453-2018-2026-12-07.md`.

### Fichas duplicadas e marcação em Lances e Estratégias (07/12/2026)

Lances exibe a ficha sincronizada quando uma cópia da importação legada,
ativa e sem histórico de lance, corresponde à mesma cota, cliente,
grupo e administradora. A marcação usa a data e modalidade do resultado
oficial da versão da cota. A linha exibe erros de gravação. Relatório em
`docs/relatorios-fases/LANCES-CONTEMPLACAO-FICHAS-LEGADAS-2026-12-07.md`.

### Cotas sorteadas no Extrato de Clientes (07/12/2026)

O extrato usa o carregador de resultados verificados de Assembleias e Pedras
e mostra as cotas sorteadas ativas e canceladas na linha da assembleia. A
pedra do grupo serve ao cálculo de distância e proximidade. Relatório em
`docs/relatorios-fases/EXTRATO-RESULTADOS-SORTEIO-2026-12-07.md`.

### Primeira assembleia no histórico do Extrato de Clientes (07/12/2026)

O histórico do extrato usa a primeira assembleia cadastrada do grupo como
limite para resultados Newcon e pedras do ERP. Uma pedra apurada antes
do limite só entra quando associada a uma assembleia válida. Relatório em
`docs/relatorios-fases/EXTRATO-PRIMEIRA-ASSEMBLEIA-2026-12-07.md`.

### Datas de sorteio e assembleia no Extrato de Clientes (07/12/2026)

O extrato vincula a pedra ao resultado pela numeração da assembleia ou pela
data. Sem número e com datas diferentes, a associação exige um único par no
mês e sorteio nos sete dias anteriores à assembleia. A linha consolidada
mostra a data do Newcon. Relatório em
`docs/relatorios-fases/EXTRATO-ASSEMBLEIAS-E-PEDRAS-2026-12-07.md`.

### Visibilidade do bloqueio de boletos por cliente (07/12/2026)

O Controle de Boletos identifica cotas sem PDF que ficaram fora da busca por
bloqueio no cadastro do cliente. A linha exibe o bloqueio mesmo quando a retirada
está autorizada, pois o worker aplica as duas condições. Relatório em
`docs/relatorios-fases/BOLETOS-BLOQUEIO-CLIENTE-2026-12-07.md`.

### Busca de boletos pendentes e tabela responsiva (07/12/2026)

O Controle de Boletos abre na competência corrente de Cuiabá. A busca em
lote respeita os filtros da aba, usa o robô de cada login e encaminha
somente cotas autorizadas sem PDF. A fila mantém as execuções ativas e
informa o andamento e o resultado por cota. O worker confere de novo a
competência e a existência do PDF. Cotas canceladas ficam ocultas por
padrão e as contempladas têm etiqueta própria. As linhas preservam os
oito campos e se reorganizam conforme a largura da área disponível.
Relatório em
`docs/relatorios-fases/BOLETOS-PENDENTES-FILA-E-LAYOUT-2026-12-07.md`.

### Cobrança de múltiplas pendências no robô de boletos (07/12/2026)

Na tela de Boleto Avulso do Newcon, o robô usa **Selecionar Todas** antes de
emitir a cobrança quando a cota tem mais de uma pendência selecionável.
Quando há uma única pendência selecionável, aplica a regra da parcela da
competência. Validação local em navegador com uma tela simulada do grupo
5588, cota 2528. Relatório em
`docs/relatorios-fases/BOLETOS-SELECAO-TODAS-PENDENCIAS-2026-12-07.md`.

### WhatsApp: vínculo com a instância selecionada (29/11/2026)

A troca de instância fecha a janela anterior. Cada tentativa usa sua própria
janela e só vincula o número exato cadastrado. Relatório em docs/relatorios-fases/WHATSAPP-SELECAO-INSTANCIA-2026-11-29.md.

### WhatsApp: troca OAuth no formato form-urlencoded (29/11/2026, noite)

Troca do código sem Bearer e sem JSON; ver WHATSAPP-OAUTH-36008-2026-11-29.md.

### WhatsApp: envio imediato do código OAuth (29/11/2026)

A troca usa POST form-urlencoded com as credenciais no corpo. O erro 36008 inclui a referência Meta quando disponível. O ERP envia o código do Embedded Signup assim que o SDK o entrega. O
servidor recupera a conta pelo token quando necessário e identifica a
recusa OAuth 100/36008 durante a troca. Relatório em
docs/relatorios-fases/WHATSAPP-OAUTH-36008-2026-11-29.md.


### WhatsApp: recuperação da conta após o código da Meta (29/11/2026)

O domínio central conclui o Embedded Signup mesmo se o navegador receber
apenas o código de autorização. O servidor valida o app e localiza a
conta autorizada pelo token e pelo número esperado da instância. A
conexão exige uma correspondência única. Relatório em
docs/relatorios-fases/WHATSAPP-RECUPERACAO-CONTA-META-2026-11-29.md.


### Régua de disparo WhatsApp do ERP (29/11/2026)

WhatsApp reúne Contas e instâncias, Templates e Régua de disparo. A operação
local seleciona instância, consultor ou carteira completa e usa Leads,
Meus contatos, Boletos, Extrato de Clientes e Contemplações. Cada origem lê
os cadastros da empresa ativa. O envio usa templates aprovados na conta
Meta, autorização registrada e reserva idempotente. A resposta de leads
e contatos pode incluir imagem ou vídeo na janela de atendimento. Os PDFs
do boleto e do extrato e a imagem da contemplação seguem no template de
serviço. A homologação com a Meta está pendente.
Relatório em `docs/relatorios-fases/WHATSAPP-REGUA-INTELIGENTE-2026-11-29.md`.


### Nova contratação pelo ERP (26/11/2026)

A fila de Contratações oferece Nova contratação, com busca paginada de cliente
por nome ou CPF/CNPJ e cadastro completo de novo cliente dentro do fluxo.
A continuação reutiliza a contratação vinculada ao cliente e a conferência
canônica de grupo, cota, modalidade, seguro, comissões e documentos.
Assinatura e validações anteriores à venda permanecem obrigatórias.
Sem migration. Relatório: `docs/relatorios-fases/NOVA-CONTRATACAO-ERP-2026-11-26.md`.


### Extrato de Clientes e mensagem mensal (25/11/2026)

Menu paginado, extrato único por cliente, PDF e mensagem de WhatsApp editável.
O histórico Newcon fundamenta crédito na adesão, reajustes, simulação das parcelas
e projeções. A tabela extratos_clientes_envios registra competência e cliente
para acompanhamento. Relatório em
`docs/relatorios-fases/EXTRATO-CLIENTES-2026-11-25.md`.

### Simulação Ilustrativa da proposta PDF (25/11/2026)

O formulário autenticado de Grupos aceita hipóteses opcionais de reajuste
anual e contemplação. Os parâmetros ficam no snapshot da proposta e o PDF
projeta o crédito de cada grupo até o fim do prazo restante. O modal rola
verticalmente em telas baixas, incluindo os botões de ação. Relatório em
`docs/relatorios-fases/PROPOSTA-PDF-SIMULACAO-ILUSTRATIVA-2026-11-25.md`.

### Filtro de registro no evento em Leads (18/11/2026)

A lista administrativa e suas exportações combinam o evento escolhido com
cadastro sem check-in, check-in realizado ou indicação. A classificação
consulta inscrições, presenças, qualificações e vínculos de indicação com
a sessão e o escopo de empresa vigentes. Relatório em
`docs/relatorios-fases/LEADS-FILTRO-REGISTRO-EVENTO-2026-11-18.md`.

### Vínculo direto das indicações do sorteio com Leads (18/11/2026)

A migração `20261118170000` adiciona `eventos_sorteio_indicacoes.lead_id`
com chave estrangeira para `leads.id` e índice. Em produção, 23 das 31
indicações antigas foram vinculadas pela correspondência única de evento,
sorteio, participante indicador e telefone. As oito restantes conservam
o vínculo direto vazio. Relatório em
`docs/relatorios-fases/LEADS-MIGRACAO-VINCULO-INDICACOES-2026-11-18.md`.

### Histórico de indicações do check-in e contraste em Leads (18/11/2026)

Quando o vínculo direto com a indicação está ausente, o CRM recupera o
nome pelo evento de criação do lead gravado pelo check-in em `eventos_site`.
A leitura segue as permissões da sessão. O tema claro do Racon usa tons
escuros nos nomes, indicações, ações e status da lista. Relatório em
`docs/relatorios-fases/LEADS-HISTORICO-INDICACAO-CONTRASTE-2026-11-18.md`.

### Quem indicou o lead no check-in (18/11/2026)

O CRM administrativo e o ERP exibem “Indicado por” na lista e no detalhe
do lead. A leitura usa o nome gravado no lead, os dados da indicação SPL
ou o vínculo com o participante em `eventos_sorteio_indicacoes.lead_id`.
Novas indicações do check-in padrão registram o nome em `dados_simulacao`.
O vínculo histórico é consultado com a sessão autenticada e as políticas
vigentes de acesso. Relatório em
`docs/relatorios-fases/LEADS-INDICADOR-CHECKIN-2026-11-18.md`.

### Consulta de despesas por mês e histórico de pagamentos (18/11/2026)

O Fechamento dos Sócios exibe contas em aberto por mês de vencimento e usa
a data de pagamento no histórico de despesas pagas. O detalhamento mensal
usa o mesmo conjunto de contas que o total mensal. O resumo do acerto
continua limitado ao corte corrente e os períodos lacrados são consultáveis.
Contas a Pagar oferece o histórico completo ou por mês de pagamento no
topo da tela. Relatório em
`docs/relatorios-fases/FECHAMENTO-E-HISTORICO-CONTAS-PAGAS-2026-11-18.md`.

### Check-in SPL "Pesquisa, Sorteio e Desafio" (16/11/2026)
- 2026-11-18: WhatsApp templates e envios automáticos (campanhas, automação de novo lead, fila por cron, descadastro); migration 349. Relatório WHATSAPP-TEMPLATES-ENVIOS-2026-11-18.md.
`eventos.checkin_fluxo` (`padrao` | `spl_imobiliarias`, migration 345) troca o
check-in público de um evento pelo fluxo de corretores (`components/spl/spl-evento-checkin.tsx`):
corretor + imobiliária pré-cadastrada + função (proprietário completa os dados
da imobiliária) → clientes (1 cupom `indicacao` por cliente, meta incentivada de 5)
→ desafio do primeiro consórcio → perguntas do check-in (sem NPS). O QR abre
direto no cadastro; `spl.<domínio>/evento` (botão do site) mostra antes a
apresentação. Vale em `/eventos/<slug>/sorteio`, `/qr/<slug>` e `/spl/evento`.
O QR fixo `/qr/network` agora prefere o evento com `checkin_modo = ativo_agora`.
Imobiliárias do evento ficam na empresa `gauchinho` (eventos são globais).
API: `POST /api/public/spl/evento`. Relatório:
`docs/relatorios-fases/CHECKIN-SPL-PESQUISA-SORTEIO-DESAFIO-2026-11-16.md`.

### Portfólio SPL para imobiliárias e subdomínio spl.* (15/11/2026)

O botão **Painel de vendas** abre o portfólio comercial do responsável
da imobiliária. O vínculo de vendedor do responsável é preparado sob demanda.
Relatório em `docs/relatorios-fases/SPL-PORTFOLIO-RESPONSAVEL-2026-11-18.md`.

A calculadora compartilhada com o Seja Parceiro exibe o crédito em reais e
usa fundo claro. A apresentação mantém o cálculo de comissão e cronograma
existentes. Relatório em
`docs/relatorios-fases/SIMULACAO-PARCEIROS-LAYOUT-MOEDA-2026-11-18.md`.

A edição abre o termo da imobiliária por versão e modelo. No cadastro
remunerado do vendedor, o aceite usa o termo do Seja Parceiro publicado
para a empresa. Relatório e sequência da migration 352 em
`docs/relatorios-fases/SPL-ACEITE-TERMOS-IMOBILIARIA-VENDEDOR-2026-11-18.md`.

A edição permite selecionar o modelo antes da aprovação e preencher
cadastros aprovados que ainda não têm modelo. Após a primeira definição,
o modelo aprovado é protegido na API. Relatório em
`docs/relatorios-fases/SPL-ESCOLHA-MODELO-PARCERIA-2026-11-18.md`.

O Dashboard SPL tem retorno destacado e permite simular a tabela de recebimento
do Seja Parceiro mesmo sem modelo de parceria cadastrado. A seleção da simulação
vale apenas para a consulta. Relatório em
`docs/relatorios-fases/SPL-RETORNO-PLANO-RECEBIMENTO-2026-11-18.md`.

O painel da imobiliária oferece Dashboard de indicações, volumes e estimativas
por vendedor. O link individual de cada vendedor valida a assinatura e limita a
consulta à sua carteira. O cronograma reaproveita a calculadora do Seja Parceiro.
Relatório em `docs/relatorios-fases/SPL-DASHBOARDS-IMOBILIARIA-VENDEDOR-2026-11-18.md`.

A edição SPL aceita os campos vazios do pré-cadastro. Modelos e percentuais
estão cadastrados no SPL. Extrato de comissões e cronograma efetivo ainda
dependem da integração com as previsões e baixas do ERP. Relatório em
`docs/relatorios-fases/SPL-EDICAO-E-COMISSOES-2026-11-18.md`.

O painel e a edição aceitam os códigos de acesso de 32 caracteres do cadastro
e os hexadecimais de 64 caracteres do pré-cadastro de evento, com ou sem o nome
da imobiliária no endereço. Relatório em
`docs/relatorios-fases/SPL-ACESSO-EDICAO-IMOBILIARIAS-2026-11-18.md`.

- 2026-11-16: termos de parceria SPL por modelo (Indicador/Negócio/Microfranquia), preenchidos com o cadastro e a empresa contratante; migration 344 (endereço).
`spl.<domínio>` herda o tenant do domínio pai (`lib/landings/subdominios.ts`) e
serve `/spl`: cadastro de imobiliárias (modelos 12,5%/25%/50% ou só liberar a
carteira), painel por token, convite de vendedores e portfólio do vendedor.
Tabelas aditivas `spl_*` (migration 340). Clientes também viram leads com
origem `spl_portfolio`. O consórcio usa `lib/spl/combinacao-cartas.ts` sobre o
cálculo canônico da linha de grupo e segue para `/proposta/rascunho`.
Atalho master `/admin/cartas-contempladas/importar` substitui as cartas a partir
da conversa do WhatsApp, somando a margem configurável na entrada.
Migration 341: tipo da chave PIX, CNPJ opcional (cadastro incompleto), remuneração do
vendedor limitada ao percentual da imobiliária, links com o nome da imobiliária e painel
somente leitura da SPL em `/spl/dashboard/<token>`.
Relatório: `docs/relatorios-fases/PORTFOLIO-SPL-IMOBILIARIAS-2026-11-15.md`.

### Página Herança Inteligente e subdomínios de landing (14/11/2026)
`src/lib/landings/subdominios.ts` generaliza os subdomínios de landing
(`eua.`, `filhos.`): cada um herda o tenant do domínio pai e mapeia caminhos
curtos para a rota real. `filhos.raconsinop.com.br` serve `/filhos` (vendas),
`/evento` (inscrição direta, destino do QR) e `/qr`.
O encontro é o evento `heranca-inteligente` (limite de vagas e lista de espera
do módulo de eventos). A inscrição aceita `filhosIdades`, registradas na
observação do participante. O cadastro de informações grava leads `landing_heranca`.
Relatório: `docs/relatorios-fases/PAGINA-HERANCA-INTELIGENTE-2026-11-14.md`.

### Página de vendas EUA e subdomínio eua.* (12/11/2026)
`eua.<domínio>` herda o tenant do domínio pai no `proxy.ts`. A raiz desse host
é reescrita para `/eua` (grupo `(landing-eua)`, sem chrome do site) e as demais
rotas seguem sem reescrita. O redirect canônico do domínio pai não se aplica ao
subdomínio.
A página é bilíngue (PT/EN), usa o dólar comercial do Banco Central e capta
leads com origem `landing_eua` em `POST /api/public/eua/lead`. A contratação
reutiliza o fluxo canônico de proposta (`/proposta/rascunho`).
Telefones com DDI estrangeiro preservam o "+" na proposta e no CRM.
Relatório: `docs/relatorios-fases/PAGINA-VENDAS-EUA-2026-11-12.md`.

### Carteira no filtro mensal de boletos (09/11/2026)
O Controle de Boletos inclui vendas anteriores com cotas ativas ou
contempladas na competência selecionada, mesmo com PDF pendente.
Relatório: `docs/relatorios-fases/BOLETOS-CARTEIRA-POR-MES-2026-11-09.md`.

### Regularização do vínculo da cota 1273/0209 (09/11/2026)
A cota 1273/0209 possui venda própria de controle, vinculada a Eroni Bolfe,
sem faturamento ou comissão. Relatório:
`docs/relatorios-fases/VINCULO-COTA-1273-0209-2026-11-09.md`.

### Retorno da busca de boleto na cota (09/11/2026)
A linha da cota mostra o andamento e o resultado da busca individual e
atualiza a lista após a conclusão. Relatório:
`docs/relatorios-fases/BOLETOS-RETORNO-BUSCA-2026-11-09.md`.


### Busca individual de boleto por login (09/11/2026)
O Controle de Boletos seleciona o robô ativo pelo login da cota e pela
carteira atendida, incluindo o vínculo explícito por empresa_dados_id.
A confirmação exige que a execução retornada inclua a cota solicitada.
Relatório: `docs/relatorios-fases/BOLETOS-BUSCA-POR-LOGIN-2026-11-09.md`.

### Limites de execução por rotina Newcon (08/11/2026)
O worker utiliza limites compatíveis com o volume de navegação: 3 horas para
lances, 2 horas para boletos e 6 horas para contemplações. O polling do
terminal acompanha execuções por até 3 horas sem cancelar o processo ao fechar
a janela. Relatório:
`docs/relatorios-fases/AUMENTO-TEMPO-ROBOS-NEWCON-2026-11-08.md`.

### Comprovantes múltiplos por cota de lance (08/11/2026)
Cada registro de `cota_lances_ofertados` permanece disponível no detalhe da
cota. A interface exibe a quantidade, permite navegar pelos comprovantes,
visualizar e baixar cada arquivo individualmente. Relatório:
`docs/relatorios-fases/COMPROVANTES-MULTIPLOS-LANCE-2026-11-08.md`.

### Contagem por fluxo no terminal de robôs (08/11/2026)
O terminal identifica o tipo do robô e calcula progresso com base nos eventos
de grupos/cotas concluídos e nas falhas registradas, mantendo a contagem durante
o polling e ao reabrir uma execução. Robôs de lances também persistem o resumo
de cotas elegíveis e processadas em `resultado.lances`. Relatório:
`docs/relatorios-fases/CORRECAO-CONTAGEM-TERMINAL-ROBOS-2026-11-08.md`.

### Robôs de lances por login e busca direcionada de grupo/cota (08/11/2026)
O robô de lances da Gauchinho possui configurações independentes para
`RACON_FERNANDO` e `GAUCHINHO_ERONI`, respeitando o login definido em cada
cota. A execução direcionada filtra `cotas_alvo_ids` antes de iniciar o
processamento e segue no Newcon o fluxo Consorciados → Grupo/Cota → Localizar
→ Oferta de Lance. A navegação não depende exclusivamente de
`domcontentloaded`, pois o Newcon pode manter requisições abertas. Relatório:
`docs/relatorios-fases/ROBOS-LANCES-GRUPO-COTA-LOGIN-ERONI-2026-11-08.md`.

### Auditoria e Atualização das Taxas Promocionais Racon (05/11/2026)
Auditoria automatizada via Robô Playwright autenticado por SSO Corporativo Microsoft (`CX45617665@rdmz.com.br`) no portal oficial da Racon Consórcios (`e.randonconsorcios.com.br`) varreu os 16 grupos comerciais ativos no Simulador do Ponto de Venda Sinop (939509). Foram identificadas promoções e atualizações de taxas de administração:
- **Grupo 1563 IMÓVEL:** Taxa de administração reduzida de 23% para **22%** (Lançamento / Promoção Grande Prêmio Racon), com recálculo das 6 cotas ativas (ex.: parcela de R$ 200k caiu de R$ 1.250 para R$ 1.240 integral e R$ 744 reduzida).
- **Grupo 1553 IMÓVEL:** Taxa de administração reduzida de 23% para **21%** (-2% promocional), com recálculo das 10 cotas ativas (ex.: parcela de R$ 200k caiu de R$ 1.562,60 para R$ 1.537,50 integral e R$ 1.076,25 reduzida).
- **Grupo 5618 VEÍCULO:** Taxa oficial Racon ajustada de 14% para **15%**, com recálculo das 8 cotas ativas (ex.: parcela de R$ 200k ajustada de R$ 2.875 para R$ 2.900 integral e R$ 2.030 reduzida).
- **Grupo 1293 IMÓVEL:** Taxa cadastral no banco regularizada de 0% para **22%** (FR 2%).
- **Demais 12 grupos ativos confirmados idênticos:** 1081 (12%), 1071 (14%), 4088 (14%), 5588 (15%), 5388 (14%), 5188 (14%), 5488 (15%), 1533 (22%), 1543 (23%), 1463 (23%), 1473 (24%), 1453 (25%).
Todas as cotas em `grupos_cotas` tiveram `parcela_integral`, `valor_parcela`, `parcela_reduzida`, reduções por percentual e `parcelas_reduzidas` rigorosamente recalculadas no Supabase Postgres. Suíte de testes automatizados com 384 arquivos e 2003 testes aprovados com zero falhas. Relatório: `docs/relatorios-fases/ATUALIZACAO-TAXAS-PROMOCIONAIS-RACON-2026-11-05.md`.

### Correção e Alinhamento das Cotas do Grupo 1463 IMÓVEL (05/11/2026)
Auditoria do Grupo 1463 IMÓVEL (`id: 3e3fbaa4-05ed-4f4b-940c-e1845b2d3050`) identificou cota com parcela zerada (R$ 475k com `valor_parcela: 0`), divergência de conceito entre cotas pré-reajuste (com reduzida no campo integral) e pós-reajuste, cotas em duplicidade no catálogo público e ausência de opções vigentes em DILUÍDA (R$ 533k e R$ 586k). Foi aplicado alinhamento rigoroso com os dados extraídos do Simulador oficial da Racon: 5 cotas ativas em PRORROGADA (R$ 506.386,58 a R$ 639.646,20) e 5 em DILUÍDA com parcelas integral, 60% e 50% exatas; as 11 cotas legadas pré-reajuste tiveram seus campos normalizados e foram marcadas como `Inativo` mantendo integridade com vendas passadas. Suíte automatizada com 384 arquivos e 2003 testes aprovada com zero falhas. Relatório: `docs/relatorios-fases/CORRECAO-COTAS-GRUPO-1463-2026-11-05.md`.

### Robôs SaaS: desbloqueio WAF Randon, limpeza de execuções órfãs e ativação do Runner (27/10/2026)
Portal Randon (`e.randonconsorcios.com.br`) ativou WAF que bloqueava sessões `headless: true` com *"Acesso Bloqueado!"*, fazendo o robô pular o SSO Microsoft e travar sem acessar o Newcon. Sessão Playwright passa a iniciar Chrome nativo em modo oculto (`--window-position=-32000,-32000`, `--disable-blink-features=AutomationControlled`, `navigator.webdriver` oculto), aguardando o redirecionamento `login.microsoftonline.com`. Seis execuções órfãs travadas em `PROCESSANDO` desde 18-19/10 foram encerradas e tanto `POST /api/automacoes/robos/[id]/executar` quanto `robo-worker-daemon.mjs` passam a expirar automaticamente execuções sem heartbeat (>5 min). Processo-filho (`robo-execucao-child.mjs`) agora encerra explicitamente com `process.exit(0)` após finalizar. Atalho `Gauchinho-Robo-Worker.lnk` instalado no Startup do Windows e daemon ativo. Teste real sincronizou 191 grupos com sucesso. Relatório: `docs/relatorios-fases/ROBOS-SAAS-DESBLOQUEIO-WAF-FILA-E-RUNNER-2026-10-27.md`.

### Robô: login Microsoft sem repetição de seleção (27/10/2026)
Login inicial diferencia etapas visíveis, conta exata configurada, senha, confirmação
de sessão, erro e verificação humana. Elimina clique por textos de conta fixa ou
seletor oculto; aguarda transição real por até 12s e limita autenticação a 90s.
Seletor intermediário Newcon compartilha correspondência e espera. Oito testes
Chromium com páginas simuladas aprovados; portal real ainda não homologado.
Sem migration ou escrita operacional. Runner carrega correção na próxima execução
do processo-filho; máquinas externas precisam atualizar checkout. Relatório:
`docs/relatorios-fases/ROBO-LOGIN-MICROSOFT-SEM-AVANCO-2026-10-27.md`.

### Robôs: última execução e agendamento individual (27/10/2026)
Cards exibem data/hora real da última execução, programação e próxima ocorrência
em America/Cuiaba. Configuração manual, diária, semanal ou mensal com múltiplos
dias/horários em `configuracao_tarefas.agendamento`, sem migration/backfill.
Daemon compartilha calendário, validação e deduplicação por ocorrência; robôs sem
agenda explícita preservam janelas 04h/20h. Histórico limitado por robô e dia local
corrigido; dados, credenciais e controles de acesso preservados. Nove testes de
agenda, TypeScript e build aprovados; lint direcionado sem erros. Envio à main
autorizado pelo titular; publicação, homologação e atualização do daemon pendentes. Relatório:
`docs/relatorios-fases/ROBOS-AGENDAMENTO-E-ULTIMA-EXECUCAO-2026-10-27.md`.

### Cotas do cliente e seletor ampliado (23/10/2026)
Campo de cotas ao lado do atraso inicia em 1 e atualiza a projeção proporcional
com/sem livre, mantendo a chance por cota explícita. Não representa probabilidade
conjunta exata; teto exibe Até 100%, sem garantia. Quantidade por grupo validada
e mantida só na sessão da tela. Seletor usa toda a largura livre da linha.
34 testes aprovados, sem migration ou escrita; publicado/homologado em 23/10/2026,
commit 46f47088, deployment READY dpl_42rXD1coLC9sDDBavLXzDwbfjKvB.
Smoke de produção: quatro cotas 0,6172%, seletor 916 px sem corte, HTTP 200.
Relatório: docs/relatorios-fases/COTAS-CLIENTE-E-SELETOR-AMPLIADO-2026-10-23.md.

### Quantidade contemplada em destaque (23/10/2026)
Histórico e consulta mensal exibem total ativo em selo verde com número grande,
separado de canceladas e desclassificadas. Contagem por cota distinta preservada;
sem migration ou escrita. Build/lint aprovados; publicado pelo commit 4c3dbbc8,
homologado no deployment consolidado dpl_42rXD1coLC9sDDBavLXzDwbfjKvB em 23/10/2026.
Relatório: docs/relatorios-fases/DESTAQUE-QUANTIDADE-CONTEMPLADAS-2026-10-23.md.

### Estatística automática de contemplação e contraste (23/10/2026)
Estimativa média por cota elegível usa todas as assembleias verificadas, atraso
inicial 30% editável e comparação sorteio/fixo/segundo fixo com e sem livre no
teto. Hipóteses de participação e limite de chance individual por posição são
visíveis; cenário saturado não inventa 100%. Classificação separa chance e volume,
preserva empates e restringe-se aos grupos concedidos, com RLS e paginação.
Filtros claros, tags Top 3 e atualização automática; sem migration ou escrita
em dados. 31 testes aprovados; publicado/homologado em produção em 23/10/2026,
commit funcional 76f4e643, deployment READY dpl_Fmq2oZEkF77ToKUrNXfoW23YoP2n.
Smoke autenticado: HTTP 200, cálculo 30→50 automático, tags/contraste,
cenários indisponíveis sem percentual artificial e sem erros JavaScript.
Relatório: docs/relatorios-fases/ESTATISTICA-CONTEMPLACAO-AUTOMATICA-2026-10-23.md.

### Correção de contemplações e médias (22/10/2026)
Parser das três abas por grade visível/cabeçalhos; média somente de lances
livres confirmados de ativas. Canceladas e desclassificadas são informativas.
Snapshots imutáveis de resultados (migrations 329/330 aplicadas; 330 autorizada
expressamente) preservam 19.166 linhas legadas por hash. Leitura paginada com
concessão tenant, contagens ativas e cards entregues/a entregar; histórico
incompleto não gera total cumulativo. 1473 validado de 11 a 1, sem duplicação
de 0645/0657-01. Escopo confirmado pelo titular: 28 grupos usados no ERP. Conferência concluída:
25 históricos completos desde 1, 1.174 assembleias, e três grupos sem realizadas
(1553/1563/5618). Outubro: 161 ativas, 32 canceladas e 42 desclassificadas separadas.
Quatro médias por grupo conferidas por SQL independente; 5.710 entregues e
22.072 a entregar. Consulta direta recupera sete omitidos da lista por ponto
de venda. Banco atualizado; frontend publicado e homologado em produção em
23/10/2026 após autorização explícita, commit 4cbca720, deployment READY
dpl_84wfbXHFgSddZt9zMQkudDJ1ez8T. Smoke autenticado: 1473 12/1010,
1563 0/218, mês 161, HTTP 200 e sem erros JavaScript.
Relatório: `docs/relatorios-fases/CONTEMPLACOES-MEDIAS-HISTORICO-2026-10-22.md`.
Cobertura: `docs/relatorios-fases/CONTEMPLACOES-COBERTURA-2026-10-22.md`.

### Análise e teste de boletos ERP por cota (21/10/2026)
Identificados falso sucesso com zero PDFs, seletor de emissão desabilitado,
seleção incorreta de pendência e conflito de gravação sem chave por cota.
Correções locais incluem carteira paginada por empresa, captura de PDF em popup,
persistência por cota/competência e propagação de erros. Consulta SNP restrita
não substitui o robô completo; dados preservados. Teste real baixou e vinculou três PDFs SNP nas cotas 1176/1552/1617, com
identidade e conteúdo conferidos no Storage. Carteira completa e UI publicada
não homologadas; sem migration. Envio à main autorizado pelo titular, sem
confirmação de deploy nesta fase. Relatório:
`docs/relatorios-fases/ROBO-BOLETOS-ANALISE-TESTES-2026-10-21.md`.

### Master/Superadmin no Contas a Pagar (21/10/2026)
A página consulta `is_financeiro_tenant_master` e `pode_estornar_conta_pagar`
com sessão autenticada e empresa ativa, substituindo a comparação exclusiva
com `admin_empresa` que bloqueava Fernando com papel `super_admin`.
Data e valor de conta paga seguem a autorização canônica da RPC existente;
estorno delegado não concede Master. Sem migration, alteração de identidade
ou escrita financeira. Envio à main autorizado; homologação de produção pendente. Relatório:
`docs/relatorios-fases/CONTAS-PAGAR-MASTER-SUPERADMIN-2026-10-21.md`.

### QR fixo por modalidade e acesso no domínio parceiro (21/10/2026)
O modal de check-in passa a oferecer apenas o QR permanente da modalidade:
`/qr/externo` para ações externas e `/qr/network`, já cadastrado, para palestras.
Cópia e arquivos PNG/SVG usam o mesmo endereço, sem QR por edição. O proxy
preserva `/qr` nos sites parceiros, corrigindo o rewrite para a home.
O externo resolve a ação ativa pela atualização mais recente; network resolve
a palestra ativa de data mais recente, mantendo a disponibilidade de check-in.
Vínculos/dados históricos preservados; sem migration ou escrita remota.
Implementação e validação locais; envio à main autorizado, homologação de produção pendente. Relatório:
`docs/relatorios-fases/QR-FIXOS-EXTERNO-E-PALESTRAS-2026-10-21.md`.

### Sugestões de água, telefone e internet (21/10/2026)
Por definição do titular, lista de outubro/novembro recebeu água R$ 150,00 e
telefone R$ 50,00; internet ajustada de R$ 180,00 para R$ 200,00. Contas e
orçamento de Metas coincidem em 12 itens/R$ 8.681,31 por mês. Novas contas são
previsões, com datas de referência sujeitas à fatura real. Sem pagamento ou
alteração bancária. Relatório:
`docs/relatorios-fases/AJUSTE-AGUA-TELEFONE-INTERNET-2026-10-21.md`.

### Lista autorizada de fixas em Contas a pagar e Metas (21/10/2026)
Criadas 14 contas abertas de outubro/novembro: aluguel, zeladora, piscineiro,
energia, internet, outros R$ 800 e contador OST R$ 488,30, usando último cadastro.
Parcelas existentes reutilizadas. Cada mês soma dez itens/R$ 8.461,31 em contas
e no orçamento canônico financeiro_previsoes_orcamento, sem duplicar obrigação.
Metas exibe seção mensal de orçamento através de endpoint paginado por tenant,
com permissão financeira e cache privado. Metas comerciais preservadas.
Água, condomínio e duas linhas de telefone identificados e apenas sugeridos para
confirmação, sem novos lançamentos. Caixa e contas anteriores preservados.
Relatório: `docs/relatorios-fases/LISTA-FIXAS-CONTAS-E-METAS-2026-10-21.md`.

### Exclusão autorizada das recorrências abertas (21/10/2026)
Após autorização do titular para todos os meses, excluídas logicamente 27 contas
abertas de salário, energia, piscineiro, internet, eventos, limpeza/despesas
diversas e aluguel, R$ 58.590,00. RPC canônica com autor, motivo e 27 logs;
caixa, banco, pagamentos e contas fora do escopo preservados por hashes.
Restam 18 parcelas de compras abertas, R$ 5.400,06. Sem estorno ou DELETE físico.
Relatório: `docs/relatorios-fases/EXCLUSAO-RECORRENTES-AUTORIZADA-2026-10-21.md`.

### Revisão de recorrências futuras para sugestão de exclusão (21/10/2026)
Auditoria somente leitura identificou 45 contas abertas: 27 recorrentes geradas
em séries e 18 parcelas de compras. Sugeridas para revisão 14 recorrências com
vencimento após 21/10, R$ 23.360,00; oito aluguéis futuros, R$ 28.000,00, dependem
de confirmação contratual. Cinco recorrências já vencidas em outubro requerem
checagem de quitação. Sem exclusão, baixa ou ajuste financeiro; pedido é de
sugestão. Relatório com IDs e valores:
`docs/relatorios-fases/SUGESTAO-EXCLUSAO-CONTAS-FUTURAS-2026-10-21.md`.

### Revisão integral das possíveis duplicidades (21/10/2026)
Revisadas 169 contas abertas/pagas. Normalização de singular/plural acrescenta
o par Mesa/Cadeiras de julho (R$ 225,00 cada) aos quatro grupos anteriores.
Detector compartilhado retorna cinco grupos/dez lançamentos para revisão, com
destaque vermelho no fechamento. Preço igual sem relação de descrição/fornecedor
não basta para agrupar. Nenhuma exclusão ou alteração financeira automática.
Relatório: `docs/relatorios-fases/REVISAO-TODAS-DUPLICIDADES-2026-10-21.md`.

### Duplicidades por descrição e pagamento no fechamento (21/10/2026)
Checagem de contas preserva fornecedor/valor/competência e acrescenta valor com
descrição ou nome significativo em comum, na mesma competência ou mês de
pagamento. Detecta fornecedores diferentes e pagamentos com competências
distintas, que são indícios sujeitos a conferência. Serviço paginado por empresa
é compartilhado entre Contas a pagar e Fechamento dos sócios, incluindo decisões
de manter por snapshot. Lista carrega automaticamente; fechamento exibe alerta e
linhas suspeitas em vermelho, sem excluir despesas ou alterar saldo por suposição.
Relatório: `docs/relatorios-fases/DUPLICIDADES-DESCRICAO-PAGAMENTO-2026-10-21.md`.

### Conferência das baixas de impostos (21/10/2026)
Auditoria somente leitura confirmou duas guias pagas em 24/09, R$ 4.928,84 e
R$ 4.751,41, ambas com saída de caixa, débito único no Gauchinho Empresa e
marcador de abatimento da reserva. Nenhuma baixa faltante encontrada nas contas
tributárias cadastradas. Reserva calculada na conferência: R$ 17.754,37 gerados
menos R$ 9.680,25 pagos = R$ 8.074,12. Sem nova baixa ou ajuste financeiro.
Relatório: `docs/relatorios-fases/AUDITORIA-BAIXAS-IMPOSTOS-2026-10-21.md`.

### Baixa integral por linha e recuperação de PDF de repasse (21/10/2026)
Migration 328 substitui o teto do recebimento pela linha do relatório como fonte
do valor baixado da comissão. A cota Luiz 1553/0656 foi completada para R$ 1.500,00,
sem gerar ingresso bancário. Totais importados inconsistentes são conferidos no
lote e não representam comissão em aberto do cliente. Esta regra substitui o
corte parcial registrado na fase de duas vendas abaixo.
Confirmado defeito de buffer: PDF.js destacava o Uint8Array original antes do
upload, produzindo PDFs de zero bytes. Leitura agora recebe cópia; reenvio pelo
mesmo SHA-256 recupera o objeto. O original de 05/10 precisa ser reenviado para
validar a origem do total importado R$ 8.352,58; diferença real não confirmada.
Relatório: `docs/relatorios-fases/REPASSE-BAIXA-INTEGRAL-E-PDF-2026-10-21.md`.

### Consultores consolidados e visão Todos em Minhas comissões (21/10/2026)
O seletor agrupa cadastros históricos pelo nome completo normalizado, preservando
IDs, contas de acesso, perfis e fatos financeiros. Documentos divergentes mantêm
homônimos separados; nomes abreviados e testes não são associados por aproximação.
A visão autorizada da equipe oferece Todos os consultores, com beneficiário por
parcela, totais e produção mensal deduplicada por venda. Consultores comuns
continuam limitados aos participantes vinculados ao próprio usuario_id.
Pagamentos agrupados revalidam o grupo no tenant e mantêm operações separadas por
participante original, organização e competência. A visão Todos é de consulta;
pagamentos e ajustes exigem selecionar consultor. O cadastro manual recusa
repetição de nome normalizado, CPF ou usuário e orienta adicionar perfis ao
cadastro existente, escolhendo a regra na venda. Sem migration ou escrita remota.
Relatório: `docs/relatorios-fases/CONSULTORES-UNICOS-E-TODOS-COMISSOES-2026-10-21.md`.


### Duas vendas de Luiz e vínculos por cota (21/10/2026)
Concluída a pendência descrita abaixo: cliente e proposta preenchidos a partir
dos documentos fornecidos, com duas vendas de Fernando no grupo 1553: três cotas
de R$ 200 mil (0467/0515/0656) e duas de R$ 250 mil (0137/0308).
Cada venda tem proposta/contratação própria; a simulação anterior permanece no
histórico. Modalidade comercial 60%, cálculo efetivo 70% preservado. Documentos
privados referenciados nas duas operações. O desdobramento administrativo não
atribui nova assinatura à contratação complementar: a assinatura registrada
pertence à contratação original e sua origem fica auditada.
Cinco linhas vinculadas ao lote de 05/10; R$ 7.284,58 alocados a Luiz. Cota 0656
recebeu R$ 534,58 de R$ 1.500,00, mantendo R$ 965,42 de diferença para consulta.
Não criar recebimento para cobrir divergência entre soma das linhas e total do lote.
Migration 327 consulta existência da venda sob lock, antes do conversor canônico,
para impedir reconstrução de previsões já recebidas quando a resposta append-only
antiga conserva reused=false. Permissões e limites de empresa preservados.
Relatório: `docs/relatorios-fases/LUIZ-DUAS-VENDAS-VINCULOS-2026-10-21.md`.

### Identificação de Luiz na proposta (21/10/2026)
Proposta LUIZ localizada e vinculada ao cliente/participante Fernando, com nome
completo confirmado pelo titular. Contratação já existente permanece pendente
de documento e e-mail, sem formalizar venda ou inventar dados. Composição solicitada
de R$ 1,1 milhão ainda depende de atualização canônica da simulação/contratação.
Relatório: `docs/relatorios-fases/LUIZ-IDENTIFICACAO-PENDENCIAS-2026-10-21.md`.

### Acompanhamento de comissões atrasadas e projeto de inadimplência (21/10/2026)
As três quartas parcelas SNP de outubro, R$ 983,45 brutos previstos, receberam
marca operacional em snapshot_regra.acompanhamento_inadimplencia, propagada às
previsões de participantes. Evidência de portal: uma parcela atrasada R$ 799,54
por cota; mês do boleto não confirmado. Nenhuma alteração de valor, liquidação,
elegibilidade, pagamento ou banco. Comissões e Minhas comissões exibem alerta
vermelho enquanto houver saldo pendente; marca financeira não substitui status.
Projeto `docs/PROJETO-TELA-INADIMPLENCIA-REPASSES.md` especifica tela, máquina de
estados, cruzamento e fechamento mensal após lote final do dia 25 conferido.
Ausência confirma repasse não recebido; inadimplência do cliente exige evidência.
Automação mensal e nova rota ainda não implantadas. Relatório:
`docs/relatorios-fases/COMISSOES-ATRASADAS-E-PROJETO-INADIMPLENCIA-2026-10-21.md`.

### Ajustes de repasse com diferença histórica e consulta SNP (21/10/2026)
Por autorização do titular, Orlei/Ramon/Ivani vinculados e liquidados em R$ 1.332,60
cada; Franciomar em R$ 318,00. Quatro decisões append-only preservam comparação
anterior/relatório, exibida em vermelho abaixo do lançamento na tabela de vínculos.
Migration 326 preserva razão de rateio original entre sincronizações e atualiza
previsão/elegibilidade juntas, evitando deriva de um centavo e violação de saldo.
Aplicada em transação com as quatro baixas, após testes sob rollback e repetição;
movimentos bancários, pagamentos e comissões já pagas preservados por hashes.
Luiz Carlos: cadastro mínimo criado; cotas/comissões ainda dependem de responsável
comercial e regra/valor de comissão, ausentes nas fontes pesquisadas.
Consulta pontual SNP restrita às cotas 1176/1552/1617: portal mostra atraso de
uma parcela de R$ 799,54 por cota. Download de boleto não concluído por falha de
menu; capturas de atendimento comprovam situação ATRASO, sem presumir quitação.
Relatório: `docs/relatorios-fases/AJUSTES-REPASSE-E-CONSULTA-SNP-2026-10-21.md`.

### Auditoria somente leitura de repasses, lotes e comissões (21/10/2026)
Confrontados oito lotes, cem linhas, 318 previsões da franquia, 315 dos
participantes, cotas e livro de recebimentos, com empresa explícita e paginação.
Total recebido R$ 97.826,52; alocado R$ 86.226,14; R$ 11.600,38 sem classificação
nos lotes 05/10 e 15/10. Sem erro estrutural identificado nos 91 vínculos atuais;
Orlei/Ramon/Ivani e Franciomar aparecem com divergência de valor, cinco cotas
de Luiz Carlos sem cadastro; SNP tem três etapas de outubro sem linha localizada.
Identificados rótulos derivados desatualizados, datas suspeitas e cinco etapas
previstas para novembro recebidas em outubro. Os oito objetos PDF referenciados
retornaram zero bytes; comparação independente dos originais permanece pendente.
Sem migration, mudança de regra ou escrita financeira. Relatório:
`docs/relatorios-fases/AUDITORIA-REPASSES-LOTES-VINCULOS-2026-10-21.md`.

### Conciliação autorizada das saídas de Gauchinho Empresa (21/10/2026)
Titular confirmou Gauchinho Empresa como origem das saídas, exceto recurso
próprio de Fernando. Conciliadas 103 despesas pagas, R$ 67.244,03: 98 novas
saídas de caixa, cinco saídas existentes reaproveitadas, 103 débitos bancários
vinculados por caixa_movimento_id e 103 logs ALTERACAO com autor e motivo.
Saldo empresarial no sistema: R$ 97.826,52 → R$ 30.582,49. Zero contas pagas
pela empresa sem vínculo. Preservadas integralmente as vinte despesas pessoais
de Fernando, R$ 9.790,61, e todos os movimentos/ledger anteriores. Nenhuma
transferência ao sócio, aporte novo ou migration. Verificação posterior conferiu
cada vínculo, valor, unicidade, auditoria e conservação do histórico.
Relatório: `docs/relatorios-fases/CONCILIACAO-SAIDAS-GAUCHINHO-EMPRESA-2026-10-21.md`.

### Homologação do deploy e diagnóstico da transferência bloqueada (20/10/2026)
Vercel confirma deploy de produção READY do commit 27d581e nos domínios
raconsinop.com.br e www.raconsinop.com.br. Log da tentativa às 23:50:17 confirma
bloqueio por 98 contas pagas sem saída vinculada, R$ 64.272,53 (digest 1205604008).
Leitura tenant-aware confirma zero movimentos de caixa por origem exata dessas
contas, treze sem banco cadastrado e nenhuma retirada pelo novo fluxo.
Não há evidência suficiente para lançar automaticamente as saídas: conciliação
exige conferir extrato e movimentos sem referência, evitando duplicação.
Relatório: `docs/relatorios-fases/DIAGNOSTICO-PRODUCAO-TRANSFERENCIA-2026-10-20.md`.

### Mensagens de transferência preservadas em produção (20/10/2026)
A action de transferência retorna resultado discriminado `{ok, mensagem}` para
validações de negócio, evitando que exceções sejam ocultadas pelo React em
produção como erro #441. A UI só limpa retirada/confirmação após `ok: true`;
em falha preserva os campos, exibe alerta e identifica o saldo digitado como previsão.
Erros inesperados recebem referência de diagnóstico com detalhes restritos ao servidor.
Consulta somente leitura não encontrou retiradas com chave `retirada-socio:%`.
Relatório: `docs/relatorios-fases/CORRECAO-ERRO-441-TRANSFERENCIA-SOCIOS-2026-10-20.md`.

### Transferência individual no cartão do sócio (20/10/2026)
O cartão de cada sócio em `/erp/fechamento-socios` oferece “Efetivar transferência”,
com valor, referência de comprovante e confirmação do PIX/TED já realizado.
A action valida acesso ERP, permissão financeira, tenant, crédito e reservas;
resolve a conta financeira do sócio por empresa_socios → usuario_id →
participantes_comerciais → financeiro_contas_bancarias, sem assumir auth.uid.
Reutiliza rpc_transferir_entre_contas com sessão autenticada para débito/crédito
atômicos e auditados. Chave por posição evita repetir a retirada com saldo obsoleto;
o painel passa a deduzir os movimentos da posição do sócio. Nenhuma baixa nova
de comissão ou lacre automático. O lacre pela action exige retiradas pendentes zeradas.
Pendências de conciliação e conta de destino ausente/ambígua impedem registrar.
Sem migration ou movimentação real durante desenvolvimento. Relatório:
`docs/relatorios-fases/TRANSFERENCIA-INDIVIDUAL-CARTAO-SOCIO-2026-10-20.md`.

### Remoção da prévia antiga de equalização em Contas a Pagar (20/10/2026)
Removido o quadro escuro “Fechamento & Equalização entre Sócios”, incluindo
as sugestões de transferência baseadas somente nas despesas pessoais.
A tela própria `/erp/fechamento-socios` permanece como acesso ao fechamento.
Alteração exclusivamente visual, sem migration ou escrita em dados financeiros.
Relatório: `docs/relatorios-fases/REMOCAO-QUADRO-EQUALIZACAO-CONTAS-PAGAR-2026-10-20.md`.

### Checagem de contas possivelmente repetidas (20/10/2026)
Contas a Pagar oferece análise sob demanda de mesmo fornecedor normalizado,
valor em centavos e mês de competência (fallback vencimento), incluindo abertas
e pagas. Lista paginada permite manter com auditoria ou excluir mediante motivo
pela action/RPC canônica, sem excluir automaticamente ou contornar lacres.
Conferências Manter reutilizam financeiro_contas_pagar_logs, ação ALTERACAO e
tipo CONFERENCIA_DUPLICIDADE_MANTER; assinatura do grupo exige nova checagem
quando dados/membros mudam. Nenhuma migration ou alteração de schema.
Leituras tenant-aware no servidor em lotes de 500; dez grupos por página, sem
carregar histórico no primeiro render nem depender da paginação da lista normal.
Diagnóstico real somente leitura: 171 contas, 1 grupo com 2 suspeitas em 2026-09;
nenhuma decisão ou exclusão remota automática. Suíte: 1.834 aprovados,
37 opt-in ignorados, zero falhas; build, TypeScript e lint global aprovados,
sem novos avisos (328 preexistentes). Implantação ainda não homologada. Relatório:
`docs/relatorios-fases/CONTAS-POSSIVELMENTE-REPETIDAS-2026-10-20.md`.


### Cancelamento de transferências não realizadas aos sócios (20/10/2026)
Por ordem expressa do titular, anulados no Supabase os movimentos bancários de
R$ 8.856,98 para Eroni e R$ 5.391,75 para Fernando, associados a pagamentos de
comissão de 28/09. Quatro lançamentos compensatórios append-only recompõem
R$ 14.248,73 na conta empresarial; posição passa de R$ 83.577,79 a R$ 97.826,52,
com entradas pessoais líquidas zeradas. Baixas contábeis e 21 itens de comissão
preservados, mantendo crédito dos sócios na empresa; nenhum pagamento/repasse
foi apagado. Saldo permanece sujeito às conciliações de despesas preexistentes.
Relatório: `docs/relatorios-fases/CANCELAMENTO-TRANSFERENCIAS-NAO-REALIZADAS-2026-10-20.md`.


### Auditoria dos 342 avisos e concorrência do dashboard (20/10/2026)
Inventário individual classifica os 342 avisos por regra, arquivo e prioridade.
Corrigidos 14; permanecem 328 (208 any, 65 unused, 42 efeitos, 12 imagens e
1 dependência), sem relaxar regras ou teto de lint.
O dashboard cancela consultas substituídas/desmontadas e impede resposta antiga
após mudança de filtros, inclusive durante leitura JSON. Falhas HTTP expõem a
última consulta concluída. API valida período por lista permitida, mantendo tenant
e autorização canônicos. Dependências de comissão/vagas corrigidas; ícone e
imagens PDF usam aliases para eliminar falsos positivos HTML de alt.
Suíte: 1.821 testes aprovados, 37 opt-in ignorados, zero falhas. TypeScript e
build aprovados, lint abaixo de 353, sem migration ou alteração de dados.
Relatório e inventário: `docs/relatorios-fases/AUDITORIA-342-AVISOS-E-DASHBOARD-2026-10-20.md`
e `docs/relatorios-fases/AUDITORIA-342-AVISOS-2026-10-20.json`.


### Redução da dívida de lint e guard da homologação de franquia (20/10/2026)
A limpeza de importações/bindings sem uso, callbacks com inferência e texto JSX
reduz os avisos de 669 para 342, com zero erros e sem alterar o teto de 353.
Hooks e chamadas existentes são preservados; os 342 avisos restantes continuam
visíveis como dívida técnica, sem relaxar regras.
A ação homologateFranchiseRuleAction passa a consultar isPlatformSuperadmin
antes de ler ou homologar a regra, conforme a governança documentada, mantendo
tenant ativo e autorização de escrita. O teste antigo somente encontrava uma
importação ociosa; novos testes exercitam a recusa tenant e o escopo da Platform.
Suíte final: 1.816 testes aprovados, 37 skips existentes, zero falhas;
TypeScript, build e npm run lint aprovados (342 avisos sob teto original 353).
Sem migration, alteração de dados ou revisão completa das policies de banco.
Relatório: `docs/relatorios-fases/REDUCAO-AVISOS-LINT-E-HOMOLOGACAO-FRANQUIA-2026-10-20.md`.


### Correção da seleção de parcela reduzida e suíte de regressão (20/10/2026)
O motor de simulação sem percentual explícito preserva o padrão cadastrado do
grupo, alinhado a defaultConfigLinha, em vez de escolher 50% pela ordem da lista
[50,60]. Valores oficiais por cota e escolhas explícitas continuam prevalecendo.
Fixtures teóricas deixam de fornecer parcelas oficiais contraditórias. Contratos
atualizados para migrations 314/242/322 e interfaces atuais, preservando testes
de auditoria, comissão paga e livro append-only. SEO isolado de rede e workers
limitados para reduzir disputa de PGlite/WASM. Login compartilhado identifica
CPF ou e-mail quando aceita ambos, preservando modo somente CPF.
O filtro tenant dos itens de recebimento usa join interno ao recebimento pai,
pois financeiro_recebimento_itens não possui empresa_id. Incluído contrato de
schema. Erro prefer-const de Robôs corrigido. Lint global ainda excede o teto
histórico devido a 669 avisos; regras e limite não foram relaxados.
Suíte final: 1.813 aprovados, 37 opt-in ignorados, nenhuma falha. Lint:errors
aprovado e consulta de schema do fechamento validada por HTTP 200 sem registros. Sem migration
nem alteração de dados. Relatório:
`docs/relatorios-fases/CORRECAO-SUITE-E-PARCELA-REDUZIDA-2026-10-20.md`.


### Crédito dos sócios por repasse recebido (20/10/2026)

O fechamento passa a reconhecer a comissão líquida proporcional aos itens de
recebimentos confirmados vinculados à previsão do participante sócio, pela data
do recebimento, independentemente da baixa ou conferência da comissão. Não soma
novamente financeiro_pagamentos ao crédito. Reversões de classificação permanecem
compensatórias; previsões sem recebimento não integram a posição presente.
Transferências efetivas da empresa para o sócio reduzem seu direito; devoluções
e estornos bancários o recompõem. Créditos internos sem saída PJ não são retiradas.
O resumo apresenta despesas, saldo registrado e saldo após pendências de caixa,
comissão recebida e crédito/débito individual após rateio, aportes e transferências.
Cortes históricos permanecem imutáveis. Implementação local, sem alteração do
banco. Envio à main autorizado em 20/10/2026 após testes direcionados,
TypeScript, lint e build aprovados; suíte global com falhas também observadas
no baseline, detalhadas no relatório. Implantação não homologada. Relatório:
`docs/relatorios-fases/CREDITO-SOCIOS-REPASSE-RECEBIDO-2026-10-20.md`.


### Atualização 325 — Check-in de Trabalho Externo / Panfletos & QR Code Fixo Permanente (20/10/2026)

Implementada a separação oficial entre Check-in de Evento Presencial e Check-in de Trabalho Externo (Panfletagem na rua e em empresas sem explicação verbal prévia):
1. **Diferenciação por Tipo de Ação (`tipo_checkin`):** Coluna adicionada em `public.eventos` com valores `'evento'` ou `'externo'`.
   - **Evento Presencial / Reunião:** Preserva o fluxo existente de avaliação do encontro (conteúdo apresentado) e confirmação de presença com sorteios durante o evento.
   - **Trabalho Externo / Panfletos:** Substitui as perguntas 4 e 5 pelas opções comerciais selecionadas:
     - *Pergunta 4:* "[Nome], o que mais chamou sua atenção no nosso material?" (Opção 4B: sorteio de prêmios, parcelas no bolso, consórcio, curiosidade).
     - *Pergunta 5:* "Pensando nos seus planos, como você prefere dar o próximo passo?" (Opção 5A: simulação gratuita no WhatsApp, tirar dúvidas com consultor, em até 3 meses, apenas sorteio).
     - *Tela Final:* Confirmação de cadastro com Número da Sorte e mensagem informando que a equipe entrará em contato pelo WhatsApp para divulgar o resultado dos sorteios e apresentar oportunidades exclusivas, com botão direto para o WhatsApp da equipe (`wa.me`).
2. **Regra de Unicidade e Exclusividade de Evento Externo Ativo:** Só pode haver 1 evento externo ativo simultaneamente no sistema. Trigger e Server Action garantem que ao salvar ou ativar um evento externo, qualquer evento externo anterior é automaticamente desativado.
3. **QR Code Fixo Permanente (`/qr/externo`):** Criado QR Code fixo permanente para gráficas e materiais impressos. O link físico impresso nunca muda (`/qr/externo`) e sempre resolve em tempo real para a ação externa ativa.
4. **Painel de QR Codes (`/admin/configuracoes/qr-codes`):** Card em destaque com visualização do QR Code dos panfletos, status do evento externo ativo conectado, botões de copiar link, testar e download em SVG e PNG de alta resolução (1200px) para a gráfica.
5. **Relatório e Migration:** Migration `324_eventos_checkin_externo_panfletos_qr_fixo.sql` e relatório em `docs/relatorios-fases/CHECKIN-EXTERNO-PANFLETOS-E-QR-FIXO.md`.

### Atualização 324 — Parcela Reduzida 50% e 60%, Cotas Oficiais e Scroll no Robô Simulador (20/10/2026)

Implementada a flexibilização e integridade comercial completa das parcelas reduzidas e cotas do catálogo:
1. **Suporte a Parcela Reduzida 50% e 60%:** Grupos ativos com parcelas reduzidas agora suportam nativamente as opções de 50% e 60% da integral. A linha da tabela pública (`/grupos`) oferece seletor instantâneo na coluna de 1ª parcela, e o painel de ajustes exibe menu direto e discriminado com os centavos exatos de cada modalidade.
2. **Homologação das Tabelas Oficiais:** Grupos 5488 e 1563 atualizados com base nos PDFs oficiais da Racon. Inativadas cotas residuais de números redondos (seed de junho/2026) e sincronizadas as grades completas (8 créditos distintos em Prorrogada e Diluída para o 5488; 6 créditos oficiais para o 1563).
3. **Correção do Robô Simulador:** Adicionada rotina de scroll suave para carregar 100% dos cards de cotas via lazy-load no simulador Newcon, extração dinâmica de múltiplos percentuais reduzidos (`tem_parcela_reduzida` e `percentuais_parcela_reduzida`) e inativação automática de cotas obsoletas.
4. **Backfill em Lote no Supabase:** 20 grupos ativos atualizados com `percentuais_parcela_reduzida = [50, 60]` e 256 cotas ativas populadas com `parcela_reduzida_50` e `parcela_reduzida_60`. Relatório em `docs/relatorios-fases/RELATORIO-PARCELAS-REDUZIDAS-COTAS-OFICIAIS-E-ROBO.md`.

### Atualização 323 — Visibilidade de Grupos por Franquia e Reajuste em Lote (20/10/2026)

Implementada a separação e controle em lote de grupos do catálogo entre o SaaS e as Franquias:
1. Controle de Visibilidade: Coluna `visivel_franquia` em `grupos_consorcio` e sincronização N:N com `empresa_grupos_config`. Grupos não enviados ou marcados como ausentes pelo SaaS deixam de ser listados no ERP da franquia (`/erp/grupos`), eliminando a exibição de grupos históricos/desativados sem cotas.
2. Ações em Lote no SaaS (`/platform/grupos`): Seleção múltipla via checkboxes na tabela, permitindo em um único clique "Não Enviar / Deixar Ausente da Franquia", "Liberar para Franquia" e "Marcar Valor / Reajuste Atualizado".
3. Atualização Automática de Valores e Prontidão: Grupos com cotas sincronizadas passam a ter seu reajuste anual e valor marcados como atualizados no ano corrente (`ano_ultimo_reajuste = 2026`), com amarração das modalidades padrão e tipo oficial, atingindo 100% de prontidão ("Disponível para Venda").
4. Migration 323 aplicada com sucesso no Supabase e homologada. Relatório em `docs/relatorios-fases/RELATORIO-2026-10-20-CATALOGO-GRUPOS-VISIBILIDADE-FRANQUIA-E-REAJUSTE.md`.

### Hotfix 322 — Repasse em competência diferente e parcelas de cotas existentes (19/10/2026)

Importação e releitura identificam parcela única por empresa, administradora,
grupo/cota, titular, etapa e saldo, mesmo quando a competência prevista difere
do recebimento. Cadastros mínimos pelo PDF continuam novas parcelas na cota
existente, preservando beneficiário/percentual comprovados e parcelas pagas.
O vínculo manual mantém pendência quando falta saldo, sem reverter a seleção
nem liquidar valor excedente. Seletores restringem opções ao grupo/cota.

Exceção autorizada pelo titular: cotas antigas de controle podem reconhecer
exclusivamente parcelas reais de PDF com recebimento, mediante autorização
append-only por cota, empresa e participante. DUO permanece sem faturamento
de venda; suas parcelas reais são destinadas a Eroni. Outros cadastros de
controle continuam bloqueados e não se projetam comissões hipotéticas.
Migration 322 aplicada no Supabase canônico com conciliação assistida: dez
novos vínculos em 15/10 e continuidade de Pedro em 05/10, sem novos cadastros
de cliente/venda/cota ou alterações de caixa e pagamentos. Interface publicada
na main em `ed4c1f02`, deployment `dpl_FU9Xyns9HGhEgnzqBrs5aaxGj2nD`
READY e smoke autenticado HTTP 200 com bundle corrigido. Implantação registrada no
relatório `docs/relatorios-fases/HOTFIX-2026-10-19-REPASSE-VINCULOS-COTAS-EXISTENTES.md`.

### Importação assistida — antigos do Eroni (19/10/2026)

Três PDFs foram arquivados em `repasse_relatorios_antigos`, sem conciliação
financeira: 23 clientes incompletos e 44 cotas novas para o Eroni. As 37
chaves grupo/cota preexistentes, inclusive Fernando e demais consultores,
permaneceram integralmente preservadas. Não houve novas comissões, receita
ou alteração financeira. Duas cotas contempladas receberam data 19/10/2026 e
crédito provisório R$ 1,00 por autorização expressa do titular, com observação
para correção posterior. Operação transacional assistida, sem alterar schema,
RPC pública, RLS ou código de aplicação. Relatório:
`docs/relatorios-fases/IMPORTACAO-2026-10-19-ERONI-ANTIGOS-CONTROLE.md`.

### Página pública de privacidade (19/10/2026)

A rota `/privacidade` usa `gauchinho-app/src/app/privacidade/page.tsx`, conforme
a estrutura App Router existente em `src/app`. O conteúdo foi fornecido pelo
titular em `pagep.tsx` e preservado integralmente, incluindo informações sobre
WhatsApp/Meta, contato e a âncora `#exclusao`. A página não grava dados nem
altera autenticação, permissões, RLS ou schema. A resolução de domínio existente
continua aplicável. Deploy de produção concluído na Vercel; GET anônimo no
domínio `www.gauchinhoconsorcios.com.br/privacidade` confirmou HTTP 200 e as
onze seções da política em 19/10/2026. Publicação e evidências:
`docs/relatorios-fases/PUBLICACAO-2026-10-19-PAGINA-PRIVACIDADE.md`.

### Módulo Operacional — Robôs e Automações no ERP das Franquias (19/10/2026)

Implementado o módulo canônico `/erp/robos` dedicado às automações inteligentes da franquia:
1. **Robô de Lances Automáticos (Newcon / Racon):** Aplica ofertas de lance automáticas a cada nova venda uma vez por mês e reavalia/atualiza os lances da carteira a cada 6 meses, refletindo em tempo real na tela de Lances do ERP (`/erp/lances`).
2. **Robô de Boletos Mensais (Download & Armazenamento):** Baixa e salva automaticamente os boletos em PDF de todas as parcelas ativas da franquia no portal Newcon/Racon e os vincula diretamente à carteira do cliente no ERP (`/erp/clientes`), habilitando envio automático via WhatsApp.

A navegação foi integrada em `ERP_OPERATIONAL_ROUTES` (`id: "robos"` com dependência em `vendas` ou `grupos`), com ícone `Bot` no menu da franquia e guard canônico em `requireErpRouteAccess("robos")`. A interface reúne cards com KPIs operacionais, aba de mapeamento de telas Newcon, histórico de execuções com logs em tempo real e modal de configuração de credenciais protegidas com criptografia AES-256-GCM.
Relatório de fase: `docs/relatorios-fases/RELATORIO-2026-10-19-MENU-ROBOS-ERP-FRANQUIA.md`.

### Hotfix — versão única da API WhatsApp/Meta (18/10/2026)

O SDK do Embedded Signup em `/erp/whatsapp` recebe a mesma versão usada nas
chamadas Graph do servidor, derivada exclusivamente de `WHATSAPP_GRAPH_VERSION`
com padrão `v26.0`. A variável pública histórica de versão não sobrescreve mais
o SDK. URLs internas dos popups da Meta não são construídas pela aplicação.
O titular informou ter salvo os domínios no painel; consulta Graph v26.0
confirmou app_domains com apex e www. Hotfix publicado na Vercel com build e
TypeScript aprovados; smoke autenticado confirmou HTTP 200 e SDK v26.0,
webhook respondeu ao desafio com HTTP 200. A geração real do QR ainda exige
validação interativa do Embedded Signup. Não há migration nem alteração de dados.
Validação e publicação: `docs/relatorios-fases/HOTFIX-2026-10-18-WHATSAPP-VERSAO-META.md`.

### Hotfix — importação de repasse com diferença de total (18/10/2026)

O parser preserva todas as linhas do PDF quando sua soma difere do total do
documento, registrando alerta em vez de bloquear o upload. A entrada continua
usando exclusivamente o total do PDF. A conferência exibe soma das linhas,
total recebido e diferença, inclusive após reabrir o relatório. Arquivos
distintos na mesma competência continuam independentes, com idempotência por
empresa e hash do arquivo.

A migration forward-only `313_repasse_divergencia_total_nao_bloqueante.sql`
mantém a sincronização canônica e transforma exclusivamente a falta de saldo
para completar uma linha em pendência persistida, sem reverter o relatório e
sem criar baixa excedente. Outros erros continuam abortivos. Não há backfill
nem alteração de fatos financeiros históricos. Implementação e testes locais
concluídos. Na retomada autorizada de publicação, a migration 313 já constava
aplicada no Supabase canônico; os corpos das três funções foram confirmados
idênticos ao arquivo local por MD5, com execução pública/autenticada bloqueada
para o helper privado. Código enviado à main em `b695b65a`, deployment
`dpl_Ca2TndfkReUViGdY8ZiiuYbovpTw` READY e rota de Repasse homologada com
HTTP 200 autenticado em produção. O PDF original ainda depende de reenvio pelo
operador para validação dos seus dados específicos.
Relatório: `docs/relatorios-fases/HOTFIX-2026-10-18-REPASSE-TOTAL-DIVERGENTE.md`.

### Fase 310 — WhatsApp Cloud API multiempresa / coexistência (18/10/2026)

Integração oficial do WhatsApp (Cloud API) sob app único da Meta
`MENSAGENS GAUCHINHO` (App ID 1412730744263214), modelo BSP: cada franquia
conecta o PRÓPRIO número por Embedded Signup (config_id 1582891326394697,
featureType `whatsapp_business_app_onboarding`, coexistência via QR). Dados por
`empresa_id` com RLS (`can_read/can_write_tenant_internal`); token cifrado em
AES-256-GCM reutilizando `src/lib/automacoes/robos/cryptoService`. Webhook único
`/api/whatsapp/webhook` (assinatura X-Hub-Signature-256) roteado por
`phone_number_id` → empresa. Tabelas `empresa_whatsapp_conexoes` e
`whatsapp_mensagens` (migração `310_whatsapp_cloud_api_multiempresa.sql`).
Módulo ERP `whatsapp` (`/erp/whatsapp`): conectar, atendimento 1:1, campanhas por
template e histórico. Rotas `/api/erp/whatsapp/conectar` e `/api/erp/whatsapp/enviar`.
Migração 310 aplicada sob transação atômica (BEGIN/COMMIT) no Supabase canônico
(`eaeuoynprurmmulzhydt`), tabelas criadas com RLS e policies ativas, pgcrypto/gen_random_uuid()
confirmado, módulo ERP `whatsapp` habilitado para a empresa Gauchinho e smoke HTTP 200
autenticado homologado em `/erp/whatsapp`.
Relatório completo de publicação: `docs/relatorios-fases/FASE-310-WHATSAPP-CLOUD-API-HOMOLOGACAO.md`.
O smoke autenticado acima foi local. Em 18/10/2026, o commit `558f70db` foi enviado
à main e publicado no deployment `dpl_8VuDJxPfDxtmuAcjwHZo4SvP8qGu`, com build,
TypeScript e lint direcionado aprovados. O GET do webhook no domínio de produção
retornou HTTP 200 e corpo exato `123`; token inválido retornou 403. O App Secret
local foi recusado pela Meta (HTTP 401/OAuth 190). Sua correção, cadastro na Vercel
(Production e Preview), novo deploy e assinatura do webhook na Meta permanecem
pendentes. O QR ainda não foi homologado em produção; evidências estão no relatório.

Atualização de 18/10/2026: o App Secret original foi validado pela Meta (HTTP 200,
App ID confirmado) e cadastrado na Vercel em Production e Preview. Novo deployment
`dpl_6fVq43Zdphnk6jm8DRpzaoJXPLJ2` publicado com build e TypeScript aprovados.
POST de assinatura Meta retornou `success: true`; consulta posterior confirmou
`active: true`, callback de produção e os campos `messages`, `smb_message_echoes`
e `smb_app_state_sync` (a Meta informou versão efetiva `v26.0`). Em produção,
GET retornou 200/`123`, verify token inválido 403, POST vazio com HMAC válido 200
e assinatura inválida 401. Smoke autenticado de `/erp/whatsapp` retornou 200,
com botão de conexão e App ID/config ID esperados. Infraestrutura pronta para
o titular iniciar o QR; conexão real do número e troca de mensagens dependem
da conclusão do Embedded Signup e ainda não foram homologadas.


### Fase 308 — Central de Robôs de Importação Multiportal (18/10/2026)

A arquitetura de Robôs de Automação & Importação Multiportal com Playwright,
runner desacoplado em background e coordenação atômica por leasing transacional
foi implantada e homologada em produção no Supabase canônico (`eaeuoynprurmmulzhydt`).
Tabelas criadas: `robo_configuracoes`, `robo_execucoes`, `robo_mapeamentos`,
`robo_runner_lease`, com índices e funções RPC `robo_runner_adquirir`, `robo_runner_liberar`
e `reivindicar_proxima_execucao_robo` (com `FOR UPDATE SKIP LOCKED`, `SET search_path = public`
e isolamento RLS). Credenciais cifradas via AES-256-GCM. Gestão administrativa
disponível em `/admin/configuracoes/robos-importacao`.
Relatório: `docs/relatorios-fases/FASE-308-CENTRAL-ROBOS-IMPORTACAO.md`.

### Hotfix — recuperação e preservação do Superadmin (18/10/2026)

A migration 307 foi aplicada ao Supabase canônico e a autoridade global da
identidade original do titular foi recuperada por manutenção identificada,
autorizada e auditada. A validação de vínculos preserva o papel PLATFORM
preexistente quando o formulário legado envia master como admin_empresa;
promoção pela API e remoção/inativação/transferência pelo fluxo tenant continuam
bloqueadas. SQL direto não pode remover o último vínculo Superadmin ativo.
Alterações de autoridade em empresa_usuarios registram antes/depois e autoria.
Contagens e hashes de 30 tabelas foram preservados; painel Platform, Empresas,
Usuários e ERP/Vendas responderam HTTP 200 em smoke autenticado. A correção
funciona no deployment existente, sem alteração de senha nem deploy de frontend.
Relatório: `docs/relatorios-fases/HOTFIX-2026-10-18-RECUPERACAO-SUPERADMIN.md`.

### Diagnóstico — acesso do Superadmin à Plataforma (18/10/2026)

A análise somente leitura da conta do titular confirmou identidade e vínculo
ativos, porém com papel `admin_empresa`/`COMPANY`, incompatível com o host
global. Nenhum vínculo `super_admin` foi encontrado; o papel global permanece
ativo. A edição tenant de usuários pode regravar o papel a partir do perfil
legado master, mas a autoria e a data da troca não foram comprovadas pela
auditoria consultada. A recuperação precisa conciliar a autorização global
com o guard de papéis tenant da migration 145 e preservar os administradores
empresariais. Nenhuma correção ou alteração em produção foi executada.
Relatório: `docs/relatorios-fases/ANALISE-2026-10-18-ACESSO-SUPERADMIN.md`.

### Fase 306 — Relatórios antigos sem receita e comissões (09/10/2026)

O importador de repasse tem modo Antigos com consultor obrigatório, clientes
incompletos, vendas somente_controle/afeta_faturamento=false e cotas definitivas.
Relatórios ficam em repasse_relatorios_antigos, separados da conciliação financeira.
Previsões de comissão e conversão de venda para faturamento são bloqueadas no banco.
Grupos ausentes são locais, inativos e pendentes; não se inventam prazo ou assembleia.
Relatórios repetidos reutilizam cotas e preservam os vínculos existentes.
Data da venda: menor data de alocação da cota encontrada nos PDFs importados.
Relatório: docs/relatorios-fases/FASE-306-REPASSE-ANTIGOS-CONTROLE.md.


### Hotfix — Grupos únicos no filtro de Vendas (09/10/2026)

O filtro de grupos de Vendas, Cotas e Boletos utiliza `grupo_id` como identidade,
reunindo variações históricas de código do mesmo grupo. O nome do catálogo da
venda prevalece na apresentação; snapshots das cotas permanecem preservados.
Grupos com UUIDs diferentes continuam separados mesmo com número igual.
Relatório: `docs/relatorios-fases/HOTFIX-2026-10-09-FILTRO-GRUPOS-VENDAS.md`.

### Hotfix — renderização de Vendas para o master (09/10/2026)

O seletor de consultores de Vendas usa uma declaração de função para normalizar
buscas, evitando acesso antes da inicialização na primeira renderização com
dados. A rota física `/erp/vendas` revalida o módulo pelo guard canônico, assim
como a rota dinâmica anterior. O diagnóstico autenticado encontrou HTTP 500
em Vendas e HTTP 200 em Minhas Comissões; identidade e vínculo administrativo
estavam ativos. Após publicação, ambas as rotas retornaram HTTP 200 no smoke
autenticado da conta informada. Não há alteração de dados, permissões ou regras financeiras.
Validação e publicação registradas em
`docs/relatorios-fases/HOTFIX-2026-10-09-RENDERIZACAO-VENDAS-MASTER.md`.

### Aba "Controle de Boletos" em Vendas e Cotas (09/10/2026)

A tela `/erp/vendas` passa a disponibilizar duas abas operacionais:
1. **Vendas & Cotas:** Visualização financeira e gerencial das vendas e cotas definitivas.
2. **Controle de Boletos:** Gestão do ciclo de boletos por competência (mês):
   - **Filtros Operacionais:** Mês de referência, Consultor, Grupo, Cota, Busca livre e Status do Boleto (*Aguardando Baixa*, *Baixado*, *Enviado*).
   - **Ações em 1 Clique:** Botão "Baixar" (registra baixa da administradora), botão "Enviar" (marca enviado e baixado direto), botão "WhatsApp" (abre mensagem pronta e registra envio) e botão "Desfazer".
   - **Histórico Geral:** Modal que consolida todos os meses passados de envio/baixa daquela cota.
   - **Banco e Schema:** Tabela `vendas_boletos_envios` com RLS por `empresa_id` (Migration 305).
Relatório: `docs/relatorios-fases/ABA-CONTROLE-BOLETOS-ERP-VENDAS-2026-10-09.md`.

### Filtros por Consultor, Grupo e Cota no ERP Vendas (09/10/2026)

A tela `/erp/vendas` (Vendas & Cotas Definitivas) passa a contar com um painel unificado de filtros operacionais combináveis:
- **Consultor / SDR:** Filtro por participante comercial principal ou secundário.
- **Grupo:** Filtro por código de grupo de consórcio cadastrado ou referenciado.
- **Cota:** Busca específica por número da cota.
- **Mês de Referência & Busca Geral:** Preservados e integrados com botão de limpeza rápida ("Limpar filtros").
O valor vendido, comissões geradas e valor para empresa recalculam em tempo real com base nos filtros ativos. Relatório: `docs/relatorios-fases/FILTROS-CONSULTOR-GRUPO-COTA-ERP-VENDAS-2026-10-09.md`.

### Hotfix — destino do primeiro acesso de parceiro comercial (30/09/2026)

O parceiro comercial autenticado não recebe permissões de backoffice. Quando o
login padrão chega a `/admin`, o layout resolve o papel do vínculo N:N ativo e
redireciona `parceiro_comercial` à `/area-parceiro`, sem ampliar acessos nem
usar `usuarios.perfil` como autorização. Relatório:
`docs/relatorios-fases/HOTFIX-DESTINO-PARCEIRO-COMERCIAL-2026-09-30.md`.

### Hotfix — criação de usuário com menu Fechamento dos Sócios (30/09/2026)

A constraint de `empresa_usuarios.erp_modulos_visiveis` passa a aceitar o ID
canônico `conta-corrente-socios`, usado pelo menu exibido como “Fechamento dos
Sócios”. A correção elimina a rejeição da inserção de um novo vínculo quando o
tenant possui o módulo Financeiro habilitado. A migration 301 é forward-only,
não altera vínculos existentes e não concede novos acessos por si só. Relatório:
`docs/relatorios-fases/HOTFIX-CRIACAO-USUARIO-FECHAMENTO-SOCIOS-2026-09-30.md`.
Até a aplicação isolada da migration no histórico remoto reconciliado, a action
repete exclusivamente essa gravação sem o atalho rejeitado, preservando a
criação do vínculo N:N sem retornar erro 500.

### Edição auditada da data do pagamento (30/09/2026)

O modal de edição de contas pagas no Fechamento dos Sócios e em Contas a Pagar
permite ao usuário Master corrigir `pago_em`. A alteração é tenant-aware,
auditada e rejeita datas futuras ou pertencentes a períodos societários já
lacrados. Quando existe saída de caixa vinculada, a correção preserva o livro
append-only por lançamentos compensatórios, sem alterar ou excluir o movimento
original. Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-30-EDITAR-DATA-PAGAMENTO-CONTA.md`.

### Edição da data de pagamento no fechamento (30/09/2026)

A lista de despesas do fechamento permite corrigir a data efetiva de pagamento dentro do formulário de edição da conta. A alteração move a despesa para o mês correspondente, exige conta paga, bloqueia datas futuras e respeita o lacre de períodos já fechados. Relatório: `docs/relatorios-fases/EDICAO-DATA-PAGAMENTO-FECHAMENTO-2026-09-30.md`.

### Crédito de comissões de sócios e preservação do caixa para despesas (30/09/2026)

Em `/erp/minhas-comissoes`, participantes identificados como sócios em `empresa_socios` possuem fluxo específico para preservar a dinâmica societária real: ao creditar ou conferir a comissão gerada, o sistema realiza a baixa contábil da previsão gerando o crédito do sócio (`financeiro_pagamentos`), porém **sem gerar movimentação de saída bancária** (`financeiro_conta_movimentos`). Com isso, os recursos continuam 100% disponíveis na conta bancária da empresa no ERP para pagamento de despesas operacionais do negócio. A saída bancária no ERP fica restrita ao momento em que a **transferência de retirada** for efetivamente realizada (registrada no Fechamento dos Sócios em `/erp/fechamento-socios` ou transferência de equalização). Relatório: `docs/relatorios-fases/AJUSTE-COMISSOES-SOCIOS-CREDITO-TRANSFERENCIA-2026-09-30.md`.

### Hotfix — cadastro e edição de usuários resilientes a schema pendente (30/09/2026)

O Admin de Usuários resolve o perfil técnico `parceiro` para o papel N:N
`parceiro_comercial`, sem conceder permissões de equipe. Também identifica a
ausência de `empresa_usuarios.pode_estornar_contas`, introduzida pela migration
101. Em ambientes que ainda não possuem essa coluna, a listagem não falha após
salvar e o cadastro mantém o vínculo canônico N:N com `empresa_id`,
`usuario_id` e `papel_id`; apenas configurações operacionais posteriores ficam
indisponíveis até a migration ser aplicada. Nenhuma identidade, vínculo ou dado
existente é alterado pelo fallback. Relatório:
`docs/relatorios-fases/HOTFIX-USUARIOS-SCHEMA-PENDENTE-2026-09-30.md`.

### Buscas operacionais em repasse, cotas e fechamento (30/09/2026)

O seletor de vínculo do repasse permite pesquisar a comissão aberta por cliente, grupo, cota, competência e parcela. A busca de Vendas e Cotas filtra tanto as vendas quanto as cotas definitivas. As listas abertas de despesas do fechamento possuem filtro local por descrição, fornecedor, centro de custo, data ou valor. As pesquisas ignoram acentos e aceitam palavras combinadas. Relatório: `docs/relatorios-fases/BUSCAS-REPASSE-COTAS-DESPESAS-2026-09-30.md`.

### Ajuste manual de parcelas de comissão (28/09/2026)

O Master pode redistribuir parcelas não pagas de uma venda, mantendo parcelas pagas protegidas. A distribuição pode ser igual ou personalizada nas quatro primeiras parcelas. Relatório: `docs/relatorios-fases/AJUSTE-MANUAL-PARCELAS-COMISSAO-2026-09-28.md`.

### Ações nas listas de contas do fechamento (28/09/2026)

As tabelas de contas abertas no fechamento permitem editar dados cadastrais e excluir com motivo obrigatório, reutilizando as regras e a auditoria de Contas a Pagar. Relatório: `docs/relatorios-fases/ACOES-EDITAR-EXCLUIR-LISTAS-FECHAMENTO-2026-09-28.md`.

### Cards expansíveis no fechamento (28/09/2026)

Os cards do resumo no painel de fechamento abrem os lançamentos correspondentes na própria página: despesas, impostos, repasses, receitas de evento, movimentos de caixa e comissões. Cada card de sócio também permite abrir todos os lançamentos da comissão guardada, além da visão mensal. Relatório: `docs/relatorios-fases/CARDS-EXPANSIVEIS-FECHAMENTO-2026-09-28.md`.

### Lista expansível de comissões e previsão do mês atual (28/09/2026)

Os quadros de comissão guardada e aguardando liberação abrem o detalhamento por mês dentro do fechamento. Previsões pendentes da competência atual também são exibidas, individualmente por cota, inclusive quando possuem mesmo cliente, etapa e valor. Relatório: `docs/relatorios-fases/LISTA-COMISSOES-E-PREVISAO-SETEMBRO-2026-09-28.md`.

### Lista expansível de despesas no fechamento (28/09/2026)

O demonstrativo mensal de despesas no fechamento permite abrir, na própria página, as contas pagas do mês ou de um centro de custo. A lista mostra data de baixa, descrição, fornecedor, centro e valor, usando somente o mesmo conjunto operacional já usado no rateio. Relatório: `docs/relatorios-fases/LISTA-EXPANSIVEL-DESPESAS-FECHAMENTO-2026-09-28.md`.

### Comissões guardadas e futuras no fechamento (28/09/2026)

Os cards individuais do fechamento mostram a origem mensal da comissão já guardada e, separadamente, as previsões futuras aguardando liberação. A comissão futura é calculada pelo saldo ainda não pago de previsões não canceladas posteriores ao mês atual e permanece fora do acerto presente. Relatório: `docs/relatorios-fases/COMISSOES-GUARDADAS-E-FUTURAS-FECHAMENTO-2026-09-28.md`.

### Navegação e conciliação do fechamento (28/09/2026)

Cards, meses e categorias do painel de fechamento são navegáveis e encaminham, em nova aba, à lista correspondente de lançamentos. A lista de contas recebe filtros de URL por pagamento e centro de custo; “Sem categoria” encaminha ao cadastro de centros. O saldo bancário é tratado como posição de movimentos registrados: contas pagas pela empresa sem saída vinculada passam a ser uma pendência explícita que bloqueia o lacre até conciliação por conta e comprovante reais. Relatório: `docs/relatorios-fases/NAVEGACAO-E-CONCILIACAO-FECHAMENTO-2026-09-28.md`.

### Tela única de fechamento dos sócios (28/09/2026)

Para não haver dois demonstrativos concorrentes, `/erp/fechamento-socios` é a única interface de conferência e decisão societária. A rota histórica `/erp/conta-corrente-socios` apenas redireciona para ela; seus dados e actions permanecem preservados para cálculo e auditoria. Menu e links financeiros usam o painel único. Relatório: `docs/relatorios-fases/TELA-UNICA-FECHAMENTO-SOCIOS-2026-09-28.md`.

### Painel de fechamento: despesas, consultores e metas (28/09/2026)

O painel de fechamento societário também apresenta uma visão mensal simples: despesas pagas por centro de custo, teto configurado, comparação com o mês anterior e alerta de excesso; e evolução comercial de consultores ativos/novos, vendas, crédito vendido e repasses recebidos. Contas abertas, futuras e guias fiscais continuam fora da despesa partilhada. As metas mensais de consultores, vendas e crédito usam a tabela multiempresa `metas_comerciais`, incluindo o novo indicador `consultores_cadastrados`, e são gravadas apenas por action autorizada. Migration 300 aplicada no Supabase. Relatório: `docs/relatorios-fases/PAINEL-FECHAMENTO-DESPESAS-CONSULTORES-METAS-2026-09-28.md`.

### Fase 297 — RPC de fechamento restrita ao servidor (28/09/2026)

O fechamento antigo em Contas a Pagar foi desativado e sua RPC deixou de ser
executável pelo cliente autenticado. A RPC de corte também não é acessível
diretamente pelo navegador: somente a action autorizada no servidor, após
verificar o tenant ativo e `gerenciar_financeiro`, chama o wrapper reservado à
`service_role`. O wrapper valida o vínculo N:N ativo em `empresa_usuarios` e
repassa a identidade Auth à RPC transacional. A migration 297 foi aplicada no
Supabase; a Gauchinho segue sem fechamento registrado. As migrations 294–297
foram marcadas como aplicadas no histórico após conferência dos objetos; 289–293
permanecem pendentes. Relatório:
`docs/relatorios-fases/FASE-297-RPC-FECHAMENTO-SOMENTE-SERVIDOR.md`.

### Fases 295–296 — Corte societário lacrado e retirada comprovada (28/09/2026)

O painel `/erp/fechamento-socios` reúne o primeiro acerto acumulado em quatro
passos: lucro comum dos consultores abate somente despesas operacionais pagas,
o restante segue o percentual societário, comissões individuais e adiantamentos
pessoais compõem o direito de cada sócio, e o caixa mostra separadamente a
reserva fiscal, o lucro remanescente e o valor deixado pelos sócios para gastos
futuros. O lucro e o extrato exigem referências de conferência. Retiradas
positivas exigem comprovante de transferência e geram saída bancária junto ao
registro do corte, atomicamente. O saldo individual remanescente é transportado
para o período seguinte.

O novo corte é imutável, contínuo por empresa e protegido por idempotência e
trava transacional. Gatilhos por `empresa_id` rejeitam receitas, despesas
pagas, comissões e movimentos retroativos até a data lacrada; contas abertas
anteriores podem ser pagas depois, sem alterar seus valores originais. Ajustes
posteriores pertencem ao período seguinte. As migrations 295 e 296 foram
executadas por SQL direto no banco ligado e registradas no histórico; nenhum fechamento foi criado para a
Gauchinho. O primeiro corte continua bloqueado pelas conciliações de repasse,
origem das despesas atribuídas a Eroni e ajuste histórico de R$ 9.300. A
interface ainda não foi implantada em produção. Relatórios:
`docs/relatorios-fases/FASE-295-REGISTRO-E-LACRE-FECHAMENTO-SOCIOS.md` e
`docs/relatorios-fases/FASE-296-RETIRADAS-ATOMICA-FECHAMENTO-SOCIOS.md`.

### Fase 294 — Teto mensal de despesas por centro de custo (28/09/2026)

O centro de custo passa a aceitar `limite_mensal` opcional, validado no banco e
na action do tenant. O painel principal apura, por `empresa_id` e centro, apenas
contas pagas no mês de `pago_em`, excluindo abertas, excluídas e guias já
cobertas pela reserva fiscal. Mostra gasto, teto e sobra ou excesso em linguagem
simples. Acima de 80% gera atenção; acima de 100% gera alerta alto. É alerta
informativo, sem bloquear pagamento. A Central dos Sócios apresenta cards para
todos os meses do histórico, com tipos de despesas pagas e destaque do excesso
por tipo, usando o teto atual como referência. A estrutura da migration 294
foi executada no banco por SQL direto com autorização do titular e registrada
no histórico de migrations; a Gauchinho
recebeu tetos iniciais pela média dos meses com pagamentos em cada centro:
Administrativo R$ 10.921,33, Eventos R$ 6.108,95, Investimento R$ 3.869,75 e
Salário R$ 2.225,00. Impostos permanece sem teto. A aplicação foi compilada em
um preview Vercel em estado Ready, sem alteração do domínio de produção.
Produção também tem migrations 289–293 pendentes no histórico. Relatório:
`docs/relatorios-fases/FASE-294-TETO-MENSAL-CENTROS-CUSTO-DASHBOARD.md`.

### Complemento 28/09/2026 — Somente contas pagas no primeiro acerto

O titular definiu que o primeiro acerto entre sócios considera somente contas
efetivamente pagas; lançamentos futuros e em aberto ficam fora do rateio. A
auditoria encontrou 14 contas de Eroni, R$ 21.773,01, baixadas em sequência
em 24/09 embora vençam de 30/09 a 07/11, sem comprovantes ou movimento de
caixa vinculado. O titular autorizou estornar as 12 com vencimento após 30/09,
somando R$ 16.473,01. A transação usou a RPC auditada, com pré e pós-conferência;
12 logs de estorno foram verificados. As contas pagas passaram a 126, total de
R$ 84.838,29. As duas contas de 30/09 ficaram pagas. Outra conta de R$ 79 de
Fernando tem vencimento em 2029, provável erro de data a revisar separadamente. No
código local, contas em aberto e guias fiscais saem do rateio e a baixa antes
do vencimento exige confirmação explícita na interface e no servidor.
Relatório: `docs/relatorios-fases/ANALISE-2026-09-28-FECHAMENTO-SOCIOS-EMPRESA.md`.

### Análise 28/09/2026 — Primeiro fechamento dos sócios com caixa centralizado

A análise somente leitura da Gauchinho identificou que o acerto atual usa
despesas pagas sem descontar previamente a margem comum dos consultores,
atribui recursos pessoais pelo pagador registrado e inclui guias fiscais no
rateio operacional. A proposta separa guarda das comissões na PJ, titularidade
individual, margem comercial comum, adiantamentos pessoais e reserva fiscal.
O usuário confirmou que comissões dos sócios ficam sob guarda da empresa, que
as baixas anteriores não foram saques reais, que Fernando adiantou R$ 9.790,61
do bolso, que duas guias consomem a reserva e que o primeiro corte acumula o
histórico até 28/09. As duas guias foram marcadas para abater R$ 9.680,25 da
reserva fiscal; saldo pela fórmula atual: R$ 669,45. A conciliação identificou
um repasse confirmado de R$ 17.961,66 sem entrada no extrato auxiliar e contas
pagas sem saídas nesse extrato. O código local bloqueia o fechamento antigo
quando há imposto reservado ou comissão elegível e mostra um aviso na Central.
Não houve migration, novo movimento de caixa, fechamento ou implantação.
Relatório: `docs/relatorios-fases/ANALISE-2026-09-28-FECHAMENTO-SOCIOS-EMPRESA.md`.

### Projeto 26/09/2026 — Tour guiado do SaaS e ERP

O projeto do tour guiado estabelece uma demonstração comercial de 11 paradas, do evento com check-in e sorteio promocional simulado ao lead, grupo, proposta, venda, comissão e caixa, incluindo a captação pelo “Seja Parceiro” e a gestão do modelo solicitado versus perfil de comissão vigente. A master Sorriso serve ao piloto interno; interessados externos usarão uma credencial demo compartilhada, restrita à leitura de dados fictícios em tenant separado, com progresso independente por sessão. A biblioteca “Explorar por área” explica benefício, controle e modo de uso dos módulos disponíveis. Depois do contrato, o dono recebe a trilha executiva na própria master e cada usuário recebe lições segundo seu vínculo `empresa_usuarios`, papel, plano e permissões efetivas; o progresso real é isolado por usuário e `empresa_id`. O guia não concede permissões nem altera regras operacionais. A Plataforma tem escopo global próprio e só é explicada, não navegada, pelo login demo. O planejamento, as fases e os critérios de aceite estão em `docs/projetos/TOUR-GUIADO-SAAS-ERP.md`; registro desta fase em `docs/relatorios-fases/PROJETO-2026-09-26-TOUR-GUIADO-SAAS-ERP.md`.

### Hotfix operacional 294 — Classificação em Meus contatos

Contatos privados agora podem ser classificados diretamente por empresa e
profissão, além de tags persistidas em `contatos_usuario`. A listagem oferece
filtros combináveis e paginação de 100 registros, evitando o teto de 1.000
linhas da API; mantém as atualizações protegidas pelo mesmo escopo de empresa e
usuário, e as tags também acompanham o contexto ao enviar um contato para lead.

Relatório: `docs/relatorios-fases/HOTFIX-294-CLASSIFICACAO-MEUS-CONTATOS.md`.

### Hotfix operacional 293 — Contraste de Meus contatos na Gauchinho

A tabela de contatos importados usa cores explícitas sobre sua superfície clara
mesmo dentro do painel escuro da Gauchinho. Cabeçalho, linhas, dados, ícones e
ações permanecem legíveis após importações CSV ou VCF, sem alterar escopo de
empresa, usuário ou dados dos contatos.

Relatório: `docs/relatorios-fases/HOTFIX-293-CONTRASTE-MEUS-CONTATOS-GAUCHINHO.md`.

### Hotfix operacional 25/09/2026 — ERP e amostra fictícia da master Sorriso

O onboarding SaaS pode persistir `erp_habilitado` e `modulos_erp_selecionados` antes da configuração canônica `erp_sistema`. O resolvedor do ERP usa esses campos como compatibilidade somente quando `erp_sistema` não existe; a configuração explícita continua prioritária. Na master Sorriso, `erp_sistema` foi alinhado aos 12 módulos da assinatura ativa do Plano Profissional e o responsável principal passou a herdar os módulos autorizados pelo tenant (`erp_modulos_visiveis = NULL`). A amostra usa IDs estáveis, nomes `[DEMO]`, nenhum contato real, uma venda sem efeito no faturamento e a baixa financeira transacional para três despesas fictícias. Os dados permanecem exclusivamente sob `empresa_id` da Sorriso. Relatório: `docs/relatorios-fases/HOTFIX-2026-09-25-ERP-AMOSTRA-SORRISO.md`.

### Hotfix de segurança 25/09/2026 — Isolamento comercial entre masters

Leads e propostas usam RLS com `can_read_tenant_internal(empresa_id)`; os registros históricos sem `empresa_id` pertencem apenas à Gauchinho. O dashboard, o pipeline, as listas, exportações e ações de leads exigem o tenant ativo do host. Grupos e cotas mostrados no dashboard seguem as concessões de administradoras da empresa. As RPCs `SECURITY DEFINER` de upsert de leads aceitam somente `service_role`, e a adoção de leads legados é exclusiva da Gauchinho. As migrations são `289_isolamento_rls_leads_propostas_por_empresa.sql` e `290_restringir_rpc_upsert_lead_tenant.sql`. Relatório: `docs/relatorios-fases/HOTFIX-2026-09-25-ISOLAMENTO-RACON-SORRISO.md`.

### Hotfix operacional 290 — Contraste da landing de parceiros Racon

Nos hosts Racon Sinop e Racon Sorriso, a landing pública de parceiros mantém as superfícies claras e ações azuis do modelo. O título do hero e o conteúdo do bloco Network passam a ter texto branco explícito sobre seus gradientes azuis, preservando o texto escuro dos cards brancos. Login, recuperação e cadastro seguem o tema Racon existente. Relatório: `docs/relatorios-fases/HOTFIX-290-CONTRASTE-LANDING-PARCEIROS-RACON.md`.

### Validação operacional 24/09/2026 — Fluxo completo do app de indicação

Após o Hotfix 288, o acesso real de uma conta existente e a criação de uma conta sintética confirmaram cadastro público, login inicial e repetido por CPF, painel, extrato, envio de indicação, listagem e logout em produção. O lead e os vínculos comerciais sintéticos foram removidos; identidade e vínculo técnico remanescentes ficaram inativos porque um gatilho legado impede a exclusão física de `empresa_usuarios`. Relatório: `docs/relatorios-fases/VALIDACAO-2026-09-24-FLUXO-APP-INDICADOR.md`.

### Hotfix operacional 289 — Tema Racon claro na tabela pública de Grupos

A camada de aparência operacional passa a cobrir todas as rotas públicas Racon, exceto a home, as landings de parceiros e o telão de sorteio ao vivo, que possuem composição própria. Ela resolve cores por domínio e aplica superfícies claras, tipografia escura de alto contraste, campos brancos, tags coerentes e botões na cor primária da marca. Relatório: `docs/relatorios-fases/HOTFIX-289-TEMA-RACON-TABELA-GRUPOS.md`.

### Hotfix operacional 288 — Login do app de indicação com identidade Auth técnica

O app apresenta o CPF como entrada principal e aceita e-mail de contato apenas por compatibilidade. Resolve a identidade Auth vinculada a `usuarios.auth_user_id` e autentica com a senha informada, inclusive para cadastros legados cujo Auth usa e-mail técnico baseado no CPF. A recuperação recebe CPF e envia um link ao e-mail de contato da identidade ativa do tenant, sem revelar a existência do cadastro. A resolução permanece restrita ao vínculo ativo `empresa_usuarios` da empresa do host e a participante e indicador ativos. Painel, indicação, comissões e convidados usam o resolvedor canônico do indicador; comissões seguem o participante selecionado por ele. Nenhuma credencial ou dado comercial é regravado no login. Relatório: `docs/relatorios-fases/HOTFIX-288-LOGIN-APP-INDICADOR-CREDENCIAL-TECNICA.md`.

### Fase 286 — Revisão técnica temporária e somente leitura

Para avaliação externa durante negociação, o host global admite um revisor em `plataforma_revisores_tecnicos`, sem vínculo `empresa_usuarios` e com expiração em 30 dias. O proxy autoriza somente `/platform/revisao` em requisições de leitura, e a página oferece consultas paginadas a dados existentes de empresas, usuários, leads, propostas, grupos e vendas. A identidade usa perfil técnico neutro `parceiro`; as migrations 287–288 bloqueiam `INSERT`, `UPDATE` e `DELETE` em tabelas públicas mesmo diante de políticas legadas permissivas, inclusive após expiração. O superadmin provisiona e administra a conta exclusiva em `/platform/acessos-cadastro`: a tela lista os revisores, permite gerar senha temporária com troca obrigatória, inativar/reativar e prorrogar a expiração por 30 dias. Todas as ações conferem o registro do revisor e a autorização de superadmin no servidor. Relatório: `docs/relatorios-fases/FASE-286-REVISAO-TECNICA-SOMENTE-LEITURA.md`.

### Hotfix operacional 292 — Importação resiliente de contatos iCloud

A importação de Meus contatos consolida telefones normalizados repetidos antes
do `upsert` e grava arquivos grandes em lotes. O escopo continua limitado à
empresa e ao usuário da sessão; assim, exportações VCF do iCloud com cartões
repetidos não interrompem a importação nem criam contatos duplicados.

Relatório: `docs/relatorios-fases/HOTFIX-292-IMPORTACAO-CONTATOS-ICLOUD.md`.

### Hotfix operacional 291 — Contraste do CRM e Agenda Racon

No painel administrativo dos tenants Racon, os filtros rápidos e o banner de
foco do Pipeline/Funil passam a ter superfície clara e texto escuro legível. O
calendário da Agenda também define pares explícitos de fundo e texto para dias
livres, com compromisso, bloqueados e sem horário. A regra é limitada a
`.tenant-admin-racon`, sem modificar processos comerciais, disponibilidade,
permissões ou dados. Relatório:
`docs/relatorios-fases/HOTFIX-291-CONTRASTE-CRM-AGENDA-RACON.md`.

### Hotfix operacional 290 — Contraste da landing de parceiros Racon

Nos hosts Racon Sinop e Racon Sorriso, a landing pública de parceiros mantém as superfícies claras e ações azuis do modelo. O título do hero e o conteúdo do bloco Network passam a ter texto branco explícito sobre seus gradientes azuis, preservando o texto escuro dos cards brancos. Login, recuperação e cadastro seguem o tema Racon existente. Relatório: `docs/relatorios-fases/HOTFIX-290-CONTRASTE-LANDING-PARCEIROS-RACON.md`.

### Validação operacional 24/09/2026 — Fluxo completo do app de indicação

Após o Hotfix 288, o acesso real de uma conta existente e a criação de uma conta sintética confirmaram cadastro público, login inicial e repetido por CPF, painel, extrato, envio de indicação, listagem e logout em produção. O lead e os vínculos comerciais sintéticos foram removidos; identidade e vínculo técnico remanescentes ficaram inativos porque um gatilho legado impede a exclusão física de `empresa_usuarios`. Relatório: `docs/relatorios-fases/VALIDACAO-2026-09-24-FLUXO-APP-INDICADOR.md`.

### Hotfix operacional 289 — Tema Racon claro na tabela pública de Grupos

A camada de aparência operacional passa a cobrir todas as rotas públicas Racon,
exceto a home, as landings de parceiros e o telão de sorteio ao vivo, que
possuem composição própria. Ela resolve cores por domínio e aplica superfícies
claras, tipografia escura de alto contraste, campos brancos, tags coerentes e
botões na cor primária da marca. A correção remove somente o vazamento visual
do gradiente escuro legado da Gauchinho Consórcios; catálogo, cálculos,
autorização e dados multiempresa permanecem inalterados. Relatório:
`docs/relatorios-fases/HOTFIX-289-TEMA-RACON-TABELA-GRUPOS.md`.

### Hotfix operacional 288 — Login do app de indicação com identidade Auth técnica

O app apresenta o CPF como entrada principal e aceita e-mail de contato apenas por compatibilidade. Resolve a identidade Auth vinculada a `usuarios.auth_user_id` e autentica com a senha informada, inclusive para cadastros legados cujo Auth usa e-mail técnico baseado no CPF. A recuperação recebe CPF e envia um link ao e-mail de contato da identidade ativa do tenant, sem revelar a existência do cadastro. A resolução permanece restrita ao vínculo ativo `empresa_usuarios` da empresa do host e a participante e indicador ativos. Painel, indicação, comissões e convidados usam o resolvedor canônico do indicador; comissões seguem o participante selecionado por ele. Nenhuma credencial ou dado comercial é regravado no login. Relatório: `docs/relatorios-fases/HOTFIX-288-LOGIN-APP-INDICADOR-CREDENCIAL-TECNICA.md`.

### Fase 286 — Revisão técnica temporária e somente leitura

Para avaliação externa durante negociação, o host global admite um revisor em `plataforma_revisores_tecnicos`, sem vínculo `empresa_usuarios` e com expiração em 30 dias. O proxy autoriza somente `/platform/revisao` em requisições de leitura, e a página oferece consultas paginadas a dados existentes de empresas, usuários, leads, propostas, grupos e vendas. A identidade usa perfil técnico neutro `parceiro`; as migrations 287–288 bloqueiam `INSERT`, `UPDATE` e `DELETE` em tabelas públicas mesmo diante de políticas legadas permissivas, inclusive após expiração. O superadmin provisiona e administra a conta exclusiva em `/platform/acessos-cadastro`: a tela lista os revisores, permite gerar senha temporária com troca obrigatória, inativar/reativar e prorrogar a expiração por 30 dias. Todas as ações conferem o registro do revisor e a autorização de superadmin no servidor. Relatório: `docs/relatorios-fases/FASE-286-REVISAO-TECNICA-SOMENTE-LEITURA.md`.

### Hotfix operacional 283 — Conferência financeira delegada e origem do Caixa PJ

O usuário com responsabilidade financeira pode confirmar a baixa de comissões de qualquer participante da empresa, com autoria preservada na auditoria. O demonstrativo do Caixa PJ passa a expor a origem comercial dos recursos — impostos retidos e comissões/repasses de vendedores — sem confundir essa composição com o saldo bancário após movimentações. Relatório: `docs/relatorios-fases/HOTFIX-283-MASTER-CONFERENCIA-E-ORIGEM-CAIXA-PJ.md`.

### Hotfix operacional 284 — Origem corporativa obrigatória para pagamentos de comissões

Contas vinculadas a participantes não podem mais ser escolhidas como conta de saída de pagamento de comissão; o servidor valida a mesma regra. Isso evita que uma comissão seja marcada como paga sem ter saído do Caixa PJ. Relatório: `docs/relatorios-fases/HOTFIX-283-MASTER-CONFERENCIA-E-ORIGEM-CAIXA-PJ.md`.

### Hotfix operacional 282 — Baixa canônica em vínculos de repasse

Vínculos criados pelo relatório de repasse, inclusive em releituras posteriores ao recebimento, passam a acionar a baixa financeira canônica e a recalcular a elegibilidade das comissões participantes. A confirmação de recebimento continua sendo uma declaração exclusiva do próprio participante; gestores podem pagar, mas não confirmar em seu nome. Relatório: `docs/relatorios-fases/HOTFIX-282-REPASSE-BAIXA-E-CONFERENCIA-PROPRIA.md`.

### Hotfix operacional 287 — Rolagem superior do Pipeline CRM

O quadro Kanban do Pipeline Comercial passa a apresentar uma barra horizontal
acima das colunas sempre que elas excedem a largura disponível. A barra superior
e a rolagem nativa do quadro são sincronizadas nos dois sentidos e recalculadas
após filtros, mudanças de foco ou redimensionamento, permitindo navegar pelas
etapas sem descer até o fim dos cards.

Relatório: `docs/relatorios-fases/HOTFIX-287-ROLAGEM-SUPERIOR-PIPELINE-CRM.md`.

### Evolução operacional 286 — Meus contatos e conversão segura em lead

O painel administrativo inclui o menu tenant-aware **Meus contatos**. A tabela
`contatos_usuario` preserva os telefones importados por usuário e empresa, com
RLS e unicidade por telefone normalizado. CSV e VCF podem ser importados e os
campos empresa/profissão editados. A conversão em lead resolve o vínculo ativo
`empresa_usuarios` no servidor e chama a RPC canônica de upsert por telefone,
atribuindo o usuário autenticado como responsável sem aceitar responsável ou
empresa confiados ao navegador.

Relatório: `docs/relatorios-fases/FASE-286-MEUS-CONTATOS-IMPORTACAO-LEAD.md`.
### Hotfix operacional 285 — Versões resumidas em arquivos independentes

A escolha **Arquivos independentes** não remove mais a preferência pela versão
resumida. Quando ambas estão marcadas, a plataforma emite um PDF resumido por
grupo; como cada arquivo contém somente o seu grupo, não há consolidação ou
perda de condições entre grupos distintos.

Relatório: `docs/relatorios-fases/HOTFIX-285-RESUMIDA-ARQUIVOS-INDEPENDENTES.md`.

### Evolução operacional 284 — PDFs independentes por grupo

Na geração de propostas multigrupo, além de unificar ou separar as folhas em
um único documento, o consultor pode escolher **Arquivos independentes**. O
sistema produz um PDF completo para cada grupo, preserva cotas do mesmo grupo
no mesmo arquivo e guarda cada objeto no Storage privado como versão gerada da
proposta. A tela disponibiliza um link de download por grupo ao término da
emissão.

Relatório: `docs/relatorios-fases/FASE-284-PDFS-INDEPENDENTES-POR-GRUPO.md`.

### Hotfix operacional 283 — Separação explícita para toda proposta multigrupo

Ao gerar PDF com dois ou mais grupos, inclusive a combinação Imóvel + Veículo,
o consultor passa a ver a escolha de apresentação. **Separar por grupo** é a
opção inicial segura e cria uma capa única com uma folha por grupo; a versão
resumida fica indisponível nesse modo porque não comporta os detalhamentos
individuais.

Relatório: `docs/relatorios-fases/HOTFIX-283-PDF-MULTIGRUPO-SEPARADO.md`.

### Hotfix operacional 282 — Modal de PDFs isolado do card arrastável

O painel de PDFs das propostas do Pipeline CRM é renderizado diretamente no
`body` por portal, fora do card Kanban arrastável. Isso elimina conflito de
stacking context e repintura causado pela transformação visual do card. O
carregamento da lista também deixou de usar transições aninhadas e passa a ter
estado explícito, evitando reaberturas e piscadas.

Relatório: `docs/relatorios-fases/HOTFIX-282-MODAL-PDFS-CRM-ESTAVEL.md`.

### Hotfix operacional 281 — Escolha de agrupamento no PDF por identificação comercial do grupo

O modal de geração de proposta passa a identificar grupos equivalentes também
pelas categorias publicadas e pelo código comercial, além da modalidade técnica.
Assim, grupos legados exibidos como `VEÍCULO` no catálogo apresentam
corretamente a escolha **Unificar** ou **Separar por grupo**, inclusive quando
o PDF resumido estiver marcado.

Relatório: `docs/relatorios-fases/HOTFIX-281-ESCOLHA-AGRUPAMENTO-PDF.md`.

### Evolução operacional 280 — Histórico privado de PDFs no Pipeline CRM

O card do Pipeline CRM passa a oferecer o atalho **PDFs**, que reúne as propostas
vinculadas ao lead. A equipe pode visualizar ou baixar o PDF atual gerado pelo
sistema e enviar versões em PDF para o histórico de cada proposta. Os objetos
permanecem no bucket privado `propostas-pdf`; a tabela tenant-aware
`propostas_arquivos` guarda somente metadados, vínculo composto com a proposta
e autoria. URLs de leitura e download são assinadas, de curta duração, e nunca
expõem arquivos entre empresas.

Relatório: `docs/relatorios-fases/FASE-280-HISTORICO-PDFS-PROPOSTAS-CRM.md`.

### Evolução operacional 279 — Proposta de grupos separada por folha

Ao gerar proposta com mais de um grupo do mesmo tipo de bem, o consultor pode escolher **Unificar** ou **Separar por grupo**. A escolha é persistida em `propostas.dados_simulacao`. No modo separado, o PDF mantém uma capa e um resumo únicos, mas cria uma folha exclusiva para cada grupo, agregando somente suas próprias cotas e preservando início, prazo e condições independentes.

Relatório: `docs/relatorios-fases/FASE-279-PROPOSTA-GRUPOS-SEPARADA-POR-FOLHA.md`.

### Correção operacional 278 — Adoção auditável de lead legado em proposta pública

A adoção de um lead anterior à tenantização deixou de depender de sinalização de sessão do banco. A RPC agora grava autorização/auditoria explícita por `lead_id` e `empresa_id` antes de executar a transição permitida `NULL → empresa`, que o gatilho aceita exclusivamente para esse par. O fallback da aplicação não altera escopo: qualquer falha na RPC é devolvida de modo seguro, sem duplicar ou cruzar dados de empresas.

Relatório: `docs/relatorios-fases/FASE-278-ADOOCAO-AUDITAVEL-LEAD-LEGADO.md`.

### Evolução operacional 277 — Telefone visível no card do Pipeline CRM

Os cards do Pipeline CRM exibem o WhatsApp do lead logo abaixo do nome, com máscara brasileira e normalização visual do DDI `+55`. A informação torna a identificação e a ação de contato imediatas sem abrir o detalhe do cadastro.

Relatório: `docs/relatorios-fases/FASE-277-TELEFONE-VISIVEL-CARD-PIPELINE.md`.

### Evolução operacional 276 — Atalho de proposta no card do Pipeline CRM

Cada card do Pipeline CRM oferece o atalho **Proposta**, aberto em nova aba, para a tela de grupos. O acesso transmite somente o identificador do lead; a página valida a sessão e o tenant do host antes de preencher nome e WhatsApp. Ao concluir o PDF, a consolidação canônica por telefone reutiliza o mesmo lead ativo e mantém proposta e simulação no seu histórico.

Relatório: `docs/relatorios-fases/FASE-276-ATALHO-PROPOSTA-CARD-PIPELINE.md`.

### Evolução operacional 275 — Proposta pública reutiliza lead ativo pelo telefone

O fluxo público de grupos resolve a empresa exclusivamente pelo host e passa a reutilizar o lead ativo já existente para o mesmo telefone, inclusive quando o registro histórico ainda não possuía `empresa_id`. A adoção de legado é transacional e estritamente limitada a `NULL → empresa` do host confiável, sem registro ativo concorrente naquela empresa e nunca entre empresas. A proposta e a simulação ficam vinculadas ao mesmo `lead_id`; clientes com venda ganha continuam abrindo uma nova negociação, como regra comercial canônica.

Relatório: `docs/relatorios-fases/FASE-275-REUSO-LEAD-ATIVO-PROPOSTA-GRUPOS.md`.

### Evolução operacional 274 — PDF de proposta de grupos recalculado no catálogo vigente

Propostas preliminares vinculadas ao simulador de grupos reaplicam a estratégia salva às taxas, fundo, seguro, cotas e modalidades vigentes no momento de emitir ou baixar o PDF. O arquivo em cache é renovado para essas propostas, preservando o mesmo comportamento tenant-aware em Gauchinho Consórcios e Racon Sinop. Vendas e contratações formalizadas permanecem fatos históricos sem recálculo.

Relatório: `docs/relatorios-fases/FASE-274-PDF-PROPOSTAS-CATALOGO-VIGENTE.md`.

### Evolução operacional 273 — Exclusão íntegra de leads vinculados ao Network

Os convites Network vinculados a um lead passam a ser removidos junto com ele por chave estrangeira `ON DELETE CASCADE`. As ações de exclusão individual e em lote mantêm também remoção explícita compatível com ambientes em atualização, eliminando o bloqueio de integridade sem deixar vínculos órfãos.

Relatório: `docs/relatorios-fases/FASE-273-EXCLUSAO-LEADS-CONVITES-NETWORK.md`.

### Evolução operacional 273 — Sincronização de ajustes de repasse e fechamento mensal

Decisões de ajuste de uma linha de repasse devem disparar a sincronização canônica de recebimento e das previsões de participantes. O estado de pagamento é consequência de `valor_elegivel` calculado a partir de recebimento alocado, nunca de valor apenas previsto. Na Conta-Corrente dos Sócios, a interface deve manter duas decisões separadas: contas abertas recebem recursos na conta PJ; despesas já pagas podem gerar transferência entre sócios. A tela de comissões expõe o estado de conferência como filtro próprio. Relatório: `docs/relatorios-fases/FASE-273-REPASSE-E-FECHAMENTO-MENSAL-SOCIOS.md`.

### Evolução operacional 272 — Fechamento didático de comissões, despesas e impostos dos sócios

A Conta-Corrente dos Sócios separa explicitamente propriedade da comissão,
imposto retido, valor líquido disponível, recurso aplicado em despesas e
transferência de equalização. O filtro sem sócio representa a visão consolidada
e o filtro individual não seleciona mais um sócio por padrão. A compensação
financeira aceita exclusivamente parcelas elegíveis/confirmadas, nunca
previsões. O resumo fiscal agrupa sócios e vendedores da empresa, mantendo
vendedores fora do rateio societário e demonstrando a reserva de impostos e
as guias registradas. Relatório:
`docs/relatorios-fases/FASE-272-FECHAMENTO-SOCIOS-COMISSOES-IMPOSTOS.md`.

### Evolução operacional 259 — Link público do indicador e cadastro conversacional

Cada indicador recebe o código curto aleatório `programa_indicadores.codigo_indicacao_curto`. O link compacto `/i/[codigo]` é compartilhado pelo painel do indicador e abre o mesmo cadastro conversacional usado no app. Antes da identificação, a página pública coleta a estratégia desejada e o prazo de utilização do crédito em `leads.estrategia_credito` e `leads.prazo_utilizacao_credito`, também registrados no histórico cronológico do lead. A resolução do código ocorre sempre junto ao `empresa_id` confiável do host; o cadastro cria ou atualiza o lead tenant-aware e vincula a indicação ao `indicador_id` do link, sem substituir uma atribuição existente de outro indicador.

### Evolução operacional 258 — Separação canônica de crédito vs. parcela, reconciliação de vendas e layout Racon Sinop no CRM

O CRM comercial (`/admin/crm` e `/admin/crm/pipeline`) passa a operar com tripla evolução de precisão, governança e identidade visual:
1. **Reconciliação de Vendas Fechadas e Auditoria Interativa:** Reconciliação bidirecional entre o ERP (`public.vendas`) e o CRM (`public.leads`), integrando o faturamento real do mês corrente (inclusive a venda de R$ 2.800.000,00 de Daiana Caruline Tasso) aos indicadores do funil e abrindo o modal interativo `CrmVendasFechadasModal` com detalhamento cota a cota (Migration 240).
2. **Separação Estrita de Crédito vs. Parcela:** Eliminação de contaminação de parcelas no valor de crédito dos negócios. A coluna `valor_parcela numeric(15, 2)` foi criada em `public.leads` (Migration 241) com saneamento de leads legados, permitindo que cada oportunidade armazene e exiba de forma isolada tanto o Crédito Pretendido (R$) quanto a Parcela Mensal (R$/mês) no Kanban, no Funil 3D, nos simuladores, no cadastro rápido e na edição de leads.
3. **Design Corporativo e Deconflito de Cores Racon Sinop:** Refatoração completa do design system para o modelo `raconsinop.com.br` (`tenant-admin-racon`). Cards da fila operacional e alertas agora utilizam tons pastéis de alto contraste com tipografia escura (#0f172a / #334155), inputs e formulários operam em fundo branco e o bloco do Funil 3D Executivo permanece preservado em degradê Deep Navy Racon (`#0c2340` a `#071526`) com iluminação neon verde e ciano.

### Evolução operacional 257 — Deduplicação estrita de leads por telefone, consolidação de histórico e fase Novo lead

A plataforma passa a operar com deduplicação atômica estrita de leads por telefone normalizado (Migrations 238 e 239). Quando um lead reingressa no funil por qualquer canal (formulários do site, calculadoras, eventos, sorteios ou IA), se ele estiver em andamento (não ganho), suas informações são unificadas sem duplicação: a etapa é obrigatoriamente reposicionada para *Novo lead* (`novo_lead`), os campos comerciais são atualizados com os valores recentes, todas as abordagens anteriores são preservadas cronologicamente em `historico_cadastros` e o campo `observacoes` retém exclusivamente a última observação informada. A única exceção que autoriza nova linha de lead é quando o registro anterior já se encontra no estado Ganho (*Venda fechada*), caso em que o negócio ganho permanece congelado e uma nova negociação independente é gerada para o cliente recorrente. A base de produção foi auditada e os 8 grupos de telefones duplicados legados foram consolidados com preservação de propostas e vínculos filhas.

### Evolução operacional 256 — Exclusão em lote de leads e transição irrestrita de etapas no CRM

A exclusão de leads no CRM passa a operar com integridade referencial em cascata sobre vínculos dependentes (`programa_indicacoes` via Migration 237) e tratamento estruturado `{ ok: boolean, deleted?: number, error?: string }` nas Server Actions, eliminando telas de erro do React em produção. A gestão de etapas do funil de vendas (`/admin/leads` e `/admin/leads/[id]`) foi desacoplada de exigências burocráticas de proposta/fechamento, permitindo aos consultores e administradores reclassificar qualquer lead diretamente entre as 12 etapas canônicas (tanto individualmente via dropdown inline quanto em lote). Leads anteriormente fechados ou ganhos que se encontravam alocados em etapas iniciais foram reclassificados e sincronizados para a etapa canônica *Venda fechada*.

### Evolução operacional 241 — Landing de parceiros e PWA de indicadores

O programa público de parceiros usa as comunicações Microfranqueado, Gerador de Negócios e Gerador de Possibilidades, mas toda entrada aprovada automaticamente inicia no perfil comercial canônico `INDICADOR` (Nível 1). Solicitações de nível superior são registradas para decisão exclusiva de administradores da Gauchinho; a landing nunca altera regra ou percentual homologado. A PWA do indicador exige credencial autenticada e vínculo `usuarios → empresa_usuarios → participantes_comerciais`, exibindo somente os próprios indicados e suas comissões. CPF isolado não é canal de acesso a dados financeiros.

O CTA do bloco institucional de franquia no template Racon Sinop e o novo módulo de Programa de Parceiros da home Gauchinho apontam para a mesma rota tenant-aware `/parceiros`.

A landing apresenta primeiro as páginas específicas de vantagens das três modalidades e só então oferece o cadastro. A migration 232 cria o perfil legado explícito `parceiro`, sem permissões de equipe; autorização e escopo continuam derivados de `empresa_usuarios`, permissões e módulos visíveis.

### Evolução operacional 243 — Funil comercial e qualificação de parceiros

As rotas públicas `/parceiros` e `/parceiros/[modelo]` passam a apresentar a proposta comercial completa do Programa de Parceiros, com condições, projeções transparentes e simulador de potencial baseado na premissa de comunicação de base líquida. Nenhum percentual de comissão é gravado ou homologado pelo frontend; as estimativas permanecem informativas e dependem da operação efetiva e das regras comerciais canônicas.

O cadastro conversacional passou a registrar, de forma tenant-aware em `programa_indicadores`, a qualificação comercial informada: experiência com consórcio, redes de relacionamento, potencial mensal, interesse no network, origem, página de origem e UTMs. Essas colunas são aditivas na migration 233 e preservam todos os registros existentes. A entrada comercial canônica continua `INDICADOR` (Nível 1); pedidos de outras modalidades continuam sujeitos à análise administrativa.

### Evolução operacional 244 — Landing de parceiros por família visual

O mesmo motor público das rotas `/parceiros` e `/parceiros/[modelo]` agora resolve a família visual do tenant em tempo de renderização. Quando o site ativo usa o modelo `racon_inspired`, a landing recebe composição clara com a paleta institucional azul do Racon Sinop, preservando integralmente conteúdo, cálculos de comunicação, rotas, cadastro e integração tenant-aware do programa Gauchinho. Nenhuma regra comercial é duplicada por domínio.

### Hotfix operacional 245 — Perfil técnico do parceiro no banco de produção

A migration 232 foi aplicada e registrada no Supabase de produção após a confirmação de que `usuarios_perfil_check` ainda não aceitava o perfil técnico `parceiro`. A restrição agora permite explicitamente `master`, `srd`, `imobiliaria`, `visualizador` e `parceiro`. Esse perfil não concede permissões: o acesso efetivo do indicador continua restrito pelo vínculo N:N `empresa_usuarios`, pelo papel e por `erp_modulos_visiveis`.

### Hotfix operacional 246 — Reenvio idempotente do cadastro de parceiro

O endpoint público de cadastro trata CPF já existente em `programa_indicadores` como atualização controlada, e não como erro de duplicidade. Telefone, chave PIX, dados de qualificação, origem e interesse comercial são atualizados no mesmo indicador e participante já vinculados ao tenant; a credencial e a senha existentes não são recriadas nem substituídas. Pedidos de Microfranqueado e Gerador de Negócios continuam gerando solicitação administrativa idempotente.

### Hotfix operacional 247 — Máscara de CPF no acesso mobile do indicador

O login do app do indicador mantém a autenticação canônica por dígitos, mas apresenta máscara brasileira `000.000.000-00` enquanto a pessoa digita. A ação de login continua removendo caracteres não numéricos no servidor antes de formar a credencial, sem alterar identidade, senha ou escopo de acesso.

### Evolução operacional 248 — Recuperação e redefinição de senha do indicador

O indicador pode solicitar recuperação pelo e-mail informado no cadastro, recebendo um link de uso único para criar nova senha e retornar ao painel mobile. Credenciais legadas que usavam e-mail técnico são migradas para o e-mail de contato somente durante essa recuperação. Administradores autorizados podem, em `/admin/participantes`, definir uma nova senha para participantes do tipo `INDICADOR`; a operação é tenant-aware e registrada em `participante_auditoria`, sem ampliar papéis, módulos ou escopo.

### Evolução operacional 242 — SEO Avançado, Metatags, Schema.org e Otimização para IA (GEO)

A plataforma passa a operar com infraestrutura canônica de SEO e GEO (Generative Engine Optimization para ChatGPT, Perplexity, Gemini, Claude e Copilot) ciente de múltiplos domínios públicos (`gauchinhoconsorcios.com.br` e `raconsinop.com.br`).
- `sitemap.xml` e `robots.txt` são gerados dinamicamente com base no host da requisição, isolando os catálogos públicos e eliminando conflitos de indexação e avisos de redirecionamento no Google Search Console.
- O `robots.txt` autoriza expressamente rastreadores de inteligência artificial (`GPTBot`, `PerplexityBot`, `Google-Extended`, `ClaudeBot`, `Applebot-Extended`), mantendo a proteção integral de rotas administrativas e privadas.
- O padrão `/llms.txt` e `/llms-full.txt` foi implantado com sínteses factuais sobre produtos, simulações, taxas e atuação em Sinop - MT.
- A verificação de domínio Google Search Console opera tanto por meta tag dinâmica quanto por interceptação automática de `/google[codigo].html`.
- Foram introduzidos dados estruturados Schema.org (`Organization`, `FinancialService`, `LocalBusiness`, `FAQPage`) e geo-tags específicas de Sinop MT para ambos os portais.

> [!IMPORTANT]
> **ESTADO-ALVO E CORREÇÕES OBRIGATÓRIAS**
> Antes de alterar tenancy, usuários, catálogo, sites, comissões, financeiro, Storage, RPCs ou migrations, leia também integralmente [`SAAS-ARQUITETURA-ALVO-E-PLANO-DE-CORRECAO.md`](./SAAS-ARQUITETURA-ALVO-E-PLANO-DE-CORRECAO.md). O documento descreve o estado-alvo e o plano de remediação; seus itens não devem ser interpretados como já implantados sem evidência no banco e no código.

> **Versão da Arquitetura:** 7.1.0
> **Data de Atualização:** 26/08/2026
> **Production code:** Fase 145 publicada em `main@4a3d3ee`; Supabase principal `eaeuoynprurmmulzhydt` alinhado de `001–144`.
> **Preview/isolado desta fase:** a branch `bwwgbmiwtrglbtxsdooi` permanece preservada como evidência de homologação da 083 até autorização separada de exclusão.
> **Fase atual:** catálogo central armazena grupos, categorias e créditos; site calcula parcelas; ERP preserva a proposta, aplica restrições locais e envia alterações estruturais para homologação Platform. Projeção de caixa opera sem conciliação bancária.
> **Vercel Production:** deployment funcional da Fase 145 `dpl_GRV1UgjBzLvwg4j3AZZgMcm1FjcW` está `READY`; os hosts público, `www` e Platform responderam pela Vercel.
> **Segurança:** o Platform Host continua global, sem fallback de tenant, e exige `is_platform_superadmin()`.

> **Projeto Físico:** `C:\Fernando Hugo\GAUCHINHO SITE`  
> **Repositório Git:** `https://github.com/msdfernandoh/GUACHINHO-SITE.git`

---

## 1. Visão Geral e Objetivo Arquitetural

O projeto **Gauchinho Site** foi transformado em uma **plataforma SaaS multiempresa de gestão e comercialização de consórcios**.

A plataforma suporta:
* **Multi-tenant (Multiempresa):** Múltiplas empresas de consórcio operando de forma isolada e segura.
* **Sites e Domínios:** Resolução de sites públicos por subdomínio, domínio customizado ou rota.
* **Branding por Empresa ou Parceiro:** Logotipos, cores, favicons, textos, menus públicos e administrativos configuráveis.
* **Catálogo Global de Administradoras:** Entidade global para administradoras (ex: Racon), compartilhando grupos e cotas habilitados por empresa.
* **Participantes Comerciais:** Vendedores, atendentes, consultores, gestores, indicadores, imobiliárias e parceiros.
* **Motor Configurável de Comissões e Repasses:** Programas de comissão da franquia por administradora, modalidade, plano e vigência.
* **Financeiro Completo e Caixa:** Separação entre parcela do cliente (paga à administradora), comissão da empresa e repasse ao participante.
* **Gestão, Metas, Tarefas e Auditoria Central:** Equipes comerciais, motor de apuração de metas por indicador canônico, acompanhamento de tarefas operacionais e trilha de auditoria com correlation ID.
* **Onboarding & Governança:** Governança exclusiva de concessões de administradoras por `PLATFORM_SUPERADMIN`, onboarding formalizado de novos tenants e runbook de operações.
* **Modo Demonstração Offline:** Download de simulador/planilha inteligente em HTML único e autônomo com a marca e os grupos autorizados da empresa ativa, permitindo simulações comerciais completas mesmo sem conexão com a internet.

---

## 2. Princípios de Preservação e Negócio

1. **Gauchinho Consórcios como Empresa 1:** A empresa Gauchinho Consórcios é a tenant número 1 da plataforma. Todos os dados existentes (`usuarios`, `leads`, `propostas`, `grupos_consorcio`, `grupos_cotas`, `contratacoes_online`, `agenda_eventos`, `indices_financeiros`) foram preservados integralmente.
2. **Padrão de Nomenclatura do Banco:** **Português snake_case** (`empresas`, `empresa_usuarios`, `papeis`, `permissoes`, `papel_permissoes`, `equipes`, `equipe_membros`, `metas_comerciais`, `tarefas_gestao`, `audit_logs_central`).
3. **Identidade N:N de Usuários:** Um usuário (`public.usuarios`) pode ter vínculo ativo com uma ou mais empresas através de `public.empresa_usuarios`.
4. **Desvinculação Técnica do Consultor:** A identidade de autenticação (`auth.uid()`) se conecta a `public.usuarios.auth_user_id`. Vendas e comissões apontam para perfis operacionais de participantes/consultores (`consultant_id` / `participant_id`), nunca para `auth.uid()` diretamente.
5. **Cota Definitiva:** O número definitivo da cota nasce `NULL` e é preenchido e auditado posteriormente ao processamento da adesão pela administradora.
6. **Imutabilidade do Caixa:** Lançamentos de caixa (`caixa_movimentos`) são estritamente append-only.
7. **Metas Não Gravam Realizado Fixo:** O realizado das metas é apurado dinamicamente a partir dos dados reais das vendas, propostas, comissões e recebimentos.

---

## 3. Modelo Relacional e Tabelas da Fundação SaaS

### Tabelas do Core SaaS (Fases 1 a 5 - Migrations 001–052)
- `empresas`, `empresa_dominios`, `empresa_branding`, `papeis`, `permissoes`, `papel_permissoes`, `empresa_usuarios`, `empresa_grupos_config`.

### Tabelas Comerciais e Vendas (Macrobloco B - Migration 053)
- `vendas`, `cotas_definitivas`.

### Tabelas do Motor de Comissões e Competências (Macrobloco C - Migration 054)
- `comissao_programas`, `comissao_regras_franquia`, `comissao_regras_participantes`, `comissao_previsoes_franquia`, `comissao_previsoes_participantes`.

### Correção operacional 185 — cardinalidade de cotas e competência comercial

- A tela de vendas consome `vendas 1:N cotas_definitivas` sem reconstruir uma cota agregada quando a relação PostgREST falha; cliente e consultor são derivados da venda canônica.
- Os cards mensais de vendas em **Minhas comissões** usam a competência de `data_primeira_parcela`, com `data_venda` como fallback para legado, e preservam deduplicação por venda e soma da quantidade de cotas.
- O programa vigente usado pelo perfil Sócio passa a conter também as regras Racon Automóvel já homologadas no catálogo veicular, mantendo resolução estrita por tipo e modalidade.

### Correção operacional 191 — relatório como confirmação do recebimento

- O item do PDF vinculado a `comissao_previsoes_franquia` passa a ser o fato operacional de baixa, com idempotência individual por linha.
- `financeiro_recebimentos` permanece append-only; valor classificado, saldo e status de conciliação são derivados dos itens e classificações financeiras inseridos no livro.
- Previsões esperadas ausentes em um relatório já importado permanecem abertas e recebem a classificação visual **Não veio no relatório** para conferência.
- A liberação da previsão do participante respeita também `cota_definitiva_id`, evitando que uma cota recebida libere outra cota da mesma venda.
- A tela de Comissões separa pendências, previsões futuras, histórico recebido e pagamentos, sem seleção massiva por checkboxes.

### Correção operacional 197 — cadastro não bloqueante e decisão de divergência

- CPF/CNPJ e telefone ausentes são pendências exclusivas do cadastro do cliente; o cadastro mínimo pelo PDF conclui atomicamente cliente, cota, comissão e vínculo, sem deixar o repasse ou a comissão pendentes por esses campos.
- Divergências de valor oferecem decisões distintas: ajustar a conciliação ao valor do relatório, manter os valores atuais e dar por ajustado, manter o sistema com crédito, ou cancelar a cota.
- As decisões permanecem tenant-aware, idempotentes e append-only em `erp_repasse_atencao_resolucoes`; o snapshot histórico da regra financeira não é sobrescrito.

### Correção operacional 198 — correção auditada de vínculo já baixado

- A alteração manual de um vínculo do PDF transfere, na mesma transação, a classificação da baixa para a previsão correta e recalcula liquidação e elegibilidade nas previsões anterior e nova.
- O valor do recebimento e o caixa não mudam; cada correção é registrada de forma append-only em `erp_repasse_vinculo_correcoes`.
- Se a comissão de participante relacionada já tiver pagamento, a troca é recusada até o estorno do pagamento, evitando saldo negativo ou compensação implícita.
- A migration 199 implementa a transferência por dois novos itens compensatórios (reversão negativa na previsão anterior e classificação positiva na nova), respeitando a proteção append-only de `financeiro_recebimento_itens`.
- A aba Valores divergentes oferece `Substituir vínculo e resolver`; ao escolher a parcela correta, vínculo, baixa, elegibilidade e lista de vinculados são atualizados na mesma operação.
- A migration 200 completa a baixa com o saldo ainda não classificado do próprio relatório, oferece busca textual nos seletores e permite encerrar `No sistema, fora do relatório` quando a mesma previsão possui baixa comprovada em outro PDF, sem liberar comissão em duplicidade.
- A migration 201 transforma a decisão explícita `Ajustar no sistema` em atualização canônica auditada: empresa, participante, elegibilidade, saldo e detalhamento fiscal passam a derivar do valor adotado do relatório; o snapshot preserva valor anterior, novo, resolução e data.
- A migration 202 corrige por lançamentos compensatórios os destinos bancários de comissões dos sócios, vincula a conta particular ao participante beneficiário para pagamentos futuros e mantém um extrato filtrável de entradas e saídas por conta.

### Operação de Catálogo 216 — reajuste anual de grupos no SaaS Platform

- A listagem de grupos do Platform (`admin.gauchinhoconsorcios.com.br` / `/platform/grupos`) calcula automaticamente o marco de 1 ano desde a primeira assembleia e destaca em âmbar os grupos que completaram aniversário no ano corrente e necessitam de reajuste (`⚠ Reajuste: Mês de [Mês]`).
- A migration 216 adiciona as colunas `ano_ultimo_reajuste` e `data_ultimo_reajuste` em `grupos_consorcio` e a RPC segura `rpc_marcar_grupo_reajustado`.
- No fluxo de reajuste com regra **VARIÁVEL**, o usuário pode informar o percentual ou o novo valor de qualquer cota, recalculando a alíquota e propagando o novo crédito em lote para todas as demais cotas do grupo.
- No fluxo **FIXO**, a alíquota cadastrada no grupo é aplicada a todas as cotas com 1 clique.
- O botão **Já Reajustado** atualiza o ano do último reajuste e remove a tag de atenção imediatamente sem alterar valores históricos.

### Operação de Catálogo 217 — atualização ágil de vagas em lote no SaaS Platform

- A listagem de grupos do Platform (`admin.gauchinhoconsorcios.com.br` / `/platform/grupos`) conta com o botão **⚡ Atualizar Vagas em Lote** no cabeçalho e atalho interativo nas células de vagas.
- Modal dedicado com visualização tabular completa de todos os grupos do catálogo, busca instantânea por código, filtros inteligentes (`Todos`, `Com Vagas`, `Sem Vagas`, `Alterados`) e resumo operacional de grupos com e sem vagas.
- Edição direta de `vagas_disponiveis` por input numérico ou botões ágeis de incremento e decremento rápido (`-1`, `+1`, `+10`, `Zerar`, `Restaurar`), destacando em badge verde/vermelho a variação planejada e quantidade de grupos modificados.
- Migration 217 (`217_grupos_atualizacao_vagas_lote.sql`) com RPC atômica `rpc_platform_atualizar_vagas_grupos_lote`, validação de `is_platform_superadmin()`, auditoria de `vagas_atualizado_em` e `updated_at`, e fallback seguro na Server Action `atualizarVagasGruposLotePlatformAction`.
- Quando `vagas_disponiveis <= 0`, o sistema e os sites públicos automaticamente exibem a tag `Aguardando novas vagas`, refletindo a disponibilidade real em tempo real.

#### Operação Comercial 218 — conversão de propostas em contratações no Login, ERP e Site

- No fluxo de simulação e contratação do site (`/proposta/[token]`), a etapa de documentos (`step === 'docs'`) permite ao cliente ou consultor selecionar explicitamente entre **Apenas Proposta** (salva a proposta comercial para análise, gerando resumo e PDF sem forçar pagamento) e **Contratação** (avança para pagamento e materializa a contratação formal).
- Na Área de Login do site (`/admin/propostas` e `/admin/propostas/[id]`), cada proposta possui o botão **Marcar Contratada**, que aciona a Server Action `marcarPropostaContratadaAction` e redireciona direto para a tela de contratação `/admin/contratacoes/[id]`.
- Criação do módulo de Propostas no ERP (`/erp/propostas` e `/erp/propostas/[id]`), com visão gerencial, cards de métricas, busca textual e botão direto **Marcar Contratada**, encaminhando para a fila de formalização em `/erp/contratacoes/[id]`.
- Migration 218 (`218_converter_proposta_em_contratacao.sql`) introduz a RPC atômica e idempotente `rpc_converter_proposta_em_contratacao`, gerando protocolo sequencial `GC-YYYY-XXXXXX`, preservando integridade por tenant, migrando documentos de `propostas_documentos` para `contratacoes_documentos` e atualizando o status da proposta para `Contratada`.

### Operação Multi-tenant 219 — Área de Login e Backoffice em Domínios de Parceiros (Racon Sinop)

- Correção do proxy Next.js (`proxy.ts`): expansão de `partnerOperationalPaths` para suportar `/admin`, `/erp`, `/login`, `/esqueci-senha`, `/definir-senha`, `/auth`, `/contratar`, impedindo o rewrite indevido do backoffice para a página inicial institucional do parceiro (`/parceiro/[slug]`).
- Todos os usuários ativos vinculados à Gauchinho possuem acesso ao painel administrativo e ao ERP navegando a partir de domínios públicos de parceiros (ex.: `raconsinop.com.br`).
- A regra canônica de governança e privacidade de CRM é preservada: consultores com a flag `leads_apenas_proprios` visualizam exclusivamente seus próprios leads atribuídos, enquanto administradores, gestores e sócios visualizam a totalidade dos leads.
- Pipeline unificado de cookies de autenticação `@supabase/ssr` no proxy, assegurando proteção automática de rotas (`/admin` e `/erp` não autenticados redirecionam para `/login?next=...`) e renovação contínua da sessão.
- Identidade visual dinâmica: `getResolvedTenant()` absorve `PARCEIRO_SITE_ID_HEADER` e carrega o nome do parceiro ("Racon Sinop") e o tema claro Racon (`racon_inspired`, azul `#0066cc`) nos layouts de login, admin e ERP.


### Evolução financeira 192 — contas da empresa e equalização dos sócios

> Correção operacional 188: `financeiro_estornos` concede somente leitura
> tenant-aware ao papel autenticado para sustentar a visão segura do extrato dos
> sócios; escrita continua exclusiva das RPCs financeiras.

- Repasses recebidos são lançados no livro auxiliar append-only da conta bancária empresarial selecionada; estornos geram lançamentos compensatórios na mesma conta.
- Pagamentos de comissão podem agrupar parcelas do mesmo beneficiário, debitam uma conta da empresa e mantêm conta interna de destino opcional para colaboradores.
- Sócios possuem extrato interno derivado de comissões, despesas empresariais pagas pessoalmente e transferências de equalização; esse extrato não representa saldo bancário pessoal.
- Transferências entre contas da empresa não alteram o caixa consolidado. Transferências entre sócios podem liquidar parcialmente as instruções imutáveis de um fechamento.

### Tabelas Financeiras e Caixa (Macrobloco D - Migration 055)
- `financeiro_recebimentos`, `financeiro_recebimento_itens`, `financeiro_pagamentos`, `financeiro_pagamento_itens`, `financeiro_compensacoes`, `caixa_movimentos`.

### Tabelas de Gestão, Metas e Auditoria (Macrobloco E - Migration 056)
- `equipes`, `equipe_membros`, `metas_comerciais`, `tarefas_gestao`, `audit_logs_central`.

### Hardening transversal (Migrations 057–059)
- identidade canônica `auth.uid()` → `usuarios.auth_user_id` → `empresa_usuarios`;
- leitura tenant para `admin_empresa`, `gestor`, `consultor` e `visualizador`;
- escrita tenant somente para `admin_empresa` ou Platform Superadmin;
- 68 policies explícitas nas 18 tabelas internas, sem `FOR ALL`;
- integridade lógica cross-tenant por triggers;
- `caixa_movimentos` e `audit_logs_central` protegidos como append-only.

### Platform Host (sem migration)
- `admin.gauchinhoconsorcios.com.br` é um contexto global `PLATFORM`, não uma linha de `empresa_dominios` e nunca aponta para a tenant Gauchinho;
- o proxy decide o host antes de consultar tenant, não injeta `x-tenant-empresa-id`/`x-tenant-slug` e não permite fallback de empresa;
- anônimo é direcionado a `/login`; após autenticação, somente o RPC canônico `is_platform_superadmin()` autoriza o painel master existente (`/admin/empresas` e `/admin/administradoras`);
- `admin_empresa`, `gestor`, `consultor` e `visualizador` recebem 403; rotas operacionais ficam indisponíveis nesse host.

### Motor canônico e financeiro transacional (Migrations 060–063)
- regras de franquia e de participante independentes, sem percentual/default comercial implícito;
- seleção determinística por tenant, administradora explícita, vigência da venda, modalidade, opção de cota e plano/condição;
- precedência do beneficiário: participante específico, organização específica e regra genérica, com falha obrigatória em ambiguidade;
- bases permitidas: percentual sobre crédito ou valor fixo, com cronograma configurável e snapshot imutável da regra/versão;
- conversão contratação→venda→cota→previsões em RPC PostgreSQL atômico;
- recebimento e pagamento em RPCs com locks, idempotência, aritmética `numeric` e elegibilidade proporcional ao caixa da franquia efetivamente liquidado;
- compensações, consumos, cancelamentos de crédito e estornos registrados como eventos append-only; nenhum pagamento líquido negativo;
- `operacoes_idempotentes`, `financeiro_compensacao_movimentos`, `financeiro_estornos` e view `financeiro_compensacoes_saldos`;
- a formalização multicotas reconstrói respostas em retry a partir dos fatos persistidos e nunca atualiza `operacoes_idempotentes`, preservando sua semântica append-only (migration 181);
- a conciliação de repasse lista previsões abertas da mesma administradora em qualquer competência e permite cadastro administrativo mínimo de cliente/cota; grupos ausentes nascem locais, inativos e fora do site, com pendências cadastrais explícitas (migration 182);
- a quantidade informada na formalização materializa o mesmo número de registros em `cotas_definitivas`; a venda conserva apenas o vínculo comercial comum, enquanto cada cota possui ID, valor, parcela, número, cronograma de franquia/participante, contemplação, cancelamento e estorno independentes; a soma dos cronogramas por cota preserva exatamente o total contratado (migration 183);
- o cadastro mínimo de uma linha antiga do repasse é independente de regra de comissão: cria cliente, grupo local inativo, cota e previsão do consultor usando exatamente o valor do relatório; o contrato do banco força o modo sem regra inclusive para clientes de interface antigos (migration 184);
- a tela de vendas é orientada à cota: cada `cotas_definitivas` gera uma linha operacional própria, com valor, parcela, prazo, número, status, contemplação e cancelamento independentes; a venda pai mantém somente os dados comerciais compartilhados e o total contratado (Fase 188);
- o compartilhamento visual de propostas consulta o payload público sanitizado e gera a imagem conforme a mesma seleção do link (`resumida` ou `completa`), incluindo grupos e dados financeiros correspondentes; o menu público conserva o rótulo curto `Indicação` e o formulário usa rótulos de alto contraste (Fase 189);
- listagens operacionais de cotas usam renderização dinâmica e consultas administrativas `no-store`, impedindo que a tela de Vendas reutilize um retrato anterior enquanto comissões e demais módulos já refletem novas cotas (Fase 190);
- estado: aplicado ao projeto principal em 11/08/2026 após auditoria final e autorização explícita.

### Fechamento técnico da base (Migrations 064–066 — aplicadas em Produção)
- `064_retencao_historico_comercial_financeiro`: FKs de fatos comerciais, financeiros, caixa, auditoria e gestão trocadas de `CASCADE` para `RESTRICT`; relações configuráveis ambíguas permanecem inalteradas.
- `065_storage_privado_tenant_aware`: os buckets privados `propostas-pdf` e `contratacoes-documentos` passam a autorizar pelo registro de negócio e pelas funções canônicas `can_read_tenant_internal`/`can_write_tenant_internal`, preservando os caminhos legados sem migração destrutiva de objetos.
- `066_auditoria_runtime_transacional`: eventos de fatos críticos são append-only na mesma transação por trigger de banco; metadata contém somente campos alterados, sem valores sensíveis. `correlation_id` preserva `x-correlation-id`/`x-request-id` quando presente.
- A branch Supabase descartável `codex-fechamento-tecnico-064` aplicou e testou 064–066 com `ROLLBACK`. As três migrations foram posteriormente aplicadas no projeto principal (`eaeuoynprurmmulzhydt`) e permanecem como parte do estado canônico de Produção; não devem ser refeitas nem revertidas por trechos históricos deste documento.

### ERP Sistema (Migration 067)
- `/erp` é um shell visual de gestão separado do Portal, sem banco, autenticação, RBAC, RLS, serviços ou módulos paralelos; as telas existentes de `/admin` são reutilizadas.
- O catálogo ERP é controlado e exclui explicitamente Administradoras e sorteios. A governança por tenant usa `empresas.configuracoes.erp_sistema`, editável somente por `PLATFORM_SUPERADMIN`.
- `067_erp_sistema_gauchinho_config` ativou o ERP exclusivamente para Gauchinho Consórcios, preservando as demais chaves JSON; Empresa B não recebeu configuração ERP.
- Produção da fase: `001–067` foi conferido como local=remote quando aplicado; o deployment `dpl_FkuFYLNuZ9jwULjg21qgdUkfneLg` e o commit `55f7715cea0bec077a3592eb16a9dd81d93c9bb6` são referências históricas da promoção, não o deployment Production atual.

### Evolucao operacional do ERP (branch de homologacao)
- O sistema legado `CONSORCIO SISTEMA` foi auditado somente como referencia funcional, sem acesso de escrita, execucao de servicos ou integracao de codigo/banco.
- A profundidade de navegacao de Clientes, Consultores, Lances, Sorteios, Regras de Comissao e Repasse da Franquia foi reinterpretada sobre os modelos canonicos atuais.
- Os atalhos operacionais sao derivados dos modulos-base ja autorizados em `empresas.configuracoes.erp_sistema`; nenhuma permissao nova e concedida implicitamente.
- Regras de comissao continuam sob o motor 060–063: versao, vigencia, escopo, homologacao explicita, snapshots, idempotencia e falha em ambiguidade.
- O ERP agora permite cadastrar multiplos programas por administradora e multiplas regras/versionamentos de comissao da franquia por programa, sem migration nova e sem duplicar o motor financeiro.
- Cada regra informa explicitamente percentual sobre credito ou valor fixo, vigencia, modalidade, opcao de cota, plano/condicao e cronograma. O servidor valida que o cronograma fecha em 100% ou no valor fixo total.
- Toda regra criada pelo ERP nasce com `configuracao_homologada=false` e `origem_configuracao=ERP_MANUAL_NAO_HOMOLOGADO`; nenhum percentual comercial e presumido.
- `admin_empresa` pode preparar regras dentro do proprio tenant via `can_write_tenant_internal`; somente `PLATFORM_SUPERADMIN`, confirmado por `is_platform_superadmin()`, recebe a acao de homologacao.
- Antes da homologacao, a aplicacao recusa outra regra homologada da mesma administradora com igual escopo/precedencia e vigencia sobreposta. O RPC 061 continua falhando obrigatoriamente se qualquer ambiguidade persistir.
- Sorteios apenas reutilizam a pagina protegida existente. Nenhuma tabela, API, policy ou runtime de sorteios foi alterado.
- Relatorio: `docs/relatorios-fases/ERP-EVOLUCAO-REFERENCIA-LEGADO.md`.
- A migration 069 acrescenta Assembleias/Pedras como operação tenant-aware e
  independente: histórico append-only, ranking somente sobre `cotas_definitivas`
  do mesmo grupo e marcação de atenção sem mutar contemplação. O antigo atalho
  ERP para sorteios do Portal foi removido; sorteios promocionais permanecem intactos.
- Relatório consolidado: `docs/relatorios-fases/ERP-OPERACIONAL-LEGADO-SUPERADO.md`.
- Produção: a migration `069` e o ERP operacional foram promovidos; `origin/main`
  reconciliado está em `52e0655`. A estrutura `erp_assembleias_grupo` respondeu
  no Supabase principal durante a reconciliação, sem escrita de fixtures.

### Fluxo canônico Proposta → Contratação (Migration 068, branch de correção)
- a proposta passa a existir quando nome e telefone forem válidos e pode permanecer `Gerada` durante o preenchimento;
- CPF/CNPJ, endereço, pagamento e documentos pertencem ao estado da proposta, sem criar `contratacoes_online` antecipadamente;
- `propostas_documentos` registra somente uploads cujo objeto e metadata foram persistidos, com `empresa_id`, path não vazio e tamanho positivo;
- `rpc_finalizar_contratacao_proposta` é a única criação do novo fluxo: revalida mínimos no banco, exige documento, bloqueia cross-tenant e executa sob lock;
- `contratacoes_online.proposta_id` é único; retry e double-click retornam a contratação existente;
- a API revalida ainda e-mail, CPF/CNPJ, endereço, pagamento e catálogo de grupo/cota antes do RPC;
- status existentes foram preservados: `Gerada` em andamento e `Enviada` após confirmação final;
- registros históricos incompletos permanecem preservados e documentados, sem limpeza automática;
- relatório: `docs/relatorios-fases/CORRECAO-FLUXO-PROPOSTA-CONTRATACAO.md`.
- Produção: migration `068` aplicada, `001–068` local=remote, merge funcional
  `cbb2aadd264e0ce706a8a8c2b6e6fb8cdf9bb9c5` e deployment
  `dpl_5zbq3oGeJ8MrMagteqkZAgZGADuW` READY; smoke sem criação de fixtures.

### Plataforma SaaS Master (Migration 070 — Produção)
- o contexto global passa a usar shell próprio em `/platform`, sem herdar menu,
  identidade ou operação tenant da Gauchinho;
- o host Platform autoriza somente login e `/platform`, sempre pelo RPC
  `is_platform_superadmin()`;
- a migration 070 modela templates, catálogo ERP, planos, assinaturas,
  entitlements/overrides, configurações e auditoria Platform, sem preços
  presumidos, billing real ou integração com o runtime tenant;
- detalhes e homologação: `docs/relatorios-fases/PLATAFORMA-SAAS-MASTER-UX-GOVERNANCA.md`.
- estado reconciliado: a migration 070 integra `origin/main`; o marco `001–079`
  foi histórico e o Supabase principal está atualmente em `001–082`. O deployment Preview inicial permanece apenas
  como evidência histórica; a 070 está implantada em Production.

---

## 4. Status de Homologação de Todos os Macroblocos

| Macrobloco | Branch | Migrations | Status | URL / Deploy |
|---|---|---|---|---|
| Macrobloco A (Fundação SaaS & Catálogo) | `main` | 001–052 | HOMOLOGADO | Produção (`gauchinhoconsorcios.com.br`) |
| Macrobloco B (Comercial, CRM & Vendas) | `main` | 053 | HOMOLOGADO | Produção (`gauchinhoconsorcios.com.br`) |
| Macrobloco C (Motor de Comissões) | `main` | 054, 060–061 | AUDITADO E IMPLANTADO | Produção (`gauchinhoconsorcios.com.br`) |
| Macrobloco D (Financeiro, Estornos & Caixa) | `main` | 055, 062–063 | AUDITADO E IMPLANTADO | Produção (`gauchinhoconsorcios.com.br`) |
| Macrobloco E (Gestão, Metas & Auditoria) | `main` | 056 | HOMOLOGADO | Produção (`gauchinhoconsorcios.com.br`) |
| Macrobloco F (Homologação Geral & Onboarding) | `main` | 001–063 | IMPLANTADO | Produção (`gauchinhoconsorcios.com.br`) |
| Fechamento técnico e hardening | `main` | 057–066 | IMPLANTADO | Supabase principal |
| ERP configurável e operacional | `main` | 067, 069 | IMPLANTADO | Production atual |
| Proposta → Contratação | `main` | 068 | IMPLANTADO | Production atual |
| Plataforma SaaS Master | `main` | 070 | IMPLANTADO | Supabase principal |
| ERP Clientes e participantes | `main` | 071–074 | IMPLANTADO | Supabase principal |
| Financeiro operacional | `main` | 075 | IMPLANTADO | Supabase principal |
| Comissões, Grupos e Contemplação V2 | `main` | 076 | IMPLANTADO | Supabase principal + Production Vercel |
| Importação, sócios e permissões | `main` | 077 | IMPLANTADO | Supabase principal |
| Correção operacional da fase 076 | `main` | 078 | IMPLANTADO | Supabase principal |
| Governança de contas pagas e a pagar | `main` | 079 | IMPLANTADO | Supabase principal |
| Catálogo Grupo N:N Modalidades | `main` | 080 | IMPLANTADO | Supabase principal + Production Vercel |
| Formalização de Contratações | `main` | 081–082 | IMPLANTADO | Supabase principal + Production Vercel |
| Platform Administradoras V2 | `main` | 083 | IMPLANTADO | Supabase principal + Production Vercel |

---

### ERP Clientes operacional (Migration 071 — Produção)
- `clientes` é a identidade cadastral atual, tenant-aware e distinta de lead, proposta, contratação, venda e cota;
- a criação automática ocorre somente quando `contratacoes_online.contrato_assinado = true`; CPF/CNPJ normalizado é a identidade idempotente por empresa, sem deduplicar pessoas por nome ou telefone;
- documentos permanecem em `contratacoes_documentos` e no bucket privado existente; as cotas reais são sempre lidas de `cotas_definitivas` por meio de venda;
- o botão Nova Cota apenas inicia o fluxo comercial canônico, sem criar venda ou cota diretamente e sem alterar 060–063;
- `071_erp_clientes_operacional.sql` é forward-only, tem RLS explícita e não executa backfill automático. Em 12/08/2026, após auditoria e autorização expressa, foram vinculadas somente as 7 contratações assinadas da Gauchinho, sem documento ausente ou duplicidade de CPF/CNPJ.
- relatório: `docs/relatorios-fases/ERP-CLIENTES-OPERACIONAL.md`.

### Participantes de venda e simulação compartilhável (Migrations 072–073 — Produção)
- a contratação pode definir Microfranquia principal e um participante secundário opcional (`SDR`, `PARCEIRO` ou `CONSULTOR`), sempre no mesmo tenant;
- a fração configurada reduz a previsão da Microfranquia e transfere exatamente essa parcela ao secundário nas vendas novas, preservando previsões e pagamentos históricos;
- o link SDR carrega uma simulação assinada sem persistir proposta/contratação antes dos dados mínimos do cliente;
- migrations 072–073 integram o estado atual `001–082` do Supabase principal; relatório: `docs/relatorios-fases/VENDAS-PARTICIPANTES-COMISSAO.md`.

### Usuários do site no ERP (Migration 074 — Produção)
- usuários ativos já vinculados por `empresa_usuarios` são espelhados idempotentemente como participantes comerciais ativos do mesmo tenant, sem criar login novo nem alterar credenciais;
- o tipo inicial respeita o perfil operacional: SDR/SRD → `SDR`, consultor → `CONSULTOR`, imobiliária/parceiro → `PARCEIRO`, master/admin → `GESTOR`;
- novos vínculos ativos de empresa também são sincronizados pelo trigger; participantes vinculados a usuário podem não possuir telefone/WhatsApp, pois o login canônico já é sua identidade;
- o ERP deixa de depender da flag histórica `FASE3_ADMIN_PARTICIPANTES_ENABLED` quando o schema está disponível.
- estado reconciliado: migration 074 aplicada no Supabase principal.

### Financeiro operacional ERP (Migration 075 — Produção)
- contas a pagar, bancos e centros de custo são entidades tenant-aware próprias;
- a baixa empresarial gera saída append-only em `caixa_movimentos`; pagamento pessoal de sócio não movimenta caixa empresarial;
- o fechamento mensal calcula valores adiantados por sócio e o ajuste igualitário entre os pagadores;
- relatório: `docs/relatorios-fases/ERP-FINANCEIRO-CONTAS-PAGAR.md`.
- estado reconciliado: migration 075 aplicada no Supabase principal.

### Comissões, Grupos e Contemplação V2 (Migration 076 — Produção)
- Tipos e Modalidades pertencem à Administradora; o Grupo exige ambos para vendas novas e pode seguir governança Local → Platform → Global;
- regras são selecionadas por Administradora + Tipo + Modalidade + vigência + versão, com snapshot histórico e evento opcional `CONTEMPLACAO` sem mês fictício;
- tabelas Racon fecham em 4,00% (Imóvel) e 3,50% (Automóveis); somente Reduzida abaixo de 59 contém 1,25% de contemplação;
- imposto empresarial por vigência precede a divisão; participantes automáticos ou manuais podem ter cronograma e fonte próprios, com elegibilidade acumulada;
- recebimentos, pagamentos, divergências, pendências, compensações e estornos estendem 060–063, mantendo caixa, locks, idempotência e fatos append-only;
- contemplação manual registra crédito atualizado apenas para histórico e encerra novos estornos de curva, sem integração automática com Assembleias/Pedras;
- relatório: `docs/relatorios-fases/ERP-COMISSOES-GRUPOS-CONTEMPLACAO-V2.md`;
- estado: concluída, mesclada em `main` e promovida em 14/08/2026. A validação
  pós-migration confirmou as seis regras Racon e preservou os dados históricos.

### Importação financeira, sócios e acesso individual ao ERP (Migration 077 — Produção)
- o número 077 oficial pertence a `077_erp_importacao_socios_permissoes.sql`;
- foi aplicado no Supabase principal em 14/08/2026 e integra `origin/main`;
- relatório: `docs/relatorios-fases/ERP-IMPORTACAO-SOCIOS-PERMISSOES-CAIXA.md`.

### Correção operacional da Fase 076 (Migration 078 — Produção)
- o número 078 oficial pertence a `078_fix_076_fluxo_administradora_operacional.sql`;
- consolidou Administradora como raiz do catálogo, tipos Racon e fluxos de
  comissão/caixa sem reescrever as migrations anteriores;
- foi validada em ambientes efêmeros e aplicada no Supabase principal em
  14/08/2026;
- relatório: `docs/relatorios-fases/FIX-076-COMISSOES-GRUPOS-PLATFORM.md`.

### Catálogo canônico Grupo N:N Modalidades (Migration 080 — Produção)
- corrige o conceito singular introduzido na 076: um Grupo possui N modalidades de pagamento da sua Administradora;
- `grupos_cotas` continua produto comercial e recebe valores dinâmicos por modalidade; `cotas_definitivas` continua cota real do cliente;
- vendas novas escolhem explicitamente Produto + Modalidade e congelam o valor correspondente; a regra continua resolvida por Administradora + Tipo + Modalidade + vigência;
- colunas singulares e parcelas antigas permanecem somente para compatibilidade histórica, sem recálculo de fatos;
- relatório: `docs/relatorios-fases/AUDITORIA-CORRECAO-CATALOGO-GRUPOS-COTAS.md`;
- estado: E2E de três modalidades/vendas aprovado no isolado e migration posteriormente promovida para Production mediante autorização expressa; fatos históricos permaneceram intactos.

### Platform Administradoras V2 (Migration 083 — Produção)
- `/platform/administradoras` passa a ser o editor canônico global, sem redirecionamento para `/erp/regras-comissao`;
- Modalidades podem atender todos os Tipos ou Tipos selecionados; Curvas podem atender todos ou subconjuntos de Tipos e Modalidades;
- Modelos Master são governança/referência sobre `comissao_regras_franquia`, sem motor de cálculo paralelo;
- cada regra canônica escolhe opcionalmente sua Curva; Programas mantêm rascunho, homologação/ativação, inativação e nova versão;
- exclusões consultam vínculos, previsões e snapshots históricos; itens utilizados devem ser inativados ou versionados;
- relatório: `docs/relatorios-fases/PLATFORM-ADMINISTRADORAS-V2.md`; manual: `docs/manuais/MANUAL-PLATFORM-ADMINISTRADORAS.md`;
- estado: promovida em Production após dry-run exclusivo, histórico remoto confirmado em `001–083` e deployment `dpl_9GhcpmEEgo4HCHACcJYcT4EWW6rc` `READY`; não houve fixture, backfill, limpeza de legado ou recálculo histórico. O isolado `bwwgbmiwtrglbtxsdooi` permanece preservado.

### Homologação e Versionamento de Programas Platform (Migration 084 Forward-Only)
- Correção forward-only da função `rpc_platform_status_programa`: a validação do cronograma compara a soma das etapas com o percentual/valor total de comissão configurado na própria regra (`r.percentual_total_comissao` / `r.valor_fixo_total`), nunca em 100% fixo;
- Suporte canônico a etapas de parcelas mensais somadas a etapas de `CONTEMPLACAO`;
- Validação com mensagens descritivas por tipo de pendência (Tipo, Modalidade, Comissão, Cronograma);
- Salvaguardas de versionamento na RPC `rpc_platform_nova_versao_programa`: rascunhos são editáveis diretamente e não geram duplicatas; versões homologadas geram cópia em rascunho e passam a `SUBSTITUIDO`;
- UX unificada: visualização agrupada por Programa → Versão → Regras Internas; ação única de homologação com feedback explícito; confirmação de nova versão apenas para programas homologados/históricos;
- Relatório: `docs/relatorios-fases/PLATFORM-PROGRAMAS-HOMOLOGACAO-084.md`.

### Catálogo Operacional de Grupos, Cotas e Modalidades (Migration 085 Forward-Only)
- Transforma Grupo no catálogo operacional oficial da Franqueadora/Administradora com hierarquia canônica `ADMINISTRADORA → GRUPO → PRODUTOS/COTAS DE CRÉDITO → MODALIDADES DISPONÍVEIS`;
- Resolução da inconsistência da aba Grupos na Administradora através do join canônico com `grupos_modalidades_disponiveis`;
- Cota Mínima e Máxima calculadas dinamicamente a partir dos produtos ativos do grupo;
- Taxa Total calculada somando Taxa de Administração + Fundo de Reserva + Seguro Prestamista;
- Entrada em lote de cotas comerciais com normalização automática de texto monetário BRL e desduplicação;
- Suporte a overrides por cota (habilitação e parcelas por modalidade) e modalidade reduzida fixa vs personalizada com percentual padrão;
- Painel estatístico e de lances informativos para suporte à venda com gravação de histórico auditado em `grupo_estatisticas_historico`;
- Isolamento multi-tenant entre SaaS Global e ERP Local através de `empresa_grupos_config`;
- Relatório: `docs/relatorios-fases/PLATFORM-GRUPOS-CATALOGO-085.md`.


### Governança de contas pagas e a pagar (Migration 079)
- período por vencimento ou pagamento e filtros tenant-aware por banco, centro de custo e sócio;
- alteração, estorno, exclusão lógica e leitura do log exigem perfil `master` com vínculo N:N ativo `admin_empresa` no tenant;
- exclusão exige motivo; contas pagas pela empresa geram movimento inverso append-only antes do cancelamento;
- relatório: `docs/relatorios-fases/ERP-FINANCEIRO-GOVERNANCA-CONTAS.md`.
- estado: aplicada no Supabase principal em 17/08/2026; histórico remoto confirmado de 001 a 079.
- o balanço de dois sócios trata o total pago pessoalmente como débito da empresa, divide a responsabilidade em 50% para cada um e distingue dois acertos equivalentes: transferência de metade da diferença ou novas despesas pelo valor integral da diferença.
- contas são apresentadas por vencimento crescente; o resumo operacional separa pagas e vencíveis no mês atual, vencimentos futuros e entradas de caixa do mês atual.

## 5. Declaração Final de Segurança e Riscos

### ERP Contratações — Formalização V1 (Migrations 081–082 — Produção)
- `/erp/contratacoes` deixa de espelhar a tela do site e passa a ser uma fila operacional própria;
- a formalização continua exclusivamente no RPC canônico `rpc_converter_contratacao_venda`, sem segundo motor de Venda/Cota;
- a migration de Formalização foi homologada como 079 somente no Supabase Preview `bfpgyralphzjozrcwjsn`, após repair estritamente de metadata e alinhamento comprovado de 001–078; para Production, foi reconciliada como 081 porque `main` já contém 079 Financeiro e 080 Catálogo;
- Cliente é reutilizado pela identidade canônica empresa + documento da 071; documentos permanecem no Storage privado;
- a promoção para Production foi autorizada e concluída sem backfill histórico ou fixtures em Production.
- o primeiro provisionamento (`llvkybltnrmznvrntxng`) falhou; a branch saudável `bfpgyralphzjozrcwjsn` recebeu o repair direcionado 077→078, a 077 atual e, após dry-run exclusivo, a 079;
- a homologação transacional revelou que o trigger 071 `sync_cliente_from_contratacao()` tenta gravar histórico antes da contratação existir no `BEFORE INSERT`; a transação foi revertida e a promoção permanece bloqueada até correção forward-only autorizada;
- a correção forward-only foi homologada como 080 no Preview e reconciliada como 082 para Production; ela mantém identidade e `NEW.cliente_id` no BEFORE e move o histórico idempotente para AFTER INSERT/UPDATE; a matriz transacional passou integralmente e deixou zero fixtures;
- a colisão foi resolvida antes da promoção: `081_erp_contratacoes_formalizacao_v1` e `082_fix_sync_cliente_contratacao_historico` são os números finais desta entrega em Production;
- manual: `docs/manuais/MANUAL-ERP-CONTRATACOES.md`; relatório: `docs/relatorios-fases/ERP-CONTRATACOES-FORMALIZACAO-V1.md`.

* O estado funcional do Supabase Production inclui migrations `001–087`.
* `admin.gauchinhoconsorcios.com.br` está ativo, verificado e associado ao deployment Production da `main`; ele não é tenant e não possui fallback para Gauchinho.
* As migrations `070–087` estão versionadas e aplicadas em Produção; correções futuras permanecem obrigatoriamente forward-only.
* Os ambientes Preview/isolados registrados nos relatórios são descartáveis e não substituem a evidência de promoção do Supabase principal.
* A migration 083 de Platform Administradoras V2 foi aplicada em Production após conferência de `001–082`, com somente a própria 083 pendente no dry-run.
* Nenhum backfill ou recálculo histórico foi executado em Production nesta rodada.
* A Gauchinho permanece com ERP habilitado e a Empresa B permanece sem concessão de administradora. Nenhum tenant Sorriso foi criado.
* A 083 foi homologada no isolado com E2E real antes da promoção; o smoke público Production confirmou o host Platform e o redirecionamento autenticado sem erro 500.
* Platform Grupos Catálogo Operacional (Migration 085) e Assembleias Temporais & Herança de Modalidades (Migration 086):
  - Inconsistência de visualização na Administradora corrigida com join canônico em `grupos_modalidades_disponiveis`.
  - Herança de configurações padrão das modalidades da Administradora com suporte a override pontual por Grupo (`GRUPO_OVERRIDE` vs `ADMINISTRADORA_PADRAO`).
  - Cálculo temporal de assembleias (`calcularAssembleiasTemporal`) considerando dia/mês exato da 1ª assembleia, prazo total e data de referência no formato `realizadas / total / restantes` (ex: `7 / 100 / 93`), sem impactar o módulo de Assembleias/Pedras.
  - Exibição consistente em listagens (`/platform/grupos`, Administradora → Grupos) e no detalhe com cartões executivos de Prazo, 1ª Assembleia e Próxima Assembleia.
* Platform Programas da Franqueadora & Editor de Regras (Migration 087):
  - Edição completa e interativa de Programas em rascunho (ex: `SOCIOS`, novos programas, etc.).
  - Geração automática de regras padrão para todos os Tipos e Modalidades ativos da Administradora (`rpc_platform_gerar_regras_padrao_programa`).
  - Criação, edição e exclusão de Regras de Comissão e Cronogramas de Repasse com validação ao vivo da soma das etapas em relação à comissão total (`rpc_platform_salvar_regra_programa`, `rpc_platform_excluir_regra_programa`).
  - Suporte a criação de novos Programas em rascunho a partir da aba Programas da Franqueadora (`rpc_platform_criar_programa`).
  - Relatório: `docs/relatorios-fases/PLATFORM-PROGRAMAS-REGRAS-EDITOR-087.md`.

* Platform Modelos de Site, Domínios & Onboarding de Franquias (Migration 088):
  - Catálogo global de templates de site (`site_modelos`) com criação, duplicação, edição detalhada em 8 abas, versionamento e preview visual responsivo.
  - Preset canônico "Racon Inspired" criado em rascunho e modelo padrão "Gauchinho Default" preservado.
  - Motor estrito de sanitização de HTML/CSS (`html-sanitizer.ts`) bloqueando `<script>`, `<iframe>`, handlers `on*`, protocolos executáveis e injeções CSS perigosas.
  - Gestão de domínios com status de DNS e bloqueio estrito de `admin.gauchinhoconsorcios.com.br` para tenants.
  - Onboarding guiado em 8 etapas para Master Franquias com criação atômica no status seguro `em_treinamento` (inativo até ativação explícita).
  - Relatório: `docs/relatorios-fases/fase-088-platform-templates-dominios-onboarding.md`.

* Modelo de Site Canônico por Empresa e Runtime Gauchinho (Migration 132 / Fase 134):
  - `empresa_site_modelos(empresa_id, modelo_id)` é a fonte canônica da atribuição de template; `empresa_branding` armazena somente identidade e conteúdo editável.
  - Troca transacional e auditada por UUID via `rpc_platform_alterar_modelo_empresa`, limitada ao Platform Superadmin e a modelos publicados.
  - Runtime operacional da Gauchinho protegido por duas condições: entitlement `site_publico.operacional_habilitado` e vínculo publicado com `gauchinho_default`.
  - UI da empresa exibe vínculo real, versão, descrição, paleta, publicação, runtime e domínio, sem fallback que esconda ausência de configuração.
  - Relatório: `docs/relatorios-fases/fase-134-modelo-site-canonico-gauchinho.md`.

* Platform Catálogo ERP, Planos SaaS, Assinaturas, Sites de Parceiros e Overrides (Migrations 089 & 090):
  - Catálogo global de módulos ERP gerenciável com categorias e resolução automática de dependências em cascata.
  - Planos SaaS operacionais com workspace de 8 abas, entitlements de ERP, Site principal, limites de sites/domínios de parceiros e precificação.
  - Gestão de Assinaturas de Master Franquias vinculando plano, quantidades contratadas e vigência.
  - Onboarding em 8 etapas sincronizado com herança do plano e estimativa financeira em tempo real.
  - Mecanismo de liberações e overrides com resolução hierárquica (`Catálogo Global → Plano → Assinatura → Override → Usuário`).
  - Relatório: `docs/relatorios-fases/fase-089-platform-planos-assinaturas-limits.md`.

* Platform Template Racon Inspired V2 & Preview de Alta Fidelidade (Migration 091):
  - Refatoração estrutural da experiência do template Racon Inspired com topbar utilitária discreta, header clean em branco, hero com gradiente navy e simulador interativo integrado.
  - Seções comerciais de alta conversão: cards de segmentos com acervo de imagens do projeto, 4 pilares do consórcio, 3 passos da contemplação, barra de estatísticas/credibilidade e rodapé regulatório com autorização do Banco Central.
  - Componente canônico `RaconInspiredHome` integrado ao preview do workspace de templates e à renderização de novos tenants.
  - Publicação oficial do template (`status = 'PUBLICADO'`, versão 2) selecionável no onboarding de novas franquias.
  - Relatório: `docs/relatorios-fases/fase-091-platform-template-racon-inspired-v2.md`.

* Platform Motor Comercial de Planos SaaS, Assinaturas, Quotas e Overrides (Migration 092):
  - Catálogo global ERP com governança completa e criação de novos módulos operacionais (`rpc_platform_criar_modulo_catalogo`).
  - Planos SaaS operacionais com workspace de 8 abas, entitlements, precificação e exclusão segura (`rpc_platform_excluir_plano`).
  - Assinaturas de Master Franquias com validação de limites máximos contratados vs limites do Plano no backend.
  - Integração do Plano no Onboarding da Master Franquia com estimativa financeira detalhada.
  - Relatório: `docs/relatorios-fases/fase-092-platform-planos-quotas-overrides.md`.

* Platform HUB Operacional de Master Franquias (Migration 093):
  - Central de monitoramento em `/platform/empresas` com filtros dinâmicos, métricas de MRR e atalho para novo onboarding.
  - HUB do Cliente SaaS em `/platform/empresas/[id]` com 10 abas operacionais (Visão Geral, Empresa, Plano & Assinatura, ERP & Módulos, Usuários, Administradoras, Site & Identidade, Domínios, Parceiros & Sites, Histórico).
  - Checklist de Prontidão da Master com bloqueio de ativação até resolução de pendências mínimas (`rpc_platform_ativar_empresa`).
  - Suspensão preservando dados históricos com motivo e observação (`rpc_platform_suspender_empresa`).
  - Troca assistida de Plano SaaS com recálculo financeiro e sincronização de quotas operacionais (`rpc_platform_alterar_plano_empresa`).
  - Concessão/revogação de administradoras e criação de sites de parceiros respeitando quotas da franquia.
  - Relatório: `docs/relatorios-fases/fase-093-platform-master-franquias-hub.md`.

* Platform Governança Global de Usuários e Responsáveis (Migration 094):
  - Central de governança em `/platform/usuarios` com filtros por status, papel, franquia e convite pendente.
  - Fluxo de convite seguro (`+ Novo Usuário / Convidar`) com validação estrita de quotas no backend e bloqueio por limite atingido (`rpc_platform_convidar_usuario`).
  - Resolução hierárquica estrita de módulos (`Catálogo Global → Plano → Overrides → Vínculo → Efetivo`), impedindo concessão de módulos bloqueados para a Master Franquia.
  - Marcação de Responsável Principal único por Master Franquia com índice parcial único e transferência auditada (`rpc_platform_definir_responsavel_empresa`).
  - Reenvio de convite seguro sem criação de senha manual e integração total com a aba de usuários do HUB de franquias.
  - Relatório: `docs/relatorios-fases/fase-094-platform-usuarios-governanca.md`.

* Ativação coerente do Plano SaaS no onboarding (Migration 157):
  - O plano escolhido no onboarding cria uma assinatura `RASCUNHO`, reconhecida como vínculo válido pelo gate de ativação da Master Franquia.
  - A ativação explícita promove empresa e assinatura vinculada de forma atômica para `ativa`/`ATIVA`, mantendo administradora e usuário ativo como gates obrigatórios.
  - Não cria ou duplica assinatura, não executa backfill e registra a transição da assinatura na auditoria Platform.
  - Relatório: `docs/relatorios-fases/HOTFIX-ATIVACAO-MASTER-ASSINATURA-RASCUNHO-157.md`.

* Platform Gestão Operacional de Exceções & Overrides (Migration 095):
  - Central de governança em `/platform/overrides` (e `/platform/recursos`) para concessões pontuais e bloqueios de módulos/limites por Master Franquia.
  - Suporte a 7 tipos de exceções: `MODULO_ERP`, `LIMITE_USUARIOS`, `LIMITE_PARCEIROS`, `LIMITE_SITES`, `LIMITE_DOMINIOS_PROPRIOS`, `ERP_HABILITADO` e `RECURSO_CATALOGO`.
  - Resolução de valores explícita (`PLANO | CONTRATADO | OVERRIDE | EFETIVO`) sem ambiguidades.
  - Vigência temporária com retorno automático à herança do Plano e resolução de conflitos no backend (`rpc_platform_criar_override`).
  - Encerramento auditado com preservação de dados e histórico (`rpc_platform_encerrar_override`).
  - Relatório: `docs/relatorios-fases/fase-095-platform-overrides-gestao-operacional.md`.

* ERP Contas a Pagar — Governança, Autorização de Estorno, Exclusão Master e Log de Utilização (Migration 101):
  - Edição de contas a pagar abertas e dados cadastrais de contas pagas preservando fatos contábeis.
  - Exclusão de contas a pagar em aberto com motivo obrigatório (mín. 3 caracteres) por operadores; exclusão de contas pagas restrita exclusivamente a usuários Master com reversão contábil do caixa.
  - Estorno de contas pagas para usuários Master e consultores/usuários autorizados via flag `pode_estornar_contas` na tabela `empresa_usuarios`, configurável na tela de gestão de Usuários/Consultores.
  - Aba e painel de "Log de utilização (Auditoria)" para todos os operadores da empresa, com busca textual, filtros por ação (`CRIACAO`, `ALTERACAO`, `BAIXA`, `ESTORNO`, `EXCLUSAO`), datas e detalhamento de motivos e campos alterados.
  - Relatório: `docs/relatorios-fases/ERP-FINANCEIRO-GOVERNANCA-CONTAS.md`.

* O estado funcional do Supabase Production inclui as evoluções até a migration `130`. O metadata remoto possui uma lacuna histórica entre `092–127`, causada por aplicações manuais anteriores; as versões `128–130` foram registradas após execução e pós-check. Essa lacuna de metadata não autoriza reaplicação automática das migrations antigas.
* `admin.gauchinhoconsorcios.com.br` está ativo, verificado e associado ao deployment Production da `main`; ele não é tenant e não possui fallback para Gauchinho.
* As migrations `070–101` estão versionadas e aplicadas em Produção; correções futuras permanecem obrigatoriamente forward-only.
* Evidências consolidadas: `docs/relatorios-fases/PLATFORM-GRUPOS-CATALOGO-085.md`, `docs/relatorios-fases/PLATFORM-GRUPOS-TEMPORAL-HERANCA-086.md`, `docs/relatorios-fases/PLATFORM-PROGRAMAS-REGRAS-EDITOR-087.md`, `docs/relatorios-fases/fase-088-platform-templates-dominios-onboarding.md`, `docs/relatorios-fases/fase-089-platform-planos-assinaturas-limits.md`, `docs/relatorios-fases/fase-091-platform-template-racon-inspired-v2.md`, `docs/relatorios-fases/fase-092-platform-planos-quotas-overrides.md`, `docs/relatorios-fases/fase-093-platform-master-franquias-hub.md`, `docs/relatorios-fases/fase-094-platform-usuarios-governanca.md`, `docs/relatorios-fases/fase-095-platform-overrides-gestao-operacional.md` e `docs/relatorios-fases/ERP-FINANCEIRO-GOVERNANCA-CONTAS.md`.

## 6. Consolidação para escala — Migrations 126–127

Em 26/08/2026 foi concluído o hardening necessário para expansão multiempresa. O contrato comercial da formalização separa definitivamente `grupo_id`, `grupo_cota_id`, `administradora_modalidade_id`, valor da parcela da modalidade e prazo restante na data da venda. Vendas e cotas definitivas congelam os UUIDs e o snapshot temporal; grupos em andamento não reutilizam o prazo original como saldo restante.

O tenant operacional é resolvido pelo domínio e pelo vínculo N:N exato. O acesso público operacional depende de `empresas.configuracoes.site_publico.operacional_habilitado`, sem exceção de autorização por slug ou UUID. Imobiliárias, imóveis, simulações, eventos de analytics e integrações passam a carregar empresa; usuários imobiliários recebem vínculo por empresa em `empresa_usuarios.imobiliaria_id`.

As migrations locais que antes usavam os números `102–105` foram supersedidas para evitar colisão com a linha oficial da `main`, já avançada até a `125`. A sequência final é `126_hardening_multitenant_escala_franquias.sql` seguida de `127_formalizacao_canonica_e_comissoes_estritas.sql`.

O diagnóstico de Production confirmou o conversor antigo usando `grupos_cotas.valor_parcela`. A `127` elimina essa fonte, exige valor em `grupo_cota_modalidade_valores` e remove defaults implícitos de comissão. As duas migrations compilaram conjuntamente no Supabase Production dentro de transação encerrada por `ROLLBACK` e, depois, foram aplicadas em ordem e verificadas. O pós-check confirmou zero fatos sem empresa, RPCs estritas, acesso anônimo negado e preservação de 4 vendas, 23 previsões da franquia e 23 previsões de participantes. Relatório: `docs/relatorios-fases/FASE-126-127-CONSOLIDACAO-PRODUCAO-FORMALIZACAO-COMISSOES.md`.

## 7. Hardening financeiro de Contas a Pagar — Migration 128

Em 26/08/2026 foi implementada localmente a primeira subfase financeira posterior à consolidação 126–127. A migration `128_financeiro_contas_pagar_hardening_privacidade_tenant.sql` converte o bucket `contas-pagar-documentos` para privado, substitui as políticas amplas da migration 118 por políticas tenant-aware e impede novos vínculos cruzados de centro de custo, banco, fornecedor, sócio pagador ou documento.

Novos anexos usam caminho `empresa_id/competencia/uuid_nome`, não sobrescrevem objetos e só são abertos por URL assinada após autorização financeira. URLs públicas históricas continuam reconhecidas como referência legada para permitir a transição sem perda dos arquivos. A aplicação deixou de usar `usuarios.perfil` como autoridade no módulo e passou a exigir a permissão canônica `gerenciar_financeiro` do vínculo N:N ativo.

O build de produção e os seis testes contratuais da subfase foram aprovados. Em 26/08/2026, a migration 128 foi aplicada no Supabase Production canônico. O pós-check confirmou bucket privado com limite de 20 MB, quatro políticas tenant-aware e trigger de integridade ativo. Evidências e procedimento estão em `docs/relatorios-fases/FASE-128-HARDENING-CONTAS-PAGAR-PRIVACIDADE-TENANT.md`.

## 8. Contas recorrentes e duplicação — Migration 129

A seção **Listar fixas mensais** de Contas a Pagar consulta sob demanda as
séries mensais com lançamentos em aberto da empresa ativa. A consulta usa a
sessão autenticada, RLS e paginação, e exibe o primeiro vencimento em aberto,
o valor e a posição desse lançamento em cada série. As duplicações mensais
são identificadas na lista. Relatório em
`docs/relatorios-fases/CONTAS-PAGAR-FIXAS-MENSAIS-2026-11-18.md`.

A migration `129_financeiro_contas_recorrentes_duplicacao.sql` introduz séries financeiras tenant-aware e idempotentes. Uma série possui UUID, empresa, tipo, primeiro vencimento, total de ocorrências e usuário responsável. As ocorrências permanecem fatos independentes em `financeiro_contas_pagar`, identificadas por série, índice e total.

A criação recorrente e a duplicação usam RPCs transacionais com permissão `gerenciar_financeiro` e validação de todas as referências contra a empresa ativa. Duplicações geram somente competências futuras abertas; comprovantes, pagamentos e movimentos de caixa não são copiados. A interface permite repetir inicialmente por 6 meses, alterar até 120, duplicar uma despesa existente e filtrar compromissos dos próximos 3, 6 ou 12 meses.

O build, o TypeScript e seis testes contratuais específicos foram aprovados. Em 26/08/2026, a migration 129 foi aplicada no Supabase Production; tabela de séries com RLS, três colunas de recorrência e ambas as RPCs foram confirmadas no pós-check. Relatório: `docs/relatorios-fases/FASE-129-CONTAS-RECORRENTES-DUPLICACAO-FUTURO.md`.

## 9. Transparência fiscal das comissões — Migration 130

A migration `130_comissoes_transparencia_fiscal_vinculo_previsoes.sql` formaliza o vínculo entre a previsão do participante e a previsão da franquia que lhe deu origem. Vínculos antigos presentes apenas em `snapshot_regra` são recuperados somente quando empresa e venda coincidem; novos vínculos são protegidos por FK e trigger tenant-aware.

O extrato `Minhas comissões` passa a chamar o valor do participante de líquido e, quando `participante_exibe_detalhes_fiscais` estiver habilitado, mostra bruto proporcional, imposto abatido e líquido dentro do mesmo card e no detalhamento mensal. Todos os valores vêm dos snapshots gravados em `comissao_previsoes_franquia`; nenhuma alteração fiscal atual recalcula fatos históricos.

Build e testes específicos aprovados. Em 26/08/2026, a migration 130 foi aplicada no Supabase Production; FK, trigger tenant-aware e zero vínculos divergentes foram confirmados no pós-check. Relatório: `docs/relatorios-fases/FASE-130-COMISSOES-TRANSPARENCIA-FISCAL.md`.

## 10. Governança da atualização do catálogo — Fase 131

A ação visual anteriormente apresentada como “sincronização” apenas invalidava o cache das páginas. A Fase 131 corrige o contrato operacional: o comando agora se chama “Atualizar visualização”, declara que recarrega somente registros já persistidos no catálogo SaaS e informa explicitamente que nenhuma API de administradora foi consultada.

A atualização pode ser executada por superadmin da plataforma ou por usuário do tenant com `gerenciar_grupos`; a vinculação de grupos legados fica restrita ao superadmin da plataforma. A autoridade permanece baseada em `is_platform_superadmin()` e no vínculo N:N canônico, sem `usuarios.perfil` como fonte de autorização.

Integrações futuras com administradoras deverão usar pipeline separado, auditável, idempotente e com histórico de execução. Relatório: `docs/relatorios-fases/FASE-131-GOVERNANCA-ATUALIZACAO-CATALOGO.md`.

## 11. Check-up e hardening dos menus do ERP — Fase 132

Todos os menus base e operacionais do ERP foram confrontados com suas rotas, subrotas, ações e regras de acesso. Rotas físicas passaram a possuir guards server-side próprios, impedindo acesso por URL direta quando o módulo estiver ausente de `empresa_usuarios.erp_modulos_visiveis`. Ações específicas também revalidam o módulo, em vez de confiar na ocultação da interface.

Operações críticas de Vendas usam `formalizar_vendas`, `papeis.codigo = admin_empresa` e `is_platform_superadmin()`, sem autoridade baseada em `usuarios.perfil` ou texto do nome do papel. Propostas gravam empresa explicitamente; documentos de contratação só recebem URL assinada depois da confirmação do tenant; Grupos e seletores de comissão respeitam as administradoras concedidas à franquia. Fallbacks operacionais para o UUID fixo da Gauchinho foram removidos das páginas reutilizadas pelo ERP.

O build de 146 rotas, a suíte completa e os testes contratuais foram aprovados. As fases 128–132 foram promovidas pela `main` no commit `db47ef2`; o deployment Production `dpl_6mzUBfbzzDpDU3jzax7RrVdg2jtV` ficou `Ready` e os smokes públicos dos hosts principal, ERP e Platform foram aprovados. A próxima etapa de escala é a paginação e agregação server-side de Contas a Pagar. Relatório: `docs/relatorios-fases/FASE-132-CHECKUP-MENUS-ERP-AUTORIZACAO.md`.

## 12. Paginação e agregados financeiros server-side — Fase 133 / Migration 131

A tela de Contas a Pagar deixa de baixar milhares de fatos para filtrar, paginar e totalizar no navegador. A RPC `rpc_consultar_contas_pagar` recebe filtros defensivos, limita despesas e logs a 100 itens por página e calcula saldo de caixa, cards mensais, despesas da empresa, pagamentos dos sócios, contas abertas e auditoria diretamente sobre o conjunto integral do tenant.

A empresa nunca vem do formulário: é resolvida pelo contexto ativo e revalidada pela função com `can_read_tenant_internal`. A UI usa sessão autenticada, não service role, e continua exigindo o módulo ERP correspondente. A opção “Todas” foi removida para impedir respostas sem limite. Relatório: `docs/relatorios-fases/FASE-133-CONTAS-PAGAR-PAGINACAO-AGREGADOS-SERVIDOR.md`.

Em 26/08/2026, a migration 131 foi compilada sob rollback, exercitada com uma sessão tenant real e aplicada no Supabase Production. O pós-check confirmou quatro índices, função registrada, acesso exclusivo de `authenticated` e retorno paginado com agregados completos. Nenhum fato financeiro foi modificado.

A implementação foi promovida pela `main` em `ef49086`; o deployment Production `dpl_91iYrPAuZhUgYfD28nNTwHD64Qqj` ficou `Ready`. Os smokes do domínio público, ERP protegido e Platform protegida foram aprovados.

## 13. Reconciliação do baseline 092–127 — Fase 135 / Migration 133

O metadata do Supabase Production possuía uma lacuna histórica entre `092–127`,
embora parte relevante do schema tivesse sido aplicada manualmente. A fase 135
substituiu suposições por uma auditoria read-only e reproduzível de tabelas,
colunas, constraints, triggers, buckets, funções e privilégios.

A migration `133_reconciliacao_historico_092_127_objetos_ausentes.sql` restaurou
somente os contratos comprovadamente ausentes das fases `092–096`, `098/106` e
`117`. Objetos já presentes não foram reaplicados. A função canônica de troca de
modelo da fase 134 permaneceu vinculada a `empresa_site_modelos`, sem regressão
para o legado em `empresa_branding`.

As RPCs restauradas exigem JWT e checagem interna, não concedem execução a
`PUBLIC`, `anon` ou `service_role` e usam `search_path=pg_catalog`. O bucket de
comprovantes de lances passou a validar tenant no path e permissão
`gerenciar_lances`.

O dry-run transacional, o pós-check e a sentinela de segurança 133 foram
aprovados. O histórico local/remoto passou a estar contínuo de `001` a `133`. A
colisão dos dois arquivos `101` foi resolvida mantendo Contas a Pagar como versão
ativa; o conversor antigo permanece no histórico Git e foi supersedido pelas
migrations `126–127`.

Relatório: `docs/relatorios-fases/FASE-135-RECONCILIACAO-MIGRATIONS-092-127.md`.

## 14. Quadro societário e fechamento imutável — Fase 136 / Migrations 134–135

O cadastro de sócios é configuração tenant-scoped da empresa no SaaS. A tabela
`empresa_socios` liga empresa, usuário, percentual e vigência; dados bancários e
Pix ficam em `empresa_socio_contas`, protegidos por RLS de escrita financeira.
O quadro vigente deve somar exatamente 100% e todo sócio precisa possuir vínculo
ativo em `empresa_usuarios` na mesma empresa.

O fechamento do ERP usa `rpc_fechar_socios` e congela cabeçalho, itens e
instruções nas tabelas `financeiro_fechamentos_socios`,
`financeiro_fechamento_socios_itens` e
`financeiro_fechamento_socios_instrucoes`. Nome, percentual, total pago,
responsabilidade e conta de destino viram snapshots. Triggers impedem `UPDATE`
e `DELETE`; correções futuras exigem um novo período, preservando a auditoria.
A migration 135 serializa o fechamento por empresa e rejeita qualquer período
sobreposto, impedindo dupla contabilização inclusive sob concorrência.

A equalização não presume dois sócios nem divisão 50/50. O algoritmo distribui
responsabilidades pelos percentuais vigentes, combina múltiplos devedores e
credores e explica tanto a transferência direta quanto o valor alternativo de
próximas contas. Os vínculos legados da Gauchinho foram migrados inicialmente
sem apagar fatos, e podem ser confirmados na aba **Sociedade** antes do primeiro
fechamento formal.

Pós-check de Production: cinco tabelas com RLS, três triggers de imutabilidade,
dois sócios ativos, nenhum quadro inválido, nenhum fechamento automático e RPCs
sem execução para `anon`/`service_role`. Histórico contínuo `001–135`.

Relatório: `docs/relatorios-fases/FASE-136-QUADRO-SOCIETARIO-FECHAMENTO-IMUTAVEL.md`.

## 15. Homologação autenticada do ERP e matriz de papéis — Fase 137

O acesso ao ERP é a interseção de três limites, nunca a união: módulos
contratados na empresa, módulos selecionados no vínculo e autoridade canônica
do papel/permissões. `erp_modulos_visiveis = null` continua significando herdar
o catálogo da empresa somente para papéis próprios do ERP; não transforma
parceiros em usuários internos.

Papéis `parceiro_comercial` e `parceiro_imobiliaria` ficam fora do ERP, mesmo
quando um vínculo legado possui a lista de módulos nula. `super_admin` e
`admin_empresa` acessam os módulos atribuídos. `gestor`, `consultor` e
`visualizador` passam ainda pela permissão exigida por cada rota. Menus
financeiros, comissões globais, usuários e regras não podem ser liberados apenas
marcando um checkbox incompatível com o papel.

Os mesmos critérios são usados pela barra lateral, pelo layout, por URL direta
e por Server Actions sensíveis. Em especial, Contas a Pagar revalida
`gerenciar_financeiro` e o guard do menu antes de consultar ou alterar dados. A
gestão de Consultores exige `gerenciar_participantes`, exatamente como a tela
reutilizada, evitando menu que termina em redirecionamento inesperado.

A matriz autenticada foi executada no domínio Production com sessões reais:

- `admin_empresa`: 20/20 rotas aprovadas;
- `super_admin`: 20/20 rotas aprovadas;
- `consultor`: 11 rotas operacionais aprovadas e 9 rotas gerenciais bloqueadas
  com 404;
- `gestor`: 18 rotas aprovadas; Consultores e Usuários bloqueados com 404;
- `visualizador`: somente Painel, Relatórios e Metas;
- papéis de parceiro: redirecionados para a área autorizada, sem entrada no ERP.

A simulação de gestor e visualizador reutilizou uma identidade técnica de
homologação; o vínculo original foi armazenado e restaurado no bloco `finally`,
com pós-check positivo. Nenhuma senha, token ou dado pessoal foi incluído no
repositório ou nos relatórios. Não houve migration nesta fase.

Código final `main@6fe2a46`; deployment Production
`dpl_3jzKGMWXjXYmJvuLk2JkfamfQL9T` em estado `READY`. Suíte: 185 arquivos e
1.028 testes aprovados, 9 arquivos e 37 testes ignorados; build de 146 rotas
aprovado. Relatório:
`docs/relatorios-fases/FASE-137-HOMOLOGACAO-AUTENTICADA-ERP-PAPEIS-PERMISSOES.md`.

## 16. Qualidade regressiva e decisões de integrações futuras — Fase 138

O lint foi convertido em barreira operacional: os 173 erros encontrados foram
eliminados ou reclassificados como dívida histórica explícita quando a correção
exige refatoração funcional. O baseline atual é de zero erros e 353 avisos, com
teto fixado no script `npm run lint`; qualquer aviso adicional passa a falhar o
comando. `npm run lint:errors` fornece uma verificação silenciosa de erros e
`npm run test:regression` executa a suíte completa com relatório detalhado.

Foram corrigidos problemas reais de renderização/qualidade na Home, carregamento
da Auditoria, componentes do formulário de financiamento e geração determinística
do identificador do QR. A configuração Vitest passou a ESM nativo, eliminando o
aviso de compatibilidade futura do Vite. Resultado: 185 arquivos e 1.028 testes
aprovados, 9 arquivos/37 testes live intencionalmente desativados e build de 146
rotas aprovado. Não houve migration; o banco permanece em `001–135`.

### Decisão aprovada para carteira legada

A importação será orientada por lote. Na tela, o operador selecionará um modelo
de comissão já cadastrado para a Racon e informará a data histórica da
contratação. O cronograma do modelo será projetado a partir dessa data: uma
venda com doze meses transcorridos e comissão prevista na parcela 18 produzirá
somente a etapa restante, seis meses à frente. Etapas vencidas não serão
recriadas nem recalculadas. O valor contratado será preservado em snapshot,
mesmo quando o grupo/cota atual já possuir valores diferentes.

O importador deverá comparar a parcela temporal calculada com eventual número
de parcela informado na planilha. Divergência bloqueia a linha para conferência,
em vez de inventar competência. Clientes contemplados usarão um fluxo/lote
separado com bloqueio explícito de geração de comissão. A implementação continua
aguardando uma amostra real da planilha para fechar cabeçalhos e validações.

### Decisão aprovada para API Racon

O primeiro contrato será exclusivo da Racon. O payload não receberá campo de
identificação da administradora: credencial e endpoint já definem a integração.
Cada futura administradora terá contrato/conector independente. A recepção Racon
deverá suportar grupo, cotas, vagas disponíveis e totais, taxas, seguro, fundo de
reserva, prazo, assembleias realizadas, primeira assembleia, características de
contemplação, média de lance livre e contemplados do mês.

A tela de auditoria da integração nascerá desativada, mas pronta para
homologação. Ela deverá mostrar lote, estado, possíveis erros por registro,
última tentativa, perda de conexão e ação clara de reprocessar. Recebimentos
serão idempotentes para que uma repetição após queda de conexão não duplique
grupo, estatística ou contemplação.

Conciliação bancária e projeção de caixa foram adiadas por decisão do produto.
Próxima entrega externa: documento do contrato da API Racon. A importação da
carteira legada foi implementada na Fase 139 após validação da planilha real.

Relatório: `docs/relatorios-fases/FASE-138-QUALIDADE-REGRESSIVA-E-DECISOES-FUTURAS.md`.

## 17. Importação auditável da carteira legada Racon — Fase 139

A rota autenticada `/erp/clientes/importar` lê planilhas `.xlsx`, exige prévia
e permite selecionar regra histórica Racon e beneficiário direto, ou importar
explicitamente sem comissão. Documento e telefone ausentes geram tags de
pendência. Erros estruturais, duplicidade ou grupo sem correspondência canônica
bloqueiam a linha.

As migrations 136–137 criam lotes e itens tenant-aware, idempotência por arquivo
e configuração e resolução do código numérico da planilha contra o catálogo.
A venda/cota histórica continua disponível para lances e contemplações, com o
valor contratado congelado. `afeta_faturamento=false` a exclui de faturamento,
metas e indicadores. Não é criada receita da franqueadora: apenas previsões
futuras diretas ao participante/sócio, líquidas do imposto vigente na data.

O contrato é a parcela 1. Até o dia 10, a parcela 2 vence no dia 10 do mês
seguinte; após o dia 10, no segundo mês seguinte. Etapas vencidas não são
recriadas. A planilha validada possui 157 linhas e nenhum dado foi importado
automaticamente. Quatorze dos 27 grupos distintos estão prontos; os demais
devem ser cadastrados/concedidos antes da confirmação.

Relatório:
`docs/relatorios-fases/FASE-139-IMPORTACAO-CARTEIRA-LEGADA-RACON.md`.

## 18. Contrato da API Racon v1 — Fase 140

O contrato candidato `1.0.0` define uma entrada exclusiva da Racon, sem UUID,
administradora, empresa ou franquia no payload. Credencial e endpoint resolvem a
origem global; todas as franquias com concessão Racon ativa e seus sites
autorizados herdam o catálogo, enquanto overrides locais permanecem separados.

O contrato cobre grupos, produtos/cotas comerciais, modalidades e parcelas
independentes, vagas, taxas, seguro, prazos, assembleias, lances, estatísticas
mensais e contemplações individuais opcionais sem dados pessoais. HMAC-SHA256,
proteção contra replay, idempotência, ordenação por versão, retry, consulta de
lote e auditoria/reprocessamento foram especificados. Nenhuma mensagem pode
alterar vendas, contratos, faturamento, caixa ou comissões.

Esta fase é exclusivamente documental: endpoints, filas, credenciais e tela de
auditoria continuam desativados até aprovação técnica da matriz e congelamento
do contrato. Artefatos:

- `docs/integracoes/racon/CONTRATO-API-RACON-V1.md`;
- `docs/integracoes/racon/openapi-racon-v1.yaml`;
- `docs/integracoes/racon/MENSAGEM-ENVIO-MATRIZ.md`;
- `docs/relatorios-fases/FASE-140-CONTRATO-API-RACON-V1.md`.

## 19. Auditoria do catálogo SaaS, ERP e sites — Fase 141

A auditoria confirmou uma única base física, mas editores divergentes e uma
governança incompleta. O ERP grava grupo `LOCAL/PENDENTE_PLATFORM` diretamente
na tabela canônica, o painel antigo do site possui outro conjunto de campos e a
Platform promove a mesma linha sem merge/deduplicação. A leitura pública não
exige status global, permitindo que legado ou proposta local do próprio tenant
seja elegível antes da homologação.

Em Produção há 19 grupos Racon e 176 produtos ativos: somente um grupo está
`GLOBAL/GLOBAL`; 18 estão `LEGADO/CONFIGURACAO_PENDENTE`, mas os 19 são
publicáveis pela regra atual. Dezessete ainda não possuem valores relevantes na
estrutura N:N de parcelas por modalidade. O número 5388 colide entre os tipos
Veículo e Moto, exigindo identidade composta até confirmação da matriz.

O estado-alvo aprovado para implementação futura separa propostas de catálogo
do catálogo global. ERP e painel do site reutilizarão formulário, validação e
server action únicos; a Platform poderá criar, fundir ou vincular a um grupo
existente. Somente catálogo homologado será consumido por sites, ERP, propostas
e contratações. A reconciliação dos grupos Gauchinho preservará UUIDs e operação
antes do corte do filtro público.

Relatório:
`docs/relatorios-fases/FASE-141-AUDITORIA-CATALOGO-GRUPOS-SAAS-ERP-SITES.md`.

Verificação posterior confirmou que o botão atual “Atualizar visualização” é
somente uma invalidação segura de cache (`revalidatePath`): ele atualiza a
leitura dos dados já cadastrados, mas não sincroniza, homologa nem publica novos
grupos. O catálogo público permaneceu operacional e os 38 testes direcionados
continuaram aprovados.

## 20. Comparação dos dados reais do site com SaaS/ERP — Fase 142

A página pública usa os mesmos UUIDs de `grupos_consorcio` e `grupos_cotas` do
SaaS/ERP. Os 19 grupos Racon do catálogo aparecem em Produção e a taxa/fundo do
grupo são usados diretamente nos cálculos. Não há uma tabela financeira paralela
do site.

A regra de negócio foi refinada: Integral, Reduzida e Personalizada são opções
do mesmo conceito “modalidade da parcela”. O SaaS distribui disponibilidade e
parâmetros, enquanto um motor único calcula o valor final para site, ERP,
proposta e contratação. A nomenclatura de comissão/lance não deve representar
modalidade da parcela. Também foram encontrados um produto sem parcela-base no
1463, produtos de mesmo crédito duplicados no 5488, seis grupos com zero vagas
ainda publicados e uma inconsistência manual de prazo no 5388 Moto.

O modelo-alvo mantém uma versão global homologada e permite à franquia criar uma
versão candidata. Alterações operacionais de baixo risco podem ser provisórias e
locais, com expiração e alerta; dados financeiros/estruturais exigem homologação
antes da publicação global. A transição deve preservar UUIDs e operação atual.

Relatório:
`docs/relatorios-fases/FASE-142-AUDITORIA-GRUPOS-SITE-SAAS-ERP.md`.

A tela de vinculações foi confirmada como exclusiva para correção histórica. O
seletor de empresa não filtra o catálogo exibido nem o contador de publicação:
uma empresa sem concessão ainda aparece com 19 grupos “publicados”. Em escala,
o catálogo deve ser editado uma única vez por administradora e propagado por
versão/tag de cache a todas as concessões ativas, sem atualização individual.

## 21. Fluxo da contratação e permissões — Fase 143

O requisito confirmado estabelece que o site calcula e gera a contratação; o
ERP confere a integridade, associa a cota real e participantes, formaliza a venda
e gera comissões. A auditoria encontrou que o site preserva seu cálculo no
snapshot, mas o servidor ainda não recalcula integralmente o payload na criação
da proposta e a RPC de formalização substitui a parcela por um valor de
`grupo_cota_modalidade_valores`. Esse comportamento será corrigido para um
snapshot servidor imutável, versionado e com hash.

O Admin do site da franquia ficará restrito à apresentação local: visibilidade,
destaque, ordem, textos e subconjunto das modalidades oficiais. Taxas, fórmula,
créditos e regras globais permanecem na Platform; correções locais geram pedido
de homologação. O editor de cotas hoje visível para não-Superadmin, embora
bloqueado pelas actions, deve ser removido da interface.

As permissões serão separadas por capacidade para catálogo, apresentação,
solicitação, homologação, proposta, conferência, cota real, participantes e
formalização. Menu, rota, server action, RPC e RLS devem aplicar a mesma decisão
tenant-aware e negar por padrão.

Relatório:
`docs/relatorios-fases/FASE-143-FLUXO-CONTRATACAO-CATALOGO-E-PERMISSOES.md`.

## 22. Snapshot comercial imutável do site e formalização ERP — Fase 144

O site permanece como origem do cálculo completo de crédito, parcela, seguro,
lances e pós-contemplação. A criação da proposta passou a repetir o cálculo no
servidor com o mesmo motor TypeScript e o catálogo autorizado, descartando
resultados financeiros enviados pelo navegador. O snapshot persistido recebe
versão, data, origem, imutabilidade e hash SHA-256.

O ERP confere a assinatura, preserva crédito/parcela aceitos e bloqueia a troca
de grupo/produto nas propostas novas. Modalidade, perfil e cronograma no ERP são
exclusivamente referências para o motor de comissão. A migration 138 removeu a
tabela N:N de parcelas por modalidade como fonte da venda e impediu que uma
venda altere o catálogo global compartilhado.

O editor estrutural antigo de produtos foi ocultado para não-Superadmin. A
franquia mantém somente configuração de apresentação local e essa escrita exige
`gerenciar_grupos`, usando obrigatoriamente o tenant ativo da sessão. O Supabase
principal está alinhado em `001–138`.

Relatório:
`docs/relatorios-fases/FASE-144-SNAPSHOT-COMERCIAL-SITE-ERP-E-PERMISSOES.md`.

## 23. Catálogo de créditos, autonomia local e projeção de caixa — Fase 145

`grupos_consorcio` permanece canônico por administradora e `grupos_cotas`
representa somente valores de crédito, não parcelas. As categorias N:N permitem
que o mesmo UUID de grupo seja publicado em múltiplos segmentos. O site calcula
Integral, Reduzida e Personalizada a partir das regras do grupo; o ERP conserva
o snapshot aceito pelo cliente.

A franquia pode ocultar grupo/modalidade e usar uma alteração estrutural
candidata enquanto aguarda homologação. Somente a Platform promove a alteração
para toda a rede. Zero vagas mantém o grupo publicado com o estado “Aguardando
novas vagas”. A importação histórica pode criar grupo/crédito básico inativo,
sem afetar faturamento ou disponibilizar venda.

O financeiro exibe projeção mensal baseada no saldo contábil append-only,
comissões líquidas previstas e contas abertas da empresa. Conciliação e
sincronização bancária não fazem parte desta fase. O schema de Produção foi
saneado até `144` e o lint remoto não apresenta erros.

Relatório:
`docs/relatorios-fases/FASE-145-CATALOGO-CREDITOS-GOVERNANCA-E-PROJECAO-CAIXA.md`.

## 24. Identidade e convite do responsável da franquia — Fase 146

O cadastro da Platform cria uma identidade-base neutra em `usuarios` e mantém
papel, permissões, módulos e condição de responsável exclusivamente no vínculo
N:N `empresa_usuarios`. O campo legado `usuarios.perfil` não representa mais o
papel tenant e recebe `visualizador`, valor aceito pela constraint histórica.

Um vínculo de empresa aceita somente papel `COMPANY`: papéis `PLATFORM` são
rejeitados por trigger, e papéis customizados precisam pertencer à mesma
empresa. Assim, marcar “Responsável Principal” não promove o usuário a
Superadmin da plataforma.

O convite é emitido pelo Supabase Auth. O UUID de autenticação é persistido em
`usuarios.auth_user_id`; o usuário define a própria senha em `/definir-senha` e
`rpc_ativar_meus_convites()` ativa apenas seus vínculos pendentes. Falhas de
entrega preservam o vínculo como `CONVIDADO` para reenvio auditável.

Relatório:
`docs/relatorios-fases/FASE-146-HOTFIX-USUARIO-PRINCIPAL-FRANQUIA.md`.

## 25. Domínios tenant e DNS automático — Fase 147

`empresa_dominios` mantém estados independentes para registro no projeto
Vercel, propagação DNS e HTTPS/SSL. O cadastro da Platform tenta registrar o
host no projeto `guachinho-site`, obtém os registros recomendados e apresenta ao
operador apenas o apontamento necessário no provedor do domínio.

A ativação não é manual: DNS público e HTTPS precisam fornecer evidência real.
Pendências são reprocessadas pelo cron `/api/cron/dominios` a cada dez minutos,
protegido por `CRON_SECRET`. Alterar o host invalida a verificação anterior e
reinicia o ciclo. A integração usa `VERCEL_API_TOKEN` exclusivamente no servidor.

Relatório:
`docs/relatorios-fases/FASE-147-DOMINIOS-DNS-VERCEL-AUTOMATICO.md`.

## 26. Tipo canônico, categorias N:N e reajuste anual no SaaS — Fase 148

O tipo estrutural do grupo é `tipo_administradora_id` (UUID). O campo textual
`modalidade` existe somente por compatibilidade e é sincronizado por trigger,
eliminando divergências como um UUID Imóvel ainda descrito como Moto.

Categorias de publicação são independentes e N:N. Um único grupo pode aparecer
simultaneamente nas abas Imóvel, Automóvel e Moto sem duplicar grupo, taxas ou
créditos. Modalidades de parcela continuam sendo Integral, Reduzida e
Personalizada e não devem ser confundidas com tipo ou categoria.

Empresas, administradoras e grupos permanecem visíveis no admin do site somente
para consulta. A Plataforma SaaS é o único local de mutação global. O reajuste
anual altera exclusivamente os valores de crédito, de forma transacional e
auditada; o site mantém seu motor de cálculo de parcelas e o ERP conserva o
snapshot comercial aceito pelo cliente.

Relatório:
`docs/relatorios-fases/FASE-148-GRUPOS-TIPO-CANONICO-REAJUSTE-SAAS-E-LEITURA-SITE.md`.

## 27. Isolamento tenant nas consultas SaaS do admin — Fase 149

O namespace `/admin` sempre opera no tenant resolvido pelo host, sessão e
vínculo ativo, inclusive quando o operador também é Platform Superadmin. A
consulta de empresa mostra somente `empresaAtiva`; a consulta de
administradoras mostra apenas concessões ativas de `empresa_administradoras`
para esse mesmo UUID.

Rotas de detalhe validam o UUID solicitado contra o tenant ou concessão antes
da leitura. A visão global de todas as franquias, administradoras e vínculos
existe apenas em `/platform`. Assim, privilégios globais não provocam exposição
acidental de outros tenants dentro do site de uma franquia.

Relatório:
`docs/relatorios-fases/FASE-149-ESCOPO-TENANT-CONSULTAS-SAAS-NO-SITE.md`.

## 28. DNS Registro.br, domínio raiz e delegação Vercel — Fase 150

`empresa_dominios.tipo` é a única fonte para distinguir domínio próprio de
subdomínio. A quantidade de pontos não pode ser usada, pois domínios brasileiros
como `.com.br` seriam classificados incorretamente.

Para domínio próprio, o fluxo preferencial delega o DNS completo à Vercel por
`ns1.vercel-dns.com` e `ns2.vercel-dns.com`, somente depois de o host estar no
projeto `guachinho-site`. Se houver e-mail, MX/TXT devem ser preservados antes da
troca. Para subdomínio, mantém-se o provedor do domínio pai e usa-se CNAME.

O diagnóstico aceita a delegação NS da Vercel, o IP atual recomendado pelo
projeto e o IP legado ainda suportado. Presença de variáveis de ambiente indica
apenas credenciais configuradas, não conexão validada. Falhas de token, conflito
de projeto, DNS e SSL permanecem estados independentes e auditáveis; a
confirmação manual de presença na Vercel é um fallback explícito.

Relatório:
`docs/relatorios-fases/FASE-150-DNS-REGISTROBR-VERCEL.md`.

## 29. Cadastro completo e bootstrap do responsável — Fase 151

O cadastro da Master Franquia mantém CNPJ, telefone, WhatsApp e CEP
normalizados no banco, enquanto a interface aplica máscaras brasileiras. O
endereço da sede é estruturado em `cep`, `endereco`, `numero`, `complemento`,
`bairro`, `cidade` e `estado`. A consulta ViaCEP é apenas uma assistência de
preenchimento: o operador pode corrigir os dados manualmente e o servidor
valida CNPJ, DDD/número, CEP e UF antes da persistência.

O primeiro responsável é cadastrado ainda durante `em_treinamento`. Esse fluxo
é exclusivo do Platform Superadmin, conserva papel `COMPANY`, quota, módulos,
unicidade do responsável, vínculo N:N em `empresa_usuarios` e auditoria. A
empresa não precisa estar ativa para receber o primeiro convite porque esse
vínculo é justamente um requisito para sua ativação; acesso operacional do
tenant continua condicionado aos gates normais de empresa e vínculo.

Relatório:
`docs/relatorios-fases/FASE-151-CADASTRO-MASTER-ENDERECO-E-BOOTSTRAP-RESPONSAVEL.md`.

## 30. Detalhes operacionais, tabela canônica e múltiplos lances — Fase 152

O UUID de `grupos_consorcio` continua sendo a identidade canônica consumida por
SaaS, Site e ERP. As visualizações tenant exibem assembleias realizadas/prazo,
prazo restante, capacidade de participantes, taxas, seguro, vagas, observações
operacionais e os tipos de lance registrados no catálogo global.

`grupos_modalidades_lance` é a coleção canônica N:1 de estratégias por grupo.
Ela admite vários tipos de lance, recurso próprio mínimo e a modalidade de
parcela que o motor do site já interpreta. O cadastro é feito no SaaS por RPC
transacional; os campos escalares legados do grupo guardam somente o primeiro
lance válido para compatibilidade, sem substituir a coleção.

`grupos_tabelas` guarda exatamente um documento comercial atual por UUID do
grupo. O bucket `grupos-tabelas` é privado e não possui leitura direta por
usuários autenticados: upload e URL assinada passam por Server Actions que
validam vínculo N:N, permissão `gerenciar_grupos` para escrita e concessão da
administradora. Upload pelo Site ou ERP substitui o arquivo anterior e atualiza
ambos os portais; `grupos_tabelas_historico` preserva metadados imutáveis de
cada substituição, incluindo empresa, usuário, origem e horário.

Relatório:
`docs/relatorios-fases/FASE-152-GRUPOS-DETALHES-TABELA-CANONICA-E-LANCES.md`.

## 31. Cadastro e exibição do responsável da Master — Fase 153

`empresa_usuarios` possui duas relações com `usuarios`: a identidade vinculada
em `usuario_id` e o eventual autor em `convidado_por`. Todo embedding PostgREST
partindo de `empresa_usuarios` deve declarar explicitamente
`usuarios!empresa_usuarios_usuario_id_fkey`; relações implícitas são proibidas
porque se tornam ambíguas e podem ocultar toda a equipe.

O cadastro resolve o vínculo por UUID e consulta a identidade por `usuario_id`
em uma segunda operação administrativa. Essa separação mantém o fluxo
idempotente, reaproveita identidades globais sem duplicá-las e preserva a
relação N:N entre usuário e empresas. O mecanismo histórico por convite foi
substituído pelo cadastro direto descrito na seção 36.

Ao iniciar o cadastro na ficha da Master, o UUID da empresa é carregado no
formulário global, o primeiro usuário é marcado como responsável e o operador
pode retornar à mesma ficha. A empresa pode permanecer `em_treinamento`: o
responsável é pré-requisito para ativação, não consequência dela.

Relatório:
`docs/relatorios-fases/FASE-153-HOTFIX-CONVITE-RESPONSAVEL-MASTER.md`.

## 32. Data civil sem deslocamento de fuso — Hotfix

Campos SQL `date`, como `contratacoes_online.data_nascimento`, representam uma
data civil e não um instante. A apresentação de strings `AAAA-MM-DD` deve ser
feita sem conversão UTC/local, evitando que fusos negativos exibam o dia
anterior. Timestamps e objetos `Date` continuam sujeitos à formatação temporal
normal.

O hotfix não altera nem recalcula registros: ele corrige somente a apresentação
do valor já persistido e mantém o formulário de edição no formato ISO civil.
Relatório:
`docs/relatorios-fases/HOTFIX-DATA-NASCIMENTO-SEM-DESLOCAMENTO-FUSO.md`.

## 33. Parcelas consolidadas pela quantidade de cotas — Hotfix

O cálculo de linha mantém valores unitários para permitir a escolha comercial
de cada cota, mas todo resumo de proposta ou contratação apresenta valores
consolidados. `parcelaIntegralTotal` e `parcelaReduzidaTotal` somam a parcela de
cada linha multiplicada por `quantidadeCotas`, assim como crédito, primeira
parcela e demais totais já faziam.

A leitura prioriza a recomposição pelas linhas persistidas para corrigir também
snapshots anteriores que gravaram totais unitários. Quando todas as linhas
compartilham a mesma razão reduzida/integral, a interface explicita o percentual
aplicado, como “Parcela reduzida (60%)”. Não há alteração de fatos ou migration.
Relatório:
`docs/relatorios-fases/HOTFIX-PARCELAS-CONSOLIDADAS-POR-COTAS.md`.

## 34. Parcela total por linha e padrão visual pós-contemplação — Hotfix

Na tabela pública de grupos, “Parcela” representa o desembolso total da linha:
parcela unitária da modalidade selecionada, com a opção de seguro aplicável,
multiplicada por `quantidadeCotas`. Assim, linha e rodapé usam o mesmo valor
consolidado.

A parcela pós-contemplação mantém a fórmula comercial vigente e passa a usar o
destaque amarelo dos valores comerciais principais em desktop, mobile e telas
de ajustes. Não há alteração de dados ou migration. Relatório:
`docs/relatorios-fases/HOTFIX-GRUPOS-PARCELA-TOTAL-LINHA-COR-POS-CONTEMPLACAO.md`.

## 35. Parcela reduzida da proposta preserva a simulação — Hotfix

Quando a modalidade selecionada é reduzida ou personalizada, os campos
“Parcela inicial estimada” e “Parcela reduzida” da proposta representam o mesmo
desembolso inicial aceito pelo cliente. Ambos usam `primeiraParcela` do snapshot
e, portanto, incluem o seguro somente quando ele foi selecionado na tela de
grupos.

O percentual exibido continua descrevendo a razão comercial entre as parcelas
base reduzida e integral, sem transformar seguro em redução. A leitura recompõe
também propostas anteriores que preservam modalidade e primeira parcela, sem
alterar fatos no banco. Relatório:
`docs/relatorios-fases/HOTFIX-PROPOSTA-PARCELA-REDUZIDA-IGUAL-SIMULADA.md`.

## 36. Cadastro direto com senha inicial e troca obrigatória — Hotfix

O Platform Superadmin cadastra o usuário sem envio de convite ou recuperação
de senha por e-mail. O servidor cria e confirma a identidade no Supabase Auth,
gera uma senha inicial criptograficamente aleatória e ativa o vínculo N:N em
`empresa_usuarios`. A senha é devolvida somente na resposta imediata da ação
para cópia pelo operador; ela não é gravada em tabelas, auditoria ou logs.

A listagem global usa o cliente administrativo somente após validar
`PLATFORM_SUPERADMIN`, pois a RLS tenant não deve ocultar vínculos da governança
global. Erros de leitura são exibidos, nunca convertidos silenciosamente em
“0 usuários”. Quando o cadastro cria o primeiro responsável, o fluxo executa
`rpc_platform_ativar_empresa`; com os demais gates satisfeitos, empresa e
assinatura são ativadas imediatamente.

A ficha da Master usa a mesma leitura administrativa após autorização e deve
contabilizar vínculos ativos ainda durante `em_treinamento`. O gate de usuário
não pode depender de a empresa já estar ativa, pois o primeiro responsável é
justamente um pré-requisito para essa ativação.

A identidade recebe `app_metadata.exige_troca_senha = true`. Login e proxy
direcionam essa sessão exclusivamente para `/definir-senha`; após a alteração,
o servidor marca o requisito como concluído e libera a navegação. Identidades
que já estejam ativas em outra empresa são apenas vinculadas à nova franquia e
mantêm sua senha atual, evitando redefinir uma credencial global por causa de
um novo vínculo tenant. Convites históricos continuam compatíveis com
`rpc_ativar_meus_convites()`, sem novos e-mails.

Não há migration, backfill ou alteração de dados históricos neste hotfix.
Relatório:
`docs/relatorios-fases/HOTFIX-USUARIO-SENHA-INICIAL-TROCA-OBRIGATORIA.md`.

## 37. Regras comerciais informativas no cadastro de grupos — Fase 155

`grupos_modalidades_lance` permanece como a única coleção de modalidades de
lance consumida por Site, ERP e Platform. A migration 153 acrescenta a base de
referência (`SALDO_DEVEDOR` ou `CREDITO`) sem criar tabela paralela. Máximo
embutido e recurso próprio mínimo são apresentados separadamente e não escolhem
nem alteram a modalidade da parcela.

O percentual efetivo da parcela reduzida é configurado no grupo e não exige a
seleção manual de modalidade de comissão. As três faixas canônicas de comissão
continuam inalteradas. Para novos grupos, a vigência informativa pode ser até a
contemplação ou até a assembleia X; nesse último caso a integral começa em X+1,
com data projetada a partir da primeira assembleia. Configurações ausentes em
grupos legados permanecem nulas e não produzem texto novo nas propostas.

O ERP cria o candidato local com UUID definitivo e o disponibiliza para
continuidade do cadastro no próprio tenant. A homologação da Platform promove o
mesmo registro para `GLOBAL`; não duplica grupo nem altera snapshots históricos.

Relatório:
`docs/relatorios-fases/FASE-155-GRUPOS-LANCES-E-VIGENCIA-PARCELA-REDUZIDA.md`.

## 37. Cadastro completo e opções fixas de parcela reduzida — Fase 156

O cadastro compartilhado entre ERP e Platform passou a expor os campos já
canônicos de fundo de reserva, seguro prestamista em fator decimal e observações.
A tabela comercial continua no Storage privado e nas tabelas canônicas da Fase
152; seu envio pode ocorrer no mesmo formulário depois da criação do UUID
definitivo do grupo.

`grupos_consorcio.percentuais_parcela_reduzida` guarda uma coleção ordenada de
opções fixas, como 60% e 70%. A primeira mantém compatibilidade com o campo
singular legado. Grupos antigos sem a coleção continuam inalterados. O site
permite selecionar uma das opções e o servidor valida e congela essa escolha no
snapshot comercial. As faixas de comissão permanecem independentes.

O ERP pode escrever diretamente a coleção somente em grupo local originado pelo
próprio tenant; catálogo global continua sob autoridade exclusiva da Platform.
O fluxo de cadastro oferece salvar e continuar ou salvar e retornar à lista,
onde o novo grupo aparece com seu estado de homologação.

Relatório:
`docs/relatorios-fases/FASE-156-CADASTRO-COMPLETO-GRUPOS-OPCOES-REDUZIDAS.md`.

## 38. Seguro prestamista global dos grupos — Fase 157

Seguro prestamista deixa de ser uma capacidade opcional do grupo. Todo grupo
mantém apenas sua taxa decimal; a adesão antes da contemplação pertence à venda
e o seguro é obrigatório após a contemplação. ERP, Platform e o cadastro
administrativo legado não exibem mais checkbox de habilitação.

As colunas `seguro_habilitado` e `seguro_pos_contemplacao` permanecem somente
para compatibilidade com o runtime existente. A migration 155 normaliza grupos
existentes e define `true` como padrão futuro, sem remover dados nem alterar
snapshots históricos.

No site, `grupos_consorcio.seguro_percentual` é a fonte canônica tanto para a
disponibilidade das opções `Com`/`Sem` quanto para o valor calculado. A opção
`Com` soma o seguro calculado com o fator do grupo; a opção `Sem` mantém a
primeira parcela sem esse acréscimo. Os booleanos legados não substituem a taxa.

Relatório:
`docs/relatorios-fases/FASE-157-SEGURO-PRESTAMISTA-GLOBAL-GRUPOS.md`.

## 39. Créditos comerciais no cadastro de grupos — Fase 158

ERP e Platform gerenciam os créditos comerciais na tabela canônica
`grupos_cotas`. O formulário de grupo permite preparar e incluir múltiplos
créditos; a tabela de detalhes oferece edição e exclusão. Grupos locais podem
ser gerenciados imediatamente pelo tenant de origem, enquanto grupos globais
permanecem sob autoridade da Platform.

Edição ou exclusão nunca reescreve fatos históricos: produto utilizado é
inativado e, em caso de mudança de valor, substituído por uma nova opção. A
parcela não é persistida nesse cadastro; continua calculada pelo site e
congelada no snapshot da proposta.

Relatório:
`docs/relatorios-fases/FASE-158-CREDITOS-GRUPO-INCLUIR-EDITAR-EXCLUIR.md`.

## 40. Status canônico da Master Franquia — Fase 159

As transições operacionais da Master Franquia usam os valores canônicos da
tabela `empresas`: `ativo`, `suspenso`, `cancelado` e `em_treinamento`. O campo
booleano `ativo` permanece coerente e protegido pela constraint
`empresas_status_ativo_coerente`; a correção não flexibiliza essa integridade.

As RPCs de ativação, suspensão e reativação gravam o mesmo vocabulário no
registro e na auditoria. O hub e a listagem da Platform reconhecem os estados
canônicos e apresentam os rótulos femininos apenas na interface.

Relatório:
`docs/relatorios-fases/FASE-159-ATIVACAO-MASTER-STATUS-CANONICO.md`.

## 41. Publicação atômica do site na ativação — Fase 160

Ativar uma Master Franquia publica, na mesma transação, a empresa, a assinatura,
o branding institucional e o vínculo do modelo de site. A transição exige domínio
principal ativo e verificado; identidade e modelo também são obrigatórios.

O resolver público continua falhando fechado. A ativação não cria fallback por
slug nem ignora verificação de domínio. Registros ativados antes desta regra são
reconciliados somente quando todo o conjunto publicável já está configurado.

Relatório:
`docs/relatorios-fases/FASE-160-PUBLICACAO-SITE-ATIVACAO-MASTER.md`.

## 42. Runtime orientado pelo modelo e menus do tenant — Fase 161

`empresa_site_modelos` é a fonte canônica da apresentação efetiva do tenant. O
runtime combina o catálogo do `site_modelos` com `menus_habilitados`, carrega
identidade, seções e footer do modelo e aplica apenas overrides não nulos do
branding da empresa.

Templates que fornecem chrome próprio, como `racon_inspired`, substituem o
header/footer global em todas as páginas públicas. Nenhum CTA é criado fora do
catálogo habilitado. A seleção publicada de menus operacionais também funciona
como entitlement explícito das rotas correspondentes; ausência de aprovação
mantém a falha fechada.

Relatório:
`docs/relatorios-fases/FASE-161-MENUS-MODELO-RUNTIME-TENANT.md`.

## 43. Rotas canônicas do catálogo Racon — Hotfix

Os menus e CTAs do modelo `racon_inspired` apontam exclusivamente para rotas
públicas existentes: imóvel com parcela reduzida, carro sem entrada e caminhão
para autônomo. A migration 161 reconcilia catálogo, banners e links auxiliares
sem modificar a seleção de menus de qualquer empresa.

O chrome do modelo apresenta todos os menus configurados também no desktop e
as âncoras institucionais `sobre` e `contato` pertencem ao próprio template,
mantendo a identidade visual Racon em toda a navegação.

Relatório:
`docs/relatorios-fases/HOTFIX-ROTAS-MENUS-MODELO-RACON.md`.

## 44. Formalização ERP com múltiplas cotas — Fase 170

A concessão de administradoras no ERP usa o estado canônico
`empresa_administradoras.status = 'ATIVA'`. Erros dessa consulta não podem ser
convertidos em catálogo vazio, pois isso oculta grupos válidos e induz o
operador a acreditar que o produto não foi cadastrado.

Uma contratação continua gerando exatamente uma venda, pelo crédito e parcela
totais aceitos. `quantidade_cotas` congela a quantidade comercial e a venda
passa a possuir uma ou mais `cotas_definitivas`, ordenadas e únicas por
`(venda_id, ordem_cota)`. Crédito e parcela unitários reconciliam exatamente com
o total da venda; comissão e previsões permanecem únicas por venda e usam o
snapshot total, sem multiplicação posterior.

Snapshots assinados pelo site são imutáveis também quanto à quantidade. A RPC
multicotas reutiliza o conversor canônico dentro da mesma transação, exige
`formalizar_vendas`, valida tenant, concessão, grupo, produto e total contratado
e não altera o catálogo global. Registros históricos permanecem com quantidade
e ordem 1.

Relatório:
`docs/relatorios-fases/FASE-170-ERP-FORMALIZACAO-MULTIPLAS-COTAS.md`.

## 44. Identidade independente por tenant — Fase 162

O branding efetivo de todas as superfícies é resolvido pelo domínio e composto a
partir de `empresa_branding` e `empresa_site_modelos`. Site público, login,
Admin, ERP e Área do Parceiro recebem o mesmo contexto de nome, logomarca e
paleta, sem importar identidade de outra empresa.

O modelo `racon_inspired` usa tema claro branco/azul e não renderiza mascote,
textos, metadata ou assistente próprios do Gauchinho. As funcionalidades
operacionais continuam compartilhadas; somente a apresentação é isolada. O
tenant original preserva seu tema legado em seu próprio domínio.

Relatório:
`docs/relatorios-fases/FASE-162-IDENTIDADE-INDEPENDENTE-TENANT-RACON.md`.

## 45. Aparência por página e bloco — Fase 163

O modelo Racon reutiliza `site_modelos.identidade_visual.paginas_blocos` para
armazenar overrides por caminho de página e identificador semântico de bloco.
Fundo, títulos, textos, destaques, botões e imagens são editáveis separadamente.
A precedência é padrão do modelo, página e bloco. Configurações ausentes
preservam os padrões e as imagens legadas de `imagens_banners`.

As cores aceitam hexadecimal validado e as imagens caminhos locais ou HTTPS;
não é permitido CSS arbitrário nesta configuração. O upload reutiliza a
biblioteca de mídia existente. A logo padrão usa `logo_padrao_url`, com o
arquivo oficial Racon como fallback exclusivo deste modelo.

`catalogo_menus[].ativo=false` oculta o menu no modelo; `ativo_padrao`
continua sendo apenas o padrão de onboarding. As seleções da empresa continuam
em `empresa_site_modelos.menus_habilitados`. Visibilidade não concede nem
revoga permissões de rotas. Não há migration, alteração de cálculos ou dados
comerciais. O salvamento permanece protegido pela RPC de Platform Superadmin.

Relatório: `docs/relatorios-fases/FASE-163-APARENCIA-PAGINAS-BLOCOS-RACON.md`.

## 46. Redefinição de senha do responsável — Fase 164

O Platform Superadmin pode gerar senha temporária para o responsável principal
ativo via listagem de usuários ou HUB da empresa. A ação valida o vínculo
`empresa_usuarios` na empresa informada e resolve `usuarios.auth_user_id`;
não presume igualdade entre identidade comercial e Auth.

A operação exige confirmação, substitui a senha global da identidade e
preserva papéis, vínculos e status. `app_metadata.exige_troca_senha=true`
reutiliza o fluxo obrigatório de definição da senha no login.
Os metadados registram autor e data, nunca a senha. A credencial é retornada
apenas para a resposta da ação e descartada da interface ao fechar o modal.
Nenhuma senha real é alterada como parte de testes ou implantação.

Relatório: `docs/relatorios-fases/FASE-164-NOVA-SENHA-RESPONSAVEL-PRINCIPAL.md`.

## 47. Isolamento do modelo e contraste de Grupos — Fase 165

Uma home institucional não é fallback visual Racon: o renderer Racon exige
`codigo=racon_inspired`. Entitlements continuam explícitos e fechados por padrão.
O vínculo legado Gauchinho com menus vazios foi reconciliado explicitamente com
seu próprio catálogo, sem trocar modelo ou alterar dados operacionais. O script
de reparação é idempotente, restrito e executado somente por operador autorizado.

Estilos de seleção e controles de Grupos são isolados pelo modelo Racon. A geração
de links resumidos/detalhados reutiliza o fluxo existente e verifica empresa ativa
e permissão canônica tanto na página quanto na API; visibilidade do botão não
concede acesso. Relatório:
`docs/relatorios-fases/FASE-165-RESTAURACAO-GAUCHINHO-CONTRASTE-GRUPOS.md`.

## 48. Modelos independentes, marca própria e contatos — Fase 166

Modelos derivados preservam a família de renderização pela relação canônica
`site_modelos.modelo_origem_id`, nunca por nome, slug ou prefixo. A resolução é
limitada e falha fechada diante de ciclo/origem ausente. Conteúdo, status,
publicação e vínculo da cópia continuam independentes.

Contatos públicos possuem precedência: `empresa_branding` da empresa, padrão
opcional em `site_modelos.identidade_visual.contatos`, ou ausência. Números de
exemplo não são fallback. Cópias destinadas a marca própria removem identidade
e campanhas da origem na própria edição antes do salvamento; o original é
imutável nessa operação.

Relatório: `docs/relatorios-fases/FASE-166-MODELOS-MARCA-PROPRIA-E-CONTATOS.md`.

## 49. Cadastro idempotente de Grupo no ERP — Fase 167

Novo grupo local é identificado por empresa, administradora, tipo e código
normalizado. O cliente bloqueia reenvio enquanto a operação está pendente; a
ação usa chave determinística, detecta registro anterior e sempre navega para o
resultado. A proteção definitiva no banco serializa a chave natural com
advisory transaction lock antes do insert, preservando o modelo N:N de tenant.

Relatório: `docs/relatorios-fases/FASE-167-IDEMPOTENCIA-CADASTRO-GRUPO-ERP.md`.

## 50. Aprovação resiliente e consolidação de grupos — Fase 168

A aprovação de grupo local pode reaplicar seus campos cadastrais antes da
promoção global. O gatilho de unicidade lógica valida apenas inserts ou mudança
real da chave natural `(empresa, administradora, código normalizado)`; atribuição
idempotente não constitui novo cadastro. Novas duplicidades continuam bloqueadas
com lock transacional.

Reparos de dados repetidos exigem lote previamente auditado, igualdade de
payload e ausência de qualquer uso comercial. A limpeza é transacional,
idempotente e preserva o registro mais antigo. A decisão de aprovação permanece
uma ação explícita do Platform Superadmin e a interface bloqueia reenvios.

Relatório: `docs/relatorios-fases/FASE-168-APROVACAO-E-CONSOLIDACAO-GRUPOS.md`.

## 51. Listagens dinâmicas e sem repetição — Fase 169

As páginas de catálogo e aprovação de grupos da Platform são sempre dinâmicas.
Como proteção de apresentação, o catálogo renderiza uma linha por chave natural
`(administradora, código normalizado)` e prefere a versão global; solicitações
renderizam uma linha por grupo, sem combinar empresas ou administradoras.

Essa camada não substitui a unicidade transacional do banco e não apaga dados.
Ela impede que estado de navegação anterior ou respostas expandidas exibam uma
entidade repetidamente após uma consolidação operacional.

Relatório: `docs/relatorios-fases/FASE-169-LISTAGEM-GRUPOS-SEM-REPETICAO.md`.

## 52. Programa de comissão exclusivo para importação histórica — Fase 170

Programas usados para recompor carteira antiga podem ser marcados em
`comissao_programas.uso_exclusivo_importacao_legado`. Nesse estado eles ficam
inativos e não homologados no motor canônico de novas vendas, mas continuam
disponíveis no importador histórico. A separação permite representar condições
contratuais antigas que se sobrepõem temporalmente a outro programa sem criar
ambiguidade para vendas novas.

A Platform Superadmin controla essa finalidade por RPC auditada. Um gatilho
impede a ativação acidental do programa exclusivo. O importador identifica e
prioriza essas regras e valida a data de cada contrato contra a vigência
selecionada antes de confirmar o lote. A importação preserva seus snapshots e
continua sem afetar o faturamento da empresa.

Relatório:
`docs/relatorios-fases/FASE-170-PROGRAMA-COMISSAO-IMPORTACAO-HISTORICA.md`.

## 53. Portais de parceiros com ERP compartilhado — Fase 171

Novos parceiros utilizam `parceiro_sites` e `parceiro_site_dominios` como
portais comerciais subordinados à empresa/franquia. O host resolve no servidor
`empresa_id`, `parceiro_site_id` e `organizacao_parceira_id`; o navegador não
informa esses identificadores como autoridade.

O portal parceiro não cria um segundo ERP nem duplica empresa: leads e
indicações públicos entram no ERP da franquia, com origem do site e organização
gravadas nas colunas canônicas já existentes. A área do parceiro continua
restringindo a consulta à própria organização. Sites e dados anteriores não
são migrados nem reinterpretados.

Quando houver ERP próprio, a unidade deve ser cadastrada como nova Master
Franquia, com empresa, usuários N:N, domínio e publicação próprios; um site de
parceiro permanece necessariamente no modo compartilhado.

Relatório:
`docs/relatorios-fases/FASE-171-PORTAIS-PARCEIROS-ERP-COMPARTILHADO.md`.

## 54. Agenda comercial tenant-aware e operação da equipe — Fase 172

Compromissos, disponibilidade e bloqueios da Agenda carregam `empresa_id`
obrigatório. O backfill deriva o tenant pelo lead ou por vínculo único ativo,
sem fallback fixo para a Gauchinho, e falha fechado diante de qualquer origem
ambígua. Lead e responsável são validados contra a mesma empresa.

A visão da equipe depende de `empresa_usuarios.agenda_acesso_todos` ou papel de
gestão. Consultores sem essa autorização operam somente compromissos próprios.
A conclusão usa RPC transacional com lock, atualiza lead e compromisso na mesma
transação e registra auditoria central. A interface oferece filtros por
responsável e status, seleção legível de lead, conflito de horários e registro
de não comparecimento.

As migrations 162–164 foram aplicadas no Supabase principal em 31/08/2026; os
24 compromissos existentes, cinco disponibilidades, três metadados e quatro
bloqueios foram preservados com tenant definido. Laura recebeu visão da equipe
no vínculo da Gauchinho. As pontes 163/164 mantêm compatibilidade durante a
troca da aplicação.

Relatório:
`docs/relatorios-fases/FASE-172-AGENDA-COMERCIAL-TENANT-UX-PERMISSOES.md`.

## 55. Vendas mensais e imposto em lote — Fase 173

Minhas comissões apresenta dois indicadores adicionais de produção no mês:
crédito total vendido e quantidade de cotas. Os fatos vêm de `vendas` e
`venda_participantes`, com tenant/participante resolvidos no servidor, paginação
e deduplicação por venda. Somente vendas confirmadas que afetam faturamento
participam; crédito já totalizado não é multiplicado novamente pelas cotas.

A aplicação fiscal em lote é uma operação administrativa explícita com prévia
e confirmação. A migration 170 instala a RPC sem alterar registros existentes.
Ela aplica a alíquota cadastrada selecionada às previsões sem movimentação,
incluindo importações históricas, preservando integralmente vendas que já
possuam movimentos financeiros ou origem fiscal não identificável. Registra
bruto original e líquido em snapshot e auditoria, sem desconto cumulativo,
sem alterar regras comerciais, caixa, pagamentos ou recebimentos.

O extrato lê também os snapshots fiscais próprios das importações e do lote,
sem depender exclusivamente do vínculo com uma previsão da franquia. A
operação exige sessão autenticada e administração da empresa; tenant e acesso
à rota são novamente validados na Server Action.

Relatório:
`docs/relatorios-fases/FASE-173-MINHAS-COMISSOES-VENDAS-E-IMPOSTO-LOTE.md`.

## 56. Cronograma próprio nas regras de comissão por perfil — Fase 174

Regras de participante podem optar explicitamente por não seguir o cronograma
da franqueadora. Nesse caso, o ERP persiste `etapas_cronograma` com meses
positivos e distintos e distribuição que fecha exatamente 100% do percentual
ou o valor fixo total. O formulário preserva as etapas ao editar e oferece
distribuição uniforme sem substituir silenciosamente a configuração por parcela
única.

A migration 171 mantém regras anteriores no caminho compatível e só reconstrói
previsões de perfil quando a nova escolha de cronograma próprio ou base fiscal
bruta for explícita. O cálculo congela base, imposto, regra e etapas no snapshot,
preserva o resíduo monetário na última parcela e não recalcula fatos históricos.
Previsões já elegíveis ou pagas não podem ser substituídas.

Relatório:
`docs/relatorios-fases/ERP-PERFIS-CRONOGRAMA-PROPRIO-CADASTRO.md`.

## 57. Agenda coletiva, dia todo e Google bidirecional — Fase 175

Compromissos podem ser individuais ou registrar, atomicamente, o snapshot de
todos os membros ativos com acesso à Agenda. Participantes leem o evento
coletivo; somente o responsável ou operadores autorizados a ver a equipe podem
alterá-lo. Conflitos incluem todos os participantes e são serializados no banco.

Data e hora civil são convertidas explicitamente no fuso `America/Cuiaba`, sem
depender do fuso do processo da aplicação. A interface oferece Dia todo e
duração separada em horas/minutos. Eventos sem lead possuem conclusão simples e
auditada; atendimentos preservam o fechamento comercial existente.

A integração Google usa um evento por participante, retry idempotente e vínculo
com a conta conectada. A importação Google → sistema é opt-in, tenant-aware e
preserva a origem: evento criado no Google é editado no Google; evento criado no
sistema é editado no sistema. Eventos privados não transferem detalhes. O job
usa paginação, `syncToken`, consentimento revalidado e segredo próprio.

Nenhum compromisso histórico é recalculado ou removido. Relatório:
`docs/relatorios-fases/FASE-175-AGENDA-EQUIPE-DIA-TODO-GOOGLE-BIDIRECIONAL.md`.

## 58. Hotfix de responsável da Agenda e formalização imobiliária — Fase 176

A Agenda considera elegível o membro ativo marcado como consultor no vínculo
N:N, inclusive quando seu papel canônico é `super_admin`. A validação continua
exigindo usuário ativo e vínculo com a empresa atual. Erros operacionais da
criação são devolvidos ao próprio formulário e não encerram a rota.

Na formalização, o `usuarios.id` preservado no snapshot público é resolvido para
`participantes_comerciais.id` pela relação canônica. Perfil e modalidade só são
pré-selecionados quando a origem é determinística: único vínculo de papel
`CONSULTOR` e código de modalidade derivado da condição comercial assinada.

A migration 173 restaura no programa ativo Racon Imóvel as três regras e etapas
já homologadas no catálogo canônico anterior. O processo não cria percentuais
novos e não altera vendas, previsões, recebimentos ou pagamentos existentes.

Relatório:
`docs/relatorios-fases/FASE-176-HOTFIX-AGENDA-E-FORMALIZACAO-RACON-IMOVEL.md`.
## 59. Visão e pagamento de comissões da equipe — Fase 177

O `super_admin` e Administradores/Gestores com `gerenciar_comissoes` podem selecionar um
participante ativo da própria empresa em Minhas Comissões. O pagamento exige
também `gerenciar_financeiro` e reutiliza a RPC financeira transacional, sem
escrita direta, mantendo elegibilidade, idempotência, caixa append-only e
auditoria. A migration 174 alinha a autorização interna da RPC a essa permissão
granular. Consultores permanecem restritos ao próprio extrato.

Relatório:
`docs/relatorios-fases/FASE-177-MINHAS-COMISSOES-VISAO-EQUIPE-PAGAMENTO.md`.

## 60. Link curto e imagem da proposta — Fase 178

Rascunhos compartilháveis deixam de transportar o payload comercial completo na
URL. A migration 175 mantém o conteúdo temporário no servidor e expõe somente
um código aleatório curto, resolvido junto ao tenant do host e à expiração. Links
assinados legados permanecem compatíveis durante a transição. O modal também
gera localmente um cartão PNG da primeira visão comercial para cópia e envio sem
link, sem persistir uma imagem ou alterar o snapshot.

Relatório:
`docs/relatorios-fases/FASE-178-LINK-CURTO-E-IMAGEM-PROPOSTA.md`.

## 61. Recálculo atômico e recuperação de comissões — Fase 179

O recálculo master de uma venda nunca remove previsões fora da transação do
motor canônico. A action usa a sessão autenticada, respeita a autorização N:N do
tenant e propaga falhas da RPC; assim, uma falha de regra ou permissão preserva o
cronograma anterior. A migration 176 recupera, com escopo fechado e validações
abortivas, as quatro vendas confirmadas que tiveram as previsões removidas pela
implementação anterior.

Relatório:
`docs/relatorios-fases/FASE-179-RECALCULO-ATOMICO-E-RECUPERACAO-COMISSOES.md`.

## 62. Restauração do cronograma histórico — Fase 180

Previsões históricas devem conservar o perfil, percentual e cronograma
congelados no momento da venda. A migration 177 corrige as quatro vendas
afetadas para o programa histórico de 2%, comprovado pelos snapshots, e valida
transacionalmente a recomposição de 23 parcelas e R$ 34.240,00 brutos. As regras
e vigências históricas permanecem imutáveis e o programa antigo não é reativado
para vendas futuras.

Relatório:
`docs/relatorios-fases/FASE-180-RESTAURACAO-CRONOGRAMA-HISTORICO-COMISSOES.md`.

## 63. Conciliação de PDF de repasse Racon — Fase 181

O relatório de Pedidos de Compras é persistido por hash, tenant e competência,
com linhas normalizadas por grupo, cota, parcela e valor. O total entra no caixa
como repasse bruto, enquanto a liberação das comissões ocorre somente em uma
segunda confirmação. Antes de liquidar, a rotina compara a regra vigente com o
programa congelado na previsão; mudanças reorganizam o cronograma aberto e
forçam nova conferência quando o PDF divergir. Relatório e sistema mantêm filas
separadas para ausências de cada lado e permitem vínculo manual auditado.

Relatório:
`docs/relatorios-fases/FASE-181-CONCILIACAO-PDF-REPASSE-RACON.md`.
## 64. Programa de Indicação público e comissões — Fase 182

O menu público de Indicação dos modelos Gauchinho e Racon reúne cadastro no
programa, envio de indicações e acompanhamento. Indicadores são participantes
comerciais tenant-aware do tipo `INDICADOR`; CPF e telefone são únicos dentro da
empresa, e a chave PIX permanece privada para recebimento.

Cada indicação possui registro próprio ligado ao lead. A venda é reconhecida
exclusivamente por `vendas.lead_id`, sem associação heurística por texto. A
consulta pública por CPF retorna somente os indicados daquele cadastro, com nome
parcialmente oculto, status e valor contratado.

Comissões usam o perfil `INDICADOR` e uma regra ativa e homologada cadastrada no
ERP para o mesmo programa da franqueadora. Não existe percentual ou valor padrão.
Elegibilidade e pagamento continuam no motor financeiro canônico.

Relatório:
`docs/relatorios-fases/FASE-182-PROGRAMA-INDICACAO-PUBLICO-COMISSOES.md`.

## 65. Correção da formalização multicotas e histórico — Fase 183

O histórico operacional aceita os eventos canônicos produzidos pela conversão
multicotas, incluindo `VENDA_FORMALIZADA` e `COTAS_DEFINITIVAS_GERADAS`. O insert
de auditoria final deixa de reverter venda e cotas já validadas na mesma transação.

Para contratações anteriores à coluna `quantidade_cotas`, o default técnico 1
não prevalece sobre uma quantidade explícita no snapshot comercial. A
reconciliação alcança somente contratações ainda sem venda e não modifica fatos
comerciais existentes.

Relatório:
`docs/relatorios-fases/FASE-183-CORRECAO-FORMALIZACAO-MULTICOTAS-HISTORICO.md`.

## 66. Conversão segura de Master em parceira e modelos publicados — Fase 193

O cadastro de portal parceiro cria a organização no mesmo fluxo quando ela
ainda não existe. A identidade personalizada seleciona um modelo publicado do
catálogo SaaS e preserva sua família de renderização pela cadeia canônica
`modelo_origem_id`; os portais suportam as famílias institucional e Racon sem
conteúdo executável arbitrário.

Uma Master criada por engano pode ser convertida para organização parceira de
outra Master e compartilhar seu ERP somente quando não possuir leads,
propostas, contratações, vendas ou caixa. A operação exige Platform Superadmin e
confirmação explícita, é transacional, transfere domínio e responsável para o
escopo parceiro e preserva a empresa de origem suspensa e auditável. A presença
de qualquer fato bloqueia a automação e exige migração assistida específica;
fatos nunca mudam de tenant silenciosamente.

Relatório:
`docs/relatorios-fases/FASE-193-MASTER-PARA-PARCEIRO-ERP-COMPARTILHADO-MODELOS.md`.



### Evolução operacional 194 — formalização sem bloqueio silencioso

A conferência da contratação resolve automaticamente uma modalidade de comissão
homologada, priorizando a escolha preservada na proposta. Opções sem regra
vigente ficam indisponíveis e o formulário apresenta as pendências exatas antes
de habilitar **Confirmar e formalizar venda**. Consulte
[`FASE-194-DESBLOQUEIO-FORMALIZACAO-MODALIDADE-CANONICA.md`](relatorios-fases/FASE-194-DESBLOQUEIO-FORMALIZACAO-MODALIDADE-CANONICA.md).

### Evolução operacional 195 — reconciliação do montante multicotas

Na formalização, depois de validados o tenant, o grupo, o produto canônico e a
quantidade contratada, o montante operacional é reconciliado pelo valor unitário
vigente do produto multiplicado pela quantidade. Divergências não bloqueiam a
criação das cotas: valor anterior e corrigido são registrados no histórico
append-only dentro da mesma transação. A venda preserva o total reconciliado e
cada cota definitiva recebe o valor unitário canônico. As previsões são
reconstruídas sobre o total antes de sua distribuição por cota, evitando que a
base de comissão fique limitada à primeira unidade criada pelo núcleo.

Relatório:
`docs/relatorios-fases/FASE-195-RECONCILIACAO-MONTANTE-FORMALIZACAO-MULTICOTAS.md`.






# Atualização operacional — Fase 190 (01/09/2026)

A limpeza das filas comerciais passa a oferecer exclusão em lote para o Master nas telas de propostas e contratações. A operação é uma exclusão lógica transacional por tenant, preserva documentos/histórico, gera auditoria central e é recusada integralmente quando qualquer registro selecionado já possui venda ou cota. Detalhes em `docs/relatorios-fases/FASE-190-EXCLUSAO-LOTE-PRE-COTA-MASTER.md`.

### Evolução operacional 196 — imposto automático e incremental

Toda nova previsão reconhecida aplica a configuração fiscal vigente na data da
venda e persiste bruto, alíquota, imposto e líquido. A distribuição multicotas
proporcionaliza esses fatos sem desconto cumulativo. O lote fiscal procura por
linha as previsões sem cálculo, mesmo que outras parcelas da venda já estejam
elegíveis; fatos pagos, conferidos ou cancelados permanecem imutáveis. A
reconciliação é idempotente, tenant-aware e auditada.

Relatório:
`docs/relatorios-fases/FASE-196-IMPOSTO-AUTOMATICO-COMISSOES-INCREMENTAIS.md`.

### Evolução operacional 197 — painel mensal de comissões da empresa

Comissões da empresa, próximos recebimentos, histórico e pagamentos possuem
filtros de competência independentes com opção Todos e cards de totais. O valor
gerado para a empresa é a comissão bruta da franqueadora na referência. Os
participantes ativos são exibidos como agrupadores, inclusive os que não geram
comissão, e suas previsões aparecem como subitens pagáveis individualmente ou
por seleção múltipla. O servidor consolida itens do mesmo participante e
competência em uma operação financeira idempotente.

Relatório:
`docs/relatorios-fases/FASE-197-PAINEL-MENSAL-COMISSOES-EMPRESA.md`.

### Evolução operacional 199 — reabertura da conciliação de repasse

Recebimentos originados por relatório PDF preservam a ligação explícita com a
respectiva importação. A ação **Conciliar** da lista de recebimentos reabre esse
relatório, inclusive quando não é o último importado, sem registrar outra entrada
de caixa. A área **Relatórios já importados** mantém os 100 registros correspondentes
ao horizonte da tela de recebimentos e permite abrir cada conferência com a mesma UI
do pós-importação; uma importação nova ou idempotente seleciona automaticamente o PDF
retornado pela operação. O card **Vinculados** abre a composição por linha e confronta o valor do
relatório com o valor efetivamente lançado em `financeiro_recebimento_itens`, mantendo
a alteração do vínculo sob a RPC financeira tenant-aware existente. Quando a linha já
possui baixa, a troca é bloqueada até o estorno compensatório do recebimento, pois fatos
do livro financeiro não são reescritos.

Relatório:
`docs/relatorios-fases/FASE-199-REABERTURA-CONCILIACAO-REPASSE-VINCULOS.md`.

### Evolução operacional 200 — transferência de comissões e crédito fiscal

Pagamento bancário de comissão gera saída na conta empresarial escolhida e, quando o
beneficiário possui conta interna vinculada, entrada nessa conta pelo mesmo pagamento.
Movimentos ausentes de pagamentos confirmados são recompostos de forma append-only,
idempotente e somente com origem/destino determinísticos. O Financeiro & Caixa também
expõe o imposto descontado das comissões na competência corrente como crédito reservado
para a obrigação fiscal, sem convertê-lo em entrada ou saldo bancário disponível.

Relatório:
`docs/relatorios-fases/FASE-200-TRANSFERENCIA-COMISSOES-CREDITO-FISCAL-CAIXA.md`.

### Evolução operacional 201 — filtros mensais e destino bancário da comissão

Financeiro & Caixa reconstrói saldos até o fim da competência selecionada e filtra
movimentos, extrato e crédito fiscal, com opção Todos. Pagamentos de comissão podem
informar conta de entrada opcional do mesmo tenant; correções de destino usam
transferência compensatória append-only. Vendas & Cotas filtra pela competência da
primeira parcela e apresenta valor vendido, meta, falta, comissões dos participantes e
valor da empresa. No Painel, os cards de vendas e comissões navegam para seus módulos.

Relatório:
`docs/relatorios-fases/FASE-201-FILTROS-FINANCEIRO-VENDAS-PAINEL-DESTINO-COMISSAO.md`.

### Evolução operacional 200 — reajuste anual canônico dos grupos

Cada grupo pode declarar reajuste anual fixo, com percentual, ou variável, com
nome do índice/alíquota. A constraint mantém os formatos mutuamente exclusivos;
grupos legados continuam sem regra até edição explícita. ERP e Platform editam
o mesmo dado, respeitando a homologação de alterações globais, e o catálogo
público apresenta a condição sem recalcular automaticamente créditos antigos.

Relatório:
`docs/relatorios-fases/FASE-200-REAJUSTE-ANUAL-CANONICO-GRUPOS.md`.

### Evolução operacional 201 — central de atenção e releitura do repasse

O recebimento do relatório é independente das pendências de conferência. A UI separa
linhas sem vínculo/cadastro, previsões do sistema ausentes no PDF e diferenças de valor,
permitindo aguardar o próximo relatório, manter crédito, registrar ajuste ou cancelar a
cota pela curva de estorno. As decisões ficam em
`erp_repasse_atencao_resolucoes`, livro append-only tenant-aware e idempotente.

O mesmo PDF pode ser reenviado: o hash recupera a importação existente e reavalia somente
linhas ainda abertas, sem criar outro recebimento ou caixa. Como os itens do relatório já
ficam persistidos, o histórico também oferece releitura direta sem novo upload. Vínculos,
baixas e resoluções anteriores permanecem imutáveis.

Relatório:
`docs/relatorios-fases/FASE-201-CENTRAL-ATENCAO-REPASSE-RELEITURA-IDEMPOTENTE.md`.

### Evolução operacional 202 — proposta em PDF com identidade Racon e capa Conquiste+

O PDF de proposta gerado pelo menu Grupos ("Gerar proposta PDF") ganha uma segunda
geração, sem migration: o mesmo `renderPropostaPdfBuffer` agora ramifica para um layout
por segmento quando a simulação tem grupos (`propostas.dados_simulacao.selecoes`), e
preserva o layout legado (Helvetica, sem imagens) quando não tem — proposta de simulador
avulso ou carta contemplada continuam iguais.

- `build-segmentos.ts` cruza `simulacoes_grupos_itens` com `grupos_consorcio` e
  `grupos_modalidades_lance` para produzir blocos por grupo (início da 1ª assembleia,
  prazo, taxas, todos os tipos de lance com o escolhido em destaque, evolução
  pós-contemplação) agrupados por segmento comercial (`imovel` | `veiculo` | `outro`),
  sempre separados visualmente (azul Racon × ciano).
- `custo-plano.ts` calcula o **custo do plano diluído** — `(taxa administração + fundo de
  reserva) ÷ prazo` = % ao mês, ×12 = % ao ano — deliberadamente diferente de "custo
  efetivo" (CET).
- A capa tem dois estilos, escolhidos em **Configurações → Propostas**
  (`configuracoes_sistema.propostas.capaEstilo`): `padrao` (documento, identidade Racon) ou
  `campanha` (visual "Conquiste+" — gradiente, lockup, selo do embaixador Rubinho, cena de
  casa/carro ao fundo). A mesma tela liga/desliga blocos inteiros (custo do plano, tipos de
  lance, evolução, comparativo, observação) e linhas de "Dados do grupo" — sempre por
  padrão da empresa, nunca campo a campo livre, para não arriscar o layout.
- O formulário de "Gerar proposta PDF" (menu Grupos, quando o usuário é consultor) pede
  observação livre e nome/telefone do consultor, opcionais, gravados em `propostas` e
  usados na folha de encerramento.
- Paginação: proposta só de um segmento sai em **capa + 2 folhas**; com dois segmentos,
  **capa + 3**; segmentos adicionais (3º grupo em diante) somam mais uma folha cada.
- Fontes (Archivo + Roboto Mono) e imagens (logo Racon, selo do Rubinho, cena de casa,
  gradientes da capa) ficam embutidas como base64 em `src/lib/proposta/pdf/fonts/` e
  `assets/`, lidas em runtime por `assets.ts` — sem chamada de rede, compatíveis com
  serverless (`next.config.ts` inclui esses diretórios via `outputFileTracingIncludes`).

Relatório:
`docs/relatorios-fases/FASE-202-PROPOSTA-PDF-RACON-CAMPANHA.md`.

### Evolução operacional 203 — repasse canônico, vínculo atômico e titular CNPJ

A conciliação do PDF registra a baixa exata por linha em
`erp_repasse_item_baixas`, livro append-only ligado ao recebimento e à previsão.
A troca de título, a reversão do anterior, o complemento do valor do relatório
e o recálculo das comissões da empresa e dos participantes ocorrem na mesma
transação. A view `erp_repasse_item_conciliacao_canonica` é a leitura unificada
para conferência entre valor do PDF, valor vinculado e previsão.

Para contratos de pessoa jurídica, `vendas.cliente_nome` passa a representar o
titular contratual pela razão social; o nome da pessoa física continua no
snapshot como responsável. O trigger de normalização impede que novas
conversões voltem a divergir entre Repasse, Comissões e Minhas comissões.

Relatório:
`docs/relatorios-fases/FASE-203-REPASSE-CANONICO-VINCULO-ATOMICO-CNPJ.md`.

### Evolução operacional 204 — inativação do vínculo participante–perfil

O vínculo `participante_comissao_perfis` pode ser inativado ou reativado pelo
ERP para uma combinação específica de participante, função comercial e perfil.
A ação não inativa a pessoa e não exclui registros: previsões e pagamentos já
gerados permanecem preservados, enquanto novas vendas consideram somente
vínculos ativos e dentro da vigência.

Relatório:
`docs/relatorios-fases/FASE-204-INATIVACAO-VINCULO-PARTICIPANTE-PERFIL.md`.

### Evolução operacional 205 — inativação de perfis e programas de comissão

Perfis de comissão e vínculos participante–perfil possuem controles de inativação
independentes, sempre preservando previsões e pagamentos existentes. Perfis inativos
deixam de ser elegíveis para novas regras e vínculos.

Programas antigos da franqueadora podem ser reservados exclusivamente para importação
histórica por `comissao_programas.uso_exclusivo_importacao_legado`; nesse estado suas
regras operacionais ficam inativas. O importador lista somente esses programas, enquanto
os formulários de novas comissões oferecem apenas programas ativos e não legados.

A aba Franqueadora separa a lista histórica do quadro **Comissões atualmente usadas**,
que considera simultaneamente programa ativo, regra homologada/ativa e vigência. Escopos
homologados simultâneos são destacados para conferência, sem exclusão automática.

Relatório:
`docs/relatorios-fases/FASE-205-INATIVACAO-PERFIS-PROGRAMAS-COMISSAO.md`.

### Evolução operacional 206 — ajuste manual auditado da comissão do participante

Para correções excepcionais de dados migrados, a tela Comissões da empresa permite
ajustar o valor gerado e o valor disponível da previsão do participante. A RPC
`rpc_ajustar_previsao_participante_manual` é tenant-aware, preserva o valor pago,
impede saldos incompatíveis e registra valores anteriores/novos, motivo, usuário e
data no snapshot canônico e na auditoria central.

Relatório:
`docs/relatorios-fases/FASE-206-AJUSTE-MANUAL-COMISSAO-PARTICIPANTE.md`.

### Evolução operacional 207 — indicação pública com primeiro nome

O formulário público de indicação aceita o primeiro nome da pessoa indicada,
mantendo obrigatórios um nome não vazio e um telefone válido. A API de criação
de leads segue a mesma regra, evitando que a interface bloqueie um cadastro que
o servidor já suporta.

Relatório:
`docs/relatorios-fases/FASE-207-INDICACAO-PRIMEIRO-NOME.md`.

### Evolução operacional 208 — exclusão auditada reabre linha do repasse

Quando uma venda ou comissão cadastrada a partir de um PDF está incorreta, a
exclusão master registra reversões nos livros append-only, remove o vínculo
operacional e devolve a linha importada ao estado `NAO_ENCONTRADO`. Havendo
histórico financeiro, venda, cota e previsões permanecem canceladas como
tombstones auditáveis; sem histórico, a exclusão física continua disponível.
Comissões de participantes já pagas exigem estorno prévio.

Relatório:
`docs/relatorios-fases/FASE-208-EXCLUSAO-VENDA-REABRE-REPASSE.md`.

### Evolução operacional 209 — conversão de Master em parceira sem interromper o site

A criação de `parceiro_sites` usa o identificador interno retornado por
`current_usuario_id()`, compatível com a chave estrangeira para `usuarios`.
Masters sem fatos operacionais podem ser convertidas em organizações parceiras
da anfitriã, preservando usuário, modelo publicado e domínio verificado. O site
continua publicado no mesmo runtime, enquanto o usuário passa a compartilhar o
ERP da Master anfitriã; o tenant anterior fica suspenso para auditoria.
O host canônico do parceiro deve acompanhar a variante principal publicada no
provedor (`apex` ou `www`) para nunca formar ciclos de redirecionamento.

Relatório:
`docs/relatorios-fases/FASE-209-RACON-SINOP-PARCEIRA-SITE-PUBLICADO.md`.

### Evolução operacional 212 — parceiro convertido visível e acesso preservado

O detalhe da Master anfitriã consulta organizações parceiras pelos campos
canônicos, incluindo o modelo e os domínios próprios de cada site. Indicadores e
abas distinguem domínios da Master e de parceiros, sem usar o modelo da Master
como identidade do site parceiro. Em conversões assistidas auditadas, o único
responsável administrativo da origem pode preservar o acesso ao ERP
compartilhado mediante promoção explícita, limitada por IDs e registrada em
auditoria.
Sites parceiros que usam um modelo publicado carregam a mesma fonte canônica de
catálogo de menus, seções, logotipo e rodapé utilizada pelos sites completos de
tenant. As rotas públicas operacionais preservam os headers de atribuição do
parceiro e consomem os dados da Master anfitriã, evitando uma cópia divergente do
modelo ou dos dados.

Relatório:
`docs/relatorios-fases/FASE-212-VISIBILIDADE-PARCEIRO-MODELO-DOMINIO-ERP.md`.

### Evolução operacional 213 — identidade pública independente do ERP compartilhado

Cada `parceiro_sites` resolve domínio, modelo publicado, identidade visual, menus,
conteúdo, logotipo e contatos próprios. O vínculo com a empresa anfitriã existe
somente para propriedade, autorização, ERP compartilhado e dados operacionais
permitidos; `empresa_branding` da anfitriã não pode sobrescrever a apresentação
pública do parceiro. Recursos exclusivos da marca anfitriã, como mascote e
assistente, também não são renderizados no domínio parceiro.

Relatório:
`docs/relatorios-fases/FASE-213-IDENTIDADE-INDEPENDENTE-SITE-PARCEIRO.md`.

### Evolução operacional 214 — exclusão operacional e recriação pelo repasse

A exclusão administrativa de venda/cota originada no PDF remove suas previsões
canceladas das telas operacionais da empresa e do participante, reabre a linha
original como `NAO_ENCONTRADO` e mantém somente o tombstone histórico exigido
pelos livros append-only. O vínculo anterior preserva a referência da venda e do
valor do participante. Na recriação, o operador pesquisa o título pelo nome do
cliente e informa separadamente o valor recebido pela empresa e a comissão do
vendedor; ambos ficam validados e auditados na mesma transação.

Relatório:
`docs/relatorios-fases/FASE-214-EXCLUSAO-OPERACIONAL-REPASSE-RECRIACAO-VALORES.md`.

### Evolução operacional 209 — identificação de consultores e grupos em formação

Seletores de consultor exibem o tipo de comissão canônico antes do nome, derivado do
vínculo ativo e vigente em `participante_comissao_perfis.papel_tipo`, permitindo distinguir
Master, Sócio, Indicação, SDR e os demais perfis no lançamento comercial. Registros do
mesmo login são consolidados no seletor. Grupos cuja `data_primeira_assembleia` é futura recebem a tag
`Em Formação` no ERP e no site público. No catálogo público, a identificação do grupo
deixa de apresentar o percentual/descrição de reajuste nessa posição. A regra é somente
de apresentação, usa data civil em `America/Cuiaba` e não altera fatos ou status no banco.

Relatório:
`docs/relatorios-fases/FASE-209-IDENTIFICACAO-CONSULTORES-E-GRUPOS-EM-FORMACAO.md`.

### Evolução operacional 210 — conclusão do cadastro no Programa de Indicação

O cadastro público bem-sucedido de indicador encerra o formulário e apresenta um estado
de confirmação com ações para fazer uma indicação, visualizar as próprias indicações ou
retornar à página inicial. A consulta recebe previamente o CPF usado no cadastro. Erros
mantêm o formulário disponível, e o fluxo não altera a API, comissões ou dados históricos.

Relatório:
`docs/relatorios-fases/FASE-210-POS-CADASTRO-PROGRAMA-INDICACAO.md`.

### Evolução operacional 211 — conferência de contratações sem erro de permissão

Lista, layout e detalhe de Contratações usam o mesmo guard do módulo ERP. Usuários com
`gerenciar_propostas` podem abrir e conferir o registro sem receber erro 500; a criação
da venda e das cotas continua restrita a `formalizar_vendas` ou aos papéis administrativos
canônicos. Quando a permissão final não existe, a interface informa a limitação, desabilita
a confirmação e não amplia autoridade por simples visibilidade do módulo.

### Evolução operacional 215 — identidade Racon Sinop e contraste de Grupos

O portal parceiro Racon Sinop preserva identidade pública própria e passa a usar a
paleta Racon azul canônica, sem herdar a cor escura da empresa anfitriã de ERP. A
alteração é limitada ao branding do portal parceiro e não modifica dados operacionais.
Na página pública de Grupos, os títulos da tabela usam fundo da cor primária do
portal e texto branco; a tag `Em Formação` usa azul escuro com texto branco nos
layouts desktop e mobile.

Relatório:
`docs/relatorios-fases/FASE-215-PALETA-RACON-SINOP-E-CONTRASTE-GRUPOS.md`.

Relatório:
`docs/relatorios-fases/FASE-211-ACESSO-DETALHE-CONTRATACOES-ERP.md`.

### Hotfix — upload de mídia no editor de modelos Platform

O upload de imagem do editor de templates executa a Server Action em uma transição
React, preservando o contexto de ação necessário para chamadas iniciadas por eventos
do cliente. O controle continua exigindo Platform Superadmin, validando tipo e tamanho
de arquivo e usando o bucket `site-template-assets`; não há mudança de RLS, migration
ou alteração de mídia já persistida.

Relatório:
`docs/relatorios-fases/HOTFIX-UPLOAD-MIDIA-MODELO-PLATFORM.md`.

### Evolução operacional 216 — proposta PDF com cenários de lance

O PDF da tela pública de Grupos mantém a seleção gravada como cenário principal
e passa a exibir explicitamente saldo pós-lance e parcela pós-contemplação. Se
a seleção usa lance, uma faixa inferior apresenta a alternativa sem lance
embutido, calculada sobre o mesmo grupo e prazo, sem repetir taxas ou alterar
o snapshot, catálogo, dados financeiros ou regras comerciais.

Relatório:
`docs/relatorios-fases/FASE-216-PROPOSTA-PDF-CENARIOS-LANCE.md`.

### Hotfix operacional 217 — links públicos de proposta em portal parceiro

O proxy reconhece `/proposta` como rota operacional de portal parceiro, em vez
de reescrevê-la para a home institucional. A página e sua API continuam
recebendo o contexto de empresa e parceiro resolvido pelo host; o código curto
é validado contra essa empresa no servidor, sem fallback de tenant.

Relatório:
`docs/relatorios-fases/FASE-217-PARCEIRO-ACESSO-LINK-PROPOSTA.md`.

### Evolução operacional 218 — proposta PDF resumida

A geração de proposta em Grupos permite uma versão resumida que preserva a
identidade do PDF e reproduz somente o recorte de dados do link público
resumido. A proposta detalhada continua disponível como padrão; a escolha
altera apenas a apresentação do documento e não modifica o snapshot da
simulação, seus valores ou seus dados históricos.

Relatório:
`docs/relatorios-fases/FASE-218-PROPOSTA-PDF-RESUMIDA.md`.
### Hotfix — compartilhamento do link e QR Code de eventos

A listagem administrativa e o detalhe de eventos oferecem cópia do link público
e visualização/download PNG do QR de `/eventos/{slug}`, gerado no navegador com
o domínio atual. A operação independe da configuração de QR único reutilizável
e não altera seus vínculos, períodos, dados ou permissões. Eventos ainda não
publicados exibem aviso no compartilhamento.

Relatório:
`docs/relatorios-fases/HOTFIX-EVENTOS-QR-LINK-COMPARTILHAMENTO.md`.

### Hotfix — favicon Racon por domínio

O favicon deixa de ser metadata estática global e passa a acompanhar a
identidade resolvida para cada domínio. Branding explícito continua prioritário;
sites da família `racon_inspired` sem ícone próprio usam o “R” oficial da Racon,
enquanto os demais preservam o favicon anterior. A mudança é somente de
apresentação e não altera modelos, dados ou permissões.

Relatório:
`docs/relatorios-fases/HOTFIX-FAVICON-RACON-POR-DOMINIO.md`.

### Hotfix — contraste do formulário público de eventos

Os rótulos de todos os campos do formulário público de inscrição em eventos,
inclusive a opção de acompanhante e seus campos condicionais, usam texto
branco em negrito para preservar a legibilidade sobre o tema escuro. Não há
alteração de dados, validação, permissões ou comportamento operacional.

Relatório:
`docs/relatorios-fases/HOTFIX-FORMULARIO-EVENTOS-CONTRASTE-ROTULOS.md`.

### Hotfix — auditoria de usuários e entrada segura no ERP

A entrada do ERP usa a mesma autorização efetiva que combina módulos da
empresa, seleção individual, papel e permissões. `/erp` mantém o painel como
destino preferencial e, quando o usuário possui módulos operacionais mas não o
painel, redireciona para o primeiro módulo autorizado. O atalho do painel
administrativo recebe esse destino calculado e não aparece para quem não possui
rota efetiva. A correção resolve o 404 da Laura sem ampliar suas permissões e
também protege os demais usuários com seleção equivalente.

Relatório:
`docs/relatorios-fases/HOTFIX-AUDITORIA-USUARIOS-ENTRADA-ERP.md`.

### Operação Multi-tenant 219 — Área de Login e Backoffice em Domínios de Parceiros

Usuários de empresas operacionais (como Gauchinho Consórcios) podem acessar normalmente `/login`, `/admin` e `/erp` a partir de domínios públicos de parceiros (ex.: `raconsinop.com.br`). O proxy do Next.js preserva rotas administrativas e o pipeline de cookies `@supabase/ssr`, mantendo a regra canônica de isolamento de leads (`leads_apenas_proprios`) e aplicando a identidade visual dinâmica do parceiro (`racon_inspired`).

Relatório:
`docs/relatorios-fases/FASE-219-LOGIN-BACKOFFICE-SITES-PARCEIROS.md`.

### Evolução Operacional 220 — Download de PDF de Propostas e Unificação por Cliente e Data

1. **Download Direto de PDF da Proposta:**
   - Adicionado botão de download direto do PDF no wizard público (`/proposta/[token]` e tela de sucesso) e ações rápidas nas tabelas do Admin (`/admin/propostas`) e ERP (`/erp/propostas`).
   - Novo endpoint público dedicado `GET /api/public/contratacoes/[token]/pdf` que localiza a proposta por `public_token` e redireciona para a URL assinada do storage.
   - Geração sob demanda integrada via `getPropostaPdfDownloadUrl`: caso a proposta não possua o arquivo pré-gerado, o sistema gera o PDF e a projeção no storage automaticamente em tempo real sem lançar exceção.

2. **Unificação e Deduplicação por Cliente e Data:**
   - Criação do serviço `proposta-unificacao-service.ts` para busca de propostas ativas do dia (`buscarPropostaAtivaDoDia`) e agrupamento diário (`agruparPropostasPorClienteEData`).
   - Reutilização inteligente: quando o mesmo cliente (telefone/WhatsApp e nome) refaz ou altera a simulação na mesma data no site, a proposta aberta existente é atualizada em vez de gerar linhas duplicadas no banco.
   - Status finais (`Contratada`, `Cancelada`, `Perdida`) são preservados integralmente sem sobrescrita.
   - Tabelas de propostas do Admin e ERP com suporte nativo a agrupamento diário por cliente e badge de cotações no dia.

Relatório:
`docs/relatorios-fases/FASE-220-DOWNLOAD-PDF-PROPOSTAS-UNIFICACAO-CLIENTE-DATA.md`.

### Evolução Operacional 221 — Exibição Completa dos Dados de Cadastro, Vagas Disponíveis e Observações de Grupos no Site

1. **Correção do Ciclo de Datas e Capacidade (`calcularCicloGrupoDatas`):**
   - Resolução da 1ª assembleia priorizando o campo oficial `data_primeira_assembleia` cadastrado no grupo, eliminando a dependência obrigatória de `data_base_parcelas` para grupos novos ou em formação.
   - Cálculo automático da data estimada de término do grupo somando o prazo total em meses à data da primeira assembleia.
   - Resolução de participantes priorizando `capacidade_total` sobre `quantidade_cotas_sorteio`, eliminando o erro de participantes vazios que solicitava cadastro de sorteio no admin.
   - Inclusão do campo `vagasDisponiveis` normalizado no retorno do ciclo.

2. **Painel Completo na Aba "Ajustar" (`GrupoCicloDetalhes`):**
   - Grade com 10 cartões informativos cobrindo: Vagas disponíveis, Participantes / Capacidade, 1ª assembleia (início), Término estimado e prazo total, Assembleias realizadas e prazo restante, Taxa administrativa, Fundo de reserva, Reajuste anual, Seguro mensal e Administradora/Modalidade.
   - Exibição destacada das **Observações Operacionais do SaaS** contendo as diretrizes de lances e sorteios cadastradas no grupo.

3. **Visibilidade de Vagas na Listagem Pública:**
   - Badges de vagas disponíveis (`X vagas`) integradas na coluna de identificação dos grupos na tabela desktop (`GrupoRow`) e nos cartões mobile (`GrupoMobileCard`).

Relatório:
`docs/relatorios-fases/FASE-221-EXIBICAO-DADOS-CADASTRO-VAGAS-GRUPOS-SITE.md`.

### Evolução Operacional 222 — Correção de Persistência de Lances no ERP e Resolução do Erro 404

1. **Eliminação de 404 por Criação de Páginas Físicas do App Router:**
   - Criação de `src/app/erp/lances/page.tsx`, `src/app/erp/assembleias/page.tsx` e `src/app/erp/repasse-franquia/page.tsx`.
   - No Next.js App Router, pastas físicas que continham `layout.tsx` e `actions.ts` sem `page.tsx` interceptavam requisições e Server Actions sem resolver rota de folha, retornando 404. Com as páginas concretas com `dynamic = "force-dynamic"`, o endpoint de renderização e revalidação opera com estabilidade total.

2. **Permissão de Escrita e Auditoria no Banco (`createAdminClient`):**
   - As server actions `salvarEstrategiaLanceCompletaAction`, `confirmarLanceOperacionalAction` e `revogarConfirmacaoLanceOperacionalAction` realizam a verificação canônica de acesso via `requireErpRouteAccess("lances")` e, em seguida, utilizam o cliente administrativo (`createAdminClient()`) para executar `upsert` em `cota_estrategias_lance` e inserção de auditoria em `cota_estrategias_lance_historico`.
   - Supera a restrição da migration 078 que limitava escrita authenticated direta, preservando auditoria multi-tenant fechada por empresa.

3. **UX Resiliente e Feedback de Submissão (`erp-lances-view.tsx`):**
   - Inclusão de banner de erro com ícone de alerta caso o backend reporte inconsistência na cota.
   - Estado de carregamento (`isSubmitting`) com spinner e botão desabilitado para evitar submissões concorrentes repetidas.
   - Atualização suave de tela via `router.refresh()` ao concluir com êxito, substituindo recarregamento bruto de página (`window.location.reload()`).
   - Normalização robusta de valores monetários no formato pt-BR (`num`) e conversão segura de datas civil (`normalizeDate`).

Relatório:
`docs/relatorios-fases/FASE-222-CORRECAO-SALVAR-LANCES-ERP-404.md`.

### Evolução Operacional 223 — Módulo Financeiro: Conta-Corrente dos Sócios no ERP Gauchinho

1. **Objetivo e Arquitetura do Módulo (`/erp/conta-corrente-socios`):**
   - Criação de uma área financeira visual, intuitiva e auditada para conciliação e equalização societária entre sócios (Fernando Hugo e Eroni Bolfe, 50% cada).
   - Suporte a duas modalidades de apresentação:
     - **Visualização Resumida:** Frase instantânea direta sobre a situação financeira do sócio, 6 cards principais com indicadores de impacto, termômetro de cobertura da empresa, metas individuais de venda e projeção futura 30/60/90 dias.
     - **Visualização Detalhada:** Tabela completa de rateios com identificador de desembolso pessoal, extrato cronológico do ledger imutável, comissões divididas por classificação, reservas preventivas e fechamento mensal.

2. **Estrutura de Dados e Imutabilidade (Migration 219):**
   - `socio_conta_corrente_movimentos`: Ledger financeiro append-only com trigger `bloquear_delete_ledger_socio` que impede deleção física de lançamentos. Retificações utilizam estorno auditado com inversão de natureza contábil (`CREDITO` / `DEBITO`).
   - `financeiro_despesa_rateios`: Rateio granular de despesas da empresa e pessoais (`IGUAL_50_50`, `PERCENTUAL_SOCIETARIO`, `EXCLUSIVO_SOCIO`, `EMPRESA_INTEGRAL`), calculando automaticamente saldos a compensar ou créditos de equalização.
   - `financeiro_reservas_socios`: Retenções preventivas para aluguel, folha, tributos e contingências, separando rigorosamente o Saldo Contábil do **Valor Disponível para Saque**.
   - `financeiro_previsoes_orcamento`: Orçamento de despesas fixas recorrentes e variáveis sugeridas pelo sistema com base na média dos últimos 3 meses.
   - `financeiro_compensacoes_comissoes`: Abatimento auditado de despesas operacionais retendo comissões elegíveis através do fluxo **"USAR COMISSÃO PARA COMPENSAR"**.
   - `financeiro_metas_socios`: Metas mensais individuais de venda e cálculo automático de break-even.

3. **Automação e Conciliação Societária:**
   - Equalização contínua: Quando um sócio antecipa o pagamento de despesas da empresa com recursos próprios (`pago_pessoalmente = true`), o sistema gera crédito de reembolso para o pagador e débito proporcional para o parceiro, mantendo a igualdade patrimonial da sociedade.
   - Motor de Break-Even: Calcula o volume necessário de vendas em cotas com base na taxa média de comissão (3,5%) para suprir o déficit de cobertura do mês.

Relatório:
`docs/relatorios-fases/FASE-223-CONTA-CORRENTE-SOCIOS-ERP.md`.

### Evolução de Branding 224 — Padronização Oficial do Favicon do Site Gauchinho

1. **Atualização da Identidade na Barra do Navegador:**
   - Substituição do favicon padrão legado (triângulo da Vercel) pelos novos assets oficiais da marca Gauchinho: letra "G" estilizada com cuia e bomba de chimarrão sobre canvas minimalista preto sólido.
   - Geração e distribuição de múltiplos formatos de alta densidade em `gauchinho-app/public/`:
     - `favicon.ico`: Formato ICO multi-resolução contendo fluxos PNG de 16x16, 32x32, 48x48, 64x64, 128x128 e 256x256 px.
     - `favicon-gauchinho.png`: Resolução mestre de 512x512 px.
     - `icon.png`: Resolução 512x512 px padrão App Router do Next.js.
     - `apple-touch-icon.png`: Resolução 180x180 px para atalhos mobile iOS/Android.

2. **Isolamento de Marca e Multi-tenancy (`resolveFaviconConfig`):**
   - Criação de `src/lib/tenant/favicon-resolver.ts` garantindo que:
     - Modelos Racon preservam rigorosamente `/racon/favicon-racon.png` (letra "R").
     - Tenants e sites de parceiros com favicon customizado têm sua URL respeitada prioritariamente.
     - O site Gauchinho Consórcios e páginas padrão utilizam a nova suíte de favicons do Gauchinho.

Relatório:
`docs/relatorios-fases/FASE-224-PADRONIZACAO-FAVICON-GAUCHINHO.md`.

### Evolução Operacional 225 — Expansão de Períodos, Quadro de Conferência Mensal e Auditoria na Conta-Corrente dos Sócios

1. **Expansão Multifuncional de Períodos (`/erp/conta-corrente-socios`):**
   - Criação do seletor abrangente de períodos com suporte a:
     - Mês específico, Intervalo de meses, Ano inteiro, Todos os períodos (histórico consolidado) e Período personalizado com seletores De / Até (`YYYY-MM-DD`).
     - Opções rápidas integradas no dropdown: Mês atual, Mês anterior, Últimos 3 meses, Últimos 6 meses, Ano atual, Todos os períodos e Personalizado.
   - Sincronização e persistência de filtros via URL query parameters (`tipo_periodo`, `mes`, `de`, `ate`, `socio`), viabilizando links diretos e auditoria remota.

2. **Diferenciação Visual e Matemática: Movimentação vs Saldo Acumulado:**
   - **Visão do Mês / Intervalo:** Foco na apuração da competência: `Saldo Inicial em 01/MM + Movimentações Líquidas (Créditos - Débitos - Reservas - Saques) = Saldo Final em 30/MM & Disponível para Saque`.
   - **Visão "Todos os Períodos":** Consolidado histórico geral com 8 métricas de vida societária (Comissões pertencentes, Despesas de responsabilidade, Desembolsos do próprio bolso, Compensações, Saques efetuados, Reservas ativas, Saldo Geral e Disponível Geral).
   - Eliminação de ambiguidade: Interface destaca visualmente que o resultado do período (ex: +R$ 5.000) não se confunde com a posição acumulada histórica (ex: R$ 17.000).

3. **Quadro de Conferência Mensal e Auditoria do Ledger:**
   - **Tabela de Conferência Mensal Encadeada (`conferenciaMensal`):** Listagem cronológica de competências onde o Saldo Inicial de um mês é rigorosamente igual ao Saldo Final do mês anterior (`saldoInicial[i] === saldoFinal[i-1]`). Linhas interativas com badges de status de fechamento.
   - **Drill-Down Analítico:** Modal detalhado ativado ao clicar em qualquer mês da tabela de conferência, exibindo cada lançamento contábil (Data, Descrição, Origem, Débito, Crédito, Saldo e Responsável).
   - **Painel Fechamento Geral & Auditoria do Ledger:** Comparativo transparente entre o Saldo Contábil do Dashboard e o Saldo do Ledger Imutável (`socio_conta_corrente_movimentos`), exibindo badge verde **STATUS OK** ou card vermelho/âmbar **ALERTA DE DIVERGÊNCIA** com detalhamento do valor discrepante.
   - **Módulo de Domínio Puro:** `src/lib/erp/conta-corrente-periodos.ts` com 11 testes unitários dedicados cobrindo resolução temporal e encadeamento contábil.

Relatório:
`docs/relatorios-fases/FASE-225-EXPANSAO-PERIODOS-CONTA-CORRENTE-SOCIOS.md`.

### Evolução Operacional 226 — Reconciliação Real de Caixa vs Competência, Despesas Pagas e Comissões Recebidas na Conta-Corrente dos Sócios

1. **Correção de Causa Raiz e Confiabilidade de Queries:**
   - **Correção da Query de Despesas:** Removida coluna inexistente `categoria` da query de `financeiro_contas_pagar` que provocava falha HTTP 400 (Postgres `42703`) e zerava indevidamente despesas, responsabilidades e pagamentos do bolso.
   - **Correção do Termômetro vs Sócio:** O termômetro de cobertura agora reflete os dados apurados estritamente dentro do período selecionado e diferencia comissões faturadas/elegíveis de recursos bancários consolidados em `financeiro_contas_saldos`.

2. **Isolamento Absoluto das 4 Dimensões da Informação:**
   - **A) PREVISTO:** Parcelas futuras estimadas a vencer das vendas ativas.
   - **B) GARANTIDO:** Comissões com elegibilidade contratual faturada no período.
   - **C) RECEBIDO / PAGO:** Movimentações financeiras que efetivamente transitaram pelo caixa no período (liquidadas via `financeiro_pagamentos` ou contas com status `paga`).
   - **D) ACUMULADO:** Posição histórica global (patrimônio anterior somado às operações realizadas).

3. **Duplo Regime: Competência vs. Caixa:**
   - Implementado seletor `[ Competência ]` / `[ Caixa ]` sincronizado na URL via `regime`.
   - **Regime de Competência:** Apura comissões pela data da parcela/etapa (`data_prevista_repasse` / `created_at`) e despesas pela competência contábil (`competencia` ou vencimento).
   - **Regime de Caixa:** Apura comissões pela data real do pagamento (`financeiro_pagamentos.data_pagamento`) e despesas pela data de liquidação (`pago_em`).

4. **Quadro Comparativo Geral dos Sócios (Item 10) & Grid de 12 Cards Operacionais (Item 9):**
   - **Visão Todos os Sócios:** Tabela comparativa `FERNANDO | ERONI | TOTAL EMPRESA` contendo 10 linhas contábeis e operacionais rigorosamente reconciliadas (Comissões Garantidas, Recebidas, A Receber, Responsabilidade, Pago do Bolso, Pago pela Empresa, Equalização, Reservas, Saques e Saldo Atual).
   - **Visão Individual:** 12 cards de fluxo com separação entre Comissões Garantidas, Recebidas, A Receber, Futuro Previsto, Responsabilidade, Paguei do Bolso, Pago pela Empresa, Equalização (com sinal e cor indicativa), Reservas, Já Sacado, Disponível para Saque Agora (realista baseado em caixa) e Disponível Projetado.

5. **Conferência Analítica das Despesas e Comissões com Drill-Down (Itens 11 e 12):**
   - Seções dedicadas com 6 cards clicáveis cada. Ao clicar em qualquer card (ex: Total Pago, Pago por Fernando, Total Recebido, Total a Receber), abre-se modal com todos os lançamentos individuais auditáveis.
   - 5 cards de fluxo integrados no topo da aba "Despesas & Rateios" (Item 8).

6. **Testes Unitários e de Reconciliação Matemática (Item 18):**
   - 34 testes unitários e de reconciliação aprovados com 100% de sucesso em `conta-corrente-periodos.test.ts` e `conta-corrente-socios.test.ts`.
   - Comprovação matemática de que a soma dos lançamentos do banco bate rigorosamente com os cards do dashboard, respeitando a equalização societária 50/50.

Relatório:
`docs/relatorios-fases/FASE-226-RECONCILIACAO-REAL-CONTA-CORRENTE-SOCIOS.md`.

### Evolução Operacional 227 — Eventos: Check-in Conversacional Mobile, Emissão Atômica do Número da Sorte, Gestão de Prêmios e Modo Telão de Palco

1. **Preservação Integral de Infraestrutura e Reutilização:**
   - Mantida integralmente a estrutura de QR Code permanente (`qr_codes_unicos`, `qr_codes_unicos_vinculos` e rota `/qr/[slug]`).
   - Motor de sorteio canônico (`sorteio.ts`) e tabela `eventos_sorteio_participantes` mantidos e integrados.
   - Eventos anteriores preservados sem quebras (`checkin_interativo_ativo = false` mantém formulário tradicional).

2. **Nova Experiência Mobile Conversacional (1 Pergunta por Tela):**
   - Fluxo touch otimizado para celular em tela cheia: Boas-vindas → Nome → WhatsApp (com verificação instantânea de presença já confirmada) → 3 perguntas de qualificação comercial (Veículo, Moradia, Capacidade de investimento mensal) → Auto check-in e emissão do número da sorte → Tela final de confirmação.
   - Emissão de código atômico sequencial (`001`, `002`, `027`...) via trava transacional Postgres `pg_advisory_xact_lock`, impedindo duplicações mesmo sob alta concorrência.
   - Idempotência no WhatsApp: unicidade por par `(evento_id + telefone)`. Consultas repetidas retornam amigavelmente o número da sorte já emitido.
   - Auto check-in: atualiza automaticamente `eventos_participantes (status = 'presente', checkin_at = now())`.

3. **Isolamento de Dados, LGPD e Histórico de Qualificação no CRM:**
   - Respostas comerciais salvas no campo isolado `qualificacao_respostas jsonb` (sem contaminar `nps_respostas`).
   - Consentimento LGPD auditável com versão do termo e timestamp (`lgpd_consentimento_at`).
   - Nova tabela `leads_eventos_qualificacoes`: armazena o histórico auditável de eventos e respostas de cada lead, viabilizando participação em múltiplos eventos ao longo do tempo sem sobrescrever dados anteriores.
   - Exibição de destaque no CRM (`/admin/leads/[id]`) no card **Qualificação do Evento (Check-in Interativo)**.

4. **Gestão de Prêmios e Modo Telão de Palco:**
   - Nova tabela `eventos_premios` com ordem, título, descrição, status e participante ganhador.
   - Rota limpa para telão de projeção/TV (`/eventos/[slug]/telao`) com roleta visual animada em tela cheia, seleção de prêmio da rodada e celebração de vencedor.
   - Painel administrativo do sorteio atualizado com botão direto para o Telão e gerenciador visual de prêmios.

Relatório:
`docs/relatorios-fases/FASE-227-EVENTOS-CHECKIN-CONVERSACIONAL-SORTEIO-PREMIOS-TELAO.md`.

### Evolução Operacional 228 — Eventos: UX, Operação, Identidade Visual e QR Code

1. **Separação Rigorosa de QR Direto vs. QR Permanente:**
   - Auditoria do botão antigo (`EventoCompartilhar`) que gerava `/eventos/[slug]` (vitrine institucional).
   - Criação do modal `EventoQrCheckinModal` com foco no check-in (`/eventos/[slug]/sorteio`) e abas para alternar/baixar o QR do totem permanente vinculado (`/qr/[slug]`).
   - Download de PNG em alta resolução (1200x1200px) e cópia de link em 1 clique.

2. **Listagem de Eventos Reorganizada e Responsiva:**
   - Badge indicativo de Check-in (`🟢 Interativo` / `⚪ Tradicional`).
   - Ações principais em destaque: `[ Ver check-in ]`, `[ QR Check-in ]` e `[ Telão ]`.
   - Menu dropdown `[ Mais ▾ ]` agrupando ações secundárias (`Editar`, `Participantes`, `Sorteio / NPS`, `Gráficos`, `Listas`, `Ver vitrine`).

3. **Identidade Visual Sem HEX na UX Comum:**
   - Seleção de marca através de cards visuais clicáveis (Racon Consórcios e Gauchinho Consórcios).
   - Reutilização dos assets e paletas oficiais do projeto (`#0066cc` / `#0c2340` para Racon; `#c9a84c` / `#0a1628` para Gauchinho).
   - Prévia visual dinâmica em tempo real (logo + botão modelo + número da sorte).
   - Configurações avançadas colapsadas com edição manual de HEX restritas a usuários com perfil **Master**.

4. **Prefixo do Número da Sorte Aperfeiçoado:**
   - Normalização automática com hífen (ex: `ING` -> `ING-`).
   - Prévia interativa em tempo real (`Exemplo gerado: ING-001`).

5. **Modo de Teste Seguro (`?preview=1`):**
   - Parâmetro `?preview=1` acessível apenas para administradores/operadores autenticados.
   - Navegação completa pelo fluxo conversacional no celular sem salvar leads no CRM, sem queimar números da sorte e sem registrar presença de teste.

Relatório:
`docs/relatorios-fases/FASE-228-EVENTOS-UX-CHECKIN-QR-IDENTIDADE-VISUAL.md`.

### Evolução Operacional 229 — Eventos: Correção de Horário & Disponibilidade do Check-in

1. **Auditoria e Correção Definitiva do Deslocamento de Horário:**
   - Correção da discrepância entre o servidor UTC (Vercel) e o fuso da operação local (`America/Cuiaba` / UTC-4).
   - Conversão simétrica via `eventoLocalDateTimeToIso` e `eventoIsoToDatetimeLocal` no módulo `@/lib/eventos-sorteio/timezone.ts`.
   - Idempotência absoluta comprovada em testes unitários para múltiplos salvamentos consecutivos sem deslocamento de horas.

2. **Controle Centralizado de Disponibilidade do Check-in:**
   - Lógica única em `resolverStatusCheckinEvento()` compartilhada por Admin, Telão, QR Direto e QR Permanente.
   - Modos de operação: `agendado` (com abertura antecipada configurável, padrão 30 min), `ativo_agora` (ensaio e teste real imediato) e `encerrado`.
   - Botão prático `[ Voltar ao agendamento ]` restaurando regras temporais sem necessidade de redigitar datas.

3. **Tela de Bloqueio Amigável sem 404:**
   - Componente mobile `EventoCheckinFechado` exibindo logotipo do evento, nome, data confirmada e horário previsto de abertura.

4. **Migration Aditiva 221:**
   - `supabase/migrations/221_eventos_checkin_disponibilidade.sql` adicionando colunas opcionais retrocompatíveis com constraints explícitas (`eventos_checkin_modo_check`, `eventos_checkin_antecipacao_check`), auditoria (`checkin_ativo_manual_por_id` -> `public.usuarios(id)`) e rollback documentado.

Relatório:
`docs/relatorios-fases/FASE-229-EVENTOS-HORARIO-E-DISPONIBILIDADE-CHECKIN.md`.

### Evolução Operacional 230 — QR Institucional Permanente, Participantes, Exportação XLSX, Resumo Comercial CRM e Deduplicação Global de Leads

1. **Parte A — QR Institucional Permanente (`/qr/site`):**
   - Reutilização da entidade canônica `public.qr_codes_unicos` com slug canônico `site`.
   - Alternância dinâmica de destinos via Server Action para administradores Master: Página Inicial (`/`), Evento específico, Check-in Direto (`/eventos/[slug]/sorteio`), WhatsApp, Página Interna ou URL customizada externa, preservando permanentemente a imagem impressa do QR Code.
   - Histórico de alterações com trilha auditável em `public.qr_codes_unicos_destinos_historico`.
   - Central de QR Codes com downloads em alta resolução (PNG 1200x1200px via Canvas com margens de impressão e SVG vetorial).

2. **Parte B — Lista Enriquecida de Participantes de Eventos:**
   - Serviço centralizador `participantes-enriquecidos.ts` unificando a lista oficial (`eventos_participantes`) com os dados do sorteio e check-in direto (`eventos_sorteio_participantes`).
   - Exibição tabular e em cards mobile de: Veículo Atual, Situação de Moradia, Capacidade de Investimento e Número da Sorte.
   - Cards de resumo estatístico no topo (Total, Confirmados, Presentes, Check-ins, Com Veículo, Aluguel e Investimento > R$ 1.000).
   - Filtros combinados completos com busca textual insensível a acentos (`normalizeSearch`).

3. **Parte C — Exportação XLSX Real dos Participantes:**
   - Implementação de endpoint de download de planilha binária legítima `.xlsx` (OpenXML) em `/api/admin/eventos/[id]/participantes/export-xlsx` via `write-excel-file`.
   - Cabeçalho estilizado, colunas formatadas e suporte à exportação da visualização filtrada ativa ou base integral.

4. **Parte D — Respostas do Check-in no CRM Leads:**
   - Componente `LeadCheckinQualificacao` no topo da página de detalhe do Lead (`/admin/leads/[id]`).
   - Destaque comercial proeminente da participação mais recente no evento com Número da Sorte em destaque, respostas para Veículo, Moradia e Capacidade Mensal de Investimento, data do check-in e consentimento LGPD.
   - Preservação do histórico completo multievento em seção retrátil organizada.

5. **Parte E — Deduplicação Global de Leads por Telefone:**
   - Normalizador canônico `normalizePhoneForLead` padronizando números nacionais (10 ou 11 dígitos, sem DDI 55 e sem pontuação).
   - Coluna `telefone_normalizado` com índice de alto desempenho e trigger automático `trg_leads_normalizar_telefone` em `public.leads`.
   - RPC PostgreSQL `rpc_upsert_lead_por_telefone` com lock transacional (`pg_advisory_xact_lock`) garantindo idempotência e concorrência segura.
   - Unificação de todas as 10+ origens de captura de leads no sistema através de `upsertLeadPorTelefone`.
   - Preservação estrita dos 50 leads duplicados históricos identificados na auditoria inicial e integridade referencial nas 12 tabelas conectadas.

6. **Migration Aditiva 222:**
   - `supabase/migrations/222_qr_institucional_e_deduplicacao_leads.sql` com novas colunas, tabela de histórico de destinos, funções defensivas, trigger, RPC e script de rollback.

Relatório:
`docs/relatorios-fases/FASE-230-QR-INSTITUCIONAL-PARTICIPANTES-CRM-DEDUPLICACAO.md`.

### Evolução Operacional 231 — Marcar Contratação como Assinada no ERP de Contratações

1. **Diagnóstico Operacional:**
   - O fluxo de formalização de contratações no ERP exigia estritamente `contrato_assinado = true`, mas a tela de conferência (`/erp/contratacoes/[id]`) e a lista (`/erp/contratacoes`) não possuíam botão ou controle para registrar a assinatura física/digital do cliente.
   - As tabelas e triggers no banco de dados (`contratacoes_online.contrato_assinado`, `contratacoes_online.contrato_assinado_em`, `sync_cliente_from_contratacao` e `contratacoes_formalizacao_historico`) já estavam operacionais e foram preservados integralmente sem migrations adicionais.

2. **Server Action Multi-Tenant Segura:**
   - Implementação de `alternarContratoAssinadoAction` em `gauchinho-app/src/app/erp/contratacoes/actions.ts`.
   - Valida tenant via `requireCurrentTenantContext()`, exige permissão `formalizar_vendas`, `gerenciar_propostas` ou papéis administrativos (`admin_empresa`, `super_admin`, `master`), impede reversão em contratações já formalizadas em venda, e grava trilha de auditoria append-only em `contratacoes_formalizacao_historico`.

3. **Experiência Visual e Interatividade:**
   - Componente `MarcarContratoAssinadoButton` com 4 variantes (`hero`, `banner`, `inline`, `table`).
   - Botão proeminente no cabeçalho de `/erp/contratacoes/[id]` e banner de alerta no topo orientando a assinatura.
   - Integração no formulário `FormalizacaoVendaForm`: inclusão no checklist de pendências com ação rápida inline e bloqueio informativo no botão de confirmação.
   - Ação rápida direta na coluna de Ações da lista `/erp/contratacoes`.

Relatório:
`docs/relatorios-fases/FASE-231-MARCAR-CONTRATACAO-ASSINADA-ERP.md`.

### Evolução Operacional 232 — Detalhes da Operação, Ajuste Promocional de Fechamento e PDF Oficial da Proposta

1. **Diagnóstico Operacional e Comercial:**
   - Na tela de fechamento de contratações no ERP (`/erp/contratacoes/[id]`), faltava a exibição dos dados operacionais da contratação: contratação de seguro prestamista, taxa de administração do grupo, fundo de reserva e parcelas mensais.
   - Em negociações especiais e campanhas promocionais de fechamento (ex: feirões, descontos autorizados pela gerência), os operadores precisavam ajustar a taxa de administração e o valor da parcela antes de formalizar a venda.
   - O download do PDF de propostas por vezes carregava o modelo legado escuro (`LegacyDocument`), desativado, em vez do modelo oficial moderno em 4 folhas (Capa + 3 Folhas).

2. **Unificação Definitiva do PDF Oficial (Capa + 3 Folhas):**
   - Atualização de `gauchinho-app/src/lib/proposta/load-pdf-data.ts` para construir itens de segmento e executar `construirSegmentos` em todas as propostas, garantindo que `segmentos` nunca seja vazio.
   - Atualização de `gauchinho-app/src/lib/proposta/pdf/proposta-pdf-document.tsx` com a função `fallbackSegmentoFromData`, garantindo a geração de `CapaPadrao`/`CapaCampanha`, `FolhaResumo`, `SegBlock` e `FolhaEncerramento`. O template legado antigo foi desativado em definitivo.

3. **Exibição dos Detalhes da Operação no Formulário de Formalização:**
   - Consulta de `grupos_consorcio` em `/erp/contratacoes/[id]/page.tsx` estendida para selecionar `taxa_administrativa_percentual`, `fundo_reserva_percentual`, `seguro_habilitado`, `seguro_percentual` e `seguro_valor`.
   - 4 cards operacionais de alta visibilidade em `FormalizacaoVendaForm`: Seguro Prestamista (com indicação do valor mensal ou percentual), Taxa de Administração, Fundo de Reserva e Valor da Parcela.

4. **Painel de Ajuste Comercial / Promoção com Criptografia e Auditoria:**
   - Painel retrátil no formulário permitindo alterar a taxa de administração ajustada e a parcela ajustada com motivo/justificativa.
   - Em `gauchinho-app/src/app/erp/contratacoes/actions.ts`:
     - O valor da parcela ajustada atualiza `contratacoes_online.parcela_estimada` e `dados_simulacao.valor_parcela`.
     - O hash criptográfico `snapshot_calculo.hash_sha256` é recalculado via `calcularHashSnapshotGrupos`, mantendo as garantias de integridade de `assertSnapshotCalculoGruposIntegro`.
     - Gravação de evento auditável append-only `AJUSTE_PROMOCIONAL_APLICADO` em `contratacoes_formalizacao_historico`.
     - A transação canônica `rpc_converter_contratacao_venda_multicotas` recebe e materializa a parcela promocional nas `vendas` e `cotas_definitivas`.

Relatório:
`docs/relatorios-fases/FASE-232-DETALHES-OPERACAO-AJUSTE-PROMO-PDF-PROPOSTA.md`.

### Evolução Operacional 233 — Compensação de Comissões com Transferência entre Sócios e Aporte para Conta da Empresa

1. **Diagnóstico Operacional e Societário:**
   - No módulo de Conta-Corrente dos Sócios (`/erp/conta-corrente-socios`), o fluxo de compensação de comissões selecionava apenas previsões unitárias e não permitia visualizar o total de comissões do sócio nem direcionar a destinação dos recursos.
   - Quando um sócio arcou com despesas pessoais superiores às do parceiro (ex.: total de despesas R$ 30.000, Fernando pagou R$ 10.000 e Eroni R$ 20.000, gerando diferença devedora de R$ 5.000 para Fernando), existem duas opções estratégicas para o sócio devedor utilizar suas comissões:
     - **Opção A (Transferir e Abater para o Sócio Credor):** Transferência direta para o parceiro que reduz a dívida de equalização peso por peso (R$ 1 por R$ 1, ex.: transferir R$ 5.000 zera a diferença).
     - **Opção B (Transferir para Conta/Caixa da Empresa):** Aporte financeiro em conta bancária da empresa para cobrir despesas futuras. Em um rateio 50/50, aportar R$ 10.000 no banco da empresa iguala as contribuições totais de ambos os sócios em R$ 20.000, quitando a diferença devedora e capitalizando o caixa operacional da empresa.

2. **Backend & Modelagem Canônica (`actions.ts`):**
   - Disponibilização das contas bancárias e saldos em tempo real (`financeiro_contas_saldos` + `financeiro_contas_bancarias`) via DTO `contasBancariasEmpresa`.
   - Equalização matemática atualizada com inclusão simétrica de `responsabilidadeAportesSocio`: aportes em contas da empresa somam-se aos pagamentos do sócio e diluem proporcionalmente as responsabilidades, eliminando a assimetria contábil.
   - Action `usarComissaoCompensarAction` com suporte a alocação FIFO de múltiplas comissões ou seleção customizada de previsões.
   - Registro append-only em `financeiro_compensacoes_comissoes`, `financeiro_transferencias_socios`, `financeiro_conta_movimentos` (`APORTE_SOCIO`) e lançamentos recíprocos no Ledger (`socio_conta_corrente_movimentos`).

3. **Interface do Usuário e Simulação em Tempo Real (`conta-corrente-socios-view.tsx`):**
   - Seletor do sócio titular com atualização imediata do total de comissões disponíveis e saldo devedor/credor de equalização.
   - Lista interativa de comissões elegíveis/recebidas com checkboxes e botões de seleção em massa.
   - Seleção visual entre Destino A (Transferência Sócio) e Destino B (Conta Empresa).
   - Botões de atalho: "Usar Todo Valor" e "Abater Dívida / Equalizar Aporte".
   - Painel escuro de simulação em tempo real exibindo: Dívida Atual, Valor Usado, Diferença Restante (com indicador "100% Quitada!"), Novo Saldo de Comissões e Entrada Real no Caixa da Empresa.

Relatório:
`docs/relatorios-fases/FASE-233-COMPENSACAO-COMISSAO-TRANSFERENCIA-SOCIOS-EMPRESA.md`.

### Evolução Operacional 234 — Reorganização Definitiva da Tela Conta-Corrente dos Sócios (7 Blocos, 3 Estágios e Origem Econômica)

1. **Diagnóstico Operacional e Governança Societária:**
   - A tela `/erp/conta-corrente-socios` acumulava múltiplos painéis e tabelas sobrepostos, tornando confusa a identificação imediata das 11 perguntas vitais dos sócios.
   - Havia mistura conceitual entre contas pagas, contas a pagar abertas do mês e previsões futuras de 30/60/90 dias, o que inflava indevidamente o saldo devedor imediato do sócio.
   - Das 67 contas pagas (R$ 36.422,98), Eroni executou pagamentos operacionais de R$ 26.632,37 e Fernando R$ 9.790,61. No entanto, **R$ 9.300,00** pagos por Eroni vieram de comissões de Fernando retidas na empresa. Sem a distinção entre Pagador Operacional e Origem Econômica, o sistema apontava erroneamente Fernando como devedor de R$ 8.380,88.
   - Quando devidamente classificado: Fernando colocou R$ 19.090,61 e Eroni R$ 17.332,37. Com responsabilidade de R$ 18.211,49 (50%), **Fernando possui Crédito no Acerto de +R$ 879,12** e **Eroni deve Compensar -R$ 879,12**.

2. **Arquitetura dos Três Estágios e Origem Econômica:**
   - **Estágio 1 (Conta Paga):** Base exclusiva do acerto entre sócios. Não sofre interferência de contas a pagar nem previsões.
   - **Estágio 2 (Conta Lançada a Pagar):** Obrigações lançadas com vencimento no mês corrente (R$ 14.538,02 no mês 09/2026). Subtrai o Caixa Livre PJ (R$ 4.016,13), resultando no Falta Financiar de R$ 10.521,89 (R$ 5.260,95 para cada sócio).
   - **Estágio 3 (Previsão Futura):** Projeções para 30, 60 e 90 dias com carimbo de NÃO É DÍVIDA REAL IMEDIATA.
   - Migration `223_conta_corrente_origem_recurso_estagios.sql`: colunas `pagador_operacional`, `origem_recurso_economico`, `socio_origem_recurso_id`, `valor_recurso_proprio`, `valor_recurso_comissao_retida`, `estagio_despesa` em `financeiro_contas_pagar` e tabela `financeiro_ajustes_classificacao_historica`.

3. **Backend & Server Actions (`actions.ts`):**
   - DTOs dedicados: `ResumoExecutivoHojeDTO`, `AcertoSociosDTO`, `SaldosMantidosEmpresaDTO`, `CaixaEmpresaDTO`, `ContasLancadasAPagarDTO`, `ReservaImpostosDTO`, `PrevisoesFuturasDTO`, `HistoricoClassificacaoDTO`.
   - `classificarOrigemHistoricaAction`: confirma a origem de R$ 9.300 de Fernando com idempotência e registro auditável.
   - `deixarComissaoNaEmpresaAction`: retenção voluntária na empresa para capital de giro sem gerar PIX fictício.
   - `salvarBaixaContaComOrigemAction`: baixa inteligente com especificação de pagador operacional e fonte econômica.

4. **Nova Interface e Componentes (`conta-corrente-central-socios.tsx` & `conta-corrente-socios-view.tsx`):**
   - **Faixa de Topo — Resumo Executivo (HOJE):** 6 cards imediatos (Fernando Hugo, Eroni Bolfe, Caixa Livre PJ, Contas Lançadas Mês, Falta Financiar, Reserva de Impostos).
   - **Banner de Reconciliação Histórica:** Notificação interativa com ação de 1 clique.
   - **7 Blocos Estruturados:** Bloco 1 (Acerto), Bloco 2 (Saldos Mantidos), Bloco 3 (Caixa PJ), Bloco 4 (Contas Lançadas Mês), Bloco 5 (Reserva de Impostos), Bloco 6 (Previsões Futuras) e Bloco 7 (Ledger).
   - **Modais de Drill-Down:** "Ver Composição" detalhando o cálculo de cada saldo.
   - **Preservação de Abas Operacionais:** Abas detalhadas acessíveis via barra de navegação no topo sem poluição visual.

5. **Testes Automatizados:**
   - 46 testes unitários passando 100% via Vitest (`conta-corrente-socios.test.ts`), incluindo o caso canônico de R$ 35.800, dados reais de produção de R$ 36.422,98, isolamento absoluto de estágios e retenção de comissão na empresa.

Relatório:
`docs/relatorios-fases/FASE-234-REORGANIZACAO-DEFINITIVA-CONTA-CORRENTE-SOCIOS.md`.

### Evolução Operacional 235 — Registro de Assembleias Multi-Grupos e Listagem de Cotas Próximas por Grupo

1. **Diagnóstico Operacional:**
   - No consórcio, as assembleias gerais ordinárias de uma mesma administradora ocorrem em data fixa mensal e a extração oficial (Loteria Federal) gera uma pedra sorteada única aplicável a múltiplos grupos vigentes da mesma administradora.
   - O ERP exigia o cadastro manual grupo por grupo em `/erp/assembleias`, tornando o registro lento e sujeito a esquecimentos.
   - Ao apurar as cotas mais próximas, o sistema exibia apenas o grupo selecionado isoladamente. Se aquele grupo não tivesse cotas com numeração definitiva no momento, exibia *"Nenhuma cota definitiva numerada neste grupo"*, forçando o operador a alternar grupo por grupo para encontrar os clientes contemplados ou com diferença mínima.

2. **Backend & Modelagem Transacional (`actions.ts` e `assembleias.ts`):**
   - **Suporte a "Todos os grupos":** `createAssembleiaAction` reconhece `grupo_id === "TODOS"`, busca todos os grupos concedidos e autorizados da empresa através de `listGruposAutorizadosForEmpresa(empresaId)` e insere em lote (`erp_assembleias_grupo`), preservando os triggers de integridade de tenant (`validate_erp_assembleia_tenant_integrity`) e append-only (`prevent_erp_assembleia_mutation`).
   - **Sorteio pela Loteria Federal (Igual no Site):**
     - O sistema permite informar o **1º Prêmio da Loteria Federal** (5 dígitos, ex: `80246` ou `95866`) ou consultar a API oficial da Caixa Econômica Federal via data do concurso.
     - A pedra sorteada de cada grupo é calculada pela fórmula canônica:
       $$\text{Pedra} = \text{1º Prêmio} \pmod{\text{Quantidade de Cotas do Grupo}}$$
       (ex.: Grupos de Imóvel com 999 cotas: `80246 mod 999 = 326`; Grupos de Auto com 2000 cotas: `80246 mod 2000 = 246`).
     - Ao cadastrar com "Todos os grupos", cada grupo recebe a sua respectiva pedra calculada e vinculada.
   - **Função Canônica de Agrupamento e Proximidade (`agruparCotasPorGrupo`):**
     - Mapeia cotas definitivas numeradas do tenant para todos os grupos do evento de assembleia.
     - **Critério Oficial de Contemplação ("Sempre o número ou maior"):** Em consórcio, a fila avança em ordem crescente a partir da pedra sorteada:
       1. `cota == pedra`: Distância 0 (`0 (Sorteada!)`, badge `🎯 Sorteada!`).
       2. `cota > pedra`: Distância `cota - pedra` (`+X (Superior)`). Cotas superiores sempre têm prioridade sobre cotas menores que a pedra.
       3. `cota < pedra`: Distância `(quantidadeCotas - pedra) + cota` (`+Y (Após giro)`). Cotas inferiores só concorrem após a fila girar todo o grupo.
     - Prioriza grupos com **cotas sorteadas na pedra** (`distancia = 0`) e ranqueia por menor distância para visualização executiva imediata.

3. **Interface do Usuário (`erp-assembleias-page.tsx` e `erp-assembleias-form.tsx`):**
   - **Cadastro com 1 Clique e 2 Modos:** Modo **🎯 Pela Loteria Federal (Site)** e modo **✍️ Pedra Manual Fixa**.
   - **Busca Caixa Automática:** Consulta ao 1º prêmio oficial da Caixa em tempo real pela data da assembleia.
   - **Preview Dinâmico Multi-Grupos:** Tabela ao vivo calculando a pedra de cada grupo autorizado conforme o usuário digita o número da federal.
   - **Histórico Lateral Consolidado por Evento:** Cards agrupados por data e pedra sorteada com badge de contagem de grupos (`Todos os grupos (12)` ou `Grupo {codigo}`).
   - **Apuração Multi-Grupos com Destaque de Pedra Sorteada:**
     - Cards estruturados por grupo com cabeçalho, quantidade de cotas e indicativo de menor distância.
     - Tabela completa de clientes: **Cota**, **Cliente**, **Diferença da pedra** com tags explicativas (`0 (Sorteada!)`, `+X (Superior)`, `+Y (Após giro)`), **Status real** e **Atenção**.
     - Destaque verde esmeralda `🎯 Sorteada!` para cotas de distância 0 (sorteadas na pedra).
     - Botão funcional de alternar atenção (`toggleAtencaoAssembleiaAction`) conectado diretamente à assembleia do respectivo grupo.
     - Barra de filtros rápidos para alternar entre "Todos os grupos" ou focar em um grupo individual.

4. **Testes Automatizados:**
   - 9 testes passando 100% via Vitest (`assembleias.test.ts` e `assembleias-contract.test.ts`), cobrindo cálculo da Loteria Federal por grupo (mod 999 e mod 2000), regra de contemplação "sempre o número ou maior" (exata, superior e giro), ordenação de proximidade, apuração multi-grupos, RLS e contratos de integridade.
   - 0 erros de compilação TypeScript (`tsc --noEmit`).

Relatório:
`docs/relatorios-fases/FASE-235-ASSEMBLEIAS-MULTI-GRUPOS-PROXIMIDADE-COTAS.md`.

### Hotfix — schema de leads para o PDF do portal Racon Sinop

Em 17/09/2026, a migration `222_qr_institucional_e_deduplicacao_leads.sql`
foi aplicada isoladamente em produção. O código de captura de leads do fluxo
`/grupos` já exigia `leads.telefone_normalizado` e
`rpc_upsert_lead_por_telefone`, mas esses objetos ainda não existiam no banco;
por isso a geração da proposta PDF interrompia antes da criação da proposta.
A coluna e a RPC foram verificadas pelo PostgREST após a aplicação, sem gravar
uma proposta de teste. A migration `223` permaneceu pendente.

Relatório:
`docs/relatorios-fases/HOTFIX-RACON-SINOP-PDF-LEAD-SCHEMA-2026-09-17.md`.

### Evolução operacional 236 — perfil canônico do indicador e microfranquia de Eroni

O cadastro público do programa de indicação usa o perfil de comissão ativo
`Indicador` e pré-configura o participante com `Minhas comissões` e escopo
`VINCULADOS`. A migração dos indicadores existentes preserva seu histórico e
inativa o perfil sem regra `Indicador Padrão`. A identidade comercial de Eroni
passa a refletir seu perfil `Microfranquia Padrão` no seletor de formalização;
quando essa é a única microfranquia elegível, a tela a seleciona como padrão
sem impedir a escolha de outro perfil válido. O papel administrativo de login
permanece separado da função comercial do participante. Participantes SDR,
parceiros e indicadores são oferecidos como secundários e suas regras são
resolvidas no mesmo programa da venda. Laura mantém o vínculo `SDR Padrão`,
incluindo a regra homologada equivalente no programa Racon Veículo. Os perfis
comerciais não são duplicados por tipo de bem: cada perfil possui uma regra por
programa, e a formalização seleciona automaticamente Racon Imóvel ou Racon
Veículo a partir do tipo canônico do grupo.
Na apresentação da formalização, o nome do perfil de comissão vigente é a
fonte do rótulo do participante. O código de função do vínculo permanece como
fallback para participantes com mais de um perfil, evitando que classificações
legadas ocultem uma alteração operacional do perfil.

Quando um perfil possui regras em mais de um programa, como `Sócio` em Racon
Imóvel e Racon Veículo, a RPC de formalização resolve o programa pela
administradora e pelo vínculo canônico N:N `comissao_programa_tipos`; a
modalidade é validada na regra da franqueadora. A resolução exige exatamente
um programa dentro das regras do perfil selecionado para o tipo da venda. Isso
permite que programas canônicos e legados atendam ao mesmo tipo quando estão
ligados a perfis diferentes. Um trigger impede vínculos entre empresas ou
administradoras diferentes. A tentativa com erro
preserva participante, perfil, grupo, produto e modalidade na contratação para
que a página não apague a seleção do operador.

Relatório:
`docs/relatorios-fases/FASE-236-INDICADORES-PERFIL-COMISSAO-ERONI.md`.

### Evolução operacional 237 — Correção do Vínculo de Repasse & Sincronização de Nome de Clientes (Migration 225)

A conciliação manual de recebimentos do relatório de repasse (`/erp/repasse-franquia`) foi estabilizada de ponta a ponta com a remoção do trigger legado `trg_repasse_item_baixa_automatica` (Migration 186), que colidia com a RPC canônica da Fase 203 duplicando baixas em `financeiro_recebimento_itens` e violando a check constraint `comissao_previsao_franquia_saldos_check` (`valor_liquidado <= valor_previsto`).

A função canônica `sincronizar_item_repasse_canonico_203` e a liquidação em `recalcular_liquidacao_previsao_repasse_203` receberam proteção idempotente e teto estrito no valor previsto da cota. A RPC `rpc_corrigir_vinculo_item_repasse` foi atualizada para limpar automaticamente alertas de divergência cadastral ao registrar o vínculo manual.

Adicionalmente, a tabela `clientes` recebeu o trigger `trg_sync_cliente_para_vendas` para propagar alterações de nome, CPF/CNPJ, telefone e e-mail diretamente para as vendas associadas em tempo real. Foi executado backfill retroativo no banco de dados e a consulta de previsões do ERP passou a priorizar `cliente:clientes(nome)` sobre `vendas.cliente_nome`. No frontend, `SearchablePrevisaoSelect` tornou-se um componente controlado com auto-seleção em correspondências únicas e busca enriquecida por nome, cota, grupo e competência.

Relatório:
`docs/relatorios-fases/FASE-237-CORRECAO-VINCULO-REPASSE-E-SYNC-CLIENTES.md`.

### Evolução operacional 238 — conversão pelo programa canônico da comissão

A conversão definitiva da contratação reutiliza o `programa_comissao_id`
congelado pela preparação e valida esse programa contra empresa,
administradora, tipo do grupo, perfil e vigência. Perfis com regras em mais de
um programa, como Sócio para Imóvel e Veículo, deixam de passar por uma segunda
seleção ambígua durante o fechamento. A regra da franqueadora continua sendo
exigida para a modalidade escolhida, mas sempre dentro do programa canônico da
venda.

Relatório:
`docs/relatorios-fases/FASE-238-CONVERSAO-PROGRAMA-CANONICO-COMISSAO.md`.

### Evolução operacional 239 — reconciliação segura de lead legado

Antes de criar a venda, a conversão reconcilia leads públicos históricos que
ainda não possuem `empresa_id`, desde que o vínculo com uma única empresa seja
comprovado pelas contratações existentes. Leads sem vínculo ou associados a
contratações de empresas diferentes permanecem bloqueados para análise manual.
A trigger de integridade multiempresa da venda não foi flexibilizada.

Relatório:
`docs/relatorios-fases/FASE-239-LEAD-LEGADO-TENANT-FORMALIZACAO.md`.

### Evolução operacional 240 — previsões pelo programa canônico da venda

O núcleo do gerador de previsões de comissão consome o programa congelado no
snapshot da venda e busca o percentual apenas na regra homologada do perfil
nesse programa. Isso mantém Imóvel e Veículo separados durante todo o fluxo,
inclusive após a criação transacional da venda e da cota.

Relatório:
`docs/relatorios-fases/FASE-240-PREVISOES-PROGRAMA-CANONICO.md`.

### Evolução operacional 244 — preservação dos valores comerciais aceitos

A preparação da formalização valida que a modalidade está habilitada para o
grupo, mas não exige duplicação da parcela em
`grupo_cota_modalidade_valores`. Crédito e parcela vêm da contratação assinada,
com seus fallbacks no snapshot comercial. A RPC multicotas valida o crédito
total contra o produto unitário e a quantidade antes de materializar as cotas.

Relatório:
`docs/relatorios-fases/FASE-244-VALORES-ACEITOS-FORMALIZACAO.md`.

### Evolução operacional 245 — participante principal por perfil homologado

O participante principal da venda é elegível pelo vínculo vigente com perfil
de comissão e pela existência de regra homologada compatível com programa,
tipo e modalidade. O nome do papel (`CONSULTOR`, `SDR`, `PARCEIRO`,
`MICROFRANQUIA` etc.) não restringe sozinho a seleção. Isso permite que SDRs e
parceiros atuem como principal quando sua própria regra comercial autoriza.

Relatório:
`docs/relatorios-fases/FASE-245-PARTICIPANTES-PRINCIPAIS-POR-PERFIL.md`.

### Evolução operacional 245 — CRM Pipeline em 12 Etapas, Dashboard Comercial e Transição ERP

O módulo de CRM e Gestão de Leads da área logada foi expandido para atender ao ciclo de vendas consultivas de consórcios com uma esteira de 12 etapas canônicas (`crm_funil_etapas`), garantindo isolamento estrito multi-tenant e preservação integral dos dados do Tenant 1 (Gauchinho Consórcios).

A migration `235_crm_pipeline_etapas_e_melhorias_leads.sql` introduziu as 12 etapas ordenadas por tenant, catalogação documental em `lead_arquivos`, motivos estruturados de perda em `crm_motivos_perda` e campos de qualificação ágil em `leads` (`etapa_id`, `is_incompleto`, `modelo_interesse`, `data_ultimo_contato`, `motivo_perda_codigo`), acompanhados de rotina idempotente de seed e backfill dos dados pré-existentes.

No frontend Next.js 15, foram entregues o Dashboard Comercial com 8 KPIs estratégicos e visão gráfica do funil (`/admin/crm`), o Kanban interativo com drag-and-drop HTML5 nativo e filtros rápidos de SDR (`/admin/crm/pipeline`), o modal de transição com justificativa ou agendamento de retorno (`CrmStageMoveModal`), cadastro rápido de lead (`CrmQuickLeadModal`), biblioteca de materiais e scripts de contorno de objeções com cópia rápida para WhatsApp (`/admin/crm/materiais`), e a transição transacional CRM → ERP via `converterLeadParaErpAction` que cria propostas comerciais preservando a soberania do ERP financeiro.

Relatório:
`docs/relatorios-fases/FASE-245-CRM-PIPELINE-E-DASHBOARD.md`.

### Evolução operacional 246 — Unificação de Leads por Telefone, Histórico Cronológico e Nova Negociação para Clientes Ganhos

O ciclo de captação e relacionamento comercial multi-canal (eventos, feirões agro, simuladores públicos, indicações de parceiros, WhatsApp e criação rápida no CRM) foi consolidado para garantir anti-duplicação e visão 360° do cliente tendo o telefone brasileiro normalizado (`telefone_normalizado`) como chave principal de desduplicação.

A migração `236_unificacao_leads_telefone_e_historico_cadastros.sql` introduziu a coluna `historico_cadastros` e a RPC transacional `rpc_upsert_lead_por_telefone` com bloqueio consultivo (`pg_advisory_xact_lock`), registrando no topo do histórico (`prepend`) todas as novas abordagens no padrão cronológico `[DD/MM/AAAA HH:mm]` no timezone operacional `America/Cuiaba` (Sinop-MT), detalhando evento de captação, tipo de investimento pretendido, valor disponível, entrada, capacidade mensal e observações, com separador canônico `---`.

A migração `237_leads_recorrentes_funil_ganho_nova_negociacao.sql` estabeleceu a regra de negócio para clientes com contratos fechados: quando um lead que já está no funil de ganho (`is_won = true` ou `status IN ('Fechado', 'Ganho', 'Venda fechada')`) reingressa por qualquer canal ou evento, o sistema não sobrescreve a venda concluída; ao invés disso, gera automaticamente uma **nova negociação (cópia no funil de entrada)** na etapa `novo_lead`, herdando dados cadastrais e consultor anterior, e consolidando o histórico anterior. Na interface de detalhes do lead (`/admin/leads/[id]`), o componente `CrmNovaNegociacaoButton` permite também que o operador abra uma nova negociação para o cliente ganho com um clique via `duplicarLeadParaNovaNegociacaoAction`.

Relatório:
`docs/relatorios-fases/FASE-246-UNIFICACAO-LEADS-TELEFONE-HISTORICO.md`.

### Evolução operacional 247 — Módulo Executivo de Funil 3D & Métricas Estratégicas (Crédito, Parcela e Leads)

Para proporcionar uma visão de alta densidade e apelo executivo no Dashboard Comercial do CRM (`/admin/crm`), foi adicionado o componente `CrmFunnel3dVisual` (`src/components/admin/crm/crm-funnel-3d-visual.tsx`), estruturado na forma de um funil geométrico estratificado 3D com legendas estilo ribbon conectadas com encaixe puzzle, inspirado nos padrões canônicos de pipeline de vendas consultivas.

O backend (`src/lib/crm/dashboard-query.ts`) foi expandido com o helper `extrairValorParcelaLead`, que recupera a parcela real fechada, as parcelas calculadas nos simuladores ou projeta a mensalidade de consórcio canônica a partir do crédito e prazo, permitindo agregar em cada etapa e macro-nível as três informações fundamentais: (1) **Valor de Crédito Total (R$)**, (2) **Valor de Parcela Mensal Recorrente Estimada (R$/mês)** e (3) **Volume de Leads/Oportunidades**, acompanhados das taxas de passagem entre níveis, visualização comparativa (Macro 4 Fases vs Detalhada 12 Etapas) e rodapé de oportunidades recuperáveis em Perdido e Stand-by.

Relatório:
`docs/relatorios-fases/FASE-247-FUNIL-VISUAL-3D-METRICAS-ESTRATEGICAS.md`.

### Evolução operacional 249 — Compatibilidade do wizard de propostas com registros legados

O reaproveitamento diário de propostas no fechamento público considera somente registros com `public_token` válido e não vazio. Propostas históricas geradas apenas para PDF não possuem token de navegação e permanecem preservadas, mas não bloqueiam a criação de uma nova proposta no wizard.
### Evolução operacional 250 — Fluxos nativos do app do indicador

O app instalado do indicador possui rotas próprias para indicação conversacional e extrato de comissões mobile. A indicação identifica o titular exclusivamente pela sessão autenticada e valida o vínculo `usuarios → participantes_comerciais → programa_indicadores`; nenhum identificador do indicador é aceito do navegador. A tela de comissões lê as previsões do mesmo domínio ERP, limitada ao participante autenticado, e permite somente confirmar recebimentos próprios já pagos.

### Evolução operacional 251 — Programa de parceiros e app do indicador no domínio Racon

Os domínios de sites parceiros com modelo Racon preservam a home institucional, mas as rotas `/parceiros`, `/parceiros/cadastro`, `/app-indicador` e `/manifest.webmanifest` chegam aos módulos compartilhados, com o tenant e o site parceiro resolvidos pelo proxy. O programa e o app usam o nome e a identidade visual Racon para o host, inclusive no cadastro, login, recuperação de senha, indicação, extrato e instalação PWA. Links relativos mantêm o usuário no próprio domínio. Nenhuma tabela, permissão ou regra de comissão foi alterada.

Relatório: `docs/relatorios-fases/FASE-251-RACON-PARCEIROS-APP-INDICADOR.md`.

### Evolução operacional 253 — Contraste visual e navegação do programa Racon

A área pública de parceiros Racon possui tokens próprios para superfícies claras e banners azuis. Títulos, textos, tags e CTAs de seções inversas mantêm contraste legível mesmo sob as regras globais de aparência configurável. Na navegação Racon, `Programa de Indicação` é preservado, um novo item `Seja parceiro` aponta para `/parceiros` e o item `Seguradoras` é omitido. Os demais menus continuam originados do modelo/site publicado.

Relatório: `docs/relatorios-fases/FASE-253-UI-RACON-PARCEIROS-MENU.md`.

### Evolução operacional 252 — Funil 3D Interativo e Clicável com Filtro Direto no Pipeline Kanban

O Módulo Executivo de Funil 3D e seus cartões de fases e etapas (`src/components/admin/crm/crm-funnel-3d-visual.tsx`) foram transformados em elementos 100% interativos e clicáveis, permitindo navegação direta para o Pipeline Kanban (`/admin/crm/pipeline`) já filtrado pela etapa ou fase macro selecionada.

As 4 camadas geométricas tridimensionais em SVG (Topo Funil, Topo-Meio, Meio Funil e Fundo Funil) e os 4 cartões ribbon conectados agora possuem gatilhos de navegação que apontam para as fases macro (`?fase=topo`, `?fase=meio_sup`, `?fase=meio_inf`, `?fase=fundo`). As sub-etapas internas de cada fase (ex: *Novo lead*, *Contato realizado*) receberam chips individuais com `stopPropagation`, permitindo filtrar tanto o agrupamento macro quanto colunas pontuais (`?etapa=novo_lead`). Na visão detalhada de 12 etapas, cada linha horizontal é totalmente clicável, e os cards de rodapé conduzem aos filtros de Perdidos e Stand-by.

No Pipeline Kanban (`src/components/admin/crm/crm-kanban-board.tsx`), foi implementado o banner executivo `CrmStageFilterBanner`, exibindo os totalizadores da etapa filtrada (Volume de Leads, Montante de Crédito e Parcelas Mensais Estimadas), o botão para alternar entre **Modo Foco** (apenas as colunas relevantes na tela sem rolagem desnecessária) e **Modo Completo** (todas as 12 colunas com realce e rolagem suave para a coluna ativa), e o botão de limpeza de filtro. Na barra superior do Kanban, um novo seletor agrupado (`🎯 Filtrar por Etapa / Nível`) permite chaveamento dinâmico sem recarregamento da página, sincronizado em tempo real com a URL do navegador.

Relatório: `docs/relatorios-fases/FASE-252-FUNIL-3D-INTERATIVO-FILTRO-PIPELINE-KANBAN.md`.
# Evolução operacional 272 — Edição rápida de leads no pipeline

Os cards do pipeline CRM abrem uma janela compacta para edição de dados básicos, etapa, observações e tags. A persistência reutiliza a ação autorizada de atualização de leads e a coluna aditiva `leads.tags` (`text[]`), sem alteração destrutiva dos registros existentes.

Relatório: `docs/relatorios-fases/FASE-272-CRM-EDICAO-RAPIDA-LEAD.md`.

# Fase 254 — Sessão consistente no app do indicador

O app mobile de indicações passou a usar uma resolução centralizada do vínculo autenticado entre `usuarios`, `participantes_comerciais` e `programa_indicadores`. A resolução sempre restringe a empresa ativa, aceita a capitalização histórica do status e, quando existem vínculos antigos, seleciona o participante que possui indicador ativo. Contas legadas completas que perderam somente a linha de `programa_indicadores` têm esse vínculo recomposto de forma idempotente e recebem o tipo comercial `INDICADOR`. Painel e envio compartilham essa regra. O painel também expõe a ação de troca de usuário com encerramento da sessão.

### Fase 255 — Idempotência da indicação e proteção da atribuição

O envio do app consulta `programa_indicacoes` pela chave canônica `(empresa_id, lead_id)` antes da inserção. Uma repetição pendente do mesmo indicador atualiza os dados da indicação; vínculos pertencentes a outro indicador ou já convertidos permanecem protegidos contra sobrescrita. Quando o telefone já pertence a outro indicador, a interface avisa o conflito e permite retornar diretamente para alterar o número, preservando o restante do preenchimento. A restrição única continua sendo a garantia estrutural contra duplicidade de atribuição e comissão.

### Fase 256 — Cotas identificadas após importação do repasse

O PDF preserva grupo e número oficial da cota em `erp_repasse_importacao_itens`. Uma venda posterior pode criar `cotas_definitivas` antes de receber seu número oficial. A atualização do relatório identifica essa cota somente quando há um candidato único que coincide em tenant, administradora, grupo, cliente, competência, etapa e valor; em caso de múltiplas cotas, exige seleção manual. O vínculo manual persiste o número oficial na cota e executa a baixa na mesma transação, mantendo proteção contra números conflitantes e duplo vínculo.

### Fase 257 — Identificação de consultores repetidos e RPC de vínculo do repasse

No cadastro manual de linhas de repasse, participantes com nomes repetidos são diferenciados pelo perfil de comissão ativo e vigente, apresentado antes do nome. A chamada de `rpc_vincular_item_repasse_com_cota` usa a assinatura nominal publicada na migração 242 (`p_previsao_franquia_id`), permitindo vincular e baixar linhas de relatórios antigos após a criação posterior do cliente e da cota.

Relatório: `docs/relatorios-fases/FASE-257-CONSULTORES-REPETIDOS-E-RPC-REPASSE.md`.

### Fase 271 — Check-in de eventos no domínio parceiro Racon

As rotas públicas sob `/eventos`, incluindo `/{slug}/sorteio` e `/{slug}/telao`, são preservadas pelo proxy em domínios de sites parceiros. Elas compartilham o módulo operacional da empresa proprietária e recebem a identidade visual do site resolvido nos headers internos. Assim, o QR de check-in aberto em `raconsinop.com.br` apresenta o evento solicitado com o layout Racon, sem rewrite para a página inicial institucional.

Relatório: `docs/relatorios-fases/FASE-271-CHECKIN-EVENTO-DOMINIO-RACON.md`.

### Fase 272 — Marca Racon no check-in de eventos

Os formulários públicos de presença e sorteio apresentam a logo Racon Consórcios no cabeçalho interno tanto no portal Racon quanto no Gauchinho. A regra abrange o fluxo conversacional, o formulário clássico e as telas de indisponibilidade, preservando o nome e as cores operacionais do evento.

Relatório: `docs/relatorios-fases/FASE-272-LOGO-RACON-CHECKIN-EVENTOS.md`.

### Evolução operacional 260 — Navegação consolidada de parceiros

A navegação pública passa a agrupar os destinos `Imobiliárias` e `Seguradoras`
sob `Negócios`, sem remover ou redirecionar as rotas públicas existentes. O
item `Seja parceiro` direciona para a landing tenant-aware `/parceiros` tanto
no site padrão quanto no chrome Racon. O painel autenticado do indicador inclui
somente o atalho `Conheça os nossos programas` para a mesma rota, preservando
o modelo visual, as métricas e os fluxos operacionais existentes. Nenhuma
tabela, permissão, comissão ou regra multiempresa foi alterada.

Relatório: `docs/relatorios-fases/FASE-260-NAVEGACAO-PARCEIROS-E-ATALHO-INDICADOR.md`.

### Evolução operacional 261 — Eventos semanais recorrentes

Eventos recorrentes semanais preservam cada edição como um evento independente,
com nome e slug datados. A configuração da série replica somente o conteúdo e
as regras operacionais para a próxima ocorrência; participantes, check-ins,
sorteios, prêmios, resultados, leads e histórico da edição anterior não são
copiados. O agendador autenticado cria a próxima edição após a ocorrência,
inativa a anterior e transfere o vínculo do QR físico permanente por uma nova
linha histórica, preservando o mesmo URL impresso. A geração manual é
idempotente e exige autorização de Eventos; a automática exige `CRON_SECRET`.

Relatório: `docs/relatorios-fases/FASE-261-EVENTOS-RECORRENTES-SEMANAIS.md`.

### Evolução operacional 261 — App do indicador, cadastro idempotente e convite Network

O painel autenticado do indicador informa o modelo comercial vigente e oferece
dois links curtos e copiáveis: o formulário de intenção de consórcio e o convite
do Network de Negócios. Ambos resolvem o indicador pelo código público vinculado
ao tenant, preservando a atribuição comercial do lead.

O cadastro público de parceiro reaproveita o participante comercial criado pelo
sincronismo de `empresa_usuarios`, eliminando a duplicidade de participante
ativo. O convite Network consolida o contato em `leads`, registra a origem no
histórico e persiste os dados próprios do evento em
`programa_convites_network`, sem sobrescrever indicações de terceiros.

Relatório:
`docs/relatorios-fases/FASE-261-APP-INDICADOR-CADASTRO-IDEMPOTENTE-E-CONVITE-NETWORK.md`.

### Evolução operacional 262 — Avaliação e oportunidades no check-in de eventos

O check-in conversacional compartilhado pelos eventos e QR codes permanentes
inclui, ao final da qualificação, a avaliação do conteúdo do encontro e o
momento comercial do participante. A opção de melhoria exige comentário. As
respostas permanecem em `qualificacao_respostas`, separadas do NPS, e também
aparecem no histórico do lead, nos detalhes do CRM e na exportação XLSX do
evento. A validação é repetida no servidor e os registros históricos continuam
compatíveis sem alteração destrutiva.

Relatório:
`docs/relatorios-fases/FASE-262-AVALIACAO-E-OPORTUNIDADES-CHECKIN-EVENTOS.md`.

### Evolução operacional 263 — Preferências de atendimento e indicador como segundo vendedor

O formulário público do link curto de indicação possui 11 etapas, informa
visualmente quando está terminando e persiste por sete dias o rascunho local
vinculado ao código do indicador. O nome do indicador permanece visível e as
preferências de formato, prazo e período de atendimento são gravadas no lead,
no histórico cronológico e nas atividades do CRM.

Na formalização de uma contratação originada por indicação, o participante
comercial vinculado ao indicador é apresentado como segundo vendedor fixo. A
materialização ocorre no gatilho canônico da venda e a remuneração continua
seguindo a regra homologada `INDICADOR`, sem aceitar ID de login do navegador e
sem duplicar o rateio manual do consultor principal.

Relatório:
`docs/relatorios-fases/FASE-263-PREFERENCIAS-ATENDIMENTO-E-INDICADOR-SEGUNDO-VENDEDOR.md`.

### Evolução operacional 264 — Indicação de contato ou evento no app

A ação de nova indicação no app autenticado oferece a escolha entre cadastrar
um contato comercial e convidar uma pessoa para um evento. O convite lista
somente eventos ativos, publicados e disponíveis, consolida o lead por telefone
no tenant e preserva a atribuição canônica do indicador resolvido pela sessão.

O convidado é incluído na lista vinculada ao usuário indicador com presença
`pendente`, permitindo a confirmação posterior. Nenhum identificador comercial
é aceito do navegador e um vínculo preexistente com outro indicador permanece
protegido. A entrega reutiliza as tabelas de eventos e listas de convidados já
existentes, sem migration.

Relatório:
`docs/relatorios-fases/FASE-264-INDICACAO-CONTATO-OU-EVENTO-NO-APP.md`.

### Evolução operacional 265 — Evento ativo e perfil inicial dos parceiros

O convite de evento no app usa automaticamente a próxima edição ativa e
publicada. Na ausência de evento disponível, o lead permanece atribuído ao
indicador em uma fila tenant-aware, visível na administração de listas, para
vinculação posterior ao evento ativo.

Participantes cadastrados pela landing de parceiros entram como consultores e
mantêm o tipo técnico de indicador. Independentemente do modelo comercial
escolhido, recebem inicialmente o perfil já existente **Gerador de
Oportunidades**, com regra homologada de 12,5% para Imóvel e Veículo. O modelo
escolhido e o perfil atual aparecem no ERP Consultores. Após a primeira
indicação, o cadastro é sinalizado para revisão do gestor; qualquer mudança de
perfil continua sendo feita manualmente em Regras de Comissão.

Relatório:
`docs/relatorios-fases/FASE-265-EVENTO-ATIVO-E-PERFIL-INICIAL-PARCEIROS.md`.

### Evolução operacional 266 — Evento no painel e acompanhante

O painel principal do indicador apresenta o evento ativo antes da relação de
indicados, com nome, data, horário e vagas disponíveis calculadas a partir das
participações confirmadas ou presentes. O card conduz diretamente ao convite da
edição ativa.

O convite pergunta se haverá acompanhante e solicita seu primeiro nome. A
participação é registrada na estrutura oficial do evento, consumindo uma vaga
sem acompanhante ou duas com acompanhante. Quando não há capacidade suficiente,
o registro permanece em lista de espera. Convites aguardando uma futura edição
preservam os mesmos dados até a vinculação.

Relatório:
`docs/relatorios-fases/FASE-266-EVENTO-NO-PAINEL-E-ACOMPANHANTE.md`.

### Evolução operacional 267 — Regras por programa e inativação

As regras de comissão passam a exibir o programa da franqueadora explicitamente,
diferenciando as condições de Racon Imóvel e Racon Veículo que antes apareciam
apenas sob a mesma administradora. A auditoria comprovou que `Gerador de
Oportunidades` e `Indicador` possuem um único perfil cada; suas duas regras não
são duplicatas, pois atendem programas diferentes e ambas são necessárias.

O estado inativo prevalece visualmente sobre a homologação histórica, oferece
reativação e a ação do servidor valida a atualização antes de confirmar sucesso.
A regra canônica de 12,5% de Imóvel foi restaurada após a inativação de teste,
preservando o cálculo para Imóvel e Veículo.

Relatório:
`docs/relatorios-fases/FASE-267-REGRAS-POR-PROGRAMA-E-INATIVACAO.md`.

### Evolução operacional 268 — Extrato de comissões do indicador por venda

O app autenticado do indicador agrupa as previsões pelo fato canônico da
venda, exibindo o nome do comprador, o crédito vendido, a comissão bruta da
franqueadora, impostos, base líquida e o percentual efetivamente congelado na
previsão do perfil comercial. O valor do indicador é sempre a soma das suas
parcelas geradas pelo motor de comissões; a interface não recalcula percentuais
nem altera regras do ERP.

O cronograma apresenta cada parcela na ordem oficial, com valor, estado de
pagamento e previsão de até 30 dias por etapa a partir da conclusão da venda.
Quando não há data suficiente no histórico, a competência canônica do ERP é
mostrada como fallback. A consulta é autorizada pela sessão do próprio
participante e só lê o snapshot fiscal das vendas às quais ele já está
vinculado.

Relatório:
`docs/relatorios-fases/FASE-268-EXTRATO-COMISSOES-INDICADOR-POR-VENDA.md`.

### Evolução operacional 269 — App de indicação para consultores existentes

O cadastro do Programa de Parceiros identifica um participante comercial pelo
CPF antes de criar qualquer identidade. Quando o registro já possui o tipo
`CONSULTOR` e está ativo, o sistema reutiliza o mesmo participante, usuário e
histórico comercial para habilitar o app de indicação. O perfil comercial de
consultor permanece preservado e é adicionado o vínculo técnico `INDICADOR`
com o perfil inicial homologado Gerador de Oportunidades.

A credencial já existente nunca é redefinida. Quando é necessário criar a
primeira credencial de acesso, o login é feito pelo CPF e a senha inicial é
formada pelos últimos seis dígitos do CPF. Registros inativos ou CPFs ligados a
outro tipo comercial são bloqueados para decisão explícita do gestor. A ação
fica registrada em auditoria de participante.

Relatório:
`docs/relatorios-fases/FASE-269-APP-INDICADOR-CONSULTOR-EXISTENTE.md`.

### Evolução operacional 270 — Acesso por e-mail e lista própria do evento

O app de indicação aceita CPF ou o e-mail da mesma conta já utilizada no
sistema. Uma sessão autenticada existente continua válida ao abrir o app; não
há criação de conta paralela. O escopo permanece condicionado ao participante
e ao vínculo ativo em `programa_indicadores`.

O card do evento ativo oferece a lista de convidados. O indicador visualiza
exclusivamente a lista criada pelo seu próprio usuário para a edição ativa,
incluindo status de presença, acompanhante e vagas consumidas. A lista de
outro consultor não é consultada nem exibida.

Relatório:
`docs/relatorios-fases/FASE-270-LOGIN-EMAIL-E-LISTA-CONVIDADOS.md`.

### Hotfix operacional 271 — Cadastro direto pelo app do indicador

Na tela de login do app instalado, o CTA **Quero me cadastrar** abre diretamente
o formulário tenant-aware `/parceiros/cadastro`, em vez da landing institucional
`/parceiros`. A rota relativa preserva o host, a identidade visual e o tenant
ativo, inclusive nos domínios Racon. Nenhuma regra de dados, acesso ou comissão
foi alterada.

Relatório:
`docs/relatorios-fases/HOTFIX-271-CADASTRO-APP-INDICADOR.md`.

### Hotfix operacional 272 — Paridade financeira entre simulador e proposta PDF

O fluxo público de grupos e a emissão de proposta PDF passam a resolver o
catálogo efetivo do tenant antes de calcular ou reemitir uma proposta. Assim,
taxa administrativa, fundo de reserva e demais ajustes locais pendentes usam
a mesma regra do simulador exibido ao consultor, sem depender da fotografia
financeira anterior gravada na simulação.

Relatório:
`docs/relatorios-fases/HOTFIX-272-PARIDADE-PARCELA-PROPOSTA-PDF.md`.

### Hotfix operacional 273 — Navegação e contraste do programa de parceiros Racon

A navegação institucional da família Racon passa a usar **Seja parceiro** como
única entrada pública do programa, removendo do menu o antigo atalho **Área do
parceiro**. A landing `/parceiros` também fixa contraste acessível no cartão
branco do hero para impedir texto claro sobre fundo claro quando a identidade
visual do tenant aplica cores por bloco.

Relatório:
`docs/relatorios-fases/HOTFIX-273-MENU-E-CONTRASTE-PARCEIROS-RACON.md`.

### Hotfix operacional 274 — Cadastro antes da instalação do app de indicação

As páginas públicas do programa de parceiros passam a conduzir primeiro ao
cadastro, preservando a modalidade escolhida, antes de oferecer a instalação
do app. A orientação de adicionar à tela inicial — inclusive a instrução
específica do iPhone — é exibida dentro do painel autenticado de indicação.

Relatório:
`docs/relatorios-fases/HOTFIX-274-CADASTRO-E-INSTALACAO-APP-INDICADOR.md`.

### Hotfix operacional 275 — Isolamento visual das landings de parceiros

As páginas públicas do programa de parceiros deixaram de receber a camada de
estilos operacionais do tenant Racon. Seus tokens de hero, superfícies, cards
e CTAs passam a ser aplicados exclusivamente pela própria landing, impedindo
que regras globais substituam cores e escondam textos de botões.

Relatório:
`docs/relatorios-fases/HOTFIX-275-ISOLAMENTO-VISUAL-LANDINGS-PARCEIROS.md`.

### Hotfix operacional 285 — Reserva fiscal de comissões recebidas

O controle fiscal separa fato de caixa de previsão: impostos persistidos nas
comissões elegíveis formam a reserva, enquanto guias tributárias somente a
reduzem quando o lançamento financeiro registra explicitamente esse consumo.
O saldo bancário PJ permanece independente e o painel expõe eventual déficit
de cobertura da reserva.

Relatório:
`docs/relatorios-fases/HOTFIX-285-RESERVA-FISCAL-COMISSOES.md`.

### Reconciliação operacional 24/09/2026 — Caixa PJ

A consolidação de caixa preserva movimentos históricos append-only e registra
transferências entre contas como fatos financeiros independentes. A
reclassificação de contas a pagar não reescreve o extrato de origem.

Relatório:
`docs/relatorios-fases/RECONCILIACAO-2026-09-24-CONTAS-PARTICULARES-PJ.md`.

### Hotfix operacional 25/09/2026 — Recuperação e redefinição de senha

A Plataforma redefine a senha do responsável principal com credencial temporária
aleatória e exigência de troca no próximo acesso, preservando seus vínculos e
permissões. O primeiro acesso grava a nova senha e o sinal de troca concluída
na mesma operação do Supabase Auth. A recuperação de contas legadas também usa
senha aleatória. O modelo de recuperação em português usa um token de uso único
e aponta para `/auth/confirm` no domínio público de produção. A Site URL,
o modelo de e-mail em português e os callbacks dos domínios de produção foram
aplicados no painel Auth do Supabase hospedado em 25/09/2026.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-25-RECUPERACAO-SENHA.md`.

### Hotfix operacional 25/09/2026 — Login após emissão de senha temporária

O formulário de login dos domínios de empresa e da Plataforma envia POST para
`/auth/login`, rota estável entre implantações. A rota autentica no Supabase,
redireciona para `/definir-senha` quando há exigência de troca e conserva apenas
destinos internos. O proxy admite esse POST no host da Plataforma e mantém a
verificação de acesso às páginas administrativas. A mudança evita que uma aba
aberta durante uma implantação envie um identificador obsoleto de Server Action.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-25-LOGIN-SENHA-TEMPORARIA.md`.

### Hotfix operacional 25/09/2026 — Busca de eventos no Pipeline Funil

A busca textual do Pipeline Funil inclui o nome do evento associado ao lead,
além dos campos de cliente e contato já pesquisados. O filtro local responde
enquanto o usuário digita; a consulta de leads também aceita nome de evento
quando o funil é aberto com parâmetro `q`. O escopo de acesso aos leads e os
demais filtros permanecem aplicados.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-25-BUSCA-EVENTO-PIPELINE.md`.

### Acerto inicial dos sócios — caixa, repasses e aportes

O fechamento societário separa quatro naturezas econômicas: receita da
empresa, reserva fiscal, obrigação de comissões e crédito de sócio. Repasses
Racon entram na conta empresarial; a margem das vendas de participantes que
não são sócios reduz o rateio de despesas. Receitas de eventos sem imposto usam
`RECEITA_EVENTO`. Aportes pessoais e pagamentos diretos de fornecedor preservam
o crédito do sócio, sem se confundirem com comissão retida. As correções de
histórico são auditáveis e usam estorno lógico, sem apagar lançamentos.

Relatório:
`docs/relatorios-fases/ACERTO-INICIAL-SOCIOS-2026-09-28.md`.

### Arquivos de despesas no fechamento (30/09/2026)

As listas expansíveis de despesas permitem incluir comprovante ou nota fiscal e visualizar o documento por URL assinada. Reutilizam autorização financeira e armazenamento privado de Contas a Pagar. Relatório: docs/relatorios-fases/ARQUIVOS-DESPESAS-FECHAMENTO-2026-09-30.md.

### Hotfix operacional 30/09/2026 — acesso ERP e indicação Racon Sorriso

O cadastro interno de usuários não cria mais identidades `parceiro`, pois CPF,
PIX e adesão ao programa pertencem ao fluxo público tenant-aware. Vínculos
`parceiro_comercial` usam o app vigente `/app-indicador`, nunca o portal legado
`/area-parceiro`. O tenant Racon Sorriso possui os perfis funcionais canônicos
`Indicador` e `Gerador de Oportunidades`, sem copiar percentuais ou regras
financeiras de outra empresa; regras de pagamento exigem homologação própria.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-30-ACESSO-ERP-E-INDICADORES-SORRISO.md`.

### Hotfix operacional 30/09/2026 — paridade funcional do ERP Sorriso

Racon Sorriso e Gauchinho permanecem empresas independentes e isoladas, mas a
assinatura ERP completa disponibiliza o mesmo catálogo funcional às duas. A
configuração do tenant é derivada de `saas_assinaturas` e
`saas_plano_modulos`; administradores `admin_empresa` herdam esse catálogo com
`empresa_usuarios.erp_modulos_visiveis = NULL`. Listas individuais continuam
restringindo consultores e demais papéis, nunca ampliando permissões.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-30-PARIDADE-ERP-SORRISO.md`.

### Hotfix operacional 30/09/2026 — menu de parceiros da família Racon

Todo site derivado do modelo compartilhado `racon_inspired` oferece juntos o
cadastro público **Seja parceiro** (`/parceiros`) e a **Área do Parceiro** no
app vigente (`/app-indicador/login`), além do Programa de Indicação. A rota
legada `/area-parceiro` não integra essa navegação. O compartilhamento ocorre
na camada de modelo SaaS; os dados operacionais de cada franquia permanecem
isolados por `empresa_id`.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-30-MENU-PARCEIROS-FAMILIA-RACON.md`.

### Hotfix operacional 30/09/2026 — validação do cadastro de indicador

A etapa de criação de acesso do programa de parceiros diferencia explicitamente
CPF e e-mail e não solicita senha escolhida. A senha inicial é derivada no
servidor dos últimos seis dígitos do CPF, enquanto a interface impede a
confusão causada por gerenciadores de senha e informa individualmente o campo
inválido. O formulário permanece compartilhado pela família Racon e o cadastro
continua tenant-aware.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-09-30-VALIDACAO-CADASTRO-INDICADOR.md`.

### Hotfix visual 01/10/2026 — contraste do app indicador Racon

As superfícies azuis do app compartilhado pela família Racon exibem textos
secundários e ícones em branco. Campos de formulário continuam brancos com
texto azul-escuro, preservando legibilidade e acessibilidade sem alterar dados,
permissões ou o isolamento tenant-aware.

Relatório:
`docs/relatorios-fases/HOTFIX-2026-10-01-CONTRASTE-APP-RACON.md`.


### Fase 308 (18/10/2026) — Central de Robôs de Importação & Automação Racon Newcon

Implantada a infraestrutura completa de Robôs de Importação e Automação Multiportal para o ecossistema Gauchinho Consórcios / Platform Host:
1. **Banco de Dados Supabase (Schema 308):**
   - Criação das tabelas transacionais: `public.robo_configuracoes`, `public.robo_execucoes`, `public.robo_mapeamentos`, `public.robo_runner_lease`.
   - RPC transacional com lock atômico: `reivindicar_proxima_execucao_robo` utilizando `FOR UPDATE SKIP LOCKED`.
   - Coordenação distribuída via lease heartbeat `robo_runner_lease`.
2. **Segurança de Credenciais:**
   - Criptografia simétrica autenticada AES-256-GCM com IV de 12 bytes e Auth Tag de 16 bytes.
   - Derivação segura via `ROBO_CREDENTIALS_ENCRYPTION_KEY` ou `SUPABASE_SERVICE_ROLE_KEY`.
   - Nenhuma credencial em texto claro trafega para o frontend ou é gravada no banco.
3. **Interface e Platform Host:**
   - Rotas administrativas habilitadas em `/admin/configuracoes/robos-importacao`, `/platform/robos-importacao` e `/platform/configuracoes/robos-importacao`.
   - Integração na barra lateral do Platform Host sob a seção "Automações & Robôs".
4. **Motor de Automação Headless (Playwright Chromium):**
   - Execução via `scripts/robo-worker-daemon.mjs` e `scripts/robo-execucao-child.mjs`.
   - Fluxo completo mapeado para Racon / Randon Consórcios: autenticação SSO Microsoft Online, navegação até o card Newcon Web, aceite de consentimento de aplicativo, acesso ao menu *Venda -> Venda de Proposta -> Reserva de Cotas*, filtro *Grupo*, abertura do popup via botão `...`, extração da listagem de grupos e cálculo de vagas (`vagas = quantidade_cotas - cotas_ativas`) e data de cadastro.
   - Sincronização atômica direta na tabela `public.grupos_consorcio`.

Relatório de Fase:
`docs/relatorios-fases/FASE-308-CENTRAL-ROBOS-IMPORTACAO-RACON-NEWCON.md`.

### Fase 320 (19/10/2026) — Robô de Boletos da Franquia, Storage e Automação de WhatsApp

Implantada a automação completa de download e armazenamento de boletos bancários das cotas ativas da franquia no Newcon Web, com persistência em Supabase Storage e integração direta na tela de Vendas & Cotas do ERP:
1. **Banco de Dados & Storage (Migration 320):**
   - Criação do bucket Supabase Storage `boletos-cotas` com políticas RLS para leitura pública/controlada de arquivos PDF gerados.
   - Enriquecimento da tabela `public.vendas_boletos_envios` com colunas de arquivo (`arquivo_storage_path`, `arquivo_url`), chaves Pix (`qr_code_pix`, `linha_digitavel`) e dados financeiros (`valor`, `vencimento`, `numero_grupo`, `numero_cota`, `origem`).
   - Criação da tabela canônica pública `public.cotas_boletos` com chave única por `(empresa_id, numero_grupo, numero_cota, competencia)` para registro histórico de boletos mês a mês por cota.
2. **Serviço de Automação Headless Newcon (`scripts/robo-boletos-service.mjs`):**
   - Entrada automatizada via SSO Microsoft / Portal Randon e acesso à Administradora Randon em `frmMain.aspx`.
   - Clique no ícone de dois bonequinhos (Consorciado / Atendimento) direcionando para `CONAT/frmConAtSrcConsorciado.aspx`.
   - Itera cota a cota: preenchimento de `Grupo` e `Cota`, clique em `[Localizar]`, navegação para `CONAT/frmConAtCnsAtendimento.aspx`, clique em "Emissão de Cobrança" no menu Operações, seleção da pendência e clique em `[Emitir Cobrança]`.
   - Captura do PDF / HTML do boleto e extração inteligente da chave Pix Copia e Cola (padrão EMV `000201...6304XXXX` aceitando espaços em nomes/cidades), linha digitável, vencimento e valor.
   - Upload do PDF no bucket `boletos-cotas` e persistência nas tabelas `cotas_boletos` e `vendas_boletos_envios`.
3. **Interface ERP em Vendas & Cotas (`/erp/vendas` — Aba Boletos):**
   - Botão direto para download do PDF gravado no Storage.
   - Botão "Copiar Pix" com 1 clique para copiar o Pix Copia e Cola para a área de transferência.
   - Botão "QR Code" que abre modal interativo renderizando o QR Code visual (`react-qr-code`) e a chave em texto.
   - Disparo via WhatsApp contendo mensagem formatada com a chave Pix Copia e Cola e o link direto para download do PDF.

Relatório de Fase:
`docs/relatorios-fases/RELATORIO-2026-10-19-ROBO-BOLETOS-STORAGE-ERP.md`.

### Fase 321 (19/10/2026) — Robô de Oferta de Lances da Franquia (Newcon Web & ERP)

Implantada a automação completa de oferta de lances para todas as cotas ativas não contempladas da franquia no Newcon Web, conectada à tela de Lances e Estratégia do ERP (`/erp/lances`):
1. **Banco de Dados (Migration 321):**
   - Enriquecimento da tabela `public.cota_estrategias_lance` com colunas de protocolo do Newcon (`protocolo_lance_livre`, `protocolo_lance_fixo`, `protocolo_segundo_lance_fixo`), assembleia (`assembleia_numero`, `assembleia_data`), repetição automática (`repetir_seis_assembleias`), data da oferta (`ultimo_lance_ofertado_em`) e origem (`oferta_origem`).
   - Criação da tabela canônica `public.cota_lances_ofertados` para histórico individualizado de cada oferta submetida, com tipo de lance (`LIVRE`, `FIXO`, `SEGUNDO_FIXO`, etc.), opção de redução (`REDUZIR_PARCELA`), percentuais, valores e protocolo extraído do Newcon.
2. **Serviço de Automação Headless Newcon (`scripts/robo-lances-service.mjs`):**
   - Entrada automatizada via SSO Microsoft / Portal Randon e seleção de `0101 Randon Administradora`.
   - Consulta cota a cota no módulo de Atendimento ao Consorciado (`CONAT/frmConAtSrcConsorciado.aspx`).
   - Abertura de "Oferta de Lance" no menu Operações de `CONAT/frmConAtCnsAtendimento.aspx`.
   - Regra do Lance Livre: cálculo estrito `lance embutido + 1,1234` (ex: 25% embutido -> livre 26,1234%), com opção `Reduzir Parcela` e repetição por 6 assembleias.
   - Captura do alerta nativo do navegador (`dialog`) contendo o número do protocolo da oferta, confirmação com `OK`.
   - Na tela de comprovante (`CONCM/frmConCmNewconReports.aspx`), captura o comprovante oficial de lance em alta resolução e realiza o upload imediato para o bucket `lances-comprovantes` no Supabase Storage com URL assinada de 1 ano, vinculando `comprovante_storage_path` e `comprovante_url`.
   - Clique em `[Voltar]` para oferta subsequente do Lance Fixo e 2º Lance Fixo (respeitando o teto de embutido permitido).
3. **Interface e Gestão ERP (`/erp/lances`):**
   - Exibição dos protocolos no grid operacional de cotas e link `[Ver]` para abrir o comprovante oficial armazenado no Storage.
   - Badge visual `🤖 Robô Newcon` nas cotas sincronizadas com ofertas automatizadas.
   - Painel de Protocolos Newcon no Drawer de detalhes da cota, exibindo cards individuais dos protocolos, números de assembleia, repetição por 6 assembleias e botão direto `[Ver Comprovante Oficial]`.
4. **Agendamento Operacional:**
   - Robô configurado para execução automática **todo dia 10 de cada mês** (`dia_corte: 10`).

Relatório de Fase:
`docs/relatorios-fases/RELATORIO-2026-10-19-ROBO-LANCES-NEWCON-ERP.md`.



Atualização do pedido de impostos: o resumo identifica por sócio o imposto
persistido no snapshot fiscal, proporcional ao repasse recebido no período.
Exibe comissão líquida, imposto separado e soma dos dois como origem do caixa.
A reserva fiscal atual continua sendo o controle canônico acumulado, já líquido
das guias pagas com reserva; impostos gerados no período não são somados
novamente ao saldo bancário nem ao crédito disponível para retirada do sócio.


### Demonstrativo explícito do crédito por sócio (20/10/2026)
O resumo mostra comissão recebida antes dos impostos, imposto separado,
comissão líquida, parte das despesas e crédito para receber em transferência.
Exemplo de regressão: 20.000 - 2.000 - 10.000 = 8.000. Ajustes anteriores,
aportes e transferências são discriminados quando presentes. O motor recebe
comissão líquida e não desconta imposto duas vezes. Diagnóstico das falhas
históricas registrado em CREDITO-SOCIOS-REPASSE-RECEBIDO-2026-10-20.md.


### Fase 331 (27/10/2026) — Opção no Cliente para Não Executar Automático (Lances e Boletos) + Cópia dos Robôs em Racon Sinop ERP

1. **Bloqueio de Execução Automática por Cliente (`public.clientes`):**
   - Adicionadas as colunas `nao_executar_lance_automatico` e `nao_executar_boleto_automatico` (`DEFAULT false`) na migration `331_clientes_bloqueio_automacao_robos_e_racon_sinop.sql`.
   - Controles rápidos adicionados na ficha do cliente (`/erp/clientes/[id]`), nas telas de criação/edição (`/erp/clientes/novo`, `/erp/clientes/[id]/editar`) e badges na carteira (`/erp/clientes`).
   - Os motores `scripts/robo-lances-service.mjs` e `scripts/robo-boletos-dados.mjs` filtram a carteira da empresa e executam exclusivamente os clientes que **não** estão marcados para não executar automático.
2. **Cópias Dedicadas dos Robôs de Lances e Boletos para Racon Sinop ERP:**
   - Provisionados em `public.robo_configuracoes` para a empresa **Racon Sinop** (`87df83a8-1d22-4bd1-9712-5cb08915c4a0`) os robôs `Robô Racon Sinop — Lances Automáticos (Franquia)` e `Robô Racon Sinop — Boletos Mensais (Download & Armazenamento)`.
   - Isolamento de credenciais por `empresa_id` em `/erp/robos`, permitindo configurar login e senha próprios na Racon Sinop sem interferir no login da Gauchinho Consórcios.

Relatório de Fase:
`docs/relatorios-fases/CLIENTES-BLOQUEIO-AUTOMACAO-E-ROBOS-RACON-SINOP-2026-10-27.md`.

### Desempenho Racon e seguro no mobile (28/10/2026)
Análise das homes e de Grupos em Sinop/Sorriso confirmou HTTP 200 e múltiplas
antecipações de rotas. Ajustes locais deduplicam a identidade apenas por render
RSC, paralelizam leituras independentes de Grupos e acrescentam loading público.
Cartão mobile oferece Com seguro/Sem seguro e primeira parcela, preservando o
motor e o seguro obrigatório após contemplação. Sem migration, escrita operacional
ou publicação. TypeScript, build, lint e 146 testes aprovados; smoke mobile local
validou troca do seguro e atualização da primeira parcela. Evidências no relatório:
`docs/relatorios-fases/DESEMPENHO-RACON-E-SEGURO-MOBILE-2026-10-28.md`.

### Diagnóstico de menores cotas e parcelas (28/10/2026)
Imagens do 5388 mostram Soma coerente e inversão da primeira parcela na menor
cota. Reprodução isolada comprovou contaminação do extrator do robô por
contêineres com vários planos e classificação por percentuais soltos. O motor
prioriza parcelas persistidas e o guard de 20% não detecta esse desvio.
Sem alteração da aplicação ou de dados; causa histórica e extensão remota
pendentes porque a revisão automática da consulta falhou por limite de uso.
Relatório: `docs/relatorios-fases/DIAGNOSTICO-MENORES-COTAS-PARCELAS-2026-10-28.md`.

### Correção local do extrator de planos (28/10/2026)
Robô do simulador valida cartões individuais visíveis do grupo, exige modalidade
explícita e rejeita parcelas/taxas conflitantes antes de gravar. Taxas ausentes
não são presumidas; grupos de mesmo número são resolvidos por tipo canônico.
Doze testes aprovados, incluindo serviço sem gravações diante de ambiguidade.
Sem execução remota, migration ou publicação. Reparação dos valores existentes
e homologação do portal pendentes: conector SQL indisponível. Relatório:
`docs/relatorios-fases/CORRECAO-EXTRATOR-PLANOS-MENORES-COTAS-2026-10-28.md`.

### Conferência final Racon e envio autorizado à main (28/10/2026)
Conector restabelecido: SELECT no catálogo canônico encontrou 322 cotas/28 grupos,
50 combinações de modalidade e 26 inversões nas menores cotas de 17 grupos.
5388 confirmou parcela reduzida persistida R$ 1.178,09 na cota R$ 36.561,63,
explicando a imagem com seguro. Sem alteração remota dos dados. Correções locais
com 294 testes de grupos/tenant, 12 do robô, build/TypeScript e lint aprovados.
Envio à main autorizado; homologação de produção e reparação dos valores
existentes por tabela oficial permanecem pendentes. Relatório:
`docs/relatorios-fases/CONFERENCIA-ENVIO-MAIN-RACON-2026-10-28.md`.

### Recuperação de cotas após execução parcial do robô (28/10/2026)
A execução autorizada do simulador leu planos parcialmente e inativou 18 cotas
ausentes da captura. Foi interrompida; a disponibilidade foi restaurada por IDs
e timestamps a partir da cópia anterior. SELECT posterior confirmou 322 cotas
ativas e nenhum ID ativo anterior ausente; 5388 PRORROGADA voltou a oito créditos.
Removida do código a inativação por ausência; leitura que omita créditos ativos
agora aborta o grupo antes de gravar. Treze testes aprovados. A sincronização dos
valores continua pendente de homologação do carregamento completo do portal.
Relatório: `docs/relatorios-fases/RECUPERACAO-COTAS-ROBO-2026-10-28.md`.

### Robô: Mais e reparação de parcelas oficiais (28/10/2026)
Simulador clica Mais até carregar os planos, exige progresso e separa
Prorrogada/Diluída por cartão. Seleção exata de produto, recolhimento em finally,
dry-run propagado e erro explícito em captura falha. Homologação real com 29
fontes grupo/modalidade; corrigidos 77 registros de 13 grupos por valores
oficiais, mantendo IDs e 322 cotas ativas. 5388/36.561,63: parcela 60% Prorrogada
353,44 e Diluída 530,11, antes do seguro. Sites entregam o dado atualizado.
21 testes aprovados. Há 171 cotas sem correspondência comprovada nesta consulta;
não inferir suas parcelas. Por orientação final do titular, grupos antigos sem
vagas continuam ativos porque possuem clientes; ausência de oferta não inativa
grupo/cota nem vínculos operacionais. Após confirmação do titular, sete grupos
sem vagas (1041, 1193, 1253, 1270, 1273, 1283, 1503) receberam vagas=0, mantendo
ativo=true para os clientes existentes e apresentação sem vagas nos sites.
Relatório: `docs/relatorios-fases/ROBO-MAIS-E-CORRECAO-PARCELAS-2026-10-28.md`.

### Grupos: contratar sem expor usuários (29/10/2026)
Modal público oferece Entrar/Continuar sem vendedor, sem lista ou consulta de
usuários; Simulador acompanha o fluxo compartilhado. Backend inicial usa somente
identidade comercial validada da sessão do tenant e permite cliente_site sem
responsável. Materialização aceita ausência de vendedor e preserva atribuição
de proposta anterior. Lista interna exige sessão/permissão/empresa, consolida
papéis da mesma identidade e exclui usuários/participantes inativos. Sem fusão
ou exclusão de cadastros. 92 testes, TypeScript, lint e build aprovados; Chrome
local validou modal, rascunho sem vendedor e lista protegida por 401 no host
oficial. Publicado no commit de9ec9e2, deployment dpl_7Y8rcdkwpjPKa9LHsUfTu35yQAbF
READY. Smoke público aprovado em Sinop e Sorriso: modal sem lista, início 200,
rascunho sem vendedor, lista protegida por 401 e zero erros JavaScript. Nenhum
cadastro de cliente ou proposta real foi criado na homologação.
Relatório: `docs/relatorios-fases/GRUPOS-CONTRATAR-SEM-LISTA-USUARIOS-2026-10-29.md`.

### Evento externo: WhatsApp da equipe por evento (29/10/2026)
Campo opcional mascarado no topo do cadastro externo persiste em
eventos.whatsapp_equipe; QR único e link direto carregam o telefone do evento
resolvido para o botão final. Vazio mantém contato anterior (66) 99912-6120.
QR permanente preservado; não confundir ausência de contato com desativação.
Migration aditiva 20261029211116 aplicada e registrada no projeto vinculado:
13 eventos preservados, sem alterar telefones, participantes ou clientes.
155 testes aprovados, build/TypeScript e lint aprovados. Publicado no commit
83f24cf7, deployment dpl_6H7zcx8ViScxDiZCGEFMof3aG9NL READY; /qr/externo 200
com contato por evento nos três domínios públicos. Nenhum telefone real foi
alterado para teste. Relatório:
`docs/relatorios-fases/EVENTO-EXTERNO-WHATSAPP-POR-EVENTO-2026-10-29.md`.

### Dashboard: leads recebidos dia/semana/mês (29/10/2026)
Primeiro card de /admin exibe três contagens por created_at: Dia, Semana e Mês,
independentes do status atual. Calendário America/Cuiaba, semana segunda-feira,
mês dia 1 e teto no instante da consulta. Consultas head/count em paralelo com
escopo de empresa e restrição de responsável existentes. Sem migration ou
escrita em leads. Testes de datas, TypeScript e lint aprovados. Relatório:
`docs/relatorios-fases/DASHBOARD-LEADS-DIA-SEMANA-MES-2026-10-29.md`.

Publicação conferida em 30/10/2026: commit 53c2f4dc, deployment de produção
guachinho-site-mag7gyqxk-hugo-8097s-projects.vercel.app READY. Build aprovado;
contagens privadas não foram acessadas por sessão de usuário na homologação.

### WhatsApp SaaS: Apps, modelos e instâncias por franquia (02/11/2026)
Configuração central em /platform/whatsapp e instâncias N por empresa, com
modelos Coexistência, Cloud API e Teste Meta. ERP conecta pelo fluxo oficial
central da Meta e opera mensagens com histórico/status reais. Migration aditiva
332 aplicada com RLS, segredos cifrados e ocultos por coluna, links assinados
de uso único, reserva idempotente e cota mensal. Dez tabelas operacionais
conferidas por contagem/hash sem alteração. Identidade segue usuarios.auth_user_id
e empresa_usuarios. Por escolha expressa do titular, a instância vazia
“Teste Meta — Racon Sinop” pertence à Gauchinho, cujo ERP compartilhado atende
raconsinop.com.br; dados de teste serão cadastrados pelo titular após o deploy.
48 testes focados aprovados; publicação e homologação registradas no relatório:
`docs/relatorios-fases/WHATSAPP-SAAS-INSTANCIAS-2026-11-02.md`.

Homologação desta entrega: 1.998 testes aprovados, 37 ignorados e zero falhas;
build/TypeScript e lint aprovados. Commit 52524fc6 publicado na main, deployment
dpl_FQ7sErTnvkXFLLwRhopRKhRnWJ7n READY. Dez verificações HTTP em produção
aprovadas, incluindo SaaS autenticado e ERP compartilhado em www.raconsinop.com.br.
Sessões temporárias autorizadas encerradas; nenhuma mensagem real enviada.
Revisão final converte validade local do token de teste para UTC antes do envio.
Inspeção visual indisponível por configuração do navegador Work; detalhes no relatório.
### Pipeline: responsáveis por evento e tags visíveis (03/11/2026)
Modal consulta os vínculos eventos_leads_usuarios do evento do lead após validar
acesso ao lead no tenant. Lista geral permanece para leads sem evento; falhas de
consulta bloqueiam salvar. Responsável anterior fora da equipe é preservado.
Tags ganham destaque e o texto ainda digitado é incluído ao salvar.
Sem migration ou alteração de dados operacionais. Validação local TypeScript.
Publicação e homologação visual pendentes.
Relatório: docs/relatorios-fases/PIPELINE-RESPONSAVEIS-TAGS-2026-11-03.md.

### Comparação de alternativas somente no PDF (03/11/2026)
Checkbox em Separar por grupo ativa comparar_grupos_pdf nos dados da proposta.
PDF apresenta páginas independentes e quadro final com crédito/parcela destacados,
lance embutido, recurso próprio, líquido, pós-contemplação e prazo do grupo.
Não soma alternativas; links públicos e modos anteriores preservados.
Seis testes e inspeção visual do PDF aprovados. Sem migration ou publicação.
Relatório: docs/relatorios-fases/PDF-COMPARACAO-GRUPOS-2026-11-03.md.

Continuação e envio à main autorizados pelo titular; TypeScript e lint aprovados.

### Contraste das tags no Pipeline (03/11/2026)
Tag usa texto cyan-950 sobre fundo sólido cyan-100 e borda cyan-300,
corrigindo baixa legibilidade no tema claro. Somente apresentação, sem dados.
Relatório: docs/relatorios-fases/PIPELINE-CONTRASTE-TAGS-2026-11-03.md.

### Capa e comparação compacta no PDF (03/11/2026)
Comparativo inclui capa sem somar alternativas. Checkbox Somente capa e comparação
omite folhas específicas; preferência somente_capa_comparacao_pdf restrita ao PDF.
Sete testes e TypeScript aprovados; capa/comparação inspecionadas visualmente.
Sem migration ou publicação. Relatório:
docs/relatorios-fases/PDF-CAPA-E-COMPARACAO-COMPACTA-2026-11-03.md.

### Organização de fases do Pipeline (03/11/2026)
Checkbox oculta fases vazias nos filtros atuais. Colunas podem ser recolhidas
manualmente em faixa com nome/contagem e expandidas individualmente ou em conjunto.
Drop mantém transição existente. Estado apenas na sessão, sem escrita operacional.
TypeScript/lint aprovados. Envio à main autorizado com tags e PDF pendentes.
Relatório: docs/relatorios-fases/PIPELINE-OCULTAR-RECOLHER-FASES-2026-11-03.md.

Comparativo também exibe cliente e consultor responsável ao final, inclusive no modo compacto, usando fallback institucional da proposta normal.

### Pipeline: sincronização de edição e retorno ao portal (03/11/2026)
Board e card reconciliam dados do servidor após refresh. Modal usa retorno da
gravação, inclusive etapa/status; edição invalida rotas do CRM. UPDATE de edição
e etapa exige linha retornada, evitando falso sucesso sem gravação. Retorno à aba
reconsulta o servidor. Sem mudança de tenant/RLS ou migration; homologação remota
de persistência pendente. Relatório:
docs/relatorios-fases/PIPELINE-SINCRONIZACAO-PORTAIS-2026-11-03.md.

### Pipeline Gauchinho: filtro de responsáveis históricos (03/11/2026)
Filtro reconhece IDs de usuários consolidados por identidade comprovada e oferece
responsáveis históricos dos leads autorizados. Homônimos separados; opções
históricas não habilitam nova atribuição. Sem migration ou alterações operacionais.
Sete testes e TypeScript aprovados; homologação autenticada pendente.
Relatório: docs/relatorios-fases/PIPELINE-FILTRO-RESPONSAVEL-GAUCHINHO-2026-11-03.md.

### Lista: aplicar consultor aos selecionados (03/11/2026)
Botão explícito e destacado com contagem; seleção total da lista por botão e
seleção individual existentes. Backend valida consultor/tenant e quantidade
realmente gravada, informa aplicação parcial e invalida Lista/CRM/Pipeline.
Sem migration. TypeScript aprovado; homologação autenticada pendente.
Relatório: docs/relatorios-fases/LISTA-LEADS-ATRIBUIR-CONSULTOR-LOTE-2026-11-03.md.

### Cadastro de usuários Racon: catálogo de menus (03/11/2026)
Log de produção confirmou CHECK desatualizado rejeitando whatsapp/robos.
Migration 20261103213453 aplicada: catálogo alinhado sem conceder menus ou alterar
linhas/RLS. 22 vínculos preservados por hash; expressão real aceita IDs válidos
e rejeita inválido. Código retorna mensagem de cadastro em falhas, sem página fatal.
Oito testes e TypeScript aprovados; cadastro real pelo titular pendente.
Relatório: docs/relatorios-fases/USUARIOS-RACON-ERRO-CATALOGO-MENUS-2026-11-03.md.

### Controle de cotas de boletos por login, autorização e Storage (06/11/2026)
Foi criada a fase 333 para o cenário em que Racon Sinop espelha a carteira
canônica da Gauchinho Consórcios. `clientes.retirar_boleto_automatico` exige
marcação explícita antes de o robô emitir boleto. `cotas_definitivas.robo_boleto_login`
separa por cota os logins `GAUCHINHO_ERONI` e `RACON_FERNANDO`, sem duplicar
clientes ou vendas. O robô Racon mantém sua credencial, mas usa
`configuracao_tarefas.empresa_dados_id` apontando para a Gauchinho e filtra o
login selecionado. A aba Controle de Boletos permite a marcação rápida e o
upload manual de PDF para o bucket `boletos-cotas`, sincronizando o histórico e
o controle de envio. O upload manual permanece na aba Controle de Boletos,
atualiza a lista localmente e oferece visualização, download e envio sem recarregar
a página. A execução de diagnóstico do robô Fernando em 06/11/2026 foi registrada
como erro de conexão inicial (`ERR_CONNECTION_RESET`) antes do Newcon; a cota
5088/1268 também está sem a autorização explícita de retirada e, portanto, não deve
ser selecionada pelo filtro do robô até essa marcação ser feita. A próxima fase
mapeará os seletores de busca do Newcon.
Relatório: `docs/relatorios-fases/CONTROLE-COTAS-BOLETOS-EXECUCAO-E-STORAGE-2026-11-06.md`.

### Terminal do robô de boletos: progresso e recuperação (06/11/2026)
Execuções longas não são mais encerradas no limite de dez minutos; o worker comum
aceita até 45 minutos. O processamento registra sucessos e falhas por cota, mantém
os boletos já armazenados e a interface exibe progresso, início, fim, duração,
sucessos e falhas com repetição seletiva. Relatório:
`docs/relatorios-fases/ROBO-BOLETOS-PROGRESSO-SUCESSOS-E-FALHAS-2026-11-06.md`.

O Controle de Boletos também normaliza a competência (`YYYY-MM` e `MM/YYYY`) ao
consolidar os registros do robô e da tabela legada, evitando que um PDF existente
fique invisível na cota correta. A tela oferece filtros independentes para cotas
com boleto e sem boleto, baseados na existência do arquivo no Storage, abrangendo
downloads do robô e uploads manuais.

### Estratégias de lance por cota e roteamento por conta (06/11/2026)
O robô de lances passou a usar a mesma vinculação operacional de login já existente
em `cotas_definitivas.robo_boleto_login`, mantendo Eroni/Gauchinho e Fernando/Racon
isolados. A estratégia da cota agora permite configurar separadamente lance livre,
fixo e segundo fixo, incluindo o percentual de lance embutido de cada modalidade,
respeitando as modalidades cadastradas no grupo. A validade operacional da repetição
de seis assembleias é encerrada uma assembleia antes do ciclo real, para preservar
folga de processamento. Migration: `334_lances_por_cota_e_login.sql`.

### Correção de visibilidade dos boletos por competência (06/11/2026)
O ERP agora inclui nas competências os registros de `vendas_boletos_envios`, e não
somente as datas das vendas. Assim, boletos gerados pelo robô aparecem mesmo quando
o mês do boleto é diferente do mês da venda. A consolidação também recompõe a URL
pública do bucket `boletos-cotas` quando existe apenas `arquivo_storage_path`, e os
filtros “Com boleto” e “Sem boleto” consideram ambas as formas de armazenamento.
Relatório: `docs/relatorios-fases/CORRECAO-VISIBILIDADE-BOLETOS-COMPETENCIA-2026-11-06.md`.

### Modalidades por grupo e reprocessamento seletivo de boletos (06/11/2026)
O ERP classifica cada modalidade de lance pelo nome cadastrado no grupo, incluindo
Fixo, 2º Fixo, Livre e Fidelidade, sem transformar Fidelidade em Fixo por fallback.
As opções da estratégia são validadas no servidor contra as modalidades ativas do
grupo e cada cota exibe a tag visual de lance automático ativo/inativo. O controle
de boletos oferece busca individual e o robô ignora PDFs já armazenados na
competência atual durante reexecuções.

### Comprovantes de lances por modalidade (06/11/2026)
As ofertas individuais registradas em `cota_lances_ofertados` são a fonte de
auditoria dos lances realizados pelo robô. Cada modalidade ofertada na mesma
cota (lance livre, fixo e segundo fixo) recebe seu próprio arquivo no bucket
privado `lances-comprovantes`, sem sobrescrever os demais. A captura preferencial
é PDF da tela de relatório do Newcon, com PNG preservado somente como fallback
quando a impressão do navegador não estiver disponível. O ERP consulta essas
linhas individuais e exibe modalidade, protocolo e visualização de cada arquivo;
o comprovante único de `cota_estrategias_lance` permanece apenas para
compatibilidade legada. Relatório: `docs/relatorios-fases/COMPROVANTES-LANCES-POR-MODALIDADE-2026-11-06.md`.

### Modalidades de lance personalizadas por grupo (07/11/2026)
O formulário de Lances & Estratégias renderiza exclusivamente as modalidades
ativas cadastradas em `grupos_modalidades_lance` para o grupo da cota. Não há
mais quatro opções genéricas exibidas para todos os grupos: um grupo como o
5388, sem Fidelidade, não apresenta nem permite marcar essa modalidade. Quando
um grupo ainda não possui linhas de modalidade, o fallback seguro continua
sendo somente Lance Livre. A validação server-side usa a mesma classificação
e impede persistência incompatível. Relatório:
`docs/relatorios-fases/MODALIDADES-LANCE-POR-GRUPO-2026-11-07.md`.

### Lance Livre padrão e Lance Fixo do grupo 1253 (07/11/2026)
Lance Livre é uma modalidade operacional padrão de todos os grupos e não
depende de uma linha explícita em `grupos_modalidades_lance`. O grupo 1253 foi
corrigido com a modalidade ativa Lance Fixo 25%, embutido máximo de 25%, após
auditoria confirmar que seu cadastro estava vazio. Para alternativas legadas
sem tipo textual, a maior percentual é classificada como Lance Fixo e a menor
como 2º Lance Fixo. Percentual/valor total e embutido continuam separados por
modalidade no formulário e no servidor. Relatório:
`docs/relatorios-fases/LANCE-LIVRE-PADRAO-E-FIXO-1253-2026-11-07.md`.

### Filtro operacional por consultor em Lances e Estratégias (07/11/2026)
O ERP `/erp/lances` possui filtro independente por consultor, usando o ID do
consultor para preservar a precisão em nomes duplicados. Cotas sem consultor
ficam disponíveis na opção `Sem consultor`, sem alterar o escopo multiempresa
ou os demais filtros operacionais. Relatório:
`docs/relatorios-fases/FILTRO-CONSULTOR-LANCES-2026-11-07.md`.

### Correção de atualização da estratégia e modalidade 1553 (07/11/2026)
Após salvar uma estratégia de lance, a tela deve refletir os dados retornados
no refresh do servidor, sem reutilizar uma cópia inicial obsoleta. A inferência
de modalidades também exige token isolado para reconhecer o 2º lance, evitando
que percentuais como 25% sejam classificados incorretamente. O cadastro legado
do grupo 1553 foi normalizado para Lance Fixo 25%. Relatório:
`docs/relatorios-fases/CORRECAO-ESTRATEGIA-COTA-0656-2026-11-07.md`.

### Valor individual da cota em Lances e Estratégias (07/11/2026)
O módulo de lances não deve exibir o total contratado quando uma venda possui
várias cotas. Para legados em que o total foi repetido em cada linha, o valor
operacional é derivado do snapshot somente quando há confirmação de
`valor_credito_total_venda` e `quantidade_cotas`; registros já individualizados
não são alterados. O valor derivado é usado tanto na visualização quanto nos
cálculos de lance. Relatório:
`docs/relatorios-fases/VALOR-CREDITO-POR-COTA-LANCES-2026-11-07.md`.
# Estratégias de lance: configuração versus execução (07/11/2026)

Em `cota_estrategias_lance`, `ativa` indica somente que a estratégia está
habilitada para o robô localizar e processar a cota. Não é evidência de que o
lance foi enviado. `data_lance` e `data_vencimento` só devem representar uma
oferta efetiva quando houver protocolo, horário de oferta ou confirmação
auditável. A interface diferencia `Aguardando robô` de `Executado` e não exibe
validade para uma estratégia ainda não processada. A limpeza de dados de
07/11/2026 removeu somente datas sem essas evidências, mantendo as estratégias
ativas e preservando protocolos/comprovantes já registrados.

# Lance livre máximo por grupo (08/11/2026)

Na tela ERP de Lances e Estratégias, o máximo fixo sugerido do Lance Livre é
calculado por grupo somente quando todos os percentuais livres válidos da última
assembleia preservada em `grupo_assembleias_resultados` são iguais. Para os
grupos 1193 IMÓVEL e 1253, a leitura atual resulta em 23,3352% e 47,7816%,
respectivamente. Esse valor é distinto do limite de lance embutido
(`percentual_lance_embutido`). Havendo percentuais diferentes, a tela não
preenche um máximo fixo nem impõe um teto artificial.

# Progresso do terminal e validação do embutido dos lances (08/11/2026)

O terminal identifica a rotina pelo `tipo_rotina` da execução e pelos eventos
efetivamente registrados, evitando classificar como contemplação um robô cujo
nome também menciona médias de lance. O robô de lances captura o saldo devedor
da cota e limita o embutido ao valor monetário da oferta, calculada sobre esse
saldo, preservando o percentual inteiro permitido pelo grupo. Rejeições do
Newcon por embutido superior à oferta interrompem a cota sem registrar falso
sucesso. O worker também aplica o limite de três horas diretamente pela rotina
persistida, sem deixar o nome histórico do robô selecionar o limite de
contemplação. Relatório:
`docs/relatorios-fases/CORRECAO-PROGRESSO-E-EMBUTIDO-LANCES-2026-11-08.md`.

Em 08/11/2026, o robô de lances passou a sincronizar no `snapshot_cota` o saldo devedor e o valor-base exibidos pelo Newcon após localizar cada cota. O ERP prioriza esse saldo individual atualizado, mantendo o crédito contratado apenas como fallback, e o robô valida o percentual efetivamente aplicado na tela antes de confirmar. Relatório: `docs/relatorios-fases/SINCRONIZACAO-SALDO-RACON-LANCES-2026-11-08.md`.

# Status operacional de cotas em Lances e Estratégias (08/11/2026)

A validação do robô de lances em modo de teste acessa o formulário da cota e termina antes de confirmar ofertas. Na execução real, o histórico vincula cada comprovante logo após o upload e antes de fechar o relatório no Newcon. A coluna Crédito usa o valor individual identificado no Newcon quando disponível. Relatório em `docs/relatorios-fases/VALIDACAO-ROBOS-LANCES-2026-11-09.md`.

Em 09/11/2026, o cálculo do lance embutido foi consolidado para considerar
somente o saldo devedor e o percentual permitido pela modalidade no Newcon. O
crédito contratado, inclusive qualquer valor legado, não pode reduzir o
embutido configurado de 25% ou 40%. A reoferta direcionada registra cada
modalidade e seu PDF em `cota_lances_ofertados`; as execuções em lote permitem
escolher entre cotas sem lance vencido e todas as cotas marcadas. Relatório:
`docs/relatorios-fases/ROBOS-LANCES-ESCOPO-E-VALOR-COTA-2026-11-09.md`.

Na operação de boletos, a aba Controle de Boletos suporta o download em ZIP
dos PDFs que já existem dentro dos filtros ativos. A composição do arquivo é
feita no navegador a partir da rota autenticada de download e mantém nomes
com cliente, grupo, cota e competência, sem alterar o acesso privado ao
Storage. Relatório: `docs/relatorios-fases/BOLETOS-ZIP-FILTRADOS-2026-11-09.md`.

A tela de Lances e Estratégias permite marcar uma cota como `contemplada` ou
`cancelada` por uma ação limitada à empresa ativa. A alteração mantém a cota
visível para auditoria, desativa a estratégia de lance vinculada e registra a
alteração no histórico operacional da estratégia. Esses status não entram nas
contagens de cotas sem estratégia, lance ativo, vencimento ou vencidas; o filtro
de status continua permitindo localizar os registros marcados.

# Execução de estratégias de lance configuradas (08/11/2026)

O robô de lances considera elegível a cota que possui estratégia ativa e pelo
menos uma modalidade de lance habilitada. O campo `confirmado` representa o
registro posterior de uma oferta já realizada e não é pré-requisito para iniciar
a execução automatizada; exigir esse campo fazia o robô descartar todas as
estratégias recém-configuradas como `SEM ESTRATÉGIA`.

# Acompanhamento persistente dos robôs (08/11/2026)

O terminal de execução da Central de Robôs identifica o tipo e o nome do robô
executado. Ao reabrir a página, execuções `PENDENTE` ou `PROCESSANDO` são
reassociadas ao card correspondente e o acompanhamento é reaberto com
progresso, sucessos, falhas, início, fim e duração. Cards com execução ativa
exibem `Visualizar execução`, enquanto execuções concluídas continuam
disponíveis pelo histórico sem iniciar novo processamento.

# Cancelamento seguro e identificação da rotina (08/11/2026)

O terminal permite interromper uma execução `PENDENTE` ou `PROCESSANDO` pelo
botão `Parar robô`. A API registra o status `CANCELADO`, o horário e o motivo
da interrupção na execução vinculada ao robô; não é necessário criar um novo
status ou migration para essa operação. O daemon verifica o cancelamento a
cada 2 segundos e encerra o processo filho, enquanto os fluxos de lances e
boletos verificam o status antes de iniciar a próxima etapa. Uma execução
cancelada não é sobrescrita por `SUCESSO` ou `ERRO` ao finalizar o processo.

A identificação visual do terminal prioriza a rotina de contemplações antes
da palavra “lance”, pois “Contemplações e Médias de Lance” contém ambas. Com
isso, a rotina de contemplações não é apresentada ao operador como robô de
lances e o fluxo específico permanece separado.

# Execução direcionada e valores individuais nos lances (09/11/2026)

O operador escolhe, antes de uma execução em lote do robô de lances, entre
processar somente estratégias sem lance vencido ou todas as cotas marcadas. A
execução direcionada por cota serve para correção operacional e não sofre o
bloqueio geral de seis assembleias. A estratégia é alinhada às posições reais
de fixo/2º fixo oferecidas no Newcon antes da confirmação. Foram preenchidos os
65 `valor_credito` zerados cujos snapshots individuais já continham valor válido;
os cálculos de lance permanecem baseados no saldo devedor. Relatório:
`docs/relatorios-fases/ROBOS-LANCES-ESCOPO-E-VALOR-COTA-2026-11-09.md`.

### PDF de boletos em nova aba (09/11/2026)
Os dois downloads do Controle de Boletos usam resposta PDF inline autenticada, com nome GRUPO-COTA-CLIENTE-MM-AAAA e mês atual em America/Cuiaba. Sem escrita operacional. Relatório: docs/relatorios-fases/BOLETOS-PDF-NOVA-ABA-2026-11-09.md.

### Linha digitável do PDF de boleto (09/11/2026)
Os dois botões individuais oferecem cópia da linha digitável extraída do PDF atual, validada por módulos 10/11. Leitura ausente, inválida ou ambígua bloqueia a cópia. Sem OCR, escrita operacional ou envio automático. Relatório: docs/relatorios-fases/BOLETOS-COPIAR-CODIGO-2026-11-09.md.

### Quantidade de cotas em Sorteio e Assembleias e Pedras (12/11/2026)
A prévia do site e a prévia e gravação do ERP priorizam a capacidade total do grupo. O campo legado serve para cadastros sem capacidade válida. O ERP exige uma quantidade cadastrada para calcular a pedra.
Relatório em docs/relatorios-fases/SORTEIOS-CAPACIDADE-GRUPOS-2026-11-12.md.

### Conferência dos sorteios dos grupos 5618, 1553 e 1253 (12/11/2026)

O ERP corrige a leitura de sete assembleias conferidas sem regravar as linhas originais. A lista agrupa as pedras diferentes do mesmo lote da Federal. O histórico do site recebeu sete resultados revisados. Relatório em docs/relatorios-fases/SORTEIOS-5618-1553-1253-2026-11-12.md.

### Revisão completa das pedras por grupo no ERP (12/11/2026)

Revisados 70 registros em três lotes da Loteria Federal. Os 22 registros com quantidade divergente recebem correção de leitura por ID. A quantidade registrada em cada sorteio orienta a pedra e a distância das cotas. Relatório em docs/relatorios-fases/PEDRAS-ERP-POR-GRUPO-2026-11-12.md.

### Atenção e ordem numérica em Assembleias e Pedras (12/11/2026)

O botão de atenção indica a ação de marcar ou desmarcar e atualiza a tela após gravar. Os grupos aparecem em ordem numérica no formulário, nos filtros e nos cartões. Relatório em docs/relatorios-fases/ASSEMBLEIAS-ATENCAO-ORDEM-2026-11-12.md.

### Exibição das cotas em Assembleias e Pedras (12/11/2026)

A lista exibe o número sem zeros à esquerda e reúne entradas com o mesmo grupo, número, cliente e status. Relatório em docs/relatorios-fases/ASSEMBLEIAS-COTAS-DUPLICADAS-2026-11-12.md.

### Situação da cota em Assembleias e Pedras (12/11/2026)

As ações Cancelada e Contemplada registram a situação operacional da cota no mesmo fluxo de Lances e Estratégias. A lista de proximidade exclui essas cotas antes de calcular totais e distâncias. Relatório em docs/relatorios-fases/ASSEMBLEIAS-STATUS-COTAS-2026-11-12.md.

### Grupos da carteira em Assembleias e Pedras (12/11/2026)

O ERP inclui grupos concedidos com cotas na carteira, mesmo fora do catálogo comercial. A lista omite canceladas e mostra contempladas. Os grupos 1061 e 1203 foram incluídos na assembleia de 11/11. Relatório em docs/relatorios-fases/ASSEMBLEIAS-GRUPOS-CARTEIRA-2026-11-12.md.

A ação Contemplada usa o registro oficial de contemplação, com data da assembleia, modalidade Sorteio e valor atualizado informado pelo operador. O banco rejeitava a atualização anterior porque faltavam esses dados.

### Crédito da cota e indicadores em Assembleias e Pedras (12/11/2026)

A aba Pedras mostra o crédito individual ao lado do cliente, sugere esse valor na contemplação e empilha as ações. Os indicadores do grupo usam o histórico verificado. A aba Resultado mostra a capacidade e o número da assembleia sobre o prazo total. Relatório em docs/relatorios-fases/ASSEMBLEIAS-CREDITO-INDICADORES-2026-11-12.md.

### Clientes da empresa nos resultados de contemplação (12/11/2026)

O ERP identifica cotas contempladas ativas pelo grupo, número e carteira da empresa, com venda registrada até a data da assembleia. O resultado destaca o nome e conta clientes distintos no grupo e mês. Relatório em docs/relatorios-fases/CONTEMPLACOES-CLIENTES-DA-CARTEIRA-2026-11-12.md.

### Aba Clientes Contemplados em Assembleias e Pedras (12/11/2026)

A aba consolida as cotas contempladas da carteira com contratação, crédito individual e data da contemplação. O registro formal do ERP prevalece sobre a correspondência com o resultado oficial. Relatório em docs/relatorios-fases/ASSEMBLEIAS-CLIENTES-CONTEMPLADOS-2026-11-12.md.

### Destaque da carteira nas visões por grupo e competência (12/11/2026)

Os resultados da carteira aparecem no início da assembleia nas duas visões, com nome, identificação e total de cotas na assembleia. O contador mensal continua por cliente distinto. Na visão por competência, os grupos seguem a ordem numérica. Relatório em docs/relatorios-fases/CONTEMPLACOES-CARTEIRA-POR-COMPETENCIA-2026-11-12.md.

### Parcela reduzida após atualização da taxa (13/11/2026)

A simulação e as opções de parcela priorizam os valores atualizados de parcelas_reduzidas. Campos legados por percentual são usados quando falta o valor atual. Relatório em docs/relatorios-fases/PARCELA-TAXA-ATUALIZADA-2026-11-13.md.


### Meus contatos: tags e acesso direto às páginas (15/11/2026)
Os filtros agrupam variações de escrita das tags e o editor sugere tags existentes. A navegação aceita número de página, preservando filtros. Os dados históricos não foram alterados; a consolidação é na apresentação e na busca. Relatório: `docs/relatorios-fases/CONTATOS-TAGS-PAGINACAO-2026-11-15.md`.

### Contraste do Gerador de Negócios (15/11/2026)
Card Racon com percentual e meta brancos, botão branco com texto azul. Sem alteração operacional. TypeScript aprovado. Relatório: `docs/relatorios-fases/PARCEIROS-CONTRASTE-GERADOR-2026-11-15.md`.

### Consultores: acesso ao app, planos e termo (15/11/2026)
Remoção lógica preserva histórico; cadastro/edição incluem senha e habilitação do app por vínculo tenant. Perguntas e contraste corrigidos. Simulação autenticada usa tabelas imóveis 4%/veículos 3,5%, impostos 17,5%, micro 50% por etapa e geradores em 4/8 parcelas. Termo versionado por empresa e aceite auditado. Rotas novas exigem sessão e redirecionam visitantes ao login. Sem migration ou alteração retroativa financeira. Relatório: `docs/relatorios-fases/CONSULTORES-APP-PLANOS-TERMO-2026-11-15.md`.

### Microfranquia: equipe e importação XLS (15/11/2026)
Hierarquia direta por gestor_participante_id e empresa, sem alterar empresa_usuarios N:N. Microfranquia ativa/aprovada cadastra colaboradores, compartilha convite por código existente e consulta resultados limitados à equipe. Importação autenticada de indicações XLS/XLSX com prévia, modelos, validação e lotes de 25 linhas usa CRM canônico e preserva telefones preexistentes. Perfis financeiros existentes são vinculados sem novas regras ou alterações históricas. Sem migration. Relatório: `docs/relatorios-fases/MICROFRANQUIA-EQUIPE-IMPORTACAO-XLS-2026-11-15.md`.

### Usuários: acesso ao app e conta única de Fernando (15/11/2026)
Mudar senha no app reutiliza a troca autenticada e retorna ao painel. Senhas existentes preservadas por decisão do titular; CPFs pendentes serão completados em Consultores. Fernando, Eroni, Igor, Tayna, Enos e Mateus estão ativos. A identidade original de Fernando com Superadmin foi mantida e recebeu os vínculos multiempresa; três logins duplicados arquivados sem apagar histórico. Nove tabelas operacionais/financeiras preservadas por hashes e contagens. Relatório: `docs/relatorios-fases/USUARIOS-APP-E-CONSOLIDACAO-FERNANDO-2026-11-15.md`.

### App: etapa do funil e colaboradores somente produção (15/11/2026)
O painel do vendedor passa a exibir a etapa canônica do CRM e o valor das vendas fechadas. Convite exclusivo assinado e vinculado ao responsável/tenant cria o perfil Colaborador — somente produção, com política em Auth app_metadata e papel canônico sem permissões de ERP. O colaborador vê só a produção própria; o servidor não consulta suas comissões/eventos e bloqueia URLs e ações de comissão, simulação e termo. Parceiros comuns encontram o convite e os resultados da equipe fixa no app. O cadastro comum não muda o perfil restrito. A migration 339 adiciona apenas o papel, sem alterar usuários, senhas, vínculos ou histórico financeiro existente. Relatório: `docs/relatorios-fases/APP-FUNIL-COLABORADOR-PRODUCAO-2026-11-15.md`.

### ERP: opção aceita da proposta e nova cota por cliente (16/11/2026)
A formalização de proposta com vários grupos exige selecionar a opção aceita e vincula seu grupo, produto, quantidade e valores à contratação. Nova cota inicia uma contratação vinculada ao cliente e usa o catálogo autorizado da empresa para modalidade, parcela e seguro. Assinatura, documento e validação das comissões seguem o fluxo canônico. Relatório: `docs/relatorios-fases/ERP-OPCAO-PROPOSTA-NOVA-COTA-2026-11-16.md`.


### Seguro do grupo 1563 — 30/11/2026

A edição operacional preserva decimais no seguro com ponto ou vírgula. A auditoria e a correção de produção constam no [relatório do grupo 1563](relatorios-fases/GRUPOS-SEGURO-1563-2026-11-30.md).


### Retorno do Embedded Signup da Meta — 30/11/2026

A conexão SaaS reaproveita, quando disponível, a URI gerada pelo diálogo do SDK na troca do código. O fluxo e a validação estão no [relatório de conexão](relatorios-fases/WHATSAPP-RETORNO-SDK-2026-11-30.md).


### Características e lances Racon — 30/11/2026

As tabelas comerciais alimentam as observações, a ordem das contemplações e os modelos de simulação de lance do catálogo. A procedência e a validação constam no [relatório de características e lances](relatorios-fases/RACON-CARACTERISTICAS-LANCES-2026-11-30.md).


### Permissões individuais do Extrato de Clientes — 30/11/2026

O banco aceita Extrato de Clientes nas permissões individuais dos vínculos por empresa. O [relatório de acessos ERP](relatorios-fases/ERP-ACESSOS-EXTRATO-2026-11-30.md) registra a origem e a validação.


### Sessão de conexão do WhatsApp — 30/11/2026

O ERP aguarda brevemente o evento de sessão do Embedded Signup quando o código chega primeiro, conforme o [relatório de captura da conta](relatorios-fases/WHATSAPP-SESSAO-WABA-2026-11-30.md).


### Sorteados do mês no extrato em PDF

O PDF usa a pedra registrada por assembleia como referência da distância e da proximidade. O comportamento está no [relatório do extrato](relatorios-fases/EXTRATO-PDF-SORTEADOS-2026-11-30.md).


### Modelo do extrato em PDF

O download no ERP e o anexo da régua usam o modelo com capa, resumo, detalhes e encerramento. A tabela mantém a pedra sorteada como referência. [Relatório da restauração](relatorios-fases/EXTRATO-PDF-RESTAURAR-LAYOUT-2026-11-30.md).


### Desempenho das consultas de assembleias

A leitura dos resultados reaproveita o conjunto autorizado de grupos por consulta. [Relatório de desempenho](relatorios-fases/ASSEMBLEIAS-DESEMPENHO-2026-11-30.md).


### Assembleias e reajustes no catálogo público

A tabela pública usa a contagem oficial de assembleias gravada pelo robô. O aviso de reajuste usa o aniversário do grupo e a janela de 60 dias. [Relatório da atualização](relatorios-fases/ASSEMBLEIAS-CATALOGO-REAJUSTE-2026-12-01.md).


### Transferência de consultor em Vendas e Cotas

O fluxo Master transfere o consultor e as comissões em aberto em uma única transação. [Relatório](relatorios-fases/VENDAS-TRANSFERENCIA-CONSULTOR-2026-12-04.md).


### Competência padrão do Controle de Boletos

O controle abre no mês corrente de Cuiabá, com filtro independente das vendas. [Relatório](relatorios-fases/BOLETOS-COMPETENCIA-ATUAL-2026-12-04.md).

### Vendas e Cotas — todos os meses e cancelamento operacional

Vendas abre em todos os meses, com paginação das consultas à empresa ativa e competência independente para boletos. Em Cotas Definitivas, o status operacional pode ser registrado na cota selecionada, inclusive nas importadas para controle. Relatório em [Vendas e Cotas](relatorios-fases/VENDAS-COTAS-TODOS-MESES-CANCELAMENTO-2026-12-04.md).

### Página inicial Racon sem faixa do portal

A página inicial do site parceiro e a renderização pública institucional exibem o conteúdo do site sem a faixa “Acessar o portal”. O acesso ao portal permanece pelo menu Contempladas. Veja o [relatório da remoção](relatorios-fases/HOME-RACON-REMOVER-FAIXA-CONTEMPLADAS-2026-12-04.md).

### Tempo de emissão de boleto no Newcon

O robô mantém a captura de PDF ativa por até 75 segundos após o clique, com conclusão imediata ao receber um PDF válido. A operação está registrada no [relatório de boletos](relatorios-fases/ROBO-BOLETOS-ESPERA-PDF-2026-12-04.md).

A investigação confirmou que a espera isolada não resolvia as cotas restantes. O Newcon devolvia o PDF na rota de impressão, mas a resposta podia ficar indisponível através do visualizador. O robô agora espera o processamento da seleção e lê a resposta de impressão antes de repassá-la ao visualizador. A alternativa de leitura usa a impressão já criada pela sessão autenticada, sem repetir o clique de emissão.

### Lances e Estratégias por cota

O formulário mostra a média de lance livre de três assembleias verificadas e a quantidade de cotas ativas sorteadas na última delas. A solicitação de nova oferta é direcionada a uma cota e à revisão salva, por meio da fila existente. Veja o [relatório de Lances e Estratégias](relatorios-fases/LANCES-INDICADORES-E-NOVA-OFERTA-2026-12-04.md).

### Percentuais em Lances e Estratégias

Os percentuais fixos vêm das regras de contemplação e a tabela de modalidades fornece os limites de embutido. A classificação é aplicada na tela e ao salvar. Veja o [relatório das modalidades](relatorios-fases/LANCES-MODALIDADES-GRUPO-1533-2026-12-04.md).

### Data da estratégia e recusa de contemplação em Lances

A tela sugere a data de Cuiabá e permite editá-la. O botão de recusa por lance não pago usa a mesma rotina de Assembleias e Pedras. Veja o [relatório da operação](relatorios-fases/LANCES-DATA-E-RECUSA-CONTEMPLACAO-2026-12-04.md).

### Validação e conferência das estratégias de lance

O ERP exibe as validações de salvar a estratégia e solicitar oferta. A listagem identifica a última edição de estratégia e oferece o filtro do dia. Veja o [relatório de conferência](relatorios-fases/LANCES-VALIDACAO-E-ULTIMA-ALTERACAO-2026-12-04.md).

### Sugestão opcional de teto no lance livre

O cálculo usa o avanço do grupo e os lances livres uniformes da última assembleia verificada. A sugestão só é aplicada mediante seleção no formulário. Veja o [relatório do teto opcional](relatorios-fases/LANCES-TETO-OPCIONAL-2026-12-04.md).

### Embutido por modalidade de lance fixo

O executor considera o limite cadastrado para o percentual do fixo. Veja o [ajuste do grupo 1513](relatorios-fases/LANCE-FIXO-1513-EMBUTIDO-2026-12-07.md).

### Filtro por grupo em Lances e Estratégias

O seletor usa os grupos das cotas que o usuário pode ver e pode ser combinado com os demais filtros. Veja o [relatório do filtro](relatorios-fases/LANCES-FILTRO-POR-GRUPO-2026-12-07.md).
### Fechamento mensal simples (21/12/2026)

`/erp/fechamento-socios` ganhou no topo um bloco simples, com Entrou/Saiu/Sobrou por mês e duas formas de divisão: meio a meio, ou cada sócio com a comissão das próprias vendas e o restante 50/50. Despesas pagas do bolso contam como saída do mês e voltam ao sócio no acerto; reservas de impostos e de consultores saem antes da divisão. Cálculo em `src/lib/gestao/fechamento-simples.ts`. Relatório: `docs/relatorios-fases/FECHAMENTO-SIMPLES-SOCIOS-2026-12-21.md`.
