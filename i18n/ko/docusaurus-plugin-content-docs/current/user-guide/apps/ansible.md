
# Ansible

Semaphore UI를 사용하면 Ansible 플레이북을 실행할 수 있습니다. 이를 위해 **Ansible Playbook** 템플릿을 생성해야 합니다.

1. **작업 템플릿** 섹션으로 이동하여 **새 템플릿**을 클릭한 다음 **Ansible Playbook**을 클릭합니다.

![](/assets/ansible_1.png)

2. 템플릿을 설정합니다.

템플릿에서는 다음 매개변수를 지정할 수 있습니다:

* 리포지토리
* 플레이북 파일 경로
* 작업 디렉터리(선택 사항)
* 인벤토리
* 변수 그룹
* Vault
* 추가 CLI 인수(tags, skip-tags, limit, verbosity)
* 환경 변수

![](/assets/ansible_2.png)

## 작업 디렉터리 {#working-directory}

템플릿 리포지토리의 하위 디렉터리에서 Ansible 명령을 실행하려면 **작업 디렉터리**를 사용합니다. 리포지토리 루트를 기준으로 한 상대 경로를 입력하십시오. 예를 들어 `ansible.cfg`가 `<repository>/automation`에 저장되어 있다면 `automation`을 입력합니다. 절대 경로와 리포지토리 외부 경로는 허용되지 않습니다. 생략하면 Semaphore는 리포지토리 루트를 사용합니다.

작업 디렉터리는 프로세스의 현재 디렉터리에 의존하는 Ansible 동작에 영향을 줍니다. Ansible의 [설정 파일 검색 순서][ansible-config-search]에는 현재 디렉터리의 `ansible.cfg`가 포함됩니다. 또한 작업 디렉터리는 추가 CLI 인수에 있는 상대 경로의 해석에도 영향을 줍니다. 예로 [`--extra-vars @vars.yml`][ansible-extra-vars-file]과 [`--private-key key.pem`][ansible-private-key]이 있습니다. 플레이북 경로와 파일 인벤토리 경로는 각각의 리포지토리 루트를 기준으로 유지됩니다.

작업 디렉터리를 변경하더라도 그 자체로 해당 디렉터리의 `roles/` 또는 `collections/` 하위 디렉터리가 Ansible 검색 경로에 추가되지는 않습니다. [플레이북 기준 역할 탐색][ansible-role-search]과 [플레이북에 인접한 컬렉션][ansible-playbook-collections]은 여전히 플레이북 위치를 기준으로 합니다. 다만 선택된 `ansible.cfg`가 `roles_path` 또는 `collections_path`를 설정하는 경우에는 작업 디렉터리가 간접적으로 탐색에 영향을 줄 수 있습니다.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## 템플릿 유형 {#template-types}

ansible-playbook 템플릿은 다음 유형 중 하나일 수 있습니다:

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

지정된 매개변수로 지정된 플레이북을 실행하기만 합니다.

*limit* 기능과 함께 API 호출로 템플릿을 실행하려는 경우 *Ansible prompts: Limit* 옵션을 활성화해야 합니다. 그렇지 않으면 API 호출에서 설정한 limit이 무시됩니다. API로 트리거된 작업에서는 대화형 프롬프트가 표시되지 않고 작업이 무인으로 실행됩니다.

### Build {#build}

이 유형의 템플릿은 [아티팩트](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\))를 생성하는 데 사용해야 합니다. 아티팩트의 시작 버전은 템플릿 매개변수에서 지정할 수 있습니다. 실행할 때마다 아티팩트 버전이 증가합니다.

![](/assets/template_new_build_ipad1.png)

Semaphore는 아티팩트를 기본적으로 지원하지 않으며 작업 버전 관리만 제공합니다. 아티팩트 생성은 직접 구현해야 합니다. 방법을 알아보려면 [CI/CD](../../admin-guide/cicd) 문서를 읽어 보십시오.

### Deploy {#deploy}

이 유형의 템플릿은 대상 서버에 아티팩트를 배포하는 데 사용해야 합니다. 각 `deploy` 템플릿은 `build` 템플릿과 연결됩니다.


이를 통해 아티팩트의 특정 버전을 서버에 배포할 수 있습니다.

## 템플릿 옵션 {#template-options}

### 스케줄 {#schedule}

