# Copilot instructions for Terraform Hero

Terraform Hero is an interactive, browser-based tutorial for learning Terraform. Users work through lessons, write HCL, and run simulated `terraform` and `az` commands. Nothing is provisioned in a real cloud. The MVP starts with the Azure learning path.

The product and technical specs live in [docs/Idea.md](../docs/Idea.md), [docs/TechnicalAssignment.md](../docs/TechnicalAssignment.md), and [docs/AzurePbis.md](../docs/AzurePbis.md). Progress is tracked in [docs/Progress.md](../docs/Progress.md). Read the relevant section before you change behavior.

## Hard rules

- **Do not run `az` commands.** Azure CLI is not allowed in this workspace, including for reading resource state, listing subscriptions, or fetching secrets. The simulated `az` subset lives in the product code. It must never call real Azure APIs.
- **Do not make git commits.** Stage nothing and commit nothing unless the user explicitly asks you to. Leave changes in the working tree for the user to review.
- **No real cloud calls at runtime.** The simulation engine and the frontend must not contact Azure, AWS, or any other external provider.
- **No third-party agent skills, plugins, or MCP servers without a security review.** Follow the policy in [TechnicalAssignment.md §11.3](../docs/TechnicalAssignment.md). Never add tools that download external content at runtime, run scripts, or scrape websites. Never run unreviewed tools in CI.
- **Do not put secrets in the repository.** Deployment tokens are read on demand and masked, never stored.

## Repository layout

- `backend/`: everything .NET. The Aspire AppHost, the API, the simulation engine, and the xUnit v3 tests in `backend/tests/` (run on the Microsoft Testing Platform). Run `dotnet` commands from `backend/`.
- `frontend/`: the Nx workspace (Angular, Monaco, xterm.js). Run `npm` and `nx` commands from `frontend/`. Playwright end-to-end tests live in `frontend/apps/web-e2e`.
- `content/`: lesson content (`lesson.yaml`, starter and solution files). Content is validated by tests.
- `infra/`: Terraform (`azurerm`) for Azure. Each environment is a root under `infra/environments/`, and state lives in Azure Storage, never in the repository. Changes are reviewed like any other code.
- `docs/`: specifications and progress tracking. Do not add new planning markdown files unless asked.

## Backend (.NET)

- Target `net11.0`. Use nullable reference types and implicit usings, as set in `backend/Directory.Build.props`.
- **Warnings are errors in every build**, locally and in CI, including SonarAnalyzer.CSharp rules. Fix the warning. Do not add `#pragma`, `[SuppressMessage]`, `NoWarn`, or `WarningsNotAsErrors` to silence it.
- Tune analyzer and style rules only in `backend/.editorconfig`, and add a short reason for any deviation.
- **Central Package Management.** Put every package version in `backend/Directory.Packages.props`. Never add a `Version` attribute to a `.csproj`.
- Lock files (`packages.lock.json`) are committed. Restore with `--locked-mode` in CI.
- Code style follows the root `.editorconfig`: UTF-8, LF line endings, 4 spaces for C#.
- Keep the simulation engine testable and deterministic. Golden CLI output tests use Verify.
- Planned verification commands, run from `backend/`:
  - `dotnet restore --locked-mode`
  - `dotnet format --verify-no-changes`
  - `dotnet build -c Release`
  - `dotnet test` (coverage for the simulation engine must stay at or above 80%)

## Frontend (Angular and Nx)

- Use Angular Signals for state. Keep Nx module boundaries intact, using the `type:*` tags enforced by `@nx/enforce-module-boundaries`.
- **Design tokens only.** Colors, sizes, spacing, radii, shadows, and motion come from `frontend/libs/ui/shared/src/styles/tokens.css`. Do not hard-code hex colors or arbitrary pixel values in components. Stylelint enforces this.
- Support light and dark themes, and respect reduced motion.
- Changes to `feature/catalog` or `ui/shared` must pass the design review checklist in the PR template.
- Planned verification commands, run from `frontend/`:
  - `npm ci`
  - `npx nx affected -t lint test build`

## Simulation and lesson content

- Only the HCL subset, functions, and `azurerm` resources defined in [TechnicalAssignment.md §6](../docs/TechnicalAssignment.md) are supported. Do not invent behavior outside the spec.
- Simulated output follows Terraform's real format (`+`, `~`, `-/+`, `-`, and the `Plan: X to add, ...` summary).
- Every lesson must satisfy: the starter files fail the checks, and the solution passes them after `init` → `plan` → `apply`.
- Computed IDs follow the real Azure resource ID format but use fake subscription GUIDs such as `00000000-...`.

## Progress and backlog

- Work items are `PBI-###` IDs from `docs/AzurePbis.md`. Never renumber them.
- Update `docs/Progress.md` in the same change as the work it tracks.
- Definition of done: merged through a reviewed PR, CI is green, tests cover the new behavior, and the backend has zero warnings.

## CI and deployment

- Third-party GitHub Actions are pinned to a full commit SHA.
- Deployments happen only through GitHub Actions with OIDC. Do not script deployments locally.
- Images are tagged with the commit SHA and are immutable.

## Testing expectations

- Add focused tests for new behavior, preferably in existing test files. Cover the edge cases.
- Backend: xUnit v3 (`xunit.v3` packages) running on the Microsoft Testing Platform (MTP), with Verify for golden outputs. Do not use the legacy VSTest-based xUnit v2 packages. Test projects reference xUnit v3 packages through `backend/Directory.Packages.props`.
- Frontend: Jest or Vitest (the Nx default). Playwright for end-to-end and visual checks. `@axe-core/playwright` for accessibility.

## Code comments

- Comment only code that needs clarification. Do not add comments that restate the code.
