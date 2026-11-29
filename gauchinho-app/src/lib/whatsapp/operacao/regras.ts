import { z } from "zod";

export const idSchema = z.string().uuid();
export const numeroSchema = z.string().trim().max(30).transform(v => {
  const digitos = v.replace(/\D/g, "");
  return !v.startsWith("+") && (digitos.length === 10 || digitos.length === 11) ? "55" + digitos : digitos;
})
  .pipe(z.string().regex(/^[1-9]\d{7,14}$/));
export const etapaSchema = z.object({
  ordem: z.number().int().min(1).max(20), espera_horas: z.number().int().min(0).max(8760),
  template_id: idSchema, variaveis: z.record(z.string(), z.string().max(500)).default({}),
});
export const publicosRegua = {
  leads: "Leads do CRM",
  contatos: "Meus contatos",
  boletos: "Boletos mensais",
  extratos: "Extrato mensal",
  contemplacoes: "Contemplações",
} as const;
export type PublicoRegua = keyof typeof publicosRegua;
export function cabecalhoRegua(publico: PublicoRegua): "image" | "document" | null {
  if (publico === "contemplacoes") return "image";
  if (publico === "boletos" || publico === "extratos") return "document";
  return null;
}
export const reguaSchema = z.object({
  nome: z.string().trim().min(2).max(120), instancia_id: idSchema, etapa_crm_id: idSchema.nullable().default(null),
  publico: z.enum(["leads", "contatos", "boletos", "extratos", "contemplacoes"]).default("leads"),
  participante_id: idSchema.nullable().default(null),
  dia_mensal: z.number().int().min(1).max(28).default(1),
  resposta_tipo: z.enum(["image", "video"]).nullable().default(null),
  resposta_legenda: z.string().max(1024).nullable().default(null),
  responsavel_id: idSchema.nullable().default(null), origem: z.string().trim().max(100).nullable().default(null),
  hora_inicio: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), hora_fim: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  dias: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  intervalo_segundos: z.number().int().min(60).max(3600).default(60),
  etapas: z.array(etapaSchema).min(1).max(20),
}).refine(v => v.hora_inicio < v.hora_fim, "O fim deve ser posterior ao início.")
  .refine(v => !cabecalhoRegua(v.publico) || (v.etapas.length === 1 && !v.resposta_tipo), "Envios de serviço usam uma etapa com o anexo da operação.")
  .refine(v => v.etapas.every((e, i) => e.ordem === i + 1), "As etapas precisam estar em ordem contínua.");
export type Regua = z.infer<typeof reguaSchema> & { id: string; empresa_id: string; status: string; criado_por_id: string };
export type Etapa = z.infer<typeof etapaSchema> & { id: string; empresa_id: string; regua_id: string };
export type LeadComercial = { id: string; empresa_id: string; nome: string; whatsapp: string; etapa_id: string | null; srd_responsavel_id: string | null; origem: string | null; fechado: boolean; fechado_at?: string | null; perdido_at: string | null; status: string; evento_id?: string | null };

// Adaptado de DK regua-commercial-rules: fase/vendedor/unidade passam a ser etapa/responsável/empresa.
export function leadElegivel(regua: Pick<Regua, "empresa_id" | "etapa_crm_id" | "responsavel_id" | "origem">, lead: LeadComercial | null) {
  return !!lead && lead.empresa_id === regua.empresa_id && lead.etapa_id === regua.etapa_crm_id
    && !lead.fechado && !lead.fechado_at && !lead.perdido_at
    && !/fechado|ganho|perdido|cancelad|arquivad/i.test(lead.status)
    && (!regua.responsavel_id || lead.srd_responsavel_id === regua.responsavel_id)
    && (!regua.origem || lead.origem === regua.origem);
}
// Adaptado de DK reguaNextSendWindow. DateTimeFormat evita assumir offset fixo do fuso.
export function janelaAberta(regua: Pick<Regua, "hora_inicio" | "hora_fim" | "dias">, now = new Date()) {
  const partes = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Cuiaba", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map(p => [p.type, p.value]));
  const dia = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(partes.weekday);
  const hora = `${partes.hour}:${partes.minute}`;
  return regua.dias.includes(dia) && hora >= regua.hora_inicio && hora < regua.hora_fim;
}
export type ComponenteModelo = { type?: string; text?: string; format?: string; buttons?: { type?: string; url?: string }[] };
// Adapta a validação de placeholders do DK. Falha fechada em layouts ainda não suportados.
type AnexoModelo = { tipo: "image" | "document"; id: string; nome?: string };
type ParametroModelo = { type: "text"; text: string }
  | { type: "image"; image: { id: string } }
  | { type: "document"; document: { id: string; filename?: string } };
