const modalidades = ['lance_livre', 'lance_fixo', 'segundo_lance_fixo']

export function mudouOfertaLance(anterior, atual) {
  if (!atual || !modalidades.some(prefixo => typeof atual[prefixo + '_ativo'] === 'boolean')) return false
  return modalidades.some(prefixo => {
    const habilitada = Boolean(atual[prefixo + '_ativo'])
    return habilitada !== Boolean(anterior?.[prefixo + '_ativo']) || (habilitada &&
      ['percentual', 'valor', 'embutido_percentual'].some(campo =>
        Number(atual[prefixo + '_' + campo] ?? 0) !== Number(anterior?.[prefixo + '_' + campo] ?? 0)))
  })
}

export function motivosLancePendente(estrategia, historico, hoje) {
  if (!estrategia?.ativa || !modalidades.some(p => estrategia[p + '_ativo'])) return []
  const jaOfertado = Boolean(estrategia.ultimo_lance_ofertado_em || estrategia.confirmado ||
    estrategia.protocolo_lance_livre || estrategia.protocolo_lance_fixo || estrategia.protocolo_segundo_lance_fixo)
  const datasOferta = [estrategia.ultimo_lance_ofertado_em, estrategia.confirmado_em].map(Date.parse).filter(Number.isFinite)
  const ultimaOferta = datasOferta.length ? Math.max(...datasOferta) : Date.parse(estrategia.data_lance)
  const mudancas = jaOfertado && Number.isFinite(ultimaOferta) ? historico.filter(item =>
    Date.parse(item.created_at) > ultimaOferta && mudouOfertaLance(item.estado_anterior, item.estado_novo)
  ).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at)) : []
  const alterado = mudancas.length > 0 && mudouOfertaLance(mudancas[0].estado_anterior, estrategia)
  return [
    ...(!jaOfertado ? ['PRIMEIRO'] : []),
    ...(alterado ? ['ALTERADO'] : []),
    ...(jaOfertado && estrategia.data_vencimento && estrategia.data_vencimento < hoje ? ['VENCIDO'] : []),
  ]
}

export function incluiLancePendente(motivos, modo) {
  return modo === 'PENDENTES' ? motivos.includes('PRIMEIRO') || motivos.includes('ALTERADO')
    : modo === 'PRIMEIROS' ? motivos.includes('PRIMEIRO')
    : modo === 'ALTERADOS' && motivos.includes('ALTERADO')
}
