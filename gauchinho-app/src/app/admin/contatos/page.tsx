import { listContactOwnerOptions, listMyContactFilterOptions, listMyContacts } from "./actions";
import { requireStaffAdmin } from "@/lib/auth/require-staff-admin";
import ContactsClient from "./ui";
import { AtalhoReguaWhatsapp } from "@/components/erp/atalho-regua-whatsapp";

export const dynamic = "force-dynamic";
export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; empresa?: string; profissao?: string; tag?: string; dono?: string }>;
}) {
  await requireStaffAdmin();
  const params = await searchParams;
  const page = Number(params.page);
  const filters = {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    empresa: params.empresa,
    profissao: params.profissao,
    tag: params.tag,
    dono: params.dono,
  };
  const [result, filterOptions, ownerOptions] = await Promise.all([
    listMyContacts(filters),
    listMyContactFilterOptions(filters.dono),
    listContactOwnerOptions(),
  ]);
  return <>
    <AtalhoReguaWhatsapp publico="contatos" />
    <ContactsClient key={`${result.dono}:${result.page}:${filters.empresa ?? ""}:${filters.profissao ?? ""}:${filters.tag ?? ""}`} initialContacts={result.contacts as never[]} total={result.total} page={result.page} pageSize={result.pageSize} filters={{ ...filters, dono: result.dono }} filterOptions={filterOptions} ownerOptions={ownerOptions} donos={result.donos} />
  </>;
}
