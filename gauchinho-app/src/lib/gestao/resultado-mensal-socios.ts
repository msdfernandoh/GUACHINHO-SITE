type SocioDoMes = { id: string; nome: string; percentual: number };

type MovimentoBancario = {
  tipo: string;
  data_movimento: string;
  caixa_movimento_id: string | null;
  valor: number | string;
};

type PagamentoFiscal = {
  pago_em: string | null;
  caixa_movimento_id: string | null;
  valor: number | string;
};

const centavos = (valor: number | string) => Math.round(Number(valor) * 100);

export function calcularResultadoMensalSocios(
  movimentos: MovimentoBancario[],
  guiasPagas: PagamentoFiscal[],
  socios: SocioDoMes[],
  inicio: string,
  fim: string,
) {
  const saidasComVinculo = new Set(
    movimentos.filter((item) => item.tipo === "SAIDA" && item.data_movimento <= fim)
      .map((item) => item.caixa_movimento_id).filter(Boolean),
  );
  const vinculosFiscais = new Set(guiasPagas.map((guia) => guia.caixa_movimento_id).filter(Boolean));
  const meses = new Map<string, { entradas: number; saidas: number; impostos: number; impostosSemSaida: number }>();
  const inicioMes = new Date(`${inicio.slice(0, 7)}-01T00:00:00Z`);
  const cursor = new Date(`${fim.slice(0, 7)}-01T00:00:00Z`);
  while (inicio <= fim && cursor >= inicioMes) {
    meses.set(cursor.toISOString().slice(0, 7), { entradas: 0, saidas: 0, impostos: 0, impostosSemSaida: 0 });
    cursor.setUTCMonth(cursor.getUTCMonth() - 1);
  }

  for (const movimento of movimentos) {
    if (movimento.data_movimento < inicio || movimento.data_movimento > fim) continue;
    const mes = meses.get(movimento.data_movimento.slice(0, 7));
    if (!mes) continue;
    if (movimento.tipo === "ENTRADA") {
      mes.entradas += centavos(movimento.valor);
    } else if (movimento.tipo === "SAIDA") {
      if (vinculosFiscais.has(movimento.caixa_movimento_id)) mes.impostos += centavos(movimento.valor);
      else mes.saidas += centavos(movimento.valor);
    }
  }

  for (const guia of guiasPagas) {
    if (!guia.pago_em || guia.pago_em < inicio || guia.pago_em > fim || saidasComVinculo.has(guia.caixa_movimento_id)) continue;
    const mes = meses.get(guia.pago_em.slice(0, 7));
    if (!mes) continue;
    const valor = centavos(guia.valor);
    mes.impostos += valor;
    mes.impostosSemSaida += valor;
  }

  const quadroValido = socios.length >= 2
    && socios.every((socio) => socio.percentual > 0)
    && Math.abs(socios.reduce((total, socio) => total + socio.percentual, 0) - 100) < 0.0001;

  return Array.from(meses, ([mes, totais]) => {
    const resultado = totais.entradas - totais.saidas - totais.impostos;
    let rateado = 0;
    return {
      mes,
      entradas: totais.entradas / 100,
      saidas: totais.saidas / 100,
      impostos: totais.impostos / 100,
      impostosSemSaida: totais.impostosSemSaida / 100,
      resultado: resultado / 100,
      quadroValido,
      socios: socios.map((socio, indice) => {
        if (!quadroValido) return { ...socio, rateio: null };
        const parcela = indice === socios.length - 1
          ? resultado - rateado
          : Math.sign(resultado) * Math.round(Math.abs(resultado) * socio.percentual / 100);
        rateado += parcela;
        return { ...socio, rateio: parcela / 100 };
      }),
    };
  });
}
