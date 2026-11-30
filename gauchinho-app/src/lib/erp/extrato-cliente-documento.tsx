import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { ExtratoClientePdf, type ExtratoPdfDados } from "./extrato-cliente-pdf";

export function gerarPdfExtrato(dados: ExtratoPdfDados) {
  return renderToBuffer(<ExtratoClientePdf d={dados} />);
}
