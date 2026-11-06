> **Atualização vigente v30 — 06/11/2026:** Novo usuário exclusivo do Administrador; relatórios mensais em cards com detalhes/CSV; Central e cadastros separados preservados na mesma fonte. Resumo de implantação em Sistema/Docs/RESUMO_TECNICO_IMPLANTACAO_V1.md. Flutter/API/DDL sem alteração nesta rodada.

> **Atualização v29 — 06/11/2026:** múltiplos perfis implementados no protótipo. Como Administrador, abra Usuários > Editar perfis. Mesmas contas/dados, união de acessos, auditoria e proteção do último admin. 129 testes aprovados. Flutter/API não alterados. Documentação e código atualizados na pasta; ZIP anterior é histórico.

# Versão vigente v28 - seletores pesquisáveis

Sequência inicial 001 confirmada. Nos pedidos, recebimentos e P&D, digite código/nome nos seletores de cadastro; use setas/Enter ou clique para escolher. Valores continuam IDs e filtros existentes são preservados. Novo arquivo obrigatório na distribuição: searchable-selects.js. Recarregue o protótipo. [Contrato](docs/decisoes/2026-10-23-seletores-pesquisaveis.md). Descrições abaixo são históricas.

# Versão vigente v27 - cadastros e códigos

Recarregue para comparar Cadastros no menu e Central de cadastros com seis abas sobre a mesma base. Clientes, fornecedores, representantes, matérias-primas, embalagens e produtos acabados. Código GG-SNNN, sequência automática por subgrupo e busca global no cabeçalho. IDs, referências antigas e jornadas preservados; códigos demonstrativos migrados marcados para revisão. Novo arquivo estático obrigatório: registrations.js. [Contrato](docs/decisoes/2026-10-23-cadastros-codigos-centralizados.md). Descrições abaixo são históricas.

# Versão vigente v26 - jornadas Realtech e Qualidade

Ative Dados de demonstração e recarregue: 13 pedidos/amostras, 13 produtos e 24 ingredientes. RealMix/RealMax com receitas e preços fictícios; estados operacionais e de bloqueio. Qualidade com lotes primeiro, busca, filtro e fichas recolhíveis por produto. Ficha do lote corrigida. 107 testes aprovados. Bases anteriores preservadas. [Contrato](docs/decisoes/2026-10-23-jornadas-realtech-qualidade.md). Descrições abaixo são históricas.

# Versão vigente v25 — catálogo ampliado e acesso à ficha

12 ingredientes, 5 produtos, 4 embalagens, 4 fornecedores, 3 clientes e 18 lotes; quatro cenários mantidos. Ative Dados de demonstração e recarregue para a base nova, preservando anteriores. Visualizar ficha técnica destacado no início do modal. [Contrato](docs/decisoes/2026-10-22-catalogo-ampliado-ficha-acesso.md). 104 testes aprovados.

# Versão vigente v24 — quatro cenários de apresentação

Ative Dados de demonstração e recarregue. Quatro pedidos, duas OPs, produção parcial, qualidade pendente, financeiro e despacho; Guia com links e passos até entrega e pagamento. 102 testes aprovados. Bases antigas preservadas. [Roteiro](docs/decisoes/2026-10-22-quatro-cenarios-apresentacao.md). Descrições anteriores são históricas.

# Versão vigente v23 — apresentação integrada

Ative Dados de demonstração no login. Um único pedido de 100 kg/R$1.100 conecta os módulos; consulte o Guia. Nova base local preserva dados das apresentações anteriores e modo sem histórico. [Roteiro e dados](docs/decisoes/2026-10-22-demonstracao-integrada.md). 100 testes aprovados. Instruções antigas de oito cenários abaixo são histórico.

# Versão vigente v22 — 22/10/2026

Recebimento de embalagem por código, colunas compra/custo e fornecedor com CNPJ obrigatório validado, IE e endereço separados. [Contrato](docs/decisoes/2026-10-22-recebimentos-precos-fornecedores.md). 98 testes aprovados. Versões seguintes são histórico.

# Versão vigente v21 — 22/10/2026

