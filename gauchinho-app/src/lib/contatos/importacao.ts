/**
 * Importação de contatos frios (Meus contatos) — lógica pura, usada no admin
 * e na área do parceiro (app-indicador). Contato frio NÃO é lead: só vira lead
 * quando responde e é direcionado ("Enviar para lead").
 */

export type ContactInput = {
  nome: string;
  telefone: string;
  email?: string;
  empresa?: string;
  profissao?: string;
  observacoes?: string;
  tags?: string[];
};

/** Lote por chamada de server action (limite padrão de 1 MB do corpo). */
export const IMPORT_CHUNK_SIZE = 500;

/** Mesma normalização histórica de `contatos_usuario.telefone_normalizado`. */
export function normalizarTelefoneContato(value: string) {
  const raw = value.replace(/\D/g, "");
  if (raw.startsWith("55") && (raw.length === 12 || raw.length === 13)) return raw.slice(2);
  if (raw.startsWith("0") && (raw.length === 13 || raw.length === 14)) return raw.slice(3);
  return raw;
}

function contactScore(contact: ContactInput) {
  return [contact.nome, contact.email, contact.empresa, contact.profissao, contact.observacoes]
    .filter((value) => Boolean(value?.trim()))
    .length;
}

/** Descarta telefones inválidos e consolida repetidos (fica o mais completo). */
export function consolidarContatos(items: ContactInput[]) {
  const contactsByPhone = new Map<string, ContactInput>();
  let validItemsCount = 0;
  for (const item of items) {
    const telefoneNormalizado = normalizarTelefoneContato(String(item?.telefone ?? ""));
    if (telefoneNormalizado.length < 10 || telefoneNormalizado.length > 13) continue;
    validItemsCount += 1;
    const normalized: ContactInput = {
      nome: String(item.nome ?? "").trim().slice(0, 160) || "Contato sem nome",
      telefone: String(item.telefone).trim().slice(0, 40),
      ...(item.email?.trim() ? { email: item.email.trim().slice(0, 160) } : {}),
      ...(item.empresa?.trim() ? { empresa: item.empresa.trim().slice(0, 160) } : {}),
      ...(item.profissao?.trim() ? { profissao: item.profissao.trim().slice(0, 160) } : {}),
      ...(item.observacoes?.trim() ? { observacoes: item.observacoes.trim().slice(0, 1000) } : {}),
    };
    const existing = contactsByPhone.get(telefoneNormalizado);
    if (!existing || contactScore(normalized) > contactScore(existing)) {
      contactsByPhone.set(telefoneNormalizado, normalized);
    }
  }
  return {
    contatos: Array.from(contactsByPhone, ([telefone_normalizado, item]) => ({ ...item, telefone_normalizado })),
    duplicados: validItemsCount - contactsByPhone.size,
  };
}

export function parseCsv(text: string): ContactInput[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return [];
  const headers = lines[0].split(/[;,]/).map((value) => value.trim().replace(/^"|"$/g, "").toLowerCase());
  return lines.slice(1).map((line) => {
    const values = line.split(/[;,]/).map((value) => value.trim().replace(/^"|"$/g, ""));
    const get = (...names: string[]) => values[headers.findIndex((header) => names.includes(header))] ?? "";
    return {
      nome: get("nome", "name", "nome completo"),
      telefone: get("telefone", "phone", "celular", "whatsapp"),
      email: get("email", "e-mail"),
      empresa: get("empresa", "company"),
      profissao: get("profissão", "profissao", "cargo", "occupation"),
    };
  });
}

export function parseVcf(text: string): ContactInput[] {
  const unfolded = text.replace(/\r?\n[ \t]/g, "");
  return unfolded.split(/BEGIN:VCARD/i).slice(1).map((card) => {
    const phones = [...card.matchAll(/(?:^|\n)(?:item\d+\.)?TEL(?:;[^:]*)?:([^\r\n]+)/gi)].map((match) => match[1].trim());
    return {
      nome: card.match(/(?:^|\n)FN(?:;[^:]*)?:([^\r\n]+)/i)?.[1]?.trim() ?? "",
      telefone: phones.find(Boolean) ?? "",
      email: card.match(/(?:^|\n)EMAIL(?:;[^:]*)?:([^\r\n]+)/i)?.[1]?.trim() ?? "",
      empresa: card.match(/(?:^|\n)ORG(?:;[^:]*)?:([^\r\n]+)/i)?.[1]?.trim().replace(/;$/, "") ?? "",
      profissao: card.match(/(?:^|\n)TITLE(?:;[^:]*)?:([^\r\n]+)/i)?.[1]?.trim() ?? "",
    };
  }).filter((contact) => contact.telefone);
}

export function parseArquivoContatos(nomeArquivo: string, texto: string) {
  return nomeArquivo.toLowerCase().endsWith(".vcf") ? parseVcf(texto) : parseCsv(texto);
}

/** Resultado de `navigator.contacts.select(["name","tel","email"], { multiple: true })`. */
export type ContatoSeletor = { name?: string[]; tel?: string[]; email?: string[] };

export function contatosDoSeletor(selecionados: ContatoSeletor[]): ContactInput[] {
  return selecionados.flatMap((contato) => {
    const telefone = (contato.tel ?? []).map((value) => value.trim()).find((value) => normalizarTelefoneContato(value).length >= 10);
    if (!telefone) return [];
    return [{
      nome: (contato.name ?? []).map((value) => value.trim()).find(Boolean) ?? "",
      telefone,
      email: (contato.email ?? []).map((value) => value.trim()).find(Boolean) ?? "",
    }];
  });
}

/** Contact Picker API: hoje só no Chrome do Android (contexto seguro). */
export function suportaSeletorContatos(nav: unknown): boolean {
  const contacts = (nav as { contacts?: { select?: unknown } } | undefined)?.contacts;
  return typeof contacts?.select === "function";
}

export function dividirEmLotes<T>(items: T[], tamanho = IMPORT_CHUNK_SIZE): T[][] {
  const lotes: T[][] = [];
  for (let start = 0; start < items.length; start += tamanho) lotes.push(items.slice(start, start + tamanho));
  return lotes;
}
