# ZERO secure intake — review implementation

**Collection disabled. Not deployed.** Separate Azure Functions v4 / Node 22 package for `POST /api/zero/submissions`. The existing 40-page site, local download behaviour, CSP and privacy notice are unchanged. No paid resources, live records, external messages, pixels or advertising exports are created by this change.

Adapted from [www PR #99](https://github.com/skunkworks-africa/www/pull/99), reference head `8968b24f2b649e515837621e23412a500d77e620`, and ZERO's [activation contract](../../docs/SUBMISSION-ACTIVATION.md). Dedicated ZERO configuration, identities, table and routing replace the IBM business/KYC contract. Do not reuse IBM runtime permissions or table names.

## Trust and acceptance

1. A future same-origin HTTPS reverse proxy routes `/api/zero/submissions` through an approved Microsoft gateway. GitHub Pages alone cannot host this route. Hosting remains a release blocker.
2. APIM applies per-client, aggregate and daily limits, removes caller Authorization and obtains its own managed-identity token. Origin is a browser restriction, not authentication. Direct requests still require the exact gateway's signed app-only token.
3. Function validates issuer, tenant, audience, app and object IDs, expiry, exact origin, JSON content type, encoding, actual streamed bytes (16 KiB) and the closed schema.
4. A separate runtime managed identity conditionally creates one private, user/team-owned Dataverse record. Owner team comes only from server configuration. Enquiry, consent, received/expiry times, routing and internal measurement are one atomic write.
5. `201` means durable acceptance; `200` is a retry of the same key and canonical payload; `409` means the key was reused with different answers; `503` is disabled or unconfirmed acceptance. No email delivery, expert notification, booked appointment or completed sale is implied.

The random UUID v4 `Idempotency-Key` is the record GUID. `If-None-Match: *` prevents overwrite across processes. After a timeout retry the same key and payload. This is request deduplication, not identity matching: a fresh key can represent another enquiry from the same person. Do not merge people by email or suppress genuine repeat requests. Idempotency ends when the record is deleted; after deletion the client must not replay an old request.

## Request contract

```json
{
  "schemaVersion": "1",
  "kind": "service",
  "topic": "ZERO Proof",
  "nextStep": "Explain my options",
  "email": "synthetic@example.com",
  "name": "Synthetic Contact",
  "privacy": {"version": "REVIEWED_VERSION", "acknowledged": true},
  "consent": {"context": false, "measurement": false, "marketing": false}
}
```

`name` is optional; email is required for online enquiries. There is no free-text evidence, upload, browser-selected destination, tenant, team, arbitrary URL or client timestamp. Unknown fields at every level fail validation. Topic/page choices are frozen from the website and checked for drift in tests. Next steps mirror the current form. Local-download consent is never accepted as online consent.

| Kind | Intended CRM work | Server team setting |
| --- | --- | --- |
| service | New service enquiry / qualification | `ZERO_SERVICE_TEAM_ID` |
| assessment | Assessment scoping | `ZERO_ASSESSMENT_TEAM_ID` |
| research | Structured insight/correction follow-up | `ZERO_RESEARCH_TEAM_ID` |
| expert | Expert assistance request | `ZERO_EXPERT_TEAM_ID` |

Research topics and the research next step must use `research`; scope assessment and expert conversation choices require their matching kinds. Research feedback initiates follow-up, not an evidence upload. CRM staff work the dedicated intake table; this implementation does not automatically create contacts, opportunities, subscriptions or standard Lead rows. Verify owner-team visibility and any desired downstream business process in staging.

Optional `context` requires `consent.context: true`. Supported fields: `page` (an exact known path), `assessment` (five permitted answer codes), `pricing` (`plan`, `months`, `baseline` from the existing calculator). No calculated price or score is trusted from the browser. All examples and test identifiers are synthetic.

## Conversion measurement

Measurement is internal and opt-in. Without measurement consent the record holds only `{"status":"suppressed"}`. With consent, the atomically stored ledger contains a stable event ID, server time, kind, and `lead_created` for commercial enquiries or `research_feedback_received` for research. Count distinct event IDs, not POSTs, clicks or downloads. Do not call these qualified leads, revenue or verified advertising attribution.

`previewOpenAIEvent` is a pure, unwired payload preview using the documented `id`, `type`, `timestamp_ms`, `action_source`, `source_url`, `opt_out` and `data` fields. It requires current consent and a trusted configured HTTPS origin, rejects stale events, and carries no email, IP, cookie or browser-provided URL. There is no exporter or secret setting to accidentally enable. No Pixel ID has been selected. The canonical `/contact/` source is a fallback, not a claim of captured browser attribution.

OpenAI, Meta and LinkedIn exports remain unimplemented/disabled pending independent privacy and account approvals. No raw or hashed identifiers, `oppref`, `obref`, IP addresses or user agents are collected for matching. A future exporter must use a durable delivery ledger with provider-specific deduplication, current consent/revocation checks, bounded retries, expiry and deletion handling. Do not assume all platforms deduplicate repeated server-only events. OpenAI browser/server pairing must share the Pixel ID and event identifier. Never dispatch advertising calls synchronously from intake.

No page/content views are instrumented because this is a disabled backend. Cart, checkout, orders, registration, subscriptions, trials and booked appointments have no confirmed success boundary here and are intentionally omitted. No marketing subscription exists; `marketing: true` is rejected. Semrush supplies search intelligence, not a submission destination: future campaign analysis should consume aggregated, approved conversion totals, never enquiry records. The available LinkedIn connector searches people; it is not a conversion-delivery connector and is not used to enrich enquirers.

## Verification

```sh
cd edge/zero-intake
npm ci --ignore-scripts
npm test
npm run check
```

Synthetic tests exercise validation, consent, routing, atomic retry/concurrency, persistence failures, JWT trust boundaries, body limits, measurement and static APIM policy structure. They do not verify live Azure/Dataverse access, Function host operation, real gateway throttling, retention jobs or advertising delivery. See [activation and operations](docs/ACTIVATION.md) and [verification record](docs/VERIFICATION.md).

## References

- [Dataverse conditional operations](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/perform-conditional-operations-using-web-api)
- [Managed identity application users](https://learn.microsoft.com/en-us/power-platform/admin/manage-application-users)
- [Azure Functions Node HTTP streaming](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-node)
- [APIM managed identity](https://learn.microsoft.com/en-us/azure/api-management/authentication-managed-identity-policy)
- [OpenAI conversion event contract](https://developers.openai.com/ads/conversions-api)
- [Meta deduplication limitations](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events)

Before any deployment, review privacy, security, consent and data handling requirements against the actual destination and approved operating model.

The minimum governance target is defined in the [compliance baseline](docs/COMPLIANCE-BASELINE.md). Complete and approve the [processing register template](docs/PROCESSING-REGISTER.template.md) outside the public repository before staging acceptance. These documents establish alignment targets; they do not claim legal compliance or certification.