Qualidade > Fichas técnicas dos produtos > Gerenciar ficha técnica. Pré-preenchimento do P&D, percentuais públicos editáveis, revisões e prévia para imprimir. Salvar antes de aprovar. [Contrato](docs/decisoes/2026-10-22-ficha-tecnica-qualidade.md). Incluir `technical-sheets.js` na distribuição estática. Flutter documentado, ainda não implementado.

# Versão vigente: v20 — 19/10/2026

Categorias de rotulagem compartilhadas e gerenciáveis em Grupos de ingredientes. [Contrato](docs/decisoes/2026-10-19-categorias-rotulagem-fornecedores.md). 85 testes aprovados. Versões abaixo são históricas.

# Versão vigente: v19.1 — 19/10/2026

Composição com custos unitários/produção e totais por coluna. [Contrato](docs/decisoes/2026-10-19-composicao-custos-totais.md). 79 testes aprovados. Versões abaixo são históricas.

# Versão vigente: v19 — 19/10/2026

Embalagem e orçamento separados, visão geral do produto e ajuda dos cálculos. [Contrato](docs/decisoes/2026-10-19-orcamento-calculos.md). 78 testes aprovados. Versões anteriores abaixo são histórico.

# Atualização vigente: v18 — 15/10/2026

Recebimentos, grupos, fornecedores e estoque de embalagens. [Contrato e roteiro](docs/decisoes/2026-10-15-pd-recebimentos-embalagens.md). Usar `node --test tests/*.test.cjs`. A descrição v17 abaixo é histórica.

# Protótipo interativo REALTECH

Versão atual **v17 de 13/10/2026**, esquema local 12: lote/validade da etiqueta são preservados; validade MMM/AAAA e referência de laudo oculta na inspeção. [Decisão](docs/decisoes/2026-10-13-etiquetas-datas-qualidade.md). Verificação completa: `node --test tests/domain.test.cjs tests/pd.test.cjs tests/quality.test.cjs tests/search.test.cjs tests/suppliers.test.cjs tests/labels.test.cjs` (68 aprovados nesta entrega).

Para a visão geral do projeto, o vocabulário comum e a lista de divergências entre protótipo, Flutter e SQL, consulte [`../REFERENCIA_PROJETO.md`](../REFERENCIA_PROJETO.md).

> Este protótipo é a referência navegável para descoberta e homologação. A tradução formal das regras está em [`docs/`](docs/README.md); mudanças funcionais devem atualizar código, regra, teste e histórico juntos.

Os registros de decisões foram organizados em [`docs/decisoes/`](docs/decisoes/README.md), com índice cronológico e por área.

Preserva o estilo visual original e conecta os módulos com estado local. **Somente demonstração com dados sintéticos.** Não publicar documentos de negócio, banco, Flutter ou credenciais reais junto aos arquivos estáticos.

## Abrir localmente

Na pasta `Sistema/Prototipo`, execute:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8765`. Também é possível abrir `index.html`, mas a persistência em `file://` depende do navegador. Use servidor local para testar persistência de forma previsível.

## Perfis

Os três atalhos do login preenchem usuário e senha, mas o usuário ainda confirma “Entrar”.

No login, a flag **Dados de demonstração** escolhe entre dois ambientes locais independentes:

- ligada: abre os cenários, cadastros e movimentações sintéticos;
- desligada: abre todas as telas sem pedidos ou movimentações históricas, mantendo cadastros-base sintéticos para criar e percorrer um novo fluxo.

Alternar a flag não apaga nem mistura os registros do outro modo. A escolha fica lembrada no navegador.

| Perfil             | Usuário    | Senha pública de demonstração |
| ------------------ | ---------- | ----------------------------- |
| Administrador      | admin      | admin123                      |
| Comercial          | vendedor   | vend123                       |
| Financeiro         | financeiro | fin123                        |
| Produção           | producao   | prod123                       |
| Qualidade          | qualidade  | qual123                       |
| Fiscal / Expedição | fiscal     | fisc123                       |
| P&D                | quimica    | pd123                         |
| Estoque            | estoque    | esto123                       |
| Diretor            | diretor    | dir123                        |

Essas credenciais não protegem o protótipo. Todos os dados podem ser inspecionados no navegador. Não reutilize as senhas no sistema oficial.