템플릿 설정에서 cron 스케줄을 지정하여 작업 스케줄링을 설정할 수 있습니다. cron 표현식 형식은 [문서](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format)에서 확인할 수 있습니다.


#### 리포지토리에 새 커밋이 추가될 때 작업 실행 {#run-a-task-when-a-new-commit-is-added-to-the-repository}

cron을 사용해 리포지토리의 새 커밋을 주기적으로 확인하고, 커밋이 도착하면 작업을 트리거할 수 있습니다.

예를 들어 git 리포지토리에 앱 소스 코드가 있다고 가정합니다. 이를 **리포지토리**에 추가하고 새 커밋에 대해 Build 작업을 트리거할 수 있습니다.


### Tags, skip-tags, limit {#tags-skip-tags-and-limit}

템플릿은 다음 Ansible CLI 옵션을 지원합니다:

- `--tags`
- `--skip-tags`
- `--limit`

이 값들은 템플릿에서 설정할 수 있으며 작업을 생성할 때 재정의할 수 있습니다. API를 통해 이 값들을 전달하려면 해당 프롬프트가 활성화되어 있는지 확인하십시오.

### Galaxy 요구 사항 {#galaxy-requirements}

플레이북을 실행하기 전에 Semaphore는 플레이북 디렉터리, 리포지토리 루트, 그리고 그들의 `roles/` 및 `collections/` 하위 디렉터리에서 발견된 `requirements.yml` 파일의 역할과 컬렉션을 `ansible-galaxy install --force`를 사용해 설치합니다.

실행할 때마다 다시 설치하지 않도록, Semaphore는 각 요구 사항 파일의 체크섬을 저장하고 파일이 변경된 경우에만 설치를 다시 실행합니다. 이 동작은 접을 수 있는 **Galaxy install options** 섹션(**Ansible prompts** 아래)의 두 가지 템플릿 옵션으로 제어합니다:

- **Skip Galaxy install** — `ansible-galaxy`를 전혀 실행하지 않습니다. 요구 사항이 러너 이미지에 미리 설치되어 있는 경우 사용하십시오.
- **Force Galaxy install** — 저장된 체크섬을 무시하고 항상 `ansible-galaxy install --force`를 실행합니다. 요구 사항 파일이 변동하는 대상(예: 태그 대신 브랜치)을 가리키고 있고 매 실행마다 최신 버전을 원하는 경우 사용하십시오.

**Skip Galaxy install**은 섹션 하단의 **Prompts** 아래에 있는 같은 이름의 체크박스를 활성화하면 작업 실행 양식에 노출할 수 있습니다. 프롬프트가 활성화되면 실행 시점에 선택한 값이 템플릿 기본값을 재정의합니다.

Semaphore에 내장된 Galaxy 서버에서 컬렉션을 설치하려면 **Use the Semaphore Galaxy server**를 선택하십시오 <FeatureState feature="galaxy-server" />. 자세한 내용은 [Galaxy 서버](/admin-guide/galaxy-server)를 참고하십시오.

#### 추가 Galaxy 인수 {#galaxy-extra-args}

**Role install args**와 **Collection install args**(**Ansible prompts** 아래의 접을 수 있는 **Galaxy install options** 섹션에 있으며 기본적으로 접혀 있고, 옆의 카운터는 사용자 지정된 Galaxy 설정 개수를 표시함)는 각각 `ansible-galaxy role install`과 `ansible-galaxy collection install`에 플래그를 추가합니다. 두 하위 명령이 서로 다른 플래그를 허용하기 때문에 별도로 설정합니다. 예를 들어 `--pre`는 컬렉션에만 유효합니다.

각 항목은 하나의 argv 토큰입니다. 값은 인라인(`--timeout=60`)으로 지정하거나 다음 항목(`--timeout`, `60`)으로 지정할 수 있습니다. 다음 플래그만 허용됩니다:

| 범위 | 플래그 |
|-------|-------|
| 둘 다 | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| 역할만 | `-g`/`--keep-scm-meta` |
| 컬렉션만 | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

그 외의 값은 템플릿을 저장할 때 거부됩니다. 특히 명령줄 인수는 프로세스 목록에서 볼 수 있기 때문에 `--token`/`--api-key`는 허용되지 않습니다. 대신 변수 그룹에서 환경 변수(예: `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`)를 통해 Galaxy 자격 증명을 설정하십시오. 요구 사항 파일(`-r`)은 Semaphore가 설정하며, 템플릿이 리포지토리 외부에 쓰지 못하도록 설치 경로(`-p`, `--roles-path`, `--collections-path`)는 의도적으로 허용되지 않습니다. 대신 `ansible.cfg`에서 `roles_path`/`collections_path`를 설정하거나 `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`를 사용하십시오.

