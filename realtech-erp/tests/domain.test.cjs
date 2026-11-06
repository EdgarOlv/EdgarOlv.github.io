const test = require('node:test')
const assert = require('node:assert/strict')
const D = require('../domain.js')
function harness() {
  let s = D.seed()
  return {
    get s() {
      return s
    },
    run(a, p = {}, who = 'admin') {
      const r = D.execute(s, D.get(s.usuarios, who), a, p)
      s = r.state
      return r.id
    },
    set(fn) {
      fn(s)
    }
  }
}
function create(
  h,
  client = 'c1',
  items = [
    { produtoId: 'p1', quantidade: 20 },
    { produtoId: 'p2', quantidade: 5 }
  ]
) {
  return h.run('saveOrder', {
    clienteId: client,
    itens: items,
    prazoEntrega: D.day(15),
    condicoesPagamentoDias: [14, 20],
    condicoesComerciais: '30/60 dias'
  })
}
test('permite salvar pedido com parcelas sem condições comerciais adicionais', () => {
  const h = harness()
  const id = h.run('saveOrder', {
    clienteId: 'c1',
    itens: [{ produtoId: 'p1', quantidade: 20 }],
    prazoEntrega: D.day(15),
    condicoesPagamentoDias: [30, 60]
  })

  const order = D.get(h.s.pedidos, id)
  assert.equal(order.condicoesComerciais, '')
  assert.deepEqual(order.condicoesPagamentoDias, [30, 60])
})
test('amostra percorre Qualidade sem aprovação comercial ou análise financeira', () => {
  const h = harness()
  const id = h.run(
    'saveOrder',
    {
      tipo: 'amostra',
      clienteId: 'c1',
      itens: [{ produtoId: 'p1', quantidade: 1 }],
      prazoEntrega: D.day(15)
    },
    'qualidade'
  )
  let order = D.get(h.s.pedidos, id)
  assert.equal(order.tipo, 'amostra')
  assert.equal(order.status, 'amostra')
  assert.equal(order.statusAnalise, 'naoAplicavel')
  assert.equal(D.stage(h.s, order), 'Aguardando produção')
  assert.ok(D.profiles.qualidade.modules.includes('amostras'))
  assert.ok(D.profiles.administrador.modules.includes('amostras'))
  assert.ok(D.profiles.pd.modules.includes('amostras'))
  assert.throws(
    () => h.run('submitOrder', { id }, 'vendedor'),
    /Somente rascunhos/
  )
  assert.throws(() => h.run('createOps', { id }, 'producao'), /perfil/)

  h.run('createOps', { id }, 'qualidade')
  const op = h.s.ordens.find(item => item.pedidoId === id)
  h.run('issueSheet', { id: op.id }, 'qualidade')
  h.run('startOp', { id: op.id }, 'qualidade')
  h.run(
    'reportProduction',
    {
      id: op.id,
      quantidade: 1,
      perdasKg: 0,
      sobrasKg: 0,
      validade: D.day(180),
      consumos: D.suggestConsumption(h.s, op, op.pesoKg)
    },
    'qualidade'
  )
  order = D.get(h.s.pedidos, id)
  assert.equal(D.stage(h.s, order), 'Aguardando qualidade')
  inspectAll(h)
  assert.equal(D.stage(h.s, order), 'Pronta para despacho')
  h.run('dispatch', dispatchData(id), 'qualidade')
  order = D.get(h.s.pedidos, id)
  assert.equal(D.stage(h.s, order), 'Despachada')
  assert.equal(order.aprovacao, null)
  assert.equal(order.faturamento, undefined)
})
function approve(h, id) {
  h.run('submitOrder', { id })
  h.run('analyze', { id, decisao: 'liberado' }, 'financeiro')
  h.run('approveOrder', { id }, 'vendedor')
}
function ready(h, id) {
  approve(h, id)
  h.run('createOps', { id }, 'producao')
  for (const op of h.s.ordens) {
    h.run('issueSheet', { id: op.id }, 'producao')
    h.run('startOp', { id: op.id }, 'producao')
  }
}
function report(h, id, q, loss = 0, surplus = 0) {
  const op = D.get(h.s.ordens, id)
  h.run(
    'reportProduction',
    {
      id,
      quantidade: q,
      perdasKg: loss,
      sobrasKg: surplus,
      observacoes: 'Apontamento teste',
      validade: D.day(180),
      consumos: D.suggestConsumption(h.s, op, q * op.pesoKg + loss + surplus)
    },
    'producao'
  )
}
function inspectAll(h) {
  for (const l of h.s.lotes.filter(
    l => l.tipo === 'produto' && l.status === 'pendente'
  ))
    h.run('inspect', { id: l.id, decisao: 'aprovado' }, 'qualidade')
}
function dispatchData(id) {
  return {
    id,
    transportadora: 'Transportadora teste',
    valor: 150,
    rastreamento: 'TESTE123',
    comprovante: 'COMP-DEMO',
    tomadorFrete: 'destinatario',
    dataSaida: D.today(),
    prazo: D.day(3)
  }
}
test('mantém cadastro de ingrediente e protege exclusão quando está em uso', () => {
  const h = harness()
  const id = h.run(
    'saveIngredient',
    {
      codigo: 'ING-TESTE',
      nome: 'Antioxidante de demonstração',
      ins: '300',
      categoria: 'Antioxidante'
    },
    'estoque'
  )

  assert.deepEqual(
    (({ codigo, nome, ins, categoria }) => ({ codigo, nome, ins, categoria }))(
      D.get(h.s.ingredientes, id)
    ),
    {
      codigo: 'ING-TESTE',
      nome: 'Antioxidante de demonstração',
      ins: '300',
      categoria: 'Antioxidantes'
    }
  )

  h.run(
    'saveIngredient',
    {
      id,
      codigo: 'ING-TESTE',
      nome: 'Antioxidante atualizado',
      ins: '',
      categoria: 'Antioxidante'
    },
    'quimica'
  )
  assert.equal(D.get(h.s.ingredientes, id).nome, 'Antioxidante atualizado')

  h.run('deleteIngredient', { id }, 'estoque')
  assert.equal(
    h.s.ingredientes.some(i => i.id === id),
    false
  )
  assert.throws(
    () => h.run('deleteIngredient', { id: 'i1' }, 'estoque'),
    /vinculado a uma fórmula/
  )
})

