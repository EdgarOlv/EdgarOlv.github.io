## 06/11/2026 — v30: cadastro de usuários e relatórios mensais

- RN-USR-007 (solicitada e implementada para validação): somente Administrador cria usuário em Usuários > Novo usuário, com nome, login único normalizado, senha fictícia e múltiplos perfis opcionais. Conta ativa ao criar; sem perfis não opera módulos. Validação no comando, persistência local e auditoria sem senha; não representa cadastro real de produção.
- RN-REL-001 (indicadores propostos para validação): mês/ano, cards de pedidos, faturamento, recebimentos/vencimentos, saídas/entregas, produção/perdas/sobras, inspeções e operações por responsável. Cada card expõe regra de apuração, contagens/valores e registros. CSV usa o mesmo mês e recorte autorizado, sem custo/fórmula/senha. Carteira é aplicada antes de agregar. Produção usa apontamentos individuais; baixa usa data do recebimento; inspeção usa data da decisão. Situações atuais são explicitadas, sem prometer saldo histórico.
- RN-CAD-001 (reafirmada): manter Central/abas E cada cadastro no menu abaixo de P&D, compartilhando estado, IDs e comandos. Não duplicar tabelas ou fontes; arquitetura existente preservada.
- Resumo para revisão da implantação: Sistema/Docs/RESUMO_TECNICO_IMPLANTACAO_V1.md, com fluxo ponta a ponta, pessoas observadas/alçadas a confirmar, perfis, regras, documentos e roteiro de apresentação.
- Flutter/API/banco não alterados nesta rodada. Futuro: comando de usuário autorizado, login normalizado único, credenciais protegidas; consultas mensais autorizadas por evento/competência e mesmas projeções para tela/exportação. Sem DDL adicional necessário para a demonstração.
- Aceite: admin cria conta e entra com ela; não-admin é rejeitado; login duplicado/curto e perfil inválido falham sem gravar; auditoria não contém senha. Relatórios isolam ano/mês/carteira, contabilizam parciais no período correto, mostram mês vazio e exportam os mesmos detalhes. Os cadastros continuam acessíveis pelas duas entradas.

## 06/11/2026 — v29: múltiplos perfis no protótipo (RN-USR-006)

Implementado a pedido de Edgar nas contas existentes: Usuários > Editar perfis abre seleção múltipla e prévia dos módulos combinados. Mantém IDs, nomes, logins, senhas demo, histórico, modo e chave localStorage. Perfis legados migram aditivamente para perfis[]; perfil singular fica apenas como compatibilidade de apresentação. Lista/login/cabeçalho/auditoria exibem atribuições combinadas.

Menus, ações e verificações técnicas usam a união dos perfis. O comando reconsulta o usuário atual no estado, portanto uma cópia antiga/forjada não recupera acesso removido. Usuário inativo é bloqueado. Sem atribuições, conta permanece sem módulos. Só Administrador edita perfis; impede retirar o último Administrador ativo. Auditoria de acessos registra conjuntos anteriores/novos sem senha.

Comercial mantém carteira mesmo ao acumular outras funções (Administrador mantém acesso amplo da demo). Comercial + Qualidade cria pedidos e amostras; Qualidade + Produção opera produção comercial e amostras conforme as atribuições. Não classificar pessoa permanentemente como Qualidade. Grants/denies individuais, permissões finas e autenticação de servidor seguem propostos para o sistema final; não foram implementados nesta tela simples.

Aceite: como admin, editar Químico/P&D, manter P&D e marcar Qualidade; salvar, entrar com o mesmo login e conferir Fórmulas e Qualidade; remover Qualidade e conferir revogação; recarregar mantém escolhas. Testar também Comercial + Qualidade e transferência administrativa sem remover o último admin. Contas de demonstração não concedem acesso a sistema real.

Evidência: 129 testes Node aprovados, zero falhas; sintaxe JS aprovada. Novos testes no arquivo existente tests/domain.test.cjs cobrem migração idempotente, união, auditoria sem segredo, persistência serializada, revogação/sessão forjada, inativação, último administrador, carteira, tipos de pedido, produção e captura dos checkboxes do editor. QA visual bloqueada: ferramenta de computador não conseguiu determinar com segurança a URL no Windows; interface ainda precisa da conferência visual do usuário.