### 병렬 처리(`--forks` / `-f`) {#parallelism---forks---f}

템플릿의 **추가 CLI 인수**에 `--forks` 또는 `-f`를 전달하여 Ansible이 동시에 연결하는
호스트 수를 제어합니다. 인수는 유효한 JSON이어야 하며,
개별 토큰의 배열을 사용하십시오:

```json
["--forks", "10"]
```

짧은 형식도 지원됩니다:

```json
["-f", "10"]
```

템플릿에서 **작업에서 인수 재정의 허용**이 활성화되어 있으면 작업이 실행 시점에
자체 forks 값을 제공할 수 있습니다. Ansible은 템플릿 인수와 작업 인수를 모두 전달받으며,
명령줄에서 마지막에 나오는 `--forks` / `-f`가 적용됩니다.

인수가 유효한 JSON이 아니면 실행이 시작되기 전에 설명이 포함된 검증 오류와 함께
작업이 실패합니다.

### 인증 {#authentication}

플레이북의 호스트 인증은 인벤토리에 지정된 키 저장소의 사용자 참조를 사용해 수행됩니다. SSH에 사용되는 사용자는 키 저장소 항목의 선택적 사용자 값으로 결정됩니다.

### 여러 Vault 비밀번호 {#multiple-vault-passwords}

키 저장소의 여러 Vault 비밀번호를 템플릿에 연결할 수 있습니다. 실행 중에 Ansible은 제공된 비밀번호를 사용해 복호화를 시도합니다.

### 상세 출력 수준 {#verbosity-level}

문제 해결에 도움이 되도록 템플릿/작업 양식에서 작업의 Ansible 상세 출력 수준(예: `-v`, `-vvv`)을 조정할 수 있습니다.

## SSH 호스트 키 검사 {#ssh-host-key-checking}

기본적으로 Semaphore는 SSH 호스트 키 검사를 끈 상태로 Ansible을 실행합니다. 작업은 인벤토리의 주소에서 응답하는 장비라면 호스트 키가 무엇이든 연결합니다. 새 호스트는 준비 없이 바로 동작하지만, 여러분의 호스트를 사칭하는 장비로부터 작업이 보호되지는 않습니다. 키를 알 수 없거나 키가 바뀐 호스트를 Ansible이 거부하게 하려면, 검사를 켜고 호스트의 키가 담긴 `known_hosts` 파일을 Semaphore에 제공하세요.

