# Terraform Hero: Progress Tracker

This file tracks progress against [AzurePbis.md](./AzurePbis.md) (the backlog) and [TechnicalAssignment.md](./TechnicalAssignment.md) (TA). Update it in the same PR as the work.

**Last updated:** 2026-12-15

## Status Legend

| Status | Meaning |
| --- | --- |
| ⬜ Not started | Not started yet. |
| 🟦 In progress | Work has started (branch or PR open). |
| 🟨 Blocked | Cannot proceed. Explain why in Notes. |
| ✅ Done | Meets the Definition of Done in [AzurePbis.md](./AzurePbis.md). |
| ⏭️ Deferred | Moved out of the current milestone or scope. |

## Overall Summary

| Metric | Value |
| --- | --- |
| Current phase | Specification complete. M0 in progress. |
| MVP PBIs done | 6 / 59 |
| MVP story points done | 16 / 280 |
| Post-MVP PBIs | 5 (26+ pts) |

## Milestones

| Milestone | Scope (TA §14) | PBIs | Points | Done | Status | Target date | Exit criteria met |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M0: Foundation | Repo, Aspire, backend build standards, CI/CD, Azure infra, design system | 12 | 40 | 6 | 🟦 | TBD | ⬜ |
| M1: Engine core | Parser, evaluator, plan/apply, `/simulate` | 12 | 71 | 0 | ⬜ | TBD | ⬜ |
| M2: Lesson experience | Lesson UI, content and checks, lessons 1–8 | 16 | 73 | 0 | ⬜ | TBD | ⬜ |
| M3: Azure path complete | Full azurerm, modules, state, lessons 9–20 | 12 | 70 | 0 | ⬜ | TBD | ⬜ |
| M4: Hardening & launch | A11y, performance, security, prod go-live | 7 | 26 | 0 | ⬜ | TBD | ⬜ |
| Post-MVP | AWS path, console, search, export, graph view | 5 | 26+ | 0 | ⬜ | — | — |

## Backlog Board

`ADO #` is the Azure DevOps work item number, filled in after import.

### M0: Foundation

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-001 | Repository scaffolding and folder structure | M | 2 | ✅ | | | |
| PBI-064 | Backend build standards (CPM, Build.props, .editorconfig, SonarAnalyzer) | M | 3 | ✅ | | | Warnings as errors everywhere. Marked done before merge; lock files, CI, and PR are still pending. |
| PBI-002 | Aspire AppHost, ServiceDefaults, and empty API | M | 3 | ✅ | | | Health endpoints are mapped only in Development (ServiceDefaults default). Revisit before the PBI-008 smoke check. |
| PBI-003 | Nx Angular application shell | M | 3 | ✅ | | | Chromium e2e passes locally. Firefox and WebKit projects not run yet. |
| PBI-004 | Local orchestration of the frontend through Aspire | M | 2 | ✅ | | | `web` is a JavaScript resource in the AppHost, and `/api` is proxied through `proxy.conf.mjs` (JSON cannot read the Aspire-injected target). Standalone `nx run web:serve` still works without Aspire. |
| PBI-005 | CI workflow with path filters | M | 3 | ✅ | | | `ci.yml` runs on PRs only, with path filters, the `ci-passed` gate, and SHA-pinned actions. Marked done before merge; the backend coverage step is still pending the first test project, and the content job is a placeholder until PBI-033. |
| PBI-006 | Azure infrastructure (Terraform, state in Azure Storage) | M | 8 | ⬜ | | | |
| PBI-007 | GitHub OIDC deployment identity and environments | M | 3 | ⬜ | | | |
| PBI-008 | Deployment workflow (infra, api, web, smoke) | M | 5 | ⬜ | | | |
| PBI-009 | Security baseline for the repository | M | 2 | ⬜ | | | |
| PBI-010 | Design guidelines, tokens, and agent instructions | M | 5 | ⬜ | | | |
| PBI-011 | PR template and third-party tools policy | M | 1 | ⬜ | | | |

