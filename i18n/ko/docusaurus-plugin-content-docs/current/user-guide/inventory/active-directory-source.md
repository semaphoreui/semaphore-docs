---
title: Active Directory에서 호스트 가져오기
description: Active Directory 도메인의 컴퓨터 계정에서 호스트와 그룹을 가져와 관리형 인벤토리를 직접 또는 일정에 따라 채웁니다.
sidebar_custom_props:
  edition: enterprise
---

# Active Directory에서 호스트 가져오기 <Enterprise />

Active Directory를 [관리형 인벤토리](/user-guide/inventory#managed-inventory)의 소스로 추가합니다. Semaphore는 도메인의 컴퓨터 계정을 읽고 인벤토리의 호스트와 그룹을 그에 맞게 유지합니다. 동기화, 일정, 가져온 호스트는 [Git에서 호스트 가져오기](/user-guide/inventory/sources)에 설명된 대로 동작합니다.

## 시작하기 전에 {#before-you-begin}

- 관리형 인벤토리.
- TLS 인증서가 있는 도메인 컨트롤러. Semaphore는 LDAPS 또는 StartTLS로 연결합니다.
- 컴퓨터 계정을 읽을 수 있는 일반 서비스 계정. Protected Users 그룹의 계정과 gMSA 계정은 작동하지 않습니다.
- 계정 비밀번호를 **Login with password** 유형의 키로 Key Store에 저장합니다. 사용자 이름은 `svc@corp.example.com` 또는 `CORP\svc` 형식으로 씁니다.

## 소스 추가 {#add-a-source}

1. 관리형 인벤토리를 열고 **Sources** 탭을 선택합니다.
2. **New source**를 클릭하고 메뉴에서 **Active Directory**를 선택합니다.
3. **Name**을 입력한 다음 아래 항목을 입력합니다.
   - **도메인 컨트롤러**: 하나 이상의 이름. 예: `dc01.corp.example.com`. 필요하면 포트를 붙입니다: `dc01.corp.example.com:636`.
   - **계정**: 서비스 계정이 들어 있는 키.
   - **폴더**: 읽을 폴더. 예: `OU=Servers,DC=corp,DC=example,DC=com`. 비어 있으면 도메인 전체입니다.
   - **Windows 서버 연결**: WinRM (5985), SSH 또는 **설정 안 함**.
4. **Check connection**을 클릭하면 소스가 가져올 호스트와 그룹 수를 볼 수 있습니다. 아무것도 저장되지 않습니다.
5. **Sync**를 클릭합니다.

**고급** 항목:

- **암호화**: LDAPS (636) 또는 StartTLS (389).
- **CA 인증서 (PEM)**: 컨트롤러 인증서에 서명한 인증서. 비어 있으면 시스템 인증서를 씁니다.
- **사용 안 함 컴퓨터 포함**: 기본값은 꺼짐입니다.
- **필터**: LDAP 필터. 기본값은 `(objectCategory=computer)`입니다.
- **호스트 이름 속성**: 기본값은 `dNSHostName`입니다.
- **추가 속성**: 호스트 변수로 복사할 추가 필드.

## 인벤토리에 나타나는 것 {#what-appears}

- 호스트 이름은 컴퓨터의 DNS 이름을 소문자로 바꾼 것입니다.
- 폴더 경로마다 그룹이 하나 생깁니다. 그룹 이름은 폴더 이름을 `_`로 이어 소문자로 쓴 것입니다. 예: `servers_web`. 호스트는 자기 폴더의 그룹에 들어갑니다. 안쪽 폴더의 그룹은 바깥쪽 폴더의 그룹 안에 들어갑니다.
- 각 호스트에는 `ad_distinguished_name`, `ad_operating_system`, `ad_operating_system_version` 변수가 있습니다. 추가 속성은 `ad_<이름>`으로 추가됩니다.
- Windows 호스트에는 선택에 따라 연결 변수가 붙습니다.
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985`, `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh`와 `ansible_shell_type: cmd`.
  - **설정 안 함**: 연결 변수가 없습니다.
- 소스는 서버에 로그인할 계정을 설정하지 않습니다. Ansible은 인벤토리의 **User Credentials**에서 사용자 이름과 비밀번호를 가져옵니다. WinRM의 경우 거기에서 **Login with password** 유형의 키를 선택하세요.

## 참고 {#notes}

- 도메인 컨트롤러는 목록 순서대로 시도합니다. 앞의 것이 응답하지 않으면 다음 것을 씁니다.
- 동기화가 "folder … had N computers and now has none" 오류로 실패하면, Semaphore가 전에 보이던 컴퓨터를 보지 못한 것입니다. 해당 폴더에 대한 계정 권한을 확인하거나 소스에서 폴더를 제거하세요. 인벤토리는 그대로 유지됩니다. 컴퓨터가 정말로 없어졌다면 소스를 삭제하세요. 그 호스트도 함께 삭제됩니다.
- 도메인이 사용자 이름이나 비밀번호를 거부하면 계정이 잠기지 않도록 이 소스의 예약 동기화가 중지됩니다. 키를 수정한 다음 **Sync**를 클릭하세요. 그 후 예약이 다시 진행됩니다.

## 문제 해결 {#troubleshooting}

동기화 오류는 증상을 알려 줍니다. 도메인 컨트롤러의 전체 응답은 서버 로그에 있습니다.

| 오류 | 해야 할 일 |
| --- | --- |
| `the account is not allowed to sign in` | 계정에 제한이 있습니다(Protected Users 그룹, 로그온 시간, 허용된 컴퓨터 목록). 일반 서비스 계정을 사용하세요. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | 도메인에서 계정을 고치세요. |
| `the certificate is not trusted` | 도메인 인증 기관의 루트 인증서를 **CA certificate (PEM)** 에 붙여 넣으세요. 도메인에 가입한 컴퓨터에서 `certutil -ca.cert root.cer` 로 저장하고 `certutil -encode root.cer root.pem` 로 PEM으로 변환합니다. |
| `the certificate is issued for …`, `the certificate has no IP address` | **Domain controllers** 에 도메인 이름이나 IP 주소가 아니라 도메인 컨트롤러의 전체 이름을 입력하세요. |
| `the certificate has expired or is not valid yet` | 도메인 컨트롤러의 인증서와 Semaphore 서버의 시계를 확인하세요. |
| `the domain controller does not accept TLS` | 도메인 컨트롤러에 인증서가 없습니다. 인증서를 설치하세요. 소스는 TLS로만 동작합니다. |
| `folder …: not found` | 폴더 경로를 확인하세요. |
| `no computers found` | 폴더, 필터, 계정 권한을 확인하세요. 컴퓨터가 정말로 없어졌다면 소스를 삭제하세요. 그 호스트도 함께 삭제됩니다. |
| `folders … and … give one group …` | 두 폴더가 같은 그룹 이름이 됩니다(예: `Web Servers` 와 `Web_Servers`). 도메인에서 둘 중 하나의 이름을 바꾸거나, 이름이 겹치지 않는 폴더만 소스에 지정하세요. |