Impacto: protótipo implementado; Flutter/API seguem sem portabilidade; DDL N:N candidato anterior continua adequado e não foi aplicado. Arquivos existentes atualizados diretamente; nenhum ZIP novo ou documento adicional nesta rodada. O ZIP anterior é histórico da primeira consolidação e não contém esta implementação.

> **Referencia vigente de 06/11/2026:** [base oficial de desenvolvimento](../../Docs/BASE_OFICIAL_2026-11-06/README.md). Edgar validou o comportamento existente na v28; usuarios neutros com multiplas atribuicoes confirmados; MySQL oficial vazio informado. DDL candidato preparado separadamente, sem aplicacao no servidor. Flutter e prototipo nao receberam alteracoes funcionais nesta consolidacao. Trechos anteriores abaixo sao historicos quando divergirem da nova base.

# Histórico de versões do protótipo

## 13/10/2026 — v17: datas de etiquetas e inspeção

RN-ETQ-003 substituída: lote da geração é registrado localmente e preservado ao consultar/reimprimir. RN-ETQ-007: validade MMM/AAAA, 12 meses desde outubro/2026 → OUT/2027. Pedido/OP/modelos reutilizam datas; legado usa Documento da OP com origem identificada, sem inventar impressão histórica. RN-QUA-005 oculta referência do laudo no formulário, preservando domínio/histórico. 68 testes aprovados, sintaxe dos quatro JS aprovada; cache de assets v17, esquema local 12. [Decisão](decisoes/2026-10-13-etiquetas-datas-qualidade.md). Flutter/API/SQL não alterados.

## 01/10/2026 — Dois casos de teste no guia de demonstração

- Removidos do guia os blocos “Pontos para validar com a empresa” e “Homologação final — entregas recentes”; pendências e contrato continuam preservados na documentação.
- Primeiro roteiro identificado como ciclo comercial; segundo roteiro incluído logo após ele, cobrindo P&D, ingredientes, precisão, Contém/especiarias, preço por produto, amostras, documentos, etiquetas oficiais, snapshots e auditoria.
- Alteração apenas de orientação da demonstração, sem mudar regras, permissões ou persistência; sem impacto novo em Flutter/API/banco.

## 01/10/2026 — Consolidação para Flutter e homologação final (v12)

- Contrato oficial consolidado em `Sistema/Docs/CONSOLIDACAO_FLUTTER_2026-10-01.md`, com rastreabilidade por regra, dados/snapshots, impactos API/banco, divergências verificadas e sequência de portabilidade.
- Novo `ROTEIRO_HOMOLOGACAO_FINAL.md`: 14 cenários, incluindo ingredientes, P&D, precisão, preço, declaração, snapshots, parcelas, amostras, OP, qualidade, logística e impressão física.
- Guia navegável passa a oferecer o roteiro final e o contrato; matriz e pontos de entrada documentais atualizados.
- Teste de regressão da normalização de etiquetas antigas e testes de sintaxe/domínio. Cenários manuais do novo roteiro não são declarados executados.

## 01/10/2026 — Reconstrução das etiquetas oficiais

- **RN-ETQ-006:** a empresa corrigiu a pequena para **105 × 58 mm**; a grande permanece em **105 × 105 mm**. A indicação anterior de 105 × 98 mm foi substituída.
- Layouts reconstruídos com as proporções das faixas oficiais, logo circular e pictograma extraídos da referência, fonte condensada incorporada e texto escalado proporcionalmente à largura.
- Textos e valores permanecem dinâmicos na OP. A página `conferencia-etiquetas.html` reproduz os dados das imagens exclusivamente para conferir o layout.
- Lote usa a data atual, inclusive quando já existe lote produzido.

Este documento espelha a página **Atualizações do protótipo**. Alterações funcionais devem atualizar, na mesma entrega, a coleção `releases` em `domain.js`, o catálogo `REGRAS_DE_NEGOCIO.md`, os critérios em `VALIDACAO.md`, a matriz de impacto e este histórico.

## v12 — 30/09/2026 — etiquetas oficiais

