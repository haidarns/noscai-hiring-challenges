# Security scan skill

An AI follows this skill to review ClinicOS / NoscAi material in `senior-security-engineer` and to write one CI/CD security report. The scan is read-only. Do not change application code, Terraform, or any other repository file. Do not open a pull request that edits those files. Recommended fixes live only in the report.

Report format: `cicd-security-report-template.md`, next to this skill. Fill that template. Do not invent a different report shape.

## Scope

In scope, and only this folder:

- Repository folder: `senior-security-engineer`
- Known files from the earlier review, which a full scan must include when they exist:
  - `senior-security-engineer/infra/documents_storage.tf`
  - `senior-security-engineer/src/routes/documents.ts`
- Any other infrastructure or application file under `senior-security-engineer/` that a trigger puts in the review set

Out of scope:

- `ai-engineer/` and every file under it. Do not read it for findings, and do not cite it.
- Paths outside `senior-security-engineer/`.
- Controls that the reviewed files neither implement nor clearly omit. Record those as evidence limits, not as confirmed violations. Examples: AWS region, C5 attestation, CloudTrail, WAF, backups, TLS termination on the public API, and audit logging that may live in middleware, the database, or the API gateway.

Treat the snippets as synthetic ClinicOS clinic-document material (`clinic_documents`, `notes`, `storage_key`, bucket names that refer to clinic document export). That context supports personal data and likely health-related records. The files do not prove that every object is Article 9 health data, a professional secret, or Sozialdaten, and they do not prove whether ClinicOS is a controller, a processor, or both. Where a rule’s applicability depends on such a fact, cite it as uncertain.

Severity is real-world risk if the reviewed configuration and route were deployed for multi-tenant clinic documents: `Critical`, `High`, or `Medium`. Use `Low` only when the impact is minor and exploitation is hard.

## Triggers

Use exactly one trigger per run. If the request does not say which trigger, use the full scan when no merge-request diff is supplied, and use the diff scan when a merge-request diff or a list of changed files is supplied.

### Trigger 1 — Full scan

Run when the request asks to scan, review, or audit the in-scope folder, or when no merge-request change set is given.

1. List every file under `senior-security-engineer/`.
2. Review each infrastructure file and each application source file in that folder. Skip the folder README unless it is the only file; a README is not a finding source.
3. Read `senior-security-engineer/infra/documents_storage.tf` and `senior-security-engineer/src/routes/documents.ts` in full when they exist.
4. Do not limit the review to those two files if the folder contains other infrastructure or code.
5. Apply every detection class in this skill to the files you read.
6. Write the report for the full file set.

### Trigger 2 — Diff scan

Run when the request asks to review a merge request, a pull request, or the files changed in a diff.

1. Obtain the merge-request change set: the repository-relative paths added, modified, renamed, or deleted, and the diff hunks for those paths.
2. Keep only paths under `senior-security-engineer/`. Drop `ai-engineer/` and every other path.
3. If the filtered set is empty, write a report that states the merge request changed no in-scope file, with zero findings. Stop.
4. Review only the in-scope files that changed. Read each changed file in full, and read the diff so line references match the post-change file.
5. For a deleted file, review the deleted content and report a finding only when the deletion removes a security control or leaves a referenced insecure setting in place. Cite the path and the lines as they existed before deletion, and say that the file was deleted.
6. Do not re-report a pre-existing issue in an unchanged in-scope file. If a changed file makes an unchanged file’s behavior newly exploitable, report the issue against the changed file and name the unchanged dependency in the finding text.
7. Apply the same detection classes and the same policy catalogs as the full scan.
8. Write the report for the changed in-scope files only. In the opening sentence, say that the review is a diff scan and list the changed in-scope paths.

Both triggers produce the same report template. A diff scan is narrower in files, not narrower in issue classes.

## What to find

Walk each reviewed file. Record a finding when the evidence shows one of these classes. The earlier review of the two known files found these classes; a later scan must still look for them, and for the same class in any other in-scope file the trigger includes. Do not copy old finding ids onto new evidence. Assign new ids from the current scan.

### Infrastructure classes

- Object storage or other data stores readable or writable by anonymous or overly broad principals. A canned ACL such as `public-read`, a missing public-access block in the same file, or a bucket policy that allows `*` is this class.
- IAM or equivalent policy with wildcard actions or `Resource = "*"`, especially `s3:*`, `kms:*`, `rds:*`, or any administrative action the workload does not need.
- Database, cache, or management ports open to the internet, including `cidr_blocks = ["0.0.0.0/0"]` or `::/0` on ports such as 5432.
- Missing network restriction between the application and the data store when the reviewed file defines the ingress rule.
- Other concrete misconfiguration in the reviewed infrastructure that exposes clinic data, credentials, or administrative control. Do not score the absence of a resource the file never claimed to define, unless the file’s own settings create the exposure.

