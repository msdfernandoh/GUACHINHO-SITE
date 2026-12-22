"use client";

import { useRouter } from "next/navigation";
import { ImportarContatos } from "@/components/contatos/importar-contatos";
import { importarContatosParceiroAction } from "./actions";

export function ImportarContatosParceiro() {
  const router = useRouter();
  return <ImportarContatos variante="app" salvar={importarContatosParceiroAction} onConcluido={(_, ok) => { if (ok) router.refresh(); }} />;
}
