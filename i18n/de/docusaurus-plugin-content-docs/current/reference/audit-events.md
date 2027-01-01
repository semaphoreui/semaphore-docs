---
title: Audit-Ereignisse
description: Das Format der Audit-Ereignisse und alle Audit-Ereignisse mit ihren Ergebnissen, Gründen und ihrer Edition.
---

# Audit-Ereignisse

Diese Seite listet die Audit-Ereignisse auf, die Semaphore aufzeichnet, und die Felder, nach denen Sie sie durchsuchen und filtern können. Wie Sie das Audit-Protokoll einschalten, lesen Sie unter [Audit-Protokoll](/admin-guide/audit-log).

**Edition** ist die Semaphore-Edition, die das Ereignis aufzeichnet.

## Ereignisformat {#event-format}

Jedes Ereignis ist ein JSON-Objekt. Felder, die auf ein Ereignis nicht zutreffen, werden weggelassen.

| Feld | Wann vorhanden | Bedeutung |
| --- | --- | --- |
| `event_id` | Immer | Eindeutige Ereignis-ID. Damit entfernen Sie doppelte Zustellungen. |
| `seq` | Immer | Aufsteigende Sequenznummer. Damit stellen Sie die Reihenfolge der Ereignisse wieder her. |
| `timestamp` | Immer | Zeitpunkt des Ereignisses in UTC. |
| `schema_version` | Immer | Version des Ereignisumschlags (Envelope). |
| `category`, `event_code`, `type`, `action` | Immer | Stabile Werte, die kennzeichnen, was passiert ist. |
| `outcome` | Immer | `success` oder `failure`. |
| `reason` | Immer | Warum die Aktion fehlgeschlagen ist, sofern das Ereignis seine Gründe aufführt. Bei einem Teilerfolg: was nicht abgeschlossen wurde. Bei jedem anderen Erfolg leer. |
| `actor` | Immer | Der Benutzer, der anonyme Client, die Systemkomponente, der Runner oder die Integration, von der die Aktion ausging. |
| `source` | HTTP-Anfragen | IP-Adresse des Clients und, sofern verfügbar, der User-Agent. |
| `target` | Wenn ein Objekt identifiziert ist | Das von der Aktion betroffene Objekt. |
| `scope` | Projektereignisse | Das Projekt, in dem die Aktion stattfand. |
| `request_id` | HTTP-Anfragen | Die Anfrage-ID, die auch in `X-Request-ID` zurückgegeben wird. |
| `instance_id` | Immer | Der vom Administrator konfigurierte Name der Installation. |
| `node_id` | HA-Installationen | Der Knoten, der das Ereignis aufgezeichnet hat. |
| `metadata` | Immer | Zusätzliche Felder, die für die jeweilige Ereignisart dokumentiert sind. |

## Authentifizierung {#authentication}