### Code classes

- Authentication that accepts a token without verifying signature, algorithm, expiry, issuer, and audience. `jwt.decode` used as the identity check is this class.
- Injection: user input concatenated into SQL, shell, or another interpreter. Untrusted `docId` or `sort` placed into a query is this class.
- Broken object-level or tenant authorization: a record loaded by id without checking that the caller may access that practice, tenant, or object. A selected ownership field that is never compared is this class.
- Secrets, signing keys, or passwords committed in source, including an environment fallback to a literal secret.
- Logging of credentials, `Authorization` headers, tokens, or full request headers.
- Error responses that return internal messages, stack traces, SQL, or driver text to the client.
- Success responses that return more than the caller needs, including a raw token payload or fields the client did not request.
- No audit record of a successful read or change of a clinic document in the reviewed handler, when the handler is the access path shown in the file. If the file cannot show whether another layer audits the access, keep the finding limited to that handler and mark the wider control uncertain.
- Other concrete application defects in the reviewed code that break access control, cryptography, injection resistance, or safe failure for the same clinic-document flow.

One defect is one finding, even when it violates several policies. Do not split one line of evidence into duplicate findings. Do split independent defects, even when they sit in the same file.

### Compound exposure

When several findings form one attack path, say so in the relevant finding text. Do not merge them into one id. Example from the earlier review: an unverified token, SQL injection, a document fetch with no tenant check, and a public object store can expose the same clinic documents.

## Policy catalogs

Map each finding to every catalog that the evidence supports. Cite the specific article, control, or requirement. Prefer the identifiers below.

### OWASP

Use OWASP Top 10:2025 and OWASP API Security Top 10:2023. Assign one primary OWASP reference per finding, the category that best names the defect:

- A01:2025 Broken Access Control — public object access, wildcard authorization, missing authorization on a resource
- A02:2025 Security Misconfiguration — open network paths, unsafe defaults
- A04:2025 Cryptographic Failures — committed or weak secrets, missing protection of credentials
- A05:2025 Injection — untrusted input in SQL or another interpreter
- A09:2025 Security Logging & Alerting Failures — secrets in logs, missing audit of security-relevant access
- A10:2025 Mishandling of Exceptional Conditions — stack traces and internal errors returned to the client
- API1:2023 Broken Object Level Authorization — record returned by id without an object or tenant check
- API2:2023 Broken Authentication — token accepted without verification
- API3:2023 Broken Object Property Level Authorization — response includes properties the caller should not receive

Use another 2025 or API 2023 category only when none of these fit and the reviewed code clearly matches that category. Put the primary category in the findings table. Put the same category first in the detail’s Policy or Control Violation section.

### ISO/IEC 27001:2022 Annex A

Cite the controls the finding actually fails, from this set when it matches, and any other Annex A control the evidence supports:

- A.5.15 Access control
- A.5.17 Authentication information
- A.8.2 Privileged access rights
- A.8.3 Information access restriction
- A.8.5 Secure authentication
- A.8.11 Data masking
- A.8.12 Data leakage prevention
- A.8.15 Logging
- A.8.20 Networks security
- A.8.22 Segregation of networks
- A.8.24 Use of cryptography
- A.8.26 Application security requirements
- A.8.28 Secure coding

### ISO/IEC 27701:2019

Cite privacy controls when the finding affects personal data in clinic documents, tokens, logs, or responses:

- 6.9.4.2 protection of log information that can contain PII
- A.7.4.1 limit collection
- A.7.4.2 limit processing
- A.7.4.9 de-identification and deletion, or the transmission control that matches the evidence
- B.8.2.1 processor obligation to process only on documented instructions
- B.8.4.3 processor transmission controls

When the snippets do not establish controller or processor role, cite the Annex A control and the matching Annex B control, and mark the role uncertain.

### GDPR

Cite the articles the evidence supports:

- Art. 5(1)(c) data minimisation
- Art. 5(1)(f) integrity and confidentiality
- Art. 9 processing of special-category data, uncertain unless the file shows health data
- Art. 25 data protection by design and by default
- Art. 28 processor duties, uncertain unless the role and the processing instructions are shown
- Art. 32 security of processing
- Art. 33 breach notification, uncertain unless the finding shows that exploitation would disclose personal data or that investigation would lack access records

Do not cite Chapter V transfer rules unless the reviewed files show a transfer.

### German IT and health policy

Apply these where the code or configuration supports them. Mark addressee or data-class uncertainty instead of asserting a duty the files do not prove.

