import Link from "next/link";
import { notFound } from "next/navigation";
import { contextoOperacao } from "@/lib/whatsapp/operacao/acesso";
import { podeConfigurarPublico } from "@/lib/whatsapp/operacao/regua-acesso";
import { publicosRegua, type ComponenteModelo, type PublicoRegua } from "@/lib/whatsapp/operacao/regras";
import { AutorizacoesRegua, FormularioRegua, ListaReguas } from "./formulario";

export const dynamic = "force-dynamic";

export default async function ReguasComerciaisPage({ searchParams }: { searchParams: Promise<{ publico?: string }> }) {
  const ctx = await contextoOperacao();
  if (!ctx.gestor || ctx.escopo.proprios) notFound();
  const { publico } = await searchParams;
  const publicos = (Object.keys(publicosRegua) as PublicoRegua[]).filter(p => podeConfigurarPublico(ctx, p));
  const inicial = publicos.find(p => p === publico) ?? publicos[0];
  const [instancias, etapas, modelos, reguas, usuarios, participantes] = await Promise.all([
    ctx.db.from("whatsapp_instancias").select("id,nome,waba_id,modelo:whatsapp_instancia_modelos!inner(modo,ativo,permite_templates)")
      .eq("empresa_id", ctx.empresa).eq("ativo", true).eq("status", "conectado").not("waba_id", "is", null)
      .eq("modelo.ativo", true).eq("modelo.permite_templates", true).neq("modelo.modo", "meta_teste")
      .order("nome").returns<{ id: string; nome: string; waba_id: string }[]>(),
    ctx.db.from("crm_funil_etapas").select("id,nome").eq("empresa_id", ctx.empresa)
      .eq("is_ativo", true).eq("is_won", false).eq("is_lost", false).order("ordem"),
    ctx.db.from("whatsapp_templates").select("id,nome,waba_id,idioma,componentes")
      .eq("empresa_id", ctx.empresa).ilike("status", "approved").not("meta_id", "is", null).order("nome")
      .returns<{ id: string; nome: string; waba_id: string; idioma: string; componentes: ComponenteModelo[] }[]>(),
    ctx.db.from("whatsapp_reguas_comerciais").select("id,nome,publico,status,instancia_id").eq("empresa_id", ctx.empresa)
      .in("publico", publicos.length ? publicos : [""]).order("criada_em", { ascending: false }).limit(100)
      .returns<{ id: string; nome: string; publico: PublicoRegua; status: string; instancia_id: string }[]>(),
    ctx.db.from("empresa_usuarios").select("usuario:usuarios!inner(id,nome,ativo)").eq("empresa_id", ctx.empresa)
      .eq("ativo", true).eq("usuario.ativo", true).returns<{ usuario: { id: string; nome: string } }[]>(),
    ctx.db.from("participantes_comerciais").select("id,nome").eq("empresa_id", ctx.empresa).order("nome"),
  ]);
  if ([instancias, etapas, modelos, reguas, usuarios, participantes].some(r => r.error)) {
    throw new Error("Não foi possível carregar a configuração das réguas.");
  }
  return <main className="mx-auto max-w-6xl space-y-5">
    <nav className="flex flex-wrap gap-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
      <Link href="/erp/whatsapp" className="hover:underline">Contas e instâncias</Link>
      <Link href="/erp/whatsapp/templates" className="hover:underline">Templates</Link>
      <Link href="/erp/whatsapp/atendimento" className="hover:underline">Atendimento</Link>
    </nav>
    <header><h1 className="text-2xl font-bold">Régua de disparo</h1></header>
    <AutorizacoesRegua />
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {instancias.data?.length && inicial ? <FormularioRegua key={inicial}
        instancias={instancias.data} etapas={etapas.data ?? []} modelos={modelos.data ?? []}
        inicial={inicial} publicos={publicos} participantes={participantes.data ?? []}
        usuarios={(usuarios.data ?? []).map(u => u.usuario).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))} /> :
        <section className="space-y-3 rounded-2xl border p-5">
          <h2 className="font-bold">Nenhum número conectado para disparos</h2>
          <p className="text-sm">A régua envia pelo número da empresa conectado na Meta e usa templates aprovados. O número de teste da Meta não serve para a régua.</p>
          <Link href="/erp/whatsapp" className="inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white">Conectar número</Link>
        </section>}
      <ListaReguas reguas={reguas.data ?? []} instancias={instancias.data ?? []} />
    </div>
  </main>;
}
