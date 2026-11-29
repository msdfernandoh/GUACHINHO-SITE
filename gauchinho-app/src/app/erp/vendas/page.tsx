import AdminVendasPage from "@/app/admin/vendas/page";
import { AtalhoReguaWhatsapp } from "@/components/erp/atalho-regua-whatsapp";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function VendasPage() {
  return <>
    <AtalhoReguaWhatsapp publico="boletos" />
    <AdminVendasPage />
  </>;
}