test('Declaração ordena bases e grupos por quantidade e restringe percentuais', () => {
  const h = harness()
  const formula = D.get(h.s.formulas, 'f1v2')
  assert.equal(
    D.ingredientDeclaration(h.s, formula, ['i1', 'i2', 'i3', 'i4']),
    'Sal refinado não iodado (80%), Acidulantes (INS 330), Realçadores de sabor (INS 621 e Extrato de levedura)'
  )

  const nitriteId = h.run(
    'saveIngredient',
    {
      codigo: 'ING-250',
      nome: 'Nitrito de sódio',
      ins: '250',
      categoriaRotulagem: 'Conservadores',
      grupoPadronizacao: '01',
      exibePercentualRotulo: true
    },
    'quimica'
  )
  assert.equal(D.get(h.s.ingredientes, nitriteId).exibePercentualRotulo, true)
  assert.throws(
    () =>
      h.run(
        'saveIngredient',
        {
          codigo: 'ING-330-PCT',
          nome: 'Ácido cítrico com percentual',
          ins: '330',
          categoriaRotulagem: 'Acidulantes',
          grupoPadronizacao: '01',
          exibePercentualRotulo: true
        },
        'quimica'
      ),
    /Percentual na etiqueta é permitido somente/
  )
})

test('Especiarias só são identificadas acima de 25% e aromatizantes nunca abrem a composição', () => {
  const h = harness()
  const garlicId = h.run(
    'saveIngredient',
    {
      codigo: 'ESP-ALHO',
      nome: 'Alho em pó',
      categoriaRotulagem: 'Especiarias',
      grupoPadronizacao: '01'
    },
    'quimica'
  )
  const tomatoId = h.run(
    'saveIngredient',
    {
      codigo: 'ESP-TOMATE',
      nome: 'Tomate em pó',
      categoriaRotulagem: 'Especiarias',
      grupoPadronizacao: '01'
    },
    'quimica'
  )
  const aromaId = h.run(
    'saveIngredient',
    {
      codigo: 'ARO-CARNE',
      nome: 'Aroma de carne',
      categoriaRotulagem: 'Aromatizantes',
      grupoPadronizacao: '01'
    },
    'quimica'
  )
  const selected = [garlicId, tomatoId, aromaId]

  assert.equal(
    D.ingredientDeclaration(
      h.s,
      {
        rendimento: 100,
        itens: [
          { ingredienteId: aromaId, quantidade: 30 },
          { ingredienteId: garlicId, quantidade: 15 },
          { ingredienteId: tomatoId, quantidade: 10 }
        ]
      },
      selected
    ),
    'Aromatizantes, Especiarias'
  )

  assert.equal(
    D.ingredientDeclaration(
      h.s,
      {
        rendimento: 100,
        itens: [
          { ingredienteId: aromaId, quantidade: 30 },
          { ingredienteId: garlicId, quantidade: 15 },
          { ingredienteId: tomatoId, quantidade: 11 }
        ]
      },
      selected
    ),
    'Aromatizantes, Especiarias (Alho em pó, Tomate em pó)'
  )
})

test('cria produto com composição informada a partir dos ingredientes disponíveis', () => {
  const h = harness()
  const id = h.run(
    'createProduct',
    {
      sourceProductId: 'p1',
      codigo: 'PROD-TESTE',
      nome: 'Produto teste',
      categoria: 'Teste',
      formulaCodigo: 'FORM-TESTE',
      formulaNome: 'Fórmula teste',
      rendimento: 100,
      itens: [
        { ingredienteId: 'i1', quantidade: 25 },
        { ingredienteId: 'i3', quantidade: 75 }
      ],
      observacoes: 'Composição demonstrativa.'
    },
    'quimica'
  )
  const product = D.get(h.s.produtos, id)
  const formula = D.get(h.s.formulas, product.formulaId)
  assert.deepEqual(formula.itens, [
    { ingredienteId: 'i1', quantidade: 25 },
    { ingredienteId: 'i3', quantidade: 75 }
  ])
})
test('Fluxo completo com dois itens, perfis, produção parcial, perdas, sobras, faturamento e despacho', () => {
  const h = harness(),
    id = create(h)
  assert.equal(D.orderTotal(h.s.pedidos[0]), 230000)
  assert.equal(D.commission(h.s.pedidos[0]), 10900)
  ready(h, id)
  assert.equal(h.s.ordens.length, 2)
  const [a, b] = h.s.ordens
  assert.equal(
    D.requirements(a, 100).reduce((n, r) => n + r.quantidade, 0),
    100
  )
  report(h, a.id, 10, 1, 1)
  assert.equal(D.get(h.s.ordens, a.id).status, 'emProducao')
  assert.throws(() => h.run('bill', { id, referencia: 'FAT' }), /bloqueado/)
  report(h, a.id, 10)
  report(h, b.id, 5)
  assert.throws(() => h.run('bill', { id, referencia: 'FAT' }), /Qualidade/)
  inspectAll(h)
  assert.deepEqual(D.billingIssues(h.s, h.s.pedidos[0]), [])
  h.run('bill', { id, referencia: 'FAT-001' }, 'fiscal')
  h.run('dispatch', dispatchData(id), 'fiscal')
  assert.equal(D.stage(h.s, h.s.pedidos[0]), 'Em faturamento · Despachado')
  h.run(
    'confirmDelivery',
    { id, dataEntrega: D.today(), recebidoPor: 'Cliente teste' },
    'fiscal'
  )
  assert.equal(D.stage(h.s, h.s.pedidos[0]), 'Entregue · Em faturamento')
  assert.ok(
    h.s.lotes.filter(l => l.tipo === 'produto').every(l => l.saldo === 0)
  )
  assert.equal(D.get(h.s.ordens, a.id).sobrasKg, 1)
  assert.equal(D.get(h.s.ordens, a.id).perdasKg, 1)
  const recebivel = h.s.recebiveis[0]
  assert.equal(recebivel.status, 'aberto')
  h.run(
    'registerReceipt',
    { id: recebivel.id, recebidoEm: D.today(), referencia: 'PIX-DEMO' },
    'financeiro'
  )
  assert.equal(
    h.s.recebiveis.reduce((sum, r) => sum + r.comissaoCentavos, 0),
    10900
  )
  assert.equal(h.s.recebiveis[0].status, 'pago')
  assert.ok(h.s.auditoria.some(a => a.perfil === 'financeiro'))
  assert.ok(h.s.auditoria.some(a => a.perfil === 'qualidade'))
  const consumed = D.get(h.s.ordens, a.id)
    .apontamentos.flatMap(a => a.consumos)
    .filter(c => c.ingredienteId === 'i1')
  assert.ok(new Set(consumed.map(c => c.loteId)).size > 1)
  const materialInput = h.s.movimentacoes
    .filter(m => m.tipo === 'consumo')
    .reduce((n, m) => n - m.quantidade, 0)
  assert.ok(Math.abs(materialInput - 202) < 0.001)
})
test('Simulação de preço considera custo primário, encargos fixos e margem de venda', () => {
  const h = harness()
  const p = D.get(h.s.produtos, 'p1')
  const sim = D.priceSimulation(h.s, p, 60)

  assert.equal(sim.margemPercentual, 60)
  assert.ok(sim.custoPrimarioCentavos > 0)
  assert.ok(sim.custoFixosCentavos > 0)
  assert.ok(sim.precoCentavos > sim.custoPrimarioCentavos)
  assert.ok(sim.custoFinalCentavos >= sim.custoPrimarioCentavos)
})

