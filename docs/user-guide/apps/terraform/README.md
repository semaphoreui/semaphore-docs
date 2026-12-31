---
title: Terraform/OpenTofu
description: How to run Terraform and OpenTofu code from a task template, pass TF_VAR_ variables, and use workspaces and the HTTP backend.
---

# Terraform/OpenTofu

Using Semaphore UI you can run Terraform code. To do this, you need to create a **Terraform Code Template**.

1. Go to **Task Templates** section and click the **New Template** button.
2. Select **Terraform** as the app type.
3. Set up the template and click the **Create** button.
4. Click **Run** to execute the template.

## Passing variables {#passing-variables}

Variables from the selected **Variable Groups** are injected as environment variables. Prefix names with `TF_VAR_` so Terraform picks them up as input variables:

| Variable Group key | Terraform variable |
|---|---|
| `TF_VAR_region` | `var.region` |
| `TF_VAR_instance_type` | `var.instance_type` |

For sensitive values, use the **Secrets** tab in Variable Groups — they are encrypted at rest.

## Workspaces {#workspaces}

Semaphore supports Terraform/OpenTofu workspaces natively. See [Workspaces](./workspaces) for creating and switching workspaces and using SSH keys for private modules.

## Backend override and HTTP backend (Pro) {#backend-override-and-http-backend-pro}

You can override the backend in a template to use the built-in HTTP backend without modifying your Terraform code. See [HTTP Backend (Pro)](./states) for details.

## Plan and confirmation {#plan-and-confirmation}

Semaphore runs `plan`, saves the plan to a temporary file, and passes that file to `apply`. What you confirm is what gets applied, even if the code or the variables change while the task waits. The file is deleted when the task ends.

If the state changes after the plan was made, `apply` fails with `Saved plan is stale` and changes nothing. Run the task again to get a new plan.

Planning options set only for the `apply` stage, such as `-target`, are added to `plan` as well.

The plan cannot be saved for the `remote` backend with remote operations and for Terragrunt runs over several units (`--all`, `--graph`). In these cases `apply` plans again, and the task log says so before the confirmation.

## Destroy flag and state migration {#destroy-flag-and-state-migration}

The task run dialog includes toggles for `-destroy` and `-migrate-state`. Use them when tearing down infrastructure or migrating Terraform state.

## Notes {#notes}

- Semaphore runs `terraform init` automatically before each run.
- State is managed by whatever backend is configured in your Terraform code (local, S3, GCS, etc.) unless you use the built-in HTTP backend (Pro).