`auth.login` wird aufgezeichnet, sobald die Anmeldung abgeschlossen ist, einschließlich der TOTP-Prüfung, falls der Benutzer eine hat. Ein falscher TOTP-Code wird als fehlgeschlagenes `auth.mfa`-Ereignis aufgezeichnet.

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.login` | `authenticate` | `start` | success, failure | `invalid_credentials`, `user_not_found`, `method_disabled`, `invalid_state`, `provider_error`, `internal_error` | `method`, `provider` | Community |
| `auth.logout` | `terminate_session` | `end` | success |  |  | Community |
| `auth.mfa` | `verify_totp` | `info` | success, failure | `invalid_passcode` |  | Community |
| `auth.mfa` | `verify_email` | `info` | success, failure | `invalid_passcode`, `code_expired`, `too_many_attempts` |  | Pro |
| `auth.mfa` | `recover` | `info` | success, failure | `invalid_recovery_code` |  | Community |
| `auth.api_token` | `reject` | `denied` | failure | `token_unknown`, `token_expired` |  | Community |
| `auth.authorization` | `deny` | `denied` | failure | `forbidden` | `method`, `permission` | Community |
| `auth.csrf` | `block` | `denied` | failure | `cross_origin` | `method` | Community |

## Identitäts- und Zugriffsverwaltung {#identity-and-access-management}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `iam.user` | `create` | `creation` | success |  | `admin`, `pro`, `external` | Community |
| `iam.user` | `update` | `change` | success |  | `fields`, `admin`, `pro` | Community |
| `iam.user` | `delete` | `deletion` | success |  |  | Community |
| `iam.user` | `auto_provision` | `creation` | success |  | `method`, `provider` | Community |
| `iam.user_password` | `change` | `change` | success, failure | `invalid_current_password` |  | Community |
| `iam.user_password` | `admin_reset` | `change` | success |  |  | Community |
| `iam.mfa` | `enable` | `change` | success |  |  | Community |
| `iam.mfa` | `disable` | `change` | success |  |  | Community |
| `iam.mfa` | `view_qr` | `access` | success |  |  | Community |
| `iam.external_identity` | `link` | `change` | success |  | `method`, `provider` | Community |
| `iam.external_identity` | `unlink` | `change` | success |  | `method`, `provider` | Community |
| `iam.api_token` | `create` | `creation` | success |  |  | Community |
| `iam.api_token` | `delete` | `deletion` | success |  |  | Community |
| `iam.membership` | `add` | `change` | success |  | `roles`, `self_removal` | Community |
| `iam.membership` | `remove` | `change` | success, failure | `last_owner` | `roles`, `self_removal`, `deleted_role` | Community |
| `iam.project_role` | `change` | `change` | success, failure | `last_owner` | `old_roles`, `new_roles`, `deleted_role` | Community |
| `iam.role` | `create` | `creation` | success |  | `slug`, `permissions` | Pro |
| `iam.role` | `update` | `change` | success |  | `slug`, `permissions` | Pro |
| `iam.role` | `delete` | `deletion` | success |  | `slug`, `impact` | Pro |
| `iam.project_role_definition` | `create` | `creation` | success |  | `slug`, `permissions` | Pro |
| `iam.project_role_definition` | `update` | `change` | success |  | `slug`, `permissions` | Pro |
| `iam.project_role_definition` | `delete` | `deletion` | success |  | `slug`, `impact` | Pro |
| `iam.mapped_role` | `add` | `change` | success |  | `role`, `provider`, `group`, `mapping_id`, `cause` | Pro |
| `iam.mapped_role` | `remove` | `change` | success |  | `role`, `provider`, `group`, `mapping_id`, `cause` | Pro |
| `iam.role_mapping` | `create` | `creation` | success |  | `provider`, `group`, `role` | Pro |
| `iam.role_mapping` | `delete` | `deletion` | success |  | `provider`, `group`, `role` | Pro |
| `iam.template_permission` | `create` | `creation` | success |  | `template_id`, `role`, `permissions` | Community |
| `iam.template_permission` | `update` | `change` | success |  | `template_id`, `role`, `permissions` | Community |
| `iam.template_permission` | `delete` | `deletion` | success |  | `template_id`, `role` | Community |
| `iam.workflow_permission` | `create` | `creation` | success |  | `workflow_id`, `role`, `permissions` | Pro |
| `iam.workflow_permission` | `update` | `change` | success |  | `workflow_id`, `role`, `permissions` | Pro |
| `iam.workflow_permission` | `delete` | `deletion` | success |  | `workflow_id`, `role` | Pro |

## Ressourcen {#resources}

`resource.repository` / `test` wird für jede abgeschlossene Prüfung eines Remotes aufgezeichnet: beim Klick auf **Verbindung testen** oder beim Öffnen der Liste **Branch**. Das Ergebnis des Ereignisses ist immer `success`. Das Resultat der Prüfung steht in `status`; bei `invalid_key` wurde das Remote nicht kontaktiert. Mögliche Werte: `ok`, `branch_not_found`, `invalid_key`, `auth_failed`, `host_key_failed`, `unreachable`, `timeout`, `failed` sowie `canceled`, wenn das Formular vor der Antwort geändert oder geschlossen wurde.

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `resource.project` | `create` | `creation` | success |  | `demo` | Community |
| `resource.project` | `update` | `change` | success |  |  | Community |
| `resource.project` | `delete` | `deletion` | success |  |  | Community |
| `resource.project_backup` | `export` | `access` | success |  |  | Community |
| `resource.project_backup` | `restore` | `creation` | success |  | `objects` | Community |
| `resource.inventory` | `create` | `creation` | success |  | `type`, `mcp_servers`, `tokens_created`, `tokens_updated`, `tokens_deleted`, `added_variables` | Community |
| `resource.inventory` | `update` | `change` | success |  | `type`, `mcp_servers`, `tokens_created`, `tokens_updated`, `tokens_deleted`, `added_variables`, `removed_variables`, `changed_variables` | Community |
| `resource.inventory` | `delete` | `deletion` | success |  |  | Community |
| `resource.inventory_host` | `create` | `creation` | success |  | `inventory_id`, `inventory_name`, `added_variables` | Community |
| `resource.inventory_host` | `update` | `change` | success |  | `inventory_id`, `inventory_name`, `changed_fields`, `old_name`, `added_variables`, `removed_variables`, `changed_variables` | Community |
| `resource.inventory_host` | `enable` | `change` | success |  | `inventory_id`, `inventory_name` | Community |
| `resource.inventory_host` | `disable` | `change` | success |  | `inventory_id`, `inventory_name` | Community |
| `resource.inventory_host` | `delete` | `deletion` | success |  | `inventory_id`, `inventory_name`, `groups`, `part`, `parts` | Community |
| `resource.inventory_group` | `create` | `creation` | success |  | `inventory_id`, `inventory_name`, `added_variables` | Community |
| `resource.inventory_group` | `update` | `change` | success |  | `inventory_id`, `inventory_name`, `changed_fields`, `old_name`, `added_variables`, `removed_variables`, `changed_variables` | Community |
| `resource.inventory_group` | `delete` | `deletion` | success |  | `inventory_id`, `inventory_name`, `children`, `parents`, `host_count`, `part`, `parts` | Community |
| `resource.inventory_group` | `host_add` | `change` | success |  | `inventory_id`, `inventory_name`, `hosts`, `part`, `parts` | Community |
| `resource.inventory_group` | `host_remove` | `change` | success |  | `inventory_id`, `inventory_name`, `hosts`, `part`, `parts` | Community |
| `resource.inventory_group` | `child_add` | `change` | success |  | `inventory_id`, `inventory_name`, `children`, `part`, `parts` | Community |
| `resource.inventory_group` | `child_remove` | `change` | success |  | `inventory_id`, `inventory_name`, `children`, `part`, `parts` | Community |
| `resource.repository` | `create` | `creation` | success |  |  | Community |
| `resource.repository` | `update` | `change` | success |  |  | Community |
| `resource.repository` | `delete` | `deletion` | success |  |  | Community |
| `resource.repository` | `test` | `access` | success |  | `git_url`, `status` | Community |
| `resource.template` | `create` | `creation` | success | `inventory_failed` (Teilerfolg) | `app`, `created_inventory_id`, `partial` | Community |
| `resource.template` | `update` | `change` | success |  | `app` | Community |
| `resource.template` | `delete` | `deletion` | success |  |  | Community |
| `resource.template` | `attach_inventory` | `change` | success |  | `inventory_id` | Community |
| `resource.template` | `detach_inventory` | `change` | success |  | `inventory_id` | Community |
| `resource.template` | `set_default_inventory` | `change` | success |  | `inventory_id` | Community |
| `resource.schedule` | `create` | `creation` | success |  | `template_id` | Community |
| `resource.schedule` | `update` | `change` | success |  | `template_id` | Community |
| `resource.schedule` | `delete` | `deletion` | success |  |  | Community |
| `resource.schedule` | `activate` | `change` | success |  | `template_id` | Community |
| `resource.schedule` | `deactivate` | `change` | success |  | `template_id` | Community |
| `resource.integration` | `create` | `creation` | success |  | `template_id`, `auth_method` | Community |
| `resource.integration` | `update` | `change` | success |  | `template_id`, `auth_method` | Community |
| `resource.integration` | `delete` | `deletion` | success |  |  | Community |
| `resource.integration_matcher` | `create` | `creation` | success |  | `integration_id` | Community |
| `resource.integration_matcher` | `update` | `change` | success |  | `integration_id` | Community |
| `resource.integration_matcher` | `delete` | `deletion` | success |  | `integration_id` | Community |
| `resource.integration_extractor` | `create` | `creation` | success |  | `integration_id` | Community |
| `resource.integration_extractor` | `update` | `change` | success |  | `integration_id` | Community |
| `resource.integration_extractor` | `delete` | `deletion` | success |  | `integration_id` | Community |
| `resource.integration_alias` | `create` | `creation` | success |  | `integration_id` | Community |
| `resource.integration_alias` | `delete` | `deletion` | success |  | `integration_id` | Community |
| `resource.host_config` | `create` | `creation` | success |  | `type` | Community |
| `resource.host_config` | `update` | `change` | success |  | `type` | Community |
| `resource.host_config` | `delete` | `deletion` | success |  |  | Community |
| `resource.workflow` | `create` | `creation` | success |  |  | Pro |
| `resource.workflow` | `update` | `change` | success |  |  | Pro |
| `resource.workflow` | `delete` | `deletion` | success |  |  | Pro |
| `resource.environment` | `create` | `creation` | success | `secret_failed` (Teilerfolg) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `update` | `change` | success | `secret_failed` (Teilerfolg) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `delete` | `deletion` | success | `secret_failed` (Teilerfolg) | `partial` | Community |
| `resource.environment` | `sync` | `change` | success |  |  | Pro |

## Secrets {#secrets}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `secret.credential` | `create` | `creation` | success |  | `type` | Community |
| `secret.credential` | `update` | `change` | success |  | `type` | Community |
| `secret.credential` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `create` | `creation` | success |  | `type` | Community |
| `secret.storage` | `update` | `change` | success |  | `type` | Community |
| `secret.storage` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `sync` | `change` | success |  |  | Pro |

## Tasks {#tasks}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `task.execution` | `create` | `creation` | success |  | `trigger`, `template_id`, `schedule_id`, `integration_id`, `parent_task_id`, `workflow_run_id` | Community |
| `task.approval` | `request` | `info` | success |  | `template_id` | Community |
| `task.approval` | `approve` | `change` | success |  | `template_id` | Community |
| `task.approval` | `reject` | `change` | success |  | `template_id` | Community |
| `task.control` | `stop` | `change` | success |  | `template_id` | Community |
| `task.control` | `force_stop` | `change` | success |  | `template_id` | Community |
| `task.control` | `stop_all` | `change` | success |  |  | Community |
| `task.execution` | `complete` | `end` | success |  | `result`, `end_reason`, `template_id`, `initiator_id`, `duration_ms` | Community |
| `task.history` | `delete` | `deletion` | success |  | `template_id` | Community |

## Workflows {#workflows}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `workflow.approval` | `approve` | `change` | success |  | `run_id`, `node_id` | Pro |
| `workflow.approval` | `reject` | `change` | success |  | `run_id`, `node_id` | Pro |

## Runner {#runners}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `runner.lifecycle` | `create` | `creation` | success |  |  | Community |
| `runner.lifecycle` | `update` | `change` | success |  |  | Community |
| `runner.lifecycle` | `delete` | `deletion` | success |  |  | Community |
| `runner.lifecycle` | `enable` | `change` | success |  |  | Community |
| `runner.lifecycle` | `disable` | `change` | success |  |  | Community |
| `runner.lifecycle` | `register` | `creation` | success, failure | `invalid_registration_token` | `token` | Community |
| `runner.lifecycle` | `unregister` | `deletion` | success |  |  | Community |
| `runner.credential` | `rotate_registration_token` | `change` | success |  |  | Community |
| `runner.cache` | `clear` | `deletion` | success |  |  | Community |
| `runner.progress` | `reject` | `denied` | failure | `invalid_status` |  | Community |

## System und Audit {#system-and-audit}

| Ereigniscode | Aktion | Typ | Ergebnisse | Gründe | Metadaten | Edition |
| --- | --- | --- | --- | --- | --- | --- |
| `system.settings` | `update` | `change` | success |  | `keys` | Community |
| `system.license` | `activate` | `change` | success, failure | `activation_failed` |  | Pro |
| `audit.lifecycle` | `start` | `start` | success |  | `destinations` | Community |
| `audit.retention` | `delete` | `deletion` | success |  | `deleted`, `last_seq`, `retention_days` | Community |
| `audit.log` | `export` | `access` | success |  | `format`, `filters`, `events`, `complete` | Pro |

## Verwandte Seiten {#related-pages}

- [Audit-Protokoll](/admin-guide/audit-log) — das Audit-Protokoll einschalten und Ereignisse an ein SIEM senden.
- [Audit-Protokoll ansehen](/admin-guide/audit-log/view) — Ereignisse in der Weboberfläche lesen, filtern und exportieren.
- [Konfigurationsoptionen](/reference/configuration#audit-log) — alle `audit.*`-Optionen und ihre Umgebungsvariablen.