test('Precificação usa markup sobre custo e gross-up sobre encargos da venda', () => {
  const h = harness()
  const p = D.get(h.s.produtos, 'p1')
  p.pesoKg = 1
  p.embalagemCentavos = 0
  p.precificacao = {
    margemPercentual: 60,
    embalagemCentavosKg: 103.654,
    financeiroCentavosKg: 125,
    maoDeObraCentavosKg: 75,
    encargosFixos: [
      { nome: 'Nota fiscal', percentual: 10.5 },
      { nome: 'Comissão técnica', percentual: 5 },
      { nome: 'Comissão comercial', percentual: 5 },
      { nome: 'Comissão extra cliente', percentual: 0 }
    ]
  }
  const sim = D.priceSimulation(h.s, p, 60)

  assert.equal(sim.custoPrimarioCentavos, 849)
  assert.equal(sim.valorLucroCentavos, 509)
  assert.equal(sim.baseComLucroCentavos, 1358)
  assert.equal(sim.encargosPercentual, 20.5)
  assert.equal(sim.precoKgCentavos, 1709)
  assert.equal(sim.precoApresentacoes[1].precoCentavos, 855)
})

test('Parâmetros globais de precificação são usados pelos produtos', () => {
  const h = harness()
  h.run(
    'savePricingSettings',
    {
      margemPadrao: 50,
      cenariosLucratividade: [25, 50, 75],
      financeiroCentavosKg: 2,
      maoDeObraCentavosKg: 3,
      outrosCustosCentavosKg: 0,
      encargosFixos: [
        { nome: 'Nota fiscal', percentual: 10 },
        { nome: 'Comissão técnica', percentual: 5 },
        { nome: 'Comissão comercial', percentual: 0 },
        { nome: 'Comissão extra cliente', percentual: 0 }
      ]
    },
    'quimica'
  )
  const p = D.get(h.s.produtos, 'p1')
  delete p.precificacao.margemPercentual
  const sim = D.priceSimulation(h.s, p)
  assert.equal(sim.margemPercentual, 50)
  assert.equal(sim.encargosPercentual, 15)
  assert.deepEqual(
    D.priceScenarios(h.s, p).map(row => row.margem),
    [25, 50, 75]
  )
})

test('Produto salva parâmetros próprios sem alterar os padrões globais', () => {
  const h = harness()
  const globalBefore = D.clone(h.s.configuracoes.precificacao)
  h.run(
    'releasePrice',
    {
      id: 'p1',
      margem: 42,
      embalagemCentavosKg: 1.2345,
      financeiroCentavosKg: 2.5,
      maoDeObraCentavosKg: 3.75,
      outrosCustosCentavosKg: 0.25,
      encargosFixos: [
        { nome: 'Nota fiscal', percentual: 9 },
        { nome: 'Comissão técnica', percentual: 4 },
        { nome: 'Comissão comercial', percentual: 3 },
        { nome: 'Comissão extra cliente', percentual: 1 }
      ]
    },
    'quimica'
  )
  const p = D.get(h.s.produtos, 'p1')
  const profile = D.pricingProfile(h.s, p)
  assert.equal(profile.financeiroCentavosKg, 250)
  assert.equal(profile.maoDeObraCentavosKg, 375)
  assert.equal(profile.outrosCustosCentavosKg, 25)
  assert.equal(
    profile.encargosFixos.reduce((sum, item) => sum + item.percentual, 0),
    17
  )
  assert.deepEqual(h.s.configuracoes.precificacao, globalBefore)
})

test('Nova versão aceita lista dinâmica e quantidades com cinco casas decimais', () => {
  const h = harness()
  h.run(
    'createVersion',
    {
      id: 'f1v2',
      rendimento: 100,
      itens: [
        { ingredienteId: 'i1', quantidade: 0.12345 },
        { ingredienteId: 'i2', quantidade: 99.87655 }
      ],
      justificativa: 'Ajuste fino e remoção de ingredientes'
    },
    'quimica'
  )
  const version = h.s.formulas.at(-1)
  assert.deepEqual(version.itens, [
    { ingredienteId: 'i1', quantidade: 0.12345 },
    { ingredienteId: 'i2', quantidade: 99.87655 }
  ])
  assert.throws(
    () =>
      h.run(
        'createVersion',
        {
          id: 'f1v2',
          rendimento: 100,
          itens: [{ ingredienteId: 'i1', quantidade: 99.5 }],
          justificativa: 'Total incorreto'
        },
        'quimica'
      ),
    /soma dos ingredientes é 99\.50000 kg.*Restam|Ajuste 0\.50000 kg/
  )
})

test('Produto monta Contém por categoria e INS, salva validade e congela os dados na OP', () => {
  const h = harness()
  h.run(
    'saveProduct',
    {
      id: 'p1',
      validade: '18 meses',
      grupoPadronizacao: '03',
      contemItens: ['i1', 'i4'],
      contem: '',
      descricaoProduto: 'Condimento para teste',
      alergenicosAtivo: true,
      alergenicosTexto: 'Contém derivados de soja.',
      naoContemGluten: true,
      modoUso: 'Usar 1% sobre a massa.',
      conservacao: 'Manter em local seco.'
    },
    'quimica'
  )
  const product = D.get(h.s.produtos, 'p1')
  assert.equal(product.validade, '18 meses')
  assert.equal(product.grupoPadronizacao, '03')
  assert.equal(
    product.contem,
    'Acidulantes (INS 330), Realçadores de sabor (Extrato de levedura)'
  )

  const orderId = create(h, 'c1', [{ produtoId: 'p1', quantidade: 20 }])
  approve(h, orderId)
  h.run('createOps', { id: orderId }, 'producao')
  const op = h.s.ordens[0]
  assert.equal(op.validade, '18 meses')
  assert.equal(op.grupoPadronizacao, '03')
  assert.equal(op.contem, product.contem)
  assert.equal(op.alergenicosTexto, 'Contém derivados de soja.')
  assert.equal(op.naoContemGluten, true)
  assert.equal(op.modoUso, 'Usar 1% sobre a massa.')
  assert.equal(op.conservacao, 'Manter em local seco.')
  assert.deepEqual(op.etiquetas, [
    { etiquetaId: 'etq1', quantidade: 1 },
    { etiquetaId: 'etq2', quantidade: 2 }
  ])
  assert.throws(
    () =>
      h.run(
        'saveProduct',
        {
          id: 'p1',
          validade: '12 meses',
          contemItens: ['ingrediente-fora-da-formula'],
          contem: ''
        },
        'quimica'
      ),
    /só pode usar ingredientes da fórmula atual/
  )
})

