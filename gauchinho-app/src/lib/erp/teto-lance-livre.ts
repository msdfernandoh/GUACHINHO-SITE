import { normalizarCotaContemplacao, type ResultadoAssembleia } from "./contemplacoes";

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
