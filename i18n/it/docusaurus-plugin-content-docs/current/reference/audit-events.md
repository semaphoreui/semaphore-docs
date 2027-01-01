---
title: Eventi di audit
description: Il formato degli eventi di audit e tutti gli eventi di audit, ciascuno con i propri esiti, i motivi e l'edizione.
---

# Eventi di audit

Questa pagina elenca gli eventi di audit che Semaphore registra e i campi con cui puoi cercarli e filtrarli. Per attivare il log di audit, consulta [Log di audit](/admin-guide/audit-log).

**Edizione** è l'edizione di Semaphore che registra l'evento.

## Formato degli eventi {#event-format}

Ogni evento è un oggetto JSON. I campi che non riguardano un evento vengono omessi.

| Campo | Quando è presente | Significato |
| --- | --- | --- |
| `event_id` | Sempre | ID univoco dell'evento. Usalo per eliminare le consegne duplicate. |
| `seq` | Sempre | Numero di sequenza crescente. Usalo per ricostruire l'ordine degli eventi. |
| `timestamp` | Sempre | Ora dell'evento in UTC. |
| `schema_version` | Sempre | Versione dell'envelope dell'evento. |
| `category`, `event_code`, `type`, `action` | Sempre | Valori stabili che identificano che cosa è successo. |
| `outcome` | Sempre | `success` o `failure`. |
| `reason` | Sempre | Perché l'azione non è riuscita, se l'evento elenca i propri motivi. In caso di successo parziale, che cosa non è stato completato. Vuoto per ogni altro successo. |
| `actor` | Sempre | L'utente, il client anonimo, il componente di sistema, il runner o l'integrazione che ha agito. |
| `source` | Richieste HTTP | Indirizzo IP del client e, quando disponibile, User-Agent. |
| `target` | Quando viene identificato un oggetto | L'oggetto interessato dall'azione. |
| `scope` | Eventi di progetto | Il progetto in cui si svolge l'azione. |
| `request_id` | Richieste HTTP | L'ID della richiesta, restituito anche in `X-Request-ID`. |
| `instance_id` | Sempre | Il nome dell'installazione configurato dall'amministratore. |
| `node_id` | Installazioni HA | Il nodo che ha registrato l'evento. |
| `metadata` | Sempre | Campi aggiuntivi documentati per il tipo di evento. |

## Autenticazione {#authentication}

`auth.login` viene registrato quando l'accesso è completato, compresa la verifica TOTP se l'utente ne ha una. Un codice TOTP errato viene registrato come evento `auth.mfa` con esito failure.

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.login` | `authenticate` | `start` | success, failure | `invalid_credentials`, `user_not_found`, `method_disabled`, `invalid_state`, `provider_error`, `internal_error` | `method`, `provider` | Community |
| `auth.logout` | `terminate_session` | `end` | success |  |  | Community |
| `auth.mfa` | `verify_totp` | `info` | success, failure | `invalid_passcode` |  | Community |
| `auth.mfa` | `verify_email` | `info` | success, failure | `invalid_passcode`, `code_expired`, `too_many_attempts` |  | Pro |
| `auth.mfa` | `recover` | `info` | success, failure | `invalid_recovery_code` |  | Community |
| `auth.api_token` | `reject` | `denied` | failure | `token_unknown`, `token_expired` |  | Community |
| `auth.authorization` | `deny` | `denied` | failure | `forbidden` | `method`, `permission` | Community |
| `auth.csrf` | `block` | `denied` | failure | `cross_origin` | `method` | Community |

## Gestione delle identità e degli accessi {#identity-and-access-management}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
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

## Risorse {#resources}

`resource.repository` / `test` viene registrato per ogni verifica completata di un remoto: un clic su **Prova la connessione** o l'apertura dell'elenco **Ramo**. Il suo esito è sempre `success`. Il risultato della verifica è in `status`; con `invalid_key` il remoto non è stato contattato. I valori sono `ok`, `branch_not_found`, `invalid_key`, `auth_failed`, `host_key_failed`, `unreachable`, `timeout`, `failed` e `canceled`, se il modulo è stato modificato o chiuso prima della risposta.

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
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
| `resource.template` | `create` | `creation` | success | `inventory_failed` (successo parziale) | `app`, `created_inventory_id`, `partial` | Community |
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
| `resource.environment` | `create` | `creation` | success | `secret_failed` (successo parziale) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `update` | `change` | success | `secret_failed` (successo parziale) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `delete` | `deletion` | success | `secret_failed` (successo parziale) | `partial` | Community |
| `resource.environment` | `sync` | `change` | success |  |  | Pro |

## Segreti {#secrets}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
| --- | --- | --- | --- | --- | --- | --- |
| `secret.credential` | `create` | `creation` | success |  | `type` | Community |
| `secret.credential` | `update` | `change` | success |  | `type` | Community |
| `secret.credential` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `create` | `creation` | success |  | `type` | Community |
| `secret.storage` | `update` | `change` | success |  | `type` | Community |
| `secret.storage` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `sync` | `change` | success |  |  | Pro |

## Task {#tasks}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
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

## Workflow {#workflows}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
| --- | --- | --- | --- | --- | --- | --- |
| `workflow.approval` | `approve` | `change` | success |  | `run_id`, `node_id` | Pro |
| `workflow.approval` | `reject` | `change` | success |  | `run_id`, `node_id` | Pro |

## Runner {#runners}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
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

## Sistema e audit {#system-and-audit}

| Codice evento | Azione | Tipo | Esiti | Motivi | Metadati | Edizione |
| --- | --- | --- | --- | --- | --- | --- |
| `system.settings` | `update` | `change` | success |  | `keys` | Community |
| `system.license` | `activate` | `change` | success, failure | `activation_failed` |  | Pro |
| `audit.lifecycle` | `start` | `start` | success |  | `destinations` | Community |
| `audit.retention` | `delete` | `deletion` | success |  | `deleted`, `last_seq`, `retention_days` | Community |
| `audit.log` | `export` | `access` | success |  | `format`, `filters`, `events`, `complete` | Pro |

## Pagine correlate {#related-pages}

- [Log di audit](/admin-guide/audit-log) — attiva il log di audit e invia gli eventi a un SIEM.
- [Visualizzare il log di audit](/admin-guide/audit-log/view) — leggi, filtra ed esporta gli eventi nell'interfaccia web.
- [Opzioni di configurazione](/reference/configuration#audit-log) — ogni opzione `audit.*` con la relativa variabile d'ambiente.
