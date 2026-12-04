type TipoLance = "LIVRE" | "FIXO" | "SEGUNDO_FIXO" | "FIDELIDADE";

type ModalidadeCadastro = {
  nome?: string | null;
  percentual_lance_embutido?: number | null;
  ordem?: number | null;
};

function interpretar(nome: unknown) {
  const texto = String(nome ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  const tipo: TipoLance | null = /\bLIVRE\b/.test(texto) ? "LIVRE"
    : /\bFIDELIDADE\b/.test(texto) ? "FIDELIDADE"
    : !/\bFIXO\b/.test(texto) ? null
    : /\bSEGUNDO\b|\b2\s*(?:º|°|O)(?!\w)|\b2\s+(?=LANCE|FIXO)/.test(texto) ? "SEGUNDO_FIXO" : "FIXO";
  const match = texto.match(/\b(?:FIXO|LIVRE|FIDELIDADE)\s*[-:]?\s*(\d+(?:[.,]\d+)?)\s*%/);
  const percentual = match ? Number(match[1].replace(",", ".")) : null;
  return { tipo, percentual };
}

export function classificarModalidadesLanceGrupo(
  modalidades: ModalidadeCadastro[],
  regras: unknown,
  embutidoGrupo: number | null | undefined,
) {
  const cadastrar = (nome: string, tipo: TipoLance, percentual: number | null, origem?: ModalidadeCadastro) => ({
    tipo, nome, percentual,
    embutidoMaximo: Number(origem?.percentual_lance_embutido ?? embutidoGrupo ?? 0),
  });
  const cadastro = [...modalidades].sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0))
    .map((modalidade) => ({ modalidade, ...interpretar(modalidade.nome) }));
  const regrasFixas = new Map<TipoLance, Set<number>>();
  if (Array.isArray(regras)) {
    for (const regra of regras) {
      const { tipo, percentual } = interpretar(regra?.tipo);
      if ((tipo !== "FIXO" && tipo !== "SEGUNDO_FIXO") || percentual == null) continue;
      const percentuais = regrasFixas.get(tipo) ?? new Set<number>();
      percentuais.add(percentual);
      regrasFixas.set(tipo, percentuais);
    }
  }

  const resultado = [];
  const livre = cadastro.find((item) => item.tipo === "LIVRE");
  const opcaoEmbutido = cadastro.find((item) => !item.tipo && Number(item.modalidade.percentual_lance_embutido) > 0);
  if (modalidades.length || regrasFixas.size) {
    resultado.push(cadastrar("Lance Livre", "LIVRE", livre?.percentual ?? null, livre?.modalidade ?? opcaoEmbutido?.modalidade));
  }
  const usados = new Set<ModalidadeCadastro>();
  for (const tipo of ["FIXO", "SEGUNDO_FIXO"] as const) {
    const regra = regrasFixas.get(tipo);
    const percentualOficial = regra?.size === 1 ? [...regra][0] : null;
    const disponiveis = cadastro.filter((item) => !usados.has(item.modalidade));
    const compativel = percentualOficial == null ? undefined : disponiveis.find((item) =>
      (item.tipo === tipo || (tipo === "SEGUNDO_FIXO" && item.tipo === "FIXO")) && item.percentual === percentualOficial);
    const alternativa = disponiveis.find((item) => item.tipo === tipo)
      ?? (tipo === "SEGUNDO_FIXO" ? disponiveis.find((item) => item.tipo === "FIXO" && item.percentual != null) : undefined);
    const registro = compativel ?? (percentualOficial == null ? alternativa : undefined);
    if (percentualOficial == null && !registro) continue;
    if (registro) usados.add(registro.modalidade);
    const percentual = percentualOficial ?? registro?.percentual ?? null;
    const nome = tipo === "FIXO" ? "Lance Fixo" : "2º Lance Fixo";
    const item = cadastrar(percentual == null ? nome : nome + " " + percentual + "%", tipo, percentual, registro?.modalidade);
    if (percentual != null) item.embutidoMaximo = Math.min(percentual, item.embutidoMaximo);
    resultado.push(item);
  }
  const fidelidade = cadastro.find((item) => item.tipo === "FIDELIDADE");
  if (fidelidade) resultado.push(cadastrar("Lance Fidelidade", "FIDELIDADE", fidelidade.percentual, fidelidade.modalidade));
  return resultado;
}