### M1: Engine Core

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-012 | HCL lexer and parser with source spans | M | 13 | ⬜ | | | |
| PBI-013 | Expression evaluator and built-in functions | M | 8 | ⬜ | | | |
| PBI-014 | Variables, locals, and outputs | M | 5 | ⬜ | | | |
| PBI-015 | Dependency graph | M | 5 | ⬜ | | | |
| PBI-016 | Simulated provider abstraction, `azurerm_resource_group`, and `random` | M | 8 | ⬜ | | | |
| PBI-017 | State model (v4-like JSON) | M | 3 | ⬜ | | | |
| PBI-018 | CLI command parser, dispatcher, and shell helpers | M | 3 | ⬜ | | | |
| PBI-019 | `version`, `init`, `validate`, and `fmt` | M | 5 | ⬜ | | | |
| PBI-020 | `plan` diff engine and renderer | M | 8 | ⬜ | | | |
| PBI-021 | `apply`, `destroy`, and `output` | M | 5 | ⬜ | | | |
| PBI-022 | Simulation API endpoints, limits, and rate limiting | M | 5 | ⬜ | | | |
| PBI-023 | Golden output test harness | M | 3 | ⬜ | | | |

### M2: Lesson Experience

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-031 | Content schemas, loader, and content endpoints | M | 5 | ⬜ | | | |
| PBI-032 | Check registry and evaluators | M | 8 | ⬜ | | | |
| PBI-033 | Content validation in CI | M | 3 | ⬜ | | | |
| PBI-034 | Generated OpenAPI client | M | 2 | ⬜ | | | |
| PBI-035 | Landing and path pages | M | 5 | ⬜ | | | |
| PBI-036 | Lesson page layout and instructions | M | 5 | ⬜ | | | |
| PBI-037 | Monaco editor with HCL support | M | 8 | ⬜ | | | |
| PBI-038 | Terminal with xterm.js | M | 8 | ⬜ | | | |
| PBI-039 | Checks panel and success state | M | 3 | ⬜ | | | |
| PBI-040 | Hints, show solution, and reset lesson | M | 3 | ⬜ | | | |
| PBI-041 | Local progress persistence | M | 5 | ⬜ | | | |
| PBI-042 | Static Web Apps configuration | M | 2 | ⬜ | | | |
| PBI-043 | PR preview and frontend design workflows | S | 3 | ⬜ | | | |
| PBI-044 | End-to-end tests for core journeys | M | 3 | ⬜ | | | |
| PBI-047 | Lessons 1–8 (Basics and Language) | M | 8 | ⬜ | | | |
| PBI-048 | Simulated `utility` providers | M | 2 | ⬜ | | | |

### M3: Azure Path Complete

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-024 | `count`, `for_each`, splat, and dynamic blocks | M | 8 | ⬜ | | | |
| PBI-025 | Local modules | M | 8 | ⬜ | | | |
| PBI-026 | State commands and the `moved` block | M | 5 | ⬜ | | | |
| PBI-027 | Workspaces and simulated backends | M | 5 | ⬜ | | | |
| PBI-028 | `import` with lesson fixtures | M | 3 | ⬜ | | | |
| PBI-029 | `graph` command | M | 2 | ⬜ | | | |
| PBI-045 | Provider schema endpoint and editor autocomplete | S | 5 | ⬜ | | | |
| PBI-046 | Simulated resources "portal" view | S | 3 | ⬜ | | | |
| PBI-049 | Simulated `az` CLI subset | S | 2 | ⬜ | | | |
| PBI-050 | Full `azurerm` MVP resource coverage | M | 13 | ⬜ | | | |
| PBI-051 | Lessons 9–15 (Azure resources) | M | 8 | ⬜ | | | |
| PBI-052 | Lessons 16–20 (State, Modules, Capstone) | M | 8 | ⬜ | | | |

