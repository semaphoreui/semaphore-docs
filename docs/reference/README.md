---
title: Reference
description: Exact values rather than explanations - configuration options, the command line, and the REST API.
---

# Reference

This section is for the moment you already know what you want and need the exact
name, type, or default. It explains as little as possible; the guides do that.

Some pages here are **generated from the Semaphore source code**, so they
describe the version you are running rather than the version someone wrote a table
for. Their translations are laid over the generated English page: a new option or
flag appears in every language at once, and its description stays in English until
it is translated.

## In this section {#in-this-section}

| Page | What it covers |
|---|---|
| [Configuration options](/reference/configuration) | Every key of `config.json` with its environment variable, type, and default. Generated. |
| [Audit events](/reference/audit-events) | The audit event format and every available and planned audit event. |
| [Task environment variables](/reference/task-environment) | Every variable Semaphore sets in the process of a task, per app, and the condition under which it is present. |
| [CLI](/reference/cli) | The `semaphore` command: what each command group does, how the configuration file is found, and a generated list of every command and flag. |
| [API](/reference/api) | Authenticating with a token and calling the REST endpoints. |

## Related pages {#related-pages}

The guides explain when and why to use what is listed here:

- [Configuration](/admin-guide/configuration) — how options are supplied and which ones matter first.
- [Admin Guide](/admin-guide) — installing, securing, and operating a server.
- [User Guide](/user-guide) — working inside a project.
