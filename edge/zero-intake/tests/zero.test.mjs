import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateSubmission, ContractError, nextSteps} from '../src/contract.mjs';
import {measurementFor, previewOpenAIEvent} from '../src/measurement.mjs';
import {loadConfig} from '../src/config.mjs';
import {createHandler} from '../src/handler.mjs';
import {createDataverseStore} from '../src/dataverse-store.mjs';
import {env, valid, key, request} from './helpers.mjs';
import {interests} from '../../../src/model.mjs';
import {pages, contactForm} from '../../../src/content.mjs';
const validate = p => validateSubmission(p, {privacyVersion:env.ZERO_PRIVACY_VERSION});
const receivedAt = '2026-11-28T12:00:00.000Z';
test('API topic/page snapshot and next steps match the actual site', () => {
  const site = JSON.parse(readFileSync(new URL('../src/site-contract.json', import.meta.url)));
  assert.deepEqual(site.topics, interests); assert.deepEqual(site.paths, [...pages.map(p=>p.path), "/sitemap/"]);
  for (const step of nextSteps) assert.ok(contactForm().includes(`<option>${step}</option>`));
});
test('all four routes accept minimal, bounded, synthetic submissions', () => {
  for (const kind of ['service','assessment','research','expert']) {
    const p = valid(); p.kind = kind;
    if (kind === 'research') p.topic = 'Research insight';
    assert.equal(validate(p).kind,kind);
  }
});
test('missing/revoked/outdated consent and marketing subscription are rejected', () => {
  for (const mutate of [p=>delete p.privacy, p=>p.privacy.acknowledged=false,
    p=>p.privacy.version='local-only',p=>delete p.consent,p=>p.consent.measurement='true',p=>p.consent.marketing=true]) {
    const p=valid(); mutate(p); assert.throws(()=>validate(p),ContractError);
  }
});
test('unknown properties, destinations, evidence and invalid email/name fail closed', () => {
  for (const mutate of [p=>p.destination='https://evil.example',p=>p.tenant='other',p=>p.attachments=[],
    p=>p.privacy.secret='bad',p=>p.consent.extra=true,p=>p.email='a\r\nb@example.com',
    p=>p.email='bad',p=>p.email='a'.repeat(65)+'@example.com',p=>p.name='x'.repeat(81),
    p=>p.name='\ud800',p=>p.name='<script>',p=>p.topic='Unknown',p=>p.nextStep='Execute test']) {
    const p=valid(); mutate(p); assert.throws(()=>validate(p),ContractError);
  }
});
test('context requires explicit opt-in and bounded schema without URLs or arbitrary evidence', () => {
  const p=valid(); p.context={page:'/contact/'};
  assert.throws(()=>validate(p),ContractError); p.consent.context=true;
  p.context.assessment=['unknown','planned','tested','implemented','unknown'];
  p.context.pricing={plan:'Foundation',months:3,baseline:false}; assert.deepEqual(validate(p).context,p.context);
  for (const context of [{page:'/contact/?email=secret'},{page:'https://evil.example'},
    {assessment:['unknown']},{pricing:{plan:'Scale',months:0,baseline:true}},{evidence:'secret'}]) {
    assert.throws(()=>validate({...p,context}),ContractError);
  }
});
test('research cannot inflate leads; expert and assessment next steps cannot misroute', () => {
  for (const nextStep of ['Share a research insight','Arrange an expert conversation','Scope an assessment'])
    assert.throws(()=>validate({...valid(),nextStep}),ContractError);
  assert.throws(()=>validate({...valid(),topic:'Report a correction'}),ContractError);
});
test('atomic records carry server routing, receipt time, expiry and consent-gated measurement', async () => {
  const config=loadConfig(env).dataverse;
  for (const kind of ['service','assessment','research','expert']) {
    const p=valid(); p.kind=kind; if(kind==='research')p.topic='Research insight'; p.consent.measurement=true;
    let record;
    const persist=createDataverseStore(config,{now:()=>receivedAt,credential:{getToken:async()=>({token:'synthetic'})},fetchImpl:async(_,init)=>{record=JSON.parse(init.body);return new Response(null,{status:204});}});
    await persist({key,digest:'a'.repeat(64),payload:validate(p)});
    assert.equal(record['ownerid@odata.bind'],`/teams(${config.routes[kind]})`);
    assert.equal(record[config.columns.route],kind);
    assert.equal(record[config.columns.receivedAt],receivedAt);
    assert.equal(record[config.columns.expiresAt],'2026-12-28T12:00:00.000Z');
    const m=JSON.parse(record[config.columns.measurement]);
    assert.equal(m.event,kind==='research'?'research_feedback_received':'lead_created');
    assert.ok(!JSON.stringify(m).includes(p.email));
  }
});
test('measurement is suppressed without opt-in and stable on retry', () => {
  const p=valid(); assert.deepEqual(measurementFor(p,key,receivedAt),{status:'suppressed'});
  p.consent.measurement=true;
  assert.deepEqual(measurementFor(p,key,receivedAt),measurementFor(p,key,receivedAt));
});
test('OpenAI preview requires current consent; no PII, arbitrary source or stale events', () => {
  const p=valid();p.consent.measurement=true;
  const m=measurementFor(p,key,receivedAt), options={canonicalOrigin:'https://zero.example.test',currentConsent:true,now:Date.parse(receivedAt)};
  const event=previewOpenAIEvent(m,options);
  assert.equal(event.type,'lead_created'); assert.equal(event.id,`zero-${key}`);
  assert.equal(event.source_url,'https://zero.example.test/contact/'); assert.equal(event.opt_out,true);
  assert.equal(event.user,undefined); assert.equal(event.oppref,undefined);
  assert.equal(previewOpenAIEvent(m,{...options,currentConsent:false}),null);
  assert.equal(previewOpenAIEvent(m,{...options,now:options.now+8*86400000}),null);
  assert.throws(()=>previewOpenAIEvent(m,{...options,canonicalOrigin:'https://zero.example.test/?secret'}));
  assert.equal(previewOpenAIEvent({...m,event:'research_feedback_received'},options),null);
});
test('destination failure cannot report acceptance or emit measurement', async () => {
  let calls=0;
  const handler=createHandler({config:loadConfig(env),verifyGateway:async()=>{},persist:async()=>{calls++;throw Error('private');}});
  const response=await handler(request());assert.equal(response.status,503);assert.equal(calls,1);
  assert.equal(response.jsonBody.received,undefined);
});
test('APIM template enforces aggregate, client and daily limits before gateway authentication', () => {
  const xml=readFileSync(new URL('../docs/apim-policy.template.xml',import.meta.url),'utf8');
  assert.equal((xml.match(/<rate-limit-by-key/g)||[]).length,2);
  assert.ok(xml.includes('<quota-by-key'));assert.ok(xml.indexOf('<rate-limit-by-key')<xml.indexOf('<authentication-managed-identity'));
  assert.ok(xml.includes('context.Request.IpAddress'));assert.ok(!xml.includes('X-Forwarded-For'));
});
test('timeout after durable commit then concurrent handler retries retain one measurement', async () => {
  const config=loadConfig(env), records=new Map(); let loseResponse=true;
  const persist=createDataverseStore(config.dataverse,{
    now:()=>receivedAt,credential:{getToken:async()=>({token:'synthetic'})},
    fetchImpl:async(url,init)=>{
      if(init.method==='PATCH') {
        if(records.has(url))return new Response(null,{status:412});
        records.set(url,JSON.parse(init.body));
        if(loseResponse){loseResponse=false;throw new Error('simulated timeout after commit');}
        return new Response(null,{status:204});
      }
      return new Response(JSON.stringify(records.get(url.split('?')[0])));
    }
  });
  const handler=createHandler({config,verifyGateway:async()=>{},persist});
  const p=valid();p.consent.measurement=true;const body=JSON.stringify(p);
  assert.equal((await handler(request({body}))).status,503);
  const responses=await Promise.all(Array.from({length:4},()=>handler(request({body}))));
  assert.ok(responses.every(r=>r.status===200 && r.jsonBody.duplicate));
  assert.equal(records.size,1);
  const m=JSON.parse([...records.values()][0][config.dataverse.columns.measurement]);
  assert.equal(m.eventId,`zero-${key}`);
  p.consent.measurement=false;
  assert.equal((await handler(request({body:JSON.stringify(p)}))).status,409);
  // Consent withdrawal is a verified staff workflow, not an unauthenticated overwrite.
});
test('template stays disabled and never embeds operational approvals or destinations', () => {
  const settings=JSON.parse(readFileSync(new URL('../docs/app-settings.template.json',import.meta.url)));
  assert.equal(loadConfig(settings),null);
  for(const [key,value] of Object.entries(settings))
    if(key.startsWith('ZERO_') && key!=='ZERO_INTAKE_ENABLED')assert.equal(value,'');
});
test('compliance artifacts remain fail-closed and cannot be mistaken for approval', () => {
  const baseline=readFileSync(new URL('../docs/COMPLIANCE-BASELINE.md',import.meta.url),'utf8');
  const register=readFileSync(new URL('../docs/PROCESSING-REGISTER.template.md',import.meta.url),'utf8');
  for(const requirement of ['public collection remains disabled','not legal advice','Alignment is not certification',
    'POPIA','GDPR','ISO/IEC 27001:2022','ISO/IEC 27701:2025','NIST CSF 2.0','OWASP ASVS 5.0.0','WCAG 2.2'])
    assert.ok(baseline.includes(requirement),requirement);
  assert.ok(baseline.includes('Prohibited without independent evidence'));
  assert.ok(register.includes('every `TBD` item blocks production activation'));
  for(const requirement of ['Responsible party / controller legal name','Lawful basis by jurisdiction',
    'Cross-border transfers and mechanism','Native deletion policy/job','Breach assessment procedure','DPIA/PIA required?'])
    assert.ok(register.includes(requirement),requirement);
  assert.ok(!register.includes('APPROVED —'));
});
