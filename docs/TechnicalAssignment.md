# Terraform Hero: Technical Assignment

| Item | Value |
| --- | --- |
| Project | Terraform Hero |
| Document type | Technical assignment (technical specification) |
| Source | [Idea.md](./Idea.md) |
| Status | Draft v1.0 |
| Reference product | [GitHub Actions Hero](https://github-actions-hero.vercel.app/) |

---

## 1. Purpose and Scope

### 1.1 Purpose

Build **Terraform Hero**, a free, anonymous, interactive web tutorial that teaches Terraform. It follows the model of GitHub Actions Hero: short lessons, an in-browser editor, and an **emulated** toolchain that gives instant feedback. Here the emulated toolchain is a Terraform CLI with simulated cloud providers.

### 1.2 Goals

1. Teach Terraform fundamentals and cloud-specific usage through hands-on lessons.
2. Let learners pick a **learning path** (Azure first, AWS later).
3. Give a realistic experience: write HCL in an editor and run `terraform` commands in a terminal.
4. **Never provision real resources.** Everything is simulated.
5. No sign-up. Any lesson can be opened directly.

### 1.3 Non-Goals (MVP)

- User accounts, authentication, or cloud-synced progress.
- Running the real Terraform binary or calling real cloud/provider APIs.
- Full HCL / Terraform language compatibility (only the subset the lessons need, see §6).
- The AWS learning path. The architecture must support it, but no AWS content ships in the MVP.
- Paid content, certificates, leaderboards.

### 1.4 Glossary

| Term | Meaning |
| --- | --- |
| Learning path | Ordered set of lessons for one cloud (e.g. `azure`, `aws`). |
| Lesson | One interactive unit: instructions, starter files, and success checks. |
| Workspace | The learner's virtual files (`*.tf`, `*.tfvars`) plus the simulated state for one lesson. |
| Simulation engine | Backend component that parses HCL and emulates Terraform CLI behavior. |
| Simulated provider | In-memory model of a provider (`azurerm`, later `aws`) with resource schemas and fake API behavior. |
| Check | A machine-verifiable success condition of a lesson. |

---

## 2. Users and Main Scenarios

### 2.1 Personas

- **Beginner:** Knows some cloud basics, has never used IaC. Follows the path from the start.
- **Practitioner:** Has used Terraform a bit. Jumps straight to a specific topic (modules, state, etc.).
- **Instructor:** Shares deep links to lessons during workshops.

### 2.2 Key User Journeys

1. **First visit:** The learner opens the landing page, picks the **Azure** path, starts lesson 1, edits `main.tf`, runs `terraform init` and `terraform plan` in the terminal, all checks go green, and they continue to the next lesson.
2. **Deep link:** The learner opens `/azure/lessons/remote-state`. The lesson loads with its starter workspace. No earlier lessons are required.
3. **Return visit:** The learner comes back the next day. Completed lessons and in-progress workspaces are restored from browser storage.
4. **Stuck:** The learner opens hints one at a time, then uses "Show solution" or "Reset lesson".

---

## 3. Functional Requirements

Priority: **M** = Must (MVP), **S** = Should, **C** = Could.

### 3.1 Catalog and Navigation

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | The landing page explains the product and lists the available learning paths. Paths that are not available yet (AWS) show "Coming soon". | M |
| FR-02 | Each path page lists its lessons, grouped by module, with a title, short description, estimated time, difficulty, and completion status. | M |
| FR-03 | Every lesson has a stable, shareable URL: `/{path}/lessons/{lessonSlug}`. | M |
| FR-04 | No lesson is locked. Any lesson can be opened at any time. | M |
| FR-05 | "Previous" and "Next" navigation inside a path. | M |
| FR-06 | Search and filter lessons by keyword or tag. | C |

### 3.2 Lesson Workspace

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-10 | The lesson screen has three areas: **Instructions** (Markdown), **Editor** (multi-file), and **Terminal**. Panels can be resized. | M |
| FR-11 | The editor supports several files per lesson (e.g. `main.tf`, `variables.tf`, `outputs.tf`, `terraform.tfvars`). It also supports creating, renaming, and deleting files when the lesson allows it. | M |
| FR-12 | The editor provides HCL syntax highlighting, bracket matching, and inline diagnostics (errors and warnings returned by the engine). | M |
| FR-13 | Editor autocomplete for resource types and attributes, based on the simulated provider schemas. | S |
| FR-14 | The terminal accepts the commands listed in §6.3. It supports command history (up/down keys), `clear`, `help`, and ANSI-colored output. | M |
| FR-15 | Success checks are shown as a checklist that updates live after each command or edit (debounced). | M |
| FR-16 | When all checks pass, a success state appears with a "Next lesson" call to action. | M |
| FR-17 | Hints are revealed one at a time. "Show solution" replaces the workspace files after the learner confirms. | M |
| FR-18 | "Reset lesson" restores the starter files and clears the simulated state. | M |
| FR-19 | A read-only view of the simulated resources that exist after `apply`, shown as a tree or table (a simple "portal" view). | S |
| FR-20 | A visual resource dependency graph (`terraform graph`). | C |

### 3.3 Progress (No Auth)

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-30 | Progress (completed lessons, workspace files, simulated state, terminal history) is saved in browser `localStorage`/`IndexedDB`, keyed by path and lesson. | M |
| FR-31 | "Reset all progress" in the settings. | M |
| FR-32 | Export progress to a JSON file and import it again. | C |

### 3.4 Content

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-40 | Lessons are authored as files in the repository (Markdown and YAML, see §7). Adding a lesson must not require code changes. | M |
| FR-41 | Lesson content is validated in CI: schema checks, and the reference solution must pass all of its checks. | M |
| FR-42 | The Azure MVP path contains the lessons in §8. | M |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
| --- | --- | --- |
| NFR-01 | Performance | A simulated command returns in **≤ 300 ms at p95**, measured at the API. The first lesson becomes interactive in ≤ 2.5 s (LCP) on a typical 4G connection. |
| NFR-02 | Scalability | The API is **stateless**. It scales horizontally on Azure Container Apps based on HTTP concurrency, and can scale to zero for non-production environments. |
| NFR-03 | Availability | Production target 99.5% monthly. |
| NFR-04 | Security | No secrets in code or pipelines. Azure access uses Managed Identities and GitHub OIDC (see §10). Request size limits, rate limiting, and engine execution time limits are enforced. |
| NFR-05 | Safety | The engine never runs learner input as code and never makes outbound network calls. All parsing is done by a purpose-built parser, with no `eval`, shell execution, or real Terraform binary. |
| NFR-06 | Accessibility | WCAG 2.1 AA: full keyboard navigation, screen-reader labels for panels and checks, and good color contrast in both light and dark themes. |
| NFR-07 | Browser support | Latest two versions of Chrome, Edge, Firefox, and Safari. Desktop first. Mobile shows a read-only lesson view with a "best on desktop" notice. |
| NFR-08 | Observability | Distributed tracing, metrics, and structured logs through OpenTelemetry (Aspire ServiceDefaults), exported to Azure Monitor / Application Insights. |
| NFR-09 | Privacy | No personal data is collected. Only anonymous usage telemetry (lesson started/completed, command type). A cookie/telemetry notice is shown. |
| NFR-10 | Maintainability | Backend test coverage of the simulation engine ≥ 80%. The backend build enforces code style and static analysis (`.editorconfig`, .NET analyzers, SonarAnalyzer.CSharp) with warnings treated as errors in every build (see §11.5). Frontend lint and format checks are enforced in CI. |
| NFR-11 | Extensibility | A new cloud path (AWS) can be added by implementing a new simulated provider plus content, without changing the engine core. |

---

## 5. Architecture

### 5.1 Overview

```mermaid
flowchart LR
    subgraph Browser
        W[Angular SPA<br/>Nx monorepo<br/>Monaco editor + xterm.js]
        LS[(localStorage / IndexedDB<br/>progress, workspace, state)]
        W <--> LS
    end

    SWA[web<br/>Azure Static Web Apps<br/>Angular build + global CDN]

    subgraph ACA["Azure Container Apps Environment"]
        API[api<br/>ASP.NET Core<br/>Content + Simulation]
    end

    W -- "HTTPS (static assets)" --> SWA
    W -- "HTTPS /api/*" --> SWA
    SWA -- "linked backend proxy /api/*" --> API
    API --> AI[(Application Insights<br/>Log Analytics)]
    ACR[(Azure Container Registry)] -. pull via Managed Identity .-> ACA
```

**Main design decisions:**

1. **The simulation runs in the backend (.NET).** The parser, engine, and provider schemas live in one place, can be unit-tested thoroughly, and the same code validates lesson content in CI. The frontend stays a thin, interactive shell.
2. **The API is stateless.** The client sends its workspace (files and simulated state) with each command, and the API returns the output and the new state. This means no database, no sessions, trivial horizontal scaling, and it matches the "no auth" requirement.
3. **Content is bundled into the API image.** Lesson files are copied into the API container at build time and served from memory. Updating content means redeploying through CI.
4. **The frontend is hosted on Azure Static Web Apps (SWA), and the API on Azure Container Apps.** The Angular build is pure static content, so SWA serves it from its global edge network with a free managed TLS certificate and built-in PR preview environments. The Container App is registered as the SWA **linked backend** (this requires the SWA Standard plan). SWA proxies `/api/*` to the Container App, so the browser only ever sees one origin and no CORS setup is needed.
5. **Aspire is for local development.** The AppHost orchestrates the Angular app and the API for local development (dashboard, telemetry, service discovery). Azure resources are defined in Terraform under `infra/`, not generated by Aspire. The frontend is deployed by a dedicated GitHub Actions job (see §12).

### 5.2 Components

| Component | Technology | Responsibility |
| --- | --- | --- |
| `web` | Angular (latest stable supported by Nx), Nx, Monaco, xterm.js, Angular Signals. Hosted on Azure Static Web Apps. | UI, routing, editor, terminal, local persistence, check rendering. |
| `api` | ASP.NET Core Minimal APIs on .NET 11. Hosted on Azure Container Apps. | Content endpoints, simulation endpoints, OpenAPI document, rate limiting, health checks. |
| `TerraformHero.Simulation` | .NET class library | HCL subset parser, expression evaluator, Terraform CLI emulation, plan/apply engine, state model. |
| `TerraformHero.Providers.AzureRm` | .NET class library | Simulated `azurerm` provider: schemas, validation rules, computed attributes, fake IDs. |
| `TerraformHero.Content` | .NET class library | Loads, validates, and indexes lesson content. Evaluates checks. |
| `TerraformHero.AppHost` | Aspire AppHost | Local orchestration and the deployment model. |
| `TerraformHero.ServiceDefaults` | Aspire ServiceDefaults | OpenTelemetry, health checks, resilience, service discovery. |

### 5.3 Command Execution Flow

```mermaid
sequenceDiagram
    participant U as Learner
    participant T as Terminal (Angular)
    participant S as Local store
    participant A as API /simulate
    participant E as Simulation engine
    participant C as Check evaluator

    U->>T: terraform plan
    T->>S: read workspace (files, state, history)
    T->>A: POST /api/v1/simulate {lessonId, command, files, state, history}
    A->>E: Execute(command, files, state)
    E-->>A: output (ANSI), diagnostics, newState, events
    A->>C: Evaluate(lesson.checks, files, newState, history+command)
    C-->>A: check results
    A-->>T: {output, exitCode, diagnostics, state, checks}
    T->>S: persist workspace
    T-->>U: render output + update checklist
```

The editor also calls `POST /api/v1/validate` (debounced, about 500 ms after typing stops). This returns diagnostics and check results that depend only on the files, without running a command.

---

## 6. Simulation Engine Specification

### 6.1 HCL Language Subset (MVP)

The parser must accept the following and report clear errors (file, line, column, message) for anything else.

- **Blocks:** `terraform` (with `required_providers`, `required_version`, `backend`), `provider`, `resource`, `data`, `variable`, `output`, `locals`, `module`.
- **Attributes and nested blocks**, including repeated nested blocks (e.g. `subnet`, `tags`).
- **Literals:** string (including `${}` interpolation), number, bool, `null`, list/tuple, map/object, heredoc.
- **Expressions:** references (`var.x`, `local.x`, `azurerm_resource_group.rg.name`, `data.x.y.z`, `module.m.out`), arithmetic and logical operators, conditional `a ? b : c`, `for` expressions, splat `[*]`, and indexing.
- **Meta-arguments:** `count`, `for_each` (with `each.key` and `each.value`), `depends_on`, and `lifecycle` (`prevent_destroy`, `ignore_changes`, `create_before_destroy`).
- **Built-in functions (initial set):** `lower`, `upper`, `format`, `join`, `split`, `concat`, `length`, `merge`, `lookup`, `toset`, `tolist`, `tomap`, `coalesce`, `cidrsubnet`, `file` (workspace files only), `jsonencode`.
- **Variable inputs:** defaults, `terraform.tfvars`, `*.auto.tfvars`, `-var` and `-var-file` flags, `type` constraints, and `validation` blocks.

**Implementation note:** Write a hand-written recursive-descent parser (or use a parser-combinator library such as Superpower or Pidgin) that produces an AST with source spans. Do not depend on native Terraform or Go binaries.

### 6.2 Semantic Model

- Build a **dependency graph** from references and `depends_on`. Detect cycles and report them with a Terraform-like message.
- Evaluate expressions against variables, locals, state, and provider-computed values. Values that are unknown until apply are shown as `(known after apply)`.
- Expand `count` and `for_each` into resource instances (`addr[0]`, `addr["key"]`).
- **Modules:** local modules only (`source = "./modules/x"`). The lesson workspace may contain folders. A small set of whitelisted "registry" modules can be emulated from bundled sources.

### 6.3 Supported CLI Commands

| Command | Behavior |
| --- | --- |
| `terraform -version` / `version` | Prints a fixed simulated Terraform version and the provider versions. |
| `terraform init` | Checks `required_providers` and `backend`. Prints "Initializing provider plugins…" with the simulated versions. Marks the workspace as initialized. Commands that need initialization fail with the real Terraform error until `init` has run. |
| `terraform fmt [-check] [-diff]` | Canonically formats the files. Without `-check`, it rewrites the editor files. |
| `terraform validate` | Runs the parser, type checks, and provider schema checks. |
| `terraform plan [-out=FILE] [-var …] [-var-file …] [-target …] [-destroy]` | Computes a diff between config and state. The output uses Terraform's format (`+`, `~`, `-/+`, `-`) and ends with `Plan: X to add, Y to change, Z to destroy.` |
| `terraform apply [-auto-approve] [FILE]` | Same diff as plan. Without `-auto-approve`, the terminal asks "Enter a value:" and the learner must type `yes`. On success, the state is updated with computed attributes and outputs are printed. |
| `terraform destroy [-auto-approve]` | Removes the resources from the simulated state. Respects `prevent_destroy`. |
| `terraform output [-json] [NAME]` | Prints outputs from the state. |
| `terraform show [-json]` | Prints the current state. |
| `terraform state list \| show ADDR \| mv SRC DST \| rm ADDR` | Inspects and manipulates the state. |
| `terraform import ADDR ID` | Imports a pre-seeded "existing" simulated resource (defined by the lesson) into the state. |
| `terraform workspace list \| new \| select \| show` | Manages separate simulated states per workspace. |
| `terraform graph` | Prints the dependency graph in DOT format (and optionally renders it, see FR-20). |
| `terraform console` | (S) Evaluates expressions interactively. |
| Shell helpers | `ls`, `cat FILE`, `clear`, `help`, `history`. Unknown commands print `command not found`. |
| `az` (S) | A small simulated Azure CLI subset (`az login`, `az account show`, `az group list`) for realism in authentication lessons. It never contacts Azure. |

Output must match real Terraform messages closely, including ANSI colors and the "Error:" / "Warning:" block layout. Each lesson can provide golden-file tests to protect this.

### 6.4 Simulated Provider Model (`azurerm`)

Each simulated resource type is described declaratively (as code or embedded JSON):

- **Schema:** arguments (required, optional, computed), types, nested blocks, `ForceNew` flags (which produce `-/+` replacement in plans), and allowed values.
- **Validation rules:** for example name patterns (storage account: 3–24 lowercase letters and digits), allowed `location` values, and SKU enums.
- **Computed attributes:** a deterministic fake `id` that follows the real Azure resource ID format (`/subscriptions/00000000-.../resourceGroups/rg/providers/Microsoft.Storage/storageAccounts/name`), plus endpoints and similar values.
- **Simulated errors:** name already taken in the simulated "global" namespace, missing parent resource, and so on. Lessons can trigger these on purpose.

**MVP resource coverage (Azure):** `azurerm_resource_group`, `azurerm_storage_account`, `azurerm_storage_container`, `azurerm_virtual_network`, `azurerm_subnet`, `azurerm_network_security_group`, `azurerm_network_security_rule`, `azurerm_public_ip`, `azurerm_network_interface`, `azurerm_linux_virtual_machine`, `azurerm_service_plan`, `azurerm_linux_web_app`, `azurerm_key_vault`, `azurerm_key_vault_secret`, `azurerm_log_analytics_workspace`, `azurerm_container_app_environment`, `azurerm_container_app`, `azurerm_user_assigned_identity`, `azurerm_role_assignment`.
**Data sources:** `azurerm_client_config`, `azurerm_resource_group`, `azurerm_subscription`.
**Utility providers:** `random` (`random_string`, `random_integer`, `random_pet`, seeded so results are deterministic per workspace) and `null` / `terraform_data`.

### 6.5 State Model

- A JSON document modeled on the Terraform state v4 format (`version`, `serial`, `lineage`, `resources[]`, `outputs`). The client stores it and sends it back on each request.
- Backend blocks (`azurerm`, `local`) are recognized. A remote backend is simulated as a separate named state slot, which is enough to teach remote state and locking concepts.
- **Integrity:** the API signs the state with an HMAC. The signing key is stored in Key Vault and accessed through Managed Identity. This lets the API detect tampered state and return a friendly "state corrupted, reset lesson" message. (S)

### 6.6 Limits and Safety

- Maximum request size: 256 KB. Maximum 30 files per workspace and 64 KB per file.
- Maximum 500 resource instances after `count` / `for_each` expansion.
- Engine execution timeout: 2 s per request, enforced with a cancellation token.
- Rate limiting: 60 requests per minute per IP (ASP.NET Core rate limiter), configurable.
- Learner text is never written to logs. Only the command name, the lesson ID, and the outcome are logged.

---

## 7. Lesson Content Model

### 7.1 Repository Layout

```
content/
  paths/
    azure/
      path.yaml                 # title, description, modules ordering
      lessons/
        01-hello-terraform/
          lesson.yaml           # metadata, checks, hints
          instructions.md       # learner-facing Markdown
          starter/              # initial workspace files
            main.tf
          solution/             # reference solution (used by CI and "Show solution")
            main.tf
          fixtures/             # optional: pre-seeded state, importable resources
            state.json
    aws/
      path.yaml                 # status: coming-soon
  schema/
    lesson.schema.json
    path.schema.json
```

### 7.2 `lesson.yaml` Example

```yaml
id: azure.resource-group
slug: resource-group
title: Your first resource group
module: Basics
difficulty: beginner        # beginner | intermediate | advanced
estimatedMinutes: 5
tags: [resources, plan, apply]
editableFiles: [main.tf]
allowNewFiles: false
initialState: none          # none | fixtures/state.json
checks:
  - id: has-provider
    title: Configure the azurerm provider
    type: config.blockExists
    args: { blockType: provider, name: azurerm }
  - id: rg-defined
    title: Declare a resource group named "rg-hero" in westeurope
    type: config.resourceAttributeEquals
    args: { address: azurerm_resource_group.main, attribute: location, value: westeurope }
  - id: ran-plan
    title: Run terraform plan
    type: history.commandSucceeded
    args: { command: plan }
  - id: applied
    title: Apply the configuration
    type: state.resourceExists
    args: { address: azurerm_resource_group.main }
hints:
  - Every resource needs a type and a local name, e.g. `resource "azurerm_resource_group" "main" { ... }`.
  - The `location` argument is required.
```

### 7.3 Check Types (Extensible Registry)

| Group | Types |
| --- | --- |
| `config.*` | `blockExists`, `resourceExists`, `resourceAttributeEquals`, `attributeMatches` (regex), `usesVariable`, `usesFunction`, `usesMetaArgument` (`count`, `for_each`, …), `moduleCalled`, `noHardcodedValue`, `fileExists`, `isFormatted` |
| `state.*` | `resourceExists`, `resourceCount`, `attributeEquals`, `outputEquals`, `resourceAbsent`, `workspaceExists` |
| `history.*` | `commandSucceeded`, `commandRunWithFlag`, `commandOrder` (e.g. `init` before `plan`) |
| `plan.*` | `lastPlanSummary` (add/change/destroy counts), `lastPlanContainsReplace` |

New check types are added as C# classes that implement `ICheck`, registered by name.

---

## 8. Azure MVP Curriculum

| # | Module | Lesson | Key concepts |
| --- | --- | --- | --- |
| 1 | Basics | Hello Terraform | What IaC is, CLI workflow, `terraform -version` |
| 2 | Basics | Providers & `init` | `terraform` block, `required_providers`, `provider "azurerm"`, `features {}` |
| 3 | Basics | Your first resource group | `resource` block, `plan`, `apply` |
| 4 | Basics | Change & destroy | In-place update vs. replacement (ForceNew), `destroy` |
| 5 | Language | Variables & tfvars | `variable`, types, defaults, `terraform.tfvars`, `-var`, validation |
| 6 | Language | Outputs & locals | `output`, `locals`, `terraform output` |
| 7 | Language | References & dependencies | Implicit dependencies, `depends_on`, `graph` |
| 8 | Language | Functions & expressions | `format`, `lower`, `merge`, conditional, string templates |
| 9 | Azure | Storage account | Naming rules, simulated validation errors, `random_string` |
| 10 | Azure | Virtual network & subnets | Nested resources, `cidrsubnet` |
| 11 | Language | `count` and `for_each` | Multiple instances, `each.key`, splat |
| 12 | Azure | Network security groups | NSG rules, dynamic blocks |
| 13 | Azure | Linux VM | NIC, public IP, VM, sensitive outputs |
| 14 | Azure | App Service | Service plan and web app |
| 15 | Azure | Identities & Key Vault | User-assigned identity, role assignment, secrets, `azurerm_client_config` |
| 16 | State | Understanding state | `state list/show`, drift idea, `show` |
| 17 | State | Remote state on Azure Storage | `backend "azurerm"`, locking concept, workspaces |
| 18 | State | Refactoring | `state mv`, `moved` block, `import` |
| 19 | Modules | Writing a module | Local module, inputs and outputs |
| 20 | Capstone | Container App platform | Log Analytics, Container Apps environment, Container App, identity. All concepts combined. |

---

## 9. API Specification

Base path: `/api/v1`. JSON. An OpenAPI document is published at `/openapi/v1.json`. The Angular data-access client is generated from it.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/paths` | List learning paths (id, title, status, lesson count). |
| GET | `/paths/{pathId}` | Path details with modules and lesson summaries. |
| GET | `/paths/{pathId}/lessons/{slug}` | Full lesson: instructions (Markdown), starter files, check definitions (titles only), hint count, editable files. |
| GET | `/paths/{pathId}/lessons/{slug}/hints/{index}` | One hint. |
| GET | `/paths/{pathId}/lessons/{slug}/solution` | Solution files. |
| POST | `/simulate` | Run one CLI command against the workspace. |
| POST | `/validate` | Parse and validate files only. Returns diagnostics and the results of config-only checks. |
| POST | `/format` | Format the given files (used by the editor's "Format" action). |
| GET | `/providers/{name}/schema` | Simulated provider schema, used for editor autocomplete. |
| GET | `/health`, `/alive` | Health endpoints (Aspire ServiceDefaults). |

Every endpoint has a unique route name (endpoint name). Names are never reused across endpoints or API versions.

### 9.1 `POST /simulate`

Request:

```json
{
  "lessonId": "azure.resource-group",
  "command": "terraform apply -auto-approve",
  "stdin": null,
  "workspace": {
    "files": [{ "path": "main.tf", "content": "..." }],
    "state": { "...": "signed state envelope" },
    "initialized": true,
    "activeWorkspace": "default",
    "history": [{ "command": "terraform init", "exitCode": 0 }]
  }
}
```

Response:

```json
{
  "exitCode": 0,
  "output": "\u001b[32mApply complete! Resources: 1 added, 0 changed, 0 destroyed.\u001b[0m",
  "awaitingInput": null,
  "diagnostics": [],
  "files": null,
  "workspace": { "state": { "...": "..." }, "initialized": true, "activeWorkspace": "default" },
  "checks": [{ "id": "applied", "passed": true }],
  "lessonCompleted": true
}
```

- `awaitingInput` supports interactive prompts. Example: `apply` without `-auto-approve` returns `{ "prompt": "Enter a value:" }`, and the client sends the same command again with `stdin: "yes"`.
- `files` is returned only when the command changes files (`terraform fmt`).
- Errors use RFC 7807 `ProblemDetails`. Simulated Terraform errors are **not** HTTP errors. They return 200 with `exitCode: 1`.

---

## 10. Azure Infrastructure, Identity, and Security

### 10.1 Resources (per environment: `dev`, `prod`)

| Resource | Purpose |
| --- | --- |
| Resource group `rg-terraformhero-{env}` | Holds everything for the environment. |
| Storage account `sttfstate…` (one, shared; the name is chosen at bootstrap) | Terraform remote state. One blob container per environment (`tfstate-dev`, `tfstate-prod`). Blob versioning and soft delete are on, and public access is off. Created once by `infra/bootstrap`. |
| Azure Container Registry (Basic) | Container images. Admin user **disabled**. |
| Log Analytics workspace + Application Insights | Telemetry from Aspire / OpenTelemetry. |
| Azure Container Apps environment (Consumption) | Hosts `api`. |
| Container App `api` | ASP.NET Core API. Ingress is reachable only through the SWA linked backend, since linking sets up Container Apps authentication so that only SWA can call it. Min replicas: `dev` 0, `prod` 1. HTTP scale rule. |
| Static Web App `swa-terraformhero-{env}` (Standard) | Hosts the Angular build (`web`). Linked backend → Container App `api`. Custom domain with a free managed certificate. PR preview environments are enabled on `dev` only. |
| User-assigned Managed Identity `id-terraformhero-{env}` | Used by the `api` container app. |
| Key Vault (S) | State-signing HMAC key and any future secrets. |
| User-assigned Managed Identity `id-terraformhero-github-{env}` | Deployment identity for GitHub Actions, with an OIDC federated credential. |

Infrastructure is written in **Terraform** (`azurerm` provider) under `infra/`, reviewed like any other code. Each environment is a separate root configuration (`infra/environments/dev`, `infra/environments/prod`). Terraform state lives in the Azure Storage account above, not in the repository. The `infra/bootstrap` root creates that storage account once, with local state. The `api` container image is set by CI, and Terraform ignores later image changes (`lifecycle.ignore_changes`).

### 10.2 Managed Identities and RBAC

| Principal | Scope | Role |
| --- | --- | --- |
| Apps identity | ACR | `AcrPull` |
| Apps identity | Key Vault | `Key Vault Secrets User` |
| Apps identity | Application Insights | `Monitoring Metrics Publisher` (Entra ID–based ingestion, local auth disabled) |
| GitHub deploy identity | Resource group | `Contributor` (this also covers reading the SWA deployment token at deploy time) |
| GitHub deploy identity | State storage account | `Storage Blob Data Contributor` (Terraform state access with `use_azuread_auth`, no storage keys) |
| GitHub deploy identity | ACR | `AcrPush` |
| GitHub deploy identity | Resource group | `Role Based Access Control Administrator`, constrained to assigning only the roles above (needed only if the pipeline creates role assignments) |

- **GitHub Actions authenticates with OIDC** (`azure/login` with a federated credential on the deployment identity). Subjects are limited to `repo:<org>/<repo>:environment:dev` and `…:environment:prod`. There are no client secrets.
- **The API uses `DefaultAzureCredential`** with the user-assigned identity client ID set through configuration. It holds no connection-string secrets.
- **SWA deployment token:** the token is **not** stored as a GitHub secret. After the OIDC login, the deploy job reads it on demand (`az staticwebapp secrets list --name <swa> --query properties.apiKey -o tsv`), masks it with `::add-mask::`, and passes it to the SWA deploy step.

### 10.3 Application Security

- Same-origin API calls go through the SWA `/api` proxy, so CORS is disabled on the API. For local development only, CORS allows `http://localhost:4200`.
- `staticwebapp.config.json` (in `frontend/apps/web/`) defines:
  - `navigationFallback` to `index.html` for SPA deep links, excluding `/api/*` and static assets
  - global security headers: CSP (allowing the Monaco workers), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`
  - long-lived cache headers for hashed bundles, and `no-cache` for `index.html`
- Rate limiting and payload limits, as described in §6.6. Because traffic arrives through the SWA proxy, the API resolves the client IP from `X-Forwarded-For` (ASP.NET Core Forwarded Headers middleware, trusting only the platform proxies).
- Dependency scanning: Dependabot (NuGet, npm, GitHub Actions, Docker), CodeQL (C#, JavaScript/TypeScript), and container image scanning (e.g. Trivy) in CI.

---

## 11. Solution Structure

A single Git repository. Backend and frontend live in **separate top-level folders**, each with its own toolchain, so neither one depends on the other's build files. Shared assets (lesson content, infrastructure, CI) stay at the repository root.

```
/
├─ .github/
│  ├─ workflows/            # see §12
│  ├─ instructions/         # agent instructions (e.g. frontend.instructions.md)
│  └─ dependabot.yml        # one entry per ecosystem and folder (backend/, frontend/)
├─ .editorconfig            # root = true; shared basics (charset, line endings, indentation) for all files
├─ docs/                    # project docs: Idea.md, TechnicalAssignment.md, AzurePbis.md, Progress.md
├─ content/                 # lessons (see §7), shared; copied into the API image at build time
├─ backend/                 # .NET solution, self-contained
│  ├─ src/
│  │  ├─ TerraformHero.AppHost/
│  │  ├─ TerraformHero.ServiceDefaults/
│  │  ├─ TerraformHero.Api/
│  │  ├─ TerraformHero.Simulation/
│  │  ├─ TerraformHero.Providers.AzureRm/
│  │  ├─ TerraformHero.Providers.Utility/  # random, null, terraform_data
│  │  └─ TerraformHero.Content/
│  ├─ tests/
│  │  ├─ TerraformHero.Simulation.Tests/   # parser, evaluator, plan/apply, golden outputs
│  │  ├─ TerraformHero.Providers.AzureRm.Tests/
│  │  ├─ TerraformHero.Content.Tests/      # every lesson's solution passes its checks
│  │  └─ TerraformHero.Api.Tests/          # integration tests (WebApplicationFactory / Aspire.Hosting.Testing)
│  ├─ .editorconfig                        # C# style, naming, and analyzer severities (see §11.5)
│  ├─ Directory.Build.props                # shared MSBuild settings for every project (see §11.5)
│  ├─ Directory.Packages.props             # central package management: all versions + global analyzers
│  ├─ global.json                          # pinned .NET SDK
│  ├─ nuget.config                         # nuget.org only, with package source mapping
│  └─ TerraformHero.slnx
├─ frontend/                # Nx workspace, self-contained
│  ├─ apps/
│  │  ├─ web/                              # Angular application shell (+ staticwebapp.config.json)
│  │  └─ web-e2e/                          # Playwright end-to-end tests
│  ├─ libs/
│  │  ├─ feature/catalog/                  # landing, path, lesson list
│  │  ├─ feature/lesson/                   # lesson page composition
│  │  ├─ ui/editor/                        # Monaco wrapper, HCL language, diagnostics
│  │  ├─ ui/terminal/                      # xterm.js wrapper, prompt and input handling
│  │  ├─ ui/shared/                        # design system components and tokens.css (see §11.2)
│  │  ├─ data-access/api/                  # generated OpenAPI client
│  │  ├─ data-access/progress/             # local persistence (IndexedDB)
│  │  └─ util/markdown/                    # Markdown rendering and sanitizing
│  ├─ docs/design-guidelines.md
│  ├─ nx.json
│  ├─ package.json
│  └─ package-lock.json
├─ infra/                   # Terraform (azurerm) for Azure: bootstrap (state storage) and environments/dev, environments/prod

```

**Folder rules**

- `backend/` contains everything .NET. `dotnet` commands run from `backend/` (e.g. `dotnet test backend/TerraformHero.slnx`).
- `frontend/` contains everything Node/Angular. `npm` and `nx` commands run from `frontend/`. The Nx build output goes to `frontend/dist/`.
- The only cross-folder links are:
  - the Aspire AppHost references the Angular app by relative path (`../../../frontend`) for local runs only (§11.4);
  - the API project includes `../../../content/**` as content files;
  - the frontend generates its API client from the OpenAPI document published by the API, never from backend source files.
- CI jobs and Dependabot entries are scoped by folder (`backend/**`, `frontend/**`, `content/**`), see §12.

### 11.1 Frontend Guidelines

- Standalone components, Angular Signals for state, `OnPush` change detection, lazy-loaded feature routes.
- Nx module boundaries are enforced with `@nx/enforce-module-boundaries` tags (`type:feature`, `type:ui`, `type:data-access`, `type:util`).
- The HCL language for Monaco uses a Monarch tokenizer. Autocomplete is fed by `/providers/{name}/schema`.
- Markdown is rendered with sanitization. Code fences in instructions offer "Copy" and "Insert into editor" actions.
- Light and dark themes. The terminal theme follows the app theme.

### 11.2 Visual Design Guidelines (In-House)

The frontend must look deliberate and product-specific, not like a generic AI-generated template. This is achieved with **in-house** design guidelines and checks. Third-party agent skills or design generators are **not** used: an evaluated candidate (Taste Skill) failed a security review (§16, R6).

**Artifacts (committed to the repository)**

- `frontend/docs/design-guidelines.md`: the human-readable design system. It covers principles, tokens, layout rules, motion, copy tone, and do/don't examples.
- `.github/instructions/frontend.instructions.md` (`applyTo: "frontend/**"`): a short, agent-readable summary of the same rules. Coding agents (e.g. GitHub Copilot) follow it when they work on frontend code. It contains no scripts and no external URLs.
- `frontend/libs/ui/shared/src/styles/tokens.css`: the single source of design tokens as CSS custom properties. These cover color (light and dark), type scale, spacing scale, radii, shadows, and motion durations and easings.

**Design principles**

1. **One design system.** All colors, sizes, and spacing come from tokens. No hard-coded hex values or arbitrary pixel values in components (enforced with Stylelint).
2. **Show the real product.** The landing and path pages use real UI: rendered editor, terminal, and `terraform plan` output. No stock illustrations, no generic gradient blobs.
3. **Plain, specific copy.** Short sentences that name what the learner will do ("Write your first resource group"). No filler marketing phrases or placeholder text.
4. **Clear layout.** A consistent content grid with equal left and right edges, generous whitespace, and a clear visual hierarchy (one primary action per screen).
5. **Restrained motion.** Only a subtle hero entrance and quiet micro-interactions (hover, focus, check-turns-green). All motion respects `prefers-reduced-motion`. No WebGL or heavy scroll effects in the MVP.
6. **Developer-tool feel.** A monospace accent font for code and terminal, a terminal-inspired dark theme as the first-class theme, and a light theme of equal quality.

**Scope of application**

| Area | Rules |
| --- | --- |
| Landing page, path pages (`feature/catalog`) | All principles apply. Hero with a live-looking lesson preview, a short "how it works" section, and the path selection. |
| Lesson workspace (`feature/lesson`) | Application screen: usability and density come first. Uses the same tokens and micro-interactions, but no marketing-style sections or hero motion. |
| Monaco and xterm.js themes | Colors are derived from the same tokens, so the editor, terminal, and UI look like one product in both themes. |

**Assets and fonts**

- **Fonts are self-hosted** (bundled with the app) and use open licenses (e.g. SIL OFL). This keeps the CSP strict (`font-src 'self'`) and avoids third-party requests (NFR-09).
- Icons come from one open-source icon set installed as an npm dependency and checked by Dependabot. Any images are committed locally with license credits.

**Verification (own tooling only)**

- **Visual regression:** Playwright `toHaveScreenshot` for the landing page, a path page, and the lesson page at 1440 / 1024 / 768 / 390 px widths, in light and dark themes. Baselines are committed and reviewed in PRs.
- **Accessibility and contrast:** `@axe-core/playwright` on the same pages (NFR-06).
- **Performance budget:** Lighthouse CI against the SWA preview URL (LCP, CLS, total bundle size), with thresholds from NFR-01.
- **Style lint:** Stylelint rules that reject raw color values and non-token spacing outside `tokens.css`.
- A **design review** checklist in the PR template (tokens used, both themes checked, reduced motion checked, copy reviewed) is required for PRs that change `feature/catalog` or `ui/shared`.

### 11.3 Third-Party Agent Skills and Tools Policy

Any agent skill, plugin, or MCP server used on the project must pass a security review before adoption. Reject or isolate it if it downloads external content at runtime, executes scripts, scrapes arbitrary websites (prompt-injection risk), or is flagged by scanners (e.g. Snyk, Socket, Gen Agent Trust Hub). Approved tools are listed with a pinned version in `frontend/docs/design-guidelines.md`. Unreviewed tools never run in CI, where deploy jobs hold OIDC tokens.

### 11.4 Aspire AppHost

- Registers `api` (a .NET project) and `web` (the Nx workspace in `frontend/`, referenced by relative path through the Aspire JavaScript hosting integration). For local runs, `web` gets the API URL through service discovery or environment variables.
- Locally, `aspire run` (or `dotnet run` on the AppHost) starts both apps with the Aspire dashboard.
- For local runs only, `api` and `web` are started by `aspire run`. Aspire does not publish or deploy anything. Azure resources come from Terraform in `infra/`, and the `api` image is built by GitHub Actions and pushed to ACR. In Azure, `web` is served by Static Web Apps, and the Angular build always calls the relative `/api` path, so no environment-specific API URL is baked into the bundle. Locally, the Angular dev-server proxy (`frontend/apps/web/proxy.conf.json`, target supplied by Aspire) forwards `/api` to the API, which mirrors the SWA behavior.

### 11.5 Backend Engineering Standards

All .NET projects under `backend/` share one build configuration. Individual `.csproj` files stay minimal: they contain only project references, package references **without versions**, and project-specific settings.

**Central Package Management (`backend/Directory.Packages.props`)**

- `ManagePackageVersionsCentrally=true`: every NuGet version is declared once, with `<PackageVersion>`. A `Version` attribute in a `.csproj` fails the build (NU1008).
- `CentralPackageTransitivePinningEnabled=true`: vulnerable or conflicting transitive packages are pinned centrally.
- Analyzers that apply to every project are referenced once in `backend/Directory.Build.props` (`SonarAnalyzer.CSharp`, `PrivateAssets="all"`), with the version in `Directory.Packages.props`. No `.csproj` references them directly.
- Lock files: `RestorePackagesWithLockFile=true`. The `packages.lock.json` files are committed, and CI restores with `--locked-mode`.
- `nuget.config` uses nuget.org only, with package source mapping. `NuGetAudit` (`NuGetAuditMode=all`) runs on restore, and high or critical advisories fail the build.
- Dependabot updates `Directory.Packages.props` (CPM is supported).

**Shared MSBuild settings (`backend/Directory.Build.props`)**

| Setting | Value | Purpose |
| --- | --- | --- |
| `TargetFramework` | `net11.0` | Same framework everywhere. |
| `LangVersion` | `latest` | Latest C# features. |
| `Nullable` | `enable` | Nullable reference types. |
| `ImplicitUsings` | `enable` | Less boilerplate. |
| `AnalysisLevel` | `latest-recommended` | Built-in .NET (CA) analyzers. |
| `EnforceCodeStyleInBuild` | `true` | `.editorconfig` IDE rules are reported at build time. |
| `GenerateDocumentationFile` | `true` (`src/` only) | Required by the documentation rules; feeds OpenAPI descriptions. |
| `TreatWarningsAsErrors` | `true` (always: local and CI) | Zero-warning policy. Any compiler, CA, IDE (via `EnforceCodeStyleInBuild`), or Sonar warning fails the build. |
| `MSBuildTreatWarningsAsErrors` | `true` | MSBuild and NuGet warnings (e.g. NU1603, NuGetAudit advisories) also fail the build. |
| `ContinuousIntegrationBuild`, `Deterministic` | `true` in CI (`$(CI)` / `GITHUB_ACTIONS`) | Reproducible builds. |
| `InvariantGlobalization` | `true` (API) | Smaller container image, predictable formatting. |
| Common metadata | `Company`, `Product`, `Copyright`, `RepositoryUrl` | Set once. |

- Test projects (`tests/**`) get their shared settings (`IsPackable=false`, test SDK packages, `InternalsVisibleTo`) from a conditional `ItemGroup` or a nested `tests/Directory.Build.props` that imports the parent with `GetPathOfFileAbove`.

**Code style (`.editorconfig`)**

- The root `/.editorconfig` (`root = true`) defines shared basics for all files: UTF-8, LF line endings, final newline, trimming trailing whitespace, and indentation (4 spaces for C#, 2 for JSON, YAML, and TypeScript).
- `backend/.editorconfig` (not `root`) adds the C# rules:
  - file-scoped namespaces, `var` preferences, expression-bodied members, `using` placement, and primary constructors where suitable;
  - naming rules (`_camelCase` private fields, `PascalCase` constants, `I` prefix for interfaces, `Async` suffix);
  - severities for IDE, CA, and Sonar (`S####`) rules. Rules are tuned **only** in `.editorconfig`, never with `#pragma` or `[SuppressMessage]` without a justification comment.
- `dotnet format whitespace --verify-no-changes` runs in CI.

**Static analysis (SonarAnalyzer.CSharp)**

- The [SonarAnalyzer.CSharp](https://www.nuget.org/packages/SonarAnalyzer.CSharp) NuGet package (Sonar's open-source Roslyn analyzers, the same rules as SonarQube/SonarCloud for C#) is applied to all projects from `backend/Directory.Build.props`. It runs in the IDE and in every build, and needs no Sonar server or token.
- The default "Sonar way" rule set is used. Deviations are listed in `backend/.editorconfig` with a short reason.
- Because `TreatWarningsAsErrors` is always on, any Sonar issue of severity `warning` or higher fails the build, locally and in the `backend` CI job.
- Rules that should not block the build are set to `suggestion` or `none` in `backend/.editorconfig`, with a reason. Warnings are never silenced with `NoWarn` or `WarningsNotAsErrors` in project files.
- Generated code (OpenAPI, source generators) is excluded through `generated_code = true` in `.editorconfig`.
- (C) If a dashboard is wanted later, SonarCloud can be added with the `dotnet-sonarscanner` in CI. The analyzer rules stay the same.

---

## 12. CI/CD (GitHub Actions)

### 12.1 Workflows

| Workflow | Trigger | Jobs |
| --- | --- | --- |
| `ci.yml` | `pull_request`, push to `main` | Jobs are triggered by path filters (`dorny/paths-filter` or equivalent). **backend** (`backend/**`, `content/**`): `dotnet restore --locked-mode`, `dotnet format whitespace --verify-no-changes`, `dotnet build -c Release` (warnings as errors, including Sonar rules), and test with coverage, all with `working-directory: backend`. **frontend** (`frontend/**`): `npm ci`, `nx affected -t lint test build` (with Nx cache), with `working-directory: frontend`. **content** (`content/**`): validate the schema and run the solution-passes-checks tests. **e2e** (any of the above): start the stack through Aspire testing, then run Playwright smoke tests. **security:** CodeQL, dependency review. A final `ci-passed` job aggregates the results and is the only required status check, so skipped jobs don't block merges. |
| `deploy.yml` | Push to `main` deploys **dev** automatically. A manual approval through the GitHub `prod` environment deploys **prod**. Also available through `workflow_dispatch`. | **infra:** `azure/login` (OIDC) → `terraform -chdir=infra/environments/<env> init` and `apply` (on `main`, when `infra/` changed). **api:** build and push the image to ACR (tagged with the commit SHA) → `az containerapp update --image` for the `api` Container App. **web:** `nx build web --configuration=production` (in `frontend/`) → fetch the SWA deployment token through Azure CLI (see §10.2) → `Azure/static-web-apps-deploy` with `skip_app_build: true` and the prebuilt `frontend/dist/apps/web/browser` folder. **smoke:** check `/api/health` through the SWA hostname, and the landing page. |
| `pr-preview.yml` (S) | `pull_request` opened/synchronized/closed (targeting `main`) | Builds `web` and deploys it to a **SWA preview environment** on the `dev` Static Web App. The preview uses the dev linked API. The workflow comments the URL on the PR and closes the environment when the PR closes. |
| `frontend-design.yml` | After `pr-preview.yml` deploys a preview for a PR that changes `frontend/` | Runs Playwright visual regression and axe checks, plus Lighthouse CI against the preview URL. Uploads the screenshot diffs and reports as artifacts and posts a summary on the PR. Visual diffs require reviewer approval; accessibility and performance-budget failures block the merge (see §11.2). Runs with `contents: read` only and no Azure credentials. |
| `codeql.yml` | Weekly schedule + PR | CodeQL analysis. |

### 12.2 Pipeline Rules

- `permissions:` follow least privilege (`id-token: write` only on deploy jobs; `contents: read` by default).
- Third-party actions are pinned to a commit SHA.
- `main` requires passing CI and one review.
- GitHub environments `dev` and `prod` store only non-secret variables (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`).
- Images are immutable and tagged by commit SHA. To roll back the API, redeploy a previous SHA or switch the Container Apps revision. To roll back the frontend, rerun `deploy.yml` for a previous SHA.
- The `web` and `api` jobs run independently. Changes only under `frontend/` skip the API image build, and changes only under `backend/` skip the frontend build. Changes under `content/` rebuild the API, because content is bundled into its image.

---

## 13. Testing Strategy

| Level | Scope | Tooling |
| --- | --- | --- |
| Unit (backend) | Parser (valid and invalid HCL, spans), evaluator, functions, graph, plan diff, provider validation | xUnit v3 on MTP, Verify (golden CLI outputs) |
| Content | For every lesson: the starter files do **not** pass all checks, and the solution passes all checks when the scripted commands run (`init` → `plan` → `apply`) | xUnit v3 theory over `content/` (in `backend/tests/`) |
| Integration (API) | Endpoints, limits, rate limiting, ProblemDetails, OpenAPI contract | `WebApplicationFactory`, `Aspire.Hosting.Testing` |
| Unit (frontend) | Components, stores, terminal input handling | Jest or Vitest (Nx default) |
| E2E | Complete lesson 3 end to end. Deep link. Progress persists after reload. Reset lesson. | Playwright (`frontend/apps/web-e2e`) |
| Accessibility | Automated axe checks on the main pages | `@axe-core/playwright` |
| Visual design | Screenshot regression across 1440 / 1024 / 768 / 390 px widths in both themes, token usage, performance budget | Playwright `toHaveScreenshot`, Stylelint, Lighthouse CI (see §11.2) |
| Load | `/simulate` at 200 RPS stays within NFR-01 | k6 or Azure Load Testing (pre-release) |

---

## 14. Delivery Plan

| Milestone | Scope | Exit criteria |
| --- | --- | --- |
| **M0: Foundation** (1–2 wks) | Repository, Aspire AppHost, empty API + Nx Angular shell, CI, Azure infra, OIDC deployment to dev. Design guidelines, agent instructions file, and `tokens.css` written and committed. | `main` deploys automatically to dev (SWA + ACA). The dashboard shows traces. |
| **M1: Engine core** (3–4 wks) | HCL parser, evaluator, graph, `init/validate/plan/apply/destroy/output`, state model, `azurerm_resource_group` and `random` | Golden tests pass for basic scenarios. `/simulate` works. |
| **M2: Lesson experience** (2–3 wks) | Lesson UI (editor, terminal, checks, hints, reset), content loader, check registry, local progress, lessons 1–8 | A learner can complete lessons 1–8 end to end. |
| **M3: Azure path complete** (3–4 wks) | Remaining resources, `count`/`for_each`, modules, state commands, workspaces, import, lessons 9–20 | All 20 lessons pass content CI. |
| **M4: Hardening & launch** (1–2 wks) | Accessibility, performance, rate limits, security headers, load test, prod environment, custom domain | NFRs verified. Production go-live. |
| **Post-MVP** | AWS path (`aws` provider simulation + content), autocomplete improvements, graph visualization, `terraform console` | — |

---

## 15. Acceptance Criteria (MVP)

1. The Azure learning path has 20 lessons. Each one can be opened by URL without any previous progress.
2. For each lesson, following its instructions in the browser leads to all checks passing. This is verified by content CI and manual QA.
3. `terraform init/fmt/validate/plan/apply/destroy/output/show/state/import/workspace` behave as described in §6.3, with output close to the real Terraform CLI.
4. No call to any real cloud API is made at runtime. This is verified through network egress review and code review.
5. Progress survives browser reloads. "Reset lesson" and "Reset all progress" work.
6. The frontend runs on Azure Static Web Apps and the API on Azure Container Apps (linked backend). Both are deployed only through GitHub Actions using OIDC and Managed Identities, with no stored Azure secrets or deployment tokens.
7. NFR-01, NFR-06, and NFR-08 are verified and their results are recorded.

---

## 16. Risks and Open Questions

| # | Risk / Question | Mitigation / Proposal |
| --- | --- | --- |
| R1 | Writing an HCL parser and Terraform semantics from scratch is the largest effort and risk. | Strictly limit the subset to what lessons need. Build the content-driven test suite early. Grow the engine lesson by lesson. |
| R2 | Simulated output drifts from real Terraform behavior or versions. | Pin to one "simulated Terraform version" and display it. Keep golden outputs, captured once from a real CLI run, as test fixtures. |
| R3 | Provider schema accuracy (`azurerm` evolves). | Model only the attributes the lessons use. Pin to one `azurerm` major version and display it. |
| R4 | Abuse of the anonymous API (CPU-heavy inputs). | Limits from §6.6, rate limiting, and ACA max replicas cap. Add Azure Front Door + WAF later if needed. |
| Q1 | Should the simulation also run client-side (WASM) for offline use or lower latency? | Not in the MVP. The engine is a pure .NET library, so a Blazor WebAssembly / .NET WASM build stays possible later. |
| Q2 | Should telemetry use Application Insights JS in the browser, or only server-side? | Proposal: server-side only in the MVP (privacy). Revisit later. |
| Q3 | Custom domain name and branding / trademark use of "Terraform". | The product owner decides. Add a disclaimer that the project is not affiliated with HashiCorp. |
| R5 | The SWA linked backend requires the Standard plan and adds a proxy hop. Its request timeout may also affect long requests. | Standard plan cost is accepted. Simulation requests are short (≤ 2 s, see §6.6), well below the proxy limits. If the proxy hop becomes an issue, fall back to calling the Container App hostname directly with CORS. |
| R6 | Supply-chain and prompt-injection risk from third-party agent skills. The evaluated Taste Skill (`design-taste-frontend`) was rated Critical by Gen Agent Trust Hub: a file flagged as malware, blacklisted URLs, external downloads, command execution, and website scraping. Snyk rated it Medium. | Not adopted. Design quality comes from in-house guidelines and our own tooling (§11.2). All future skills and tools go through the policy in §11.3. |
| R7 | Without an external design tool, the UI may look generic. | Write the guidelines and tokens early (M0), require design review in PRs, use visual regression baselines, and hold a design checkpoint at the end of M2 for the landing and lesson pages. |
