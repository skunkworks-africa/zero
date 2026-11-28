export const origin = 'https://forms.example.test';
export const key = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
export const env = {
  ZERO_INTAKE_ENABLED: 'true',
  ZERO_GATEWAY_TENANT_ID: '11111111-1111-4111-8111-111111111111',
  ZERO_GATEWAY_CLIENT_ID: '22222222-2222-4222-8222-222222222222',
  ZERO_GATEWAY_OBJECT_ID: '33333333-3333-4333-8333-333333333333',
  ZERO_INTAKE_API_AUDIENCE: '44444444-4444-4444-8444-444444444444',
  ZERO_PRIVACY_VERSION: 'synthetic-review-v1',
  ZERO_ALLOWED_ORIGINS: origin,
  ZERO_DATAVERSE_URL: 'https://synthetic.crm14.dynamics.com',
  ZERO_DATAVERSE_ENTITY_SET: 'synthetic_zerosubmissions',
  ZERO_DATAVERSE_REFERENCE_COLUMN: 'synthetic_reference',
  ZERO_DATAVERSE_DIGEST_COLUMN: 'synthetic_digest',
  ZERO_DATAVERSE_PAYLOAD_COLUMN: 'synthetic_payload',
  ZERO_DATAVERSE_RECEIVED_COLUMN: 'synthetic_receivedat'
};
Object.assign(env, {
  ZERO_PRIVACY_APPROVAL: 'synthetic-privacy', ZERO_HOSTING_APPROVAL: 'synthetic-hosting',
  ZERO_LIVE_ACCEPTANCE_APPROVAL: 'synthetic-acceptance', ZERO_ABUSE_APPROVAL: 'synthetic-abuse',
  ZERO_RETENTION_APPROVAL: 'synthetic-retention', ZERO_RETENTION_DAYS: '30',
  ZERO_DATAVERSE_ROUTE_COLUMN: 'synthetic_route', ZERO_DATAVERSE_MEASUREMENT_COLUMN: 'synthetic_measurement',
  ZERO_DATAVERSE_EXPIRES_COLUMN: 'synthetic_expiresat',
  ...Object.fromEntries(['SERVICE','ASSESSMENT','RESEARCH','EXPERT'].map((kind, i) => [`ZERO_${kind}_TEAM_ID`, `${i+5}`.repeat(8)+'-5555-4555-8555-555555555555']))
});
export const valid = () => ({
  schemaVersion: '1', kind: 'service', topic: 'ZERO Proof', nextStep: 'Explain my options',
  email: 'test@example.com', name: 'Synthetic Contact',
  privacy: {version: env.ZERO_PRIVACY_VERSION, acknowledged: true},
  consent: {context: false, measurement: false, marketing: false}
});
export function request({method = 'POST', headers = {}, body = JSON.stringify(valid()), chunks} = {}) {
  return {
    method,
    headers: new Headers({Origin: origin, 'Content-Type': 'application/json', Authorization: 'Bearer synthetic-not-a-real-token', 'Idempotency-Key': key, ...headers}),
    body: (async function* () { for (const chunk of chunks ?? [Buffer.from(body)]) yield chunk; })()
  };
}