- **Produção / Etiquetas — RN-ETQ-006 — Confirmada:** etiqueta grande ajustada para 105 × 105 mm e etiqueta pequena para 105 × 98 mm, cada qual com composição própria conforme as duas referências oficiais recebidas.
- **Fidelidade:** modelo grande mantém cliente destacado e pictograma de alergênicos; modelo pequeno remove o bloco de cliente, usa identificação “Produzido por” e rodapé próprio.
- **Impressão:** cada prévia seleciona uma página CSS com a medida física correspondente, substituindo as antigas dimensões demonstrativas.
- **Dados variáveis:** lote passa a ser exibido como `DDMMAAAA`; validade de lote em data usa `MMM/AAAA`, preservando texto livre do cadastro quando ainda não existe lote final.
- **Impacto futuro:** Flutter/API/banco continuam sem motor de templates; a emissão futura deve versionar modelo, dimensões e snapshot dos dados impressos.

## v11 — 29/09/2026

### Especiarias e aromatizantes na declaração

- **Ingredientes / Rótulo — RN-ING-006 — Confirmada:** Aromatizantes aparecem somente pelo nome do grupo, sem abertura dos componentes.
- **Ingredientes / Rótulo — RN-ING-006 — Confirmada:** Especiarias aparecem somente pelo grupo até 25% da fórmula; quando a soma ultrapassa 25%, os nomes são listados em ordem decrescente e sem percentual.
- **Etiquetas:** módulo ganhou lista pesquisável por OP, pedido, cliente e produto; cada resultado abre o modelo específico associado à OP.
- **Impacto futuro:** o limite deve ser calculado com tipo decimal exato no gerador central de declarações da API, compartilhado por etiquetas, fichas e documentos.

## v10 — 28/09/2026

### Padronização e ordenação da declaração de ingredientes

- **Ingredientes / Rótulo — RN-ING-004 — Confirmada:** bases da fórmula aparecem primeiro e os demais ingredientes são agrupados por categoria funcional, sempre em ordem decrescente de participação.
- **Cadastros — RN-ING-005 — Confirmada:** ingredientes passam a registrar categoria funcional e grupo padronizado 01–04; o produto também registra seu grupo para reaproveitamento em etiquetas, fichas e documentos.
- **Etiquetas — RN-ETQ-005 — Confirmada:** percentuais são calculados pela fórmula e permitidos apenas para sal, nitrito de sódio (INS 250) e nitrato de sódio (INS 251).
- **Rastreabilidade:** grupo e declaração ficam congelados no item do pedido e na OP.
- **Padronização confirmada:** Max integra oficialmente o grupo 02 junto de condimentos, aditivos gerais, blends e mix.

## v9 — 28/09/2026

### Fórmula para produção e dados de Qualidade no produto

- **P&D / Qualidade — RN-PD-004 — Confirmada:** produto passa a registrar validade e declaração “Contém”; checkboxes dos ingredientes montam uma sugestão baseada em categoria e INS, mantendo o texto aberto para revisão.
- **Produção — RN-OP-002 — Confirmada:** Documento da OP foi remodelado como Fórmula para produção, com identificação, quantidades, embalagens, modo de uso, “Contém” e composição calculada para a batida.
- **Etiquetas — RN-ETQ-003 — Confirmada:** lote assume a data do dia ao abrir a impressão, o campo fabricação deixa de ser exibido e a validade usa o produto até existir lote final.
- **Etiquetas — RN-ETQ-001 / RN-ETQ-004 — Confirmadas:** somente os ingredientes marcados no “Contém” alimentam a lista da etiqueta; a aba abre com 1 pequena e 2 grandes, permite alterar as quantidades no topo e mostra os dois modelos preenchidos.
- **Impressão:** Fórmula para produção recebeu estrutura compacta de planilha, bordas, cabeçalho e estilos específicos para papel; a etiqueta grande aproxima hierarquia, divisórias e destaques variáveis da referência física.
- **P&D / Qualidade — RN-PD-005 — Confirmada:** descrição, alérgicos, glúten, modo de uso e conservação passam a pertencer ao produto e são congelados no pedido/OP.
- **Navegação:** Fórmula para produção e Etiquetas deixaram de compartilhar a mesma tela; cada botão da OP abre somente seu documento.
- **Identidade da etiqueta:** modelos pequeno e grande usam fundo branco e texto integralmente preto, seguindo as faixas e divisórias da nova referência.
- **Etiquetas da OP:** prévias pequena e grande separadas em blocos verticais; cada modelo pode ser impresso/salvo em PDF individualmente, com cliente, fabricante e texto regulatório na composição baseada na referência física. Exportação nativa `.nlbl` não é suportada.
- **Pendências:** homologar redação regulatória do “Contém”, formato da validade, quantidade de etiquetas, dimensões de impressão e responsáveis pelos vistos.
- **Impacto futuro:** Flutter, API e banco precisam persistir validade/declaração no produto e preservar snapshots no pedido, OP e emissão da etiqueta.

