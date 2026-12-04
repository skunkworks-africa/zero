# ZERO secure intake compliance baseline

Status: **governance and engineering baseline only; public collection remains disabled**.

This document defines the minimum control target for ZERO's enquiry intake. It is not legal advice, a regulator approval, an ISO certification or evidence that a law applies. The accountable legal owner must approve the actual jurisdictions, lawful basis, notices, processors, transfers, retention and rights procedures before staging acceptance or production activation.

## Standards and regulatory profile

Apply the strictest applicable requirement where obligations overlap. Record applicability and exceptions in the [processing register](PROCESSING-REGISTER.template.md); do not infer them from a visitor's IP address or browser.

| Source | ZERO control target |
| --- | --- |
| South Africa POPIA | Accountability, minimality, purpose specification, openness, security safeguards, operator controls, retention and data-subject participation. Treat South Africa as the default assessment jurisdiction until the responsible party is formally named. |
| EU/EEA GDPR, where applicable | Lawfulness, fairness, transparency, purpose limitation, data minimisation, storage limitation, privacy by design/default, processing security, records, rights, processor/transfer controls and breach response. |
| Australian Privacy Act / APPs, where applicable | Open privacy management, reasonably necessary and fair collection, collection notice, use/disclosure controls, cross-border handling, security, destruction/de-identification, access and correction. |
| ISO/IEC 27001:2022 | ISMS-style risk ownership, documented controls, evidence, review and continual improvement. Alignment is not certification. |
| ISO/IEC 27701:2025 | PIMS-style controller/processor accountability, privacy risk management and evidence. Alignment is not certification. |
| NIST CSF 2.0 | Govern, Identify, Protect, Detect, Respond and Recover outcomes for the complete service and its suppliers. |
| OWASP ASVS 5.0.0 | Level 2 verification target for the public application/API. Record requirement-level evidence before activation. |
| WCAG 2.2 | AA conformance target for the enquiry journey, errors, consent and receipt states, including keyboard and assistive-technology use. |

Authoritative references:

- [POPIA, Act 4 of 2013](https://www.justice.gov.za/legislation/acts/2013-004.pdf)
- [EU General Data Protection Regulation](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [Australian Privacy Principles](https://www.oaic.gov.au/privacy/australian-privacy-principles/read-the-australian-privacy-principles)
- [ISO/IEC 27001:2022](https://www.iso.org/standard/27001)
- [ISO/IEC 27701:2025](https://www.iso.org/standard/27701)
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20)
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

## Mandatory control set

| Control | Existing implementation | Required evidence before activation |
| --- | --- | --- |
| Accountability and scope | Five independent approval references; feature flag defaults off. | Named responsible party/controller, information/privacy officer, service owner, jurisdictions and signed decision record. |
| Processing record | Closed request schema and server-selected routing. | Approved processing register covering purpose, categories, recipients, transfers, retention, rights and processors. |
| Lawfulness and transparency | Versioned acknowledgement is mandatory; stale versions fail. Context and measurement are separate and unchecked. Marketing is rejected. | Counsel/owner-approved lawful basis and public collection notice matching actual processing. Consent must not be used where another basis is relied on. |
| Data minimisation | Email, optional name and bounded enums only; no evidence text, attachments, credentials, source code, logs or arbitrary destination. | Field-by-field necessity decision and documented rejection path for unsolicited/confidential evidence. |
| Purpose limitation | Enquiry kinds and next steps are enumerated; research is excluded from sales conversion. | Approved purposes and downstream-use restrictions; no enrichment or advertising reuse without separate assessment and consent where required. |
| Privacy by design/default | Collection disabled by default; optional context/measurement suppressed without opt-in; no pixels or advertising exporter. | Privacy risk assessment and, when legally required or risk warrants, an approved DPIA/PIA with residual-risk acceptance. |
| Identity and least privilege | Exact gateway tenant, issuer, audience, client and object validation; separate managed identity; server-only team routing. | Dedicated identities, least-privilege Dataverse application user, team-scoped RBAC and negative access tests. No System Administrator role. |
| Application security | Exact origin, strict content type/encoding, streamed 16 KiB limit, closed nested schema, UUIDv4 idempotency, conditional create and generic errors. | OWASP ASVS 5.0 Level 2 traceability, threat model, dependency/SAST results, penetration test proportional to risk and remediated findings. |
| Abuse protection | APIM policy template applies per-client, aggregate and daily controls before backend authentication. | Non-Consumption gateway supporting key-based controls, tested 429/403 behaviour, direct-backend rejection and operational thresholds. |
| Confidentiality and logging | No payload, token or exception logging in code; API responses reveal no customer fields or infrastructure detail. | Diagnostic/APIM/Function/Dataverse configuration review proving body, headers, tokens and identifiers are excluded or protected. |
| Integrity and receipts | Atomic Dataverse write, canonical digest and idempotent retry semantics. `201` means durable acceptance only. | Synthetic read-back, duplicate/conflict/race/outage tests and proof that no email, appointment, sale or expert response is falsely claimed. |
| Availability and recovery | Retryable `503` with same idempotency key; bounded dependency failures. | Recovery objectives, backup responsibilities, outage runbook, monitoring and a tested rollback that disables both route and UI. |
| Retention and deletion | Server-calculated expiry boundary; no public read/update/delete endpoint. | Approved retention period, native deletion job/policy, backup/audit handling, expiry test and verified deletion. Expiry metadata alone is insufficient. |
| Individual rights | Public API exposes no lookup that could leak records. | Authenticated access/correction/objection/deletion workflow, identity-verification standard, response owner and evidence that requests reach staff. |
| Incident response | Generic errors avoid disclosure; architecture supports aggregate monitoring. | Incident owner, triage and evidence procedures; jurisdiction-specific breach assessment and notification runbook. POPIA and GDPR timelines must not be conflated. |
| Processors and transfers | Destination URL is allow-listed to Dataverse; browser cannot choose tenant or destination. | Processor agreements, subprocessor list, hosting/data locations, transfer mechanism and cross-border approval where applicable. |
| Accessibility | Existing website tests cover keyboard, focus, reduced motion, responsive layouts and automated accessibility checks. | WCAG 2.2 AA review of enabled form, validation, error retention, consent and receipt states; manual screen-reader and keyboard acceptance. |
| Change and evidence management | CI executes backend, model, browser, privacy and security checks before Azure deployment. | Protected approvals, change history, evidence retention, control owner review and scheduled reassessment after material changes or incidents. |

## Required evidence pack

Production activation requires a single immutable release record linking all of the following without embedding personal information or secrets in source control:

1. Approved processing register and jurisdiction assessment.
2. Public privacy/collection notice version and legal approval.
3. Privacy risk assessment or DPIA/PIA decision and residual-risk owner.
4. Threat model and OWASP ASVS 5.0 Level 2 verification matrix.
5. Azure architecture, region, cost approval, identities, RBAC and gateway configuration.
6. Dataverse schema, field classification, owner teams, access tests and retention/deletion proof.
7. Processor, subprocessor and cross-border transfer record.
8. Incident, rights-request, retention, recovery and rollback runbooks with named owners.
9. Synthetic live acceptance report including deletion and log inspection.
10. Accessible-form acceptance covering keyboard, screen reader, errors and retry.

Approval references are attestations, not proof by themselves. Evidence must be reviewable by authorised staff and retained under the organisation's governance policy.

## Permitted and prohibited claims

Permitted after evidence exists: describe the exact controls tested, date, scope and limitations.

Prohibited without independent evidence: “POPIA compliant”, “GDPR certified”, “ISO certified”, “fully secure”, “zero risk”, “anonymous”, “encrypted end to end”, “breach proof”, or any claim that a submission was delivered to an expert, email inbox or sales team when only a CRM record was accepted.

## Review cadence

Review this baseline before every production enablement, after material architecture/processor/legal changes, after a security or privacy incident, and at least annually. Re-run applicability review when ZERO intentionally targets a new jurisdiction.