## Percurso de demonstração

Use o **Guia de demonstração** dentro do app. Há oito pedidos iniciais, da análise financeira ao despacho com parcela aberta. O Guia apresenta objetivo e etapa atual de cada cenário. Para um teste novo:

1. Comercial cria pedido AlimNorte com 20 UN de Tempero 5 kg e 5 UN de Realçador 20 kg, adicionando parcelas de 14 e 20 dias. O valor é dividido automaticamente e a criação não antecipa comissão.
2. Envia ao Financeiro; nesse momento a edição já fica bloqueada. Troca perfil e registra análise.
3. Comercial aprova; edição fica bloqueada.
4. Administrador ou Produção gera duas OPs, gera/consulta os Documentos da OP, define quantidades preliminares de etiquetas, inicia e aponta cada produção.
5. Qualidade aprova todos os lotes finais.
6. Administrador ou Fiscal inicia o faturamento parcelado e registra frete, tomador e despacho sem aguardar os pagamentos.
7. Financeiro baixa cada parcela; o pedido permanece “Em faturamento” até todas estarem pagas.
8. Confirma a entrega com data e recebedor, mesmo com parcela aberta.

Produção parcial cria um lote por apontamento. Lotes reprovados bloqueiam o pedido. Não há faturamento parcial ou retrabalho implementado.

## Verificação automatizada

Sem instalação de dependências:

```powershell
node --test tests/domain.test.cjs
node --check domain.js
node --check script.js
node --check views.js
node --check interactions.js
```

Os testes cobrem regras do domínio. Não equivalem aos 16 critérios integrais de homologação dos documentos. Veja `VALIDACAO.md` para a cobertura real e `REFERENCIA_FLUTTER.md` para a tradução.

## Preparação para publicar — ainda não executada

Hospedar os arquivos estáticos abaixo, mantendo a estrutura de pastas:

- `index.html`
- `styles.css`
- `flows.css`
- `domain.js`
- `script.js`
- `views.js`
- `interactions.js`
- `assets/allergen-warning.png`
- `assets/logo-horizontal.png`
- `assets/label-logo.png`, `assets/label-allergen.png` e `assets/label-condensed-bold.ttf` (ativos utilizados pelos modelos oficiais).

Não é necessário build. Rotas usam hash e não exigem regra de rewrite. Não existem chamadas externas. Definir hospedagem/URL e proteção de acesso com o usuário antes da publicação. Se o público precisar compartilhar pedidos entre computadores, este pacote estático não atende: é preciso ambiente de homologação com backend.

Cada navegador recebe uma cópia independente. “Trocar perfil” preserva os dados; “Reiniciar demonstração”, disponível no guia para Administrador, repõe os oito cenários iniciais após confirmação. Limpar dados do navegador ou trocar de origem também separa/remove o armazenamento.

## P&D na v14 — 05/10/2026

Use P&D · Embalagens para cadastrar tipo, capacidade (kg/L) e custo unitário. Novo produto e Editar fórmula oferecem orçamento com a composição em edição e embalagem escolhida. Salvar atualiza o rascunho; a versão incremental só nasce ao ativar. Para litros, informe volume e peso líquido kg manualmente. A escolha não soma massa à fórmula. Verificação adicional: `node --test tests/domain.test.cjs tests/pd.test.cjs tests/search.test.cjs`.

## v15 — reunião de 05/10/2026
Ao criar pedido, escolha produto e kg a produzir (base 1 kg). Para repetir o ciclo comercial do guia, use 100 kg de cada produto: R$ 2.300,00 e 200 kg. Históricos em UN permanecem em UN. Na OP, Modificar batidas antes do início ajusta a divisão. 50 kg é limite demonstrativo editável. Fórmula soma colunas e relaciona etiquetas sem dimensões; linhas abrem detalhes também pelo teclado.

## 09/10/2026 — Fornecedores e login
Instruções de acesso, perfis e escolha de dados ficam no botão de ajuda do login. Fornecedores permite cadastrar/editar/inativar; somente ativos aparecem em Estoque → Receber matéria-prima. Testes adicionais: `node --test tests/suppliers.test.cjs`.
