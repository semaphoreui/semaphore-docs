---
title: Eventos de auditoria
description: O formato dos eventos de auditoria e todos os eventos de auditoria, com seus resultados, motivos e edição.
---

# Eventos de auditoria

Esta página lista os eventos de auditoria que o Semaphore registra e os campos pelos quais você pode pesquisá-los e filtrá-los. Para ativar o log de auditoria, consulte [Log de auditoria](/admin-guide/audit-log).

**Edição** é a edição do Semaphore que registra o evento.

## Formato do evento {#event-format}

Todo evento é um objeto JSON. Os campos que não se aplicam a um evento são omitidos.

| Campo | Quando presente | Significado |
| --- | --- | --- |
| `event_id` | Sempre | ID único do evento. Use-o para remover entregas duplicadas. |
| `seq` | Sempre | Número de sequência crescente. Use-o para restaurar a ordem dos eventos. |
| `timestamp` | Sempre | Hora do evento em UTC. |
| `schema_version` | Sempre | Versão do envelope do evento. |
| `category`, `event_code`, `type`, `action` | Sempre | Valores estáveis que identificam o que aconteceu. |
| `outcome` | Sempre | `success` ou `failure`. |
| `reason` | Sempre | Por que a ação falhou, se o evento lista seus motivos. Em um sucesso parcial, o que não foi concluído. Vazio em qualquer outro sucesso. |
| `actor` | Sempre | O usuário, o cliente anônimo, o componente do sistema, o runner ou a integração que executou a ação. |
| `source` | Requisições HTTP | Endereço IP do cliente e, quando disponível, o User-Agent. |
| `target` | Quando um objeto é identificado | O objeto afetado pela ação. |
| `scope` | Eventos de projeto | O projeto em que a ação ocorreu. |
| `request_id` | Requisições HTTP | O ID da requisição, também retornado em `X-Request-ID`. |
| `instance_id` | Sempre | O nome da instalação configurado pelo administrador. |
| `node_id` | Instalações HA | O nó que registrou o evento. |
| `metadata` | Sempre | Campos adicionais documentados para o tipo de evento. |

## Autenticação {#authentication}

`auth.login` é registrado quando o login é concluído, incluindo a verificação TOTP, se o usuário tiver uma. Um código TOTP incorreto é registrado como uma falha de `auth.mfa`.

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.login` | `authenticate` | `start` | success, failure | `invalid_credentials`, `user_not_found`, `method_disabled`, `invalid_state`, `provider_error`, `internal_error` | `method`, `provider` | Community |
| `auth.logout` | `terminate_session` | `end` | success |  |  | Community |
| `auth.mfa` | `verify_totp` | `info` | success, failure | `invalid_passcode` |  | Community |
| `auth.mfa` | `verify_email` | `info` | success, failure | `invalid_passcode`, `code_expired`, `too_many_attempts` |  | Pro |
| `auth.mfa` | `recover` | `info` | success, failure | `invalid_recovery_code` |  | Community |
| `auth.api_token` | `reject` | `denied` | failure | `token_unknown`, `token_expired` |  | Community |
| `auth.authorization` | `deny` | `denied` | failure | `forbidden` | `method`, `permission` | Community |
| `auth.csrf` | `block` | `denied` | failure | `cross_origin` | `method` | Community |

## Gerenciamento de identidade e acesso {#identity-and-access-management}

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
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

## Recursos {#resources}

`resource.repository` / `test` é registrado para cada verificação concluída de um remoto: um clique em **Testar a conexão** ou a abertura da lista **Ramo**. Seu resultado é sempre `success`. O resultado da verificação está em `status`; com `invalid_key`, o remoto não foi contatado. Os valores são `ok`, `branch_not_found`, `invalid_key`, `auth_failed`, `host_key_failed`, `unreachable`, `timeout`, `failed` e `canceled`, quando o formulário foi alterado ou fechado antes da resposta.

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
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
| `resource.template` | `create` | `creation` | success | `inventory_failed` (sucesso parcial) | `app`, `created_inventory_id`, `partial` | Community |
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
| `resource.environment` | `create` | `creation` | success | `secret_failed` (sucesso parcial) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `update` | `change` | success | `secret_failed` (sucesso parcial) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `delete` | `deletion` | success | `secret_failed` (sucesso parcial) | `partial` | Community |
| `resource.environment` | `sync` | `change` | success |  |  | Pro |

## Segredos {#secrets}

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
| --- | --- | --- | --- | --- | --- | --- |
| `secret.credential` | `create` | `creation` | success |  | `type` | Community |
| `secret.credential` | `update` | `change` | success |  | `type` | Community |
| `secret.credential` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `create` | `creation` | success |  | `type` | Community |
| `secret.storage` | `update` | `change` | success |  | `type` | Community |
| `secret.storage` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `sync` | `change` | success |  |  | Pro |

## Tarefas {#tasks}

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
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

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
| --- | --- | --- | --- | --- | --- | --- |
| `workflow.approval` | `approve` | `change` | success |  | `run_id`, `node_id` | Pro |
| `workflow.approval` | `reject` | `change` | success |  | `run_id`, `node_id` | Pro |

## Runners {#runners}

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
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

## Sistema e auditoria {#system-and-audit}

| Código do evento | Ação | Tipo | Resultados | Motivos | Metadados | Edição |
| --- | --- | --- | --- | --- | --- | --- |
| `system.settings` | `update` | `change` | success |  | `keys` | Community |
| `system.license` | `activate` | `change` | success, failure | `activation_failed` |  | Pro |
| `audit.lifecycle` | `start` | `start` | success |  | `destinations` | Community |
| `audit.retention` | `delete` | `deletion` | success |  | `deleted`, `last_seq`, `retention_days` | Community |
| `audit.log` | `export` | `access` | success |  | `format`, `filters`, `events`, `complete` | Pro |

## Páginas relacionadas {#related-pages}

- [Log de auditoria](/admin-guide/audit-log) — ativar o log de auditoria e enviar eventos para um SIEM.
- [Ver o log de auditoria](/admin-guide/audit-log/view) — consultar, filtrar e exportar eventos na interface web.
- [Opções de configuração](/reference/configuration#audit-log) — todas as opções `audit.*` e variáveis de ambiente.