test('Produto pode ser criado por cópia e preço aprovado gera snapshot', () => {
  const h = harness()
  const id = h.run(
    'createProduct',
    {
      sourceProductId: 'p1',
      codigo: 'PROD-COPIA',
      nome: 'Produto copiado',
      categoria: 'Testes',
      formulaCodigo: 'FORM-COPIA',
      formulaNome: 'Fórmula copiada'
    },
    'quimica'
  )
  const product = D.get(h.s.produtos, id)
  assert.equal(product.precoLiberado, false)
  assert.notEqual(product.formulaId, 'f1v2')
  assert.equal(
    D.get(h.s.formulas, product.formulaId).status,
    'emDesenvolvimento'
  )

  h.run(
    'activateVersion',
    {
      id: product.formulaId,
      justificativa: 'Validação da fórmula copiada'
    },
    'quimica'
  )
  h.run(
    'releasePrice',
    {
      id,
      margem: 60,
      financeiroCentavosKg: 125,
      maoDeObraCentavosKg: 75,
      outrosCustosCentavosKg: 0,
      embalagemCentavosKg: 100,
      encargosFixos: [
        { nome: 'Nota fiscal', percentual: 10.5 },
        { nome: 'Comissão técnica', percentual: 5 },
        { nome: 'Comissão comercial', percentual: 5 },
        { nome: 'Comissão extra cliente', percentual: 0 }
      ],
      motivoAjuste: ''
    },
    'quimica'
  )
  const approved = D.get(h.s.produtos, id)
  assert.equal(approved.precificacao.historico.length, 1)
  assert.equal(approved.precificacao.historico[0].status, 'APROVADO')
  assert.equal(
    approved.precificacao.historico[0].precoVendaKgCentavos,
    approved.precoVendaKgCentavos
  )
})

