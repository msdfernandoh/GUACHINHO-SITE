import test from 'node:test'
import assert from 'node:assert/strict'
import { gruposParaColeta } from '../robo-contemplacoes-escopo.mjs'

const grupo = (id, extra) => ({ id, codigo_grupo: id + ' IMÓVEL', ativo: true, status: 'ATIVO', visivel_franquia: false, contemplacoes_atualizado_em: null, ...extra })

test('grupo fora de venda continua na coleta quando tem cota de cliente ou histórico', () => {
  const escopo = gruposParaColeta([
    grupo('1233'),
    grupo('1061', { status: 'Encerrado' }),
    grupo('1011', { contemplacoes_atualizado_em: '2026-10-22T20:16:15Z' }),
    grupo('1513', { status: 'Disponível', visivel_franquia: true }),
    grupo('9999'),
  ], new Set(['1233', '1061']))
  assert.deepEqual([...escopo].sort(), ['1011', '1061', '1233', '1513'])
})
