---
title: Execution environments
description: Name a container image once, with its pull policy and registry credential, and run task templates in it on Docker and Kubernetes runners.
---

# Execution environments <FeatureState feature="execution-environments" />

An execution environment is a container image with the tools your tasks need: an Ansible version, collections, a Terraform binary, system packages. You describe the image once in the project, together with its pull policy and the credential of its registry, and choose it in any template.

Environments apply on runners with the [Docker or Kubernetes executor](/admin-guide/executors). A task that has an environment never runs on the server or on a runner with the local executor: when no suitable runner is found, it fails with a message that says what is missing.

## Create an environment {#create-an-environment}

Open **Execution Environments** in the project menu and click **New Environment**. The same permission as for the [Key Store](/user-guide/key-store) is required.

| Field | Description |
|---|---|
| **Name** | Unique in the project. |
| **Image** | The full image reference, for example `quay.io/ansible/awx-ee:24.6.1`. Prefer a version tag or a digest to `latest`: runs stay reproducible. |
| **Pull policy** | **Always**, **If not present**, **Never**, or **As set on the runner**. On Docker, `always` or `never` in the configuration of the runner wins over the environment. |
| **Registry credential** | A **Login with password** key for a private image. Leave it empty for a public one. |

## Choose the environment of a template {#choose-the-environment-of-a-template}

The field **Execution environment** of a [task template](/user-guide/task-templates) offers:

- **Default**: the environment set as **Default execution environment** in the [project settings](/user-guide/projects/settings), if there is one. AI agent templates do not take the default, because an agent needs its own command in the image.
- **Do not use**: the task runs as configured on the runner, even when the project has a default.
- One of the environments of the project.

A task records the name, the image and the pull policy when it is created, so editing the environment does not change tasks that already exist. An environment cannot be deleted while a template uses it or while it is the default of the project.

## Private registries {#private-registries}

The credential is decrypted on the server and sent to the runner only with the tasks of this environment. On Docker it is used for the pull itself. On Kubernetes the runner creates a temporary pull Secret and deletes it after the task. The password is not written to the task log.

:::warning
An image that is already on the Docker host is used without checking the credential by every environment with **If not present**, in other projects too. On a runner shared between projects, set the pull policy `always` in the configuration of the runner.
:::

## Upgrade from the Executor image field {#upgrade-from-the-executor-image-field}

Earlier versions kept the image in the **Executor image** field of a template. The upgrade creates one environment for each unique image in a project and links the templates to it, and the field is removed from the interface and the API. A template with an image that ran on the server or on a local runner ignored the field before; now its tasks fail. The server log of the upgrade names every converted template: choose **Do not use** in those that must keep running on the host.

The open-source edition cannot run tasks in containers. After a move from Pro to it, tasks with an environment fail instead of running on the host: choose **Do not use** in their templates and clear **Default execution environment** in the project settings.
