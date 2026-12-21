const STATUS_A_VENDA = ['Disponível', 'ATIVO', 'Ativo', 'Em Andamento']

export const numeroGrupo = codigo => String(codigo || '').replace(/\D/g, '').replace(/^0+/, '')

// "visivel_franquia" e "status" controlam a venda. Um grupo fora de venda
// continua tendo assembleia todo mês, então quem tem cota de cliente ou
// histórico já coletado permanece na coleta.
export function gruposParaColeta(grupos, gruposComCota) {
  return new Set((grupos || [])
    .filter(g => gruposComCota.has(g.id) || g.contemplacoes_atualizado_em ||
      (g.ativo && g.visivel_franquia !== false && (!g.status || STATUS_A_VENDA.includes(g.status))))
    .map(g => numeroGrupo(g.codigo_grupo))
    .filter(Boolean))
}

export async function carregarGruposComCota(admin) {
  const ids = new Set()
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await admin.from('cotas_definitivas').select('grupo_id')
      .not('grupo_id', 'is', null).order('id').range(offset, offset + 999)
    if (error) throw new Error('Falha ao carregar grupos com cotas de clientes: ' + error.message)
    for (const cota of data) ids.add(cota.grupo_id)
    if (data.length < 1000) return ids
  }
}
