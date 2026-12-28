# Senior Security Engineer — Practical Security Review (ClinicOS / NoscAi)

- **Timebox:** 45–60 minutes (please stop at 60 minutes)
- **AI Policy:** You may use any AI tools you normally use. In our follow-up call, we will discuss your findings and ask you to adjust a fix live.
- **Data Notice:** All code and infrastructure snippets in this folder are **100% synthetic** — no real customer, production, or patient data.

## Task

Review the two synthetic files in this folder:
- [`src/routes/documents.ts`](./src/routes/documents.ts) — TypeScript / Node.js Express API route
- [`infra/documents_storage.tf`](./infra/documents_storage.tf) — Terraform AWS configuration

Deliver:
1. **Prioritized Findings Table:** Rank every security issue by real-world risk (`Critical` / `High` / `Medium`), explaining exact exploitability and business impact in a multi-tenant medical SaaS.
2. **Concrete Fixes:** Provide a clean, production-ready fix for the TypeScript route and hardened Terraform snippets.
3. **AI Security Agent Concept (5–7 sentences):** Describe how you would design an automated AI security agent in CI/CD (PR-triggered) to reliably catch these exact vulnerability classes without flooding developers with false positives.

## Deliverables (within 72 hours)

1. Markdown report + fixed code (Git repository or Gist).
2. A **3-to-5-minute Loom video** (screen + voice): walk us through your top 3 findings, why you ranked them that way, and how you would explain the fix to a product developer.
