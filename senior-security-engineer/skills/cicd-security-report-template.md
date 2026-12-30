# CI/CD security report: `senior-security-engineer`

Fill every section. Replace every `{{placeholder}}`. Keep the heading text, table headers, expandable `details` blocks, link anchors, and the order of sections exactly as written here.

`{{scan_kind}}` is `full scan of senior-security-engineer` or `diff scan of the merge request`. Name the files that were actually reviewed. State that the repository was not changed. State that OWASP mapping uses OWASP Top 10:2025 and OWASP API Security Top 10:2023.

If the scan finds no issue, keep the summary counts at zero, write `None.` under the policy list, write `Infrastructure: 0 hours` and `Code: 0 hours`, write `No findings.` under each findings table, and omit finding-detail sections.

---

# CI/CD security report: `senior-security-engineer`

{{scan_kind}} of {{reviewed_paths}}. {{scope_sentence}} The repository was not changed. OWASP mapping uses OWASP Top 10:2025 and OWASP API Security Top 10:2023.

## Summary

- Critical: {{critical_count}}
- High: {{high_count}}
- Medium: {{medium_count}}

Count only confirmed findings. Use the severities assigned in the findings tables. Add a Low line only if the scan recorded a Low finding.

<details>
<summary>Policies violated by the findings</summary>

- ({{finding_ids}}) {{policy_refs}}

</details>

### Policy-list rules

Write one bullet per group. The form is `(<finding ids>) <policy refs>`.

- Finding ids inside the parentheses are comma-separated, infrastructure ids before code ids, and each id once. Example: `(INF-1, INF-2, CODE-3)`.
- When the same finding-id set violates several policies, put those policy refs on the same bullet, separated by `; `. Do not repeat that finding-id set on a later bullet for those same refs.
- Order the bullets as follows:
  1. OWASP first: OWASP Top 10:2025 in category order (`A01` through `A10`), then OWASP API Security Top 10:2023 in category order (`API1` through `API10`). A bullet whose refs start with an OWASP id stays in this block even when other policies are grouped onto it.
  2. Other confirmed policies next: GDPR, then § 22 BDSG, then ISO/IEC 27001:2022, then ISO/IEC 27701:2019, then KBV IT-Sicherheitsrichtlinie, then BSI IT-Grundschutz and BSI C5, then other German statutes actually cited (`§ 203 StGB`, `SGB I`, `SGB V`, `SGB X`).
  3. Uncertain items last. A bullet is uncertain when every citation on it depends on a fact the reviewed files do not establish (controller or processor role, health-data classification, Sozialdaten, professional secrecy, cloud-processing scope under § 393 SGB V, or a control that may exist outside the reviewed files). Prefix uncertain bullets with `Applicability uncertain:`.
- Cite a policy only when the reviewed evidence supports it. Do not invent control numbers.

Example shape, not a required finding set:

```markdown
- (INF-1, INF-2) OWASP A01:2025 Broken Access Control
- (INF-3) OWASP A02:2025 Security Misconfiguration; ISO/IEC 27001:2022 A.8.20; ISO/IEC 27001:2022 A.8.22
- (CODE-5, CODE-7) GDPR Art. 5(1)(c)
- (INF-1, CODE-3) Applicability uncertain: GDPR Art. 9; § 203 StGB
```

Fix-time totals for the recommended remediations:

- Infrastructure: {{infra_hours}} hours
- Code: {{code_hours}} hours

Sum the engineer hours estimated for every recommended fix in that domain. Use whole hours. Use `0` when that domain has no finding.

## Findings

### Infrastructure

| ID | Findings | Reference | OWASP reference | Severity |
| --- | --- | --- | --- | --- |
| [{{id}}](#{{id}}) | {{what_is_wrong}} | `{{repo_relative_path}}` (lines {{start}}-{{end}}) | {{owasp_reference}} | {{severity}} |

### Code

| ID | Findings | Reference | OWASP reference | Severity |
| --- | --- | --- | --- | --- |
| [{{id}}](#{{id}}) | {{what_is_wrong}} | `{{repo_relative_path}}` (lines {{start}}-{{end}}) | {{owasp_reference}} | {{severity}} |

Table rules:

- The leftmost column is `ID`. Each id is a Markdown link to the detail anchor of the same id.
- `Reference` is the repository-relative path and the line span, written as `` `<path>` (lines <x-y>) ``. Use a single line as `(lines 8-8)`. When one finding spans more than one range in the same file, write each range, for example `(lines 18-22, 29-31)`.
- `OWASP reference` is the short form used in the detail, for example `A01:2025 Broken Access Control` or `API2:2023 Broken Authentication`.
- `Severity` is `Critical`, `High`, or `Medium`. Add `Low` only when the finding is Low.
- Assign stable ids: `INF-1`, `INF-2`, … for infrastructure; `CODE-1`, `CODE-2`, … for code. Within each table, order by severity (Critical, High, Medium, then Low), then by id.
- Omit a table’s data rows and write `No findings.` when that domain has none. Keep both subsection headings.

## Finding details

Write one detail section per finding, in the same order as the tables: all infrastructure findings, then all code findings.

### <a id="{{id}}"></a>{{id}} — {{title}}

Reference: `{{repo_relative_path}}` (lines {{start}}-{{end}})

<details>
<summary>Code fix</summary>

```diff
-{{removed_line}}
+{{inserted_line}}
```

{{remediation_prose}}

</details>

<details>
<summary>Policy or Control Violation</summary>

- OWASP {{owasp_id}} {{owasp_name}}: {{why_this_owasp_applies}}.
- {{confirmed_policy_citations}}
- Applicability uncertain: {{uncertain_citations_and_why}}

</details>

### Code-fix block rules

- Put the change in a fenced `diff` block.
- Show only replaced, inserted, or deleted lines. Prefix a deleted line with `-` and an inserted line with `+`. A replacement is the deleted line followed by the inserted line.
- Do not add real `git diff` headers: no `diff --git`, `index`, `---`, `+++`, or `@@` lines.
- Do not include unchanged context lines.
- After the fence, write the remediation in prose: what to change, what to keep, and any control that the snippet itself cannot show.
- The fix is a recommendation in the report. Do not apply it to the repository.

### Policy or Control Violation rules

- Lead with the OWASP mapping and one sentence on why it applies.
- Then list each confirmed policy or control the finding violates.
- Last, list applicability that the files do not establish, each marked uncertain and tied to the missing fact.
- Omit the uncertain bullet when nothing is uncertain.