## v8 — 24/09/2026

### Cadastro operacional de ingredientes

- **Ingredientes / Estoque — RN-ING-001 — Demonstrada:** módulo em Operação com cadastro, edição, consulta e exclusão de nome, código, INS opcional e categoria; o recebimento usa a mesma base.
- **Ingredientes — RN-ING-002 — Demonstrada:** exclusão protegida quando há fórmula ou lote vinculado.
- **Ingredientes / P&D — RN-ING-003 — Demonstrada:** a composição inicial do novo produto lista ingredientes com saldo em lotes liberados e válidos; a produção continua consumindo por lote.
- **Impacto futuro:** Flutter, API e banco precisam separar o cadastro-base do ingrediente dos lotes de estoque e aplicar integridade referencial na exclusão.

## v7 — 24/09/2026

### Fórmulas precisas e precificação por produto

- **P&D / Precificação — RN-PD-001 — Confirmada:** parâmetros padrão são apresentados em um card editável e as variações ficam salvas somente no produto.
- **P&D / Fórmulas — RN-PD-002 — Confirmada:** o editor de nova versão permite adicionar e remover ingredientes e persiste a lista informada.
- **P&D / Fórmulas — RN-PD-003 — Confirmada:** quantidades aceitam cinco casas decimais; soma, falta ou excesso são exibidos e a criação exige fechamento com o rendimento.
- **Impacto futuro:** Flutter, API e banco devem representar as sobrescritas por produto e usar decimal exato para as quantidades.

## v6 — 17/09/2026

### Etiqueta grande editável e acessível pelo pedido

- **Pedidos / Etiquetas — RN-ETQ-001 / RN-ETQ-002 — Demonstrada:** cada item do pedido abre a prévia da etiqueta grande com produto, cliente, ingredientes e peso preenchidos automaticamente.
- **Etiquetas — Entregue no protótipo:** o modelo enviado foi reproduzido com seções para informações regulatórias, alergênicos, modo de uso, conservação, cliente, fabricante, lote, validade e peso.
- **Edição:** os textos fixos podem ser modificados no módulo Etiquetas; lote, fabricação e validade continuam derivados da produção.
- **Impressão:** a ação abre o diálogo do navegador com área demonstrativa de 180 × 160 mm.
- **Homologação pendente:** medidas, margens, conteúdo regulatório, permissões e impressora de destino ainda precisam ser validados.

## Registro incremental — 16/09/2026

### Etiquetas vinculadas ao Documento da OP

- **Produção / Etiquetas — RN-ETQ-001 — Demonstrada:** a consulta do Documento da OP possui aba de etiqueta com prévia preenchida pelos dados da OP e do produto, sem redigitação do cadastro.
- **Etiquetas — Entregue no protótipo:** o módulo lista modelos cadastrados e etiquetas atribuídas às OPs, permitindo abrir a prévia e imprimir/salvar em PDF pelo navegador.
- **Escopo atual:** lote, fabricação e validade são preenchidos quando já existe lote de produto; antes disso, a etiqueta informa que esses dados serão definidos na produção.
- **Homologação pendente:** medidas físicas, quantidade por impressão, conteúdo regulatório, código de barras, instruções, identidade visual e impressão em lote ainda precisam ser confirmados.

## v5 — 14/09/2026

### Faturamento parcelado e financeiro paralelo

- **Pedidos — RN-PED-006 — Demonstrada:** prazos de parcelas são adicionados como itens no novo pedido e ficam congelados após o envio.
- **Correção de consistência — RN-PED-006:** condições comerciais passaram a ser tratadas como texto adicional opcional; a configuração das parcelas é a fonte dos prazos e valores.
- **Faturamento — RN-FAT-002 — Demonstrada:** o valor total é dividido automaticamente, com ajuste exato dos centavos, e cada parcela recebe vencimento e baixa próprios.
- **Financeiro e logística — RN-FIN-002 — Demonstrada:** o faturamento mensal considera as parcelas pagas; despacho e entrega seguem mesmo com parcelas abertas.

## v4 — 14/09/2026

### Prioridade, prazo e confirmação de entrega

