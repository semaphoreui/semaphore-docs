---
title: 監査イベント
description: 監査イベントの形式と、すべての監査イベントの結果、理由、エディション。
---

# 監査イベント

このページでは、Semaphore が記録する監査イベントと、その検索や絞り込みに使えるフィールドを一覧にします。監査ログを有効にする方法は、[監査ログ](/admin-guide/audit-log)を参照してください。

**エディション**は、そのイベントを記録する Semaphore のエディションです。

## イベントの形式 {#event-format}

すべてのイベントは JSON オブジェクトです。イベントに該当しないフィールドは省略されます。

| フィールド | 含まれる条件 | 意味 |
| --- | --- | --- |
| `event_id` | 常に | イベントの一意な ID。重複して配信されたイベントを取り除くために使用します。 |
| `seq` | 常に | 増加していくシーケンス番号。イベントの順序を復元するために使用します。 |
| `timestamp` | 常に | イベントの時刻 (UTC)。 |
| `schema_version` | 常に | イベントのエンベロープのバージョン。 |
| `category`, `event_code`, `type`, `action` | 常に | 何が起きたかを識別する、変わることのない値。 |
| `outcome` | 常に | `success` または `failure`。 |
| `reason` | 常に | 操作が失敗した理由 (イベントに理由の一覧がある場合)。部分的な成功の場合は、完了しなかった内容。それ以外の成功では空です。 |
| `actor` | 常に | 操作を行ったユーザー、匿名クライアント、システムコンポーネント、ランナー、またはインテグレーション。 |
| `source` | HTTP リクエスト | クライアントの IP アドレスと、取得できる場合は User-Agent。 |
| `target` | オブジェクトが特定されている場合 | 操作の対象となったオブジェクト。 |
| `scope` | プロジェクトのイベント | 操作が行われたプロジェクト。 |
| `request_id` | HTTP リクエスト | `X-Request-ID` でも返されるリクエスト ID。 |
| `instance_id` | 常に | 管理者が設定したインストールの名前。 |
| `node_id` | HA 構成 | イベントを記録したノード。 |
| `metadata` | 常に | イベントの種類ごとに定められた追加フィールド。 |

## 認証 {#authentication}

`auth.login` は、サインインが完了した時点で記録されます。ユーザーが TOTP を設定している場合は、その確認も含みます。誤った TOTP コードは `auth.mfa` の失敗として記録されます。

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.login` | `authenticate` | `start` | success, failure | `invalid_credentials`, `user_not_found`, `method_disabled`, `invalid_state`, `provider_error`, `internal_error` | `method`, `provider` | Community |
| `auth.logout` | `terminate_session` | `end` | success |  |  | Community |
| `auth.mfa` | `verify_totp` | `info` | success, failure | `invalid_passcode` |  | Community |
| `auth.mfa` | `verify_email` | `info` | success, failure | `invalid_passcode`, `code_expired`, `too_many_attempts` |  | Pro |
| `auth.mfa` | `recover` | `info` | success, failure | `invalid_recovery_code` |  | Community |
| `auth.api_token` | `reject` | `denied` | failure | `token_unknown`, `token_expired` |  | Community |
| `auth.authorization` | `deny` | `denied` | failure | `forbidden` | `method`, `permission` | Community |
| `auth.csrf` | `block` | `denied` | failure | `cross_origin` | `method` | Community |

## ID とアクセスの管理 {#identity-and-access-management}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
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

## リソース {#resources}

`resource.repository` / `test` は、リモートの確認が完了するたびに記録されます。**接続をテスト**のクリックと、**ブランチ**の一覧を開く操作が対象です。イベントの結果は常に `success` です。確認の結果は `status` にあり、`invalid_key` の場合、リモートへの接続は行われていません。値は次のとおりです: `ok`, `branch_not_found`, `invalid_key`, `auth_failed`, `host_key_failed`, `unreachable`, `timeout`, `failed`、および応答の前にフォームが変更されたか閉じられた場合の `canceled`。

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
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
| `resource.template` | `create` | `creation` | success | `inventory_failed` (部分的な成功) | `app`, `created_inventory_id`, `partial` | Community |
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
| `resource.environment` | `create` | `creation` | success | `secret_failed` (部分的な成功) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `update` | `change` | success | `secret_failed` (部分的な成功) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `delete` | `deletion` | success | `secret_failed` (部分的な成功) | `partial` | Community |
| `resource.environment` | `sync` | `change` | success |  |  | Pro |

## シークレット {#secrets}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
| --- | --- | --- | --- | --- | --- | --- |
| `secret.credential` | `create` | `creation` | success |  | `type` | Community |
| `secret.credential` | `update` | `change` | success |  | `type` | Community |
| `secret.credential` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `create` | `creation` | success |  | `type` | Community |
| `secret.storage` | `update` | `change` | success |  | `type` | Community |
| `secret.storage` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `sync` | `change` | success |  |  | Pro |

## タスク {#tasks}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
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

## ワークフロー {#workflows}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
| --- | --- | --- | --- | --- | --- | --- |
| `workflow.approval` | `approve` | `change` | success |  | `run_id`, `node_id` | Pro |
| `workflow.approval` | `reject` | `change` | success |  | `run_id`, `node_id` | Pro |

## ランナー {#runners}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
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

## システムと監査 {#system-and-audit}

| イベントコード | アクション | タイプ | 結果 | 理由 | メタデータ | エディション |
| --- | --- | --- | --- | --- | --- | --- |
| `system.settings` | `update` | `change` | success |  | `keys` | Community |
| `system.license` | `activate` | `change` | success, failure | `activation_failed` |  | Pro |
| `audit.lifecycle` | `start` | `start` | success |  | `destinations` | Community |
| `audit.retention` | `delete` | `deletion` | success |  | `deleted`, `last_seq`, `retention_days` | Community |
| `audit.log` | `export` | `access` | success |  | `format`, `filters`, `events`, `complete` | Pro |

## 関連ページ {#related-pages}

- [監査ログ](/admin-guide/audit-log) — 監査ログを有効にし、イベントを SIEM に送信します。
- [監査ログを表示する](/admin-guide/audit-log/view) — Web UI でイベントを閲覧、絞り込み、エクスポートします。
- [設定オプション](/reference/configuration#audit-log) — すべての `audit.*` オプションと環境変数。