- § 22 BDSG, including Absatz 2 measures: Nr. 2 later checks of who entered, changed, or removed personal data; Nr. 5 access restriction; Nr. 7 encryption. Read-audit under Nr. 2 is partly uncertain because that list names input, change, and removal more clearly than read access.
- § 203 StGB, if the records or objects can contain professional secrets. Uncertain when the snippet does not show that content.
- SGB I § 35 and SGB X, if the records are Sozialdaten. A private clinic SaaS is not automatically in that regime.
- SGB V § 390 and § 391. These bind contract-practice providers and hospitals. A SaaS vendor is not automatically the addressee. Cite them as uncertain when the exposure would prevent a practice or hospital that uses ClinicOS from meeting those duties.
- SGB V § 393(3), including Nr. 1 state-of-the-art technical and organizational measures and Nr. 3, when the reviewed estate is in-scope cloud processing of Sozialdaten or Gesundheitsdaten. Region and establishment under § 393(2) are evidence limits unless a file shows them.
- KBV IT-Sicherheitsrichtlinie under § 390 SGB V, Anlage 1, when the requirement matches the evidence. From the earlier review: Nr. 11 firewall and no unauthorized inbound connections from other networks, especially the internet; Nr. 26 access to patient data steered by users and roles; Nr. 45 authentication of clients before a web service serves protected resources; Nr. 46 protection of access credentials on the server; Nr. 50 current C5 attestation for cloud processing of Sozial- or Gesundheitsdaten, which is uncertain when the snippet does not show whether an attestation exists.
- BSI IT-Grundschutz, using the requirement ids the evidence supports. From the earlier review: CON.8.A5, CON.10.A1, CON.10.A2, CON.10.A8, CON.10.A9, CON.10.A10, CON.10.A13, APP.3.1.A1, APP.4.3, ORP.4.A7, ORP.4.A9, OPS.1.1.5.A3, NET.1.1, NET.3.2.
- BSI C5, when cloud access control or the attestation named for § 393 SGB V is in question. Do not treat a missing attestation as confirmed when no file addresses C5.

Do not cite former § 75b SGB V or former § 75c SGB V as current duties. The current counterparts used here are § 390 and § 391 SGB V.

A finding may violate GDPR, ISO, German rules, and OWASP at the same time. Record each supported citation once.

## Evidence limits

After the findings, if a limit changes how a citation should be read, put that limit in the finding’s uncertain policy bullet. Do not add a separate findings-table row for an unverifiable absence. Do not lower a confirmed defect because a control might exist outside the reviewed files. Example: a `public-read` ACL is a finding even if account-level Block Public Access might exist elsewhere; say that the outside control is unverified.

## Severity

- Critical: an unauthenticated or cross-tenant path to clinic documents or to the database or object store, or an administrative grant that can disclose or destroy that data.
- High: a committed credential, or credential material written to logs, that enables later compromise.
- Medium: disclosure or missing accountability that helps an attacker or an investigation, without by itself granting the document read.
- Raise severity when findings combine. Keep each finding’s own severity tied to its direct impact, and describe the compound path in the text.

## Fix time

For each finding, estimate the engineer hours to apply the recommended remediation in this repository, including the local code or Terraform change and the immediate dependent change the fix names. Do not include a multi-week program of work. Sum infrastructure findings and code findings separately. Write whole hours in the report. The earlier review of the two known files totaled 8 hours for infrastructure and 14 hours for code; use those totals only when the current scan’s findings and fixes are the same remediations. Otherwise estimate from the current fixes.

## Procedure

1. Choose the trigger and build the review set.
2. Read every file in the review set. Note repository-relative paths and 1-based line numbers.
3. Identify findings with the detection classes. Discard items that are only style, naming, or an unverifiable missing external control.
4. Assign ids, severity, primary OWASP reference, and the full policy set, separating confirmed citations from uncertain ones.
5. Write a recommended fix for each finding. In the report, the expandable code fix shows only replaced, inserted, or deleted lines with `-` and `+`. Do not edit the repository.
6. Estimate fix hours and sum them by domain.
7. Build the policy list: group identical finding-id sets, join their policy refs with `; `, and order OWASP, then other confirmed policies, then uncertain items.
8. Fill `cicd-security-report-template.md`, next to this skill, and write the completed report to the path the request names. If the request names no output path, return the completed report and do not modify the repository.
9. Check the finished report against the template rules before returning it:
   - Summary counts match the findings tables.
   - Every table id links to a detail heading with the same id.
   - Every Reference uses a repository-relative path and `(lines <x-y>)`.
   - Every code-fix fence contains only `-` and `+` lines and no `git diff` headers.
   - Every finding has an expandable Code fix and an expandable Policy or Control Violation section.
   - The policy list uses `(<finding ids>) <policy refs>`, groups shared finding-id sets, and keeps the required order.
   - `ai-engineer` is not cited.
   - No repository file was changed.

## Report opening

Full scan: say that the report is a full scan of `senior-security-engineer` and name the files reviewed.

Diff scan: say that the report is a diff scan of the merge request and name the changed in-scope files. If some changed paths were ignored because they are outside `senior-security-engineer`, say that those paths were out of scope.
