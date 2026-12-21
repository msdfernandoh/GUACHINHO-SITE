/**
 * Fechamento mensal "simples": o que entrou, o que saiu e quanto cabe a cada sócio,
 * em duas formas de divisão.
 *
 * - "metade": o resultado de cada mês é dividido pelo percentual de cada sócio (50/50).
 * - "comissao": cada sócio fica com a comissão líquida das próprias vendas; o que
 *   sobra (ou falta) depois das comissões é dividido pelo percentual.
 *
 * Despesa paga do bolso de um sócio conta como despesa da empresa no mês e volta
 * para ele no acerto final. Dinheiro guardado para impostos e comissões de
 * consultores ainda não pagas sai antes da divisão. Valores em centavos por dentro.
 */

export type ModoDivisao = "metade" | "comissao";

export type SocioSimples = { id: string; nome: string; percentual: number };

export type MesSimplesEntrada = {
  mes: string;
  entrou: number;
  saiuEmpresa: number;
  pagoBolso: Record<string, number>;
  comissao: Record<string, number>;
};

export type FechamentoSimplesEntrada = {
  socios: SocioSimples[];
  meses: MesSimplesEntrada[];
  reservaImpostos: number;
  reservaConsultores: number;
  retiradas: Record<string, number>;
};

export type ParteSocio = { id: string; nome: string; valor: number };

export type MesSimples = {
  mes: string;
  entrou: number;
  saiu: number;
  saiuEmpresa: number;
  pagoBolso: number;
  sobrou: number;
  negativo: boolean;
  partes: Record<ModoDivisao, ParteSocio[]>;
};

export type AcertoSocio = {
  id: string;
  nome: string;
  parteDosMeses: number;
  parteDasReservas: number;
  devolverBolso: number;
  jaRetirou: number;
  aReceber: number;
};

export type FechamentoSimples = {
  meses: MesSimples[];
  totais: { entrou: number; saiu: number; sobrou: number; mesesNegativos: number; perdaMesesNegativos: number };
  reservas: { impostos: number; consultores: number; total: number };
  acerto: Record<ModoDivisao, AcertoSocio[]>;
  totalAReceber: number;
};

const c = (valor: number) => Math.round((Number(valor) || 0) * 100);
const r = (centavos: number) => centavos / 100;

/** Divide centavos pelos percentuais; o último sócio leva o arredondamento. */
function dividir(centavos: number, socios: SocioSimples[]): number[] {
  let usado = 0;
  return socios.map((socio, indice) => {
    if (indice === socios.length - 1) return centavos - usado;
    const parte = Math.sign(centavos) * Math.round(Math.abs(centavos) * socio.percentual / 100);
    usado += parte;
    return parte;
  });
}

export function calcularFechamentoSimples(entrada: FechamentoSimplesEntrada): FechamentoSimples {
  const { socios } = entrada;
  const somaPercentual = socios.reduce((soma, socio) => soma + socio.percentual, 0);
  if (socios.length < 1 || Math.abs(somaPercentual - 100) > 0.0001) {
    throw new Error("O quadro de sócios precisa somar 100%.");
  }

  const acumulado = new Map<ModoDivisao, number[]>([
    ["metade", socios.map(() => 0)],
    ["comissao", socios.map(() => 0)],
  ]);
  const bolsoTotal = socios.map(() => 0);
  let entrou = 0;
  let saiu = 0;
  let mesesNegativos = 0;
  let perdaMesesNegativos = 0;

  const meses = [...entrada.meses].sort((a, b) => a.mes.localeCompare(b.mes)).map((mes) => {
    const bolso = socios.map((socio) => c(mes.pagoBolso[socio.id] ?? 0));
    const comissoes = socios.map((socio) => c(mes.comissao[socio.id] ?? 0));
    const bolsoMes = bolso.reduce((a, b) => a + b, 0);
    const entrouMes = c(mes.entrou);
    const saiuMes = c(mes.saiuEmpresa) + bolsoMes;
    const sobrou = entrouMes - saiuMes;

    const metade = dividir(sobrou, socios);
    const resto = dividir(sobrou - comissoes.reduce((a, b) => a + b, 0), socios);
    const porComissao = comissoes.map((valor, i) => valor + resto[i]);

    metade.forEach((valor, i) => { acumulado.get("metade")![i] += valor; });
    porComissao.forEach((valor, i) => { acumulado.get("comissao")![i] += valor; });
    bolso.forEach((valor, i) => { bolsoTotal[i] += valor; });
    entrou += entrouMes;
    saiu += saiuMes;
    if (sobrou < 0) { mesesNegativos += 1; perdaMesesNegativos += sobrou; }

    const partes = (valores: number[]) => socios.map((socio, i) => ({ id: socio.id, nome: socio.nome, valor: r(valores[i]) }));
    return {
      mes: mes.mes,
      entrou: r(entrouMes),
      saiu: r(saiuMes),
      saiuEmpresa: r(c(mes.saiuEmpresa)),
      pagoBolso: r(bolsoMes),
      sobrou: r(sobrou),
      negativo: sobrou < 0,
      partes: { metade: partes(metade), comissao: partes(porComissao) },
    };
  });

  const reservaImpostos = Math.max(0, c(entrada.reservaImpostos));
  const reservaConsultores = Math.max(0, c(entrada.reservaConsultores));
  const reservasPorSocio = dividir(reservaImpostos + reservaConsultores, socios);

  const acertoDo = (modo: ModoDivisao): AcertoSocio[] => socios.map((socio, i) => {
    const parteDosMeses = acumulado.get(modo)![i];
    const jaRetirou = c(entrada.retiradas[socio.id] ?? 0);
    const aReceber = parteDosMeses - reservasPorSocio[i] + bolsoTotal[i] - jaRetirou;
    return {
      id: socio.id,
      nome: socio.nome,
      parteDosMeses: r(parteDosMeses),
      parteDasReservas: r(reservasPorSocio[i]),
      devolverBolso: r(bolsoTotal[i]),
      jaRetirou: r(jaRetirou),
      aReceber: r(aReceber),
    };
  });

  const acerto = { metade: acertoDo("metade"), comissao: acertoDo("comissao") };
  return {
    meses,
    totais: { entrou: r(entrou), saiu: r(saiu), sobrou: r(entrou - saiu), mesesNegativos, perdaMesesNegativos: r(perdaMesesNegativos) },
    reservas: { impostos: r(reservaImpostos), consultores: r(reservaConsultores), total: r(reservaImpostos + reservaConsultores) },
    acerto,
    totalAReceber: r(acerto.metade.reduce((soma, item) => soma + c(item.aReceber), 0)),
  };
}

export type DespesaDoMes = { descricao: string; fornecedor: string | null; valor: number; centro: string; imposto?: boolean };

const CENTROS_EVENTUAIS = /evento|viage|investimento/i;
const chaveDespesa = (item: DespesaDoMes) =>
  (item.fornecedor || item.descricao)
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*?\)/g, "")
    .toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Contas que apareceram no mês anterior e ainda não apareceram no mês escolhido.
 * Ignora gastos eventuais (eventos, viagens, investimentos) e impostos.
 */
export function contasQuePodemFaltar(anterior: DespesaDoMes[], atual: DespesaDoMes[]): DespesaDoMes[] {
  const presentes = new Set(atual.map(chaveDespesa));
  const vistas = new Set<string>();
  return anterior.filter((item) => {
    const chave = chaveDespesa(item);
    if (item.imposto || CENTROS_EVENTUAIS.test(item.centro) || presentes.has(chave) || vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
}
