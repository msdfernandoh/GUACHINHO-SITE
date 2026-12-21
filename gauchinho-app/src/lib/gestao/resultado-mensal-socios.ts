type SocioDoMes = {
  id: string;
  nome: string;
  percentual: number;
  reembolso: number;
};

const centavos = (valor: number) => Math.round(valor * 100);

export function calcularResultadoMensalSocios(
  margem: number,
  receitasEventos: number,
  despesasEmpresa: number,
  despesasPessoais: number,
  socios: SocioDoMes[],
) {
  const totalReembolsos = socios.reduce((total, socio) => total + centavos(socio.reembolso), 0);
  const resultado = centavos(margem) + centavos(receitasEventos) - centavos(despesasEmpresa) - centavos(despesasPessoais);
  const quadroValido = socios.length >= 2
    && socios.every((socio) => socio.percentual > 0)
    && Math.abs(socios.reduce((total, socio) => total + socio.percentual, 0) - 100) < 0.0001;
  let rateado = 0;

  return {
    resultado: resultado / 100,
    totalReembolsos: totalReembolsos / 100,
    reembolsoSemPagador: (centavos(despesasPessoais) - totalReembolsos) / 100,
    quadroValido,
    socios: socios.map((socio, indice) => {
      if (!quadroValido) return { ...socio, rateio: null, acerto: null };
      const parcela = indice === socios.length - 1
        ? resultado - rateado
        : Math.sign(resultado) * Math.round(Math.abs(resultado) * socio.percentual / 100);
      rateado += parcela;
      return { ...socio, rateio: parcela / 100, acerto: (parcela + centavos(socio.reembolso)) / 100 };
    }),
  };
}
