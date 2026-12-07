type IdentidadeCotaLegada = {
  empresa: string;
  administradora: string | null;
  grupo: string | null;
  cliente: string | null;
  numero: string | null;
  origem: string | null;
  contrato?: unknown;
  versao?: unknown;
  codigoGrupo?: string | null;
  arquivadaPorVinculo?: boolean;
  ativaNewcon?: boolean;
  copiaAtiva?: boolean;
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
    const codigoGrupo = /^\s*(\d+)(?:\s|$)/.exec(i.codigoGrupo ?? "");
    const chavePortal = codigoGrupo && numero && i.cliente && i.administradora
      ? [i.empresa, i.administradora, i.cliente, Number(codigoGrupo[1]), Number(numero[1])].join(":")
      : null;
    return { cota, chave, contrato, versao, chavePortal, arquivadaPorVinculo: i.arquivadaPorVinculo, ativaNewcon: i.ativaNewcon, copiaAtiva: i.copiaAtiva };
  });
  const verificadas = new Map<string, number>();
  const ambiguas = new Set<string>();
  const ativasNewcon = new Map<string, number>();
  for (const { chave, contrato, versao, chavePortal, ativaNewcon } of cadastradas) {
    if (chavePortal && ativaNewcon && contrato && /^0+$/.test(versao)) {
      ativasNewcon.set(chavePortal, (ativasNewcon.get(chavePortal) ?? 0) + 1);
    }
    if (!chave) continue;
    if (versao && (!/^0+$/.test(versao) || !contrato)) ambiguas.add(chave);
    if (contrato && /^0+$/.test(versao)) verificadas.set(chave, (verificadas.get(chave) ?? 0) + 1);
  }
  return cadastradas.filter(({ cota, chave, contrato, versao, chavePortal, arquivadaPorVinculo, copiaAtiva }) => {
    if (temHistorico(cota)) return true;
    if (arquivadaPorVinculo && chavePortal && !contrato && !versao && ativasNewcon.get(chavePortal) === 1) return false;
    return copiaAtiva === false || !chave || contrato || versao || ambiguas.has(chave) || verificadas.get(chave) !== 1;
  }).map(({ cota }) => cota);
}
