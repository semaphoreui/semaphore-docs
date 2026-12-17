---
title: NetBox에서 호스트 가져오기
description: NetBox의 장치와 가상 머신으로 관리형 인벤토리를 채웁니다. 사이트, 역할 등의 필드로 그룹을 만들며, 수동으로 또는 일정에 따라 실행합니다.
sidebar_custom_props:
  edition: enterprise
---

# NetBox에서 호스트 가져오기 <Enterprise />

NetBox를 [관리형 인벤토리](/user-guide/inventory#managed-inventory)의 소스로 추가합니다. Semaphore는 NetBox의 장치와 가상 머신을 읽고 인벤토리의 호스트와 그룹을 이에 맞춰 유지합니다. 동기화, 일정, 가져온 호스트는 [Git에서 호스트 가져오기](/user-guide/inventory/sources)에 설명된 대로 동작합니다.

## 시작하기 전에 {#before-you-begin}

- 관리형 인벤토리.
- NetBox 주소. 예: `https://netbox.example.com`.
- 읽기 권한이 있는 API 토큰. 읽기 전용 토큰으로 충분합니다.
- 토큰을 **문자열** 유형의 키로 Key Store에 저장합니다.

## 소스 추가 {#add-a-source}

1. 관리형 인벤토리를 열고 **Sources** 탭을 선택합니다.
2. **New source**를 클릭하고 메뉴에서 **NetBox**를 선택합니다.
3. **Name**을 입력한 다음 아래를 입력합니다.
   - **NetBox 주소**: NetBox 주소.
   - **토큰**: 토큰이 들어 있는 키.
   - **가져올 대상**: **장치 및 가상 머신**, **장치만**, 또는 **가상 머신만**.
   - **필터**: 호스트를 좁히는 조건. 예: `status` = `active`. NetBox API의 매개변수를 사용합니다.
   - **그룹화 기준**: 그룹을 만드는 필드. 예: `site`와 `role`.
4. **Check connection**을 클릭하면 소스가 가져올 호스트와 그룹의 수를 볼 수 있습니다. 아무것도 저장되지 않습니다.
5. **Sync**를 클릭합니다.

**고급**에서는 **인증서 확인**을 끄고, **연결 주소**(기본 또는 대역 외)를 고르고, **호스트 이름**을 다른 필드에서 가져오고, 레코드의 필드로 **사용자 정의 변수**를 추가하고, **접두사 없는 그룹 이름**을 켜서 `role_router` 대신 `router`를 얻을 수 있습니다. 내부 인증 기관이 발급한 인증서를 쓰는 NetBox라면 그 인증 기관의 인증서를 **CA 인증서 (PEM)**에 붙여 넣습니다.

## 인벤토리에 나타나는 것 {#what-appears}

- 호스트 이름은 레코드의 이름입니다. 이름이 없는 레코드는 `device_<id>`가 됩니다. 이름의 공백, 쉼표, 괄호, 콜론은 `_`로 바뀝니다.
- 이름이 같은 레코드는 모두 건너뜁니다. 소스 카드에 목록으로 표시됩니다.
- 호스트는 연결 주소가 담긴 `ansible_host`와 `status`, `tags`, `custom_fields` 같은 변수를 받습니다.
- **그룹화 기준**에 `site`가 있으면 변수 `site: dc1`은 그룹 `site_dc1`을 만듭니다. **복수형 이름**을 켜면 변수는 `sites: [dc1]`, 그룹은 `sites_dc1`이 됩니다.
- 서로 다른 사이트에 이름이 같은 위치가 있으면 그 호스트는 하나의 그룹에 들어가며, 이 그룹은 사이트 그룹 안에 놓이지 않습니다. 지역과 사이트 그룹도 마찬가지입니다.

## 문제 해결 {#troubleshooting}

동기화 또는 **Check connection**의 오류는 증상을 알려 줍니다. 인벤토리는 그대로 유지됩니다.

| 오류 | 확인할 것 |
| --- | --- |
| `NetBox refused the token` | 토큰이 잘못되었거나, 만료되었거나, 비활성화되었습니다. |
| `the token cannot read <part>` | 토큰에 NetBox의 해당 부분(예: 클러스터)을 읽을 권한을 주세요. |
| `NetBox has no filter "<name>" for devices` | **필터**의 매개변수 철자를 확인하세요. 같은 문장에 `for virtual machines`가 붙으면 그 매개변수가 장치에만 있다는 뜻입니다. |
| `no host has the field "<path>"` | **그룹화 기준**, **호스트 이름** 또는 **사용자 정의 변수**의 필드 경로를 확인하세요. |
| `NetBox answered with <n> of <total> devices` | NetBox가 모든 레코드를 주지 않았습니다. NetBox의 부하와 로그를 확인한 뒤 다시 동기화하세요. |
| `no hosts found` | **필터**와 토큰의 권한을 확인하세요. 소스의 호스트는 인벤토리에 남습니다. |
| `the token of the source must be a string key` | **토큰**에서 **문자열** 유형의 키를 선택하세요. |
