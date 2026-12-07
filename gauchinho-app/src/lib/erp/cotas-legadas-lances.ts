type IdentidadeCotaLegada = {
  empresa: string;
  administradora: string | null;
  grupo: string | null;
  cliente: string | null;
  numero: string | null;
  origem: string | null;
  contrato?: unknown;
  versao?: unknown;
};

export function ocultarCopiasLegadasSemLance<T>(
  cotas: T[],
  identificar: (cota: T) => IdentidadeCotaLegada,
  temHistorico: (cota: T) => boolean,
): T[] {
  const cadastradas = cotas.map(cota => {
    const i = identificar(cota);
    const numero = /^(\d+)(?:-(\d+))?$/.exec(i.numero?.trim() ?? "");
    const chave = i.origem === "IMPORTACAO_LEGADO" && i.administradora && i.grupo && i.cliente && numero
      ? [i.empresa, i.administradora, i.grupo, i.cliente, Number(numero[1])].join(":")
      : null;
    const contrato = String(i.contrato ?? "").trim();
    const versao = String(i.versao ?? numero?.[2] ?? "").trim();
    return { cota, chave, contrato, versao };
  });
  const verificadas = new Map<string, number>();
  const ambiguas = new Set<string>();
  for (const { chave, contrato, versao } of cadastradas) {
    if (!chave) continue;
    if (versao && (!/^0+$/.test(versao) || !contrato)) ambiguas.add(chave);
    if (contrato && /^0+$/.test(versao)) verificadas.set(chave, (verificadas.get(chave) ?? 0) + 1);
  }
  return cadastradas.filter(({ cota, chave, contrato, versao }) =>
    !chave || contrato || versao || ambiguas.has(chave) || verificadas.get(chave) !== 1 || temHistorico(cota)
  ).map(({ cota }) => cota);
}
