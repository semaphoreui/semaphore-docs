---
title: 작업 환경 변수
description: Semaphore가 작업 프로세스(Ansible, Terraform, Bash, Python, PowerShell)에 설정하는 모든 환경 변수와 각 변수가 존재하는 조건.
---

# 작업 환경 변수

이 페이지는 Semaphore가 작업을 위해 시작하는 프로세스, 즉 `ansible-playbook`,
`terraform` / `tofu` / `terragrunt` 또는 Bash, Python, PowerShell 인터프리터의 환경에
넣는 변수를 나열합니다. 서버에서 실행되는 작업과 원격 runner에서 실행되는 작업에 똑같이
적용됩니다. 원격 runner는 자신의 프로세스와 자신의 설정 파일로 같은 환경을 구성합니다.
runner의 Docker 및 Kubernetes 익스큐터는 동작이 다르므로
[별도로](#container-executors) 설명합니다.

## 환경이 구성되는 방식 {#how-the-environment-is-built}

작업 프로세스는 Semaphore 서버나 runner의 환경을 상속하지 **않습니다**.
Semaphore는 다음 순서로 환경을 조립하며, 같은 이름이 반복되면 마지막 값이 적용됩니다:

1. 서버 또는 runner 프로세스의 `PATH`, 그 프로세스에서 복사한
   [`forwarded_env_vars`](/reference/configuration#tasks)에 나열된 변수, 그리고
   [`env_vars`](/reference/configuration#tasks)의 값.
   [앱을 위한 애플리케이션 환경](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc)을 참고하세요.
2. `HOME`, `PWD`, 그리고 Ansible의 경우 [Ansible 기본값](#ansible).
3. 작업의 변수: 템플릿의 [변수 그룹](/user-guide/environment)에 있는 **환경**,
   유형이 *환경 변수*인 시크릿, `SEMAPHORE_JWT`, 대상이 *환경 변수*인
   [설문 변수](/user-guide/task-templates/survey-vars#pass-variable-as-target),
   그다음 아래에 나오는 앱별 변수와 자격 증명 변수.
4. 작업, 워크플로, 템플릿 유형을 식별하는 `SEMAPHORE_*` 변수.

따라서 변수 그룹의 항목은 `env_vars`, `HOME`, `PWD`, Ansible 기본값을 재정의하지만
([SSH 호스트 키 검사](/user-guide/apps/ansible#ssh-host-key-checking)를 다시 켤 때 이 방식을 사용합니다),
Semaphore가 그 뒤에 추가하는 변수는 재정의하지 못합니다.

## 모든 작업 {#every-task}

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `PATH` | 서버 또는 runner 프로세스의 `PATH`. | 항상 |
| `HOME` | [`home_dir_mode`](/reference/configuration#paths-and-storage)에 따라 다릅니다. `template_dir`(기본값)와 `user_home`에서는 서버 또는 runner 프로세스의 `HOME`이고, `project_home`에서는 프로젝트 디렉터리 `<tmp_path>/project_<project id>`입니다. | 항상 |
| `PWD` | 프로세스의 작업 디렉터리, 즉 리포지토리 체크아웃입니다. Terraform, OpenTofu, Terragrunt에서는 체크아웃 안에서 템플릿이 가리키는 디렉터리이고, Ansible에서는 템플릿에 작업 디렉터리가 설정되어 있으면 그 디렉터리입니다. | 항상 |
| `SEMAPHORE_PROJECT_ID` | 프로젝트의 ID. | 항상 |
| `SEMAPHORE_TASK_ID` | 작업의 ID. | 항상 |
| *변수 그룹 → 환경* | **환경** 탭의 모든 키와 그 값. | 템플릿에 변수 그룹이 있음 |
| *변수 그룹 → 시크릿* | 유형이 *환경 변수*인 모든 시크릿. 시크릿의 이름으로 설정됩니다. 유형이 *변수*인 시크릿은 대신 추가 변수나 인수로 전달됩니다. | 템플릿에 변수 그룹이 있음 |
| *설문 변수* | 설문 변수의 이름으로 설정됩니다. 다중 선택 값은 JSON 배열입니다. | 대상이 *환경 변수*인 설문 변수 |
| `SEMAPHORE_JWT` | 서버가 서명한 토큰. [JWT](/user-guide/task-templates/jwt)를 참고하세요. | 템플릿에서 JWT 발급이 활성화됨 |
| `SSH_AUTH_SOCK` | 인벤토리의 SSH 키를 보관하는 SSH 에이전트의 소켓. | 인벤토리가 SSH 유형의 액세스 키를 사용함 |
| `GIT_TERMINAL_PROMPT` | `0`: git이 터미널에서 자격 증명을 묻는 대신 실패합니다. | 프로젝트에 [호스트 설정](/user-guide/host-config) 매핑이 있음 |
| `GIT_SSH_COMMAND` | 호스트 키 옵션과 `-F <generated config>`가 붙은 `ssh`. git이 매핑된 자격 증명으로 매핑된 호스트에 연결하게 합니다. | 프로젝트에 호스트 설정 매핑이 있고 설정 파일이 생성됨 |
| `GIT_CONFIG_PARAMETERS` | 매핑된 HTTP 호스트에 대한 `url.<with credential>.insteadOf=<url>` 재작성 규칙. | 프로젝트에 URL을 재작성하는 호스트 설정 매핑이 있음 |

## 워크플로 <FeatureState feature="workflows" /> {#workflows}

워크플로 실행으로 시작된 작업은 다음 변수도 받습니다:

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | 워크플로 실행의 ID. | 작업이 워크플로 실행에 속함 |
| `SEMAPHORE_WORKFLOW_ID` | 워크플로의 ID. | 작업이 워크플로 실행에 속함 |
| `SEMAPHORE_WORKFLOW_VERSION` | 워크플로 실행의 버전. | 실행에 버전이 있음 |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host`가 설정됨 |
| `SEMAPHORE_OUTPUTS_FILE` | 작업이 [출력](/user-guide/workflows#producing-outputs)을 기록하는 파일의 경로. | 로컬 실행기에서 워크플로 실행 또는 템플릿에 출력이 선언된 경우 |
| `ANSIBLE_CALLBACK_PLUGINS` | 작업이 원래 가졌을 값(변수 그룹 또는 `env_vars`의 값, 없으면 Ansible의 기본 경로이며 `template_dir` 모드에서는 템플릿별 `.ansible`을 사용)에 `set_stats`를 출력으로 바꿔 주는 콜백 플러그인의 디렉터리를 더한 값. | 로컬 실행기에서 워크플로 실행 또는 템플릿에 출력이 선언된 경우 |

## 빌드 및 배포 템플릿 {#build-and-deploy-templates}

템플릿 유형이 **Build** 또는 **Deploy**이면 모든 앱에 설정됩니다:

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` 또는 `deploy`. | 템플릿 유형이 Task가 아님 |
| `SEMAPHORE_TASK_INCOMING_VERSION` | 이 작업을 트리거한 빌드 작업이 만든 버전. | 작업에 들어오는 버전(incoming version)이 있음 |
| `SEMAPHORE_TASK_TARGET_VERSION` | 이 빌드가 만드는 버전. | Build 템플릿 |

## Bash, Python, PowerShell의 작업 세부 정보 {#task-details}

셸 앱은 작업 세부 정보를 `SEMAPHORE_TASK_DETAILS_*` 변수로 받습니다. Ansible은 같은 값을
환경 변수 대신 추가 변수 `semaphore_vars.task_details`로 받고
([빌드 및 배포 템플릿](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable) 참고),
Terraform, OpenTofu, Terragrunt는 둘 다 받지 않습니다.

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | 작업의 ID. | 항상 |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | 작업을 시작할 때 입력한 메시지. | 작업에 메시지가 있음 |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | 작업을 시작한 사용자의 로그인. | 사용자가 작업을 시작함(스케줄이나 통합이 아님) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host`가 설정됨 |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | 작업을 위해 체크아웃한 커밋의 해시. | 리포지토리 체크아웃에 커밋이 있음 |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | 그 커밋의 메시지. | 리포지토리 체크아웃에 커밋이 있음 |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | 인벤토리의 ID. 템플릿에 인벤토리가 없으면 `0`. | 항상 |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | 인벤토리의 이름. | 템플릿에 인벤토리가 있음 |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | 리포지토리의 ID. | 항상 |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | 리포지토리의 이름. | 항상 |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` 또는 `deploy`. | 템플릿 유형이 Task가 아님 |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | `SEMAPHORE_TASK_INCOMING_VERSION`과 같음. | 작업에 들어오는 버전(incoming version)이 있음 |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | `SEMAPHORE_TASK_TARGET_VERSION`과 같음. | Build 템플릿 |

값은 설정되기 전에 셸 인용 처리됩니다. 문자, 숫자, `@ % + = : , . / -`만으로 이루어진 값은
그대로 전달되고, 그 밖의 값은 작은따옴표로 감싸집니다. 따라서 메시지 `hello world`는
`'hello world'`로 전달되고, `?`가 들어 있는 URL도 따옴표로 감싸져 전달됩니다.
출력할 수 없는 문자는 제거됩니다. 스크립트가 값을 그대로 출력하지 않고 비교한다면
따옴표를 제거하세요.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION`은
모든 앱에 존재하고, 이 변수들의 `SEMAPHORE_TASK_DETAILS_*` 사본은 셸 앱에만 존재합니다.

## Terraform, OpenTofu 및 Terragrunt {#terraform}

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: Semaphore [HTTP 백엔드](/user-guide/apps/terraform/states)에 있는 작업 상태(state)의 주소. 별칭은 작업마다 생성됩니다. | 이 앱들에서는 항상 |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | 같은 주소. 상태를 잠그고 잠금을 해제하는 데 사용됩니다. | **백엔드 설정 재정의**가 켜져 있음 |

Terraform이 입력 변수로 읽어야 하는 변수 그룹 시크릿과 설문 변수는 이름에 `TF_VAR_`
접두사가 필요합니다. [변수 그룹](/user-guide/environment#using-variable-groups---terraformopentofu)을 참고하세요.

## Ansible {#ansible}

| 변수 | 값 | 존재 조건 |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`. 출력이 기록되는 즉시 작업 로그에 전달됩니다. | 항상 |
| `ANSIBLE_FORCE_COLOR` | `True`. 터미널이 없어도 로그의 색상이 유지됩니다. | 항상 |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. 검사를 켜는 방법은 [SSH 호스트 키 검사](/user-guide/apps/ansible#ssh-host-key-checking)를 참고하세요. | 항상 |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`. 병렬 작업이 `.ansible/`을 공유하지 않게 합니다. | `home_dir_mode`가 `template_dir`(기본값)임 |
| `ANSIBLE_CALLBACK_PLUGINS` | [워크플로](#workflows)를 참고하세요. | 로컬 실행기에서 워크플로 실행 또는 템플릿에 출력이 선언된 경우 |

변수 그룹의 변수는 `ansible-galaxy`가 리포지토리의 요구 사항을 설치할 때에도
전달됩니다.

## 컨테이너 익스큐터 <FeatureState feature="docker-executor" /> {#container-executors}

runner의 Docker 및 Kubernetes 익스큐터는 컨테이너 안에서 앱을 시작하며,
컨테이너에서는 runner의 `PATH`, `env_vars`, `forwarded_env_vars`가 보이지 않습니다.
컨테이너는 다음 변수를 받습니다:

| 변수 | 값 |
| --- | --- |
| `HOME` | 컨테이너의 워크스페이스 마운트. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True`와 `1`: 터미널 없이도 색상이 있는 출력. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`. Ansible 작업에 설정됩니다. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. SSH 키를 설치하는 Ansible 작업에 설정됩니다. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | [모든 작업](#every-task) 및 [워크플로](#workflows)와 같음. |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | [빌드 및 배포 템플릿](#build-and-deploy-templates)과 같음. |
| `SEMAPHORE_TASK_DETAILS_*` | [셸 앱](#task-details)과 같음. |
| `SEMAPHORE_JWT` | 모든 작업과 같음. |
| `TF_HTTP_ADDRESS` | [Terraform](#terraform)과 같음. |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | [Terraform](#terraform)과 같음. |
| *변수 그룹 → 환경*, *변수 그룹 → 시크릿* | 모든 작업과 같음. |

`SEMAPHORE_OUTPUTS_FILE`은 설정되지 않습니다. 이 익스큐터들은 아직 워크플로 출력을 만들지 않습니다.

## 관련 페이지 {#related-pages}

- [작업](/user-guide/tasks#environment-variables): 대부분의 스크립트에 필요한 변수와 예시.
- [빌드 및 배포 템플릿](/user-guide/task-templates/build-deploy): 버전과 `semaphore_vars`.
- [워크플로](/user-guide/workflows#environment-variables): 출력과 워크플로 변수.
- [JWT](/user-guide/task-templates/jwt): `SEMAPHORE_JWT`를 시크릿으로 교환하기.
- [변수 그룹](/user-guide/environment)과 [설문 변수](/user-guide/task-templates/survey-vars): 직접 정의하는 변수.
- [환경 변수](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars`와 `forwarded_env_vars`.
