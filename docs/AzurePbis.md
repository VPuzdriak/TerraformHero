# Terraform Hero: Product Backlog (Azure DevOps PBIs)

This backlog is derived from [TechnicalAssignment.md](./TechnicalAssignment.md). It is written for the Azure DevOps **Scrum** process: Epic → Product Backlog Item. Track status in [Progress.md](./Progress.md).

## Conventions

| Field | Values |
| --- | --- |
| ID | `PBI-###` (local ID, never renumbered; new items get the next free number). After import into Azure DevOps, record the work item number in [Progress.md](./Progress.md). |
| Epic | `E1`–`E7` (see below) |
| Iteration | `M0`–`M4`, `Post-MVP` (milestones from TA §14) |
| Priority | `M` Must, `S` Should, `C` Could (TA §3) |
| Effort | Story points (Fibonacci: 1, 2, 3, 5, 8, 13) |
| Area | `Backend`, `Frontend`, `Content`, `Infra`, `DevOps`, `Design` |
| Refs | Requirement IDs and sections of the technical assignment (TA) |

All PBIs share this **Definition of Done**:

- Code is merged to `main` through a reviewed PR, and `ci-passed` is green.
- Tests are added for the new behavior. Backend engine coverage stays ≥ 80% (NFR-10).
- Backend: zero build warnings (warnings are errors in every build, including SonarAnalyzer.CSharp rules), `dotnet format whitespace --verify-no-changes` passes, and new packages are versioned only in `Directory.Packages.props` (TA §11.5).
- The change is deployed to `dev` automatically, and the related docs are updated.
- UI PRs complete the design review checklist and pass the visual, axe, and Lighthouse checks (TA §11.2).
- No secrets are stored in code or pipelines.

## Epics

| Epic | Title | Milestones |
| --- | --- | --- |
| E1 | Foundation & platform | M0 |
| E2 | Simulation engine | M1, M3 |
| E3 | Content model & checks | M2 |
| E4 | Lesson experience (frontend) | M2, M3 |
| E5 | Azure provider & curriculum | M2, M3 |
| E6 | Hardening & launch | M4 |
| E7 | Post-MVP | Post-MVP |

---

## E1: Foundation & Platform (M0)

### PBI-001: Repository scaffolding and folder structure
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 2 · **Refs** TA §11 · **Depends on** none

Create the repository layout with separate `backend/` and `frontend/` folders, plus shared `docs/`, `content/`, `infra/`, and `.github/`.

- [x] `backend/` contains `TerraformHero.slnx` and `global.json`. The build configuration files are delivered in PBI-064.
- [x] `frontend/` contains an empty Nx workspace with `package-lock.json`.
- [x] Root `.editorconfig` (`root = true`, shared basics), `.gitignore` (including Terraform `.terraform/` and state files), and `README.md` (how to run locally).

### PBI-064: Backend build standards (CPM, Build.props, .editorconfig, SonarAnalyzer)
**Area** Backend · **Iteration** M0 · **Priority** M · **Effort** 3 · **Refs** TA §11.5, NFR-10 · **Depends on** PBI-001

- [x] `backend/Directory.Packages.props` enables central package management (`ManagePackageVersionsCentrally`, `CentralPackageTransitivePinningEnabled`). No `.csproj` contains a package `Version`.
- [x] `SonarAnalyzer.CSharp` is referenced once in `backend/Directory.Build.props` (version in `Directory.Packages.props`) and is active in every project.
- [x] `backend/Directory.Build.props` sets `net11.0`, `Nullable`, `ImplicitUsings`, `LangVersion`, `AnalysisLevel=latest-recommended`, `EnforceCodeStyleInBuild`, `GenerateDocumentationFile` (src only), `TreatWarningsAsErrors` and `MSBuildTreatWarningsAsErrors` (always on, locally and in CI), and CI-only `ContinuousIntegrationBuild` and `Deterministic`.
- [x] `backend/.editorconfig` defines the C# style, naming rules, and IDE, CA, and Sonar severities, with a reason for every deviation from "Sonar way". Generated code is excluded.
- [ ] Lock files are committed (`RestorePackagesWithLockFile`). `nuget.config` has package source mapping, and `NuGetAudit` fails the build on high or critical advisories.
- [x] Check: a deliberate Sonar violation (e.g. an empty `catch`) fails both a local build and the CI build, and adding a `Version` to a `.csproj` fails the restore.
- [x] No `NoWarn` or `WarningsNotAsErrors` in project files. Rule tuning happens only in `.editorconfig`.

