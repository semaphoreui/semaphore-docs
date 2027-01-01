---
title: 감사 이벤트
description: 감사 이벤트 형식과 모든 감사 이벤트, 그리고 각 이벤트의 결과, 사유, 에디션.
---

# 감사 이벤트

이 페이지는 Semaphore가 기록하는 감사 이벤트와, 이벤트를 검색하고 필터링할 때 쓸 수 있는 필드를 나열합니다. 감사 로그를 켜는 방법은 [감사 로그](/admin-guide/audit-log)를 참고하세요.

**에디션**은 해당 이벤트를 기록하는 Semaphore 에디션입니다.

## 이벤트 형식 {#event-format}

모든 이벤트는 JSON 객체입니다. 이벤트에 해당하지 않는 필드는 생략됩니다.

| 필드 | 존재 조건 | 의미 |
| --- | --- | --- |
| `event_id` | 항상 | 고유한 이벤트 ID. 중복 전달된 이벤트를 제거할 때 사용하세요. |
| `seq` | 항상 | 증가하는 시퀀스 번호. 이벤트 순서를 복원할 때 사용하세요. |
| `timestamp` | 항상 | UTC 기준 이벤트 시각. |
| `schema_version` | 항상 | 이벤트 엔벨로프의 버전. |
| `category`, `event_code`, `type`, `action` | 항상 | 무슨 일이 일어났는지 식별하는, 바뀌지 않는 값. |
| `outcome` | 항상 | `success` 또는 `failure`. |
| `reason` | 항상 | 이벤트에 사유가 나열되어 있는 경우, 동작이 실패한 이유. 부분 성공에서는 완료되지 않은 내용. 그 밖의 성공에서는 비어 있습니다. |
| `actor` | 항상 | 동작을 수행한 사용자, 익명 클라이언트, 시스템 구성 요소, runner 또는 통합. |
| `source` | HTTP 요청 | 클라이언트 IP 주소와, 있는 경우 User-Agent. |
| `target` | 객체가 식별된 경우 | 동작의 영향을 받은 객체. |
| `scope` | 프로젝트 이벤트 | 동작이 일어난 프로젝트. |
| `request_id` | HTTP 요청 | `X-Request-ID`로도 반환되는 요청 ID. |
| `instance_id` | 항상 | 관리자가 설정한 설치 환경 이름. |
| `node_id` | HA 설치 환경 | 이벤트를 기록한 노드. |
| `metadata` | 항상 | 이벤트 종류별로 문서화된 추가 필드. |

## 인증 {#authentication}

`auth.login`은 로그인이 완료된 뒤에 기록되며, 사용자에게 TOTP가 설정되어 있으면 TOTP 확인까지 마친 뒤에 기록됩니다. 잘못된 TOTP 코드는 `auth.mfa` 실패로 기록됩니다.

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.login` | `authenticate` | `start` | success, failure | `invalid_credentials`, `user_not_found`, `method_disabled`, `invalid_state`, `provider_error`, `internal_error` | `method`, `provider` | Community |
| `auth.logout` | `terminate_session` | `end` | success |  |  | Community |
| `auth.mfa` | `verify_totp` | `info` | success, failure | `invalid_passcode` |  | Community |
| `auth.mfa` | `verify_email` | `info` | success, failure | `invalid_passcode`, `code_expired`, `too_many_attempts` |  | Pro |
| `auth.mfa` | `recover` | `info` | success, failure | `invalid_recovery_code` |  | Community |
| `auth.api_token` | `reject` | `denied` | failure | `token_unknown`, `token_expired` |  | Community |
| `auth.authorization` | `deny` | `denied` | failure | `forbidden` | `method`, `permission` | Community |
| `auth.csrf` | `block` | `denied` | failure | `cross_origin` | `method` | Community |

## ID 및 액세스 관리 {#identity-and-access-management}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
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

## 리소스 {#resources}

`resource.repository` / `test`는 원격에 대한 확인이 완료될 때마다 기록됩니다. **연결 테스트**를 클릭하거나 **브랜치** 목록을 열 때입니다. 이벤트 결과는 항상 `success`입니다. 확인 결과는 `status`에 있으며, `invalid_key`인 경우 원격에 연결하지 않은 것입니다. 값은 다음과 같습니다: `ok`, `branch_not_found`, `invalid_key`, `auth_failed`, `host_key_failed`, `unreachable`, `timeout`, `failed`, 그리고 응답 전에 양식이 변경되거나 닫힌 경우의 `canceled`.

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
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
| `resource.template` | `create` | `creation` | success | `inventory_failed` (부분 성공) | `app`, `created_inventory_id`, `partial` | Community |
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
| `resource.environment` | `create` | `creation` | success | `secret_failed` (부분 성공) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `update` | `change` | success | `secret_failed` (부분 성공) | `secrets_created`, `secrets_updated`, `secrets_deleted`, `partial` | Community |
| `resource.environment` | `delete` | `deletion` | success | `secret_failed` (부분 성공) | `partial` | Community |
| `resource.environment` | `sync` | `change` | success |  |  | Pro |

## 시크릿 {#secrets}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
| --- | --- | --- | --- | --- | --- | --- |
| `secret.credential` | `create` | `creation` | success |  | `type` | Community |
| `secret.credential` | `update` | `change` | success |  | `type` | Community |
| `secret.credential` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `create` | `creation` | success |  | `type` | Community |
| `secret.storage` | `update` | `change` | success |  | `type` | Community |
| `secret.storage` | `delete` | `deletion` | success |  |  | Community |
| `secret.storage` | `sync` | `change` | success |  |  | Pro |

## 작업 {#tasks}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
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

## 워크플로 {#workflows}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
| --- | --- | --- | --- | --- | --- | --- |
| `workflow.approval` | `approve` | `change` | success |  | `run_id`, `node_id` | Pro |
| `workflow.approval` | `reject` | `change` | success |  | `run_id`, `node_id` | Pro |

## Runner {#runners}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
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

## 시스템 및 감사 {#system-and-audit}

| 이벤트 코드 | 동작 | 유형 | 결과 | 사유 | 메타데이터 | 에디션 |
| --- | --- | --- | --- | --- | --- | --- |
| `system.settings` | `update` | `change` | success |  | `keys` | Community |
| `system.license` | `activate` | `change` | success, failure | `activation_failed` |  | Pro |
| `audit.lifecycle` | `start` | `start` | success |  | `destinations` | Community |
| `audit.retention` | `delete` | `deletion` | success |  | `deleted`, `last_seq`, `retention_days` | Community |
| `audit.log` | `export` | `access` | success |  | `format`, `filters`, `events`, `complete` | Pro |

## 관련 페이지 {#related-pages}

- [감사 로그](/admin-guide/audit-log) — 감사 로그를 켜고 이벤트를 SIEM으로 보냅니다.
- [감사 로그 보기](/admin-guide/audit-log/view) — 웹 UI에서 이벤트를 읽고, 필터링하고, 내보냅니다.
- [설정 옵션](/reference/configuration#audit-log) — 모든 `audit.*` 옵션과 환경 변수.
