// Reaproveitado de SISTEMADK lib/whatsapp/weekly-summary-service.ts; adaptador do ERP separado.
export type WeeklySummaryMessage = { id: string; created_at: string; direction: string; body: string | null; message_type: string; status?: string | null };
export const WEEKLY_SUMMARY_MAX_MESSAGES = 500;
const MAX_TRANSCRIPT_CHARS = 48000;
export function buildWeeklySummaryTranscript(messages: WeeklySummaryMessage[], now: Date) {
  const end = now.getTime(), start = end - 7 * 24 * 60 * 60 * 1000
  const eligible = messages.filter(m => {
    const at = Date.parse(m.created_at)
    return at >= start && at <= end && ['inbound', 'outbound'].includes(m.direction)
      && !(m.direction === 'outbound' && ['failed', 'error', 'pending', 'queued', 'sending'].includes(m.status ?? ''))
  }).sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
  const selected: string[] = []
  let size = 0, contentTruncated = false
  for (const m of eligible.slice(-WEEKLY_SUMMARY_MAX_MESSAGES).reverse()) {
    // Never read/download attachments or invent their contents.
    const content = ['text', 'template', 'button', 'interactive', 'reaction'].includes(m.message_type) ? (m.body ?? '') : `[${m.message_type}: conteúdo de mídia não analisado]`
    const cleaned = content.replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, '[e-mail]')
      .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento]')
      .replace(/(?:\+?55[ .-]?)?\(?\d{2}\)?[ .-]?9?\d{4}[ .-]?\d{4}\b/g, '[telefone]')
      .replace(/\b(senha|password|token|api[_ -]?key|secret)\s*[:=]\s*\S+/gi, '$1: [oculto]')
    if (cleaned.length > 3000) contentTruncated = true
    const line = JSON.stringify({ at: m.created_at, speaker: m.direction === 'inbound' ? 'Cliente' : 'Equipe', text: cleaned.slice(0, 3000) })
    if (size + line.length > MAX_TRANSCRIPT_CHARS) break
    size += line.length; selected.push(line)
  }
  return {
    transcript: selected.reverse().join('\n'), message_count: selected.length,
    truncated: contentTruncated || selected.length < eligible.length,
    period_start: new Date(start).toISOString(), period_end: now.toISOString(),
  }
}
