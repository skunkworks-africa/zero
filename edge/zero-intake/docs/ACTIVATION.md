# Activation and operations — blocked until verified

This document is a runbook, not evidence that any check passed. No deployment script or production workflow is supplied. No Azure tenant, subscription, region, legal entity, hosting tier, CRM environment or owner is inferred from historical projects.

Apply the [ZERO compliance baseline](COMPLIANCE-BASELINE.md) and complete the [processing register](PROCESSING-REGISTER.template.md) in the controlled governance system. Alignment to a standard is not certification, and a technical test cannot determine legal applicability or approve residual risk.

## Required release record

Store approvals outside source control. Record accountable approver, date, environment, configuration version, privacy notice version and evidence location for each gate. Configuration references are attestations; code cannot verify whether an approval is genuine. Restrict configuration changes to authorised release operators.

| Gate | Required evidence |
| --- | --- |
| `ZERO_PRIVACY_APPROVAL` | Approved jurisdiction assessment and processing register; responsible legal entity, privacy contact, lawful basis, reviewed notice/version, purpose/field necessity, separate context/measurement controls, rights process, processors/transfers and PIA/DPIA decision |
| `ZERO_HOSTING_APPROVAL` | Verified tenant/subscription/region, data residency and transfer record, processor terms, approved cost/tier, supported Node/Functions runtime, same-origin proxy, HTTPS-only and private ingress controls |
| `ZERO_ABUSE_APPROVAL` | Deployed per-client and global limits, quota, direct-backend rejection, gateway identity verification and tested 429 responses |
| `ZERO_RETENTION_APPROVAL` | Approved retention days and rationale, operational owner, native Dataverse deletion job/policy, legal-hold and backup/audit handling, rights-request deletion, verification, alerting and recovery procedure |
| `ZERO_LIVE_ACCEPTANCE_APPROVAL` | Signed staging report covering synthetic acceptance, routing/RBAC and negative access, log inspection, failure/retry, accessibility, read-back, expiry/deletion at the actual destination and rollback |

The feature flag defaults false. Missing any gate or required setting fails closed. Use synthetic gate references only in isolated staging with a restricted synthetic-only ingress during acceptance. Never treat those as production sign-off. Changing gates/flag is rechecked on every request; operational rollback also disables the gateway route and future UI.

The privacy approval record must also name the incident and individual-rights owners. Maintain jurisdiction-specific breach decision trees: POPIA requires notification as soon as reasonably possible in the circumstances, while GDPR Article 33 uses a 72-hour supervisory-authority threshold where applicable. Do not replace legal assessment with a single global timer.

## Configuration and schema

Use `app-settings.template.json`; all empty settings must be independently verified. The runtime uses `ManagedIdentityCredential` only, never a developer CLI fallback. Gateway and runtime identities are distinct; deployment/staff/retention roles are separate. Use a dedicated standard Dataverse table supporting caller-assigned primary GUIDs, with verified entity-set and column names from metadata. Elastic/virtual tables are outside this implementation.

| Column setting | Dataverse field requirement |
| --- | --- |
| `ZERO_DATAVERSE_REFERENCE_COLUMN` | Primary name/text, at least 41 chars |
| `ZERO_DATAVERSE_DIGEST_COLUMN` | Text, 64 chars |
| `ZERO_DATAVERSE_PAYLOAD_COLUMN` | Multiline text, at least 16384 chars, restricted access |
| `ZERO_DATAVERSE_RECEIVED_COLUMN` | UTC DateTime, server receipt |
| `ZERO_DATAVERSE_EXPIRES_COLUMN` | UTC DateTime, approved retention boundary |
| `ZERO_DATAVERSE_ROUTE_COLUMN` | Text, at least 16 chars |
| `ZERO_DATAVERSE_MEASUREMENT_COLUMN` | Multiline text, at least 1024 chars, restricted access |

All configured column names must differ. `ownerid@odata.bind` targets verified Dataverse owner teams (not Entra group IDs); each kind has an explicit team GUID. Verify runtime Create/Read and required Assign/Append/Append To privileges for creation with team ownership, limited to this table/teams/business unit. Do not grant System Administrator. Runtime needs to read the digest/reference for duplicate handling but must have no general customer-table access. Prove each team can access only authorised work. Prove unrelated staff and identities cannot read payloads.

Set `FUNCTIONS_REQUEST_BODY_SIZE_LIMIT=16384` as well as the streamed limit. Use Functions runtime supporting HTTP streaming (4.28+), Node 22, approved host storage/monitoring identity configuration, and an APIM tier that supports the supplied rate and quota policies. APIM Consumption does not support those policies. Values/costs remain unselected. Gateway must be the actual client-facing edge or use a reviewed trusted-proxy design; never substitute untrusted forwarded IP headers.

Disable body/header capture in APIM, Function diagnostics, dependency telemetry and tracing; exclude tokens and personal data from all logs. This code logs neither payload nor exceptions. Protect CRM audit logs and backups under the approved policy. Add aggregate operational alerts for rejection rates, 429/503s, failed deletion jobs and unexpected storage growth, without identifiers.

## Retention and revocation

`expiresAt` alone does not delete a record. Configure and verify a native Dataverse deletion policy/job before approval, covering the whole intake record including measurement and consent. Use a separate restricted administration identity. Record deletion proof without retaining copied PII. Legal holds, backup expiry and audit retention require explicit policy. The public endpoint exposes no read/update/delete capability.

For an authenticated privacy request, staff verify the requester through the approved channel, locate the minimal matching record, suppress measurement/revoke relevant consent, delete as required and verify absence with the approved admin process. No exports exist in this release; a later exporter must consult current consent and propagate deletion where required. Do not replay retained browser requests after deletion. Test expiry-driven and requester-driven deletion in staging; failures block activation.

## Live acceptance checklist (all pending)

- Verify exact environment, metadata, identities, audience, gateway policies, owner teams and least-privilege roles.
- Keep public collection blocked. Use restricted staging and synthetic addresses only.
- Submit each kind; read back canonical payload, matching team, receipt/expiry times and optional context/measurement.
- Reject missing/revoked consent, old notices, unknown fields, attachments, over-limit bodies, malformed JSON/UTF-8, invalid email and disallowed origins.
- Reject unauthorised gateway tokens/direct backend access. Verify nonprivileged CRM access is denied.
- Exercise actual gateway per-client/global limits and confirm 429 before storage. Static policy tests are insufficient.
- Force destination outage/throttling and timeout-after-commit; confirm 503 never claims receipt, then retry same key.
- Race same-key requests from independent clients: one record, one measurement ID. Changed payload returns 409 without overwrite.
- Inspect real diagnostic sinks for absence of email, payload, Authorization and cookies.
- Revoke measurement consent and confirm exclusion from reporting/export eligibility. Delete synthetic records and verify actual absence; verify expiry job and backups/audit policy.
- Obtain privacy/hosting/retention/abuse/live sign-offs tied to this configuration. Only a separately authorised change may enable public intake.

Future frontend work must replace local-only consent with the approved online notice, keep context and measurement unchecked, retain input on errors, reuse keys for retries, show success only after receipt, and permit clear/retry. Relax CSP only for the same-origin endpoint after verified hosting; do not enable external pixels implicitly. All of that remains intentionally unconnected in this patch.