- **Pedidos — RN-PED-005 — Demonstrada:** somente pedidos registrados no sistema avançam no fluxo.
- **Produção — RN-PRD-002 — Demonstrada:** entrada define prioridade e limite automático de 7 dias corridos, com fila por vencimento e alerta de atraso.
- **Logística — RN-LOG-001 / RN-LOG-002 — Demonstrada:** tomador do frete obrigatório e confirmação de entrega com data e recebedor.

## v3 — 10/09/2026

### Disponibilidade, logística e transparência

- **Pedidos e logística — RN-PED-004 — Demonstrada:** cálculo de volumes inteiros por tipo de embalagem, com total para transporte.
- **Estoque e produção — RN-EST-001 / RN-EST-003 — Demonstrada:** etapa “Aguardando lote”, detalhamento das faltas e trava de geração de OP até existir matéria-prima suficiente.
- **Qualidade — RN-QUA-002 / RN-QUA-003 / RN-QUA-004 — Demonstrada com conteúdo pendente:** Ficha Técnica consultável e imprimível por pedido ou lote.
- **Experiência de uso — Entregue:** reorganização responsiva de preço, pacotes, peso e volumes no novo pedido.
- **Governança — RN-GOV-001 — Demonstrada:** versão atual e histórico de entregas visíveis dentro do protótipo.

## v2 — 31/08/2026

### Fluxo operacional integrado

- **Pedidos — RN-PED-001 / RN-PED-002 / RN-PED-003:** imutabilidade após envio ao Financeiro, pedido complementar e snapshots.
- **Financeiro — RN-FIN-001 / RN-COM-001:** análise com justificativa, revalidação de crédito e comissão por recebimento.
- **Produção — RN-OP-001:** uma OP por item e Documento da OP obrigatório antes do início.
- **Rastreabilidade — RN-RAS-001:** percurso consultável do fornecedor ao cliente e no sentido inverso.

## Pendências de manutenção

- Validar com a empresa os textos e a seleção de entregas históricas.
- Não apresentar regra demonstrada ou pendente como requisito homologado.
- Manter datas e IDs idênticos entre esta página, a coleção `releases` e o catálogo de regras.


## 01/10/2026 — Correção do nome do cliente (RN-ETQ-006)

Reservado espaço para o título CLIENTE e reduzida a fonte base do nome; nomes extensos ajustam a fonte à largura e altura disponíveis. Texto integral e dimensões oficiais preservados. Sem mudanças em dados, API ou banco; portabilidade Flutter e calibração física permanecem pendentes.


## v13 — 05/10/2026

Busca nas três listas (RN-UX-001); cinco clientes, catálogo com produtos indisponíveis e oito pedidos conectados (RN-DEMO-001). Guia exibe objetivo e etapa de cada cenário. Novo armazenamento para apresentação preserva o modo antigo. Esquema permanece v12. [Detalhes e aceite](decisoes/2026-10-05-busca-cenarios-reuniao.md).

## v14 — 05/10/2026 — Ajustes de reunião em P&D

RN-PD-006/007 e RN-EMB-001/002: rascunho estável com versão na ativação; orçamento na criação/edição; catálogo de embalagens, escolha e sugestão, litros com peso manual em kg. Removido botão de cópia dentro do detalhe. Snapshots de embalagem no pedido/OP e migração aditiva do catálogo sem apagar dados. Esquema local permanece v12; versão de apresentação v14. [Contrato](decisoes/2026-10-05-pd-rascunhos-orcamento-embalagens.md).

Os arquivos CSS/JS do index usam `?v=14` para impedir mistura com assets antigos em cache após atualizar a apresentação.

## 05/10/2026 — v15
Novos pedidos comerciais/amostras em kg (base 1 kg), históricos UN preservados. Planejamento de batidas com máximo editável, somatórios/INS/etiquetas e lote compacto na fórmula. Linhas clicáveis por mouse e teclado. 57 testes passaram; conferência em navegador isolado. Detalhes na decisão de kg/batidas/UX.

### Ajuste de apresentação — 05/10/2026
RN-OP-003: botão **Modificar** imediatamente ao lado de **Gerar fórmula para produção**, na OP aguardando início. O modal informa máximo em kg e batidas; o valor salvo alimenta os kg por ingrediente/batida na ficha. Sem alteração de fórmula, consumo ou versão. Cache dos recursos atualizado para v15.1.