test('Pedido calcula volumes por tipo, unidades por volume e arredonda o restante', () => {
  const h = harness(),
    id = create(h)
  const order = D.get(h.s.pedidos, id)
  assert.equal(D.volumeCount(order.itens[0]), 2)
  assert.equal(D.volumeCount(order.itens[1]), 3)
  assert.equal(D.orderVolumeCount(order), 5)
  assert.equal(order.itens[0].volumeTipo, 'Pacote')
  assert.equal(order.itens[1].limiteUnidadesPorVolume, 2)
  h.set(s => (s.produtos[0].limiteUnidadesPorVolume = 9))
  assert.throws(
    () => create(h, 'c1', [{ produtoId: 'p1', quantidade: 1 }]),
    /Configuração de volume/
  )
})
test('Parcelas nascem no pedido, dividem centavos exatamente e não bloqueiam despacho', () => {
  const h = harness(),
    id = create(h, 'c1', [{ produtoId: 'p1', quantidade: 1 }])
  const order = D.get(h.s.pedidos, id),
    plan = D.installmentPlan(D.orderTotal(order), order.condicoesPagamentoDias)
  assert.deepEqual(
    plan.map(p => p.prazoDias),
    [14, 20]
  )
  assert.equal(
    plan.reduce((sum, p) => sum + p.valorCentavos, 0),
    D.orderTotal(order)
  )
  ready(h, id)
  report(h, h.s.ordens[0].id, 1)
  inspectAll(h)
  h.run('bill', { id, referencia: 'FAT-PARCELADA' })
  assert.equal(h.s.recebiveis.length, 2)
  assert.equal(h.s.pedidos[0].faturamento.status, 'emAndamento')
  h.run('dispatch', dispatchData(id))
  assert.equal(D.stage(h.s, h.s.pedidos[0]), 'Em faturamento · Despachado')
  for (const r of h.s.recebiveis)
    h.run(
      'registerReceipt',
      { id: r.id, recebidoEm: D.today(), referencia: `P-${r.parcelaNumero}` },
      'financeiro'
    )
  assert.equal(h.s.pedidos[0].faturamento.status, 'concluido')
})
test('Pedido aprovado aguarda lote e só libera geração de OP com estoque suficiente', () => {
  const h = harness(),
    id = create(h, 'c1', [{ produtoId: 'p1', quantidade: 20 }])
  approve(h, id)
  h.set(s =>
    s.lotes
      .filter(l => l.tipo === 'ingrediente' && l.ingredienteId === 'i1')
      .forEach(l => (l.saldo = 0))
  )
  const order = D.get(h.s.pedidos, id)
  assert.equal(D.orderStockAvailability(h.s, order).available, false)
  assert.equal(D.stage(h.s, order), 'Aguardando lote')
  assert.throws(
    () => h.run('createOps', { id }, 'producao'),
    /Estoque insuficiente.*Aguardando lote/
  )
  h.run(
    'receiveLot',
    {
      ingredienteId: 'i1',
      fornecedorId: 's1',
      codigo: 'REC-ESTOQUE-TESTE',
      quantidade: 100,
      fabricacao: D.today(),
      validade: D.day(90)
    },
    'estoque'
  )
  assert.equal(D.orderStockAvailability(h.s, order).available, true)
  assert.equal(D.stage(h.s, order), 'Gerar OPs')
  h.run('createOps', { id }, 'producao')
  assert.equal(h.s.ordens.length, 1)
})
test('Histórico de versões identifica a versão atual e mantém releases íntegros', () => {
  const current = D.releases.filter(release => release.current)
  assert.equal(current.length, 1)
  assert.equal(current[0].version, 'v30')
  assert.equal(
    new Set(D.releases.map(release => release.version)).size,
    D.releases.length
  )
  assert.ok(
    D.releases.every(
      release =>
        release.date &&
        release.title &&
        release.changes.length > 0 &&
        release.changes.every(
          change => change.area && change.title && change.status
        )
    )
  )
})
test('Pedido nasce no sistema, recebe prioridade e limite de produção em 7 dias', () => {
  const h = harness(),
    id = create(h)
  const order = D.get(h.s.pedidos, id)
  assert.equal(order.origem, 'sistema')
  assert.equal(D.productionDeadline(order), D.addDays(order.criadoEm, 7))
  h.set(s => (s.pedidos[0].origem = 'externo'))
  assert.throws(() => h.run('submitOrder', { id }), /Pedido externo/)
})
test('Despacho exige tomador válido e entrega só é confirmada após a saída', () => {
  const h = harness(),
    id = create(h, 'c1', [{ produtoId: 'p1', quantidade: 1 }])
  ready(h, id)
  report(h, h.s.ordens[0].id, 1)
  inspectAll(h)
  h.run('bill', { id, referencia: 'FAT' })
  assert.throws(
    () => h.run('dispatch', { ...dispatchData(id), tomadorFrete: 'terceiro' }),
    /Tomador/
  )
  h.run('dispatch', dispatchData(id))
  assert.throws(
    () =>
      h.run('confirmDelivery', {
        id,
        dataEntrega: D.day(1),
        recebidoPor: 'Cliente'
      }),
    /entre a saída e hoje/
  )
  h.run('confirmDelivery', {
    id,
    dataEntrega: D.today(),
    recebidoPor: 'Cliente'
  })
  assert.throws(
    () =>
      h.run('confirmDelivery', {
        id,
        dataEntrega: D.today(),
        recebidoPor: 'Cliente'
      }),
    /já confirmada/
  )
})
test('Autorizações são verificadas no domínio, não apenas nos botões', () => {
  const h = harness(),
    id = create(h)
  for (const [a, p, u] of [
    ['analyze', { id, decisao: 'liberado' }, 'vendedor'],
    ['approveOrder', { id }, 'financeiro'],
    ['reportProduction', {}, 'financeiro'],
    ['releasePrice', { id: 'p1', margem: 30 }, 'diretor'],
    ['dispatch', { id }, 'qualidade']
  ])
    assert.throws(() => h.run(a, p, u), /perfil/)
})
test('Cliente inativo, produto em desenvolvimento, tabela e fórmula não liberadas são recusados', () => {
  const h = harness()
  assert.throws(() => create(h, 'c3'), /inativo/)
  assert.throws(
    () => create(h, 'c1', [{ produtoId: 'p3', quantidade: 2 }]),
    /liberados/
  )
  h.set(s => (s.produtos[0].precoLiberado = false))
  assert.throws(() => create(h), /liberados/)
  h.set(s => {
    s.produtos[0].precoLiberado = true
    s.formulas[0].status = 'obsoleta'
  })
  assert.throws(() => create(h), /ativa/)
})
test('Quantidades, prazo, itens duplicados e valores não finitos são recusados', () => {
  const h = harness()
  for (const n of [0, -1, 1.5, NaN, Infinity])
    assert.throws(() => create(h, 'c1', [{ produtoId: 'p1', quantidade: n }]))
  assert.throws(
    () =>
      create(h, 'c1', [
        { produtoId: 'p1', quantidade: 1 },
        { produtoId: 'p1', quantidade: 1 }
      ]),
    /Agrupe/
  )
  assert.throws(
    () =>
      h.run('saveOrder', {
        clienteId: 'c1',
        itens: [{ produtoId: 'p1', quantidade: 1 }],
        prazoEntrega: D.day(-1),
        condicoesComerciais: 'À vista'
      }),
    /passado/
  )
})
test('Financeiro bloqueia avanço e exige motivo de restrição; nova liberação permite continuar', () => {
  const h = harness(),
    id = create(h, 'c2')
  h.run('submitOrder', { id })
  assert.throws(() => h.run('approveOrder', { id }), /Liberação/)
  assert.throws(
    () => h.run('analyze', { id, decisao: 'liberado' }),
    /restrição/
  )
  assert.throws(
    () => h.run('analyze', { id, decisao: 'bloqueado' }),
    /Justificativa/
  )
  h.run('analyze', {
    id,
    decisao: 'bloqueado',
    justificativa: 'Crédito insuficiente'
  })
  assert.throws(() => h.run('approveOrder', { id }), /Liberação/)
  h.run('analyze', {
    id,
    decisao: 'liberadoComRestricao',
    justificativa: 'Autorização demonstrativa'
  })
  h.run('approveOrder', { id })
  assert.equal(h.s.pedidos[0].analises.length, 2)
})
test('Envio ao Financeiro bloqueia edição imediatamente no domínio', () => {
  const h = harness(),
    id = create(h)
  h.run('submitOrder', { id })
  assert.throws(
    () =>
      h.run('saveOrder', {
        id,
        clienteId: 'c1',
        itens: [{ produtoId: 'p1', quantidade: 2 }],
        prazoEntrega: D.day(10),
        condicoesComerciais: 'À vista'
      }),
    /enviado ao Financeiro/
  )
  h.run('analyze', { id, decisao: 'liberado' })
  h.run('approveOrder', { id })
  assert.throws(() => h.run('saveOrder', { id }), /não pode ser editado/)
})
test('Versão e preços preservam pedidos e OPs existentes', () => {
  const h = harness(),
    id = create(h)
  ready(h, id)
  const old = D.clone(h.s.pedidos[0].itens[0])
  h.run(
    'createVersion',
    {
      id: 'f1v2',
      rendimento: 100,
      itens: h.s.formulas[0].itens,
      justificativa: 'Revisão teste'
    },
    'quimica'
  )
  const f = h.s.formulas.at(-1)
  h.run(
    'activateVersion',
    { id: f.id, justificativa: 'Versão validada' },
    'quimica'
  )
  assert.equal(h.s.produtos[0].precoLiberado, false)
  h.run('releasePrice', { id: 'p1', margem: 40 }, 'quimica')
  assert.deepEqual(h.s.pedidos[0].itens[0], old)
  assert.equal(h.s.ordens[0].formula.versao, 2)
  assert.equal(h.s.produtos[0].formulaId, f.id)
})
test('Produção exige documento da OP e início, e rejeita duplicações de OP', () => {
  const h = harness(),
    id = create(h)
  approve(h, id)
  h.run('createOps', { id })
  assert.throws(() => h.run('createOps', { id }))
  const op = h.s.ordens[0]
  assert.throws(() => h.run('startOp', { id: op.id }), /documento da OP/)
  assert.throws(() => report(h, op.id, 20), /em produção/)
  h.run('issueSheet', { id: op.id })
  assert.throws(() => h.run('issueSheet', { id: op.id }), /já gerado/)
})
test('Lotes vencidos e bloqueados nunca entram na sugestão', () => {
  const h = harness()
  assert.ok(!D.eligibleLots(h.s, 'i1').some(l => l.id === 'l6'))
  assert.ok(!D.eligibleLots(h.s, 'i2').some(l => l.id === 'l7'))
})
test('Falha de consumo não baixa parcialmente o estoque e agrega repetição do mesmo lote', () => {
  const h = harness(),
    id = create(h)
  ready(h, id)
  const op = h.s.ordens[0],
    before = D.clone(h.s),
    base = {
      id: op.id,
      quantidade: 20,
      perdasKg: 0,
      sobrasKg: 0,
      validade: D.day(180),
      consumos: D.suggestConsumption(h.s, op, 100)
    }
  for (const mutate of [
    p => p.consumos.push({ loteId: 'l6', quantidade: 1 }),
    p => p.consumos.push({ loteId: 'l7', quantidade: 1 }),
    p => (p.consumos[0].quantidade = 9999),
    p => p.consumos.pop(),
    p => p.consumos.push(p.consumos[0])
  ]) {
    const p = D.clone(base)
    mutate(p)
    assert.throws(() => h.run('reportProduction', p))
    assert.deepEqual(h.s, before)
  }
  const p = D.clone(base),
    first = p.consumos.shift()
  p.consumos.push(
    { ...first, quantidade: first.quantidade / 2 },
    { ...first, quantidade: first.quantidade / 2 }
  )
  h.run('reportProduction', p)
  assert.equal(
    h.s.ordens[0].apontamentos[0].consumos.filter(
      c => c.loteId === first.loteId
    ).length,
    1
  )
})
test('Reprovação de um lote bloqueia faturamento e não pode ser apagada por reinspeção', () => {
  const h = harness(),
    id = create(h, 'c1', [{ produtoId: 'p1', quantidade: 2 }])
  ready(h, id)
  report(h, h.s.ordens[0].id, 2)
  const l = h.s.lotes.at(-1)
  assert.throws(
    () => h.run('inspect', { id: l.id, decisao: 'reprovado' }),
    /Motivo/
  )
  h.run('inspect', {
    id: l.id,
    decisao: 'reprovado',
    observacoes: 'Teste fora da especificação'
  })
  assert.throws(() => h.run('bill', { id, referencia: 'FAT' }), /Qualidade/)
  assert.throws(
    () => h.run('inspect', { id: l.id, decisao: 'aprovado' }),
    /pendente/
  )
})
test('Faturamento, despacho e recebimento não podem duplicar', () => {
  const h = harness(),
    id = create(h, 'c1', [{ produtoId: 'p1', quantidade: 1 }])
  assert.throws(() => h.run('dispatch', dispatchData(id)), /pendência/)
  ready(h, id)
  report(h, h.s.ordens[0].id, 1)
  inspectAll(h)
  h.run('bill', { id, referencia: 'FAT' })
  assert.throws(() => h.run('bill', { id, referencia: 'FAT' }), /já faturado/)
  h.run('dispatch', dispatchData(id))
  assert.throws(() => h.run('dispatch', dispatchData(id)))
  const rid = h.s.recebiveis[0].id
  assert.throws(
    () =>
      h.run(
        'registerReceipt',
        { id: rid, recebidoEm: D.today(), referencia: 'PIX' },
        'vendedor'
      ),
    /perfil/
  )
  h.run(
    'registerReceipt',
    { id: rid, recebidoEm: D.today(), referencia: 'PIX' },
    'financeiro'
  )
  assert.throws(
    () =>
      h.run(
        'registerReceipt',
        { id: rid, recebidoEm: D.today(), referencia: 'PIX' },
        'financeiro'
      ),
    /já registrado/
  )
})
test('Ajustes justificam o delta e os movimentos reconciliam com os saldos', () => {
  const h = harness()
  assert.throws(
    () => h.run('adjustLot', { id: 'l1', saldo: 0 }),
    /Justificativa/
  )
  h.run('adjustLot', { id: 'l1', saldo: 10, justificativa: 'Inventário teste' })
  assert.equal(h.s.movimentacoes.at(-1).quantidade, 2)
  for (const l of h.s.lotes)
    assert.equal(
      h.s.movimentacoes
        .filter(m => m.loteId === l.id)
        .reduce((n, m) => n + m.quantidade, 0),
      l.saldo
    )
})
test('CNPJ tem verificador e unicidade; usuário inativo não executa comando', () => {
  const h = harness()
  assert.equal(D.validCnpj('12.345.678/0001-95'), true)
  assert.equal(D.validCnpj('12.345.678/0001-90'), false)
  assert.throws(
    () => h.run('saveClient', { cnpj: '12.345.678/0001-95' }),
    /cadastrado/
  )
  h.run('toggleUser', { id: 'vendedor' })
  assert.throws(() => h.run('saveOrder', {}, 'vendedor'), /inativo/)
  assert.throws(() => h.run('toggleUser', { id: 'admin' }), /própria/)
})
test('Cancelamento após OP é bloqueado; segregação comercial por vendedor', () => {
  const h = harness(),
    id = create(h)
  ready(h, id)
  assert.throws(
    () => h.run('cancelOrder', { id, justificativa: 'Teste' }),
    /estorno/
  )
  h.set(s => {
    s.pedidos[0].vendedorId = 'outro'
  })
  assert.equal(D.visibleOrders(h.s, D.get(h.s.usuarios, 'vendedor')).length, 0)
  assert.throws(() => h.run('saveOrder', { id }, 'vendedor'), /outro vendedor/)
})
test('Seed e persistência JSON mantêm relacionamentos; esquema desconhecido é recusado', () => {
  const s = D.demoSeed()
  assert.equal(s.pedidos.length, 8)
  assert.equal(s.ordens.length, 5)
  assert.deepEqual(D.validateState(JSON.parse(JSON.stringify(s))), s)
  assert.throws(() => D.validateState({ schemaVersion: 99 }))
})
test('Aprovação revalida crédito alterado desde a decisão financeira', () => {
  const h = harness(),
    id = create(h)
  h.run('submitOrder', { id })
  h.run('analyze', { id, decisao: 'liberado' })
  h.set(s => (s.clientes[0].limiteCentavos = 100))
  assert.throws(() => h.run('approveOrder', { id }), /Crédito mudou/)
  h.run('analyze', {
    id,
    decisao: 'liberadoComRestricao',
    justificativa: 'Exceção de teste'
  })
  h.run('approveOrder', { id })
})
test('Modo sem dados mantém referências sintéticas e remove os registros operacionais', () => {
  const s = D.emptySeed()
  assert.equal(s.usuarios.length, 9)
  for (const key of [
    'ingredientes',
    'formulas',
    'fornecedores',
    'produtos',
    'clientes',
    'etiquetas',
    'lotes'
  ])
    assert.ok(s[key].length > 0)
  for (const key of [
    'recebiveis',
    'pedidos',
    'ordens',
    'movimentacoes',
    'auditoria'
  ])
    assert.deepEqual(s[key], [])
  assert.deepEqual(s.seq, { pedido: 1000, op: 0, lote: 0 })
  assert.doesNotThrow(() => D.validateState(JSON.parse(JSON.stringify(s))))
})