이 섹션은 서버에서, 또는 로컬 executor를 사용하는 runner에서 실행되는 작업에 적용됩니다. [Docker 및 Kubernetes executor](/admin-guide/executors#limitations)는 호스트 키를 검사하지 않습니다. git 서버의 호스트 키는 별도의 설정입니다. [구성 레퍼런스](/reference/configuration#git)의 `ssh.strict_host_key_checking`과 `ssh.known_hosts_file`을 참고하세요.

### 검사 켜기 {#turn-host-key-checking-on}

Ansible 프로세스에 환경 변수 두 개를 설정합니다.

| 변수 | 값 | 이유 |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore가 이 값을 `False`로 설정하며, 그러면 Ansible은 ssh에 어떤 키든 받아들이라고 지시합니다. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | 공식 Docker 이미지는 시스템 ssh 설정에서도 검사를 꺼 둡니다. 이 옵션이 그 설정을 덮어씁니다. |

둘 다 필요합니다. 하나만 설정하면 작업은 여전히 키를 알 수 없는 호스트에 연결합니다.

다음 두 곳 중 한 곳에 설정합니다.

- **모든 프로젝트**: 서버와 각 runner의 구성 파일에 있는 `env_vars`.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  서버 또는 runner의 환경 변수로 같은 설정을 하려면:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **템플릿 하나**: 템플릿의 [변수 그룹](/user-guide/environment)에 있는 **Environment**.

:::warning
변수 그룹은 `env_vars`를 재정의합니다([환경이 구성되는 방식](/reference/task-environment#how-the-environment-is-built) 참고). 프로젝트의 변수 그룹을 편집할 수 있는 사람은 누구나 그 그룹을 사용하는 템플릿의 검사를 다시 끌 수 있습니다.
:::

### known_hosts 설정 {#set-up-known-hosts}

ssh는 시스템 전역 파일 `/etc/ssh/ssh_known_hosts`에서 호스트의 키를 찾습니다. 이 파일은 Semaphore 서버와 Ansible 작업을 실행하는 모든 runner에 있어야 합니다. 고가용성 구성에서는 모든 노드에 있어야 합니다.

1. 호스트의 키를 수집합니다.

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Ansible이 연결하는 주소를 사용하세요. `ansible_host`의 값, 또는 `ansible_host`가 설정되지 않은 경우 인벤토리의 호스트 이름입니다. 인벤토리에 IP 주소로 적힌 호스트에는 IP 주소에 대한 항목이 필요합니다. 표준이 아닌 SSH 포트를 쓰는 호스트에는 `-p <포트>`를 추가하세요. 그러면 항목이 `[host]:port` 형식으로 기록됩니다.

2. 키를 확인합니다. `ssh-keyscan`은 네트워크가 돌려준 키를 그대로 받으므로, 수집한 키의 지문을 비교하세요.

   ```bash
   ssh-keygen -lf known_hosts
   ```

   이 지문을, 신뢰할 수 있는 경로(예: 호스트의 콘솔)를 통해 각 호스트에서 직접 출력한 지문과 비교합니다.

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. 파일을 설치합니다.

   - **패키지 또는 바이너리 설치**: 파일을 `/etc/ssh/ssh_known_hosts`로 복사하고 소유자는 `root`, 모드는 `644`로 설정합니다. Semaphore를 실행하는 사용자는 파일을 읽을 수 있지만 수정할 수는 없으므로, 작업이 자기 키를 추가할 수 없습니다.
   - **Docker**: 파일을 읽기 전용으로 컨테이너에 마운트합니다.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. 작업을 실행하고 결과를 확인합니다.

   | 호스트 키 | 결과 |
   | --- | --- |
   | 파일에 있고 일치함 | 작업이 이전과 같이 실행됩니다. |
   | 파일에 없음 | 호스트가 `UNREACHABLE`이 됩니다: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | 파일의 키와 다름 | 호스트가 `UNREACHABLE`이 됩니다: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### known_hosts를 최신 상태로 유지하기 {#keep-known-hosts-up-to-date}

- **새 호스트**: 위와 같이 키를 수집하고 확인한 뒤 그 줄을 파일에 추가합니다.
- **재설치한 호스트 또는 교체된 키**: `ssh-keygen -R web1.example.com -f known_hosts`로 이전 항목을 제거한 다음 새 키를 추가합니다.
- **호스트가 많거나 수명이 짧은 경우**: SSH 인증 기관으로 호스트 키에 서명하고, 호스트를 하나씩 나열하는 대신 한 줄로 인증 기관을 신뢰합니다: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

서버와 모든 runner에서 파일을 업데이트하세요.

### 다른 파일 또는 첫 연결 시 신뢰 {#another-known-hosts-file}

키를 다른 파일에 보관하려면 그 경로를 ssh 옵션에 추가합니다.

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

ssh가 첫 연결 때 호스트의 키를 기록하고 나중에 키가 바뀐 경우에만 거부하게 하려면, Semaphore 사용자가 쓸 수 있고 재시작 후에도 남는 파일(Docker에서는 볼륨에 있는 파일)과 함께 `accept-new`를 사용하세요.

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

이 모드에서는 호스트에 대한 첫 연결이 검증되지 않으며, 서버와 각 runner가 각자의 파일을 유지합니다.

:::note
[호스트 설정](/user-guide/host-config)을 사용하는 프로젝트에서는 Semaphore가 자체 `--ssh-common-args`를 Ansible에 전달하며, 이 값이 `ANSIBLE_SSH_COMMON_ARGS`를 대체합니다. `/etc/ssh/ssh_known_hosts`를 사용하는 구성은 계속 동작합니다. 이때 ssh는 기본 동작으로 돌아가며, 기본 동작 역시 키를 알 수 없는 호스트를 거부하기 때문입니다. 다른 파일이나 `accept-new`를 사용하려면 같은 옵션을 `ANSIBLE_SSH_EXTRA_ARGS`에도 설정하세요.
:::
