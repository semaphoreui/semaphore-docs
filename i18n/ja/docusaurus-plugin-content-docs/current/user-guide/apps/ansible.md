
# Ansible

Semaphore UI を使用すると、Ansible の playbook を実行できます。そのためには、**Ansible Playbook** テンプレートを作成する必要があります。

1. **タスクテンプレート** セクションに移動し、**新しいテンプレート**、続いて **Ansible Playbook** をクリックします。

![](/assets/ansible_1.png)

2. テンプレートを設定します。

テンプレートでは、次のパラメーターを指定できます。

* リポジトリ
* playbook ファイルのパス
* 作業ディレクトリ（任意）
* インベントリ
* 変数グループ
* Vault
* 追加の CLI 引数（tags、skip-tags、limit、詳細度）
* 環境変数

![](/assets/ansible_2.png)

## 作業ディレクトリ {#working-directory}

**作業ディレクトリ** を使用すると、テンプレートのリポジトリのサブディレクトリから Ansible コマンドを実行できます。リポジトリルートからの相対パスを入力してください。たとえば `ansible.cfg` が `<repository>/automation` に保存されている場合は、`automation` と入力します。絶対パスやリポジトリ外のパスは拒否されます。省略した場合、Semaphore はリポジトリルートを使用します。

作業ディレクトリは、プロセスのカレントディレクトリに依存する Ansible の動作に影響します。Ansible の[設定ファイルの検索順序][ansible-config-search]には、カレントディレクトリの `ansible.cfg` が含まれます。また、作業ディレクトリは追加の CLI 引数に含まれる相対パスの解決にも影響します。例としては [`--extra-vars @vars.yml`][ansible-extra-vars-file] や [`--private-key key.pem`][ansible-private-key] があります。playbook とファイルインベントリのパスは、引き続きそれぞれのリポジトリルートからの相対パスとして扱われます。

作業ディレクトリを変更しても、それだけではそのディレクトリの `roles/` や `collections/` サブディレクトリが Ansible の検索パスに追加されるわけではありません。[playbook を基準としたロールの検出][ansible-role-search]や [playbook に隣接するコレクション][ansible-playbook-collections]は、引き続き playbook の場所を基準とします。ただし、選択された `ansible.cfg` が `roles_path` や `collections_path` を設定している場合は、作業ディレクトリがこれらの検出に間接的に影響することがあります。

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## テンプレートの種類 {#template-types}

ansible-playbook テンプレートは、次のいずれかの種類になります。