test('Modelo de etiqueta preserva apenas os textos fixos compartilhados', () => {
  const h = harness()
  h.run('saveLabel', {
    id: 'etq2',
    nome: 'Etiqueta grande aprovada para teste',
    conteudo: 'Produto, cliente, lote e validade',
    descricaoProduto: 'Descrição revisada',
    textoRegulatorio: 'Texto regulatório em validação',
    alergicos: 'Pode conter soja.',
    gluten: 'Não contém glúten.',
    modoUso: '2% sobre a massa.',
    conservacao: 'Manter em local seco.',
    fabricante: 'REALTECH LTDA',
    slogan: 'QUALIDADE EM PRODUTOS E SERVIÇOS',
    observacoes: 'Uso demonstrativo.'
  })
  const model = h.s.etiquetas.find(x => x.id === 'etq2')
  assert.equal(model.textoRegulatorio, 'Texto regulatório em validação')
  assert.equal(model.fabricante, 'REALTECH LTDA')
  assert.equal(model.slogan, 'QUALIDADE EM PRODUTOS E SERVIÇOS')
})

test('Modelos oficiais preservam as dimensões físicas de impressão', () => {
  const s = D.seed()
  const pequena = s.etiquetas.find(x => x.id === 'etq1')
  const grande = s.etiquetas.find(x => x.id === 'etq2')
  assert.deepEqual(pequena.dimensoesMm, { largura: 105, altura: 58 })
  assert.deepEqual(grande.dimensoesMm, { largura: 105, altura: 105 })
})

