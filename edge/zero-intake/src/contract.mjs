import {readFileSync} from 'node:fs';
const site = JSON.parse(readFileSync(new URL('./site-contract.json', import.meta.url)));
export const kinds = ['service', 'assessment', 'research', 'expert'];
export const nextSteps = ['Explain my options', 'Arrange an expert conversation', 'Scope an assessment', 'Prepare a proposal', 'Share a research insight', 'Request more information'];
export class ContractError extends Error {
  constructor() { super('Invalid submission'); this.fieldErrors = {submission: 'Check required fields, choices and consent'}; }
}
const fail = () => { throw new ContractError(); };
function object(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).some(k => !keys.includes(k))) fail();
}
function text(value, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max || !value.isWellFormed() || /[\u0000-\u001f\u007f<>]/u.test(value)) fail();
  return value.trim();
}
export function validateSubmission(input, {privacyVersion}) {
  object(input, ['schemaVersion','kind','topic','nextStep','email','name','privacy','consent','context']);
  if (input.schemaVersion !== '1' || !kinds.includes(input.kind) || !site.topics.includes(input.topic) || !nextSteps.includes(input.nextStep)) fail();
  // Research/correction cannot masquerade as a sales conversion.
  const research = ['Research insight','Report a correction'].includes(input.topic) || input.nextStep === 'Share a research insight';
  if (research !== (input.kind === 'research')) fail();
  if (input.nextStep === 'Scope an assessment' && input.kind !== 'assessment') fail();
  if (input.nextStep === 'Arrange an expert conversation' && input.kind !== 'expert') fail();
  const email = text(input.email, 254);
  if (!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(email) || email.split('@')[0].length > 64 || email.startsWith('.') || email.includes('..')) fail();
  object(input.privacy, ['version','acknowledged']);
  if (input.privacy.version !== privacyVersion || input.privacy.acknowledged !== true) fail();
  object(input.consent, ['context','measurement','marketing']);
  if (typeof input.consent.context !== 'boolean' || typeof input.consent.measurement !== 'boolean' || input.consent.marketing !== false) fail();
  const result = {schemaVersion:'1', kind:input.kind, topic:input.topic, nextStep:input.nextStep, email,
    ...(input.name === undefined ? {} : {name:text(input.name,80)}),
    privacy:{version:privacyVersion, acknowledged:true},
    consent:{context:input.consent.context, measurement:input.consent.measurement, marketing:false}};
  if (input.context !== undefined) {
    if (!input.consent.context) fail();
    object(input.context, ['page','assessment','pricing']);
    const context = {};
    if (input.context.page !== undefined) {
      if (!site.paths.includes(input.context.page)) fail();
      context.page = input.context.page;
    }
    if (input.context.assessment !== undefined) {
      const values = input.context.assessment;
      if (!Array.isArray(values) || values.length !== 5 || values.some(v => !['unknown','planned','implemented','tested'].includes(v))) fail();
      context.assessment = [...values];
    }
    if (input.context.pricing !== undefined) {
      const p = input.context.pricing; object(p, ['plan','months','baseline']);
      if (!['Foundation','Growth','Scale'].includes(p.plan) || ![3,6,12].includes(p.months) || typeof p.baseline !== 'boolean') fail();
      context.pricing = {plan:p.plan, months:p.months, baseline:p.baseline};
    }
    result.context = context;
  }
  return result;
}