* [タスク](#task)
* [ビルド](#build)
* [デプロイ](#deploy)

### タスク {#task}

指定したパラメーターで、指定した playbook を実行するだけのものです。

*limit* 機能を使って API 呼び出しからテンプレートを起動する場合は、必ず *Ansible プロンプト: Limit* オプションを有効にしてください。有効にしないと、API 呼び出しで指定した limit は無視されます。API でトリガーされたタスクの場合、これによって対話的なプロンプトが表示されることはなく、タスクは無人で実行されます。

### ビルド {#build}

この種類のテンプレートは、[アーティファクト](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\))を作成するために使用します。アーティファクトの開始バージョンは、テンプレートのパラメーターで指定できます。実行ごとにアーティファクトのバージョンが増加します。

![](/assets/template_new_build_ipad1.png)

Semaphore はアーティファクトを標準でサポートしているわけではなく、タスクのバージョニングのみを提供します。アーティファクトの作成は自分で実装する必要があります。その方法については [CI/CD](../../admin-guide/cicd) の記事を参照してください。

### デプロイ {#deploy}

この種類のテンプレートは、アーティファクトを対象のサーバーへデプロイするために使用します。各 `deploy` テンプレートは、1 つの `build` テンプレートに関連付けられます。


これにより、特定のバージョンのアーティファクトをサーバーへデプロイできます。

## テンプレートのオプション {#template-options}

### スケジュール {#schedule}

テンプレートの設定で cron スケジュールを指定すると、タスクのスケジュール実行を設定できます。cron 式の形式については[ドキュメント](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format)を参照してください。


#### リポジトリに新しいコミットが追加されたときにタスクを実行する {#run-a-task-when-a-new-commit-is-added-to-the-repository}

cron を使用して、リポジトリの新しいコミットを定期的に確認し、コミットが追加されたときにタスクをトリガーできます。

たとえば、アプリのソースコードが git リポジトリにある場合、それを **リポジトリ** に追加し、新しいコミットに対してビルドタスクをトリガーできます。


### tags、skip-tags、limit {#tags-skip-tags-and-limit}

テンプレートは、次の Ansible CLI オプションに対応しています。

- `--tags`
- `--skip-tags`
- `--limit`

これらはテンプレートで設定でき、タスクの作成時に上書きできます。これらの値を API 経由で渡す予定がある場合は、対応するプロンプトが有効になっていることを確認してください。

### Galaxy の requirements {#galaxy-requirements}

playbook を実行する前に、Semaphore は playbook のディレクトリ、リポジトリルート、およびそれらの `roles/` と `collections/` サブディレクトリにある `requirements.yml` ファイルから、`ansible-galaxy install --force` を使ってロールとコレクションをインストールします。

実行ごとに再インストールしないように、Semaphore は各 requirements ファイルのチェックサムを保存し、ファイルが変更されたときにのみインストールを再実行します。この動作は、**Ansible プロンプト** の下にある折りたたみ可能な **Galaxy インストールオプション** セクションの 2 つのテンプレートオプションで制御します。

- **Galaxy のインストールをスキップ** — `ansible-galaxy` をまったく実行しません。requirements がランナーのイメージにあらかじめインストールされている場合に使用します。
- **Galaxy のインストールを強制** — 保存されたチェックサムを無視して、常に `ansible-galaxy install --force` を実行します。requirements ファイルが変化する対象（たとえばタグではなくブランチ）を指している場合で、実行ごとに最新バージョンを取得したいときに使用します。

**Galaxy のインストールをスキップ** は、セクション下部の **プロンプト** にある同名のチェックボックスを有効にすると、タスクの実行フォームに表示できます。プロンプトが有効な場合、実行時に選択した値がテンプレートの既定値を上書きします。

Semaphore に組み込まれた Galaxy サーバーからコレクションをインストールするには、**Use the Semaphore Galaxy server** を選択します <FeatureState feature="galaxy-server" />。詳しくは [Galaxy サーバー](/admin-guide/galaxy-server) を参照してください。

#### Galaxy の追加引数 {#galaxy-extra-args}

**ロールのインストール引数** と **コレクションのインストール引数**（**Ansible プロンプト** の下にある折りたたみ可能な **Galaxy インストールオプション** セクション内。既定では折りたたまれており、横のカウンターにはカスタマイズされている Galaxy 設定の数が表示されます）は、それぞれ `ansible-galaxy role install` と `ansible-galaxy collection install` にフラグを追加します。この 2 つのサブコマンドは受け付けるフラグが異なるため、別々に設定します。たとえば `--pre` はコレクションに対してのみ有効です。

各エントリは 1 つの argv トークンです。値はインライン（`--timeout=60`）でも、次のエントリとして（`--timeout`、`60`）でも指定できます。受け付けられるフラグは次のものだけです。

| 対象 | フラグ |
|-------|-------|
| 両方 | `-c`/`--ignore-certs`、`-f`/`--force`、`--force-with-deps`、`-i`/`--ignore-errors`、`-n`/`--no-deps`、`-s`/`--server <url>`、`--timeout <seconds>`、`-v`…`-vvvv`/`--verbose` |
| ロールのみ | `-g`/`--keep-scm-meta` |
| コレクションのみ | `--pre`、`-U`/`--upgrade`、`--offline`、`--no-cache`、`--clear-response-cache`、`--disable-gpg-verify`、`--keyring <path>`、`--signature <url>`、`--required-valid-signature-count <n>`、`--ignore-signature-status-code(s) <code>` |

それ以外の引数は、テンプレートの保存時に拒否されます。特に `--token`/`--api-key` は、コマンドライン引数がプロセス一覧から見えてしまうため許可されていません。Galaxy の認証情報は、代わりに変数グループ内の環境変数（たとえば `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`）で設定してください。requirements ファイル（`-r`）は Semaphore が設定します。また、インストール先のパス（`-p`、`--roles-path`、`--collections-path`）は、テンプレートがリポジトリの外に書き込めないように意図的に受け付けていません。代わりに `ansible.cfg` で `roles_path`/`collections_path` を設定するか、`ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH` を使用してください。

### 並列度 (`--forks` / `-f`) {#parallelism---forks---f}

Ansible が並列に接続するホスト数は、テンプレートの **追加の CLI 引数** に `--forks` または
`-f` を渡して制御します。引数は有効な JSON である必要があります。
個別のトークンの配列を使用してください。

```json
["--forks", "10"]
```

短縮形も使用できます。

```json
["-f", "10"]
```

テンプレートで **タスクでの引数の上書きを許可** が有効になっている場合、タスクは
実行時に独自の forks の値を指定できます。Ansible はテンプレートとタスクの
両方の引数を受け取り、コマンドラインの最後にある `--forks` / `-f` が有効になります。

引数が有効な JSON でない場合、タスクは実行開始前に、内容を説明する
バリデーションエラーとともに失敗します。

### 認証 {#authentication}

playbook 内のホストに対する認証は、インベントリのキーストアにあるユーザー参照を使用して行われます。SSH に使用するユーザーは、キーストア要素の任意指定のユーザーによって決まります。

### 複数の vault パスワード {#multiple-vault-passwords}

キーストアから複数の Vault パスワードをテンプレートに関連付けられます。実行時に、Ansible は指定されたパスワードを使って復号を試みます。

### 詳細度レベル {#verbosity-level}

トラブルシューティングに役立てるため、テンプレートやタスクのフォームからタスクごとに Ansible の詳細度（たとえば `-v`、`-vvv`）を調整できます。

## SSH ホストキーの検証 {#ssh-host-key-checking}

デフォルトでは、Semaphore は SSH ホストキーの検証を無効にして Ansible を実行します。タスクは、インベントリのアドレスで応答するマシンであれば、ホストキーが何であっても接続します。新しいホストは準備なしで使えますが、あなたのホストになりすましたマシンからタスクは保護されません。キーが未知のホストやキーが変わったホストを Ansible に拒否させるには、検証を有効にし、ホストのキーを収めた `known_hosts` ファイルを Semaphore に与えます。

このセクションは、サーバー上、またはローカルエグゼキューターを使うランナー上で実行されるタスクに適用されます。[Docker エグゼキューターと Kubernetes エグゼキューター](/admin-guide/executors#limitations)はホストキーを検証しません。git サーバーのホストキーは別の設定です。[設定リファレンス](/reference/configuration#git)の `ssh.strict_host_key_checking` と `ssh.known_hosts_file` を参照してください。

### 検証を有効にする {#turn-host-key-checking-on}

Ansible のプロセスに 2 つの環境変数を設定します。

| 変数 | 値 | 理由 |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore はこれを `False` に設定しており、その場合 Ansible は ssh にどのキーでも受け入れるよう指示します。 |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | 公式の Docker イメージは、システムの ssh 設定でも検証を無効にしています。このオプションがそれを上書きします。 |

両方が必要です。片方だけでは、タスクはキーが未知のホストにも引き続き接続します。

次の 2 か所のどちらかで設定します。

- **すべてのプロジェクト**: サーバーと各ランナーの設定ファイルの `env_vars`。

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  サーバーまたはランナーの環境変数で同じ設定をする場合:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **1 つのテンプレート**: テンプレートの[変数グループ](/user-guide/environment)の **Environment**。

:::warning
変数グループは `env_vars` を上書きします ([環境が組み立てられる仕組み](/reference/task-environment#how-the-environment-is-built)を参照)。プロジェクトの変数グループを編集できる人は誰でも、それを使うテンプレートの検証を再び無効にできます。
:::

### known_hosts を設定する {#set-up-known-hosts}

ssh は、システム全体のファイル `/etc/ssh/ssh_known_hosts` でホストのキーを探します。このファイルは、Semaphore サーバーと、Ansible タスクを実行するすべてのランナーに必要です。高可用性構成では、すべてのノードに必要です。

1. ホストのキーを収集します。

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Ansible が接続するアドレスを使います。`ansible_host` の値、または `ansible_host` が設定されていない場合はインベントリ内のホスト名です。インベントリに IP アドレスで記載されているホストには、IP アドレスのエントリが必要です。標準以外の SSH ポートを使うホストには `-p <ポート>` を追加します。その場合、エントリは `[host]:port` の形式で書き込まれます。

2. キーを確認します。`ssh-keyscan` はネットワークが返したキーをそのまま受け取るため、収集したキーのフィンガープリントを比較します。

   ```bash
   ssh-keygen -lf known_hosts
   ```

   これを、信頼できる経路 (たとえばホストのコンソール) を使って各ホスト自身で出力したフィンガープリントと比較します。

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. ファイルを配置します。

   - **パッケージまたはバイナリでのインストール**: `/etc/ssh/ssh_known_hosts` にコピーし、所有者を `root`、モードを `644` にします。Semaphore を実行するユーザーはファイルを読めますが変更はできないため、タスクが独自のキーを追加することはできません。
   - **Docker**: 読み取り専用でコンテナにマウントします。

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. タスクを実行して結果を確認します。

   | ホストキー | 結果 |
   | --- | --- |
   | ファイルにあり、一致する | タスクはこれまでどおり実行されます。 |
   | ファイルにない | ホストは `UNREACHABLE` になります: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | ファイルの内容と異なる | ホストは `UNREACHABLE` になります: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### known_hosts を最新に保つ {#keep-known-hosts-up-to-date}

- **新しいホスト**: 上記の手順でキーを収集して確認し、その行をファイルに追記します。
- **再インストールしたホスト、またはキーを交換したホスト**: `ssh-keygen -R web1.example.com -f known_hosts` で古いエントリを削除してから、新しいキーを追加します。
- **多数のホスト、または短命なホスト**: SSH 認証局でホストキーに署名し、ホストを 1 つずつ列挙する代わりに、1 行で認証局を信頼します: `@cert-authority *.example.com ssh-ed25519 AAAA...`。

ファイルは、サーバーとすべてのランナーで更新してください。

### 別のファイル、または初回接続時の信頼 {#another-known-hosts-file}

キーを別のファイルで管理するには、そのパスを ssh のオプションに追加します。

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

初回接続時に ssh がホストのキーを記録し、あとで変わった場合にだけ拒否するようにするには、`accept-new` を使い、Semaphore のユーザーが書き込めて再起動後も残るファイル (Docker ではボリューム上のファイル) を指定します。

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

このモードでは、ホストへの初回接続は検証されません。また、サーバーと各ランナーはそれぞれ自分のファイルを持ちます。

:::note
[ホスト設定](/user-guide/host-config)を使うプロジェクトでは、Semaphore が独自の `--ssh-common-args` を Ansible に渡し、それが `ANSIBLE_SSH_COMMON_ARGS` を置き換えます。`/etc/ssh/ssh_known_hosts` を使う構成は引き続き動作します。その場合 ssh はデフォルトの動作に戻り、キーが未知のホストをやはり拒否するためです。別のファイルや `accept-new` を使う場合は、同じオプションを `ANSIBLE_SSH_EXTRA_ARGS` にも設定してください。
:::