test('Estado v12 antigo corrige pequena 105×98 sem perder operação nem revisão', () => {
  const s = D.seed()
  const pequena = s.etiquetas.find(x => x.id === 'etq1')
  pequena.nome = 'Etiqueta pequena oficial · 105 × 98 mm'
  pequena.dimensoesMm = { largura: 105, altura: 98 }
  const pedidos = JSON.stringify(s.pedidos)
  const revision = s.revision
  const normalizado = D.validateState(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(normalizado.etiquetas.find(x => x.id === 'etq1').dimensoesMm, { largura: 105, altura: 58 })
  assert.match(normalizado.etiquetas.find(x => x.id === 'etq1').nome, /105 × 58/)
  assert.equal(JSON.stringify(normalizado.pedidos), pedidos)
  assert.equal(normalizado.revision, revision)
})


test('cenários da reunião mantêm produção parcial, qualidade e recebimento independentes', () => {
  const s = D.demoSeed()
  const order = number => s.pedidos.find(o => o.numero === number)
  const partial = s.ordens.find(op => op.pedidoId === order('PED-01005').id)
  assert.equal(partial.quantidadeProduzida, 3)
  assert.equal(partial.quantidadePrevista, 6)
  assert.ok(D.billingIssues(s, order('PED-01006')).length)
  assert.deepEqual(D.billingIssues(s, order('PED-01007')), [])
  const dispatched = order('PED-01008')
  assert.ok(dispatched.despacho)
  assert.deepEqual(s.recebiveis.filter(r => r.pedidoId === dispatched.id).map(r => r.status), ['pago', 'aberto'])
  assert.equal(s.produtos.find(p => p.id === 'p4').precoLiberado, false)
  assert.equal(D.emptySeed().pedidos.length, 0)
})


test('usuários legados mantêm identidade e recebem perfis aditivos sem perder dados', () => {
  const s = D.seed(), snapshot = JSON.stringify(s.pedidos)
  const ids = s.usuarios.map(u => [u.id, u.login, u.senha])
  D.validateState(s)
  assert.deepEqual(s.usuarios.map(u => [u.id,u.login,u.senha]), ids)
  assert.ok(s.usuarios.every(u => u.perfis.includes(u.perfil)))
  assert.equal(JSON.stringify(s.pedidos), snapshot)
  assert.deepEqual(D.validateState(D.clone(s)), s)
})
test('múltiplos perfis combinam menus e ações e auditoria não inclui senhas', () => {
  const h=harness(), ids=h.s.usuarios.map(u=>u.id)
  h.run('saveUserProfiles',{id:'quimica',perfis:['pd','qualidade','pd']})
  const u=D.get(h.s.usuarios,'quimica')
  assert.deepEqual(u.perfis,['pd','qualidade'])
  assert.ok(D.can(u,'activateVersion') && D.can(u,'inspect'))
  assert.ok(D.userModules(u).includes('formulas') && D.userModules(u).includes('qualidade'))
  assert.deepEqual(h.s.usuarios.map(u=>u.id),ids)
  const event=h.s.auditoria.at(-1)
  assert.deepEqual(event.depois.perfis,['pd','qualidade'])
  assert.ok(!JSON.stringify(event).includes('senha'))
  const restored=D.validateState(JSON.parse(JSON.stringify(h.s)))
  assert.deepEqual(D.get(restored.usuarios,u.id).perfis,u.perfis)
})
test('revogação usa usuário atual e rejeita sessão antiga ou perfil forjado', () => {
  const h=harness(), stale=D.clone(D.get(h.s.usuarios,'quimica'))
  h.run('saveUserProfiles',{id:'quimica',perfis:['qualidade']})
  assert.throws(()=>D.execute(h.s,stale,'createVersion',{}),/perfil/)
  assert.throws(()=>D.execute(h.s,{...stale,perfil:'administrador',perfis:['administrador']},'saveUserProfiles',{id:'quimica',perfis:['administrador']}),/perfil/)
  h.run('toggleUser',{id:'quimica'})
  assert.throws(()=>D.execute(h.s,stale,'inspect',{}),/inativo/)
})
test('não remove último administrador, permite transferência e valida perfis', () => {
  const h=harness()
  assert.throws(()=>h.run('saveUserProfiles',{id:'admin',perfis:[]}),/Administrador ativo/)
  assert.throws(()=>h.run('saveUserProfiles',{id:'quimica',perfis:['inexistente']}),/válidos/)
  assert.throws(()=>h.run('saveUserProfiles',{id:'quimica',perfis:['__proto__']}),/válidos/)
  assert.throws(()=>h.run('saveUserProfiles',{id:'quimica',perfis:['pd']},'quimica'),/perfil/)
  h.run('saveUserProfiles',{id:'quimica',perfis:['pd','administrador']})
  h.run('saveUserProfiles',{id:'admin',perfis:[]})
  assert.equal(D.can(D.get(h.s.usuarios,'admin'),'inspect'),false)
  assert.throws(()=>h.run('toggleUser',{id:'quimica'},'admin'),/perfil/)
})
test('Comercial com Qualidade cria ambos tipos sem expandir carteira', () => {
  const h=harness()
  h.run('saveUserProfiles',{id:'vendedor',perfis:['comercial','qualidade']})
  const u=D.get(h.s.usuarios,'vendedor')
  assert.equal(D.sampleOnly(u),false)
  assert.ok(D.visibleClients(h.s,u).every(c=>c.vendedorId===u.id))
  for(const tipo of ['producao','amostra']) {
    const id=h.run('saveOrder',{tipo,clienteId:'c1',itens:[{produtoId:'p1',quantidade:1}],prazoEntrega:D.day(15),condicoesPagamentoDias:[30]},'vendedor')
    assert.equal(D.get(h.s.pedidos,id).tipo,tipo)
  }
})
test('perfil Qualidade com Produção opera venda sem perder isolamento de amostras', () => {
  const h=harness(), id=create(h)
  h.run('submitOrder',{id});h.run('analyze',{id,decisao:'liberado'});h.run('approveOrder',{id})
  h.run('saveUserProfiles',{id:'qualidade',perfis:['qualidade','producao']})
  h.run('createOps',{id},'qualidade')
  assert.ok(h.s.ordens.some(op=>op.pedidoId===id))
})
test('editor de perfis oferece seleção múltipla e salva os checkboxes selecionados', () => {
  const vm=require('node:vm'), fs=require('node:fs')
  let captured, committed
  const checked=[{value:'pd'},{value:'qualidade'}]
  const context=vm.createContext({D,state:D.seed(),user:{perfil:'administrador'},find:D.get,can:()=>true,esc:String,notice:String,names:{},
    modal:(title,body,save)=>{captured={title,body,save}},commit:(a,p)=>{committed={a,p}},
    $:()=>({innerHTML:''}),document:{addEventListener:()=>{},querySelectorAll:selector=>selector.includes(':checked')?checked:[]}})
  vm.runInContext(fs.readFileSync(require.resolve('../interactions.js'),'utf8'),context)
  context.openAction('editUserProfiles','quimica')
  assert.match(captured.body,/name="perfis"/)
  assert.match(captured.body,/Acessos|userAccessPreview/)
  captured.save()
  assert.equal(committed.a,'saveUserProfiles')
  assert.deepEqual(Array.from(committed.p.perfis),['pd','qualidade'])
})


test('somente admin cria usuário, login é único e auditoria não guarda senha',()=>{
  const h=harness(), payload={nome:'Pessoa Teste',login:'  pessoa.teste  ',senha:'demo987',perfis:['pd','qualidade']}
  assert.throws(()=>h.run('createUser',payload,'quimica'),/perfil/)
  const id=h.run('createUser',payload)
  const u=D.get(h.s.usuarios,id)
  assert.equal(u.login,'pessoa.teste');assert.equal(u.ativo,true)
  assert.ok(D.can(u,'inspect') && D.can(u,'createVersion'))
  assert.throws(()=>h.run('createUser',{...payload,login:'PESSOA.TESTE'}),/cadastrado/)
  assert.throws(()=>h.run('createUser',{...payload,login:'nova',senha:'1'}),/6 caracteres/)
  assert.throws(()=>h.run('createUser',{...payload,login:'nova',perfis:['fake']}),/válidos/)
  assert.ok(!JSON.stringify(h.s.auditoria.at(-1)).includes('demo987'))
  assert.ok(!JSON.stringify(h.s.auditoria.at(-1)).includes('senha'))
  assert.equal(D.get(D.validateState(D.clone(h.s)).usuarios,id).senha,'demo987')
})
test('relatórios filtram ano e mês, data da baixa e carteira antes de agregar',()=>{
  const s=D.seed(), admin=D.get(s.usuarios,'admin'), seller=D.get(s.usuarios,'vendedor')
  const base=s.pedidos[0] || {id:'o1',numero:'P1',clienteNome:'Cliente',itens:[{quantidade:1,precoCentavos:100}]}
  s.pedidos=[{...base,id:'a',numero:'A',vendedorId:seller.id,criadoEm:'2026-01-10',status:'rascunho',tipo:'producao'},
    {...base,id:'b',numero:'B',vendedorId:'outro',criadoEm:'2026-01-12',status:'rascunho',tipo:'producao'},
    {...base,id:'c',numero:'C',vendedorId:seller.id,criadoEm:'2025-01-10',status:'rascunho',tipo:'producao'}]
  s.recebiveis=[{pedidoId:'a',status:'pago',recebidoEm:'2026-01-05',vencimento:'2025-12-10',valorCentavos:1234,parcelaNumero:1},
    {pedidoId:'b',status:'pago',recebidoEm:'2026-01-05',valorCentavos:99999,parcelaNumero:1}]
  s.ordens=[];s.lotes=[];s.auditoria=[]
  const all=D.monthlyReports(s,admin,'2026-01'), own=D.monthlyReports(s,seller,'2026-01')
  assert.equal(all.cards.find(c=>c.id==='pedidos').rows.length,2)
  assert.equal(own.cards.find(c=>c.id==='pedidos').rows.length,1)
  assert.equal(own.cards.find(c=>c.id==='recebimentos').metrics[1][1],'12.34')
  assert.ok(!own.cards.some(c=>c.id==='auditoria'))
  assert.throws(()=>D.monthlyReports(s,admin,'2026-13'),/mês/)
  assert.throws(()=>D.monthlyReports(s,{...admin,ativo:false},'2026-01'),/acesso/)
})
test('relatórios de produção somam apontamentos do mês, não acumulado da OP',()=>{
  const s=D.seed(), admin=D.get(s.usuarios,'admin')
  s.pedidos=[{id:'p',tipo:'producao',criadoEm:'2026-01-01',itens:[],status:'rascunho'}]
  s.ordens=[{id:'op',pedidoId:'p',numero:'OP1',produtoNome:'Teste',pesoKg:5,quantidadeProduzida:999,
    apontamentos:[{data:'2026-01-15',quantidade:2,perdasKg:1,sobrasKg:0,usuario:'A'},
      {data:'2026-02-15',quantidade:3,perdasKg:2,sobrasKg:0,usuario:'B'}]}]
  s.lotes=[{tipo:'produto',opId:'op',codigo:'L1',inspecoes:[{data:'2026-01-20',resultado:'reprovado',usuario:'Q'}]}]
  s.recebiveis=[];s.auditoria=[]
  const report=D.monthlyReports(s,admin,'2026-01')
  assert.equal(report.cards.find(c=>c.id==='producao').metrics[1][1],10)
  assert.equal(report.cards.find(c=>c.id==='producao').metrics[2][1],1)
  assert.equal(report.cards.find(c=>c.id==='qualidade').metrics[1][1],1)
  const empty=D.monthlyReports(s,admin,'2027-01')
  assert.ok(empty.cards.every(c=>c.rows.length===0))
})


test('usuários mostra botão Novo usuário só ao admin e relatórios exportam o mesmo mês',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),s=D.seed()
  const context=vm.createContext({D,state:s,user:D.get(s.usuarios,'admin'),esc:v=>String(v??''),intro:(a,b,c)=>a+b+(c||''),
    panel:(a,b)=>a+b,table:(h,r)=>JSON.stringify([h,r]),badge:String,notice:String,btn:(label)=>label,
    actionButton:(label,a)=>D.can(context.user,a)?label:'',document:{addEventListener:()=>{}}})
  vm.runInContext(fs.readFileSync(require.resolve('../views.js'),'utf8'),context)
  assert.match(context.usersView(),/Novo usuário/)
  context.user=D.get(s.usuarios,'quimica')
  assert.doesNotMatch(context.usersView(),/Novo usuário/)
  context.user=D.get(s.usuarios,'admin')
  vm.runInContext("reportMonth='2026-01'",context)
  const csv=context.reportData()
  assert.ok(csv.rows.every(row=>row[0]==='2026-01'))
  assert.match(context.reportsView(),/Conferência mensal/)
  assert.match(context.reportsView(),/2026-01/)
})
