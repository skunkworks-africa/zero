# Verification — 28 November 2026

Status: reviewable source, synthetic verification only; not deployed.

Base ZERO commit: `11a20de` (40-page website). Reference IBM intake at PR #99 head `8968b24f2b649e515837621e23412a500d77e620`; confirmed its intake directory matches the retrieved reference main tree before adaptation.

| Check | Observed result |
| --- | --- |
| Backend `npm ci --ignore-scripts` | Passed using committed lockfile |
| Backend `npm test` | 33 passed, 0 failed |
| Backend entry and all source syntax checks | Passed |
| App settings/host/site JSON and APIM XML syntax | Passed |
| Backend `npm audit --omit=dev --audit-level=high` | 0 reported vulnerabilities |
| Website `npm run build` | 40 pages and two synthetic manifests |
| Website `npm run check` | 40 routes, 1,989 internal links/assets, IDs/anchors/privacy guards passed |
| Website `npm run test:unit` | 4 passed |
| Website `CI=true npm test` | 49 passed, including accessibility, responsive layouts and no-network local enquiries |
| `git diff --check` | Passed |

Local runtime: Node v24.22.3. Repository CI remains Node 22 and now includes the backend suite; a remote CI run is not claimed. The first browser invocation could not launch the repository's default local `msedge` channel. Installed Chromium and used the existing CI configuration; all 49 browser tests then passed. No website source or browser-test expectation was changed to obtain this result.

Coverage includes missing/revoked/outdated consent, unchecked context, disallowed marketing subscription, nested unknown fields, forbidden evidence/destinations, malformed email/Unicode/JSON, UTF-8 streamed size limits, exact origins, JWT signature/issuer/audience/tenant/identity/expiry, all four owner routes, expiry calculation, concurrent conditional creates, changed-answer conflicts, timeout-after-commit retries, no receipt on storage failure, measurement suppression, stable conversion IDs and research exclusion from sales conversions. APIM rate policy is checked structurally only, not executed.

## Unverified release dependencies

No Function host, APIM instance, Dataverse schema/roles, Microsoft tenant, approved hosting region/cost, deletion policy, live conversion account or real destination has been provisioned or verified. Native retention deletion and requester revocation/deletion are required operational workflows, not deployed features. `expiresAt` is not claimed as automatic deletion. The live checklist in ACTIVATION.md is pending in full.

The [compliance baseline](COMPLIANCE-BASELINE.md) and [processing-register template](PROCESSING-REGISTER.template.md) define governance evidence that must exist outside source control. Their presence is not proof of applicability, legal approval, operational effectiveness, certification or production readiness.

## Selected integrations

- Dataverse: reviewed available security guidance; implemented managed-identity Web API conditional create with server-side team ownership. No connector was exposed for live metadata inspection; no live CRM action attempted.
- Sales: reviewed workflow applicability. This is backend engineering, not prospect enrichment, forecasting or outreach. Routing separates research from commercial enquiries and does not manufacture qualified leads or revenue.
- OpenAI Ads Conversions: reviewed the setup guidance and current official API contract. Added internal measurement and an unwired, tested payload preview only. No Pixel/CAPI delivery, attribution cookies, user matching or secrets.
- Semrush: inspected project/report capabilities. No paid report or project creation was needed for backend implementation; no traffic/attribution figures asserted.
- Meta: used developer documentation discovery to confirm that deduplication assumptions differ across event sources. No account mutation or event sent.
- LinkedIn: available connector is people search, not Conversions API delivery. No person lookup, enrichment, contact or upload performed. Export remains deferred.

No emails, PR comments or other external messages were sent. No paid infrastructure, production deployment, real enquiry or tracking event was created.
