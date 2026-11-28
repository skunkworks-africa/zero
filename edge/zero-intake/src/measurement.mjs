// Durable internal measurement only. No SDK, pixel, network client or ad export.
// This object is written in the SAME conditional create as the accepted enquiry.
export function measurementFor(payload, key, receivedAt) {
  if (!payload.consent.measurement) return {status:'suppressed'};
  return {status:'internal-only', eventId:`zero-${key}`, occurredAt:receivedAt,
    event:payload.kind === 'research' ? 'research_feedback_received' : 'lead_created',
    kind:payload.kind};
}
// Pure preview for a future, separately approved exporter. Never called by intake.
// No user matching, cookies or arbitrary URLs are collected by this implementation.
export function previewOpenAIEvent(measurement, {canonicalOrigin, currentConsent, now = Date.now()} = {}) {
  if (!currentConsent || measurement.status !== 'internal-only' || measurement.event !== 'lead_created') return null;
  const url = new URL(canonicalOrigin);
  if (url.protocol !== 'https:' || url.origin !== canonicalOrigin) throw new Error('Approved canonical origin required');
  const timestamp = Date.parse(measurement.occurredAt);
  if (!Number.isFinite(timestamp) || timestamp > now || now - timestamp > 7*86400000) return null;
  return {id:measurement.eventId, type:'lead_created', timestamp_ms:timestamp,
    action_source:'web', source_url:`${url.origin}/contact/`, opt_out:true, data:{type:'customer_action'}};
}