### PBI-002: Aspire AppHost, ServiceDefaults, and empty API
**Area** Backend · **Iteration** M0 · **Priority** M · **Effort** 3 · **Refs** TA §5.2, §11.4, NFR-08 · **Depends on** PBI-001, PBI-064

- [x] `TerraformHero.AppHost` and `TerraformHero.ServiceDefaults` are created (OpenTelemetry, health checks, resilience).
- [x] `TerraformHero.Api` (Minimal APIs, .NET 11) exposes `/health` and `/alive`, and publishes `/openapi/v1.json`.
- [x] `aspire run` starts the API, and traces appear in the Aspire dashboard.

### PBI-003: Nx Angular application shell
**Area** Frontend · **Iteration** M0 · **Priority** M · **Effort** 3 · **Refs** TA §11, §11.1 · **Depends on** PBI-001

- [x] `apps/web` and `apps/web-e2e` (Playwright) are generated. The app uses standalone components, `OnPush`, and lazy routes.
- [x] Empty libs are created with tags (`type:feature|ui|data-access|util`), and `@nx/enforce-module-boundaries` is enabled.
- [x] `nx run-many -t lint test build` passes.

### PBI-004: Local orchestration of the frontend through Aspire
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 2 · **Refs** TA §11.4 · **Depends on** PBI-002, PBI-003

- [x] `frontend/apps/web/proxy.conf.mjs` forwards `/api` to the API, using the target supplied by Aspire. The Angular dev server reads it from `services__api__http__0`. The file is `.mjs` instead of `.json` because a JSON config cannot read the Aspire-injected address.
- [x] The Angular app calls only the relative `/api` path, with no environment-specific URLs.

### PBI-005: CI workflow with path filters
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 3 · **Refs** TA §12.1, §12.2, §11.5 · **Depends on** PBI-002, PBI-003, PBI-064

- [ ] `ci.yml` has `backend`, `frontend`, `content`, `e2e`, and `security` jobs, triggered by `backend/**`, `frontend/**`, and `content/**` path filters.
- [ ] The `backend` job runs `dotnet restore --locked-mode`, `dotnet format whitespace --verify-no-changes`, `dotnet build -c Release` (warnings as errors), and the tests with coverage.
- [ ] An aggregate `ci-passed` job is the only required status check.
- [ ] The Nx cache and NuGet cache are enabled. `permissions: contents: read` is the default.

### PBI-006: Azure infrastructure (Terraform, state in Azure Storage)
**Area** Infra · **Iteration** M0 · **Priority** M · **Effort** 8 · **Refs** TA §10.1, §10.2, §11 · **Depends on** PBI-002

- [ ] `infra/bootstrap` creates the state storage account once: one container per environment (`tfstate-dev`, `tfstate-prod`), blob versioning and soft delete on, public access off.
- [ ] `infra/environments/dev` and `infra/environments/prod` are Terraform (`azurerm`) roots. They provision per environment: RG, ACR (admin disabled), Log Analytics + App Insights (local auth disabled), ACA environment, Container App `api`, SWA Standard with the linked backend → `api`, and the user-assigned identity for the apps.
- [ ] The `azurerm` backend uses `use_azuread_auth`, one blob per environment state, and blob-lease locking. No storage keys or state files are committed.
- [ ] Terraform ignores `api` image changes after creation (`lifecycle.ignore_changes`), so CI sets the image.
- [ ] RBAC: the apps identity has `AcrPull`, `Monitoring Metrics Publisher`, and (later) `Key Vault Secrets User`.
- [ ] `api` scales from 0 (dev) and from 1 (prod), with an HTTP scale rule.
- [ ] `terraform apply` succeeds for `dev`, and a second `plan` shows no changes.

### PBI-007: GitHub OIDC deployment identity and environments
**Area** Infra · **Iteration** M0 · **Priority** M · **Effort** 3 · **Refs** TA §10.2, §12.2 · **Depends on** PBI-006

- [ ] The user-assigned identity `id-terraformhero-github-{env}` has federated credentials with the subjects `repo:<org>/<repo>:environment:dev|prod`.
- [ ] Roles: `Contributor` (RG), `AcrPush` (ACR), and `Storage Blob Data Contributor` (tfstate storage account).
- [ ] The GitHub environments `dev` and `prod` hold only non-secret variables. `prod` requires approval.

