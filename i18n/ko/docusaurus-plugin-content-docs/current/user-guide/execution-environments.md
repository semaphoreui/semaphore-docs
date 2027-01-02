---
title: 실행 환경
description: 컨테이너 이미지를 pull 정책 및 레지스트리 자격 증명과 함께 한 번만 정의하고, Docker 및 Kubernetes 러너에서 템플릿을 그 안에서 실행합니다.
---

# 실행 환경 <FeatureState feature="execution-environments" />

실행 환경은 작업에 필요한 도구(특정 버전의 Ansible, 컬렉션, Terraform 바이너리, 시스템 패키지 등)가 들어 있는 컨테이너 이미지입니다. 이미지를 pull 정책 및 레지스트리 자격 증명과 함께 프로젝트에서 한 번만 정의하고 어느 템플릿에서나 선택합니다.

실행 환경은 [Docker 또는 Kubernetes 익스큐터](/admin-guide/executors)를 사용하는 러너에 적용됩니다. 실행 환경이 있는 작업은 서버나 로컬 익스큐터 러너에서 절대 실행되지 않습니다. 적합한 러너가 없으면 무엇이 부족한지 알려 주는 메시지와 함께 실패합니다.

## 실행 환경 만들기 {#create-an-environment}

프로젝트 메뉴에서 **Execution Environments**를 열고 **New Environment**를 클릭합니다. [키 저장소](/user-guide/key-store)와 동일한 권한이 필요합니다.

| 필드 | 설명 |
|---|---|
| **Name** | 프로젝트 안에서 고유합니다. |
| **Image** | 이미지의 전체 참조입니다. 예: `quay.io/ansible/awx-ee:24.6.1`. 실행을 재현할 수 있도록 `latest`보다 버전 태그나 다이제스트를 권장합니다. |
| **Pull policy** | **Always**, **If not present**, **Never** 또는 **As set on the runner**입니다. Docker에서는 러너 설정의 `always` 또는 `never`가 실행 환경보다 우선합니다. |
| **Registry credential** | 비공개 이미지를 위한 **Login with password** 유형의 키입니다. 공개 이미지는 비워 두십시오. |

## 템플릿의 실행 환경 선택 {#choose-the-environment-of-a-template}

[작업 템플릿](/user-guide/task-templates)의 **Execution environment** 필드에서 다음 중 하나를 선택합니다.

- **Default**: [프로젝트 설정](/user-guide/projects/settings)의 **Default execution environment**에 지정된 환경(지정된 경우)입니다. AI 에이전트 템플릿은 기본 환경을 사용하지 않습니다. 에이전트는 이미지에 자체 명령이 필요하기 때문입니다.
- **Do not use**: 프로젝트에 기본 환경이 있어도 작업이 러너에 설정된 대로 실행됩니다.
- 프로젝트의 실행 환경 중 하나.

작업은 생성될 때 이름, 이미지, pull 정책을 기록하므로 실행 환경을 수정해도 기존 작업은 바뀌지 않습니다. 템플릿이 사용 중이거나 프로젝트의 기본 환경인 동안에는 실행 환경을 삭제할 수 없습니다.

## 비공개 레지스트리 {#private-registries}

자격 증명은 서버에서 복호화되어 이 환경의 작업과 함께만 러너로 전송됩니다. Docker에서는 pull 자체에 사용됩니다. Kubernetes에서는 러너가 임시 pull Secret을 만들고 작업이 끝나면 삭제합니다. 비밀번호는 작업 로그에 기록되지 않습니다.

:::warning
Docker 호스트에 이미 있는 이미지는 다른 프로젝트를 포함해 **If not present**를 사용하는 모든 환경에서 자격 증명 확인 없이 사용됩니다. 여러 프로젝트가 공유하는 러너에서는 러너 구성에서 풀 정책을 `always`로 설정하십시오.
:::

## Executor image 필드에서 업그레이드 {#upgrade-from-the-executor-image-field}

이전 버전은 템플릿의 **Executor image** 필드에 이미지를 저장했습니다. 업그레이드하면 프로젝트의 고유한 이미지마다 실행 환경이 하나씩 만들어져 템플릿에 연결되고, 이 필드는 화면과 API에서 제거됩니다. 서버나 로컬 러너에서 실행되던 이미지가 있는 템플릿은 이전에는 이 필드를 무시했지만 이제는 작업이 실패합니다. 업그레이드 시 서버 로그에 변환된 모든 템플릿이 기록됩니다. 계속 호스트에서 실행해야 하는 템플릿에서는 **Do not use**를 선택하십시오.

오픈 소스 에디션은 컨테이너에서 작업을 실행할 수 없습니다. Pro에서 전환하면 실행 환경이 있는 작업은 호스트에서 실행되지 않고 실패합니다. 해당 템플릿에서 **Do not use**를 선택하고 프로젝트 설정의 **Default execution environment**를 비우십시오.
