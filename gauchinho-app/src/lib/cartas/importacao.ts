import {
  detectTipo,
  limparLinhas,
  moneyFromLine,
  parseCartaWhatsAppText,
  parseVencimento,
  PRAZO_CARTA,
  prepararCartasImportacao,
  separarMensagensWhatsApp,
  type MargensEntrada,
} from "./parser";
import type { CartaTipo, ParsedCartaWhatsApp } from "./types";

export const CAMPOS_IMPORTACAO_CARTAS = [
  { campo: "tipo_carta", rotulo: "Tipo", nomes: ["tipo", "tipo de bem", "categoria", "segmento"] },
  { campo: "administradora", rotulo: "Administradora", nomes: ["administradora", "admin"] },
  { campo: "credito", rotulo: "Crédito", nomes: ["credito", "valor do credito", "carta de credito"] },
  { campo: "entrada", rotulo: "Entrada", nomes: ["entrada", "valor da entrada"] },
  { campo: "prazo", rotulo: "Prazo e parcela (ex. 75 × 904)", nomes: ["prazo", "prazo medio", "prazo e parcela"] },
  { campo: "prazo_quantidade", rotulo: "Quantidade de parcelas", nomes: ["quantidade de parcelas", "qtd parcelas", "meses", "prazo em meses"] },
  { campo: "valor_parcela", rotulo: "Valor da parcela", nomes: ["parcela", "valor da parcela", "valor parcela"] },
  { campo: "saldo_devedor", rotulo: "Saldo devedor", nomes: ["saldo", "saldo devedor"] },
  { campo: "taxa_transferencia", rotulo: "Transferência", nomes: ["transferencia", "taxa de transferencia", "taxa transferencia"] },
  { campo: "proxima_parcela_data", rotulo: "Vencimento", nomes: ["vencimento", "proxima parcela", "data de vencimento"] },
] as const;

type Campo = (typeof CAMPOS_IMPORTACAO_CARTAS)[number]["campo"];
export type MapaColunasCartas = Partial<Record<Campo, number | null>>;

const normalizar = (valor: string) =>
  valor.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

function tabelaColada(texto: string, temCabecalho: boolean) {
  const linhas = texto.split(/\r?\n/).filter((linha) => linha.trim());
  if (linhas.length < (temCabecalho ? 2 : 1)) return null;
  for (const separador of ["\t", ";", "|"]) {
    const valores = linhas.map((linha) =>
      (separador === "|" ? linha.trim().replace(/^\||\|$/g, "") : linha)
        .split(separador)
        .map((valor) => valor.trim()),
    );
    const largura = valores[0].length;
    if (largura < 2 || valores.some((linha) => linha.length !== largura)) continue;
    const colunas = temCabecalho ? valores.shift()! : Array.from({ length: largura }, (_, i) => `Coluna ${i + 1}`);
    return {
      colunas,
      linhas: valores
        .filter((linha) => !linha.every((celula) => /^:?-{3,}:?$/.test(celula)))
        .map((celulas) => ({ celulas, original: celulas.join(" | ") })),
    };
  }
  return null;
}

function camposDasMensagens(texto: string) {
  const rotulos = new Map<string, string>();
  const linhas = separarMensagensWhatsApp(texto, true).flatMap((original) => {
    const campos = new Map<string, string>();
    const linhasLimpas = limparLinhas(original);
    for (let i = 0; i < linhasLimpas.length; i++) {
      const campo = linhasLimpas[i].match(/^([^:]+):\s*(.*)$/);
      if (!campo || !/\p{L}/u.test(campo[1])) continue;
      const chave = normalizar(campo[1]);
      const seguinte = linhasLimpas[i + 1];
      const valor = campo[2] || (seguinte && !seguinte.includes(":") ? seguinte : "");
      if (!valor) continue;
      rotulos.set(chave, campo[1].trim());
      if (!campos.has(chave)) campos.set(chave, valor);
    }
    return campos.size || /cr[eé]dito/i.test(original) ? [{ campos, original }] : [];
  });
  const chaves = [...rotulos.keys()];
  return {
    colunas: [...rotulos.values()],
    linhas: linhas.map(({ campos, original }) => ({
      celulas: chaves.map((chave) => campos.get(chave) ?? ""),
      original,
    })),
  };
}

export function analisarImportacaoCartas(
  texto: string,
  margens: MargensEntrada | number,
  mapeamento: MapaColunasCartas = {},
  temCabecalho = true,
  hoje = new Date(),
  tipoForcado: CartaTipo | null = null,
) {
  const tabela = tabelaColada(texto, temCabecalho);
  const { colunas, linhas } = tabela ?? camposDasMensagens(texto);
  const sugerido: MapaColunasCartas = {};
  if (tabela) {
    for (const { campo, nomes } of CAMPOS_IMPORTACAO_CARTAS) {
      const indice = colunas.findIndex((nome) => nomes.some((alias) => alias === normalizar(nome)));
      if (indice >= 0) sugerido[campo] = indice;
    }
  }

  const mapa = { ...sugerido, ...mapeamento };
  const lidas = linhas.map(({ celulas, original }) => {
    const carta = parseCartaWhatsAppText(tabela ? "" : original, hoje);
    let erro: string | null = null;
    const ler = (campo: Campo) => {
      const indice = mapa[campo];
      return typeof indice === "number" && Number.isInteger(indice) ? celulas[indice]?.trim() ?? "" : "";
    };
    const atribuir = <K extends Exclude<Campo, "prazo">>(
      campo: K,
      converter: (valor: string) => ParsedCartaWhatsApp[K],
    ) => {
      if (!(campo in mapa)) return;
      const valor = ler(campo);
      carta[campo] = converter(valor);
      if (valor && carta[campo] == null) {
        const rotulo = CAMPOS_IMPORTACAO_CARTAS.find((opcao) => opcao.campo === campo)?.rotulo;
        erro ??= `Revise o valor de ${rotulo?.toLowerCase()}.`;
      }
    };
    carta.texto_original = original;
    atribuir("tipo_carta", detectTipo);
    atribuir("administradora", (valor) => valor || null);
    atribuir("credito", moneyFromLine);
    atribuir("entrada", moneyFromLine);
    if ("prazo" in mapa) {
      const valor = ler("prazo");
      const prazo = valor.match(PRAZO_CARTA);
      carta.prazo_quantidade = prazo ? Number(prazo[1]) || null : null;
      carta.valor_parcela = prazo ? moneyFromLine(prazo[2]) : null;
      if (valor && (!carta.prazo_quantidade || !carta.valor_parcela)) erro ??= "Use um prazo como 75 × 904.";
    }
    atribuir("prazo_quantidade", (valor) => {
      const quantidade = valor.match(/^([1-9]\d{0,2})(?:\s*(?:meses|parcelas))?$/i);
      return quantidade ? Number(quantidade[1]) : null;
    });
    atribuir("valor_parcela", moneyFromLine);
    atribuir("saldo_devedor", moneyFromLine);
    atribuir("taxa_transferencia", (valor) => /^\s*(?:R\$\s*)?0(?:,00)?\s*$/.test(valor) ? 0 : moneyFromLine(valor));
    atribuir("proxima_parcela_data", (valor) => parseVencimento(valor, hoje));

    return { carta, erro };
  });

  const itens = prepararCartasImportacao(lidas.map(({ carta }) => carta), margens, tipoForcado).map((item, i) => ({
    ...item,
    erro: lidas[i].erro ?? item.erro ?? (item.administradora ? null : "Administradora não encontrada."),
  }));
  return { itens, tabela: Boolean(tabela), colunas, linhas, sugerido };
}
