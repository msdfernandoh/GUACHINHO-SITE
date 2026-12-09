import { normalizarCotaContemplacao, type ResultadoAssembleia } from "./contemplacoes";

export function lerTetoLanceLivreNewcon(snapshot: unknown, hoje: string) {
  if (!snapshot || typeof snapshot !== "object" || !("lance_livre_newcon" in snapshot)) return null;
  const limite = snapshot.lance_livre_newcon;
  if (!limite || typeof limite !== "object" || !("assembleia" in limite) || !("percentual" in limite)) return null;
  if (typeof limite.assembleia !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(limite.assembleia) || limite.assembleia < hoje) return null;
  const percentual = limite.percentual;
  return typeof percentual === "number" && Number.isFinite(percentual) && percentual > 0 && percentual <= 100
    ? percentual
    : null;
}

export function embutidoAoUsarTetoNewcon(teto: number, limiteEmbutido: number) {
  const embutido = Math.min(teto, limiteEmbutido);
  return teto < 25 && embutido === teto ? embutido : Math.floor(embutido);
}

/** Grupos a partir de 45% do prazo podem ter um teto sugerido pelo histórico. */
export function sugerirTetoLanceLivre(ultima: ResultadoAssembleia | undefined, prazoTotal: number) {
  if (!ultima || !Number.isFinite(prazoTotal) || prazoTotal <= 0 || ultima.assembleia_numero / prazoTotal < 0.45) {
    return null;
  }
  const livres = ultima.cotas.filter((cota) => cota.modalidade === "LANCE_LIVRE" &&
    cota.situacao_cota === "ATIVA");
  if (new Set(livres.map((cota) => normalizarCotaContemplacao(String(cota.cota ?? ""))).filter(Boolean)).size < 2) {
    return null;
  }
  const valores = livres.map((cota) => Number(cota.percentual_lance));
  const primeiro = valores[0];
  return primeiro > 0 && primeiro <= 100 && valores.every((valor) => Math.abs(valor - primeiro) <= 0.0001)
    ? primeiro : null;
}