### M4: Hardening & Launch

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-053 | Accessibility audit (WCAG 2.1 AA) | M | 5 | ⬜ | | | |
| PBI-054 | Performance and load verification | M | 5 | ⬜ | | | |
| PBI-055 | Security hardening | M | 5 | ⬜ | | | |
| PBI-056 | Observability dashboards and alerts | M | 3 | ⬜ | | | |
| PBI-057 | Production environment and custom domain | M | 3 | ⬜ | | | |
| PBI-058 | Privacy, telemetry notice, and legal disclaimer | M | 2 | ⬜ | | | |
| PBI-059 | Mobile read-only lesson view | M | 3 | ⬜ | | | |

### Post-MVP

| ID | Title | Pri | Pts | Status | ADO # | Owner | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PBI-030 | `terraform console` | S | 3 | ⬜ | | | |
| PBI-060 | Lesson search and filtering | C | 3 | ⬜ | | | |
| PBI-061 | Export and import progress | C | 2 | ⬜ | | | |
| PBI-062 | Visual dependency graph | C | 5 | ⬜ | | | |
| PBI-063 | AWS learning path | C | 13+ | ⬜ | | | Split before starting. |

## MVP Acceptance Criteria (TA §15)

| # | Criterion | Verified by | Status |
| --- | --- | --- | --- |
| 1 | 20 Azure lessons, each can be opened by URL | PBI-047, PBI-051, PBI-052, PBI-036 | ⬜ |
| 2 | Every lesson's checks pass when its instructions are followed | PBI-033, manual QA | ⬜ |
| 3 | CLI commands behave as specified in TA §6.3 | PBI-019–PBI-029, PBI-023 | ⬜ |
| 4 | No calls to real cloud APIs at runtime | Code review, egress review | ⬜ |
| 5 | Progress persists; "Reset lesson" and "Reset all" work | PBI-040, PBI-041, PBI-044 | ⬜ |
| 6 | SWA + ACA, deployed only through GitHub Actions with OIDC and Managed Identities | PBI-007, PBI-008, PBI-057 | ⬜ |
| 7 | NFR-01, NFR-06, and NFR-08 verified and recorded | PBI-053, PBI-054, PBI-056 | ⬜ |

## Decision Log

| Date | Decision | Rationale | Reference |
| --- | --- | --- | --- |
| 2026-12-15 | The simulation engine runs in the .NET backend, and the API is stateless (the client stores the workspace and state). | One testable engine, also used by content CI. No database, easy scaling, fits "no auth". | TA §5.1 |
| 2026-12-15 | Frontend on Azure Static Web Apps (Standard), API on Azure Container Apps as the SWA linked backend. | Global CDN for static files, PR previews, and same-origin `/api` with no CORS. | TA §5.1, §10.1 |
| 2026-12-15 | Taste Skill (`design-taste-frontend`) rejected. In-house design guidelines and own tooling are used instead. | Security scan: Gen Agent Trust Hub rated it Critical (malware flag, blacklisted URLs, prompt injection). Snyk rated it Medium. | TA §11.2, §11.3, R6 |
| 2026-12-15 | Backend and frontend live in separate top-level folders (`backend/`, `frontend/`). Content, infra, and CI stay at the root. | Independent toolchains and path-scoped CI and Dependabot. | TA §11 |
| 2026-12-15 | Infrastructure is Terraform (`azurerm`), not Bicep or azd. Remote state is in one Azure Storage account with one container per environment. Aspire is used for local runs only. | One IaC tool that the team uses, and no azd dependency. Keeps state out of the repository and gives locking through blob leases. | TA §5.2, §10, §11.4 |
| 2026-12-15 | Frontend unit tests use Vitest (`vitest-angular`) with Angular Testing Library (`@testing-library/angular`, `@testing-library/dom`). Tests query by role and text, not implementation details. | One team-wide testing approach that focuses on user-visible behavior. Vitest is the Nx default for Angular. | TA §13 |
| 2026-12-15 | Frontend libraries are buildable (`@nx/angular:package` with ng-packagr, output to `dist/libs/...`). Their build target is cached, so unchanged libs are not rebuilt. | Nx can restore unchanged library builds from cache, and each lib is a self-contained package. | TA §11 |
| 2026-12-15 | Backend uses central package management, a shared `Directory.Build.props`, `.editorconfig`, and SonarAnalyzer.CSharp (referenced from `Directory.Build.props`). Warnings are treated as errors in **every** build (local and CI). | One place for versions and build settings. Consistent style. Static analysis without a Sonar server. Issues are caught before PR. | TA §11.5, PBI-064 |