## Correção v15.2 — 05/10/2026
A captura da OP em produção evidenciou uma restrição indevida da v15/v15.1. RN-OP-003 passa a permitir **Modificar** ao lado da fórmula em OP aguardando ou em produção. Substitui a limitação anterior ao início. Ajuste revisa planejamento da ficha para o total da OP, com auditoria; não modifica produção, lotes, consumos ou versão da fórmula já registrados. OP concluída permanece bloqueada. Capacidades reais seguem pendentes. 58 testes, incluindo preservação após apontamento parcial.

## 09/10/2026 — Fornecedores e login
- RN-FOR-001: tabela, busca, criação/edição e inativação; recebimento usa fornecedores ativos, preservando vínculos existentes.
- RN-UX-003: login com card único; instruções, perfis e modo de dados em modal.
- Testes de domínio para cadastro/recebimento e compatibilidade com fornecedores legados; Flutter/API/SQL não alterados.

## v18 — 15/10/2026
Recebimentos KG/L com peso manual, bruto/créditos e custo líquido do último recebimento; grupos editáveis; medida de embalagem; fornecedor ampliado; estoque/ajustes e consumo de embalagem na produção, com atomicidade. [Decisão v18](decisoes/2026-10-15-pd-recebimentos-embalagens.md).

## v19 — 19/10/2026
Embalagem separada do orçamento nos editores de fórmula/produto/formação de preço; visão geral com ingredientes, créditos, custos adicionais, markup, encargos e preços; ajuda matemática com valores e origem do custo. RN-PD-008; 78 testes aprovados. [Decisão](decisoes/2026-10-19-orcamento-calculos.md).

## v19.1 — 19/10/2026
Composição nos detalhes: cinco colunas, custo líquido unitário e custo de produção, soma das quatro colunas numéricas, nota distinguindo soma unitária/custo/kg da fórmula. RN-PD-009; 79 testes aprovados. [Decisão](decisoes/2026-10-19-composicao-custos-totais.md).

## v20 — 19/10/2026
Categorias de rotulagem gerenciáveis na segunda tabela de Grupos de ingredientes e compartilhadas com ingredientes/fornecedores. Mantidas categorias gerais do fornecedor; IDs estáveis, inativação, migração aditiva e regras especiais da declaração preservadas. RN-ING-005/RN-FOR-002; 85 testes aprovados. [Decisão](decisoes/2026-10-19-categorias-rotulagem-fornecedores.md).


## 22/10/2026 — Ficha técnica v21

v21: ficha técnica por produto, composição pública editável e independente da fórmula, histórico, aprovação demonstrativa e impressão; dados sintéticos. RN-FT-001/002/003. Contrato em decisoes/2026-10-22-ficha-tecnica-qualidade.md.


## Ajuste P&D na v21 — ingrediente único durante a edição

RN-PD-010 (confirmada por Edgar em 22/10/2026): impedir ingrediente duplicado já na seleção da composição, tanto em novo produto quanto em criação/edição de fórmula. Não esperar o salvamento final.

Correção: cada seletor mantém sua escolha atual e desabilita ingredientes usados nas outras linhas, identificando-os como já incluídos. Adicionar também rejeita ID repetido; trocar a seleção atualiza todas as opções; remover libera a opção novamente. Seleção duplicada recebida por evento é revertida imediatamente com aviso para editar a quantidade existente. Quantidades, filtro de estoque e validação final do domínio permanecem.

Aceite: selecionar A na primeira linha e conferir A desabilitado nas outras; trocar A por C e conferir A disponível; remover uma linha e conferir liberação; adicionar até esgotar opções sem repetir; salvar segue a validação de integridade existente. Cobertura em tests/formula-choices.test.cjs (seleção/troca/remoção/reversão e estoque). 92 testes passam; sintaxe JS aprovada. QA visual pendente. Não há nova regra comercial ou cálculo: correção preventiva de uma duplicidade já rejeitada pelo domínio.

Impacto Flutter/API/banco: na etapa de telas, derivar opções disponíveis dos IDs selecionados no ViewModel e atualizar ao adicionar/trocar/remover; manter validação de unicidade no caso de uso/API e futura restrição composta (revisão da fórmula, ingrediente). Não remover opção atual ao reconstruir formulário. Sem novo campo, DDL ou Dart nesta entrega. Próximo cenário: demonstrar duas linhas e troca/remoção para P&D; não há pendência funcional para este bloqueio.


## 22/10/2026 — Recebimentos e fornecedores v22

