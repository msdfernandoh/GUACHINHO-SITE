import { ErpAssembleiasPage } from "@/components/erp/erp-assembleias-page";
import { AtalhoReguaWhatsapp } from "@/components/erp/atalho-regua-whatsapp";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Page({
  searchParams = Promise.resolve({}),
}: {
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  return <>
    <AtalhoReguaWhatsapp publico="contemplacoes" />
    <ErpAssembleiasPage searchParams={searchParams} />
  </>;
}
