import "server-only";
import { ImageResponse } from "next/og";
import { obterExtratoCliente } from "@/lib/erp/extrato-cliente-dados";
import { gerarPdfExtrato } from "@/lib/erp/extrato-cliente-documento";
import { nomeArquivoExtrato } from "@/lib/erp/extrato-cliente";
import type { Contexto } from "./acesso";
import { type PublicoRegua } from "./regras";

export const BUCKET_REGUA = "whatsapp-regua-midias";

export type DestinoRegua = {
  referencia_id: string;
  chave: string;
  numero: string;
  nome: string;
  cliente_id: string | null;
  arquivo: string | null;
  campos: Record<string, string | number | null>;
};

export async function gerarAnexoRegua(
  db: Contexto["db"], empresa: string, publico: PublicoRegua, destino: DestinoRegua,
) {
  if (publico === "boletos") {
    if (!destino.arquivo?.startsWith("boletos/" + empresa + "/")) throw new Error("Boleto sem arquivo vinculado.");
    const { data, error } = await db.storage.from("boletos-cotas").download(destino.arquivo);
    if (error || !data || await data.slice(0, 5).text() !== "%PDF-") throw new Error("PDF do boleto indisponível.");
    return new File([data], "boleto-" + destino.campos.competencia + ".pdf", { type: "application/pdf" });
  }
  if (publico === "extratos") {
    if (!destino.cliente_id) throw new Error("Cliente sem extrato vinculado.");
    const dados = await obterExtratoCliente(db, empresa, destino.cliente_id, "todos", String(destino.campos.competencia));
    if (!dados.cotas.length) throw new Error("Cliente sem cota ativa para o extrato.");
    const pdf = await gerarPdfExtrato(dados);
    return new File([new Uint8Array(pdf)], nomeArquivoExtrato(dados.cliente.nome, dados.mes), { type: "application/pdf" });
  }
  if (publico === "contemplacoes") {
    const { grupo, cota, credito } = destino.campos;
    const { data, error } = await db.from("empresas").select("nome").eq("id", empresa).single();
    if (error) throw new Error("Nome da empresa indisponível.");
    const valor = Number(credito).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const imagem = new ImageResponse(
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: 76,
        width: "100%", height: "100%", color: "white", background: "linear-gradient(135deg,#092d2a,#16634c)" }}>
        <div style={{ fontSize: 30, color: "#a9e8c9" }}>{data.nome}</div>
        <div style={{ fontSize: 60, marginTop: 24 }}>Parabéns pela contemplação!</div>
        <div style={{ fontSize: 42, marginTop: 16 }}>{destino.nome.slice(0, 100)}</div>
        <div style={{ fontSize: 32, marginTop: 30 }}>{"Grupo " + grupo + " · Cota " + cota}</div>
        <div style={{ fontSize: 38, marginTop: 12, color: "#a9e8c9" }}>{"Crédito " + valor}</div>
      </div>,
      { width: 1080, height: 720 },
    );
    return new File([await imagem.arrayBuffer()], "contemplacao.png", { type: "image/png" });
  }
  return null;
}