export function prepararModelo(componentes: ComponenteModelo[], mapa: Record<string, string>, valores: Record<string, string>, anexo?: AnexoModelo) {
  const saida: { type: string; parameters: ParametroModelo[] }[] = [];
  let anexado = false;
  for (const componente of componentes) {
    const tipo = componente.type?.toUpperCase();
    const formato = componente.format?.toUpperCase();
    if (tipo === "HEADER" && formato && formato !== "TEXT") {
      if (!anexo || formato !== anexo.tipo.toUpperCase()) throw new Error("O cabeçalho do modelo é incompatível com o anexo.");
      const parametro: ParametroModelo = anexo.tipo === "image"
        ? { type: "image", image: { id: anexo.id } }
        : { type: "document", document: { id: anexo.id, filename: anexo.nome } };
      saida.push({ type: "header", parameters: [parametro] });
      anexado = true;
      continue;
    }
    if (componente.buttons?.some(b => /\{\{/.test(b.url || ""))) throw new Error("Botão com variável exige adaptação antes de usar nesta régua.");
    if (!["HEADER", "BODY"].includes(tipo || "")) continue;
    const placeholders = [...new Set([...(componente.text || "").matchAll(/\{\{(.*?)\}\}/g)].map(m => m[1]))];
    if (!placeholders.length) continue;
    if (placeholders.some(p => !/^\d+$/.test(p))) throw new Error("Selecione um modelo com variáveis numéricas.");
    const posicoes = placeholders.sort((a, b) => Number(a) - Number(b));
    if (posicoes.some((p, i) => Number(p) !== i + 1)) throw new Error("Variáveis do modelo fora de sequência.");
    const parameters = posicoes.map(p => {
      const fonte = mapa[`${tipo?.toLowerCase()}.${p}`] || mapa[p];
      const texto = fonte?.startsWith("literal:") ? fonte.slice(8) : valores[fonte];
      if (!texto?.trim()) throw new Error(`Preencha a variável ${tipo} {{${p}}}.`);
      return { type: "text" as const, text: texto.trim().slice(0, 1024) };
    });
    saida.push({ type: tipo!.toLowerCase(), parameters });
  }
  if (anexo && !anexado) throw new Error("Selecione um modelo com o cabeçalho de mídia exigido.");
  return saida;
}
export type ConversaAcesso = { empresa_id: string; instancia_id: string; responsavel_id: string | null; fila_id: string | null };
export function podeResponderLivre(conversa: { status: string; ultima_recebida_em: string | null }, agora = Date.now()) {
  const recebida = conversa.ultima_recebida_em ? Date.parse(conversa.ultima_recebida_em) : NaN;
  return conversa.status === "aberta" && recebida <= agora && agora - recebida < 86_400_000;
}
export function podeVerConversa(conversa: ConversaAcesso, escopo: { empresa: string; usuario: string; gestor: boolean; proprios: boolean; instancias: string[]; filas: string[] }) {
  if (conversa.empresa_id !== escopo.empresa) return false;
  if (escopo.gestor && !escopo.proprios) return true;
  if (!escopo.instancias.includes(conversa.instancia_id)) return false;
  if (conversa.responsavel_id === escopo.usuario) return true;
  return !escopo.proprios && !conversa.responsavel_id && !!conversa.fila_id && escopo.filas.includes(conversa.fila_id);
}
