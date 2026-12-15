# Terraform Hero

An interactive, browser-based tutorial for learning Terraform. You write HCL, run simulated `terraform` and `az` commands, and get feedback from checks. Nothing is provisioned in a real cloud.

The product and technical specs live in [docs/Idea.md](docs/Idea.md), [docs/TechnicalAssignment.md](docs/TechnicalAssignment.md), and [docs/AzurePbis.md](docs/AzurePbis.md). Progress is tracked in [docs/Progress.md](docs/Progress.md).

## Repository layout

| Folder | Contents |
| --- | --- |
| `backend/` | .NET solution (`TerraformHero.slnx`): Aspire AppHost, API, simulation engine, tests. |
| `frontend/` | Nx workspace: Angular web app, Playwright end-to-end tests. |
| `content/` | Lesson content (`lesson.yaml`, starter and solution files). |
| `infra/` | Terraform configuration for Azure, with state stored in Azure Storage. |
| `docs/` | Specifications and progress tracking. |
| `.github/` | CI workflows and agent instructions. |

## Prerequisites

- [.NET SDK 11.0.101](https://dotnet.microsoft.com/download). The version is pinned in [backend/global.json](backend/global.json).
- [Node.js 24](https://nodejs.org/) or later, with npm 11 (the `packageManager` field in `frontend/package.json` pins npm 11.17.0).
- Terraform for infrastructure work only. Local runs do not need an Azure subscription.

## Run locally

Install the frontend dependencies:

```powershell
cd frontend
npm ci
```

Restore the backend:

```powershell
cd backend
dotnet restore TerraformHero.slnx
```

Once PBI-002 and PBI-004 are merged, start the whole app (API and web) from `backend/` with the Aspire AppHost:

```powershell
cd backend
aspire run
```

The Aspire dashboard shows the logs, traces, and health of both apps.

## Conventions

- Run `dotnet` commands from `backend/` and `npm` or `nx` commands from `frontend/`.
- Keep package versions in `backend/Directory.Packages.props` (central package management). Do not add versions to `.csproj` files.
- Backend warnings are errors in every build. Do not silence them with `#pragma` or `NoWarn`.
- Work items are `PBI-###` IDs from [docs/AzurePbis.md](docs/AzurePbis.md). Update [docs/Progress.md](docs/Progress.md) in the same change as the work.