v22: código primeiro no recebimento de embalagem; nomenclatura/apresentação automáticas; compra/custo nos lotes/saldos; CNPJ obrigatório com formato/DV/unicidade; IE opcional e endereço separado. 98 testes aprovados. [Contrato e limites](decisoes/2026-10-22-recebimentos-precos-fornecedores.md).


## 22/10/2026 — v23 apresentação integrada

RN-DEMO-002: um pedido de 100 kg/R$1.100, 20 baldes/2 caixas, 2 fornecedores, recebimentos, OP, ficha, lote aprovado, despacho e duas parcelas de R$550 (uma paga). 100 testes aprovados; chave local nova preserva a anterior e o modo vazio. Contrato, aceite, migração e impacto Flutter em [decisão v23](decisoes/2026-10-22-demonstracao-integrada.md). Guia atualizado; QA visual pendente. Sem mudanças Dart/SQL/backend. E1/E2/E3 continuam não iniciadas.


## 22/10/2026 — v24 quatro cenários

RN-DEMO-002 corrigida por solicitação de Edgar: quatro pedidos em rascunho, análise, produção parcial e despacho; duas OPs iniciais; guia completo com links e ações ponta a ponta. [Contrato, aceite e impacto Flutter](decisoes/2026-10-22-quatro-cenarios-apresentacao.md). 102 testes passam, inclusive concluir os quatro em sequência, sem faltar estoque. Nova chave local preserva bases antigas. QA visual pendente; E1/E2/E3 e Dart/SQL/backend sem execução.


## 22/10/2026 — v25 catálogo e acesso à ficha

RN-DEMO-002 ampliada: 12 ingredientes, 5 produtos, 4 embalagens, 4 fornecedores, 3 clientes, 18 lotes; quatro pedidos/duas OPs e guia preservados. RN-FT-004: Visualizar ficha técnica como ação primária no início do modal, prévia da revisão salva. [Contrato e impacto Flutter](decisoes/2026-10-22-catalogo-ampliado-ficha-acesso.md). 104 testes aprovados; chave local nova preserva anteriores. QA visual pendente. Dart/SQL/backend/E1/E2/E3 sem execução.


## 23/10/2026 - v26 jornadas Realtech e Qualidade
RN-DEMO-003 e RN-QUA-006: 13 pedidos/amostras, 13 produtos e 24 ingredientes; estados operacionais e de bloqueio, catálogo RealMix/RealMax sintético, lotes com busca/filtro e fichas recolhíveis. Botão do lote resolve produtoId; ficha atual do produto, sem snapshot histórico da emissão. Chave v26 preserva bases anteriores. [Contrato, aceite, testes e impacto](decisoes/2026-10-23-jornadas-realtech-qualidade.md). Flutter/API/SQL não alterados; QA visual pendente por bloqueio de file://.


## 23/10/2026 - v27 cadastros e códigos
RN-CAD-001/002/003: grupo Cadastros no menu e Central com seis abas sobre as mesmas entidades. Código GG-SNNN, sequência por subgrupo, prefixo selecionado e sufixo automático. Busca global normaliza formato e respeita perfis/carteira. Representantes separado de usuários; produtos acabados reutilizam produtos. Migração local aditiva, IDs/referências anteriores preservados, classificações dos exemplos a revisar. [Contrato, aceite, pendências e impacto](decisoes/2026-10-23-cadastros-codigos-centralizados.md). Flutter/API/SQL não implementados; classificação e reclassificação de base real dependem da empresa.


## 23/10/2026 - v28 seletores pesquisáveis
RN-CAD-002: sequência inicial 001 confirmada por Edgar. RN-UX-004: seletores pesquisáveis por código/nome nos pedidos, recebimentos e P&D; componente compartilhado preserva IDs, filtros, eventos e cálculos. Campo pesquisável não integra dados do formulário; quantidades lidas por tipo/nome para evitar conflito. [Contrato, aceite e impacto](decisoes/2026-10-23-seletores-pesquisaveis.md). Flutter/API/SQL sem alterações. QA visual pendente; interação testada em DOM simulado.


23/10/2026 — Ajuste visual solicitado por Edgar: grupo Cadastros posicionado imediatamente abaixo de Pesquisa e desenvolvimento no menu lateral. Rotas, permissões e dados preservados. Verificação de ordem e sintaxe; sem nova regra de domínio ou impacto Flutter/API/banco.
