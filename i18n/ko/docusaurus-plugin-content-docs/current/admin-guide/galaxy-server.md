---
title: Galaxy 서버
description: Ansible 컬렉션을 Semaphore에 보관하여 공개 Galaxy 서버가 중단되어도 작업이 설치할 수 있게 하고, 자체 컬렉션을 업로드하는 방법.
sidebar_custom_props:
  edition: pro
---

# Galaxy 서버 <FeatureState feature="galaxy-server" />

Semaphore에는 Ansible 컬렉션용 Galaxy 서버가 내장되어 있습니다. 요청을 공개 Galaxy 서버로 전달하고, 다운로드한 모든 컬렉션의 사본을 보관하며, 공개 서버가 중단되면 그 사본을 제공합니다. 관리자는 자체 컬렉션을 업로드할 수도 있습니다.

## 작동 방식 {#how-it-works}

템플릿이 Galaxy 서버를 사용하면 Semaphore는 다음 순서로 컬렉션을 찾습니다.

1. **업로드된 버전.** 관리자가 컬렉션을 업로드한 경우 업로드된 버전만 사용할 수 있습니다.
2. **업스트림 서버**. 기본값은 `https://galaxy.ansible.com`입니다. Semaphore는 작업이 다운로드한 모든 버전을 보관합니다.
3. **캐시된 버전**. 업스트림 서버가 응답하지 않을 때 사용됩니다.

업로드된 컬렉션은 같은 이름의 모든 공개 버전을 숨깁니다. 누군가 공개 서버에 같은 이름으로 더 높은 버전을 게시해도 내부 컬렉션을 대체할 수 없습니다.

아카이브는 Semaphore 데이터베이스에 저장됩니다. 고가용성 구성의 모든 노드가 같은 컬렉션을 제공하며, 데이터베이스와 백업은 아카이브 크기만큼 커집니다.

## 서버 켜기 {#turn-on}

Galaxy 서버는 기본적으로 꺼져 있습니다. 구성 파일에서 켜고 Semaphore를 다시 시작합니다.

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

환경 변수는 `SEMAPHORE_GALAXY_ENABLED`입니다. 고가용성 구성에서는 모든 노드에 설정하십시오.

서버가 꺼져 있는 동안 **Galaxy server** 페이지에는 켜는 방법만 표시되며, 이 서버를 사용하는 템플릿의 작업은 실패합니다. 이전에 업로드한 컬렉션은 유지됩니다.

## 템플릿에서 사용 {#use-in-a-template}

1. Ansible 템플릿을 열고 편집 버튼을 클릭합니다.
2. **Ansible options**에서 **Use the Semaphore Galaxy server**를 선택하고 템플릿을 저장합니다.

![Use the Semaphore Galaxy server 옵션이 선택된 Ansible 템플릿 양식](/assets/galaxy-server-template.webp)

이제 이 템플릿의 작업은 `requirements.yml`의 컬렉션을 Semaphore에서 설치합니다. 이 옵션은 `ansible.cfg`의 Galaxy 서버를 대체합니다.

## 컬렉션 업로드 {#upload}

1. 아카이브를 빌드합니다.

   ```bash
   ansible-galaxy collection build
   ```

2. 왼쪽 아래의 관리자 메뉴를 열고 **Galaxy server**를 선택합니다.
3. **Upload collection**을 클릭하고 `.tar.gz` 파일을 선택합니다. 아카이브는 최대 100 MB입니다.

![업로드된 컬렉션과 캐시된 컬렉션이 있는 Galaxy server 페이지](/assets/galaxy-server-page.webp)

**Source**는 버전의 출처를 보여 줍니다. **Uploaded**는 관리자가 업로드한 버전이고 **Cached**는 업스트림 서버에서 복사한 버전입니다. 업로드된 버전을 교체하려면 먼저 삭제하십시오.

Semaphore는 요구 사항 파일이나 서버 선택이 변경된 경우에만 설치를 다시 실행합니다. 새 버전을 업로드한 후 `requirements.yml`의 버전을 변경하십시오.

## 버전 삭제 {#delete}

행 끝의 삭제 버튼을 클릭하고 확인합니다. 작업은 더 이상 이 버전을 Semaphore에서 설치할 수 없습니다. 단, 공개 버전은 작업에 필요할 때 Semaphore가 다시 다운로드합니다. 컬렉션의 업로드된 버전이 하나도 남지 않으면 Semaphore는 업스트림 서버에서 찾습니다.

## 업스트림 서버 변경 {#upstream}

자체 네트워크의 서버 등 다른 Galaxy 서버에서 컬렉션을 가져오려면 구성 파일에 해당 주소를 설정합니다.

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

환경 변수는 `SEMAPHORE_GALAXY_UPSTREAM_URL`입니다. 서버는 Galaxy v3 API를 지원하고 로그인 없는 다운로드를 허용해야 합니다.

## 캐시 제한 {#cache}

캐시된 버전은 데이터베이스에서 최대 5GB를 차지합니다. 새 버전이 들어갈 공간이 없으면 Semaphore는 가장 오래 사용되지 않은 버전부터 제거합니다. 제한을 변경하려면 구성 파일에 바이트 단위로 설정합니다. 예를 들어 10GB는 다음과 같습니다.

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

환경 변수는 `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`입니다. **Galaxy server** 페이지에서 제한 중 사용된 용량을 볼 수 있습니다.

업로드된 컬렉션은 용량에 포함되지 않으며 절대 제거되지 않습니다. 최근 두 시간 이내에 사용된 버전도 제거되지 않습니다. 공간이 없어도 작업은 컬렉션을 받지만 Semaphore는 사본을 보관하지 않습니다. 공개 서버가 중단된 동안 작업에 필요한 모든 버전이 들어갈 수 있는 제한을 선택하세요.

## 제한 사항 {#limits}

- 컬렉션만 제공됩니다. 역할은 계속 기존 서버에서 설치됩니다.
- 자체 `source` 또는 Git 주소가 있는 요구 사항은 계속 해당 위치에서 설치됩니다.
- **Collection install args**에 `--server`가 있으면 작업이 실패합니다.
- [Docker 및 Kubernetes executor](/admin-guide/executors)는 `requirements.yml`을 설치하지 않습니다.
- 옵션을 켜기 전에 원격 러너를 업데이트하십시오. 이전 버전은 이 옵션을 무시합니다.
- 러너는 `web_host`의 주소로 연결합니다. HTTP에서는 작업 토큰이 암호화되지 않은 상태로 전송되므로 HTTPS를 사용하십시오. 사설 인증 기관을 사용하는 경우 `runner.connection.server_ca_cert_file`을 설정하십시오. `runner.connection.skip_tls_verify`는 컬렉션에 적용되지 않습니다.
- 컬렉션 서명은 제공되지 않습니다.

## 다음 단계 {#whats-next}

- [Galaxy 요구 사항](/user-guide/apps/ansible#galaxy-requirements) — Semaphore가 역할과 컬렉션을 설치하는 방식.
- [설정 옵션](/reference/configuration#tasks) — 업스트림 서버 옵션.
- [감사 이벤트](/reference/audit-events#system-and-audit) — 컬렉션 업로드 및 삭제 이벤트.