### PBI-008: Deployment workflow (infra, api, web, smoke)
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 5 · **Refs** TA §12.1, §10.2 · **Depends on** PBI-005, PBI-007

- [ ] `deploy.yml` runs the `infra` (`terraform apply`), `api` (SHA-tagged image → `az containerapp update`), `web`, and `smoke` jobs.
- [ ] The `web` job fetches the SWA deployment token through Azure CLI after the OIDC login, masks it, and deploys `frontend/dist/apps/web/browser` with `skip_app_build: true`.
- [ ] The smoke job checks `/api/health` through the SWA hostname and the landing page.
- [ ] A push to `main` deploys dev. `prod` deploys after manual approval.

### PBI-009: Security baseline for the repository
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 2 · **Refs** TA §10.3, §12.2 · **Depends on** PBI-005

- [ ] `dependabot.yml` covers NuGet (`backend/`, which updates `Directory.Packages.props`), npm (`frontend/`), GitHub Actions, and Docker.
- [ ] CodeQL (C#, JS/TS) and the dependency-review action are enabled.
- [ ] All third-party actions are pinned to a commit SHA. Branch protection on `main` requires one review.

### PBI-010: Design guidelines, tokens, and agent instructions
**Area** Design · **Iteration** M0 · **Priority** M · **Effort** 5 · **Refs** TA §11.2, R7 · **Depends on** PBI-003

- [ ] `frontend/docs/design-guidelines.md` covers the principles, tokens, layout, motion, copy tone, and do/don't examples.
- [ ] `.github/instructions/frontend.instructions.md` (`applyTo: "frontend/**"`) is added, with no scripts and no external URLs.
- [ ] `frontend/libs/ui/shared/src/styles/tokens.css` defines light and dark tokens. Self-hosted OFL fonts are added.
- [ ] Stylelint rejects raw colors and non-token spacing outside `tokens.css`.

### PBI-011: PR template and third-party tools policy
**Area** DevOps · **Iteration** M0 · **Priority** M · **Effort** 1 · **Refs** TA §11.2, §11.3 · **Depends on** PBI-010

- [ ] The PR template includes the design review checklist (tokens, both themes, reduced motion, copy).
- [ ] The third-party agent skills and tools policy, with its list of approved tools, is documented.

---

## E2: Simulation Engine (M1, M3)

### PBI-012: HCL lexer and parser with source spans
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 13 · **Refs** TA §6.1, NFR-05 · **Depends on** PBI-002

- [ ] Parses all block types, attributes, nested blocks, literals, heredocs, and `${}` templates from TA §6.1 into an AST with file, line, and column spans.
- [ ] Invalid input produces Terraform-style diagnostics, without exceptions.
- [ ] Has no dependency on native Terraform or Go binaries. Test coverage is ≥ 90% for the parser.

### PBI-013: Expression evaluator and built-in functions
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 8 · **Refs** TA §6.1, §6.2 · **Depends on** PBI-012

- [ ] Evaluates references, operators, conditionals, `for` expressions, splat, and indexing.
- [ ] Implements the initial function set (`lower` … `jsonencode`). `file` reads workspace files only.
- [ ] Unknown values render as `(known after apply)`.

### PBI-014: Variables, locals, and outputs
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 5 · **Refs** TA §6.1 · **Depends on** PBI-013

- [ ] Variable precedence works: defaults, `terraform.tfvars`, `*.auto.tfvars`, `-var-file`, and `-var`.
- [ ] `type` constraints and `validation` blocks are enforced, with Terraform-like errors.
- [ ] `locals` and `output` (including `sensitive`) are evaluated.

### PBI-015: Dependency graph
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 5 · **Refs** TA §6.2 · **Depends on** PBI-013

- [ ] The graph is built from references and `depends_on`, and gives a deterministic topological order.
- [ ] Cycles are reported with a Terraform-like message.

### PBI-016: Simulated provider abstraction, `azurerm_resource_group`, and `random`
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 8 · **Refs** TA §6.4, NFR-11 · **Depends on** PBI-013

- [ ] The provider SDK covers schemas (required, optional, computed, ForceNew), validation rules, computed attributes, and simulated errors.
- [ ] `azurerm_resource_group` is implemented with realistic fake IDs. `random_string`, `random_integer`, and `random_pet` are seeded per workspace.
- [ ] A new provider can be added without changing the engine core.

### PBI-017: State model (v4-like JSON)
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 3 · **Refs** TA §6.5 · **Depends on** PBI-016

- [ ] The state has `version`, `serial`, `lineage`, `resources[]`, and `outputs`, and round-trips through JSON.
- [ ] `serial` increments on every change.

### PBI-018: CLI command parser, dispatcher, and shell helpers
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 3 · **Refs** TA §6.3 · **Depends on** PBI-012

- [ ] Parses `terraform <cmd> [flags]` and the shell helpers `ls`, `cat`, `clear`, `help`, and `history`.
- [ ] Unknown commands print `command not found`. Commands that need `init` fail with the real Terraform message until `init` has run.

### PBI-019: `version`, `init`, `validate`, and `fmt`
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 5 · **Refs** TA §6.3 · **Depends on** PBI-014, PBI-016, PBI-018

- [ ] `init` checks `required_providers` and `backend`, prints the simulated provider versions, and marks the workspace as initialized.
- [ ] `validate` runs the parser, types, and schema checks.
- [ ] `fmt` produces canonical formatting, and supports `-check` and `-diff`. Without `-check`, it returns the changed files.

### PBI-020: `plan` diff engine and renderer
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 8 · **Refs** TA §6.3, §6.4 · **Depends on** PBI-015, PBI-017, PBI-019

- [ ] Computes create, update, replace (ForceNew), and destroy actions between the config and the state.
- [ ] Output uses Terraform's symbols (`+ ~ -/+ -`), ANSI colors, and `Plan: X to add, Y to change, Z to destroy.`
- [ ] Supports `-out`, `-var`, `-var-file`, `-target`, and `-destroy`.

### PBI-021: `apply`, `destroy`, and `output`
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 5 · **Refs** TA §6.3, §9.1 · **Depends on** PBI-020

- [ ] `apply` without `-auto-approve` returns `awaitingInput`. `stdin: "yes"` completes the apply, and any other value cancels it.
- [ ] Apply fills in computed attributes and prints the outputs. `destroy` respects `prevent_destroy`.
- [ ] `output [-json] [NAME]` and `show [-json]` work.

### PBI-022: Simulation API endpoints, limits, and rate limiting
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 5 · **Refs** TA §9, §9.1, §6.6, NFR-01, NFR-04 · **Depends on** PBI-021

- [ ] `POST /api/v1/simulate`, `/validate`, and `/format` are implemented as specified. Each endpoint has a unique endpoint name.
- [ ] Limits are enforced: 256 KB request, 30 files, 64 KB per file, 500 instances, 2 s timeout, and 60 requests/min per IP.
- [ ] Simulated Terraform errors return 200 with `exitCode: 1`. Request errors use ProblemDetails.
- [ ] Learner text is never logged. p95 latency is ≤ 300 ms for lesson-sized workspaces.

### PBI-023: Golden output test harness
**Area** Backend · **Iteration** M1 · **Priority** M · **Effort** 3 · **Refs** TA §13, R2 · **Depends on** PBI-020

- [ ] Verify-based snapshot tests compare CLI output for the core scenarios against fixtures captured from a real Terraform CLI.

### PBI-024: `count`, `for_each`, splat, and dynamic blocks
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 8 · **Refs** TA §6.1, §6.2 · **Depends on** PBI-020

- [ ] Instances expand to `addr[0]` and `addr["key"]`, with `each.key` and `each.value`. The 500-instance cap is enforced.
- [ ] `dynamic` blocks and splat over instances work. `lifecycle` (`ignore_changes`, `create_before_destroy`) affects plans.

### PBI-025: Local modules
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 8 · **Refs** TA §6.2 · **Depends on** PBI-024

- [ ] `module` blocks with `source = "./modules/x"` work, with inputs, outputs, and module-prefixed addresses in plan and state.
- [ ] A small set of whitelisted "registry" modules is emulated from bundled sources.

### PBI-026: State commands and the `moved` block
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 5 · **Refs** TA §6.3 · **Depends on** PBI-021

- [ ] `state list`, `state show`, `state mv`, and `state rm` work.
- [ ] `moved` blocks are honored in plan.

### PBI-027: Workspaces and simulated backends
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 5 · **Refs** TA §6.3, §6.5 · **Depends on** PBI-021

- [ ] `workspace list`, `new`, `select`, and `show` keep a separate state per workspace.
- [ ] `backend "azurerm"` and `"local"` are recognized. The remote backend is a named state slot, and a locking message is shown.

### PBI-028: `import` with lesson fixtures
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 3 · **Refs** TA §6.3, §7.1 · **Depends on** PBI-021, PBI-031

- [ ] `terraform import ADDR ID` imports pre-seeded resources defined in the lesson `fixtures/`.

### PBI-029: `graph` command
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 2 · **Refs** TA §6.3 · **Depends on** PBI-015

- [ ] Prints the dependency graph in DOT format.

### PBI-030: `terraform console`
**Area** Backend · **Iteration** Post-MVP · **Priority** S · **Effort** 3 · **Refs** TA §6.3 · **Depends on** PBI-013

- [ ] An interactive expression evaluation mode in the terminal.

---

## E3: Content Model & Checks (M2)

### PBI-031: Content schemas, loader, and content endpoints
**Area** Backend · **Iteration** M2 · **Priority** M · **Effort** 5 · **Refs** TA §7, §9, FR-40 · **Depends on** PBI-022

- [ ] `path.schema.json` and `lesson.schema.json` are defined. The loader reads `content/` into memory, and content is copied into the API image.
- [ ] The `/paths`, `/paths/{pathId}`, lesson, hint, and solution endpoints work, each with a unique endpoint name.
- [ ] Adding a lesson requires no code changes.

### PBI-032: Check registry and evaluators
**Area** Backend · **Iteration** M2 · **Priority** M · **Effort** 8 · **Refs** TA §7.3, FR-15 · **Depends on** PBI-031

- [ ] `ICheck` is registered by name. The `config.*`, `state.*`, `history.*`, and `plan.*` checks from TA §7.3 are implemented.
- [ ] `/simulate` and `/validate` return check results and `lessonCompleted`.

### PBI-033: Content validation in CI
**Area** Backend · **Iteration** M2 · **Priority** M · **Effort** 3 · **Refs** TA §13, FR-41 · **Depends on** PBI-032

- [ ] For every lesson, the schema is valid, the starter files do **not** pass all checks, and the solution passes all checks after the scripted `init → plan → apply`.
- [ ] Runs in the `content` CI job.

---

## E4: Lesson Experience, Frontend (M2, M3)

### PBI-034: Generated OpenAPI client
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 2 · **Refs** TA §9, §11 · **Depends on** PBI-022

- [ ] `libs/data-access/api` is generated from `/openapi/v1.json`, and a regeneration script is documented.

### PBI-035: Landing and path pages
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 5 · **Refs** FR-01, FR-02, FR-05, TA §11.2 · **Depends on** PBI-010, PBI-031, PBI-034

- [ ] The landing page has a hero with a live-looking lesson preview, "how it works", and the path selection. AWS shows "Coming soon".
- [ ] The path page lists lessons by module, with difficulty, time, and completion status.
- [ ] Follows the design guidelines, with visual baselines committed.

### PBI-036: Lesson page layout and instructions
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 5 · **Refs** FR-03, FR-04, FR-05, FR-10 · **Depends on** PBI-035

- [ ] `/{path}/lessons/{slug}` deep links work with no locked lessons. Previous and next navigation is included.
- [ ] Resizable Instructions, Editor, and Terminal panels.
- [ ] Sanitized Markdown, with "Copy" and "Insert into editor" on code fences.

### PBI-037: Monaco editor with HCL support
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 8 · **Refs** FR-11, FR-12 · **Depends on** PBI-036

- [ ] A multi-file editor with create, rename, and delete when the lesson allows it.
- [ ] HCL Monarch highlighting and a theme derived from the tokens.
- [ ] Debounced `/validate` (about 500 ms) shows inline diagnostics.

### PBI-038: Terminal with xterm.js
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 8 · **Refs** FR-14, TA §9.1 · **Depends on** PBI-036

- [ ] Command history (up/down), `clear`, `help`, and ANSI rendering. The theme follows the app theme.
- [ ] Handles `awaitingInput` prompts (e.g. apply confirmation). Applies the `files` returned by `fmt` to the editor.

### PBI-039: Checks panel and success state
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 3 · **Refs** FR-15, FR-16 · **Depends on** PBI-032, PBI-038

- [ ] The live checklist updates after commands and edits. When all checks pass, a success state with a "Next lesson" call to action appears.

### PBI-040: Hints, show solution, and reset lesson
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 3 · **Refs** FR-17, FR-18 · **Depends on** PBI-039

- [ ] Hints are revealed one at a time. "Show solution" replaces the files after confirmation. "Reset" restores the starter files and clears the state.

### PBI-041: Local progress persistence
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 5 · **Refs** FR-30, FR-31 · **Depends on** PBI-037, PBI-038

- [ ] IndexedDB stores the completed lessons, files, state, and history per path and lesson.
- [ ] Progress is restored on reload. "Reset all progress" is available in settings.

### PBI-042: Static Web Apps configuration
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 2 · **Refs** TA §10.3 · **Depends on** PBI-008

- [ ] `staticwebapp.config.json` sets the `navigationFallback` (excluding `/api/*` and assets), the CSP (Monaco workers, `font-src 'self'`), HSTS, the other security headers, and cache rules.

### PBI-043: PR preview and frontend design workflows
**Area** DevOps · **Iteration** M2 · **Priority** S · **Effort** 3 · **Refs** TA §12.1, §11.2 · **Depends on** PBI-008, PBI-042

- [ ] `pr-preview.yml` deploys to a SWA preview environment on dev, comments the URL, and closes the environment when the PR closes.
- [ ] `frontend-design.yml` runs Playwright screenshots, axe, and Lighthouse CI against the preview, with no Azure credentials.

### PBI-044: End-to-end tests for core journeys
**Area** Frontend · **Iteration** M2 · **Priority** M · **Effort** 3 · **Refs** TA §13, §2.2 · **Depends on** PBI-040, PBI-041

- [ ] Playwright covers: completing lesson 3, a deep link, progress persisting after reload, and reset lesson. Runs in the `e2e` CI job.

### PBI-045: Provider schema endpoint and editor autocomplete
**Area** Frontend · **Iteration** M3 · **Priority** S · **Effort** 5 · **Refs** FR-13, TA §9 · **Depends on** PBI-037, PBI-050

- [ ] `GET /providers/{name}/schema` is implemented. Monaco autocompletes resource types and attributes.

### PBI-046: Simulated resources "portal" view
**Area** Frontend · **Iteration** M3 · **Priority** S · **Effort** 3 · **Refs** FR-19 · **Depends on** PBI-039

- [ ] A read-only tree or table of the resources in the current simulated state.

---

## E5: Azure Provider & Curriculum (M2, M3)

### PBI-047: Lessons 1–8 (Basics and Language)
**Area** Content · **Iteration** M2 · **Priority** M · **Effort** 8 · **Refs** TA §8, FR-42 · **Depends on** PBI-033

- [ ] Lessons 1–8 are authored with instructions, starter files, solutions, checks, and hints. All pass content CI.

### PBI-048: Simulated `utility` providers
**Area** Backend · **Iteration** M2 · **Priority** M · **Effort** 2 · **Refs** TA §6.4 · **Depends on** PBI-016

- [ ] `null_resource` and `terraform_data` are implemented.

### PBI-049: Simulated `az` CLI subset
**Area** Backend · **Iteration** M3 · **Priority** S · **Effort** 2 · **Refs** TA §6.3 · **Depends on** PBI-018

- [ ] `az login`, `az account show`, and `az group list` return simulated output. No network calls are made.

### PBI-050: Full `azurerm` MVP resource coverage
**Area** Backend · **Iteration** M3 · **Priority** M · **Effort** 13 · **Refs** TA §6.4, R3 · **Depends on** PBI-016

- [ ] All MVP resource types and the data sources (`azurerm_client_config`, `azurerm_resource_group`, `azurerm_subscription`) are implemented.
- [ ] Naming rules, location and SKU validation, ForceNew attributes, and simulated errors (name taken, missing parent) work.
- [ ] Pinned to one `azurerm` major version, which is shown in `init` and `version`.

### PBI-051: Lessons 9–15 (Azure resources)
**Area** Content · **Iteration** M3 · **Priority** M · **Effort** 8 · **Refs** TA §8 · **Depends on** PBI-024, PBI-050

- [ ] Lessons 9–15 are authored, and all pass content CI.

### PBI-052: Lessons 16–20 (State, Modules, Capstone)
**Area** Content · **Iteration** M3 · **Priority** M · **Effort** 8 · **Refs** TA §8 · **Depends on** PBI-025, PBI-026, PBI-027, PBI-028

- [ ] Lessons 16–20 are authored, and all pass content CI. The capstone combines the concepts from earlier lessons.

---

## E6: Hardening & Launch (M4)

### PBI-053: Accessibility audit (WCAG 2.1 AA)
**Area** Frontend · **Iteration** M4 · **Priority** M · **Effort** 5 · **Refs** NFR-06, TA §15.7 · **Depends on** PBI-044

- [ ] Full keyboard navigation and screen-reader labels for panels and checks. Contrast passes in both themes.
- [ ] axe reports zero serious or critical issues on the main pages. Results are recorded.

### PBI-054: Performance and load verification
**Area** DevOps · **Iteration** M4 · **Priority** M · **Effort** 5 · **Refs** NFR-01, NFR-02, TA §15.7 · **Depends on** PBI-022, PBI-043

- [ ] Lighthouse CI budgets are enforced: LCP ≤ 2.5 s on 4G, plus CLS and bundle size limits.
- [ ] A k6 or Azure Load Testing run at 200 RPS on `/simulate` meets p95 ≤ 300 ms. Results are recorded.

### PBI-055: Security hardening
**Area** Backend · **Iteration** M4 · **Priority** M · **Effort** 5 · **Refs** TA §6.5, §10.3, NFR-04 · **Depends on** PBI-022, PBI-006

- [ ] The Forwarded Headers middleware trusts only the platform proxies, so rate limiting uses the real client IP.
- [ ] Trivy image scanning runs in CI. The CSP is verified in the deployed app.
- [ ] (S) The state is HMAC-signed with a key in Key Vault, accessed through Managed Identity. Tampered state returns a friendly reset message.

### PBI-056: Observability dashboards and alerts
**Area** DevOps · **Iteration** M4 · **Priority** M · **Effort** 3 · **Refs** NFR-03, NFR-08, TA §15.7 · **Depends on** PBI-006

- [ ] An App Insights workbook shows request rate, p95 latency, error rate, and simulate exit codes.
- [ ] Alerts fire on availability below target and on error spikes.

### PBI-057: Production environment and custom domain
**Area** Infra · **Iteration** M4 · **Priority** M · **Effort** 3 · **Refs** TA §10.1, TA §15.6 · **Depends on** PBI-008

- [ ] `prod` is provisioned. The custom domain on SWA uses a managed certificate. The first production deployment goes through approval.

### PBI-058: Privacy, telemetry notice, and legal disclaimer
**Area** Frontend · **Iteration** M4 · **Priority** M · **Effort** 2 · **Refs** NFR-09, Q2, Q3 · **Depends on** PBI-035

- [ ] A cookie and telemetry notice is shown. Only anonymous, server-side usage events are collected.
- [ ] A "not affiliated with HashiCorp" disclaimer appears in the footer.

### PBI-059: Mobile read-only lesson view
**Area** Frontend · **Iteration** M4 · **Priority** M · **Effort** 3 · **Refs** NFR-07 · **Depends on** PBI-036

- [ ] On small screens, lessons render read-only with a "best on desktop" notice. Tested on the latest two versions of the target browsers.

---

## E7: Post-MVP

### PBI-060: Lesson search and filtering
**Area** Frontend · **Iteration** Post-MVP · **Priority** C · **Effort** 3 · **Refs** FR-06 · **Depends on** PBI-035

- [ ] Filter the lessons on a path page by keyword and tag.

### PBI-061: Export and import progress
**Area** Frontend · **Iteration** Post-MVP · **Priority** C · **Effort** 2 · **Refs** FR-32 · **Depends on** PBI-041

- [ ] Download all progress as JSON and restore it from a file, with schema validation.

### PBI-062: Visual dependency graph
**Area** Frontend · **Iteration** Post-MVP · **Priority** C · **Effort** 5 · **Refs** FR-20 · **Depends on** PBI-029

- [ ] Renders the `terraform graph` output as an interactive diagram.

### PBI-063: AWS learning path
**Area** Backend, Content · **Iteration** Post-MVP · **Priority** C · **Effort** 13+ (split before starting) · **Refs** TA §1.3, NFR-11 · **Depends on** PBI-050, PBI-052

- [ ] The simulated `aws` provider and the AWS curriculum are added without changes to the engine core. The AWS path is no longer marked "Coming soon".
