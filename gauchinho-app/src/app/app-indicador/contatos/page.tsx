import Link from "next/link";
import { redirect } from "next/navigation";
import { hrefVisao, resolverVisaoApp } from "@/lib/app-indicador/visao";
import { FaixaVisualizador } from "@/components/app-indicador/faixa-visualizador";
import { getResolvedTenant } from "@/lib/tenant/get-resolved-empresa";
import { isRaconModel } from "@/lib/tenant/model-family";
import { AppIndicadorTheme } from "@/components/app-indicador/app-indicador-theme";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveIndicadorAppSession } from "@/lib/parceiros/indicador-app-session";
import { resumirIndicacao } from "@/lib/app-indicador/producao";
import { ImportarContatosParceiro } from "./importar";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;
const brl = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

type LeadIndicacao = { nome: string | null; empresa_id: string; etapa_id: string | null; status: string | null; fechado?: boolean | null; telefone_normalizado?: string | null };

export default async function ContatosParceiroPage({ searchParams }: { searchParams: Promise<{ page?: string; visualizar?: string }> }) {
  const tenant = await getResolvedTenant();
  const racon = isRaconModel(tenant?.siteModel);
  const { empresaAtiva, usuario, visualizando } = await resolverVisaoApp(searchParams);
  if (!empresaAtiva || !usuario) redirect("/app-indicador/login");
  const { participante, indicador } = await resolveIndicadorAppSession(empresaAtiva.id, usuario.id, { somenteLeitura: Boolean(visualizando) });
  if (!participante) redirect(hrefVisao("/app-indicador", visualizando));

  const params = await searchParams;
  const pedida = Number(params.page);
  const page = Number.isInteger(pedida) && pedida > 0 && pedida < 100000 ? pedida : 1;
  const db = createAdminClient({ noStore: true });
  // O próprio dono lê sob RLS; o master (já validado) lê só esta pessoa/empresa.
  const supabase = visualizando ? db : await createClient();

  // Contatos frios do próprio parceiro (RLS: só os dele).
  const [{ data: contatos, count, error }, { data: indicacoes }, { data: etapas }] = await Promise.all([
    supabase
      .from("contatos_usuario")
      .select("id,nome,telefone,telefone_normalizado,created_at", { count: "exact" })
      .eq("empresa_id", empresaAtiva.id)
      .eq("usuario_id", usuario.id)
      .order("created_at", { ascending: false })
      .order("id")
      .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    indicador
      ? db
          .from("programa_indicacoes")
          .select("id,status,produto_interesse,credito_desejado,lead:leads(nome,empresa_id,etapa_id,status,fechado,telefone_normalizado),venda:vendas(empresa_id,status,valor_credito)")
          .eq("empresa_id", empresaAtiva.id)
          .eq("indicador_id", indicador.id)
      : Promise.resolve({ data: [] as never[] }),
    db.from("crm_funil_etapas").select("id,nome").eq("empresa_id", empresaAtiva.id),
  ]);
  if (error) throw new Error("Não foi possível carregar seus contatos.");

  // Transparência: só aparecem no funil os leads atribuídos a ESTE parceiro
  // (indicação dele) cujo telefone está entre os contatos que ele importou.
  const mapaEtapas = new Map((etapas ?? []).map((e) => [e.id as string, e.nome as string]));
  const telefonesIndicados = new Map<string, ReturnType<typeof resumirIndicacao>>();
  for (const item of indicacoes ?? []) {
    const lead = (Array.isArray(item.lead) ? item.lead[0] : item.lead) as LeadIndicacao | null;
    if (lead?.telefone_normalizado) telefonesIndicados.set(lead.telefone_normalizado, resumirIndicacao(empresaAtiva.id, item, mapaEtapas));
  }
  let noFunil: Array<ReturnType<typeof resumirIndicacao> & { telefone: string }> = [];
  if (telefonesIndicados.size) {
    const { data: meus } = await supabase
      .from("contatos_usuario")
      .select("telefone_normalizado")
      .eq("empresa_id", empresaAtiva.id)
      .eq("usuario_id", usuario.id)
      .in("telefone_normalizado", [...telefonesIndicados.keys()]);
    noFunil = (meus ?? []).flatMap((c) => {
      const resumo = telefonesIndicados.get(c.telefone_normalizado as string);
      return resumo ? [{ ...resumo, telefone: c.telefone_normalizado as string }] : [];
    });
  }
  const vendas = noFunil.filter((i) => i.fechado);
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <AppIndicadorTheme racon={racon}>
      {visualizando && <FaixaVisualizador {...visualizando} />}
      <main className="min-h-screen bg-zinc-950 px-4 py-6 text-white">
        <Link href={hrefVisao("/app-indicador", visualizando)} className="text-sm font-bold text-amber-400">← Meu negócio</Link>
        <h1 className="mt-3 text-3xl font-black">Meus contatos</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Traga os contatos do seu celular. Eles ficam guardados como contatos frios — não viram indicação na hora.
          Quando um deles responder à nossa mensagem e for direcionado ao funil, ele aparece aqui com a etapa, e você acompanha até a venda.
        </p>

        <section className="mt-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          {visualizando ? <p className="text-sm text-zinc-400">Importação desativada no modo visualizador.</p> : <ImportarContatosParceiro />}
        </section>

        <section className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl border border-zinc-800 p-3"><p className="text-2xl font-black">{total}</p><p className="text-xs text-zinc-400">Contatos</p></div>
          <div className="rounded-2xl border border-zinc-800 p-3"><p className="text-2xl font-black text-amber-400">{noFunil.length}</p><p className="text-xs text-zinc-400">No funil</p></div>
          <div className="rounded-2xl border border-zinc-800 p-3"><p className="text-2xl font-black text-emerald-400">{vendas.length}</p><p className="text-xs text-zinc-400">Vendas</p></div>
        </section>

        <section className="mt-6">
          <h2 className="text-lg font-black">Seus contatos no funil</h2>
          {noFunil.length ? (
            <ul className="mt-3 space-y-2">
              {noFunil.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 p-4">
                  <div><p className="font-bold">{item.nome}</p><p className="text-xs text-zinc-400">{item.fechado ? "Venda fechada" : `Etapa: ${item.etapa}`}</p></div>
                  {item.fechado ? <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-black text-emerald-300">{item.valorFechado != null ? brl(item.valorFechado) : "Fechado"}</span> : <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-black text-amber-300">Em negociação</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-zinc-400">Nenhum dos seus contatos entrou no funil ainda. Assim que um responder e for direcionado, ele aparece aqui.</p>
          )}
        </section>

        <section className="mt-6">
          <h2 className="text-lg font-black">Contatos importados</h2>
          {contatos?.length ? (
            <ul className="mt-3 divide-y divide-zinc-800 rounded-2xl border border-zinc-800">
              {contatos.map((c) => {
                const resumo = telefonesIndicados.get(c.telefone_normalizado as string);
                return (
                  <li key={c.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0"><p className="truncate font-bold">{c.nome}</p><p className="text-xs text-zinc-400">{c.telefone}</p></div>
                    <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-black ${resumo?.fechado ? "bg-emerald-500/15 text-emerald-300" : resumo ? "bg-amber-400/15 text-amber-300" : "bg-zinc-800 text-zinc-400"}`}>
                      {resumo?.fechado ? "Venda" : resumo ? "No funil" : "Contato frio"}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-zinc-400">Você ainda não importou contatos.</p>
          )}
          {totalPages > 1 && (
            <nav className="mt-3 flex items-center justify-between text-sm">
              {page > 1 ? <Link href={hrefVisao(`/app-indicador/contatos?page=${page - 1}`, visualizando)} className="font-bold text-amber-400">← Anterior</Link> : <span />}
              <span className="text-zinc-400">Página {page} de {totalPages}</span>
              {page < totalPages ? <Link href={hrefVisao(`/app-indicador/contatos?page=${page + 1}`, visualizando)} className="font-bold text-amber-400">Próxima →</Link> : <span />}
            </nav>
          )}
        </section>
      </main>
    </AppIndicadorTheme>
  );
}