## Open Questions

| # | Question | Owner | Status |
| --- | --- | --- | --- |
| Q1 | Run the simulation client-side (WASM) later? | Product owner | Open (not in MVP) |
| Q2 | Browser telemetry, or server-side only? | Product owner | Open (proposal: server-side only) |
| Q3 | Custom domain, branding, and "Terraform" trademark use | Product owner | Open |

## Change Log

| Date | Change |
| --- | --- |
| 2026-12-15 | PBI-005 completed (marked before merge): `ci.yml` runs on `pull_request` only (TA §12.1 updated to match). Jobs are path-filtered through `dorny/paths-filter`, and `ci-passed` is the only required check. Open item: backend coverage, pending the first test project. |
| 2026-12-15 | PBI-005 CI workflow started: `.github/workflows/ci.yml` with path-filtered `backend`, `frontend`, `content`, `e2e`, and `security` jobs, plus the `ci-passed` aggregate check. Actions pinned to commit SHAs. Backend coverage and the content validation are placeholders until PBI-033 and the first test project. |
| 2026-12-15 | PBI-004 completed: `web` added to the AppHost with `AddJavaScriptApp` (Aspire.Hosting.JavaScript 17.0.1, central version). `proxy.conf.mjs` forwards `/api` to `services__api__http__0`, since JSON cannot read the Aspire-injected target. Verified through `aspire start`: `/api` reaches the API and the root serves. The API has no `/api` routes yet, so `/api/health` returns the API's 404. |
| 2026-12-15 | PBI-064 backend build standards started: CPM, `Directory.Build.props`, `backend/.editorconfig`, `nuget.config`, and SonarAnalyzer.CSharp added. Lock files pending the first project. |
| 2026-12-15 | PBI-003 Nx Angular application shell completed: `apps/web` (standalone, `OnPush`, lazy home route), `apps/web-e2e` (Playwright), and eight empty tagged libs from TA §11 with module-boundary constraints. Chromium e2e run pending CI. |
| 2026-12-15 | Progress counters corrected to match the board: PBI-002 was done but not counted. |
| 2026-12-15 | PBI-001 repository scaffolding and folder structure completed. |
| 2026-12-15 | Technical assignment drafted, then revised: SWA + ACA hosting, Taste Skill replaced with in-house design guidelines, backend and frontend folders split. |
| 2026-12-15 | Backlog created (63 PBIs, 277 MVP points), and this progress tracker added. |
| 2026-12-15 | Backend build standards added (TA §11.5): CPM, `Directory.Build.props`, `.editorconfig`, SonarAnalyzer.CSharp, warnings as errors. New PBI-064 (M0, 3 pts). The MVP is now 59 PBIs and 280 points. |
| 2026-12-15 | PBI-002 completed: AppHost, ServiceDefaults, and the empty API (`/health`, `/alive`, `/openapi/v1.json`). Central package versions moved to `Directory.Packages.props`. Lock files generated. Traces verified in the Aspire dashboard. |
| 2026-12-15 | Project docs (`Idea.md`, `TechnicalAssignment.md`, `AzurePbis.md`, `Progress.md`) moved to `docs/`. |
